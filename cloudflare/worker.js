export { AnimalTownRoom };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return Response.json({ ok: true, service: "animal-town", platform: "cloudflare" });
    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") return new Response("WebSocket upgrade required", { status: 426 });
      const room = env.ANIMAL_TOWN_ROOM.get(env.ANIMAL_TOWN_ROOM.idFromName("main-world"));
      return room.fetch(request);
    }
    return new Response("Animal Town multiplayer server. Use /ws for WebSocket or /health for status.", { headers: { "content-type": "text/plain; charset=utf-8" } });
  }
};

class AnimalTownRoom {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async fetch(request) {
    const pair = new WebSocketPair();
    const client = pair[0], server = pair[1];
    server.accept();
    const id = crypto.randomUUID();
    server.serializeAttachment({ id, player: null, joined: false, lastChat: 0, lastMove: Date.now() });
    server.addEventListener("message", e => this.onMessage(server, e.data));
    server.addEventListener("close", () => this.leave(server));
    server.addEventListener("error", () => this.leave(server));
    return new Response(null, { status: 101, webSocket: client });
  }
  sockets() { return this.ctx.getWebSockets(); }
  state(ws) { try { return ws.deserializeAttachment() || {}; } catch { return {}; } }
  send(ws, data) { try { ws.send(JSON.stringify(data)); } catch {} }
  broadcast(data, except) { const raw = JSON.stringify(data); for (const ws of this.sockets()) if (ws !== except) { try { ws.send(raw); } catch {} } }
  online() { return this.sockets().filter(ws => this.state(ws).joined).length; }
  players() { return this.sockets().map(ws => this.state(ws)).filter(s => s.joined && s.player).map(s => s.player); }
  onMessage(ws, raw) {
    let m; try { m = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw)); } catch { this.send(ws,{type:'error',message:'Invalid JSON'}); return; }
    if (!m || typeof m !== 'object' || Array.isArray(m)) return;
    const s = this.state(ws), now = Date.now();
    if (m.type === 'join') {
      if (s.joined) return;
      if (this.online() >= 50) { this.send(ws,{type:'error',message:'Dunia sedang penuh (maksimum 50 pemain).'}); ws.close(1013,'Room full'); return; }
      const p = m.player && typeof m.player === 'object' ? m.player : {};
      const name = String(m.name || p.name || 'Guest').replace(/[<>]/g,'').slice(0,16) || 'Guest';
      const player = { ...p, id:s.id, name, x:Number.isFinite(+p.x)?+p.x:480, y:Number.isFinite(+p.y)?+p.y:510, species:String(p.species||'cat').slice(0,24), color:/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:'#d99068' };
      Object.assign(s,{joined:true,player,lastMove:now,lastChat:0}); ws.serializeAttachment(s);
      this.send(ws,{type:'snapshot',id:s.id,session:s.id,world:'animal-town',maxPlayers:50,online:this.online(),resumed:false,players:this.players()});
      this.broadcast({type:'player_join',player,id:s.id},ws);
      this.broadcast({type:'presence',online:this.online(),maxPlayers:50}); return;
    }
    if (!s.joined) { this.send(ws,{type:'error',message:'Join dunia terlebih dahulu.'}); return; }
    if (m.type === 'ping') { this.send(ws,{type:'pong',t:m.t||now,serverTime:now}); return; }
    if (m.type === 'who') { this.send(ws,{type:'presence',online:this.online(),maxPlayers:50,players:this.players().map(p=>({id:p.id,name:p.name,species:p.species}))}); return; }
    if (m.type === 'move') {
      const p=s.player, x=Number(m.x), y=Number(m.y); if (!Number.isFinite(x)||!Number.isFinite(y)) return;
      p.x=Math.max(20,Math.min(3980,x)); p.y=Math.max(20,Math.min(2980,y));
      for (const k of ['dir','anim','name','username','bio','species','color','hair','hairColor','outfit','accessory','expression']) if (m[k]!==undefined && typeof m[k]==='string' || ['dir'].includes(k)&&m[k]!==undefined) p[k]=typeof m[k]==='string'?m[k].slice(0,120):m[k];
      s.player=p; s.lastMove=now; ws.serializeAttachment(s); this.broadcast({type:'player_move',id:s.id,player:p},ws); return;
    }
    if (m.type === 'chat') {
      if (now-s.lastChat<900) { this.send(ws,{type:'error',message:'Chat terlalu cepat.'}); return; }
      const text=String(m.text||'').replace(/[<>]/g,'').trim().slice(0,120); if(!text)return;
      s.lastChat=now; ws.serializeAttachment(s); this.broadcast({type:'chat',id:s.id,name:s.player.name,username:s.player.username||'',text,at:now}); return;
    }
    if (m.type === 'emote') { const allowed=['wave','happy','sleep','sit','jump']; if(!allowed.includes(m.emote))return; s.player.anim=m.emote; ws.serializeAttachment(s); this.broadcast({type:'player_emote',id:s.id,emote:m.emote,player:s.player},ws); }
  }
  leave(ws) { const s=this.state(ws); if (!s.joined || s.leaving) return; s.leaving=true; this.broadcast({type:'player_leave',id:s.id,name:s.player?.name}); this.broadcast({type:'presence',online:Math.max(0,this.online()-1),maxPlayers:50}); }
}
