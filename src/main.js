import {Game} from './systems/game.js';
import {listSlots} from './systems/save.js';
import './ui/panels_home.js';
import './ui/panels_core.js';
import './ui/panels_animal.js'; // v1.1.0 Character Studio & NPC panels
import './ui/panels_world.js'; // v1.3.0 Living Zones + world quest journal
import './ui/panels_achievements.js'; // v1.4.0 achievements and claimable rewards
import { SPECIES_LIST, SPECIES, SPECIES_EMOJI, isValidSpecies } from './data/species.js';
import { updateNpc, applyNpcState, serializeNpcState } from './systems/npc.js';
import { world, zones, WORLD } from './world/world.js';

const game = new Game(document.getElementById('game'));
globalThis.__animalTown = game; // debug/test hook

// Hook living NPCs into the game instance
game.worldNpcs = world.npcs;

// Wrap update to advance NPC schedules
const _origUpdate = game.update.bind(game);
game.update = function () {
  _origUpdate();
  if (this.worldNpcs) {
    for (const n of this.worldNpcs) updateNpc(n, this.hour || 8, 0.4, zones, WORLD);
  }
};

// Expand login species select with full animal catalog
const speciesSelect = document.getElementById('speciesInput');
if (speciesSelect) {
  speciesSelect.innerHTML = SPECIES_LIST.map(id =>
    `<option value="${id}">${SPECIES[id].emoji} ${SPECIES[id].name}</option>`
  ).join('');
}

const nameInput = document.getElementById('nameInput');
const speciesInput = document.getElementById('speciesInput');
const colorInput = document.getElementById('colorInput');

const hasSave = listSlots().length > 0;
if (hasSave) {
  nameInput.value = game.player.name;
  if (isValidSpecies(game.player.species)) speciesInput.value = game.player.species;
  colorInput.value = game.player.color;
}

document.getElementById('playBtn').addEventListener('click', () => {
  if (!hasSave) {
    game.player.name = nameInput.value.trim() || 'Pengembara';
    const sp = speciesInput.value;
    game.player.species = isValidSpecies(sp) ? sp : 'cat';
    game.player.color = colorInput.value;
    game.save();
  }
  document.getElementById('loginScreen').style.display = 'none';
  // Sync avatar emoji
  const av = document.getElementById('avatar');
  if (av) av.textContent = SPECIES_EMOJI[game.player.species] || '🐾';
  game.ui();
  game.start();
  if (document.getElementById('onlineInput').checked) {
    game.openPanel('social');
    game.toast('Masukkan alamat server untuk bermain online.');
  }
});

document.getElementById('menuBtn')?.addEventListener('click', () => game.openPanel('social'));
document.querySelectorAll('[data-panel]').forEach(b =>
  b.addEventListener('click', () => game.openPanel(b.dataset.panel))
);
