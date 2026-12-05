// v1.3.0 World Map & Living Zones panels.
import { registerPanel, esc } from './panels.js';
import { zones } from '../world/world.js';
import { itemName } from '../data/items.js';
import { MAIN_STEPS, mainProgress, SIDE_QUESTS, sideStatus } from '../systems/worldProgress.js';

registerPanel('map', {
  render(g) {
    const rows = zones.map(z => {
      const st = g.zoneStatus(z.id);
      const mats = z.exclusive.map(itemName).join(' · ');
      const isNew = g.zoneProgress.visited.includes(z.id);
      return `<article class="zone-card ${st.unlocked?'zone-open':'zone-locked'}">
        <div class="zone-card-head"><b>${esc(z.name)}</b><span>${st.unlocked?(isNew?'DITEMUKAN':'TERBUKA'):'TERKUNCI'}</span></div>
        <p>${esc(z.description)}</p><small>Material: ${esc(mats)}</small>
        ${st.unlocked?`<small>${isNew?'Sudah pernah dikunjungi':'Belum ditemukan'}</small>`:`<small class="zone-hint">Petunjuk: ${esc(st.hint)}</small>${st.canUnlock?`<button data-zone-unlock="${z.id}">BUKA WILAYAH</button>`:''}`}
        ${st.here?'<strong class="zone-current">KAMU DI SINI</strong>':''}
      </article>`;
    }).join('');
    return `<h2>World Map · Living Zones</h2><p class="muted">Satu dunia yang saling terhubung. Empat wilayah awal terbuka; wilayah lain menunggu eksplorasi dan progresmu.</p><div class="zone-list">${rows}</div>`;
  },
  bind(g, root, rerender) {
    root.querySelectorAll('[data-zone-unlock]').forEach(b=>b.addEventListener('click',()=>{g.unlockZone(b.dataset.zoneUnlock);rerender()}));
  },
});

registerPanel('quests', {
  render(g) {
    const step = mainProgress(g.zoneProgress);
    const main = MAIN_STEPS.map((q,i)=>`<div class="quest-step ${i<step?'quest-done':''}"><span>${i<step?'✓':'○'} ${esc(q.text)}</span></div>`).join('');
    const sides = Object.entries(SIDE_QUESTS).map(([id,q])=>{
      const st=sideStatus(g.zoneProgress,id);
      return `<div class="item"><span><b>${esc(q.title)}</b><small>${esc(q.description)} · ${st.progress}/${q.target} · hadiah ${q.reward.coins||0} ◈ + ${q.reward.xp||0} XP${q.reward.item?' + '+esc(itemName(q.reward.item)):''}</small></span><button data-world-claim="${id}" ${!st.complete||st.claimed?'disabled':''}>${st.claimed?'Diambil':st.complete?'Klaim':'Belum selesai'}</button></div>`;
    }).join('');
    return `<h2>Jurnal Misi</h2><section class="main-quest"><h3>Utama · Selamat Datang di Animal Town</h3><p>${step}/${MAIN_STEPS.length} langkah selesai</p><div class="quest-steps">${main}</div><button data-main-claim ${step<MAIN_STEPS.length||g.zoneProgress.mainClaimed?'disabled':''}>${g.zoneProgress.mainClaimed?'Cerita selesai':'Klaim hadiah cerita · 120 ◈ + 40 XP'}</button></section><h3>Misi Sampingan per Wilayah</h3><div class="items">${sides}</div>`;
  },
  bind(g,root,rerender){
    root.querySelector('[data-main-claim]')?.addEventListener('click',()=>{g.claimMainQuest();rerender()});
    root.querySelectorAll('[data-world-claim]').forEach(b=>b.addEventListener('click',()=>{g.claimWorldSide(b.dataset.worldClaim);rerender()}));
  },
});
