const {spawn}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
const port=18080;
const child=spawn(process.execPath,['server/server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port)},stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
  const sockets=[];
  try {
    let ok=false;
    for(let i=0;i<30;i++){try{const r=await fetch(`http://127.0.0.1:${port}/health`);if(r.ok){ok=true;break}}catch{}await wait(100)}
    assert.ok(ok,'server health endpoint');
    const health=await(await fetch(`http://127.0.0.1:${port}/health`)).json();
    assert.equal(health.world,'animal_town_world','one logical shared world');
    assert.equal(health.maxPlayers,50,'50 player capacity advertised');
    const a=new WebSocket(`ws://127.0.0.1:${port}`),b=new WebSocket(`ws://127.0.0.1:${port}`);
    sockets.push(a,b);
    const msgsA=[],msgsB=[];
    a.onmessage=e=>msgsA.push(JSON.parse(e.data));
    b.onmessage=e=>msgsB.push(JSON.parse(e.data));
    await Promise.all([new Promise(r=>a.onopen=r),new Promise(r=>b.onopen=r)]);
    a.send(JSON.stringify({type:'join',name:'TesterA',player:{name:'TesterA',username:'tester_a',bio:'<b>hello</b>',x:400,y:400,species:'cat',hairColor:'#123456',accessory:'glasses'}}));
    await wait(80);
    b.send(JSON.stringify({type:'join',name:'TesterB',player:{x:450,y:400,species:'dog'}}));
    await wait(120);
    assert.ok(msgsA.some(m=>m.type==='player_join'),'client A receives B join');
    const snapshot=msgsB.find(m=>m.type==='snapshot');
    assert.ok(snapshot,'client B receives snapshot');
    const profile=snapshot.players.find(p=>p.username==='tester_a');
    assert.ok(profile,'profile username included in snapshot');
    assert.equal(profile.bio,'bhello/b','bio strips markup delimiters');
    assert.equal(profile.hairColor,'#123456','hair color synchronized');
    assert.equal(profile.accessory,'glasses','accessory synchronized');
    b.send(JSON.stringify({type:'move',x:455,y:400,anim:'walk',hairColor:'#abcdef',expression:'surprised'}));
    await wait(100);
    const movement=msgsA.find(m=>m.type==='player_move');
    assert.ok(movement,'movement broadcast');
    assert.equal(movement.player.hairColor,'#abcdef','appearance metadata updated');
    assert.equal(movement.player.expression,'surprised','expression updated');
    b.send(JSON.stringify({type:'move',x:3000,y:2500,anim:'run'}));
    await wait(80);
    assert.ok(msgsB.some(m=>m.type==='error'&&m.message.includes('terlalu cepat')),'server rejects teleport movement');
    b.send(JSON.stringify({type:'chat',text:'hello town'}));
    await wait(80);
    assert.ok(msgsA.some(m=>m.type==='chat'&&m.text==='hello town'),'chat broadcast');
    b.close();await wait(100);
    assert.ok(msgsA.some(m=>m.type==='player_leave'),'disconnect presence');
    a.close();
    console.log('PASS: health, profile/appearance sync, movement validation, chat, disconnect');
  } finally {
    for(const ws of sockets)try{ws.close()}catch{}
    child.kill('SIGTERM');
  }
}
main().catch(e=>{console.error(e);child.kill('SIGTERM');process.exit(1)});
