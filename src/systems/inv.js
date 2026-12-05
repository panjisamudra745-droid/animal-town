// Pure inventory helpers shared by player inventory, chests and (later) shops/crafting.
import { itemName, stackMax } from '../data/items.js';
export const invCount = (inv, id) => inv.find((x) => x.id === id)?.qty || 0;
export function invAdd(inv, id, n = 1) {
  if (!(n > 0) || !Number.isFinite(n)) return false;
  const e = inv.find((x) => x.id === id);
  if (e) e.qty += n; else inv.push({ id, name: itemName(id), qty: n });
  return true;
}
export function invTake(inv, id, n = 1) {
  const e = inv.find((x) => x.id === id);
  if (!(n > 0) || !e || e.qty < n) return false;
  e.qty -= n; return true;
}
export const slotsUsed = (inv) => inv.reduce((s, x) => s + (x.qty > 0 ? Math.ceil(x.qty / stackMax(x.id)) : 0), 0);
export const hasAll = (inv, need) => Object.entries(need).every(([id, n]) => invCount(inv, id) >= n);
export function takeAll(inv, need) { if (!hasAll(inv, need)) return false; for (const [id, n] of Object.entries(need)) invTake(inv, id, n); return true; }
export const BASE_ITEMS = ['turnip_seed', 'carrot_seed', 'berry_seed', 'pumpkin_seed', 'turnip', 'carrot', 'pumpkin', 'wood', 'stone', 'fish', 'river_fish', 'bluegill', 'moonfish', 'crystal_koi', 'crystal_pickaxe', 'crystal_axe', 'berry_tart', 'ore', 'egg', 'milk', 'berry', 'meal', 'bait', 'crystal_decor', 'crystal_bar','rich_soil','hay','rare_wood','forest_herb','lake_pearl','river_reed','sea_shell','coral','salt','mountain_ore','flint','ice_crystal','snow_berry','rare_petal','butterfly_wing','pure_crystal','cave_moss','secret_seed','ancient_relic','meadow_tea','flower_crown','forest_lantern','secret_key','sunset_sardine','coral_clownfish','sunset_moonray','snow_trout','corn_seed','corn','town_postcard','town_token'];
// Fixes slots created without the base items (old crash on panels) and restores display names.
export function normalizeInventory(inv) {
  for (const id of BASE_ITEMS) if (!inv.some((x) => x.id === id)) inv.push({ id, name: itemName(id), qty: 0 });
  for (const e of inv) { e.qty = Math.max(0, Math.floor(Number(e.qty) || 0)); e.name = itemName(e.id); }
  return inv;
}
