/**
 * Animal Town 1.2.0 — Network client
 * Shared open-world multiplayer with reconnect + session resume.
 */
export class Network {
  constructor(game) {
    this.game = game;
    this.ws = null;
    this.url = localStorage.getItem('animal-town-server') || 'wss://animal-town.panjisamudra745.workers.dev/ws';
    this.connected = false;
    this.connecting = false;
    this.intentional = false;
    this.session = localStorage.getItem('animal-town-session') || null;
    this.myId = null;
    this.online = 0;
    this.maxPlayers = 50;
    this.latency = null;
    this.retryTimer = null;
    this.retryAttempt = 0;
    this.pingTimer = null;
    this.moveTimer = null;
    this.lastMoveSent = 0;
  }

  connect(name, player) {
    this.intentional = false;
    this.pendingName = name;
    this.pendingPlayer = player;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this._open();
  }

  _open() {
    clearTimeout(this.retryTimer);
    this.connecting = true;
    this.connected = false;
    try {
      this.ws = new WebSocket(this.url);
    } catch (e) {
      this.connecting = false;
      this.game.toast?.('Alamat server tidak valid');
      this._scheduleRetry();
      return;
    }

    this.ws.addEventListener('open', () => {
      this.connecting = false;
      this.connected = true;
      this.retryAttempt = 0;
      this.send({
        type: 'join',
        name: this.pendingName || this.game.player?.name || 'Guest',
        player: this.pendingPlayer || this.game.player,
        session: this.session,
      });
      this._startPing();
      this.game.toast?.('Terhubung ke server');
      this.game.ui?.();
    });

    this.ws.addEventListener('message', (ev) => {
      let m;
      try {
        m = JSON.parse(typeof ev.data === 'string' ? ev.data : '');
      } catch {
        return;
      }
      this._onMessage(m);
    });

    this.ws.addEventListener('close', () => {
      this.connected = false;
      this.connecting = false;
      this._stopPing();
      this.game.remotePlayers?.clear?.();
      this.game.ui?.();
      if (!this.intentional) {
        this.game.toast?.('Koneksi terputus. Mencoba ulang…');
        this._scheduleRetry();
      }
    });

    this.ws.addEventListener('error', () => {
      // close handler will fire
    });
  }

  _scheduleRetry() {
    if (this.intentional) return;
    clearTimeout(this.retryTimer);
    this.retryAttempt = Math.min(this.retryAttempt + 1, 8);
    const delay = Math.min(15000, 800 * Math.pow(1.6, this.retryAttempt));
    this.retryTimer = setTimeout(() => this._open(), delay);
  }

  _startPing() {
    this._stopPing();
    this.pingTimer = setInterval(() => {
      if (!this.connected) return;
      this.send({ type: 'ping', t: Date.now() });
    }, 8000);
  }

  _stopPing() {
    clearInterval(this.pingTimer);
    this.pingTimer = null;
  }

  _onMessage(m) {
    if (!m || typeof m !== 'object') return;

    if (m.type === 'snapshot') {
      this.myId = m.id;
      if (m.session) {
        this.session = m.session;
        try { localStorage.setItem('animal-town-session', m.session); } catch {}
      }
      this.online = m.online ?? (m.players?.length || 0);
      this.maxPlayers = m.maxPlayers || 50;
      this.game.remotePlayers?.clear?.();
      for (const p of m.players || []) {
        if (p.id !== this.myId) this.game.remotePlayers.set(p.id, p);
      }
      if (m.resumed) this.game.toast?.('Sesi dilanjutkan');
      this.game.ui?.();
      return;
    }

    if (m.type === 'player_join') {
      if (m.player?.id && m.player.id !== this.myId) {
        this.game.remotePlayers.set(m.player.id, m.player);
        this.game.toast?.(`${m.player.name} bergabung`);
      }
      this.game.ui?.();
      return;
    }

    if (m.type === 'player_leave') {
      this.game.remotePlayers.delete(m.id);
      if (m.name) this.game.toast?.(`${m.name} keluar`);
      this.game.ui?.();
      return;
    }

    if (m.type === 'player_move' || m.type === 'player_emote') {
      if (m.player?.id && m.player.id !== this.myId) {
        this.game.remotePlayers.set(m.player.id, m.player);
      } else if (m.id && m.id !== this.myId && m.player) {
        this.game.remotePlayers.set(m.id, m.player);
      }
      return;
    }

    if (m.type === 'chat') {
      this.game.chatMessage?.(m.name, m.text);
      return;
    }

    if (m.type === 'presence') {
      this.online = m.online ?? this.online;
      this.maxPlayers = m.maxPlayers || this.maxPlayers;
      this.game.ui?.();
      return;
    }

    if (m.type === 'pong') {
      if (typeof m.t === 'number') this.latency = Math.max(0, Date.now() - m.t);
      return;
    }

    if (m.type === 'error') {
      this.game.toast?.(m.message || 'Kesalahan server');
      return;
    }
  }

  send(obj) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  /** Throttled movement sync (~10 Hz). */
  move(p) {
    if (!this.connected) return;
    const now = Date.now();
    if (now - this.lastMoveSent < 90) return;
    this.lastMoveSent = now;
    this.send({
      type: 'move',
      x: p.x,
      y: p.y,
      dir: p.dir,
      anim: p.anim || 'walk',
      name: p.name,
      username: p.username,
      bio: p.bio,
      species: p.species,
      color: p.color,
      hair: p.hair,
      hairColor: p.hairColor,
      outfit: p.outfit,
      accessory: p.accessory,
      expression: p.expression,
    });
  }

  chat(text) {
    const t = String(text || '').trim().slice(0, 120);
    if (!t) return;
    if (!this.connected) {
      this.game.toast?.('Hubungkan ke server untuk chat online');
      return;
    }
    this.send({ type: 'chat', text: t });
  }

  emote(emote) {
    if (!this.connected) return;
    this.send({ type: 'emote', emote });
  }

  who() {
    if (!this.connected) return;
    this.send({ type: 'who' });
  }

  close() {
    this.intentional = true;
    clearTimeout(this.retryTimer);
    this._stopPing();
    try { this.ws?.close(); } catch {}
    this.ws = null;
    this.connected = false;
    this.connecting = false;
  }
}
