/**
 * ANIMAL TOWN v1.1.0 — Character Studio & Living NPC panels
 * All characters are anthropomorphic animals only.
 */
import { registerPanel, esc } from './panels.js';
import {
  SPECIES, SPECIES_LIST, OUTFITS, ACCESSORIES, HAIRSTYLES, EXPRESSIONS,
  getSpecies, isValidSpecies, SPECIES_EMOJI,
} from '../data/species.js';
import { PROFESSIONS, getNpcDialog, giveGift, friendshipLabel } from '../systems/npc.js';
import { itemName } from '../data/items.js';

registerPanel('character', {
  render(g) {
    const p = g.player;
    const sp = getSpecies(p.species);
    const speciesOpts = SPECIES_LIST.map(id =>
      `<option value="${id}" ${p.species === id ? 'selected' : ''}>${SPECIES[id].emoji} ${SPECIES[id].name}</option>`
    ).join('');
    const outfitOpts = Object.entries(OUTFITS).map(([k, v]) =>
      `<option value="${k}" ${p.outfit === k ? 'selected' : ''}>${v.name}</option>`
    ).join('');
    const accOpts = Object.entries(ACCESSORIES).map(([k, v]) =>
      `<option value="${k}" ${p.accessory === k ? 'selected' : ''}>${v.name}</option>`
    ).join('');
    const hairOpts = Object.entries(HAIRSTYLES).map(([k, v]) =>
      `<option value="${k}" ${p.hair === k ? 'selected' : ''}>${v.name}</option>`
    ).join('');
    const exprOpts = Object.entries(EXPRESSIONS).map(([k, v]) =>
      `<option value="${k}" ${p.expression === k ? 'selected' : ''}>${v.name}</option>`
    ).join('');

    return `
      <h2>✧ Character Studio</h2>
      <p class="muted">Semua karakter di ANIMAL TOWN adalah hewan antropomorfik. Tidak ada manusia.</p>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
        <canvas id="charPreview" width="96" height="120" style="background:#8ab978;border-radius:8px;image-rendering:pixelated"></canvas>
        <div style="flex:1;min-width:200px">
          <label>Nama <input id="charName" maxlength="16" value="${esc(p.name)}"></label>
          <label>Spesies <select id="charSpecies">${speciesOpts}</select></label>
          <label>Warna bulu <input id="charColor" type="color" value="${p.color || sp.defaultColor}"></label>
          <label>Warna rambut <input id="charHairColor" type="color" value="${p.hairColor || '#59443d'}"></label>
          <label>Gaya rambut <select id="charHair">${hairOpts}</select></label>
          <label>Pakaian <select id="charOutfit">${outfitOpts}</select></label>
          <label>Aksesori <select id="charAcc">${accOpts}</select></label>
          <label>Ekspresi <select id="charExpr">${exprOpts}</select></label>
        </div>
      </div>
      <p class="muted" style="margin-top:8px">Ciri spesies: telinga ${sp.ears}, ekor ${sp.tail}, tubuh ${sp.body}. Sifat: ${(sp.traits || []).join(', ')}.</p>
      <button class="primary" data-char-save>Simpan karakter</button>
    `;
  },
  bind(g, root, rerender) {
    const preview = () => {
      const cv = root.querySelector('#charPreview');
      if (!cv || !g.renderer) return;
      const tmp = {
        species: root.querySelector('#charSpecies')?.value || g.player.species,
        color: root.querySelector('#charColor')?.value || g.player.color,
        hair: root.querySelector('#charHair')?.value || g.player.hair,
        hairColor: root.querySelector('#charHairColor')?.value || g.player.hairColor,
        outfit: root.querySelector('#charOutfit')?.value || g.player.outfit,
        accessory: root.querySelector('#charAcc')?.value || g.player.accessory,
        expression: root.querySelector('#charExpr')?.value || g.player.expression,
      };
      g.renderer.preview(cv, tmp, 0, g.time / 8);
    };
    preview();
    root.querySelectorAll('select,input[type=color]').forEach(el => {
      el.addEventListener('change', preview);
      el.addEventListener('input', preview);
    });
    root.querySelector('[data-char-save]')?.addEventListener('click', () => {
      const name = root.querySelector('#charName').value.trim() || 'Pengembara';
      const species = root.querySelector('#charSpecies').value;
      if (!isValidSpecies(species)) {
        g.toast('Spesies tidak valid — hanya hewan antropomorfik.');
        return;
      }
      g.player.name = name.slice(0, 16);
      g.player.species = species;
      g.player.color = root.querySelector('#charColor').value;
      g.player.hairColor = root.querySelector('#charHairColor').value;
      g.player.hair = root.querySelector('#charHair').value;
      g.player.outfit = root.querySelector('#charOutfit').value;
      g.player.accessory = root.querySelector('#charAcc').value;
      g.player.expression = root.querySelector('#charExpr').value;
      // Update avatar emoji
      const av = document.getElementById('avatar');
      if (av) av.textContent = SPECIES_EMOJI[species] || '🐾';
      const lab = document.getElementById('playerLabel');
      if (lab) lab.textContent = g.player.name;
      g.save();
      g.toast('Karakter disimpan!');
      g.ui();
      rerender();
    });
  },
  every: 200,
});

registerPanel('npcs', {
  render(g) {
    const npcs = (g.worldNpcs || world.npcs || []);
    const rows = npcs.map(n => {
      const sp = getSpecies(n.species);
      const prof = PROFESSIONS[n.profession];
      const fl = friendshipLabel(n.friendship || 0);
      return `<div class="item">
        <span>
          <b>${sp.emoji} ${esc(n.name)}</b>
          <small>${sp.name} · ${prof?.name || n.profession} · ${fl} (${n.friendship || 0})</small>
          <small style="display:block;opacity:.75">${esc(n.personality || '')}</small>
        </span>
        <div class="npc-actions">
          <button data-talk-npc="${n.id}">Bicara</button>
          <select data-gift-select="${n.id}" aria-label="Pilih hadiah">${g.inventory.filter(x=>x.qty>0).map(x=>`<option value="${esc(x.id)}">${esc(itemName(x.id))} ×${x.qty}</option>`).join('')}</select>
          <button data-gift-npc="${n.id}" ${g.inventory.some(x=>x.qty>0)?'':'disabled'}>Beri hadiah</button>
        </div>
      </div>`;
    }).join('');
    return `
      <h2>Penduduk Animal Town</h2>
      <p class="muted">Semua penduduk adalah hewan antropomorfik dengan pekerjaan, rumah, dan jadwal sendiri.</p>
      <div class="items">${rows || '<p class="muted">Belum ada NPC.</p>'}</div>
      <p class="muted" style="margin-top:8px">Dekati NPC di dunia lalu tekan E / Aksi untuk berinteraksi dan memberi hadiah.</p>
    `;
  },
  bind(g, root) {
    root.querySelectorAll('[data-talk-npc]').forEach(b => {
      b.addEventListener('click', () => {
        const npc = (g.worldNpcs || world.npcs || []).find(n => n.id === b.dataset.talkNpc);
        if (!npc) return;
        const line = getNpcDialog(npc, g.hour);
        g.toast(`${npc.name}: "${line}"`);
        npc.known = true;
        g.recordWorldEvent('talk',{name:npc.name});
        g.save();
      });
    });
    root.querySelectorAll('[data-gift-npc]').forEach(b => b.addEventListener('click', () => {
      const id=b.dataset.giftNpc;
      const item=root.querySelector(`[data-gift-select="${id}"]`)?.value;
      if(item)g.giveNpcGift(id,item);
      else g.toast('Tasmu belum punya item untuk hadiah.');
    }));
  },
});

// Ensure world is available for the panel
import { world } from '../world/world.js';
