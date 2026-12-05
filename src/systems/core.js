// Core progression, economy and calendar rules for the v1.0.0 release foundation.
import { ITEMS, itemName } from '../data/items.js';
import { invCount, invTake, invAdd } from './inv.js';

export const QUESTS = Object.freeze({
  harvest3: { title: 'Panen Pertama', description: 'Panen 3 hasil kebun.', stat: 'harvest', target: 3, reward: { coins: 35, xp: 15 } },
  gather5: { title: 'Persediaan Kayu', description: 'Kumpulkan 5 kayu.', stat: 'wood', target: 5, reward: { coins: 25, xp: 12 } },
  fish2: { title: 'Penggemar Memancing', description: 'Tangkap 2 ikan.', stat: 'fish', target: 2, reward: { coins: 40, xp: 18 } },
  craft1: { title: 'Perajin Pemula', description: 'Buat 1 barang melalui crafting.', stat: 'craft', target: 1, reward: { coins: 30, xp: 15 } },
});

export const SHOP_STOCK = Object.freeze({
  turnip_seed: { buy: 3, stock: 20 }, carrot_seed: { buy: 4, stock: 15 }, berry_seed: { buy: 5, stock: 12 }, pumpkin_seed: { buy: 8, stock: 8 }, corn_seed: { buy: 7, stock: 12 },
  berry: { buy: 3, stock: 12 }, bait: { buy: 5, stock: 10 },
});

export function createCoreState(day = 1) {
  return { version: 1, stats: { harvest: 0, wood: 0, fish: 0, craft: 0 }, claimed: [], dailyDay: Math.max(1, Number(day) || 1), stockDay: Math.max(1, Number(day) || 1), stock: Object.fromEntries(Object.entries(SHOP_STOCK).map(([id, v]) => [id, v.stock])), discoveredZones: ['Meadow Town'] };
}
export function normalizeCoreState(raw, day = 1) {
  const base = createCoreState(day);
  if (!raw || typeof raw !== 'object') return base;
  for (const key of Object.keys(base.stats)) base.stats[key] = Math.max(0, Math.min(1_000_000, Math.floor(Number(raw.stats?.[key]) || 0)));
  base.claimed = Array.isArray(raw.claimed) ? raw.claimed.filter(id => Object.hasOwn(QUESTS, id)) : [];
  base.dailyDay = Math.max(1, Math.floor(Number(raw.dailyDay) || day));
  base.stockDay = Math.max(1, Math.floor(Number(raw.stockDay) || day));
  base.stock = { ...base.stock, ...(raw.stock && typeof raw.stock === 'object' ? raw.stock : {}) };
  for (const [id, cfg] of Object.entries(SHOP_STOCK)) base.stock[id] = Math.max(0, Math.min(cfg.stock, Math.floor(Number(base.stock[id]) || 0)));
  base.discoveredZones = Array.isArray(raw.discoveredZones) ? [...new Set(raw.discoveredZones.filter(x => typeof x === 'string').map(x => x.slice(0, 40)))].slice(0, 10) : base.discoveredZones;
  return base;
}
export function recordProgress(state, stat, amount = 1) {
  if (!Object.hasOwn(state.stats, stat) || !Number.isInteger(amount) || amount < 1 || amount > 999) return false;
  state.stats[stat] = Math.min(1_000_000, state.stats[stat] + amount);
  return true;
}
export function questStatus(state, id) {
  const q = QUESTS[id]; if (!q) return null;
  const progress = Math.min(q.target, state.stats[q.stat] || 0);
  return { ...q, id, progress, complete: progress >= q.target, claimed: state.claimed.includes(id) };
}
export function claimQuest(state, id) {
  const q = QUESTS[id]; if (!q) return { ok: false, error: 'Misi tidak ditemukan' };
  const status = questStatus(state, id);
  if (status.claimed) return { ok: false, error: 'Hadiah misi sudah diambil' };
  if (!status.complete) return { ok: false, error: 'Syarat misi belum terpenuhi' };
  state.claimed.push(id);
  return { ok: true, reward: { ...q.reward } };
}
export function refreshDaily(state, day) {
  const d = Math.max(1, Math.floor(Number(day) || 1));
  if (d <= state.dailyDay) return false;
  state.dailyDay = d; state.claimed = []; state.stats = { harvest: 0, wood: 0, fish: 0, craft: 0 };
  return true;
}
export function refreshShop(state, day) {
  const d = Math.max(1, Math.floor(Number(day) || 1));
  if (d <= state.stockDay) return false;
  state.stockDay = d; state.stock = Object.fromEntries(Object.entries(SHOP_STOCK).map(([id, v]) => [id, v.stock]));
  return true;
}
export function buyItem(state, inventory, coins, id, qty = 1) {
  const cfg = SHOP_STOCK[id], n = Number(qty);
  if (!cfg || !ITEMS[id]) return { ok: false, error: 'Barang tidak dijual di toko' };
  if (!Number.isInteger(n) || n < 1 || n > 99) return { ok: false, error: 'Jumlah pembelian tidak valid' };
  const cost = cfg.buy * n;
  if (state.stock[id] < n) return { ok: false, error: 'Stok toko tidak cukup' };
  if (!Number.isFinite(coins) || coins < cost) return { ok: false, error: 'Koin tidak cukup' };
  state.stock[id] -= n; invAdd(inventory, id, n);
  return { ok: true, coins: coins - cost, qty: n, cost };
}
export function sellItem(inventory, coins, id, qty = 1) {
  const item = ITEMS[id], n = Number(qty);
  if (!item || !Number.isInteger(n) || n < 1 || n > 999) return { ok: false, error: 'Transaksi tidak valid' };
  if (!(item.sell > 0)) return { ok: false, error: 'Barang ini tidak dapat dijual' };
  if (invCount(inventory, id) < n) return { ok: false, error: 'Jumlah barang tidak cukup' };
  const gain = item.sell * n;
  if (!Number.isSafeInteger(gain) || !Number.isSafeInteger(coins + gain)) return { ok: false, error: 'Batas saldo tercapai' };
  invTake(inventory, id, n);
  return { ok: true, coins: coins + gain, qty: n, gain, name: itemName(id) };
}

export const SEASONS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);
export const WEATHER = Object.freeze(['clear', 'cloudy', 'rain']);
export function seasonForDay(day) { return SEASONS[(Math.floor((Math.max(1, day) - 1) / 7)) % 4]; }
export function weatherForDay(day) { const x = (Math.imul(Math.max(1, day), 1103515245) + 12345) >>> 0; return WEATHER[x % WEATHER.length]; }
export function advanceCalendar(calendar, day, hour) {
  const nextHour = (hour + 1) % 24;
  const nextDay = nextHour === 0 ? day + 1 : day;
  return { day: nextDay, hour: nextHour, season: seasonForDay(nextDay), weather: weatherForDay(nextDay) };
}
