// v1.0.0 core release panels: validated shop transactions and claimable quests.
import { registerPanel, esc } from './panels.js';
import { ITEMS, itemName } from '../data/items.js';
import { SHOP_STOCK, QUESTS, questStatus, buyItem, sellItem, claimQuest } from '../systems/core.js';

registerPanel('shop', {
  render(g) {
    const buys = Object.entries(SHOP_STOCK).map(([id, cfg]) => `<div class="item"><span>${esc(itemName(id))} <small>${g.core.stock[id]} tersedia · ${cfg.buy} ◈/buah</small></span><button data-core-buy="${id}" ${g.core.stock[id] < 1 ? 'disabled' : ''}>Beli 1</button></div>`).join('');
    const sells = g.inventory.filter(x => x.qty > 0 && ITEMS[x.id]?.sell > 0).map(x => `<div class="item"><span>${esc(itemName(x.id))} × ${x.qty} <small>${ITEMS[x.id].sell} ◈/buah</small></span><button data-core-sell="${x.id}">Jual 1</button></div>`).join('');
    return `<h2>Toko Desa</h2><p class="muted">Koin: ${g.coins} ◈ · Stok diperbarui setiap hari.</p><h3>Beli barang</h3><div class="items">${buys}</div><h3>Jual barang</h3><div class="items">${sells || '<p class="muted">Belum ada barang yang bisa dijual.</p>'}</div>`;
  },
  bind(g, root, rerender) {
    root.querySelectorAll('[data-core-buy]').forEach(b => b.addEventListener('click', () => { const r = buyItem(g.core, g.inventory, g.coins, b.dataset.coreBuy, 1); if (r.ok) { g.coins = r.coins; g.toast(`Membeli ${itemName(b.dataset.coreBuy)}`); g.save(); g.ui(); } else g.toast(r.error); rerender(); }));
    root.querySelectorAll('[data-core-sell]').forEach(b => b.addEventListener('click', () => { const r = sellItem(g.inventory, g.coins, b.dataset.coreSell, 1); if (r.ok) { g.coins = r.coins; g.toast(`${r.name} terjual · +${r.gain} ◈`); g.save(); g.ui(); } else g.toast(r.error); rerender(); }));
  },
});

registerPanel('quests', {
  render(g) {
    const rows = Object.keys(QUESTS).map(id => { const q = questStatus(g.core, id); return `<div class="item"><span><b>${esc(q.title)}</b><small>${esc(q.description)} · ${q.progress}/${q.target} · hadiah ${q.reward.coins} ◈ + ${q.reward.xp} XP</small></span><button data-claim-quest="${id}" ${!q.complete || q.claimed ? 'disabled' : ''}>${q.claimed ? 'Diambil' : q.complete ? 'Klaim' : 'Belum selesai'}</button></div>`; }).join('');
    return `<h2>Jurnal Misi</h2><p class="muted">Misi harian · Hari ke-${g.day}. Progress disimpan pada karakter aktif.</p><div class="items">${rows}</div>`;
  },
  bind(g, root, rerender) {
    root.querySelectorAll('[data-claim-quest]').forEach(b => b.addEventListener('click', () => { const r = claimQuest(g.core, b.dataset.claimQuest); if (!r.ok) { g.toast(r.error); return; } g.coins = Math.min(Number.MAX_SAFE_INTEGER, g.coins + r.reward.coins); g.gainXP(r.reward.xp); g.toast(`Hadiah misi diterima: +${r.reward.coins} koin`); g.save(); g.ui(); rerender(); }));
  },
});
