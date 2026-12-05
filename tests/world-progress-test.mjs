import assert from 'node:assert/strict';
import { zones, world } from '../src/world/world.js';
import { ITEMS } from '../src/data/items.js';
import { isValidSpecies } from '../src/data/species.js';
import { FISH, CROPS, RECIPES, chooseFish } from '../src/systems/activities.js';
import { createZoneProgress, normalizeZoneProgress, recordZoneEvent, mainProgress, MAIN_STEPS, SIDE_QUESTS, sideStatus, claimSide, zoneUnlockCheck } from '../src/systems/worldProgress.js';

assert.equal(zones.length,10,'ten required regions exist');
for(const z of zones){
  assert.ok(z.id&&z.theme&&z.description&&z.exclusive.length>=2,`zone metadata: ${z.name}`);
  assert.ok(world.landmarks.filter(x=>x.zoneId===z.id).length>=1,`landmark exists: ${z.name}`);
  assert.ok(world.resourceNodes.filter(x=>x.zoneId===z.id).length>=2,`two exclusive resource nodes: ${z.name}`);
  assert.ok(world.npcs.some(n=>n.homeZone===z.name),`animal NPC lives in: ${z.name}`);
}
for(const n of world.resourceNodes)assert.ok(ITEMS[n.itemId],`catalog item exists: ${n.itemId}`);
for(const n of world.npcs)assert.ok(isValidSpecies(n.species),`animal-only NPC species: ${n.name}`);
for(const z of ['Sunset Beach','Blue Lake','Snow Valley','Crystal Cave'])assert.ok(Object.values(FISH).some(f=>f.zones.includes(z)),`fish pool exists: ${z}`);
assert.ok(CROPS.corn&&ITEMS.corn_seed&&ITEMS.corn,'Green Farm crop and seed exist');
assert.ok(RECIPES.forest_lantern&&RECIPES.flower_crown,'regional recipes exist');

const p=createZoneProgress();
assert.deepEqual(p.unlocks,['animal_town','green_meadow','whispering_forest','riverside']);
recordZoneEvent(p,'talk',{name:'Bibi'});
recordZoneEvent(p,'talk',{name:'Momo'});
recordZoneEvent(p,'visit',{zoneId:'green_meadow'});
recordZoneEvent(p,'harvest',{qty:1});
recordZoneEvent(p,'visit',{zoneId:'riverside'});
recordZoneEvent(p,'fish',{zoneId:'riverside'});
recordZoneEvent(p,'talk',{name:'Luna'});
recordZoneEvent(p,'talk',{name:'Piko'});
recordZoneEvent(p,'talk',{name:'Toto'});
recordZoneEvent(p,'talk',{name:'Coco'});
assert.equal(mainProgress(p),MAIN_STEPS.length,'main quest tracks seven ordered steps');
assert.equal(sideStatus(p,'farm_helper').progress,1,'farm side quest progress is tracked');
recordZoneEvent(p,'harvest',{qty:2});
assert.equal(sideStatus(p,'farm_helper').complete,true);
assert.equal(claimSide(p,'farm_helper').ok,true);
assert.equal(claimSide(p,'farm_helper').ok,false,'side reward cannot be claimed twice');
recordZoneEvent(p,'gift',{name:'Momo'});
assert.equal(sideStatus(p,'town_friend').complete,true,'social gift quest progress is tracked');
assert.equal(claimSide(p,'town_friend').ok,true,'social gift reward can be claimed');

const ctx={progress:p,level:3,inventory:[{id:'stone',qty:5}]};
assert.equal(zoneUnlockCheck('crystal_mountain',ctx).ok,true,'mountain unlock requirement');
const old=normalizeZoneProgress({visited:['green_meadow'],unlocks:['animal_town','green_meadow'],harvest:2});
assert.ok(old.unlocks.includes('riverside'),'migration keeps required starter zones');
assert.equal(old.harvest,2);
const restored=normalizeZoneProgress(JSON.parse(JSON.stringify(p)));
assert.deepEqual(restored.visited,p.visited,'zone progress survives serialization');
console.log('PASS: ten living zones, landmarks, exclusive resources, animal NPC coverage');
console.log('PASS: item catalog, regional fishing, farm crop, recipes');
console.log('PASS: main quest progression, side quest progress, single-claim reward, unlock checks, migration');
