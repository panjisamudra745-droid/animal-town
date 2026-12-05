// v1.3.0 progression, zone unlocks and regional quest state.
export const START_ZONES = ['animal_town','green_meadow','whispering_forest','riverside'];
export const ZONE_RULES = Object.freeze({
  animal_town:{hint:'Selalu terbuka.',kind:'start'},
  green_meadow:{hint:'Selalu terbuka.',kind:'start'},
  whispering_forest:{hint:'Selalu terbuka.',kind:'start'},
  riverside:{hint:'Selalu terbuka.',kind:'start'},
  sunny_beach:{hint:'Selesaikan cerita Selamat Datang di Animal Town.',kind:'main'},
  crystal_mountain:{hint:'Capai Level 3 dan bawa 5 Batu.',kind:'mountain'},
  snowfield:{hint:'Temukan 4 wilayah dan capai Level 4.',kind:'snow'},
  flower_valley:{hint:'Temukan 5 wilayah, capai Level 4, dan kumpulkan 3 Beri.',kind:'flower'},
  crystal_cave:{hint:'Capai Level 6 dan miliki Pickaxe Kristal.',kind:'cave'},
  hidden_grove:{hint:'Selesaikan peta rahasia: 2 Kayu Langka + 1 Mutiara Danau.',kind:'secret'},
});
export const MAIN_STEPS = [
  {id:'meet_starters',text:'Kenali Bibi dan Momo',test:p=>p.talked.includes('Bibi')&&p.talked.includes('Momo')},
  {id:'visit_farm',text:'Kunjungi Green Farm',test:p=>p.visited.includes('green_meadow')},
  {id:'harvest',text:'Panen hasil kebun pertama',test:p=>p.harvest>=1},
  {id:'lake_fish',text:'Kunjungi Blue Lake dan tangkap ikan',test:p=>p.visited.includes('riverside')&&p.fish>=1},
  {id:'meet_rangers',text:'Kenali Luna dan Piko',test:p=>p.talked.includes('Luna')&&p.talked.includes('Piko')},
  {id:'meet_toto',text:'Temui Toto di Mountain Village',test:p=>p.talked.includes('Toto')},
  {id:'meet_coco',text:'Kembali dan bicara dengan Coco',test:p=>p.talked.includes('Coco')},
];
export const SIDE_QUESTS = {
  farm_helper:{title:'Tangan Kanan Momo',description:'Panen 3 tanaman di Green Farm.',event:'harvest',target:3,reward:{coins:45,xp:18}},
  forest_keeper:{title:'Penjaga Hutan',description:'Kumpulkan 3 Kayu Langka atau Herbal Hutan.',event:'forestGather',target:3,reward:{coins:55,xp:22}},
  lake_friend:{title:'Sahabat Danau',description:'Tangkap 3 ikan di Blue Lake.',event:'lakeFish',target:3,reward:{coins:50,xp:20}},
  coast_walk:{title:'Kenangan Pantai',description:'Kumpulkan 2 Kerang atau Karang di Sunset Beach.',event:'beachGather',target:2,reward:{coins:45,xp:18}},
  flower_guest:{title:'Warna Lembah',description:'Kumpulkan 2 Kelopak Langka atau Sayap Kupu-kupu.',event:'flowerGather',target:2,reward:{coins:65,xp:24}},
  town_friend:{title:'Hadiah Persahabatan',description:'Berikan satu hadiah kepada penduduk Animal Town.',event:'giftCount',target:1,reward:{coins:40,xp:16}},
  secret_map:{title:'Peta yang Terlupakan',description:'Kumpulkan 2 Kayu Langka dan 1 Mutiara Danau.',event:'secretMap',target:1,reward:{coins:0,xp:30,item:'secret_key'}},
};
export function createZoneProgress(){
  return {version:1,unlocks:[...START_ZONES],visited:['animal_town'],talked:[],harvest:0,fish:0,talkCount:0,giftCount:0,forestGather:0,lakeFish:0,beachGather:0,flowerGather:0,secretMap:0,sideClaimed:[],secretsFound:[],mainClaimed:false};
}
export function normalizeZoneProgress(raw){
  const p=createZoneProgress(); if(!raw||typeof raw!=='object')return p;
  const ids=Object.keys(ZONE_RULES);
  p.unlocks=[...new Set([...START_ZONES,...(Array.isArray(raw.unlocks)?raw.unlocks.filter(x=>ids.includes(x)):[])])];
  for(const k of ['visited','talked','sideClaimed','secretsFound']) if(Array.isArray(raw[k])) p[k]=[...new Set(raw[k].filter(x=>typeof x==='string'))];
  for(const k of ['harvest','fish','talkCount','giftCount','forestGather','lakeFish','beachGather','flowerGather','secretMap']) p[k]=Math.max(0,Math.min(99999,Math.floor(Number(raw[k])||0)));
  p.mainClaimed=!!raw.mainClaimed;
  return p;
}
export function recordZoneEvent(p,type,data={}){
  if(type==='visit' && data.zoneId && !p.visited.includes(data.zoneId))p.visited.push(data.zoneId);
  if(type==='talk' && data.name && !p.talked.includes(data.name)){p.talked.push(data.name);p.talkCount+=1;}
  if(type==='gift')p.giftCount+=1;
  if(type==='harvest')p.harvest+=Math.max(1,Math.floor(data.qty||1));
  if(type==='fish'){p.fish+=1;if(data.zoneId==='riverside')p.lakeFish+=1;}
  if(type==='gather'){
    const id=data.itemId,zone=data.zoneId,n=Math.max(1,Math.floor(data.qty||1));
    if(zone==='whispering_forest'&&['rare_wood','forest_herb'].includes(id))p.forestGather+=n;
    if(zone==='sunny_beach'&&['sea_shell','coral','salt'].includes(id))p.beachGather+=n;
    if(zone==='flower_valley'&&['rare_petal','butterfly_wing'].includes(id))p.flowerGather+=n;
  }
  if(type==='secretMap')p.secretMap=Math.max(p.secretMap,1);
  return p;
}
export function mainProgress(p){let n=0;for(const s of MAIN_STEPS){if(s.test(p))n++;else break;}return n;}
export function sideStatus(p,id){const q=SIDE_QUESTS[id];if(!q)return null;const progress=Math.min(q.target,Number(p[q.event])||0);return{...q,id,progress,complete:progress>=q.target,claimed:p.sideClaimed.includes(id)};}
export function claimSide(p,id){const s=sideStatus(p,id);if(!s)return{ok:false,error:'Misi tidak ditemukan'};if(s.claimed)return{ok:false,error:'Hadiah sudah diambil'};if(!s.complete)return{ok:false,error:'Syarat belum terpenuhi'};p.sideClaimed.push(id);return{ok:true,reward:{...s.reward}};}
export function zoneUnlockCheck(id,ctx){
 const p=ctx.progress,inv=ctx.inventory||[],count=item=>inv.find(x=>x.id===item)?.qty||0;
 switch(ZONE_RULES[id]?.kind){
  case 'start':return{ok:true,reason:'Terbuka dari awal'};
  case 'main':return{ok:p.mainClaimed,reason:ZONE_RULES[id].hint};
  case 'mountain':return{ok:ctx.level>=3&&count('stone')>=5,reason:ZONE_RULES[id].hint};
  case 'snow':return{ok:p.visited.length>=4&&ctx.level>=4,reason:ZONE_RULES[id].hint};
  case 'flower':return{ok:p.visited.length>=5&&ctx.level>=4&&count('berry')>=3,reason:ZONE_RULES[id].hint};
  case 'cave':return{ok:ctx.level>=6&&count('crystal_pickaxe')>0,reason:ZONE_RULES[id].hint};
  case 'secret':return{ok:count('secret_key')>0,reason:ZONE_RULES[id].hint};
  default:return{ok:false,reason:'Belum tersedia'};
 }
}
