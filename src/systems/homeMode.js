// Player home interior: walking, furniture interaction, placement/move/remove editing, drawing.
import { GRID, FURNITURE, FURNACE_RECIPE } from '../data/furniture.js';
import * as H from './home.js';
import { clamp } from '../engine/math.js';
import { world } from '../world/world.js';
const CELL = GRID.cell, RW = GRID.cols * CELL, RH = GRID.rows * CELL;
export class HomeController {
  constructor(game) {
    this.g = game; this.active = false; this.edit = false; this.pending = null; this.movingUid = null; this.selected = null;
    this.cursor = { gx: 5, gy: 4 }; this.pos = { x: RW / 2, y: RH - 34 }; this.sitting = null; this.lay = { ox: 0, oy: 0, s: 1 }; this.cd = 0; this.activeUid = null;
    this.buildDom();
    game.renderer.c.addEventListener('pointerdown', (e) => this.pointer(e));
  }
  buildDom() {
    const bar = document.createElement('div'); bar.id = 'homeBar'; bar.className = 'home-bar'; bar.style.display = 'none';
    bar.innerHTML = '<div id="homeHint" class="home-hint"></div><div class="home-btns"><button data-hb="decor">🛋 DEKORASI</button><button data-hb="edit">✎ EDIT</button><button data-hb="exit">🚪 KELUAR</button></div><div class="home-btns" id="homeEditBtns"><button data-hb="confirm">✔ TARUH</button><button data-hb="move">⇄ PINDAH</button><button data-hb="rotate">↻ PUTAR</button><button data-hb="store">⤓ SIMPAN</button><button data-hb="cancel">✕ BATAL</button></div>';
    document.getElementById('app').appendChild(bar); this.bar = bar;
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-hb]'); if (b) this.hb(b.dataset.hb); });
  }
  hb(a) {
    if (a === 'decor') this.g.openPanel('home');
    else if (a === 'edit') { this.edit = !this.edit; if (!this.edit) this.cancel(); this.refresh(); }
    else if (a === 'exit') this.exit();
    else if (a === 'confirm') this.confirm();
    else if (a === 'move' && this.selected) this.startMove(this.selected);
    else if (a === 'rotate' && this.selected) { const r = H.rotateFurniture(this.g.home, this.selected); this.g.toast(r.ok ? 'Furnitur diputar' : r.error); if (r.ok) this.g.save(); this.refresh(); }
    else if (a === 'store' && this.selected) { const r = H.remove(this.g.home, this.selected); this.g.toast(r.ok ? 'Furnitur disimpan ke tas dekorasi' : r.error); if (r.ok) { this.selected = null; this.g.save(); } this.refresh(); }
    else if (a === 'cancel') this.cancel();
  }
  refresh() {
    const b = this.bar, set = (sel, show) => { b.querySelectorAll(sel).forEach((x) => { x.style.display = show ? '' : 'none'; }); };
    const eb = b.querySelector('#homeEditBtns'); const busy = this.pending || this.movingUid;
    eb.style.display = busy || this.selected ? 'flex' : 'none';
    set('[data-hb=confirm]', !!busy); set('[data-hb=move]', !!this.selected && !busy); set('[data-hb=rotate]', !!this.selected && !busy); set('[data-hb=store]', !!this.selected && !busy);
    b.querySelector('[data-hb=edit]').textContent = this.edit ? '✔ SELESAI EDIT' : '✎ EDIT';
    const f = (t) => FURNITURE[t]?.name || '';
    this.setHint(this.pending ? `Pasang ${f(this.pending)}: ketuk lantai / panah + E` : this.movingUid ? 'Pindahkan: ketuk lantai tujuan / panah + E' : this.selected ? `Dipilih: ${f(H.find(this.g.home, this.selected)?.type)}` : this.edit ? 'Mode edit: ketuk furnitur untuk memilih' : 'E dekat furnitur = pakai · berjalan ke pintu = keluar');
  }
  setHint(t) { this.bar.querySelector('#homeHint').textContent = t; }
  door() { const h = world.houses.find((x) => x.owner === 'player'); return h ? { x: h.x + h.w / 2, y: h.y + h.h + 22 } : null; }
  nearDoor() { const d = this.door(); return !!d && Math.hypot(this.g.player.x - d.x, this.g.player.y - d.y) < 75; }
  goHome() { const d = this.door(); if (d) { this.g.player.x = d.x; this.g.player.y = d.y; } this.enter(); }
  enter() {
    if (this.active) return; this.active = true; this.edit = false; this.sitting = null; this.cancel(true);
    this.pos = { x: RW / 2, y: RH - 34 }; this.g.player.dir = 3; document.body.classList.add('in-home'); this.bar.style.display = 'flex';
    this.g.toast('Selamat datang di rumahmu'); this.refresh(); this.g.ui();
  }
  exit() {
    if (!this.active) return; this.active = false; this.edit = false; this.cancel(true); this.sitting = null; this.g.player.anim = 'idle';
    this.bar.style.display = 'none'; document.body.classList.remove('in-home'); this.g.closePanel(); this.g.save(); this.g.ui();
  }
  tick() { if (this.g.time % 60 === 0) H.furnaceTick(this.g.home, 1); }
  rect(it) { const z = H.furnitureSize(it.type, it.rotation || 0); return { x: it.gx * CELL, y: it.gy * CELL, w: z.w * CELL, h: z.h * CELL }; }
  free(x, y) {
    const door = Math.abs(x - RW / 2) < CELL;
    if (x < 14 || x > RW - 14 || y < 24 || y > (door ? RH - 4 : RH - 16)) return false;
    for (const it of this.g.home.items) { if (!FURNITURE[it.type].solid) continue; const r = this.rect(it); if (x + 9 > r.x && x - 9 < r.x + r.w && y + 13 > r.y && y - 2 < r.y + r.h) return false; }
    return true;
  }
  update(dx, dy) {
    const p = this.g.player; this.cd = Math.max(0, this.cd - 1);
    if (this.pending || this.movingUid) {
      const sx = Math.abs(dx) > .5 ? Math.sign(dx) : 0, sy = Math.abs(dy) > .5 ? Math.sign(dy) : 0;
      if ((sx || sy) && !this.cd) { this.cursor.gx = clamp(this.cursor.gx + sx, 0, GRID.cols - 1); this.cursor.gy = clamp(this.cursor.gy + sy, 0, GRID.rows - 1); this.cd = 7; }
      p.anim = 'idle'; return;
    }
    if (this.sitting) { if (dx || dy) this.sitting = null; else { p.anim = 'sit'; return; } }
    const sp = p.speed * .85, nx = this.pos.x + dx * sp, ny = this.pos.y + dy * sp;
    if (this.free(nx, this.pos.y)) this.pos.x = nx; if (this.free(this.pos.x, ny)) this.pos.y = ny;
    p.anim = dx || dy ? (p.speed > 3 ? 'run' : 'walk') : 'idle';
    if (dx || dy) { p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); this.g.audio.play('step'); }
    if (this.pos.y > RH - 8 && Math.abs(this.pos.x - RW / 2) < CELL) this.exit();
  }
  dist(it) { const r = this.rect(it), dx = Math.max(r.x - this.pos.x, 0, this.pos.x - (r.x + r.w)), dy = Math.max(r.y - this.pos.y, 0, this.pos.y - (r.y + r.h)); return Math.hypot(dx, dy); }
  nearest() { let b = null, d = 30; for (const it of this.g.home.items) { const v = this.dist(it); if (v < d) { d = v; b = it; } } return b; }
  interact() {
    if (this.pending || this.movingUid) return this.confirm();
    if (this.sitting) { this.sitting = null; return; }
    const it = this.nearest();
    if (!it) { if (this.pos.y > RH - 60 && Math.abs(this.pos.x - RW / 2) < 50) this.exit(); else this.g.toast('Tidak ada furnitur di dekatmu'); return; }
    this.use(it);
  }
  use(it) {
    const g = this.g, f = FURNITURE[it.type], r = this.rect(it); this.activeUid = it.uid;
    switch (f.action) {
      case 'sit': this.sitting = it.uid; this.pos = { x: r.x + r.w / 2, y: r.y + r.h / 2 - 4 }; g.toast('Duduk · gerak untuk berdiri'); break;
      case 'toggle': it.state.on = !it.state.on; g.audio.play('ui'); g.toast(it.state.on ? 'Lampu menyala' : 'Lampu mati'); g.save(); break;
      case 'water': it.state.watered = g.day; g.audio.play('plant'); g.toast('Tanaman disiram, segar 3 hari'); g.save(); break;
      case 'sleep': { if (g.hour >= 6) g.day++; g.hour = 6; g.isNight = false; g.weather = 'clear'; g.toast(`Tidur nyenyak… Hari ${g.day}, 06:00`); g.ui(); g.save(); break; }
      case 'wardrobe': g.openPanel('character'); break;
      case 'chest': g.openPanel('chest'); break;
      case 'furnace': g.openPanel('furnace'); break;
      default: g.toast(f.name);
    }
  }
  startPlace(type) { this.pending = type; this.movingUid = null; this.selected = null; this.edit = true; this.cursor = { gx: 5, gy: 3 }; this.g.closePanel(); this.refresh(); }
  startMove(uid) { const it = H.find(this.g.home, uid); if (!it) return; this.movingUid = uid; this.pending = null; this.cursor = { gx: it.gx, gy: it.gy }; this.edit = true; this.g.closePanel(); this.refresh(); }
  confirm() {
    const g = this.g, { gx, gy } = this.cursor; let r;
    if (this.pending) { r = H.place(g.home, this.pending, gx, gy); if (r.ok) { g.toast(FURNITURE[this.pending].name + ' dipasang'); if (!(g.home.owned[this.pending] > 0)) this.pending = null; } }
    else if (this.movingUid) { r = H.move(g.home, this.movingUid, gx, gy); if (r.ok) { g.toast('Furnitur dipindahkan'); this.movingUid = null; } }
    else return;
    if (!r.ok) g.toast(r.error); else g.save(); this.refresh();
  }
  cancel(silent) { this.pending = null; this.movingUid = null; this.selected = null; if (!silent) this.refresh(); }
  itemAt(gx, gy) { return this.g.home.items.find((it) => { const z = H.furnitureSize(it.type, it.rotation || 0); return gx >= it.gx && gx < it.gx + z.w && gy >= it.gy && gy < it.gy + z.h; }); }
  pointer(e) {
    if (!this.active || document.getElementById('modalRoot').innerHTML) return;
    const { ox, oy, s } = this.lay, x = (e.clientX - ox) / s, y = (e.clientY - oy) / s;
    if (x < 0 || y < 0 || x >= RW || y >= RH) return;
    const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
    if (this.pending || this.movingUid) { this.cursor = { gx, gy }; this.confirm(); return; }
    const it = this.itemAt(gx, gy);
    if (this.edit) { this.selected = it ? it.uid : null; this.refresh(); return; }
    if (it) { if (this.dist(it) < 34) this.use(it); else this.g.toast('Dekati ' + FURNITURE[it.type].name + ' dulu'); }
  }
  draw(r) {
    const c = r.ctx, g = this.g, s = Math.max(.5, Math.min(2, (r.w - 16) / RW, (r.h - 200) / (RH + 80)));
    const ox = (r.w - RW * s) / 2, oy = 74 + 80 * s + Math.max(0, (r.h - 74 - 110 - (RH + 80) * s) / 2);
    this.lay = { ox, oy, s };
    c.clearRect(0, 0, r.w, r.h); c.fillStyle = '#26232e'; c.fillRect(0, 0, r.w, r.h);
    c.save(); c.translate(ox, oy); c.scale(s, s);
    c.fillStyle = '#e3d3b5'; c.fillRect(-10, -80, RW + 20, 80); c.fillStyle = '#c9b48f'; c.fillRect(-10, -18, RW + 20, 18);
    for (const wx of [70, 350]) { c.fillStyle = '#7a5a3f'; c.fillRect(wx - 4, -68, 68, 50); c.fillStyle = g.isNight ? '#1b2a4a' : '#9fd3e6'; c.fillRect(wx, -64, 60, 42); c.fillStyle = '#7a5a3f'; c.fillRect(wx + 28, -64, 4, 42); }
    for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) { c.fillStyle = (x + y) % 2 ? '#c89b6a' : '#c19463'; c.fillRect(x * CELL, y * CELL, CELL, CELL); c.fillStyle = '#a97d52'; c.fillRect(x * CELL, y * CELL + CELL - 2, CELL, 2); }
    c.fillStyle = '#6b4a36'; c.fillRect(GRID.doorCols[0] * CELL, RH - 6, CELL * 2, 10); c.fillStyle = '#fff0c6'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('KELUAR ↓', RW / 2, RH + 18);
    if (this.edit || this.pending || this.movingUid) { c.strokeStyle = '#ffffff33'; c.lineWidth = 1; for (let x = 0; x <= GRID.cols; x++) { c.beginPath(); c.moveTo(x * CELL, 0); c.lineTo(x * CELL, RH); c.stroke(); } for (let y = 0; y <= GRID.rows; y++) { c.beginPath(); c.moveTo(0, y * CELL); c.lineTo(RW, y * CELL); c.stroke(); } }
    const list = [...g.home.items.map((it) => ({ y: this.rect(it).y + this.rect(it).h, it })), { y: this.pos.y + 13, player: true }].sort((a, b) => a.y - b.y);
    for (const e of list) {
      if (e.player) { const p = g.player; r.animal(this.pos.x, this.pos.y + (this.sitting ? 4 : 0), p.species, p.color, p.name, p.dir || 0, g.time / 5, false, p); continue; }
      const rc = this.rect(e.it); c.save(); c.translate(rc.x + rc.w / 2, rc.y + rc.h / 2); const baseW = FURNITURE[e.it.type].w * CELL, baseH = FURNITURE[e.it.type].h * CELL; if (e.it.rotation) c.rotate(Math.PI / 2); c.translate(-baseW / 2, -baseH / 2); drawItem(c, e.it.type, baseW, baseH, e.it.state, g); c.restore();
      if (e.it.uid === this.selected || e.it.uid === this.movingUid) { c.strokeStyle = '#ffd873'; c.lineWidth = 2; c.strokeRect(rc.x + 1, rc.y + 1, rc.w - 2, rc.h - 2); }
    }
    const t = this.pending || (this.movingUid && H.find(g.home, this.movingUid)?.type);
    if (t) { const f = FURNITURE[t], ok = H.canPlace(g.home, t, this.cursor.gx, this.cursor.gy, this.movingUid).ok; c.fillStyle = ok ? '#7dff9a77' : '#ff6a6a77'; c.fillRect(this.cursor.gx * CELL, this.cursor.gy * CELL, f.w * CELL, f.h * CELL); }
    if (g.isNight) { c.fillStyle = '#10243b77'; c.fillRect(0, 0, RW, RH); for (const it of g.home.items) if (it.type === 'lamp' && it.state.on) { const rc = this.rect(it), gr = c.createRadialGradient(rc.x + 20, rc.y + 14, 4, rc.x + 20, rc.y + 14, 110); gr.addColorStop(0, '#ffdc8aaa'); gr.addColorStop(1, '#ffdc8a00'); c.fillStyle = gr; c.fillRect(rc.x - 100, rc.y - 100, 240, 240); } }
    c.restore();
  }
}
function drawItem(c, type, W, H, st, g) {
  switch (type) {
    case 'chair': c.fillStyle = '#8a5a38'; c.fillRect(8, 6, 24, 8); c.fillStyle = '#b98255'; c.fillRect(8, 14, 24, 18); c.fillStyle = '#7a4a2e'; c.fillRect(10, 30, 4, 8); c.fillRect(26, 30, 4, 8); break;
    case 'table': c.fillStyle = '#7a4a2e'; c.fillRect(6, 26, 6, 12); c.fillRect(W - 12, 26, 6, 12); c.fillStyle = '#b07a4a'; c.fillRect(2, 8, W - 4, 22); c.fillStyle = '#c99562'; c.fillRect(4, 10, W - 8, 6); break;
    case 'lamp': c.fillStyle = '#5b4636'; c.fillRect(18, 16, 4, 20); c.fillRect(12, 34, 16, 4); c.fillStyle = st.on ? '#ffd873' : '#cdbb8a'; c.beginPath(); c.moveTo(9, 18); c.lineTo(31, 18); c.lineTo(26, 4); c.lineTo(14, 4); c.closePath(); c.fill(); break;
    case 'plant': { const fresh = g.day - (st.watered ?? -99) < 3; c.fillStyle = '#b4694a'; c.fillRect(11, 24, 18, 13); c.fillStyle = fresh ? '#4b9b52' : '#9a9a5a'; c.fillRect(17, 8, 6, 18); c.fillRect(9, 13, 8, 6); c.fillRect(23, 11, 8, 6); break; }
    case 'bed': c.fillStyle = '#6b4a36'; c.fillRect(2, 2, W - 4, H - 4); c.fillStyle = '#f1eadb'; c.fillRect(8, 8, 28, 22); c.fillStyle = '#6fa0c9'; c.fillRect(6, 34, W - 12, H - 42); c.fillStyle = '#8bb8dd'; c.fillRect(6, 34, W - 12, 6); break;
    case 'wardrobe': c.fillStyle = '#8d5d3c'; c.fillRect(2, 4, W - 4, H - 4); c.fillStyle = '#a8764d'; c.fillRect(5, 7, W / 2 - 7, H - 10); c.fillRect(W / 2 + 2, 7, W / 2 - 7, H - 10); c.fillStyle = '#e7c35d'; c.fillRect(W / 2 - 6, 20, 3, 6); c.fillRect(W / 2 + 3, 20, 3, 6); break;
    case 'chest': c.fillStyle = '#a06a3a'; c.fillRect(4, 14, 32, 22); c.fillStyle = '#b98255'; c.fillRect(4, 8, 32, 9); c.fillStyle = '#e7c35d'; c.fillRect(18, 16, 4, 6); break;
    case 'furnace': c.fillStyle = '#7b7f86'; c.fillRect(4, 4, 32, 34); c.fillStyle = '#5f636a'; c.fillRect(4, 4, 32, 6); c.fillStyle = '#26262b'; c.fillRect(10, 16, 20, 16); if (st.job) { c.fillStyle = st.job.left > 0 ? (g.time % 20 < 10 ? '#ff9a3c' : '#ffcf5a') : '#8fe38f'; c.fillRect(13, 22, 14, 10); } break;
  }
}
