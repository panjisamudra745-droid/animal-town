// Data-driven life-simulation rules for farming, fishing, gathering and recipes.
import { invAdd, invTake, hasAll } from './inv.js';
import { itemName } from '../data/items.js';

export const CROPS = Object.freeze({
  turnip: { name: 'Lobak', seed: 'turnip_seed', grow: 5, yield: 1, xp: 5, sell: 8 },
  carrot: { name: 'Wortel', seed: 'carrot_seed', grow: 7, yield: 2, xp: 7, sell: 7 },
  berry: { name: 'Beri Kebun', seed: 'berry_seed', grow: 9, yield: 2, xp: 8, sell: 10 },
  pumpkin: { name: 'Labu', seed: 'pumpkin_seed', grow: 13, yield: 1, xp: 12, sell: 24 },
  corn: { name: 'Jagung', seed: 'corn_seed', grow: 8, yield: 2, xp: 9, sell: 15 },
  meadow_tea: { name: 'Teh Padang Rumput', seed: 'secret_seed', grow: 12, yield: 2, xp: 14, sell: 22 },
});
export const FISH = Object.freeze({
  river_fish: { name: 'Ikan Sungai', rarity: 'common', zones: ['Meadow Town','Green Farm','Blue Lake'], hours: [5,21], weight: 58, xp: 5 },
  bluegill: { name: 'Bluegill', rarity: 'uncommon', zones: ['Blue Lake','Mountain Village'], hours: [6,18], weight: 25, xp: 8 },
  moonfish: { name: 'Ikan Bulan', rarity: 'rare', zones: ['Blue Lake','Sunset Beach'], hours: [19,5], weight: 12, xp: 14 },
  crystal_koi: { name: 'Koi Kristal', rarity: 'epic', zones: ['Crystal Cave','Secret Island'], hours: [0,24], weight: 5, xp: 22 },
  sunset_sardine: { name: 'Sarden Senja', rarity: 'common', zones: ['Sunset Beach'], hours: [6,19], weight: 54, xp: 6 },
  coral_clownfish: { name: 'Ikan Karang', rarity: 'uncommon', zones: ['Sunset Beach'], hours: [8,17], weight: 27, xp: 10 },
  sunset_moonray: { name: 'Pari Senja', rarity: 'rare', zones: ['Sunset Beach'], hours: [19,5], weight: 8, xp: 20 },
  snow_trout: { name: 'Trout Salju', rarity: 'rare', zones: ['Snow Valley'], hours: [5,20], weight: 12, xp: 16 },
});
export const RECIPES = Object.freeze({
  soup: { name: 'Sup Sayur', station: 'cooking', in: { turnip: 2, river_fish: 1 }, out: 'meal', qty: 1, xp: 10 },
  berry_tart: { name: 'Tart Beri', station: 'cooking', in: { berry: 2, egg: 1 }, out: 'berry_tart', qty: 1, xp: 12 },
  bait: { name: 'Umpan', station: 'crafting', in: { berry: 1, wood: 1 }, out: 'bait', qty: 3, xp: 3 },
  crystal: { name: 'Kristal Hiasan', station: 'crafting', in: { ore: 2, stone: 1 }, out: 'crystal_decor', qty: 1, xp: 8 },
  iron_pickaxe: { name: 'Pickaxe Kristal', station: 'crafting', in: { wood: 8, stone: 10, ore: 3 }, out: 'crystal_pickaxe', qty: 1, xp: 20 },
  steel_axe: { name: 'Kapak Kristal', station: 'crafting', in: { wood: 10, stone: 5, ore: 4 }, out: 'crystal_axe', qty: 1, xp: 20 },
  forest_lantern: { name: 'Lentera Hutan', station: 'crafting', in: { rare_wood: 2, forest_herb: 2 }, out: 'forest_lantern', qty: 1, xp: 12 },
  flower_crown: { name: 'Mahkota Bunga', station: 'crafting', in: { rare_petal: 3, butterfly_wing: 1 }, out: 'flower_crown', qty: 1, xp: 14 },
  meadow_tea: { name: 'Teh Padang Rumput', station: 'cooking', in: { forest_herb: 2, snow_berry: 1 }, out: 'meadow_tea', qty: 1, xp: 10 },
});
export function plantCrop(plot, cropId, inventory) {
  const crop = CROPS[cropId];
  if (!crop) return { ok: false, error: 'Jenis tanaman tidak dikenal' };
  if (plot.state !== 'empty') return { ok: false, error: 'Petak belum kosong' };
  if (!invTake(inventory, crop.seed, 1)) return { ok: false, error: `Butuh ${itemName(crop.seed)}` };
  Object.assign(plot, { state: 'growing', cropId, growth: 0, watered: false, waterCount: 0 });
  return { ok: true, crop };
}
export function harvestCrop(plot, inventory) {
  const crop = CROPS[plot.cropId || 'turnip'];
  if (plot.state !== 'ready') return { ok: false, error: 'Tanaman belum siap dipanen' };
  const quality = (plot.waterCount || (plot.watered ? 1 : 0)) >= 3 ? 'excellent' : (plot.waterCount || plot.watered) ? 'good' : 'normal';
  const qty = crop.yield + (quality === 'excellent' ? 1 : 0);
  invAdd(inventory, plot.cropId || 'turnip', qty);
  Object.assign(plot, { state: 'empty', cropId: null, growth: 0, watered: false, waterCount: 0 });
  return { ok: true, crop, qty, quality, xp: crop.xp };
}
export function chooseFish({ zone, hour, roll = Math.random() }) {
  const eligible = Object.entries(FISH).filter(([, f]) => f.zones.includes(zone) && (f.hours[0] === 0 && f.hours[1] === 24 || (f.hours[0] < f.hours[1] ? hour >= f.hours[0] && hour < f.hours[1] : hour >= f.hours[0] || hour < f.hours[1])));
  if (!eligible.length) return 'river_fish';
  const total = eligible.reduce((s, [, f]) => s + f.weight, 0); let n = roll * total;
  for (const [id, f] of eligible) { n -= f.weight; if (n < 0) return id; }
  return eligible[eligible.length - 1][0];
}
export function craftRecipe(inventory, recipeId) {
  const recipe = RECIPES[recipeId];
  if (!recipe) return { ok: false, error: 'Resep tidak dikenal' };
  const needs = { ...recipe.in };
  // Legacy v0.7.0 saves stored the starter catch as `fish`; accept it as river_fish.
  if (recipeId === 'soup' && !hasAll(inventory, needs) && inventory.some(x => x.id === 'fish' && x.qty > 0)) {
    needs.fish = needs.river_fish; delete needs.river_fish;
  }
  if (!hasAll(inventory, needs)) return { ok: false, error: 'Material tidak cukup' };
  for (const [id, qty] of Object.entries(needs)) invTake(inventory, id, qty);
  invAdd(inventory, recipe.out, recipe.qty);
  return { ok: true, recipe, out: recipe.out, qty: recipe.qty, xp: recipe.xp };
}
export function toolLevel(inventory, kind) {
  const id = kind === 'axe' ? 'crystal_axe' : 'crystal_pickaxe';
  return inventory.some(x => x.id === id && x.qty > 0) ? 2 : 1;
}
