// Panels: home (shop/decor), chest, furnace, character studio with live preview.
import { registerPanel, esc } from './panels.js';
import { FURNITURE, FURNACE_RECIPE } from '../data/furniture.js';
import { itemName } from '../data/items.js';
import * as H from '../systems/home.js';
import { invCount, slotsUsed } from '../systems/inv.js';
import { world } from '../world/world.js';

registerPanel('home', {
  render(g) {
    const owned = Object.entries(g.home.owned).filter(([, n]) => n > 0);
    const upgrade = H.homeUpgrade(g.home);
    return `<h2>Rumah & Dekorasi</h2><p class="muted">${esc(g.home.name || 'Rumah Awal')} · Tingkat ${g.home.level || 1}/4 · ◈ ${g.coins} · terpasang: ${g.home.items.length}</p>
    <section class="item"><span><b>Upgrade Rumah</b><small>${upgrade ? `${esc(upgrade.name)} · ${upgrade.price} ◈ · kapasitas chest ${upgrade.chestSlots} slot` : 'Rumah mencapai tingkat maksimum'}</small></span><button data-home-upgrade ${upgrade ? '' : 'disabled'}>${upgrade ? 'Upgrade' : 'Maksimum'}</button></section>
    ${g.homeCtl.active ? '' : '<button class="primary-sm" data-home-go>🏠 PULANG KE RUMAH</button>'}
    <h3>Toko Furnitur</h3><div class="items">${Object.entries(FURNITURE).map(([k, f]) => `<div class="item"><span>${f.name} <small>${f.w}×${f.h}</small></span><button data-fbuy="${k}">Beli · ${f.price} ◈</button></div>`).join('')}</div>
    <h3>Di tas dekorasi</h3><div class="items">${owned.length ? owned.map(([k, n]) => `<div class="item"><span>${FURNITURE[k].name} × ${n}</span><button data-fplace="${k}">Pasang</button></div>`).join('') : '<p class="muted">Kosong.</p>'}</div>
    <h3>Terpasang</h3><div class="items">${g.home.items.map((it) => `<div class="item"><span>${FURNITURE[it.type].name} <small>(${it.gx},${it.gy})</small></span><span><button data-fmove="${it.uid}">Pindah</button> <button data-frotate="${it.uid}">Putar</button> <button data-fstore="${it.uid}">Simpan</button></span></div>`).join('')}</div>`;
  },
  bind(g, root, rerender) {
    root.querySelector('[data-home-upgrade]')?.addEventListener('click', () => { const r = H.upgradeHome(g.home, g.coins); if (r.ok) { g.coins = r.coins; g.toast(`${r.name} berhasil dibangun`); g.save(); g.ui(); } else g.toast(r.error); rerender(); });
    root.querySelectorAll('[data-frotate]').forEach((b) => b.addEventListener('click', () => { const r = H.rotateFurniture(g.home, Number(b.dataset.frotate)); g.toast(r.ok ? 'Furnitur diputar' : r.error); if (r.ok) g.save(); rerender(); }));
    root.querySelector('[data-home-go]')?.addEventListener('click', () => { g.closePanel(); g.homeCtl.goHome(); });
    root.querySelectorAll('[data-fbuy]').forEach((b) => b.addEventListener('click', () => { const r = H.buy(g.home, g.coins, b.dataset.fbuy); if (r.ok) { g.coins = r.coins; g.toast(FURNITURE[b.dataset.fbuy].name + ' dibeli'); g.save(); g.ui(); } else g.toast(r.error); rerender(); }));
    root.querySelectorAll('[data-fplace]').forEach((b) => b.addEventListener('click', () => { if (!g.homeCtl.active) g.homeCtl.goHome(); g.homeCtl.startPlace(b.dataset.fplace); }));
    root.querySelectorAll('[data-fmove]').forEach((b) => b.addEventListener('click', () => { if (!g.homeCtl.active) g.homeCtl.goHome(); g.homeCtl.startMove(Number(b.dataset.fmove)); }));
    root.querySelectorAll('[data-fstore]').forEach((b) => b.addEventListener('click', () => { const r = H.remove(g.home, Number(b.dataset.fstore)); g.toast(r.ok ? 'Disimpan ke tas dekorasi' : r.error); if (r.ok) g.save(); g.homeCtl.selected = null; rerender(); }));
  },
});

registerPanel('chest', {
  render(g) {
    const it = H.find(g.home, g.homeCtl.activeUid); if (!it || it.type !== 'chest') return '<h2>Chest</h2><p>Chest tidak ditemukan.</p>';
    const mine = g.inventory.filter((x) => x.qty > 0), box = it.state.chest;
    const row = (x, a, A) => `<div class="item"><span>${esc(itemName(x.id))} × ${x.qty}</span><span><button ${a}="${x.id}">1</button> <button ${A}="${x.id}">Semua</button></span></div>`;
    return `<h2>Chest <small>${slotsUsed(box)}/${H.chestCapacity(g.home)} slot</small></h2><h3>Isi chest (ambil)</h3><div class="items">${box.length ? box.map((x) => row(x, 'data-cw1', 'data-cwa')).join('') : '<p class="muted">Kosong.</p>'}</div><h3>Tasmu (simpan)</h3><div class="items">${mine.length ? mine.map((x) => row(x, 'data-cd1', 'data-cda')).join('') : '<p class="muted">Tas kosong.</p>'}</div>`;
  },
  bind(g, root, rerender) {
    const uid = g.homeCtl.activeUid, go = (fn, id, all) => () => { const src = fn === 'dep' ? g.inventory : H.find(g.home, uid).state.chest, n = all ? invCount(src, id) : 1; const r = fn === 'dep' ? H.chestDeposit(g.home, uid, g.inventory, id, n) : H.chestWithdraw(g.home, uid, g.inventory, id, n); if (!r.ok) g.toast(r.error); else g.save(); rerender(); };
    root.querySelectorAll('[data-cd1]').forEach((b) => b.addEventListener('click', go('dep', b.dataset.cd1, false)));
    root.querySelectorAll('[data-cda]').forEach((b) => b.addEventListener('click', go('dep', b.dataset.cda, true)));
    root.querySelectorAll('[data-cw1]').forEach((b) => b.addEventListener('click', go('wd', b.dataset.cw1, false)));
    root.querySelectorAll('[data-cwa]').forEach((b) => b.addEventListener('click', go('wd', b.dataset.cwa, true)));
  },
});

registerPanel('furnace', {
  every: 1000,
  render(g) {
    const it = H.find(g.home, g.homeCtl.activeUid); if (!it || it.type !== 'furnace') return '<h2>Tungku</h2><p>Tungku tidak ditemukan.</p>';
    const j = it.state.job, need = Object.entries(FURNACE_RECIPE.in).map(([k, n]) => `${n} ${itemName(k)}`).join(' + ');
    return `<h2>Tungku</h2><p>Resep: ${need} → 1 ${itemName(FURNACE_RECIPE.out)} (${FURNACE_RECIPE.seconds} dtk)</p><div class="fishing-status" id="furnaceStatus">${j ? (j.left > 0 ? `Melebur… ${j.left} dtk` : 'Selesai! Ambil hasilnya.') : 'Tungku kosong.'}</div><div class="items"><button data-fstart ${j ? 'disabled' : ''}>MULAI LEBUR</button><button data-fcollect ${j && j.left === 0 ? '' : 'disabled'}>AMBIL HASIL</button></div><p class="muted">Bijih: ${invCount(g.inventory, 'ore')} · Kayu: ${invCount(g.inventory, 'wood')} · Batang kristal: ${invCount(g.inventory, 'crystal_bar')}</p>`;
  },
  bind(g, root, rerender) {
    const uid = g.homeCtl.activeUid;
    root.querySelector('[data-fstart]')?.addEventListener('click', () => { const r = H.furnaceStart(g.home, uid, g.inventory); g.toast(r.ok ? 'Peleburan dimulai' : r.error); if (r.ok) g.save(); rerender(); });
    root.querySelector('[data-fcollect]')?.addEventListener('click', () => { const r = H.furnaceCollect(g.home, uid, g.inventory); g.toast(r.ok ? 'Mendapat ' + itemName(r.out) : r.error); if (r.ok) { g.audio.play('harvest'); g.save(); } rerender(); });
  },
});

const SPECIES = ['cat', 'dog', 'rabbit', 'fox', 'panda', 'bear', 'pig', 'wolf', 'deer', 'frog', 'raccoon', 'dragon', 'cow', 'sheep', 'mouse'];
const opt = (list, cur) => list.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`).join('');
registerPanel('character', {
  render(g) {
    const p = g.player;
    return `<h2>Studio Karakter</h2><canvas id="charPreview" width="160" height="160" aria-label="Pratinjau karakter"></canvas><div class="row"><button data-prev-dir="-1">◀</button><button data-prev-dir="1">▶</button></div>
    <button data-open-slots>GANTI / BUAT KARAKTER</button>
    <label>Nama <input id="editCharacterName" maxlength="16" value="${esc(p.name)}"></label>
    <label>Spesies <select id="editCharacterSpecies">${opt(SPECIES.map((s) => [s, s]), p.species)}</select></label>
    <label>Warna tubuh <input id="editCharacterColor" type="color" value="${p.color}"></label>
    <label>Rambut <select id="editHair">${opt([['none', 'Tanpa rambut'], ['tuft', 'Jambul'], ['fringe', 'Poni'], ['spiky', 'Runcing']], p.hair)}</select></label>
    <label>Warna rambut <input id="editHairColor" type="color" value="${p.hairColor || '#59443d'}"></label>
    <label>Pakaian <select id="editOutfit">${opt([['none', 'Tanpa pakaian'], ['hoodie', 'Hoodie'], ['vest', 'Rompi'], ['dress', 'Dress']], p.outfit)}</select></label>
    <label>Aksesori <select id="editAccessory">${opt([['none', 'Tidak ada'], ['scarf', 'Syal'], ['glasses', 'Kacamata'], ['crown', 'Mahkota']], p.accessory)}</select></label>
    <label>Ekspresi <select id="editExpression">${opt([['happy', 'Senang'], ['calm', 'Tenang'], ['surprised', 'Terkejut']], p.expression)}</select></label>
    <button data-save-character>SIMPAN PENAMPILAN</button>`;
  },
  bind(g, root) {
    const v = (id) => root.querySelector('#' + id).value; let dir = 0;
    const read = () => ({ species: v('editCharacterSpecies'), color: v('editCharacterColor'), hair: v('editHair'), hairColor: v('editHairColor'), outfit: v('editOutfit'), accessory: v('editAccessory'), expression: v('editExpression') });
    const cv = root.querySelector('#charPreview'); let t = 0;
    const loop = () => { if (!cv.isConnected) return; t++; g.renderer.preview(cv, read(), dir, t / 5); requestAnimationFrame(loop); }; loop();
    root.querySelectorAll('[data-prev-dir]').forEach((b) => b.addEventListener('click', () => { dir = (dir + Number(b.dataset.prevDir) + 4) % 4; }));
    root.querySelector('[data-open-slots]').addEventListener('click', () => g.openPanel('slots'));
    root.querySelector('[data-save-character]').addEventListener('click', () => { Object.assign(g.player, read(), { name: v('editCharacterName').trim().slice(0, 16) || 'Pengembara' }); g.save(); g.ui(); g.toast('Penampilan karakter disimpan'); g.openPanel('character'); });
  },
});

// v0.8.0 activity panels: crop selection, data-driven recipes and their real inventory costs.
import { CROPS, RECIPES, craftRecipe } from '../systems/activities.js';
registerPanel('farm', {
  render(g) {
    const seeds = Object.entries(CROPS).map(([id, c]) => `<div class="item"><span>${esc(c.name)} <small>benih: ${invCount(g.inventory,c.seed)} · tumbuh ${c.grow} siklus</small></span><button data-crop="${id}" ${invCount(g.inventory,c.seed)<1?'disabled':''}>Pilih tanam</button></div>`).join('');
    return `<h2>Kebun & Peternakan</h2><p>Petak kosong: ${worldPlotCount(g,'empty')} · Tumbuh: ${worldPlotCount(g,'growing')} · Siap panen: ${worldPlotCount(g,'ready')}</p><p>Tanaman pilihan: <b>${esc(CROPS[g.selectedCrop||'turnip'].name)}</b></p><div class="items">${seeds}</div><h3>Beli benih</h3><div class="items">${Object.entries(CROPS).map(([id,c])=>`<div class="item"><span>${esc(c.name)} · ${c.seed}</span><button data-seed-buy="${id}">Beli 3 · ${c.seed==='turnip_seed'?9:c.seed==='carrot_seed'?12:c.seed==='berry_seed'?15:24} ◈</button></div>`).join('')}</div><p class="muted">Dekati petak kosong lalu tekan E untuk menanam jenis yang dipilih. Siram tanaman untuk mempercepat pertumbuhan.</p>`;
  },
  bind(g, root, rerender) {
    root.querySelectorAll('[data-crop]').forEach(b=>b.addEventListener('click',()=>{g.selectedCrop=b.dataset.crop;g.toast(`${CROPS[g.selectedCrop].name} dipilih`);rerender()}));
    root.querySelectorAll('[data-seed-buy]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.seedBuy,c=CROPS[id],price=({turnip:9,carrot:12,berry:15,pumpkin:24})[id];if(g.coins<price){g.toast('Koin tidak cukup');return}g.coins-=price;g.addItem(c.seed,3);g.save();g.ui();g.toast(`3 ${c.name} dibeli`);rerender()}));
  }
});
function worldPlotCount(g,state){return world.plots.filter(p=>p.state===state).length}
registerPanel('crafting', {
  render(g) {
    return `<h2>Crafting & Memasak</h2><p class="muted">Resep memakai bahan dari inventory. Alat kristal meningkatkan hasil gathering.</p>${Object.entries(RECIPES).map(([id,r])=>`<div class="item"><span><b>${esc(r.name)}</b><small>${Object.entries(r.in).map(([k,n])=>`${n} ${esc(itemName(k))}`).join(' + ')} → ${r.qty} ${esc(itemName(r.out))}</small></span><button data-recipe="${id}">Buat</button></div>`).join('')}`;
  },
  bind(g,root,rerender){root.querySelectorAll('[data-recipe]').forEach(b=>b.addEventListener('click',()=>{const r=craftRecipe(g.inventory,b.dataset.recipe);if(!r.ok){g.toast(r.error);return}g.gainXP(r.xp);g.save();g.toast(`${r.recipe.name} berhasil dibuat ×${r.qty}`);g.ui();rerender()}));}
});
