// Animal Town 1.3.0 multiplayer server — shared open world, movement validation, reconnect.
// Dependency-free HTTP + WebSocket. Still no full account auth / cloud inventory.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 8080);
const DB = path.join(__dirname, '../data/world.json');
const WORLD_ID = 'animal_town_world';
const MAX_PLAYERS = 50;
const WORLD = { width: 3450, height: 2750 };
const MOVE_MAX_SPEED = 280;
const CHAT_COOLDOWN_MS = 800;
const JOIN_COOLDOWN_MS = 1500;

const clients = new Map();
const sessions = new Map();

let db = { accounts: {}, players: {}, rooms: { [WORLD_ID]: [] } };
try { db = JSON.parse(fs.readFileSync(DB, 'utf8')); } catch {}

function persist() {
  try {
    fs.mkdirSync(path.dirname(DB), { recursive: true });
    const durable = {
      accounts: db.accounts || {},
      players: db.players || {},
      rooms: { [WORLD_ID]: [] },
      updatedAt: Date.now(),
    };
    fs.writeFileSync(DB + '.tmp', JSON.stringify(durable, null, 2));
    fs.renameSync(DB + '.tmp', DB);
  } catch (e) {
    console.error('persist failed', e.message);
  }
}

function frame(data, opcode = 1) {
  const p = Buffer.isBuffer(data) ? data : Buffer.from(typeof data === 'string' ? data : JSON.stringify(data));
  let h;
  if (p.length < 126) h = Buffer.from([0x80 | opcode, p.length]);
  else if (p.length < 65536) {
    h = Buffer.alloc(4);
    h[0] = 0x80 | opcode;
    h[1] = 126;
    h.writeUInt16BE(p.length, 2);
  } else {
    h = Buffer.alloc(10);
    h[0] = 0x80 | opcode;
    h[1] = 127;
    h.writeBigUInt64BE(BigInt(p.length), 2);
  }
  return Buffer.concat([h, p]);
}

function send(c, obj) {
  if (!c || c.dead || c.socket.destroyed) return;
  try { c.socket.write(frame(obj)); } catch {}
}

function broadcast(room, obj, except) {
  for (const c of clients.values()) {
    if (c.room === room && c !== except && c.player) send(c, obj);
  }
}

function cleanText(v, max) {
  return String(v ?? '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);
}

function safeName(v) {
  return cleanText(v, 16).replace(/[^\p{L}\p{N}_ -]/gu, '') || 'Guest';
}

function safeUsername(v, fallback) {
  const u = String(v || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 16);
  return /^[a-z0-9_]{3,16}$/.test(u) ? u : (fallback || 'guest');
}

function safeColor(v, fallback = '#d99068') {
  return /^#[0-9a-fA-F]{6}$/.test(v || '') ? v : fallback;
}

function safeChoice(v, allowed, fallback) {
  return allowed.includes(v) ? v : fallback;
}

const SPECIES = [
  'cat', 'dog', 'rabbit', 'fox', 'panda', 'bear', 'pig', 'wolf', 'deer', 'frog',
  'raccoon', 'dragon', 'cow', 'sheep', 'mouse', 'squirrel', 'otter', 'hedgehog',
  'duck', 'penguin',
];
const HAIRS = ['none', 'tuft', 'fringe', 'messy', 'neat', 'spiky'];
const OUTFITS = ['none', 'hoodie', 'vest', 'dress', 'apron', 'coat', 'overalls'];
const ACCESSORIES = ['none', 'scarf', 'glasses', 'crown', 'hat', 'flower', 'backpack'];
const EXPRESSIONS = ['happy', 'calm', 'surprised', 'curious', 'sleepy', 'excited'];
const ANIMS = ['idle', 'walk', 'run', 'sit', 'jump', 'sleep', 'wave', 'emote'];

function clamp(n, min, max, fallback) {
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizePlayer(input, id, fallbackName) {
  const p = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const name = safeName(p.name || fallbackName);
  const username = safeUsername(
    p.username,
    name.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 16) || 'guest'
  );
  return {
    id,
    name,
    username,
    bio: cleanText(p.bio, 120),
    species: safeChoice(p.species, SPECIES, 'cat'),
    color: safeColor(p.color),
    hair: safeChoice(p.hair, HAIRS, 'tuft'),
    hairColor: safeColor(p.hairColor, '#59443d'),
    outfit: safeChoice(p.outfit, OUTFITS, 'hoodie'),
    accessory: safeChoice(p.accessory, ACCESSORIES, 'none'),
    expression: safeChoice(p.expression, EXPRESSIONS, 'happy'),
    x: clamp(Number(p.x), 20, WORLD.width - 20, 480),
    y: clamp(Number(p.y), 20, WORLD.height - 20, 510),
    dir: [0, 1, 2, 3].includes(p.dir) ? p.dir : 0,
    anim: safeChoice(p.anim, ANIMS, 'idle'),
  };
}

function onlineCount(room = WORLD_ID) {
  return [...clients.values()].filter(c => c.player && c.room === room).length;
}

function playerList(room = WORLD_ID) {
  return [...clients.values()].filter(c => c.player && c.room === room).map(c => c.player);
}

function onMessage(c, m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return;
  const now = Date.now();

  c.rate = (c.rate || []).filter(t => now - t < 1000);
  if (c.rate.length >= 40) {
    send(c, { type: 'error', message: 'Terlalu banyak pesan. Tunggu sebentar.' });
    return;
  }
  c.rate.push(now);

  if (m.type === 'join') {
    if (c.player) return;
    if (c.lastJoin && now - c.lastJoin < JOIN_COOLDOWN_MS) {
      send(c, { type: 'error', message: 'Tunggu sebentar sebelum join lagi.' });
      return;
    }
    c.lastJoin = now;

    if (onlineCount() >= MAX_PLAYERS) {
      send(c, { type: 'error', message: 'Dunia sedang penuh (maksimum 50 pemain).' });
      try { c.socket.end(); } catch {}
      return;
    }

    let resumed = false;
    let sessionToken = typeof m.session === 'string' ? m.session.slice(0, 64) : null;
    if (sessionToken && sessions.has(sessionToken)) {
      const s = sessions.get(sessionToken);
      if (now - s.lastSeen < 5 * 60 * 1000) {
        c.player = normalizePlayer({ ...s.player, ...m.player }, c.id, s.player.name);
        c.session = sessionToken;
        resumed = true;
      }
    }

    if (!c.player) {
      c.name = safeName(m.name);
      c.player = normalizePlayer(m.player, c.id, c.name);
      c.session = crypto.randomUUID();
      sessions.set(c.session, { player: { ...c.player }, lastSeen: now });
    }

    c.room = WORLD_ID;
    c.lastMove = now;
    c.lastChat = 0;

    send(c, {
      type: 'snapshot',
      id: c.id,
      session: c.session,
      world: WORLD_ID,
      maxPlayers: MAX_PLAYERS,
      online: onlineCount(),
      resumed,
      players: playerList(),
    });
    broadcast(c.room, { type: 'player_join', player: c.player, id: c.id }, c);
    broadcast(c.room, { type: 'presence', online: onlineCount(), maxPlayers: MAX_PLAYERS });
    return;
  }

  if (!c.player) {
    send(c, { type: 'error', message: 'Join dunia terlebih dahulu.' });
    return;
  }

  if (c.session && sessions.has(c.session)) {
    sessions.get(c.session).lastSeen = now;
    sessions.get(c.session).player = { ...c.player };
  }

  if (m.type === 'move') {
    const x = Number(m.x);
    const y = Number(m.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    const elapsed = Math.max(16, now - (c.lastMove || now - 50)) / 1000;
    const dx = x - c.player.x;
    const dy = y - c.player.y;
    const dist = Math.hypot(dx, dy);
    const maxDist = MOVE_MAX_SPEED * elapsed + 24;

    let nx = x;
    let ny = y;
    if (dist > maxDist) {
      const scale = maxDist / dist;
      nx = c.player.x + dx * scale;
      ny = c.player.y + dy * scale;
      send(c, { type: 'error', message: 'Gerakan terlalu cepat; posisi dibatasi server.' });
    }

    nx = clamp(nx, 20, WORLD.width - 20, c.player.x);
    ny = clamp(ny, 20, WORLD.height - 20, c.player.y);

    c.player.x = nx;
    c.player.y = ny;
    c.player.dir = [0, 1, 2, 3].includes(m.dir) ? m.dir : c.player.dir;
    c.player.anim = safeChoice(m.anim, ANIMS, c.player.anim);

    if (m.name) c.player.name = safeName(m.name);
    if (m.username) c.player.username = safeUsername(m.username, c.player.username);
    if (m.bio !== undefined) c.player.bio = cleanText(m.bio, 120);
    if (m.species) c.player.species = safeChoice(m.species, SPECIES, c.player.species);
    if (m.color) c.player.color = safeColor(m.color, c.player.color);
    if (m.hair) c.player.hair = safeChoice(m.hair, HAIRS, c.player.hair);
    if (m.hairColor) c.player.hairColor = safeColor(m.hairColor, c.player.hairColor);
    if (m.outfit) c.player.outfit = safeChoice(m.outfit, OUTFITS, c.player.outfit);
    if (m.accessory) c.player.accessory = safeChoice(m.accessory, ACCESSORIES, c.player.accessory);
    if (m.expression) c.player.expression = safeChoice(m.expression, EXPRESSIONS, c.player.expression);

    c.lastMove = now;

    broadcast(c.room, {
      type: 'player_move',
      id: c.id,
      player: c.player,
    }, c);
    return;
  }

  if (m.type === 'chat') {
    if (now - (c.lastChat || 0) < CHAT_COOLDOWN_MS) {
      send(c, { type: 'error', message: 'Chat terlalu cepat.' });
      return;
    }
    const text = cleanText(m.text, 120);
    if (!text) return;
    c.lastChat = now;
    broadcast(c.room, {
      type: 'chat',
      id: c.id,
      name: c.player.name,
      username: c.player.username,
      text,
      at: now,
    });
    return;
  }

  if (m.type === 'emote') {
    const emote = safeChoice(m.emote, ['wave', 'happy', 'sleep', 'sit', 'jump'], null);
    if (!emote) return;
    c.player.anim = emote;
    broadcast(c.room, {
      type: 'player_emote',
      id: c.id,
      emote,
      player: c.player,
    });
    return;
  }

  if (m.type === 'ping') {
    send(c, { type: 'pong', t: m.t || now, serverTime: now });
    return;
  }

  if (m.type === 'who') {
    send(c, {
      type: 'presence',
      online: onlineCount(),
      maxPlayers: MAX_PLAYERS,
      players: playerList().map(p => ({
        id: p.id,
        name: p.name,
        username: p.username,
        species: p.species,
      })),
    });
    return;
  }
}

function parseFrames(c, data) {
  c.buf = Buffer.concat([c.buf, data]);
  while (c.buf.length >= 2) {
    const b0 = c.buf[0];
    const b1 = c.buf[1];
    const opcode = b0 & 0x0f;
    const masked = (b1 & 0x80) !== 0;
    let len = b1 & 0x7f;
    let off = 2;
    if (len === 126) {
      if (c.buf.length < 4) return;
      len = c.buf.readUInt16BE(2);
      off = 4;
    } else if (len === 127) {
      if (c.buf.length < 10) return;
      const big = c.buf.readBigUInt64BE(2);
      if (big > 1_000_000n) { c.socket.destroy(); return; }
      len = Number(big);
      off = 10;
    }
    const maskLen = masked ? 4 : 0;
    if (c.buf.length < off + maskLen + len) return;
    let payload = c.buf.subarray(off + maskLen, off + maskLen + len);
    if (masked) {
      const mask = c.buf.subarray(off, off + 4);
      payload = Buffer.from(payload);
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i % 4];
    }
    c.buf = c.buf.subarray(off + maskLen + len);

    if (opcode === 8) {
      try { c.socket.end(); } catch {}
      return;
    }
    if (opcode === 9) {
      try { c.socket.write(frame(payload, 10)); } catch {}
      c.alive = true;
      continue;
    }
    if (opcode === 10) {
      c.alive = true;
      continue;
    }
    if (opcode === 1) {
      try {
        onMessage(c, JSON.parse(payload.toString()));
      } catch {
        send(c, { type: 'error', message: 'Invalid JSON' });
      }
    }
  }
}

function drop(c) {
  if (!c || c.dead) return;
  c.dead = true;
  clients.delete(c.id);
  if (c.player) {
    broadcast(c.room, { type: 'player_leave', id: c.id, name: c.player.name });
    broadcast(c.room, { type: 'presence', online: onlineCount(), maxPlayers: MAX_PLAYERS });
    if (c.session) {
      sessions.set(c.session, {
        player: { ...c.player },
        lastSeen: Date.now(),
      });
    }
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [tok, s] of sessions) {
    if (now - s.lastSeen > 10 * 60 * 1000) sessions.delete(tok);
  }
}, 60_000).unref();

const server = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/health/') {
    res.writeHead(200, {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    });
    return res.end(JSON.stringify({
      ok: true,
      version: '1.4.0',
      online: onlineCount(),
      maxPlayers: MAX_PLAYERS,
      world: WORLD_ID,
      rooms: [WORLD_ID],
      sessions: sessions.size,
    }));
  }
  if (req.url === '/' || req.url === '') {
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Animal Town multiplayer server 1.2.0 — open world shared room.\n');
  }
  res.writeHead(404);
  res.end('Not found');
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (
    !key ||
    req.headers.upgrade?.toLowerCase() !== 'websocket' ||
    req.headers['sec-websocket-version'] !== '13'
  ) {
    socket.destroy();
    return;
  }
  const accept = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
      accept +
      '\r\n\r\n'
  );
  const c = {
    id: crypto.randomUUID(),
    socket,
    buf: Buffer.alloc(0),
    room: null,
    player: null,
    session: null,
    dead: false,
    alive: true,
    lastMove: 0,
    lastChat: 0,
    lastJoin: 0,
    rate: [],
  };
  clients.set(c.id, c);
  socket.on('data', d => parseFrames(c, d));
  socket.on('close', () => drop(c));
  socket.on('end', () => drop(c));
  socket.on('error', () => drop(c));
});

const heartbeat = setInterval(() => {
  for (const c of clients.values()) {
    if (!c.alive) {
      try { c.socket.destroy(); } catch {}
      drop(c);
      continue;
    }
    c.alive = false;
    if (!c.socket.destroyed) {
      try { c.socket.write(frame(Buffer.from('animal-town-heartbeat'), 9)); } catch {}
    }
  }
}, 25000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Animal Town ${WORLD_ID} v1.4.0 listening on :${PORT} (max ${MAX_PLAYERS})`);
});

function shutdown() {
  clearInterval(heartbeat);
  for (const c of clients.values()) {
    try { c.socket.end(); } catch {}
  }
  persist();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
