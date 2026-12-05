// ANIMAL TOWN v1.4.0 — achievements panel.
import { registerPanel, esc } from './panels.js';
import { achievementStatus } from '../systems/achievements.js';

registerPanel('achievements', {
  render(g) {
    const rows=achievementStatus(g).map(a=>{
      const pct=Math.round(a.progress/a.target*100);
      const state=a.claimed?'HADIAH DIAMBIL':a.complete?'SIAP DIKLAIM':'BERPROGRES';
      return `<article class="achievement-card ${a.complete?'achievement-ready':''}">
        <div class="achievement-head"><b>${esc(a.title)}</b><span>${state}</span></div>
        <p>${esc(a.desc)}</p>
        <div class="achievement-progress"><i style="width:${pct}%"></i></div>
        <small>${a.progress}/${a.target} · Hadiah ${a.reward} ◈</small>
        <button data-achievement="${a.id}" ${!a.complete||a.claimed?'disabled':''}>${a.claimed?'Sudah diambil':a.complete?'Klaim hadiah':'Belum selesai'}</button>
      </article>`;
    }).join('');
    const done=achievementStatus(g).filter(a=>a.claimed).length;
    return `<h2>✦ Pencapaian</h2><p class="muted">Selesaikan tantangan saat menjelajah, bertani, memancing, dan berteman. Hadiah hanya bisa diklaim satu kali.</p><p class="achievement-summary">${done}/${achievementStatus(g).length} hadiah diklaim</p><div class="achievement-list">${rows}</div>`;
  },
  bind(g,root,rerender) {
    root.querySelectorAll('[data-achievement]').forEach(b=>b.addEventListener('click',()=>{g.claimAchievement(b.dataset.achievement);rerender()}));
  },
});
