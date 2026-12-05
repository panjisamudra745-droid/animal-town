/**
 * ANIMAL TOWN — Living NPC System (v1.1.0)
 * All NPCs are anthropomorphic animals with profession, schedule, home, friendship.
 */
import { SPECIES, getSpecies, isValidSpecies } from '../data/species.js';
// Note: zones / WORLD are passed in or required lazily to avoid circular import with world.js

/** Profession definitions used by NPCs. */
export const PROFESSIONS = Object.freeze({
  shopkeeper: { name: 'Pemilik Toko', workplace: 'General Store' },
  farmer: { name: 'Petani', workplace: 'Green Farm' },
  fisher: { name: 'Nelayan', workplace: 'Blue Lake' },
  blacksmith: { name: 'Pandai Besi', workplace: 'Mountain Village' },
  chef: { name: 'Koki', workplace: 'Meadow Town' },
  forest_ranger: { name: 'Penjaga Hutan', workplace: 'Whisper Forest' },
  herbalist: { name: 'Herbalis', workplace: 'Flower Garden' },
  miner: { name: 'Penambang', workplace: 'Crystal Cave' },
  librarian: { name: 'Pustakawan', workplace: 'Town Hall' },
  messenger: { name: 'Kurir', workplace: 'Meadow Town' },
  baker: { name: 'Tukang Roti', workplace: 'Meadow Town' },
  trader: { name: 'Pedagang', workplace: 'Meadow Town' },
  guide: { name: 'Pemandu', workplace: 'Whisper Forest' },
  gardener: { name: 'Tukang Kebun', workplace: 'Flower Garden' },
  guard: { name: 'Penjaga', workplace: 'Meadow Town' },
  storyteller: { name: 'Pencerita', workplace: 'Meadow Town' },
  dairy: { name: 'Peternak Susu', workplace: 'Green Farm' },
  weaver: { name: 'Penenun', workplace: 'Meadow Town' },
  boatman: { name: 'Pengemudi Perahu', workplace: 'Sunset Beach' },
  snow_fisher: { name: 'Nelayan Salju', workplace: 'Snow Valley' },
  island_keeper: { name: 'Penjaga Pulau', workplace: 'Secret Island' },
  teacher: { name: 'Guru', workplace: 'Town Hall' },
});

/** Gift preferences by species family. */
const GIFT_PREF = {
  fox: ['berry', 'fish'], rabbit: ['carrot', 'berry'], cat: ['fish', 'meal'],
  dog: ['meal', 'egg'], bear: ['fish', 'honey'], deer: ['berry', 'carrot'],
  wolf: ['fish', 'meat'], raccoon: ['berry', 'ore'], squirrel: ['berry', 'wood'],
  otter: ['fish', 'bait'], hedgehog: ['berry', 'carrot'], sheep: ['berry', 'carrot'],
  cow: ['berry', 'turnip'], duck: ['fish', 'berry'], penguin: ['fish', 'ore'],
  mouse: ['berry', 'cheese'], panda: ['berry', 'bamboo'], frog: ['berry', 'fish'],
  pig: ['turnip', 'meal'], dragon: ['ore', 'crystal_decor'],
};

/** Authored living NPCs — every one is an anthropomorphic animal. */
export const NPC_DEFS = [
  {
    id: 'npc_momo', name: 'Momo', species: 'rabbit', gender: 'f',
    profession: 'farmer', color: '#eee3d0', hair: 'tuft', hairColor: '#c9b89a',
    outfit: 'overalls', accessory: 'flower', expression: 'happy',
    homeZone: 'Green Farm', homeX: 1180, homeY: 380,
    personality: 'ceria dan rajin bekerja di kebun',
    dialogs: {
      morning: ['Selamat pagi! Sudah menyiram tanaman hari ini?', 'Lobakku tumbuh bagus sekali!'],
      day: ['Butuh benih? Datang saja ke kebunku.', 'Cuaca bagus untuk menanam.'],
      evening: ['Hari yang panjang... waktu istirahat.', 'Besok aku akan menanam labu.'],
      night: ['Sudah malam. Jaga kesehatan ya!', 'Aku mau tidur dulu.'],
      gift_like: ['Wah, terima kasih! Aku suka sekali!', 'Kamu baik banget!'],
      gift_ok: ['Oh, terima kasih ya.', 'Bagian yang bagus.'],
      gift_dislike: ['Hmm... mungkin bukan favoritku.', 'Terima kasih, tapi aku kurang suka.'],
    },
    favoriteGifts: ['carrot', 'berry', 'turnip'],
  },
  {
    id: 'npc_bibi', name: 'Bibi', species: 'fox', gender: 'f',
    profession: 'shopkeeper', color: '#d8753c', hair: 'fringe', hairColor: '#5a3a22',
    outfit: 'apron', accessory: 'scarf', expression: 'happy',
    homeZone: 'Meadow Town', homeX: 640, homeY: 420,
    personality: 'ramah dan pintar berdagang',
    dialogs: {
      morning: ['Toko baru buka! Silakan lihat-lihat.', 'Pagi yang cerah untuk belanja.'],
      day: ['Ada yang dicari? Aku punya stok segar.', 'Harga hari ini bagus lho.'],
      evening: ['Mau tutup sebentar lagi. Ada yang masih dibutuhkan?', 'Terima kasih sudah datang.'],
      night: ['Toko sudah tutup. Sampai jumpa besok!', 'Istirahat yang cukup ya.'],
      gift_like: ['Wah, ini favoritku! Terima kasih banyak!', 'Kamu tahu selera aku!'],
      gift_ok: ['Terima kasih, aku terima dengan senang.', 'Bagian yang manis.'],
      gift_dislike: ['Oh... baiklah, terima kasih tetap.', 'Hmm, kurang cocok untukku.'],
    },
    favoriteGifts: ['berry', 'fish', 'crystal_decor'],
  },
  {
    id: 'npc_coco', name: 'Coco', species: 'cat', gender: 'f',
    profession: 'chef', color: '#d99068', hair: 'neat', hairColor: '#59443d',
    outfit: 'apron', accessory: 'none', expression: 'calm',
    homeZone: 'Meadow Town', homeX: 420, homeY: 520,
    personality: 'elegan dan ahli memasak',
    dialogs: {
      morning: ['Aku sedang menyiapkan sarapan. Bau enak ya?', 'Mau coba resep baruku?'],
      day: ['Sup sayur hari ini spesial. Bahan segar dari kebun Momo.', 'Masak butuh kesabaran.'],
      evening: ['Waktu makan malam. Datanglah kalau lapar.', 'Resep baru: tart beri!'],
      night: ['Dapur sudah bersih. Selamat malam.', 'Istirahat, ya.'],
      gift_like: ['Bahan bagus! Aku bisa masak sesuatu spesial.', 'Terima kasih, ini sempurna!'],
      gift_ok: ['Terima kasih, aku bisa manfaatkan.', 'Baik, aku simpan.'],
      gift_dislike: ['Hmm, bukan bahan favoritku.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['fish', 'berry', 'egg', 'milk'],
  },
  {
    id: 'npc_toto', name: 'Toto', species: 'bear', gender: 'm',
    profession: 'blacksmith', color: '#98704f', hair: 'messy', hairColor: '#5c4030',
    outfit: 'vest', accessory: 'none', expression: 'calm',
    homeZone: 'Mountain Village', homeX: 2100, homeY: 1100,
    personality: 'kuat, tenang, dan andal',
    dialogs: {
      morning: ['Api pandai besi sudah menyala. Hari kerja dimulai.', 'Butuh alat baru?'],
      day: ['Besi yang bagus butuh waktu. Sabar ya.', 'Kapak kristal butuh bijih yang bagus.'],
      evening: ['Sudah hampir selesai. Besok lanjut.', 'Kerja keras hari ini.'],
      night: ['Api sudah dipadamkan. Selamat malam.', 'Istirahat, tubuh butuh istirahat.'],
      gift_like: ['Material bagus! Terima kasih.', 'Ini akan berguna di bengkel.'],
      gift_ok: ['Terima kasih.', 'Baik.'],
      gift_dislike: ['Hmm, kurang cocok untuk bengkel.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['ore', 'stone', 'wood'],
  },
  {
    id: 'npc_luna', name: 'Luna', species: 'deer', gender: 'f',
    profession: 'forest_ranger', color: '#b98255', hair: 'neat', hairColor: '#6e4a2e',
    outfit: 'vest', accessory: 'flower', expression: 'calm',
    homeZone: 'Whisper Forest', homeX: 2100, homeY: 380,
    personality: 'anggun, bijak, dan menjaga hutan',
    dialogs: {
      morning: ['Hutan masih tenang di pagi hari.', 'Jaga jejakmu di antara pohon.'],
      day: ['Ada pohon langka di sebelah utara. Hati-hati.', 'Hutan punya banyak rahasia.'],
      evening: ['Matahari terbenam di antara daun.', 'Hewan liar mulai aktif.'],
      night: ['Hutan gelap. Jangan terlalu jauh.', 'Selamat malam, penjaga hutan.'],
      gift_like: ['Indah... terima kasih.', 'Hutan akan senang dengan ini.'],
      gift_ok: ['Terima kasih.', 'Bagian yang baik.'],
      gift_dislike: ['Hmm, kurang cocok dengan alam.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['berry', 'wood', 'flower'],
  },
  {
    id: 'npc_koa', name: 'Koa', species: 'otter', gender: 'm',
    profession: 'fisher', color: '#8b6b4a', hair: 'tuft', hairColor: '#4a3528',
    outfit: 'hoodie', accessory: 'backpack', expression: 'excited',
    homeZone: 'Blue Lake', homeX: 480, homeY: 1280,
    personality: 'ceria, aktif, dan ahli memancing',
    dialogs: {
      morning: ['Danau tenang sekali pagi ini. Waktu bagus untuk mancing!', 'Umpan sudah siap?'],
      day: ['Ikan besar ada di dekat batu besar.', 'Cuaca mempengaruhi tangkapan.'],
      evening: ['Senja di danau indah sekali.', 'Satu ikan lagi sebelum pulang.'],
      night: ['Danau gelap. Lebih baik istirahat.', 'Besok kita mancing lagi!'],
      gift_like: ['Wah, umpan bagus! Terima kasih!', 'Ini akan membantu tangkapan!'],
      gift_ok: ['Terima kasih ya.', 'Bagian bagus.'],
      gift_dislike: ['Hmm, bukan untuk mancing.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['bait', 'fish', 'berry'],
  },
  {
    id: 'npc_nana', name: 'Nana', species: 'squirrel', gender: 'f',
    profession: 'gatherer', color: '#c48a4a', hair: 'tuft', hairColor: '#7a5028',
    outfit: 'none', accessory: 'backpack', expression: 'curious',
    homeZone: 'Whisper Forest', homeX: 1950, homeY: 520,
    personality: 'gesit, ceria, dan kolektor material',
    dialogs: {
      morning: ['Aku sudah mengumpulkan biji pagi ini!', 'Hutan penuh kejutan.'],
      day: ['Lihat, kayu yang bagus di sini.', 'Aku suka menyimpan barang unik.'],
      evening: ['Koleksiku semakin banyak.', 'Mau tukar material?'],
      night: ['Waktunya kembali ke sarang.', 'Selamat malam!'],
      gift_like: ['Wah! Ini bagus untuk koleksiku!', 'Terima kasih banyak!'],
      gift_ok: ['Terima kasih.', 'Aku simpan ya.'],
      gift_dislike: ['Hmm, kurang menarik.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['berry', 'wood', 'ore'],
  },
  {
    id: 'npc_ruru', name: 'Ruru', species: 'raccoon', gender: 'm',
    profession: 'trader', color: '#9b958a', hair: 'messy', hairColor: '#4a4540',
    outfit: 'vest', accessory: 'glasses', expression: 'curious',
    homeZone: 'Meadow Town', homeX: 280, homeY: 360,
    personality: 'licik tapi baik hati, suka barang unik',
    dialogs: {
      morning: ['Punya barang menarik? Aku bisa tawar-menawar.', 'Hari yang baik untuk dagang.'],
      day: ['Aku punya info tentang material langka.', 'Kristal dari gua sangat berharga.'],
      evening: ['Mau jual sesuatu sebelum malam?', 'Harga malam ini spesial.'],
      night: ['Dagang sudah selesai. Sampai jumpa.', 'Jaga barangmu baik-baik.'],
      gift_like: ['Ini langka! Terima kasih!', 'Aku suka barang seperti ini.'],
      gift_ok: ['Baik, aku terima.', 'Terima kasih.'],
      gift_dislike: ['Hmm, kurang berharga.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['ore', 'crystal_decor', 'berry'],
  },
  {
    id: 'npc_kiko', name: 'Kiko', species: 'hedgehog', gender: 'm',
    profession: 'gardener', color: '#a89070', hair: 'none', hairColor: '#5a4838',
    outfit: 'overalls', accessory: 'flower', expression: 'calm',
    homeZone: 'Flower Garden', homeX: 1180, homeY: 2100,
    personality: 'pemalu, rajin, dan ahli tanaman hias',
    dialogs: {
      morning: ['Bunga pagi ini mekar indah.', 'Aku sedang menyiram kebun bunga.'],
      day: ['Ada tanaman langka di lembah ini.', 'Jangan injak bunga ya.'],
      evening: ['Warna bunga di senja sangat indah.', 'Besok aku tanam yang baru.'],
      night: ['Kebun sudah tenang. Selamat malam.', 'Istirahat ya.'],
      gift_like: ['Indah sekali! Terima kasih.', 'Ini akan mempercantik kebun.'],
      gift_ok: ['Terima kasih.', 'Baik.'],
      gift_dislike: ['Hmm, kurang cocok untuk kebun.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['berry', 'carrot', 'flower'],
  },
  {
    id: 'npc_mimi', name: 'Mimi', species: 'penguin', gender: 'f',
    profession: 'librarian', color: '#2a2a3a', hair: 'neat', hairColor: '#e8e8f0',
    outfit: 'coat', accessory: 'glasses', expression: 'calm',
    homeZone: 'Meadow Town', homeX: 360, homeY: 340,
    personality: 'formal, bijak, dan suka cerita sejarah kota',
    dialogs: {
      morning: ['Perpustakaan sudah buka. Ada buku yang dicari?', 'Sejarah Animal Town menarik sekali.'],
      day: ['Aku sedang membaca tentang gua kristal.', 'Buku baru datang hari ini.'],
      evening: ['Waktu baca yang nyaman.', 'Mau dengar legenda lama?'],
      night: ['Perpustakaan tutup. Selamat malam.', 'Buku menunggu esok hari.'],
      gift_like: ['Pengetahuan baru! Terima kasih.', 'Ini menarik sekali.'],
      gift_ok: ['Terima kasih.', 'Aku simpan di rak.'],
      gift_dislike: ['Hmm, kurang relevan.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['ore', 'crystal_decor', 'berry'],
  },
  {
    id: 'npc_bobo', name: 'Bobo', species: 'duck', gender: 'm',
    profession: 'storyteller', color: '#e8d080', hair: 'none', hairColor: '#5a6a40',
    outfit: 'hoodie', accessory: 'hat', expression: 'happy',
    homeZone: 'Sunset Beach', homeX: 1280, homeY: 1280,
    personality: 'ramai, ceria, dan suka bercerita di pantai',
    dialogs: {
      morning: ['Pantai pagi hari tenang. Mau dengar cerita?', 'Ombak sudah memanggil!'],
      day: ['Ada legenda tentang pulau rahasia.', 'Ikan besar pernah kulihat di sini!'],
      evening: ['Senja di pantai terbaik untuk cerita.', 'Mari duduk sebentar.'],
      night: ['Langit penuh bintang. Selamat malam.', 'Besok cerita baru!'],
      gift_like: ['Wah! Terima kasih, teman!', 'Ini bagus sekali!'],
      gift_ok: ['Terima kasih ya.', 'Bagian bagus.'],
      gift_dislike: ['Hmm, kurang cocok.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['fish', 'berry', 'bait'],
  },
  {
    id: 'npc_sasa', name: 'Sasa', species: 'sheep', gender: 'f',
    profession: 'weaver', color: '#e8e5d8', hair: 'fluffy', hairColor: '#c8c4b0',
    outfit: 'apron', accessory: 'flower', expression: 'happy',
    homeZone: 'Meadow Town', homeX: 720, homeY: 480,
    personality: 'lembut, ramah, dan ahli menenun',
    dialogs: {
      morning: ['Benang sudah siap. Hari ini aku tenun syal.', 'Pagi yang lembut.'],
      day: ['Wol domba bagus untuk musim dingin.', 'Mau pesan pakaian?'],
      evening: ['Tenunan hampir selesai.', 'Warna senja indah untuk kain.'],
      night: ['Istirahat dulu. Selamat malam.', 'Besok lanjut menenun.'],
      gift_like: ['Lembut sekali! Terima kasih.', 'Ini akan jadi kain bagus.'],
      gift_ok: ['Terima kasih.', 'Baik.'],
      gift_dislike: ['Hmm, kurang cocok untuk tenun.', 'Terima kasih tetap.'],
    },
    favoriteGifts: ['berry', 'wool', 'carrot'],
  },

  {
    id: 'npc_nori', name: 'Nori', species: 'penguin', gender: 'f',
    profession: 'snow_fisher', color: '#dce5ef', hair: 'none', hairColor: '#34445a',
    outfit: 'coat', accessory: 'scarf', expression: 'happy',
    homeZone: 'Snow Valley', homeX: 260, homeY: 2320,
    personality: 'penguin penjelajah yang menjaga danau beku',
    dialogs: { morning:['Es pagi ini berkilau!','Ikan salju suka air yang tenang.'], day:['Jejak kecil mengarah ke gua es.','Jangan lupa sarung tangan hangat.'], evening:['Cahaya senja di salju cantik sekali.'], night:['Bintang terlihat jelas di atas salju.'], gift_like:['Wah, hadiah hangat! Terima kasih!'], gift_ok:['Terima kasih, ya.'], gift_dislike:['Oh, tetap terima kasih.'] },
    favoriteGifts:['snow_berry','fish','ice_crystal'],
  },
  {
    id: 'npc_milo', name: 'Milo', species: 'mouse', gender: 'm',
    profession: 'miner', color: '#aaa0a0', hair: 'tuft', hairColor: '#6b5c55',
    outfit: 'vest', accessory: 'hat', expression: 'curious',
    homeZone: 'Crystal Cave', homeX: 2220, homeY: 2380,
    personality: 'tikus kecil yang teliti meneliti kristal',
    dialogs: { morning:['Kristal memantulkan cahaya pagi.'], day:['Jangan sentuh kristal retak tanpa alat.','Ada lumut bercahaya di lorong timur.'], evening:['Aku sedang mencatat temuan hari ini.'], night:['Gua sunyi setelah malam tiba.'], gift_like:['Bahan penelitian yang hebat!'], gift_ok:['Terima kasih atas bantuannya.'], gift_dislike:['Bukan yang kucari, tapi terima kasih.'] },
    favoriteGifts:['pure_crystal','cave_moss','ore'],
  },
  {
    id: 'npc_koa', name: 'Koa', species: 'otter', gender: 'm',
    profession: 'island_keeper', color: '#8b6b4a', hair: 'none', hairColor: '#59443d',
    outfit: 'overalls', accessory: 'backpack', expression: 'excited',
    homeZone: 'Secret Island', homeX: 3050, homeY: 2350,
    personality: 'berang-berang penjelajah yang menjaga pulau',
    dialogs: { morning:['Akhirnya ada pengunjung!','Pulau ini menyimpan cerita lama.'], day:['Gerbang kuno hanya terbuka bagi yang sabar.','Cari jejak di sekitar pohon besar.'], evening:['Laut di sekitar pulau tenang saat senja.'], night:['Relik kuno bersinar saat malam.'], gift_like:['Ini cocok untuk koleksiku!'], gift_ok:['Terima kasih, teman.'], gift_dislike:['Aku simpan saja, ya.'] },
    favoriteGifts:['lake_pearl','ancient_relic','sea_shell'],
  },
];

/**
 * Create runtime NPC instances from definitions.
 * Positions are fixed near their home so the world feels inhabited.
 */
export function createNpcs() {
  return NPC_DEFS.map((def, i) => {
    const sp = getSpecies(def.species);
    return {
      ...def,
      x: def.homeX + (i % 3) * 12,
      y: def.homeY + (i % 2) * 10,
      vx: 0,
      vy: 0,
      dir: 0,
      step: 0,
      t: 30 + i * 7,
      state: 'idle', // idle | walk | work | sleep
      friendship: 0, // 0–100
      lastGiftDay: 0,
      known: false,
    };
  });
}

/** Simple schedule: morning at home/work, day at workplace, evening wander, night home. */
export function updateNpc(npc, hour, dt = 1, zoneList = null, worldSize = null) {
  npc.t -= dt;
  const workZone = PROFESSIONS[npc.profession]?.workplace || npc.homeZone;
  const zones = zoneList || [];
  const WORLD = worldSize || { w: 3450, h: 2750 };

  // Target behaviour by hour
  let targetX = npc.homeX, targetY = npc.homeY, speed = 0.6;
  if (hour >= 6 && hour < 10) {
    // morning: walk toward workplace
    const z = zones.find(z => z.name === workZone);
    if (z) { targetX = z.x + z.w * 0.4; targetY = z.y + z.h * 0.45; }
    npc.state = 'walk';
  } else if (hour >= 10 && hour < 17) {
    // work hours: stay near workplace, small wander
    const z = zones.find(z => z.name === workZone);
    if (z) {
      targetX = z.x + z.w * 0.35 + Math.sin(npc.t * 0.02 + npc.id.length) * 40;
      targetY = z.y + z.h * 0.4 + Math.cos(npc.t * 0.015 + npc.id.length) * 30;
    }
    npc.state = 'work';
    speed = 0.35;
  } else if (hour >= 17 && hour < 21) {
    // evening: wander near home
    targetX = npc.homeX + Math.sin(npc.t * 0.03) * 50;
    targetY = npc.homeY + Math.cos(npc.t * 0.025) * 40;
    npc.state = 'walk';
  } else {
    // night: go home and sleep
    targetX = npc.homeX;
    targetY = npc.homeY;
    npc.state = hour >= 22 || hour < 5 ? 'sleep' : 'idle';
    speed = 0.8;
  }

  const dx = targetX - npc.x, dy = targetY - npc.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 8) {
    npc.x += (dx / dist) * speed;
    npc.y += (dy / dist) * speed;
    npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3);
    npc.step += 0.15;
  } else {
    npc.step = 0;
  }

  // Keep inside world bounds
  npc.x = Math.max(40, Math.min(WORLD.w - 40, npc.x));
  npc.y = Math.max(40, Math.min(WORLD.h - 40, npc.y));
}

/** Get time-of-day appropriate dialog. */
export function getNpcDialog(npc, hour) {
  const d = npc.dialogs || {};
  let pool;
  if (hour >= 5 && hour < 11) pool = d.morning;
  else if (hour >= 11 && hour < 17) pool = d.day;
  else if (hour >= 17 && hour < 21) pool = d.evening;
  else pool = d.night;
  if (!pool || !pool.length) return 'Hai! Senang bertemu denganmu.';
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Process a gift to an NPC. Returns { ok, friendshipDelta, message }. */
export function giveGift(npc, itemId, day) {
  if (npc.lastGiftDay === day) {
    return { ok: false, friendshipDelta: 0, message: `${npc.name} sudah menerima hadiah hari ini.` };
  }
  const fav = npc.favoriteGifts || [];
  let delta = 2;
  let key = 'gift_ok';
  if (fav.includes(itemId)) {
    delta = 8 + Math.floor(Math.random() * 5);
    key = 'gift_like';
  } else if (['stone', 'wood'].includes(itemId)) {
    delta = 1;
    key = 'gift_ok';
  } else {
    delta = 1;
    key = 'gift_dislike';
  }
  npc.friendship = Math.min(100, (npc.friendship || 0) + delta);
  npc.lastGiftDay = day;
  npc.known = true;
  const msgs = npc.dialogs?.[key] || ['Terima kasih.'];
  return {
    ok: true,
    friendshipDelta: delta,
    message: msgs[Math.floor(Math.random() * msgs.length)],
    friendship: npc.friendship,
  };
}

/** Friendship level label. */
export function friendshipLabel(f) {
  if (f >= 80) return 'Sahabat';
  if (f >= 50) return 'Teman dekat';
  if (f >= 25) return 'Kenalan';
  if (f >= 5) return 'Dikenal';
  return 'Asing';
}

/** Serialize NPC friendship data for save. */
export function serializeNpcState(npcs) {
  return npcs.map(n => ({
    id: n.id,
    friendship: n.friendship || 0,
    lastGiftDay: n.lastGiftDay || 0,
    known: !!n.known,
  }));
}

/** Apply saved friendship data onto runtime NPCs. */
export function applyNpcState(npcs, saved) {
  if (!Array.isArray(saved)) return;
  const map = Object.fromEntries(saved.map(s => [s.id, s]));
  for (const n of npcs) {
    const s = map[n.id];
    if (s) {
      n.friendship = Math.max(0, Math.min(100, Number(s.friendship) || 0));
      n.lastGiftDay = Number(s.lastGiftDay) || 0;
      n.known = !!s.known;
    }
  }
}
