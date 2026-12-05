// Pure-logic tests for home/furniture/chest/furnace/migration (Node, no DOM).
import * as H from '../src/systems/home.js';
import { normalizeInventory, invCount, invAdd } from '../src/systems/inv.js';
let f = 0; const ok = (c, n) => { console.log((c ? 'PASS: ' : 'FAIL: ') + n); if (!c) f++; };
const h = H.newHome();
ok(h.items.length === 4 && h.owned.plant === 1, 'rumah baru punya layout awal dan stok furnitur');
ok(h.level === 1 && h.ownerId === 'local' && H.chestCapacity(h) === 20, 'rumah memiliki tingkat, kepemilikan, dan kapasitas dasar');
const hUpgrade = H.newHome(); const up1 = H.upgradeHome(hUpgrade, 500); ok(up1.ok && up1.coins === 0 && hUpgrade.level === 2 && H.chestCapacity(hUpgrade) === 30, 'upgrade rumah level 2 membuka kapasitas chest 30 slot');
ok(!H.upgradeHome(hUpgrade, 499).ok, 'upgrade ditolak jika koin tidak cukup');
H.upgradeHome(hUpgrade, 1500); H.upgradeHome(hUpgrade, 4000); ok(hUpgrade.level === 4 && !H.homeUpgrade(hUpgrade) && !H.upgradeHome(hUpgrade, 99999).ok && H.chestCapacity(hUpgrade) === 60, 'level maksimum dan kapasitas chest level 4');
ok(H.place(h, 'plant', 0, 0).ok && h.owned.plant === 0, 'pasang furnitur memakai stok');
ok(!H.place(h, 'plant', 3, 3).ok, 'tidak bisa pasang tanpa stok');
ok(!H.canPlace(h, 'lamp', 12, 0).ok && !H.canPlace(h, 'lamp', -1, 0).ok && !H.canPlace(h, 'bed', 11, 7).ok, 'batas ruangan ditolak');
ok(!H.canPlace(h, 'lamp', 1, 1).ok, 'tumpang tindih ditolak');
ok(!H.canPlace(h, 'lamp', 5, 7).ok && !H.canPlace(h, 'lamp', 6, 7).ok && H.canPlace(h, 'lamp', 4, 7).ok, 'area pintu tidak boleh diblokir');
const uid = h.items.find((i) => i.type === 'plant').uid;
ok(H.move(h, uid, 10, 5).ok && H.find(h, uid).gx === 10, 'pindah furnitur');
ok(!H.move(h, uid, 1, 1).ok && H.find(h, uid).gx === 10, 'pindah ke tempat terisi gagal & posisi tetap');
const table = h.items.find((i) => i.type === 'table'); ok(H.rotateFurniture(h, table.uid).ok && table.rotation === 90 && H.furnitureSize('table', 90).w === 1 && H.furnitureSize('table', 90).h === 2, 'rotasi furnitur mengubah footprint dan tetap valid');
ok(!H.rotateFurniture(h, 9999).ok, 'rotasi furnitur tidak dikenal ditolak');
ok(H.remove(h, uid).ok && h.owned.plant === 1 && !H.find(h, uid), 'hapus mengembalikan ke stok');
let b = H.buy(h, 100, 'chest'); ok(b.ok && b.coins === 60 && h.owned.chest === 1, 'beli furnitur memotong koin');
ok(!H.buy(h, 5, 'bed').ok && !H.buy(h, 999, 'xyz').ok, 'beli ditolak: koin kurang / id tak dikenal');
// chest
const inv = normalizeInventory([]); invAdd(inv, 'wood', 30);
const c = H.place(h, 'chest', 9, 4); ok(c.ok && H.find(h, c.uid).state.chest.length === 0, 'chest terpasang kosong');
ok(H.chestDeposit(h, c.uid, inv, 'wood', 10).ok && invCount(inv, 'wood') === 20 && invCount(H.find(h, c.uid).state.chest, 'wood') === 10, 'simpan ke chest');
ok(!H.chestDeposit(h, c.uid, inv, 'wood', 999).ok, 'simpan melebihi isi tas ditolak');
ok(!H.remove(h, c.uid).ok, 'chest berisi tidak bisa dihapus');
ok(H.chestWithdraw(h, c.uid, inv, 'wood', 10).ok && invCount(inv, 'wood') === 30 && H.remove(h, c.uid).ok, 'ambil dari chest lalu hapus');
H.buy(h, 100, 'chest'); const c2 = H.place(h, 'chest', 9, 4);
let full = true; for (let i = 0; i < 25; i++) { const id = 'x' + i; invAdd(inv, id, 1); const r = H.chestDeposit(h, c2.uid, inv, id, 1); if (i < 20 && !r.ok) full = false; if (i >= 20 && r.ok) full = false; }
ok(full, 'kapasitas chest 20 slot ditegakkan');
const h2 = H.newHome(); H.upgradeHome(h2, 500); H.buy(h2, 100, 'chest'); const c3 = H.place(h2, 'chest', 9, 4); const inv3 = normalizeInventory([]); let expanded = true; for (let i = 0; i < 31; i++) { invAdd(inv3, 'tier' + i, 1); const r = H.chestDeposit(h2, c3.uid, inv3, 'tier' + i, 1); if ((i < 30) !== r.ok) expanded = false; } ok(expanded, 'kapasitas chest meningkat sesuai tingkat rumah');
// furnace
H.buy(h, 200, 'furnace'); const fu = H.place(h, 'furnace', 0, 5); const inv2 = normalizeInventory([]);
ok(!H.furnaceStart(h, fu.uid, inv2).ok, 'tungku butuh bahan');
invAdd(inv2, 'ore', 1); invAdd(inv2, 'wood', 1); ok(H.furnaceStart(h, fu.uid, inv2).ok && invCount(inv2, 'ore') === 0 && invCount(inv2, 'wood') === 0, 'tungku mulai & konsumsi bahan');
ok(!H.furnaceCollect(h, fu.uid, inv2).ok, 'hasil belum bisa diambil sebelum selesai');
ok(!H.remove(h, fu.uid).ok, 'tungku bekerja tidak bisa dihapus');
H.furnaceTick(h, 20); ok(H.furnaceCollect(h, fu.uid, inv2).ok && invCount(inv2, 'crystal_bar') === 1, 'selesai & ambil batang kristal');
// migration & validation
const m = H.migrateHome({ houseItems: ['chair', 'lamp', 'bogus'] }); ok(m.owned.chair === 1 && m.owned.lamp === 2 && !m.owned.bogus && m.items.length === 4, 'migrasi houseItems lama -> stok');
const v = H.validateHome({ owned: { bed: 2, evil: 5, lamp: -1 }, items: [{ type: 'bed', gx: 0, gy: 0 }, { type: 'bed', gx: 1, gy: 0 }, { type: 'nope', gx: 0, gy: 5 }, { type: 'chair', gx: 99, gy: 0 }, null] });
ok(v.items.length === 1 && v.owned.bed === 2 && !v.owned.evil && !v.owned.lamp, 'validateHome membuang data rusak/tumpang tindih/di luar batas');
const rt = H.migrateHome(JSON.parse(JSON.stringify({ home: h }))); ok(rt.items.length === h.items.length && JSON.stringify(rt.owned) === JSON.stringify(Object.fromEntries(Object.entries(h.owned).filter(([, n]) => n > 0))) && rt.level === h.level && rt.items.find(i=>i.type==='table')?.rotation === 90, 'layout, rotasi, dan upgrade tersimpan -> dimuat kembali sama');
const bad = normalizeInventory([{ id: 'wood', qty: -5 }, { id: 'turnip', qty: 'abc' }]); ok(bad.every((x) => x.qty >= 0) && bad.length >= 13, 'normalizeInventory memperbaiki qty dan melengkapi item dasar');
process.exit(f ? 1 : 0);
