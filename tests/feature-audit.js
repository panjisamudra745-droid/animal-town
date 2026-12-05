const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..');
const world=fs.readFileSync(path.join(base,'src/world/world.js'),'utf8');
const game=fs.readFileSync(path.join(base,'src/systems/game.js'),'utf8');
const renderer=fs.readFileSync(path.join(base,'src/engine/renderer.js'),'utf8');
const regions=['Meadow Town','Green Farm','Whisper Forest','Blue Lake','Sunset Beach','Mountain Village','Snow Valley','Flower Garden','Crystal Cave','Secret Island'];
for(const region of regions)assert.ok(new RegExp(`name:\\s*'${region.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&')}'`).test(world),`region exists: ${region}`);
for(const feature of ['Beri makan','Masak','Terjual','const wood=2+' ,'Batu ditambang','data-fish-cast'])assert.ok(game.includes(feature),`gameplay hook exists: ${feature}`);
assert.ok(renderer.includes('palettes'),'biome rendering palettes exist');
console.log('PASS: ten region declarations, biome renderer, starter gameplay interactions');

const index=fs.readFileSync(path.join(base,'index.html'),'utf8');
const css=fs.readFileSync(path.join(base,'style.css'),'utf8');
for(const token of ['data-panel="character"','data-fish-cast','data-fish-reel']) {
  assert.ok(index.includes(token) || game.includes(token),`UI hook exists: ${token}`);
}
for(const token of ['editHair','editOutfit','editAccessory','editExpression','data-save-character']) {
  assert.ok(game.includes(token),`character creator field exists: ${token}`);
}
for(const token of ['custom.outfit','custom.hair','custom.accessory','custom.expression']) {
  assert.ok(renderer.includes(token),`renderer cosmetic layer exists: ${token}`);
}
console.log('PASS: character customization layers and fishing timing minigame hooks');

const worldSrc=fs.readFileSync('src/world/world.js','utf8');assert.match(worldSrc,/world\.rocks\.push/);console.log('PASS: stable generated mineable rock nodes');

const zonesData=fs.readFileSync(path.join(base,'src/world/zoneContent.js'),'utf8');
const progress=fs.readFileSync(path.join(base,'src/systems/worldProgress.js'),'utf8');
const mapPanels=fs.readFileSync(path.join(base,'src/ui/panels_world.js'),'utf8');
assert.ok(zonesData.includes('LANDMARKS')&&zonesData.includes('RESOURCE_NODES')&&zonesData.includes('SECRETS'),'living zone content data exists');
assert.ok(progress.includes('MAIN_STEPS')&&progress.includes('SIDE_QUESTS')&&progress.includes('zoneUnlockCheck'),'zone unlock and quest progression exists');
assert.ok(mapPanels.includes("registerPanel('map'")&&mapPanels.includes("registerPanel('quests'"),'map and world quest panels exist');
console.log('PASS: v1.3 zone content, unlock rules, secrets and quest panels');
