// ANIMAL TOWN v1.4.0 — persistent, claim-once achievement progression.
export const ACHIEVEMENTS = Object.freeze([
  {id:'first_steps',title:'Langkah Pertama',desc:'Temukan wilayah baru untuk pertama kali.',metric:'visits',target:2,reward:25},
  {id:'explorer',title:'Penjelajah',desc:'Kunjungi 5 wilayah berbeda.',metric:'visits',target:5,reward:60},
  {id:'world_roamer',title:'Penjelajah Dunia',desc:'Kunjungi seluruh 10 wilayah.',metric:'visits',target:10,reward:150},
  {id:'green_thumb',title:'Tangan Hijau',desc:'Panen 5 tanaman.',metric:'harvest',target:5,reward:35},
  {id:'master_farmer',title:'Petani Andal',desc:'Panen 30 tanaman.',metric:'harvest',target:30,reward:100},
  {id:'angler',title:'Pemancing',desc:'Tangkap 5 ikan.',metric:'fish',target:5,reward:40},
  {id:'fisher_legend',title:'Sahabat Danau',desc:'Tangkap 25 ikan.',metric:'fish',target:25,reward:100},
  {id:'friendly_face',title:'Warga Ramah',desc:'Berkenalan dengan 5 penduduk.',metric:'talk',target:5,reward:45},
  {id:'town_favorite',title:'Kesayangan Kota',desc:'Berikan 5 hadiah kepada penduduk.',metric:'gifts',target:5,reward:70},
  {id:'generous',title:'Hati Dermawan',desc:'Berikan 15 hadiah kepada penduduk.',metric:'gifts',target:15,reward:120},
  {id:'regional_access',title:'Pintu Terbuka',desc:'Buka 6 wilayah.',metric:'unlocks',target:6,reward:90},
  {id:'secret_finder',title:'Pemburu Rahasia',desc:'Temukan 3 peti rahasia.',metric:'secrets',target:3,reward:100},
  {id:'quest_starter',title:'Penyelesai Misi',desc:'Klaim 3 misi wilayah.',metric:'sideClaims',target:3,reward:65},
  {id:'quest_veteran',title:'Pahlawan Desa',desc:'Klaim semua 7 misi wilayah.',metric:'sideClaims',target:7,reward:140},
  {id:'level_five',title:'Makin Berpengalaman',desc:'Capai level 5.',metric:'level',target:5,reward:75},
  {id:'level_ten',title:'Legenda Animal Town',desc:'Capai level 10.',metric:'level',target:10,reward:200},
]);
export function achievementValue(game, metric) {
  const p=game.zoneProgress||{};
  const values={
    visits:Array.isArray(p.visited)?p.visited.length:0,
    harvest:Number(p.harvest)||0,
    fish:Number(p.fish)||0,
    talk:Array.isArray(p.talked)?p.talked.length:0,
    gifts:Number(p.giftCount)||0,
    unlocks:Array.isArray(p.unlocks)?p.unlocks.length:0,
    secrets:Array.isArray(p.secretsFound)?p.secretsFound.length:0,
    sideClaims:Array.isArray(p.sideClaimed)?p.sideClaimed.length:0,
    level:Number(game.level)||1,
  };
  return Math.max(0,values[metric]||0);
}
export function achievementStatus(game) {
  const claimed=new Set(Array.isArray(game.achievementClaims)?game.achievementClaims:[]);
  return ACHIEVEMENTS.map(a=>{const progress=Math.min(a.target,achievementValue(game,a.metric));return {...a,progress,complete:progress>=a.target,claimed:claimed.has(a.id)};});
}
export function claimAchievement(game,id) {
  const a=ACHIEVEMENTS.find(x=>x.id===id);
  if(!a)return {ok:false,error:'Pencapaian tidak ditemukan.'};
  if(!Array.isArray(game.achievementClaims))game.achievementClaims=[];
  if(game.achievementClaims.includes(id))return {ok:false,error:'Hadiah pencapaian sudah diambil.'};
  if(achievementValue(game,a.metric)<a.target)return {ok:false,error:'Pencapaian belum selesai.'};
  game.achievementClaims.push(id);
  return {ok:true,reward:a.reward,title:a.title};
}
