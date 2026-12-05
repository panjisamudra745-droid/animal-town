// Pure home/furniture logic (no DOM) so it can be tested in Node.
import { GRID, FURNITURE, FURNACE_RECIPE } from '../data/furniture.js';
import { invAdd, invTake, invCount, slotsUsed, takeAll } from './inv.js';
export const HOME_VERSION = 2;
export const HOME_UPGRADES = [null, { level: 2, name: 'Rumah Nyaman', price: 500, chestSlots: 30 }, { level: 3, name: 'Rumah Luas', price: 1500, chestSlots: 40 }, { level: 4, name: 'Rumah Impian', price: 4000, chestSlots: 60 }];
export const homeUpgrade = (home) => HOME_UPGRADES[home.level] || null;
export const chestCapacity = (home) => HOME_UPGRADES[home.level - 1]?.chestSlots || 20;
export function upgradeHome(home, coins) { const next = homeUpgrade(home); if (!next) return { ok: false, error: 'Rumah sudah mencapai tingkat maksimum', coins }; if (!Number.isFinite(coins) || coins < next.price) return { ok: false, error: `Butuh ${next.price} koin untuk upgrade`, coins }; home.level = next.level; home.name = next.name; return { ok: true, coins: coins - next.price, level: next.level, name: next.name }; }
export function furnitureSize(type, rotation = 0) { const f = FURNITURE[type]; if (!f) return null; return rotation % 180 ? { w: f.h, h: f.w } : { w: f.w, h: f.h }; }
export function rotateFurniture(home, uid) { const it = find(home, uid); if (!it) return { ok: false, error: 'Furnitur tidak ada' }; const rotation = ((it.rotation || 0) + 90) % 180; const c = canPlace(home, it.type, it.gx, it.gy, uid, rotation); if (!c.ok) return c; it.rotation = rotation; return { ok: true, rotation }; }
export function newHome() {
  return { version: HOME_VERSION, level: 1, name: 'Rumah Awal', ownerId: 'local', nextUid: 5, owned: { plant: 1, lamp: 1 },
    items: [{ uid: 1, type: 'bed', gx: 1, gy: 1, state: {} }, { uid: 2, type: 'table', gx: 6, gy: 3, state: {} }, { uid: 3, type: 'chair', gx: 6, gy: 2, state: {} }, { uid: 4, type: 'wardrobe', gx: 8, gy: 1, state: {} }] };
}
const inDoorway = (gx, gy, w, h) => { for (let x = gx; x < gx + w; x++) for (let y = gy; y < gy + h; y++) if (y === GRID.rows - 1 && GRID.doorCols.includes(x)) return true; return false; };
export function canPlace(home, type, gx, gy, ignoreUid = null, rotation = 0) {
  const f = FURNITURE[type]; if (!f) return { ok: false, error: 'Furnitur tidak dikenal' };
  const size = furnitureSize(type, rotation);
  if (!Number.isInteger(gx) || !Number.isInteger(gy) || gx < 0 || gy < 0 || gx + size.w > GRID.cols || gy + size.h > GRID.rows) return { ok: false, error: 'Di luar ruangan' };
  if (inDoorway(gx, gy, size.w, size.h)) return { ok: false, error: 'Jangan halangi pintu' };
  for (const o of home.items) { if (o.uid === ignoreUid) continue; const g = FURNITURE[o.type]; const os = furnitureSize(o.type, o.rotation || 0); if (gx < o.gx + os.w && gx + size.w > o.gx && gy < o.gy + os.h && gy + size.h > o.gy) return { ok: false, error: 'Tempat sudah terisi' }; }
  return { ok: true };
}
export function buy(home, coins, type) {
  const f = FURNITURE[type]; if (!f) return { ok: false, error: 'Furnitur tidak dikenal', coins };
  if (coins < f.price) return { ok: false, error: 'Koin tidak cukup', coins };
  home.owned[type] = (home.owned[type] || 0) + 1; return { ok: true, coins: coins - f.price };
}
export function place(home, type, gx, gy) {
  if (!(home.owned[type] > 0)) return { ok: false, error: 'Kamu tidak punya furnitur ini' };
  const c = canPlace(home, type, gx, gy); if (!c.ok) return c;
  home.owned[type]--; const uid = home.nextUid++;
  home.items.push({ uid, type, gx, gy, rotation: 0, state: FURNITURE[type].action === 'chest' ? { chest: [] } : {} }); return { ok: true, uid };
}
export const find = (home, uid) => home.items.find((i) => i.uid === uid);
export function move(home, uid, gx, gy) {
  const it = find(home, uid); if (!it) return { ok: false, error: 'Furnitur tidak ada' };
  const c = canPlace(home, it.type, gx, gy, uid, it.rotation || 0); if (!c.ok) return c; it.gx = gx; it.gy = gy; return { ok: true };
}
export function remove(home, uid) {
  const it = find(home, uid); if (!it) return { ok: false, error: 'Furnitur tidak ada' };
  if (it.state.chest?.length) return { ok: false, error: 'Kosongkan chest dulu' };
  if (it.state.job) return { ok: false, error: 'Tungku masih bekerja / ada hasil' };
  home.items.splice(home.items.indexOf(it), 1); home.owned[it.type] = (home.owned[it.type] || 0) + 1; return { ok: true };
}
export function chestDeposit(home, uid, inv, id, n) {
  const it = find(home, uid); if (!it || it.type !== 'chest') return { ok: false, error: 'Bukan chest' };
  if (!(n > 0) || invCount(inv, id) < n) return { ok: false, error: 'Item tidak cukup' };
  const trial = it.state.chest.map((x) => ({ ...x })); invAdd(trial, id, n);
  if (slotsUsed(trial) > chestCapacity(home)) return { ok: false, error: 'Chest penuh' };
  invTake(inv, id, n); invAdd(it.state.chest, id, n); return { ok: true };
}
export function chestWithdraw(home, uid, inv, id, n) {
  const it = find(home, uid); if (!it || it.type !== 'chest') return { ok: false, error: 'Bukan chest' };
  if (!(n > 0) || invCount(it.state.chest, id) < n) return { ok: false, error: 'Item tidak cukup' };
  invTake(it.state.chest, id, n); it.state.chest = it.state.chest.filter((x) => x.qty > 0); invAdd(inv, id, n); return { ok: true };
}
export function furnaceStart(home, uid, inv) {
  const it = find(home, uid); if (!it || it.type !== 'furnace') return { ok: false, error: 'Bukan tungku' };
  if (it.state.job) return { ok: false, error: 'Tungku sedang dipakai' };
  if (!takeAll(inv, FURNACE_RECIPE.in)) return { ok: false, error: 'Butuh 1 bijih kristal + 1 kayu' };
  it.state.job = { out: FURNACE_RECIPE.out, left: FURNACE_RECIPE.seconds }; return { ok: true };
}
export function furnaceTick(home, seconds = 1) { for (const it of home.items) if (it.state.job && it.state.job.left > 0) it.state.job.left = Math.max(0, it.state.job.left - seconds); }
export function furnaceCollect(home, uid, inv) {
  const it = find(home, uid); if (!it || it.type !== 'furnace') return { ok: false, error: 'Bukan tungku' };
  const j = it.state.job; if (!j) return { ok: false, error: 'Tidak ada hasil' }; if (j.left > 0) return { ok: false, error: `Belum selesai (${j.left} dtk)` };
  invAdd(inv, j.out, 1); delete it.state.job; return { ok: true, out: j.out };
}
// Sanitise untrusted/legacy data: drops unknown types, out-of-bounds or overlapping items.
export function validateHome(d) {
  const h = { version: HOME_VERSION, level: Number.isInteger(d?.level) ? Math.max(1, Math.min(4, d.level)) : 1, name: typeof d?.name === 'string' ? d.name.slice(0, 32) : 'Rumah Awal', ownerId: typeof d?.ownerId === 'string' ? d.ownerId.slice(0, 64) : 'local', nextUid: 1, owned: {}, items: [] };
  if (d && typeof d.owned === 'object' && d.owned) for (const [k, v] of Object.entries(d.owned)) if (FURNITURE[k] && Number.isInteger(v) && v > 0) h.owned[k] = Math.min(v, 99);
  for (const it of Array.isArray(d?.items) ? d.items : []) {
    if (!it || !FURNITURE[it.type] || !canPlace(h, it.type, it.gx, it.gy, null, it.rotation || 0).ok) continue;
    const uid = h.nextUid++; const state = it.state && typeof it.state === 'object' ? it.state : {};
    if (FURNITURE[it.type].action === 'chest') state.chest = Array.isArray(state.chest) ? state.chest.filter((x) => x && typeof x.id === 'string' && x.qty > 0).map((x) => ({ id: x.id, name: x.name || x.id, qty: Math.floor(x.qty) })) : [];
    h.items.push({ uid, type: it.type, gx: it.gx, gy: it.gy, rotation: it.rotation === 90 ? 90 : 0, state });
  }
  return h;
}
// Save migration: new saves carry d.home; old saves only had d.houseItems (['chair','lamp',...]) -> become owned stock.
export function migrateHome(d) {
  if (d?.home) return validateHome(d.home);
  const h = newHome();
  for (const t of Array.isArray(d?.houseItems) ? d.houseItems : []) if (FURNITURE[t]) h.owned[t] = (h.owned[t] || 0) + 1;
  return h;
}
