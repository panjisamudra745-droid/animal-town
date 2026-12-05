const {spawn}=require('node:child_process');const path=require('node:path');const assert=require('node:assert/strict');
const port=18081,child=spawn(process.execPath,['server/server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port)},stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){const sockets=[];try{let ready=false;for(let i=0;i<40;i++){try{if((await fetch(`http://127.0.0.1:${port}/health`)).ok){ready=true;break}}catch{}await wait(100)}assert.ok(ready,'server starts');
for(let i=0;i<51;i++){const ws=new WebSocket(`ws://127.0.0.1:${port}`);sockets.push(ws);await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('join timeout '+i)),2500);ws.onopen=()=>{ws.send(JSON.stringify({type:'join',name:'Load'+i,player:{x:480,y:510}}))};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='snapshot'||m.type==='error'){clearTimeout(timer);resolve(m)}};ws.onerror=()=>{clearTimeout(timer);resolve({type:'closed'})}}).then(m=>{if(i<50)assert.equal(m.type,'snapshot','player '+(i+1)+' admitted');else assert.equal(m.type,'error','51st player rejected')});}
const h=await(await fetch(`http://127.0.0.1:${port}/health`)).json();assert.equal(h.online,50);console.log('PASS: one shared world admits 50 players and rejects player 51');
}finally{for(const ws of sockets)try{ws.close()}catch{}child.kill('SIGTERM')}}
main().catch(e=>{console.error(e);child.kill('SIGTERM');process.exit(1)});
