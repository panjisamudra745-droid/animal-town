// v1.3.0: data-driven landmarks, resource nodes and discoverable secrets.
export const LANDMARKS = [
  { id:'town_hall', zoneId:'animal_town', x:310,y:300,w:150,h:112,type:'hall',label:'Balai Kota' },
  { id:'general_store', zoneId:'animal_town', x:610,y:330,w:120,h:100,type:'shop',label:'Toko Bibi' },
  { id:'town_fountain', zoneId:'animal_town', x:500,y:650,w:86,h:70,type:'fountain',label:'Air Mancur' },
  { id:'farmhouse', zoneId:'green_meadow', x:1120,y:300,w:130,h:105,type:'farmhouse',label:'Rumah Momo' },
  { id:'barn', zoneId:'green_meadow', x:1450,y:520,w:115,h:90,type:'barn',label:'Gudang Panen' },
  { id:'forest_lodge', zoneId:'whispering_forest', x:2070,y:300,w:150,h:120,type:'lodge',label:'Pondok Luna' },
  { id:'old_menhir', zoneId:'whispering_forest', x:2420,y:650,w:52,h:92,type:'menhir',label:'Menhir Tua' },
  { id:'lake_pier', zoneId:'riverside', x:250,y:1430,w:150,h:36,type:'pier',label:'Dermaga Danau' },
  { id:'reed_hut', zoneId:'riverside', x:650,y:1650,w:92,h:76,type:'hut',label:'Pondok Nelayan' },
  { id:'lighthouse', zoneId:'sunny_beach', x:1450,y:1080,w:70,h:130,type:'lighthouse',label:'Mercusuar Kecil' },
  { id:'beach_cafe', zoneId:'sunny_beach', x:1080,y:1570,w:110,h:84,type:'cafe',label:'Kafe Pantai' },
  { id:'forge', zoneId:'crystal_mountain', x:2100,y:1050,w:120,h:100,type:'forge',label:'Bengkel Toto' },
  { id:'mountain_gate', zoneId:'crystal_mountain', x:2450,y:1600,w:72,h:110,type:'gate',label:'Gerbang Gunung' },
  { id:'snow_cabin', zoneId:'snowfield', x:250,y:2100,w:115,h:92,type:'cabin',label:'Pondok Salju' },
  { id:'ice_arch', zoneId:'snowfield', x:680,y:2440,w:90,h:76,type:'arch',label:'Gerbang Es' },
  { id:'flower_house', zoneId:'flower_valley', x:1180,y:2050,w:100,h:90,type:'garden',label:'Rumah Kebun' },
  { id:'butterfly_tree', zoneId:'flower_valley', x:1510,y:2450,w:80,h:100,type:'tree',label:'Pohon Kupu-kupu' },
  { id:'cave_entrance', zoneId:'crystal_cave', x:2100,y:2070,w:150,h:115,type:'cave',label:'Mulut Gua Kristal' },
  { id:'crystal_shrine', zoneId:'crystal_cave', x:2450,y:2450,w:80,h:90,type:'shrine',label:'Kuil Kristal' },
  { id:'island_dock', zoneId:'hidden_grove', x:2850,y:2100,w:130,h:42,type:'pier',label:'Dermaga Rahasia' },
  { id:'ancient_gate', zoneId:'hidden_grove', x:3200,y:2450,w:90,h:110,type:'gate',label:'Gerbang Kuno' },
];

const NODE_SETS = [
  ['green_meadow', 'rich_soil', 1020, 680, 7, 3, 'gather'],
  ['green_meadow', 'hay', 1510, 690, 7, 3, 'gather'],
  ['whispering_forest', 'rare_wood', 2380, 260, 7, 3, 'wood'],
  ['whispering_forest', 'forest_herb', 2480, 760, 7, 3, 'gather'],
  ['riverside', 'lake_pearl', 690, 1160, 5, 2, 'gather'],
  ['riverside', 'river_reed', 160, 1660, 7, 3, 'gather'],
  ['sunny_beach', 'sea_shell', 1040, 1180, 8, 4, 'gather'],
  ['sunny_beach', 'coral', 1600, 1750, 5, 2, 'gather'],
  ['sunny_beach', 'salt', 1480, 930, 7, 3, 'gather'],
  ['crystal_mountain', 'mountain_ore', 2390, 1220, 6, 3, 'mine'],
  ['crystal_mountain', 'flint', 1840, 1710, 7, 3, 'mine'],
  ['snowfield', 'ice_crystal', 650, 2200, 6, 3, 'mine'],
  ['snowfield', 'snow_berry', 180, 2520, 7, 3, 'gather'],
  ['flower_valley', 'rare_petal', 1450, 2140, 8, 4, 'gather'],
  ['flower_valley', 'butterfly_wing', 1000, 2540, 6, 2, 'gather'],
  ['crystal_cave', 'pure_crystal', 2380, 2180, 5, 2, 'mine'],
  ['crystal_cave', 'cave_moss', 1840, 2500, 7, 3, 'gather'],
  ['hidden_grove', 'secret_seed', 3300, 2180, 4, 1, 'gather'],
  ['hidden_grove', 'ancient_relic', 3220, 2600, 3, 1, 'gather'],
  ['animal_town', 'town_token', 790, 720, 4, 1, 'gather'],
  ['animal_town', 'town_postcard', 170, 690, 5, 1, 'gather'],
];
export const RESOURCE_NODES = NODE_SETS.map(([zoneId,itemId,x,y,respawn,amount,kind],i)=>({
  id:`node_${zoneId}_${itemId}`, zoneId,itemId,x,y,respawn,amount,kind,active:true,respawnAt:0,variant:i%3
}));
export const SECRETS = [
  {id:'secret_town_note',zoneId:'animal_town',x:820,y:170,itemId:'town_token',qty:1,label:'Catatan di balik papan'},
  {id:'secret_forest_cache',zoneId:'whispering_forest',x:2530,y:790,itemId:'rare_wood',qty:2,label:'Peti akar tua'},
  {id:'secret_lake_cache',zoneId:'riverside',x:820,y:1790,itemId:'lake_pearl',qty:1,label:'Peti dermaga'},
  {id:'secret_flower_cache',zoneId:'flower_valley',x:1660,y:2630,itemId:'butterfly_wing',qty:2,label:'Sarang kupu-kupu'},
  {id:'secret_cave_cache',zoneId:'crystal_cave',x:2530,y:2620,itemId:'pure_crystal',qty:1,label:'Ruang kristal tersembunyi'},
  {id:'secret_island_cache',zoneId:'hidden_grove',x:3390,y:2670,itemId:'ancient_relic',qty:1,label:'Relik kuno'},
];
