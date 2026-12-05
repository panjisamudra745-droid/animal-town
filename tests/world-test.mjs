import assert from 'node:assert/strict';
const a=await import('../src/world/world.js?seed-a');
const b=await import('../src/world/world.js?seed-b');
const coords=w=>({trees:w.world.trees.map(t=>[t.x,t.y,t.r]),flowers:w.world.flowers.map(f=>[f.x,f.y,f.c]),rocks:w.world.rocks.map(r=>[r.x,r.y,r.r]),npcs:w.world.npcs.map(n=>[n.id,n.x,n.y])});
assert.deepEqual(coords(a),coords(b),'separate clients generate matching static world data');
assert.ok(a.world.rocks.length>=30,'world has mineable resource deposits');
console.log('PASS: deterministic world generation across isolated client imports');
console.log('PASS: mineable rock nodes are populated');
