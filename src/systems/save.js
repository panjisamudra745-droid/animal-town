// Save system v2: versioned registry of character slots, backup, migration, recovery.
export const SAVE_VERSION=2,MAX_SLOTS=5;
const REG='animal-town-registry-v2',BAK='animal-town-registry-v2.bak',OLD='animal-town-save-v1';
const store=()=>globalThis.localStorage;
const valid=d=>d&&typeof d==='object'&&d.version===SAVE_VERSION&&Array.isArray(d.slots)&&d.slots.every(s=>s&&typeof s.id==='string'&&s.data&&s.data.player&&Array.isArray(s.data.inventory));
function parse(raw){try{const d=JSON.parse(raw);return valid(d)?d:null}catch{return null}}
function migrateV1(raw){try{const d=JSON.parse(raw);if(!d||!d.player||!Array.isArray(d.inventory))return null;return{version:SAVE_VERSION,active:'slot1',slots:[{id:'slot1',data:d}]}}catch{return null}}
function readRegistry(){const s=store();let raw=s.getItem(REG);if(raw){const d=parse(raw);if(d)return d;s.setItem('animal-town-corrupt-'+Date.now(),raw);const b=parse(s.getItem(BAK)||'');if(b){console.warn('Save recovered from backup');return b}}
 const old=s.getItem(OLD);if(old){const m=migrateV1(old);if(m)return m}return null}
function writeRegistry(reg){const s=store();try{const prev=s.getItem(REG);if(prev&&parse(prev))s.setItem(BAK,prev);s.setItem(REG,JSON.stringify(reg));return true}catch(e){console.error('Save failed',e);return false}}
export function getRegistry(){return readRegistry()||{version:SAVE_VERSION,active:null,slots:[]}}
export function save(data){const reg=getRegistry();let slot=reg.slots.find(s=>s.id===reg.active);if(!slot){if(reg.slots.length>=MAX_SLOTS)return false;slot={id:'slot'+Date.now(),data:null};reg.slots.push(slot);reg.active=slot.id}slot.data={...data,savedAt:Date.now()};return writeRegistry(reg)}
export function load(){const reg=readRegistry();if(!reg)return null;const s=reg.slots.find(x=>x.id===reg.active);return s?s.data:null}
export function listSlots(){const r=getRegistry();return r.slots.map(s=>({id:s.id,active:s.id===r.active,name:s.data.player.name,species:s.data.player.species,level:s.data.level||1,coins:s.data.coins??0,savedAt:s.data.savedAt||0}))}
export function createSlot(player){const reg=getRegistry();if(reg.slots.length>=MAX_SLOTS)return {ok:false,error:'Slot penuh (maks '+MAX_SLOTS+')'};const name=String(player.name||'').trim().slice(0,16);if(!name)return{ok:false,error:'Nama wajib diisi'};const id='slot'+Date.now()+Math.floor(Math.random()*1000);reg.slots.push({id,data:{player:{username:String(player.username||name.toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,16)||'player'),bio:String(player.bio||'').slice(0,120),hairColor:player.hairColor||'#59443d',...player,name},inventory:[{id:'turnip_seed',name:'Benih Lobak',qty:8}],coins:120,xp:0,level:1,questDone:[],houseItems:[],fedAnimals:{},plots:[],savedAt:Date.now()}});reg.active=id;return writeRegistry(reg)?{ok:true,id}:{ok:false,error:'Gagal menyimpan'}}
export function deleteSlot(id){const reg=getRegistry();if(reg.slots.length<=1)return{ok:false,error:'Minimal satu karakter harus ada'};const i=reg.slots.findIndex(s=>s.id===id);if(i<0)return{ok:false,error:'Slot tidak ditemukan'};reg.slots.splice(i,1);if(reg.active===id)reg.active=reg.slots[0].id;return writeRegistry(reg)?{ok:true}:{ok:false,error:'Gagal menyimpan'}}
export function setActive(id){const reg=getRegistry();if(!reg.slots.some(s=>s.id===id))return false;reg.active=id;return writeRegistry(reg)}
