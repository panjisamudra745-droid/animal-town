import {WORLD,world,zones} from '../world/world.js';
const colors={cat:'#d99068',dog:'#c99a68',rabbit:'#eee3d0',fox:'#d8753c',panda:'#f0eee4',bear:'#98704f',pig:'#e9a6a0',wolf:'#929da4',deer:'#b98255',frog:'#82bd72',raccoon:'#9b958a',dragon:'#8d9cce',cow:'#eee8d8',sheep:'#e8e5d8',mouse:'#aaa0a0',squirrel:'#c48a4a',otter:'#8b6b4a',hedgehog:'#a89070',duck:'#e8d080',penguin:'#2a2a3a',chicken:'#f0d090'};
export class Renderer{
 constructor(canvas){this.c=canvas;this.ctx=canvas.getContext('2d');this.resize();addEventListener('resize',()=>this.resize())}
 resize(){this.w=innerWidth;this.h=innerHeight;this.dpr=Math.min(devicePixelRatio||1,1.5);this.c.width=this.w*this.dpr;this.c.height=this.h*this.dpr;this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0)}
 animal(x,y,species,color,name,dir=0,step=0,remote=false,custom={}){let c=this.ctx,base=color||colors[species]||'#d99068';c.save();c.translate(x,y+Math.sin(step)*1.3);c.fillStyle='#15251b55';c.beginPath();c.ellipse(0,10,13,5,0,0,Math.PI*2);c.fill();c.fillStyle=base;c.fillRect(-10,-9,20,18);c.fillRect(-8,-16,16,12);c.fillRect(-12,-18,6,9);c.fillRect(6,-18,6,9);c.fillStyle='#f4e9d7';c.fillRect(-7,-13,4,4);c.fillRect(3,-13,4,4);c.fillStyle='#28352d';const look=dir===1?-1:dir===2?1:0;c.fillRect(-6+look,-12+(dir===3?-1:0),2,2);c.fillRect(4+look,-12+(dir===3?-1:0),2,2);c.fillRect(-2,-7,4,2);c.fillStyle=base;c.fillRect(-8,8,5,5);c.fillRect(4,8,5,5);if(species==='fox'||species==='wolf'){c.fillStyle=base;c.fillRect(-7,-22,5,8);c.fillRect(3,-22,5,8)}if(species==='rabbit'){c.fillRect(-7,-29,4,13);c.fillRect(3,-29,4,13)}if(species==='dragon'){c.fillStyle='#e8c77d';c.fillRect(-10,-22,5,7);c.fillRect(5,-22,5,7)}if(species==='squirrel'||species==='raccoon'){c.fillStyle=base;c.fillRect(-6,-22,4,7);c.fillRect(3,-22,4,7);c.fillRect(8,0,8,4)}if(species==='otter'){c.fillStyle=base;c.fillRect(-5,-20,3,5);c.fillRect(3,-20,3,5);c.fillRect(7,2,10,4)}if(species==='hedgehog'){c.fillStyle='#6a5a48';for(let i=-8;i<=8;i+=3)c.fillRect(i,-18,2,5)}if(species==='duck'||species==='penguin'){c.fillStyle=species==='duck'?'#e8a020':'#f0f0f8';c.fillRect(-3,-10,6,4);c.fillRect(2,-9,5,2)}if(species==='deer'){c.fillStyle=base;c.fillRect(-8,-24,3,8);c.fillRect(6,-24,3,8);c.fillStyle='#c9a06a';c.fillRect(-9,-28,2,5);c.fillRect(8,-28,2,5)}// Cosmetic layers: deliberately pixel-shaped and palette-consistent.
 if(custom.outfit&&custom.outfit!=='none'){const oc={hoodie:'#657f9b',vest:'#b98255',apron:'#c77f9c',coat:'#4a5a7a',overalls:'#6a8a5a'}[custom.outfit]||'#c77f9c';c.fillStyle=oc;c.fillRect(-10,2,20,8);c.fillRect(-8,9,5,5);c.fillRect(3,9,5,5)}
 if(custom.hair&&custom.hair!=='none'){c.fillStyle=custom.hairColor||'#59443d';if(custom.hair==='tuft'){c.fillRect(-4,-23,8,5);c.fillRect(0,-27,4,5)}else if(custom.hair==='fringe'){c.fillRect(-8,-21,16,5);c.fillRect(-5,-17,10,3)}else{c.fillRect(-9,-23,5,6);c.fillRect(-3,-26,6,7);c.fillRect(4,-23,5,6)}}
 if(custom.accessory==='scarf'){c.fillStyle='#d66c65';c.fillRect(-9,-1,18,4);c.fillRect(5,1,4,8)}
 if(custom.accessory==='glasses'){c.strokeStyle='#26343a';c.lineWidth=1.5;c.strokeRect(-8,-14,7,6);c.strokeRect(1,-14,7,6);c.beginPath();c.moveTo(-1,-11);c.lineTo(1,-11);c.stroke()}
 if(custom.accessory==='crown'){c.fillStyle='#e7c35d';c.fillRect(-8,-25,16,3);c.fillRect(-7,-29,3,5);c.fillRect(-1,-31,3,7);c.fillRect(5,-29,3,5)}
 if(custom.accessory==='hat'){c.fillStyle='#5a3a2a';c.fillRect(-9,-24,18,5);c.fillRect(-7,-28,14,5)}
 if(custom.accessory==='flower'){c.fillStyle='#e89eac';c.beginPath();c.arc(8,-20,4,0,Math.PI*2);c.fill();c.fillStyle='#f6d47a';c.beginPath();c.arc(8,-20,2,0,Math.PI*2);c.fill()}
 if(custom.accessory==='backpack'){c.fillStyle='#6a5a4a';c.fillRect(8,-4,7,12);c.fillStyle='#8a7a6a';c.fillRect(9,-2,5,3)}
 if(custom.expression==='surprised'){c.fillStyle='#28352d';c.fillRect(-6,-13,3,4);c.fillRect(3,-13,3,4);c.fillRect(-2,-7,4,4)}
if(remote){c.strokeStyle='#f2d18a';c.strokeRect(-12,-19,24,30)}if(name){c.font='10px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#17291f';c.strokeText(name,0,-27);c.fillStyle='#fff4d8';c.fillText(name,0,-27)}c.restore()}
 preview(cv,p,dir,step){const ctx=cv.getContext('2d'),old=this.ctx;this.ctx=ctx;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#8ab978';ctx.fillRect(0,0,cv.width,cv.height);ctx.setTransform(3,0,0,3,cv.width/2,cv.height*.62);this.animal(0,0,p.species,p.color,'',dir,step,false,p);this.ctx=old}
 draw(game){if(game.homeCtl?.active){game.homeCtl.draw(this);return}let c=this.ctx,p=game.player,cam=game.camera;const sx=x=>x-cam.x,sy=y=>y-cam.y;c.clearRect(0,0,this.w,this.h);c.fillStyle='#8ab978';c.fillRect(0,0,this.w,this.h);
 for(let y=Math.floor(cam.y/32)*32;y<cam.y+this.h+32;y+=32)for(let x=Math.floor(cam.x/32)*32;x<cam.x+this.w+32;x+=32){let n=(Math.floor(x/32)*13+Math.floor(y/32)*7)%9;let zi=zones.findIndex(z=>x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h);let palettes=[['#8dbd7b','#91c17e','#87b774','#94c580'],['#a0c77e','#9ac176','#8fb86f','#a8ce85'],['#789d68','#82a875','#719363','#89aa70'],['#79b8b4','#82c4bd','#73aaa9','#8acbc3'],['#d7b77f','#e0c28c','#cfad77','#e5c996'],['#a4ad91','#afb99a','#98a789','#bbc2a0'],['#d7e6e8','#e5eff0','#cbdde0','#eef4f2'],['#a8c982','#b6d68d','#9ec17b','#c1dc9b'],['#777f9e','#858eb0','#6c7594','#929bb8'],['#72aeb0','#80bdba','#6ca1a7','#8bc6c0']];c.fillStyle=palettes[Math.max(0,zi)][Math.abs(n)%4];c.fillRect(sx(x),sy(y),32,32);
 // Small, low-cost biome signatures: shells, snow flecks, cave glints and flower dots.
 if(zi===4&&n===2){c.fillStyle='#f3e1b4';c.fillRect(sx(x+9),sy(y+12),6,3);c.fillRect(sx(x+12),sy(y+9),3,3)}
 if(zi===5&&n===3){c.fillStyle='#7d8791';c.fillRect(sx(x+7),sy(y+18),12,6);c.fillStyle='#c0c7c8';c.fillRect(sx(x+10),sy(y+15),5,4)}
 if(zi===6&&n===1){c.fillStyle='#ffffffaa';c.fillRect(sx(x+7),sy(y+8),3,3);c.fillRect(sx(x+22),sy(y+21),4,4)}
 if(zi===7&&n===4){c.fillStyle=['#e89eac','#f6d47a','#bba5d5'][Math.abs(Math.floor(x/32)+Math.floor(y/32))%3];c.fillRect(sx(x+12),sy(y+11),4,4);c.fillRect(sx(x+9),sy(y+14),3,3)}
 if(zi===8&&n===2){c.fillStyle='#8ee8ef';c.fillRect(sx(x+12),sy(y+8),4,14);c.fillRect(sx(x+8),sy(y+12),12,4)}
 if(zi===9&&n===3){c.fillStyle='#75d4c9';c.fillRect(sx(x+6),sy(y+10),20,2);c.fillRect(sx(x+14),sy(y+6),2,12)}
 if(n===0){c.fillStyle=zi===6?'#ffffff':'#6ea968';c.fillRect(sx(x+8),sy(y+9),3,3);c.fillRect(sx(x+23),sy(y+21),2,2)}}
 // paths connect districts
 c.strokeStyle='#d6bd8c';c.lineWidth=54;c.lineCap='round';c.beginPath();c.moveTo(sx(0),sy(430));c.lineTo(sx(2600),sy(430));c.moveTo(sx(0),sy(980));c.lineTo(sx(2600),sy(980));c.moveTo(sx(450),sy(0));c.lineTo(sx(450),sy(1900));c.moveTo(sx(1320),sy(0));c.lineTo(sx(1320),sy(2750));c.moveTo(sx(0),sy(2320));c.lineTo(sx(3450),sy(2320));c.moveTo(sx(2180),sy(0));c.lineTo(sx(2180),sy(1900));c.stroke();
 // Plank bridges and stone path edging make crossings readable.
 c.strokeStyle='#9b7957';c.lineWidth=4;for(const b of [{x:820,y:966,w:90,h:26},{x:1640,y:966,w:90,h:26},{x:2150,y:1840,w:100,h:24}]){c.strokeRect(sx(b.x),sy(b.y),b.w,b.h);for(let i=1;i<6;i++){c.beginPath();c.moveTo(sx(b.x+i*b.w/6),sy(b.y));c.lineTo(sx(b.x+i*b.w/6),sy(b.y+b.h));c.stroke()}}
 // ponds and shoreline
 for(const q of world.ponds){c.fillStyle='#6ab7c5';c.beginPath();c.ellipse(sx(q.x),sy(q.y),q.w/2,q.h/2,0,0,Math.PI*2);c.fill();c.strokeStyle='#b8d9b0';c.lineWidth=8;c.stroke();c.strokeStyle='#a5d8d8';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.ellipse(sx(q.x),sy(q.y),q.w*.18+i*13,q.h*.15+i*9,0,0,Math.PI*2);c.stroke()}}
 // plots
 for(const a of world.plots){c.fillStyle='#79533b';c.fillRect(sx(a.x)-15,sy(a.y)-12,30,24);c.strokeStyle='#b88759';c.strokeRect(sx(a.x)-15,sy(a.y)-12,30,24);if(a.state==='growing'||a.state==='ready'){c.fillStyle='#4b9b52';c.fillRect(sx(a.x)-3,sy(a.y)-9,6,14);c.fillRect(sx(a.x)-8,sy(a.y)-5,6,4);if(a.state==='ready'){c.fillStyle='#e7c15d';c.fillRect(sx(a.x)-4,sy(a.y)-16,9,8)}}}
 // flowers
 for(const f of world.flowers){if(f.x<cam.x-5||f.x>cam.x+this.w+5||f.y<cam.y-5||f.y>cam.y+this.h+5)continue;c.fillStyle=f.c;c.fillRect(sx(f.x),sy(f.y),4,4);c.fillStyle='#e4d38a';c.fillRect(sx(f.x+1),sy(f.y+1),2,2)}
 // trees
 for(const t of world.trees){if(t.cut||t.x<cam.x-40||t.x>cam.x+this.w+40||t.y<cam.y-45||t.y>cam.y+this.h+45)continue;c.fillStyle='#765038';c.fillRect(sx(t.x)-5,sy(t.y),10,20);c.fillStyle=['#39764a','#43864d','#356d45','#4b8b50'][t.kind];c.fillRect(sx(t.x)-t.r,sy(t.y)-t.r,t.r*2,t.r*1.6);c.fillStyle='#66a85e';c.fillRect(sx(t.x)-t.r*.55,sy(t.y)-t.r*1.3,t.r*1.1,t.r*.7);c.fillStyle='#2d6840';c.fillRect(sx(t.x)-t.r*.7,sy(t.y)+t.r*.35,t.r*1.4,4)}
 // mineable crystal/stone nodes
 for(const r of world.rocks){if(!r.active||r.x<cam.x-30||r.x>cam.x+this.w+30||r.y<cam.y-30||r.y>cam.y+this.h+30)continue;const x=sx(r.x),y=sy(r.y);c.fillStyle=['#777f83','#8d91a8','#6d9a9b'][r.kind];c.fillRect(x-r.r,y-r.r*.55,r.r*2,r.r*1.1);c.fillStyle='#b8c4c5';c.fillRect(x-r.r*.45,y-r.r*.8,r.r*.65,5);c.fillStyle='#526b76';c.fillRect(x+r.r*.2,y-r.r*.2,5,5)}
 // buildings
 for(const h of world.houses){let x=sx(h.x),y=sy(h.y);c.fillStyle='#b77c55';c.fillRect(x,y,h.w,h.h);c.fillStyle='#784b42';c.beginPath();c.moveTo(x-12,y+8);c.lineTo(x+h.w/2,y-42);c.lineTo(x+h.w+12,y+8);c.closePath();c.fill();c.fillStyle='#f0d69b';c.fillRect(x+16,y+25,28,28);c.fillRect(x+h.w-44,y+25,28,28);c.fillStyle='#664737';c.fillRect(x+h.w/2-12,y+h.h-38,24,38);c.fillStyle='#fff0c6';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(h.label,x+h.w/2,y+h.h+14)}
 // Zone landmarks: distinctive pixel silhouettes with collision footprints.
 for(const h of world.landmarks||[]){
   if(h.x+h.w<cam.x-40||h.x>cam.x+this.w+40||h.y+h.h<cam.y-60||h.y>cam.y+this.h+60)continue;
   const x=sx(h.x),y=sy(h.y),w=h.w,hh=h.h;
   c.save();
   if(h.type==='menhir'||h.type==='arch'||h.type==='gate'||h.type==='shrine'){
     c.fillStyle=h.type==='shrine'?'#7285b4':'#777f83';c.fillRect(x+w*.25,y+hh*.18,w*.5,hh*.82);c.fillRect(x+w*.08,y+hh*.15,w*.84,8);
     c.fillStyle=h.type==='shrine'?'#8de6f0':'#aab5b7';c.fillRect(x+w*.42,y+hh*.3,w*.16,hh*.4);
   }else if(h.type==='pier'){
     c.fillStyle='#8b6547';c.fillRect(x,y,w,hh);c.fillStyle='#c99a67';for(let i=0;i<6;i++)c.fillRect(x+i*w/6,y,3,hh);
   }else if(h.type==='lighthouse'){
     c.fillStyle='#eee5d2';c.fillRect(x+w*.25,y+20,w*.5,hh-20);c.fillStyle='#bd6658';c.fillRect(x+w*.2,y+25,w*.6,14);c.fillStyle='#f6d47a';c.fillRect(x+w*.34,y+8,w*.32,16);c.fillStyle='#5b4a42';c.fillRect(x+w*.18,y+hh-18,w*.64,18);
   }else if(h.type==='fountain'){
     c.fillStyle='#7bb9c5';c.fillRect(x+8,y+hh*.5,w-16,hh*.42);c.fillStyle='#d9e8d8';c.fillRect(x+w*.42,y+8,w*.16,hh*.5);c.fillStyle='#9ad9e5';c.fillRect(x+w*.3,y+18,w*.4,8);
   }else{
     const roof=h.type==='cave'?'#41485b':h.type==='forge'?'#68534a':'#784b42';
     c.fillStyle='#b77c55';c.fillRect(x,y+hh*.28,w,hh*.72);c.fillStyle=roof;c.beginPath();c.moveTo(x-8,y+hh*.3);c.lineTo(x+w/2,y);c.lineTo(x+w+8,y+hh*.3);c.closePath();c.fill();
     c.fillStyle=h.type==='cave'?'#1d2635':'#f0d69b';c.fillRect(x+w*.38,y+hh*.52,w*.24,hh*.48);
     if(h.type==='forge'){c.fillStyle='#e98a4b';c.fillRect(x+w*.72,y+hh*.56,12,18)}
     if(h.type==='barn'){c.fillStyle='#e5d4a6';c.fillRect(x+w*.2,y+hh*.48,w*.6,hh*.52)}
   }
   c.fillStyle='#fff2d0';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText(h.label,x+w/2,y+hh+12);c.restore();
 }
 // Exclusive resource nodes, only active nodes are drawn.
 const nodeColors={rich_soil:'#9a6848',hay:'#d7bc68',rare_wood:'#b77a48',forest_herb:'#75b879',lake_pearl:'#e8e8ff',river_reed:'#77aa75',sea_shell:'#f4d8b0',coral:'#e68c83',salt:'#dfe6e8',mountain_ore:'#8e9aa7',flint:'#70777d',ice_crystal:'#9de8f1',snow_berry:'#d86f93',rare_petal:'#e69bb5',butterfly_wing:'#c3a4e8',pure_crystal:'#8be5f2',cave_moss:'#72a879',secret_seed:'#c6db77',ancient_relic:'#f5d36e',town_token:'#f4d16f'};
 for(const n of world.resourceNodes||[]){if(!n.active||n.x<cam.x-20||n.x>cam.x+this.w+20||n.y<cam.y-20||n.y>cam.y+this.h+20)continue;const x=sx(n.x),y=sy(n.y);c.fillStyle='#20352b88';c.fillRect(x-7,y+4,14,4);c.fillStyle=nodeColors[n.itemId]||'#d8d0a0';c.fillRect(x-6,y-6,12,12);c.fillStyle='#fff8d8';c.fillRect(x-2,y-9,4,4);if(n.kind==='mine'){c.fillStyle='#65727b';c.fillRect(x-8,y+2,16,5)}}
 // Secret caches use a subtle glint; collection state is saved per character.
 for(const s of world.secrets||[]){if(game.zoneProgress?.secretsFound?.includes(s.id)||s.x<cam.x-20||s.x>cam.x+this.w+20||s.y<cam.y-20||s.y>cam.y+this.h+20)continue;const x=sx(s.x),y=sy(s.y);c.fillStyle='#70472d';c.fillRect(x-9,y-4,18,12);c.fillStyle='#b88745';c.fillRect(x-10,y-8,20,6);c.fillStyle='#f4d477';c.fillRect(x-2,y-2,4,6);c.fillStyle='#fff4c7';c.fillRect(x-1,y-12,2,3)}
 // region labels
 c.font='bold 18px sans-serif';c.fillStyle='#345a3b88';c.textAlign='center';for(const z of zones)c.fillText(z.name.toUpperCase(),sx(z.x+z.w/2),sy(z.y+70));
 for(const n of world.npcs)this.animal(sx(n.x),sy(n.y),n.species,colors[n.species],n.name,0,game.time/6);
 for(const a of game.farmAnimals)this.animal(sx(a.x),sy(a.y),a.species,colors[a.species],a.name,0,game.time/7);
 for(const r of game.remotePlayers.values())this.animal(sx(r.x),sy(r.y),r.species,r.color,r.name,r.dir||0,game.time/5,true,r);
 this.animal(sx(p.x),sy(p.y),p.species,p.color,p.name,p.dir||0,game.time/5,false,p);
 // weather overlay
 if(game.weather==='rain'){c.fillStyle='#9db8d522';c.fillRect(0,0,this.w,this.h);c.strokeStyle='#c8e5e877';for(let i=0;i<70;i++){let x=(i*97+game.time*3)%this.w,y=(i*53+game.time*7)%this.h;c.beginPath();c.moveTo(x,y);c.lineTo(x-5,y+13);c.stroke()}}
 if(game.isNight){c.fillStyle='#10243b66';c.fillRect(0,0,this.w,this.h)}
 }
}
