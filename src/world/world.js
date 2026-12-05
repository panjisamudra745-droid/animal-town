// Stable world generation: every client sees the same resource/decor coordinates.
// v1.3.0 — Animal-only world, living zones, regional resources and NPCs.
import { createNpcs } from '../systems/npc.js';
import { LANDMARKS, RESOURCE_NODES, SECRETS } from './zoneContent.js';

function seeded(seed = 0xA71A1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const worldRandom = seeded();
const pick = (min, max) => min + worldRandom() * (max - min);

export const TILE = 32;
export const WORLD = { w: 3450, h: 2750 };

/**
 * Zone metadata — each region has identity, exclusive materials, and unlock hint.
 * All inhabitants are anthropomorphic animals.
 */
export const zones = [
  {
    name: 'Meadow Town', x: 0, y: 0, w: 900, h: 850,
    id: 'animal_town', theme: 'town',
    description: 'Pusat kehidupan sosial. Toko, balai kota, restoran, dan rumah penduduk.',
    exclusive: ['town_token', 'town_postcard'], unlock: 'start',
  },
  {
    name: 'Green Farm', x: 900, y: 0, w: 850, h: 850,
    id: 'green_meadow', theme: 'farm',
    description: 'Area pertanian dan peternakan. Tanah subur untuk berbagai tanaman.',
    exclusive: ['rich_soil', 'hay'], unlock: 'start',
  },
  {
    name: 'Whisper Forest', x: 1750, y: 0, w: 850, h: 850,
    id: 'whispering_forest', theme: 'forest',
    description: 'Hutan luas dengan pohon langka, material eksklusif, dan jalur rahasia.',
    exclusive: ['rare_wood', 'forest_herb'], unlock: 'start',
  },
  {
    name: 'Blue Lake', x: 0, y: 850, w: 900, h: 1050,
    id: 'riverside', theme: 'water',
    description: 'Danau dan sungai untuk memancing serta area relaksasi.',
    exclusive: ['lake_pearl', 'river_reed'], unlock: 'start',
  },
  {
    name: 'Sunset Beach', x: 900, y: 850, w: 850, h: 1050,
    id: 'sunny_beach', theme: 'beach',
    description: 'Pantai berpasir, aktivitas laut, dan material pantai.',
    exclusive: ['sea_shell', 'coral', 'salt'], unlock: 'main',
  },
  {
    name: 'Mountain Village', x: 1750, y: 850, w: 850, h: 1050,
    id: 'crystal_mountain', theme: 'mountain',
    description: 'Pegunungan, bengkel, dan jalur menuju tambang kristal.',
    exclusive: ['mountain_ore', 'flint'], unlock: 'level',
  },
  {
    name: 'Snow Valley', x: 0, y: 1900, w: 900, h: 850,
    id: 'snowfield', theme: 'snow',
    description: 'Wilayah bersalju dengan material dan ikan musim dingin.',
    exclusive: ['ice_crystal', 'snow_berry'], unlock: 'explore',
  },
  {
    name: 'Flower Garden', x: 900, y: 1900, w: 850, h: 850,
    id: 'flower_valley', theme: 'flower',
    description: 'Lembah bunga, tanaman langka, dan material dekorasi.',
    exclusive: ['rare_petal', 'butterfly_wing'], unlock: 'explore',
  },
  {
    name: 'Crystal Cave', x: 1750, y: 1900, w: 850, h: 850,
    id: 'crystal_cave', theme: 'cave',
    description: 'Gua mineral dan kristal langka. Sumber bijih terbaik.',
    exclusive: ['pure_crystal', 'cave_moss'], unlock: 'tool',
  },
  {
    name: 'Secret Island', x: 2600, y: 1900, w: 850, h: 850,
    id: 'hidden_grove', theme: 'secret',
    description: 'Wilayah rahasia yang terbuka melalui eksplorasi dan quest.',
    exclusive: ['secret_seed', 'ancient_relic'], unlock: 'secret',
  },
];

export const world = {
  trees: [],
  flowers: [],
  ponds: [
    { x: 420, y: 1120, w: 310, h: 230 },
    { x: 1220, y: 1350, w: 360, h: 210 },
    { x: 2050, y: 1400, w: 270, h: 190 },
    { x: 2050, y: 2240, w: 260, h: 180 },
    { x: 430, y: 2320, w: 260, h: 170 },
    { x: 3000, y: 2240, w: 220, h: 150 },
  ],
  houses: [
    { x: 310, y: 300, w: 150, h: 112, label: 'Town Hall' },
    { x: 610, y: 330, w: 120, h: 100, label: 'General Store' },
    { x: 1120, y: 300, w: 130, h: 105, label: 'Farmhouse' },
    { x: 2070, y: 300, w: 150, h: 120, label: 'Forest Lodge' },
    { x: 130, y: 480, w: 130, h: 104, label: 'Rumahku', owner: 'player' },
    // Additional buildings for living town feel
    { x: 480, y: 520, w: 110, h: 95, label: 'Restoran Coco' },
    { x: 720, y: 280, w: 100, h: 90, label: 'Perpustakaan' },
    { x: 2100, y: 1050, w: 120, h: 100, label: 'Bengkel Toto' },
    { x: 1180, y: 2050, w: 100, h: 90, label: 'Kebun Bunga' },
  ],
  plots: [],
  npcs: [],
  rocks: [],
  landmarks: LANDMARKS,
  resourceNodes: RESOURCE_NODES.map(n=>({...n})),
  secrets: SECRETS.map(s=>({...s,found:false})),
  fishSpots: [
    { x: 420, y: 1120, w: 310, h: 230 },
    { x: 1220, y: 1350, w: 360, h: 210 },
    { x: 2050, y: 1400, w: 270, h: 190 },
    { x: 2050, y: 2240, w: 260, h: 180 },
    { x: 430, y: 2320, w: 260, h: 170 },
    { x: 3000, y: 2240, w: 220, h: 150 },
  ],
};

// Trees (avoid farm plots area)
for (let i = 0; i < 260; i++) {
  let x = pick(30, WORLD.w - 30), y = pick(30, WORLD.h - 30);
  if (x > 900 && x < 1750 && y < 850) continue;
  world.trees.push({ x, y, r: pick(13, 22), kind: i % 4 });
}
world.trees = world.trees.filter(t =>
  !world.houses.some(h => t.x > h.x - 50 && t.x < h.x + h.w + 50 && t.y > h.y - 60 && t.y < h.y + h.h + 60)
);

for (let i = 0; i < 150; i++) {
  world.flowers.push({
    x: pick(10, WORLD.w - 10),
    y: pick(10, WORLD.h - 10),
    c: ['#f6d47a', '#e89eac', '#f1eee0', '#bba5d5'][i % 4],
  });
}

for (let y = 0; y < 3; y++)
  for (let x = 0; x < 5; x++)
    world.plots.push({ x: 1020 + x * 48, y: 500 + y * 48, state: 'empty', crop: 'turnip', growth: 0 });

// Mineable nodes
for (let i = 0; i < 36; i++) {
  let x = pick(60, WORLD.w - 60), y = pick(60, WORLD.h - 60);
  if (world.houses.some(h => x > h.x - 40 && x < h.x + h.w + 40 && y > h.y - 40 && y < h.y + h.h + 40)) continue;
  if (world.ponds.some(p => x > p.x - 30 && x < p.x + p.w + 30 && y > p.y - 30 && y < p.y + p.h + 30)) continue;
  world.rocks.push({ x, y, r: pick(12, 19), kind: i % 3, active: true });
}

// Living anthropomorphic animal NPCs (replaces old random NPCs)
world.npcs = createNpcs();

export function zoneById(id) { return zones.find(z => z.id === id) || zones[0]; }

export function zoneAt(x, y) {
  return zones.find(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h)?.name || 'Meadow Town';
}

export function zoneMeta(name) {
  return zones.find(z => z.name === name) || zones[0];
}
