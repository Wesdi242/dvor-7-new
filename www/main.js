import { SettingsStore } from './SettingsStore.js';
import { InputManager } from './InputManager.js';
import { MenuController } from './MenuController.js';

const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.prepend(R.domElement);
const S=new THREE.Scene();
S.background=new THREE.Color(0x8fb8d0);
S.fog=new THREE.Fog(0x8fb8d0,30,100);
const C=new THREE.PerspectiveCamera(75,1,.1,150);
C.rotation.order='YXZ';
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}
function rotated(){size();setTimeout(size,300);dispatchEvent(new Event('rotated'))}
addEventListener('resize',size);addEventListener('orientationchange',rotated);size();
S.add(new THREE.HemisphereLight(0xffffff,0x556055,.9));
const sun=new THREE.DirectionalLight(0xfff0d0,.6);sun.position.set(5,10,3);S.add(sun);
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function box(w,h,d,c,x,y,z,p=S){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m}
box(96,1,96,0xa39a88,0,-.5,0);
const N=32,solid=[],G=[...Array(N)].map(()=>Array(N).fill('#'));
[[12,27,20,30],[15,3,17,27],[2,27,12,29],[2,7,4,29],[2,2,11,10],[20,28,28,29],[27,18,29,29],[22,16,29,19],[22,8,24,19],[21,2,29,10],[11,3,21,5],[5,16,14,17],[18,12,21,13],[5,20,11,21],[11,20,12,26],[18,22,21,23],[20,22,21,27],[5,12,9,13],[9,12,10,13],[26,11,27,15],[12,12,20,17]]
.forEach(([a,b,c,d])=>{for(let z=b;z<=d;z++)for(let x=a;x<=c;x++)G[z][x]='.'});
[[5,5],[8,7],[9,4],[24,5],[27,8],[23,4],[17,19],[2,20],[29,24],[13,3],[3,4],[10,8],[26,7],[22,3],[14,28],[19,29],[12,4],[19,4],[23,17],[6,16]].forEach(([x,z])=>G[z][x]='c');
G[14][16]='f';
const at=i=>(i+.5)*3-48,cell=v=>Math.floor((v+48)/3),free=(x,z)=>G[z]&&G[z][x]==='.';
G.forEach((row,z)=>row.forEach((t,x)=>{
if(t==='c')solid.push(box(3,1.3,3,0x8a5a2b,at(x),.65,at(z)));
if(t!=='#'||![[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([i,j])=>G[z+j]&&G[z+j][x+i]&&G[z+j][x+i]!=='#'))return;
const h=[4,6,9,5,7][((x/3|0)*2+(z/3|0)*3)%5];
solid.push(box(3,h,3,[0xd9a066,0xe3c48f,0xc9775a,0xd8b4a0][((x>>2)+(z>>2))%4],at(x),h/2,at(z)));
box(3.2,.3,3.2,0x9c4a32,at(x),h+.15,at(z))}));
function tex(draw,rx,ry){
const c=document.createElement('canvas');c.width=c.height=128;
const g=c.getContext('2d');g.fillStyle='#eee';g.fillRect(0,0,128,128);
for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'#0000001a':'#ffffff40';g.fillRect(Math.random()*128,Math.random()*128,3,3)}
draw(g);
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
const stone=tex(g=>{g.strokeStyle='#5a4d40';g.lineWidth=3;
for(let r=0;r<4;r++){g.strokeRect(-2,r*32,132,32);for(let x=r%2*32;x<128;x+=64)g.strokeRect(x,r*32,0,32)}},1,2);
const cobble=tex(g=>{g.strokeStyle='#4a453c';g.lineWidth=4;
for(let r=0;r<6;r++)for(let k=-1;k<6;k++){g.beginPath();g.ellipse(k*25.6+(r%2)*12.8+12,r*21.3+11,11,9,0,0,7);g.stroke()}},32,32);
const wood=tex(g=>{g.strokeStyle='#3a2410';g.lineWidth=3;
for(let x=0;x<=128;x+=21.3)g.strokeRect(x,0,0,128);
g.lineWidth=12;g.strokeRect(6,6,116,116);g.beginPath();g.moveTo(10,118);g.lineTo(118,10);g.stroke()},1,1);
const tile=tex(g=>{g.strokeStyle='#4a1c10';g.lineWidth=4;
for(let x=0;x<=128;x+=16){g.strokeRect(x,0,0,128)}for(let y=0;y<=128;y+=42)g.strokeRect(0,y,128,0)},1,1);
S.children.forEach(m=>{
if(!m.isMesh)return;
const p=m.geometry.parameters;
m.material.map=p.width===96?cobble:p.height===1.3?wood:p.height===.3?tile:stone});
const brick=tex(g=>{g.fillStyle='#d9a58c';g.fillRect(0,0,128,128);g.strokeStyle='#f4ead8';g.lineWidth=3;
for(let r=0;r<8;r++){g.strokeRect(-2,r*16,132,16);for(let x=r%2*16;x<128;x+=32)g.strokeRect(x,r*16,0,16)}},1,2);
const plaster=tex(g=>{g.strokeStyle='#0005';g.lineWidth=2;
for(let i=0;i<5;i++){let x=Math.random()*128,y=Math.random()*128;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++)g.lineTo(x+=Math.random()*20-10,y+=8);g.stroke()}
g.fillStyle='#0002';g.fillRect(0,108,128,20)},1,1);
S.children.forEach(m=>{
const p=m.isMesh&&m.geometry.parameters;
if(p&&p.width===3&&p.height>3){const k=((cell(m.position.x)/3|0)+(cell(m.position.z)/3|0))%3;m.material.map=[stone,brick,plaster][k]}});
function pic(draw){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');draw(g);
return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c),transparent:true})}
const wins=['#2f6f6a','#7a3b2a','#3d5a80'].map((col,i)=>pic(g=>{
g.fillStyle='#efe6d2';g.fillRect(10,4,44,56);g.fillStyle='#24384a';g.fillRect(15,9,34,46);
g.fillStyle='#efe6d2';g.fillRect(30,9,4,46);g.fillRect(15,28,34,4);
g.fillStyle=col;g.fillRect(0,6,11,52);g.fillRect(53,6,11,52);if(i===2)g.fillRect(15,9,34,20)}));
const door=pic(g=>{g.fillStyle='#d8cbb0';g.fillRect(6,0,52,64);g.fillStyle='#5a371d';g.fillRect(12,6,40,58);g.fillStyle='#ffb000';g.fillRect(43,34,5,5)});
const wg=new THREE.PlaneGeometry(1.4,1.5),dg=new THREE.PlaneGeometry(1.5,2.4);
function face(geo,m,x,y,z,i,j){const q=new THREE.Mesh(geo,m);q.position.set(x+i*1.52,y,z+j*1.52);q.rotation.y=Math.atan2(i,j);S.add(q)}
const junk=[0x22262a,0x3f6b45,0xb8b2a4,0x8a4b2d].map(mat);
const bag=new THREE.DodecahedronGeometry(.35),can=new THREE.CylinderGeometry(.4,.4,1,10),paper=new THREE.BoxGeometry(.4,.02,.3);
G.forEach((row,z)=>row.forEach((t,x)=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([i,j],d)=>{
const n=(x*31+z*17+d*7)%11;
if(t==='#'&&free(x+i,z+j)){
const h=[4,6,9,5,7][((x/3|0)*2+(z/3|0)*3)%5],w=wins[((x>>2)+z)%3];
if(n<2)face(dg,door,at(x),1.2,at(z),i,j);
for(let y=n<2?3.8:2.3;y+.8<h;y+=2.3)if((n+y|0)%4)face(wg,w,at(x),y,at(z),i,j)}
if(t==='.'&&G[z+j]&&G[z+j][x+i]==='#'&&n<3){
for(let k=0;k<3+n;k++){
const type=(n+k)%3,m=new THREE.Mesh([bag,can,paper][type],junk[(x+k)%4]);
const side=Math.random()*2.4-1.2,out=type===2?Math.random()*1.2:1.1;
m.position.set(at(x)+i*out+j*side,[.25,.5,.02][type],at(z)+j*out+i*side);
m.rotation.y=Math.random()*6;S.add(m)}}})));
G.forEach((r,z)=>r.forEach((t,x)=>{if(t==='c'&&(x+z)%2){const m=box(1.4,1,1.4,0xa87438,at(x)+.5,1.8,at(z)-.4);m.material.map=wood;solid.push(m)}}));
const stoneM=mat(0xcfc6b4),water=mat(0x3fa9d0),iron=mat(0x2b3238),lamp=new THREE.MeshBasicMaterial({color:0xffe9a8});
function cyl(r,h,m,x,y,z){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),m);o.position.set(x,y,z);S.add(o);return o}
cyl(1.5,.7,stoneM,at(16),.35,at(14));cyl(1.3,.1,water,at(16),.72,at(14));cyl(.25,2,stoneM,at(16),1.4,at(14));cyl(.7,.2,stoneM,at(16),2.4,at(14));
[[12,12],[20,12],[12,17],[20,17],[2,2],[29,2],[12,29],[29,29]].forEach(([x,z])=>{if(!free(x,z))return;const a=at(x)+(x<16?-1.2:1.2),b=at(z)+(z<16?-1.2:1.2);
cyl(.08,3.4,iron,a,1.7,b);const g=new THREE.Mesh(new THREE.SphereGeometry(.24,8,8),lamp);g.position.set(a,3.5,b);S.add(g)});
[[16,10],[16,24],[3,17],[28,23],[16,4]].forEach(([x,z])=>{let l=x,r=x;while(free(l-1,z))l--;while(free(r+1,z))r++;const w=(r-l+1)*3;
box(w,.6,.8,0xc9775a,(at(l)+at(r))/2,4.3,at(z));box(w+.2,.15,1,0x9c4a32,(at(l)+at(r))/2,4.7,at(z))});
const leaf=mat(0x4f7a35),trunk=mat(0x6b4a2f),pot=mat(0xb5623c),ball=new THREE.DodecahedronGeometry(.8),stem=new THREE.CylinderGeometry(.1,.16,1.6,6);
function prop(g,m,x,y,z,s=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);S.add(o);return o}
const leaves=[];
[[2,2],[11,10],[21,10],[29,2],[12,30-1],[20,30],[2,29],[29,29],[22,19],[5,14],[11,3],[21,3]].forEach(([x,z])=>{
if(!free(x,z))return;const a=at(x)-.9,b=at(z)-.9;
prop(stem,trunk,a,.8,b);leaves.push(prop(ball,leaf,a,2,b),prop(ball,leaf,a+.3,2.5,b+.2,.7));prop(stem,pot,a,.2,b,.0+2.2).scale.y=.25});
S.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
sun.castShadow=true;sun.intensity=.85;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.002;
Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:120});sun.shadow.camera.updateProjectionMatrix();S.add(sun.target);
S.children.find(o=>o.isHemisphereLight).intensity=.65;
function canv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
S.background=canv(2,256,g=>{const f=g.createLinearGradient(0,0,0,256);f.addColorStop(0,'#3f7fc4');f.addColorStop(.6,'#a9d0e8');f.addColorStop(1,'#f2dcb8');g.fillStyle=f;g.fillRect(0,0,2,256)});
S.fog.color.set(0xc4d6dc);
function glow(g,x,y,r,col){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}
function sprite(t,w,h){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false,depthWrite:false}));s.scale.set(w,h,1);S.add(s);return s}
const sunS=sprite(canv(128,128,g=>{glow(g,64,64,64,'rgba(255,220,130,.9)');glow(g,64,64,26,'#fffdf0');glow(g,64,64,22,'#fffdf0')}),26,26);
const cloudT=canv(256,128,g=>[[70,80,50],[120,60,56],[170,75,52],[200,88,36],[110,88,44]].forEach(([x,y,r])=>glow(g,x,y,r,'rgba(255,255,255,.95)')));
const clouds=[...Array(12)].map((_,i)=>{const s=sprite(cloudT,30+i%4*8,12+i%3*4);s.position.set(Math.random()*180-90,30+i%5*4,Math.random()*180-90);return s});
const wing=new THREE.BoxGeometry(.7,.04,.18),dark=new THREE.MeshBasicMaterial({color:0x222a33});
const birds=[...Array(6)].map(()=>[-1,1].map(s=>prop(wing,dark,0,0,0)));
const dg2=new THREE.BufferGeometry();dg2.setAttribute('position',new THREE.Float32BufferAttribute([...Array(600)].map((_,i)=>i%3===1?Math.random()*5:Math.random()*30-15),3));
const dust=new THREE.Points(dg2,new THREE.PointsMaterial({color:0xfff2d0,size:.04,transparent:true,opacity:.7}));S.add(dust);
(function live(t){requestAnimationFrame(live);t=(t||0)/1000;const p=C.position;
sun.target.position.set(p.x,0,p.z);sun.position.set(p.x+22,34,p.z+14);
sunS.position.set(p.x+55,48,p.z-60);
clouds.forEach((c,i)=>{c.position.x+=.02+i%3*.008;if(c.position.x>100)c.position.x=-100});
birds.forEach((w,i)=>{const a=t*.25+i*.5,r=20+i*2,flap=Math.sin(t*9+i)*.5;
w.forEach((m,k)=>{const s=k?1:-1;m.position.set(Math.cos(a)*r+Math.cos(a)*s*.32,16+i%3,Math.sin(a)*r+Math.sin(a)*s*.32);m.rotation.set(0,-a,s*flap,'YXZ')})});
leaves.forEach((l,i)=>l.rotation.z=Math.sin(t*1.5+i)*.08);
dust.position.set(p.x+Math.sin(t*.2),0,p.z+Math.cos(t*.15))})();
[['A',6,6,'#c0261c'],['B',25,6,'#1c4fc0']].forEach(([n,x,z,col])=>{
const m=new THREE.Mesh(new THREE.RingGeometry(3,3.5,32),new THREE.MeshBasicMaterial({color:col}));m.rotation.x=-Math.PI/2;m.position.set(at(x),.02,at(z));S.add(m)});
let dist=[],navT=0;
function nav(){dist=field(cell(C.position.x),cell(C.position.z))}
const map=document.createElement('canvas');map.width=map.height=192;
map.id='map';
document.body.append(map);
const M=map.getContext('2d');
const bg=document.createElement('canvas');bg.width=bg.height=192;let bgDone=false,marks=new Map(),scanT=0,lastR=performance.now();
function radar(){
const now=performance.now(),dt=Math.min(.1,(now-lastR)/1000);lastR=now;
const px=v=>(v+48)/3*6;
if(!bgDone){bgDone=true;const g=bg.getContext('2d');g.fillStyle='#10161ce6';g.fillRect(0,0,192,192);
G.forEach((r,z)=>r.forEach((t,x)=>{if(t==='#')return;g.fillStyle=t==='.'?'#8d8a80':t==='f'?'#3fa9d0':'#7a5530';g.fillRect(x*6,z*6,6,6)}));
g.font='bold 18px sans-serif';g.textAlign='center';g.textBaseline='middle';
if(custom){g.fillStyle='#d9a56c';walls.forEach(w=>g.fillRect((w[0]+48)*2,(w[2]+48)*2,Math.max(2,(w[1]-w[0])*2),Math.max(2,(w[3]-w[2])*2)))}
(custom?[]:[['A',6,6,'#c0261c'],['B',25,6,'#1c4fc0'],['З',27,28,'#8a5a00']]).forEach(([n,x,z,c])=>{g.fillStyle=c;g.beginPath();g.arc(x*6+3,z*6+3,11,0,7);g.fill();g.fillStyle='#fff';g.fillText(n,x*6+3,z*6+4)})}
scanT-=dt;if(scanT<=0){scanT=.15;for(const b of bots){const q=b.g.position,a=new THREE.Vector3(q.x,1.4,q.z),d=a.clone().sub(C.position),len=d.length();
if(len>45)continue;d.normalize();if(len>2&&d.x*-Math.sin(yaw)+d.z*-Math.cos(yaw)<.55)continue;
ray.set(C.position,d);ray.far=len;if(!ray.intersectObjects(solid).length)marks.set(b,{x:q.x,z:q.z,life:8})}}
M.clearRect(0,0,192,192);M.drawImage(bg,0,0);
for(const [b,m] of marks){m.life-=dt;if(m.life<=0||!bots.includes(b)){marks.delete(b);continue}
const a=m.life/8;M.fillStyle=`rgba(255,45,30,${a})`;M.beginPath();M.arc(px(m.x),px(m.z),5,0,7);M.fill();M.strokeStyle=`rgba(255,255,255,${a*.8})`;M.lineWidth=1.5;M.stroke()}
const k=cargo.position,s=5+Math.sin(now/200);M.fillStyle='#ffc400';M.strokeStyle='#000';M.lineWidth=1.5;M.fillRect(px(k.x)-s,px(k.z)-s,s*2,s*2);M.strokeRect(px(k.x)-s,px(k.z)-s,s*2,s*2);
M.save();M.translate(px(C.position.x),px(C.position.z));M.rotate(-yaw);
M.fillStyle='#7ed95733';M.beginPath();M.moveTo(0,0);M.arc(0,0,34,-Math.PI/2-.6,-Math.PI/2+.6);M.fill();
M.fillStyle='#7ed957';M.strokeStyle='#000';M.beginPath();M.moveTo(0,-9);M.lineTo(6,6);M.lineTo(0,3);M.lineTo(-6,6);M.closePath();M.fill();M.stroke();M.restore()}
const gun=new THREE.Group();
const steel=tex(g=>{g.strokeStyle='#333';g.lineWidth=3;g.strokeRect(6,6,116,116);for(let x=60;x<110;x+=12){g.beginPath();g.moveTo(x,20);g.lineTo(x,70);g.stroke()}g.fillStyle='#444';[[14,14],[114,14],[14,114],[114,114]].forEach(([x,y])=>g.fillRect(x-4,y-4,8,8))},1,1);
const camo=tex(g=>{for(let i=0;i<40;i++){g.fillStyle=['#555','#999','#777'][i%3];g.beginPath();g.ellipse(Math.random()*128,Math.random()*128,18,10,i,0,7);g.fill()}},1,2);
function part(w,h,d,c,x,y,z,p,map,rx=0,ry=0){const m=box(w,h,d,c,x,y,z,p);if(map)m.material.map=map;m.rotation.set(rx,ry,0);return m}
part(.09,.11,.42,0x4a5660,0,0,0,gun,steel);
part(.075,.04,.36,0x20262b,0,.075,-.02,gun,steel);
part(.045,.045,.26,0x6b737a,0,.015,-.33,gun,steel);
part(.065,.065,.07,0x20262b,0,.015,-.45,gun);
part(.02,.045,.02,0x111111,0,.115,-.18,gun);
part(.06,.04,.03,0x111111,0,.11,.14,gun);
const mag=part(.065,.22,.09,0xffb000,0,-.15,-.06,gun,steel,.2);
part(.07,.17,.08,0x2b2b2b,0,-.12,.15,gun,camo,-.3);
part(.08,.09,.2,0x5a4030,0,-.01,.3,gun,wudGrain());
function wudGrain(){return tex(g=>{g.strokeStyle='#765';g.lineWidth=3;for(let y=8;y<128;y+=14){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(40,y-8,80,y+8,128,y);g.stroke()}},1,1)}
for(const [x,y,z,ry] of [[.03,-.14,.17,.25],[-.065,-.06,-.19,-.55]]){
const hand=new THREE.Group();hand.position.set(x,y,z);hand.rotation.y=ry;gun.add(hand);
part(.11,.08,.1,0x33383d,0,0,0,hand,camo);
for(let k=0;k<4;k++)part(.024,.03,.07,0xd9a57e,-.04+k*.027,.045,-.035,hand);
part(.035,.035,.09,0xd9a57e,x>0?-.065:.065,.02,-.02,hand);
part(.12,.11,.07,0x222222,0,-.015,.08,hand);
part(.14,.13,.4,0x6f7d4a,0,-.06,.3,hand,camo,.2)}
const flash=box(.12,.12,.05,0xffe27a,0,.02,-.5,gun);flash.visible=false;
gun.position.set(.24,-.22,-.55);C.add(gun);S.add(C);

let fx=[],dead=[],kick=0,pvx=0,pvz=0;
const bolt=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,1.1),new THREE.MeshBasicMaterial({color:0xff3b1f}));
const shell=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,.045),new THREE.MeshBasicMaterial({color:0xffc84a}));
function spawn(proto,pos,v,life,grav,hurts){const m=proto.clone();m.position.copy(pos);if(hurts)m.lookAt(pos.clone().add(v));S.add(m);fx.push({m,v,life,grav,hurts})}
let opt={map:'',bots:5,diff:1,cargo:1,gun:'rifle',wins:5,time:180},MAG=24,RATE=.16,DMG=1,matchOver=false,gx=27,gz=28;
try{Object.assign(opt,JSON.parse(localStorage.getItem('dvor7-match')))}catch(e){}
let bots=[],hp,ammo,wave,kills,on=false,reload=0,cool=0,yaw,pitch,firing=false;
const keys={},mv={x:0,y:0};
const hit=(x,z,r)=>custom?Math.abs(x)>47||Math.abs(z)>47||walls.some(w=>x>w[0]-r&&x<w[1]+r&&z>w[2]-r&&z<w[3]+r):[[x-r,z-r],[x+r,z-r],[x-r,z+r],[x+r,z+r]].some(([a,b])=>!free(cell(a),cell(b)));
function move(o,dx,dz,r){if(!hit(o.x+dx,o.z,r))o.x+=dx;if(!hit(o.x,o.z+dz,r))o.z+=dz}
function robot(x,z){
const g=new THREE.Group();
const col=[0x8d9aa6,0xb0683f,0x5f7f5a][Math.random()*3|0];
part(.7,.65,.45,col,0,1.12,0,g,steel);part(.5,.22,.35,0x2c343b,0,.68,0,g,steel);
part(.3,.22,.04,0x1a1f24,0,1.18,.24,g);part(.1,.1,.03,0x33e0ff,0,1.18,.27,g);
part(.14,.08,.14,0x222222,0,1.48,0,g);part(.46,.36,.42,col,0,1.69,0,g,steel);
part(.36,.11,.04,0x111111,0,1.72,.22,g);
for(const s of [-1,1]){
part(.07,.06,.03,0xff2a1f,s*.09,1.72,.25,g);
part(.08,.2,.2,0x2c343b,s*.27,1.69,0,g,steel);
part(.24,.22,.32,col,s*.48,1.34,0,g,steel);
part(.14,.34,.16,0x39434b,s*.5,1.08,0,g,steel);
part(.17,.17,.45,col,s*.5,.9,.18,g,steel);
part(.06,.06,.2,0x111111,s*.5,.9,.48,g);
part(.2,.3,.24,col,s*.2,.45,0,g,steel);
part(.14,.12,.14,0x222222,s*.2,.27,.02,g);
part(.18,.22,.2,0x39434b,s*.2,.15,0,g,steel);
part(.26,.1,.38,0x222222,s*.2,.05,.06,g,steel)}
part(.025,.25,.025,0x222222,.16,1.99,-.1,g);part(.07,.07,.07,0xffb000,.16,2.13,-.1,g);
g.position.set(at(x),0,at(z));S.add(g);g.rotation.order='YXZ';
g.children.forEach(m=>m.userData={y:m.position.y,z:m.position.z,x:m.position.x});
bots.push({g,ph:0,hp:8,t:1.5,side:Math.random()<.5?1:-1})}
let carrier=null,me=0,them=0,fdist,cdist;
const cargo=box(.55,.5,.35,0xffc400,0,-5,0);box(.57,.1,.37,0x222222,0,0,0,cargo);
const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const step8=(x,z,i,j)=>free(x+i,z+j)&&!(edges&&edges.has(x+','+z+','+i+','+j))&&(!i||!j||(free(x+i,z)&&free(x,z+j)));
function field(cx,cz){const f=G.map(r=>r.map(()=>999)),q=[[cx,cz]];if(!G[cz]||!G[cz][cx])return f;f[cz][cx]=0;
for(let h=0;h<q.length;h++){const [x,z]=q[h];for(const [i,j] of D8){if(!step8(x,z,i,j))continue;const a=x+i,b=z+j;
const wallSide=!free(a+1,b)||!free(a-1,b)||!free(a,b+1)||!free(a,b-1),v=f[z][x]+(i&&j?1.41:1)+(wallSide?.35:0);
if(v<f[b][a]-.01){f[b][a]=v;q.push([a,b])}}}return f}
function walkable(x0,z0,x1,z1,r){const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.5);for(let k=1;k<=n;k++)if(hit(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n,r))return false;return true}
function go(p,f,s,goal){const cx=cell(p.x),cz=cell(p.z),R=.55;
const next=(x,z)=>{let bx=x,bz=z,best=f[z][x];for(const [i,j] of D8)if(step8(x,z,i,j)){const v=f[z+j][x+i];if(v<best){best=v;bx=x+i;bz=z+j}}return [bx,bz]};
let x=cx,z=cz,tx=null,tz=null;
for(let n=0;n<8;n++){const [a,b]=next(x,z);if(a===x&&b===z)break;x=a;z=b;if(!walkable(p.x,p.z,at(x),at(z),R))break;tx=at(x);tz=at(z)}
if(tx===null){const [a,b]=next(cx,cz);
if(a===cx&&b===cz){tx=goal?goal.x:at(cx);tz=goal?goal.z:at(cz)}
else if(walkable(p.x,p.z,at(a),at(b),.4)){tx=at(a);tz=at(b)}else{tx=at(cx);tz=at(cz)}}
const dx=tx-p.x,dz=tz-p.z,l=Math.hypot(dx,dz);if(l<.05)return Math.atan2(dx,dz);
const v=Math.min(s,l);move(p,dx/l*v,dz/l*v,.4);return Math.atan2(dx,dz)}
let boss=null,fetcher=null,contact=false,orderT=0,talkT=0;
const radio=document.createElement('div');

radio.id='radio';radio.style.display='none';document.body.append(radio);
let ac=null,noiseBuf;
function initAudio(){try{
if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
ac.resume()}catch(e){}}
function env(src,dur,vol,delay){const g=ac.createGain(),t=ac.currentTime+delay;g.gain.setValueAtTime(vol*cfg.vol*cfg.sfx+.001,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(g).connect(ac.destination);src.start(t);src.stop(t+dur)}
function noise(freq,dur,vol,delay=0){if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=freq;s.connect(f);env({connect:n=>f.connect(n),start:t=>s.start(t),stop:t=>s.stop(t)},dur,vol,delay)}
function tone(a,b,dur,vol,type='square',delay=0){if(!ac)return;const o=ac.createOscillator(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);env(o,dur,vol,delay)}
function voice(who,text){
tone(1200,1200,.05,.08);tone(900,900,.05,.08,'square',.07);
if(!window.speechSynthesis)return;
const boss_=who==='Командир',u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';u.volume=cfg.vol;
u.pitch=boss_?.4:who==='Носильщик'?1.6:who==='Боец 1'?1.3:who==='Боец 2'?.9:1.1;u.rate=boss_?1:1.2;
if(boss_)speechSynthesis.cancel();else if(speechSynthesis.pending)return;
speechSynthesis.speak(u)}
function say(who,text,wait=0){const r=wave;setTimeout(()=>{if(r!==wave||!on)return;
const d=document.createElement('div');d.textContent=who+': '+text;d.style.cssText='background:#0008;border-radius:6px;padding:3px 8px;margin-bottom:3px';
radio.append(d);voice(who,text);while(radio.children.length>3)radio.firstChild.remove();setTimeout(()=>d.remove(),5000)},wait)}
const where=(x,z)=>z<11&&x<12?'у точки A':z<11&&x>20?'у точки B':z>25?'на юге':x<10?'на западе':x>20?'на востоке':'в центре';
const ways=[[25,6,'через точку B'],[16,16,'через центр'],[3,27,'западным путём']];
let intel={x:0,z:0,t:99,f:null},lostT=0;
function know(x,z){const cx=cell(x),cz=cell(z);if(!free(cx,cz))return;if(!intel.f||cx!==intel.x||cz!==intel.z){intel.x=cx;intel.z=cz;intel.f=field(cx,cz)}intel.t=0}
function near(x,z){x=Math.max(1,Math.min(30,Math.round(x)));z=Math.max(1,Math.min(30,Math.round(z)));
for(let r=0;r<8;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(free(x+i,z+j))return [x+i,z+j];return [16,16]}
function cover(b){const p=b.g.position,f=field(cell(p.x),cell(p.z)),list=[];
f.forEach((r,z)=>r.forEach((v,x)=>{if(v<7)list.push([v,x,z])}));list.sort((a,c)=>a[0]-c[0]);
for(const [,x,z] of list){const a=new THREE.Vector3(at(x),1.3,at(z)),d=C.position.clone().sub(a),len=d.length();
ray.set(a,d.normalize());ray.far=len;if(ray.intersectObjects(solid).length){b.cover=field(x,z);b.coverT=3.5;return true}}return false}
function promote(){boss=bots.find(b=>b!==carrier)||bots[0];if(!boss)return;boss.react=.45;boss.hp+=3;
const m=box(.56,.12,.3,0xffd000,0,1.97,0,boss.g);m.userData={x:0,y:1.97,z:0};
boss.eye=boss.eye||boss.g.children[boss.g.children.length-2];say(boss.name,'Принимаю командование!')}
function think(dt){
intel.t+=dt;orderT-=dt;talkT-=dt;
if(boss&&!bots.includes(boss)){boss=null;lostT=4;bots.forEach(b=>b.order=b.way=null);if(bots[0])say(bots[0].name,'Командир уничтожен!')}
if(!boss){lostT-=dt;if(lostT<=0)promote()}
if(carrier)fetcher=null;if(fetcher&&(!bots.includes(fetcher)||fetcher.panic))fetcher=null;
const spot=bots.find(b=>b.mem>0);if(spot)know(C.position.x,C.position.z);
if(spot&&!contact){say(spot.name,'Вижу цель '+where(intel.x,intel.z)+'!');orderT=Math.min(orderT,.6)}
if(!spot&&contact){say((bots[0]||{}).name,'Потерял его! Последний раз '+where(intel.x,intel.z)+'.');orderT=Math.min(orderT,1)}
contact=!!spot;
if(!boss||boss.panic)return;
if(opt.cargo&&!carrier&&!fetcher){const q=cargo.position,f=field(cell(q.x),cell(q.z)),far=b=>f[cell(b.g.position.z)][cell(b.g.position.x)];
fetcher=bots.slice().sort((a,b)=>far(a)-far(b))[0];fetcher.order=null;
say(boss.name,fetcher.name+', забери груз! Остальные, прикройте!',400)}
if(orderT>0)return;
if(fetcher)fetcher.order=null;
const team=bots.filter(b=>b!==carrier&&b!==fetcher&&!b.panic),px=intel.x,pz=intel.z;
if(contact){orderT=6;
const from=(carrier||boss).g.position;let dx=px-cell(from.x),dz=pz-cell(from.z);const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
const spots=[[px,pz],near(px-dz*6,pz+dx*6),near(px+dz*6,pz-dx*6)],roles=['Прикрываю огнём!','Обхожу слева!','Обхожу справа!'];
team.forEach((b,i)=>{const k=i%3;b.order=k?field(spots[k][0],spots[k][1]):intel.f;b.coverT=0;say(b.name,roles[k],700+i*900)});
say(boss.name,'Берём в клещи!',100);
if(carrier){const w=ways.slice().sort((a,b)=>Math.hypot(b[0]-px,b[1]-pz)-Math.hypot(a[0]-px,a[1]-pz))[0];carrier.way=field(w[0],w[1]);say(boss.name,'Носильщик, уходи '+w[2]+'!',3500)}}
else if(intel.t<9){orderT=4;const off=[[0,0],[4,0],[-4,0],[0,4],[0,-4]];
team.forEach((b,i)=>{const s=near(px+off[i%5][0],pz+off[i%5][1]);b.order=field(s[0],s[1])});say(boss.name,'Прочесать район, расходимся!')}
else{orderT=3;bots.forEach(b=>b.order=null);if(talkT<=0){talkT=15;say(boss.name,'Чисто. Держим строй, ведём груз.')}}}
function next(){wave=(wave||0)+1;gx=27;gz=28;if(custom){const f=field(...spots[0]);let best=-1;f.forEach((r,z)=>r.forEach((v,x)=>{if(v<999&&v>best){best=v;gx=x;gz=z}}));
if(opt.cargo){const q=new THREE.Mesh(new THREE.RingGeometry(2,2.5,32),new THREE.MeshBasicMaterial({color:0xffc400}));q.rotation.x=-Math.PI/2;q.position.set(at(gx),.05,at(gz));mine.add(q)}}
fdist=opt.cargo?field(gx,gz):custom?field(cell(home[0]),cell(home[1])):field(16,28);
(custom?spots:[[4,6],[6,4],[7,6],[4,8],[7,3],[3,5],[5,8],[8,3],[9,8],[3,7]].slice(0,opt.bots)).forEach(([x,z])=>robot(x,z));carrier=opt.cargo?bots[0]:null;if(!opt.cargo){cargo.position.set(999,-50,999);cdist=fdist}
bots.forEach((b,i)=>b.name=['Носильщик','Командир'][i]||'Боец '+(i-1));
boss=bots[1];fetcher=null;contact=false;orderT=0;talkT=1;marks.clear();intel={x:0,z:0,t:99,f:null};radio.textContent='';
boss.hp=14;boss.react=.45*[1.7,1,.6][opt.diff];boss.g.scale.setScalar(1.15);boss.eye=boss.g.children[boss.g.children.length-1];
const crest=box(.56,.12,.3,0xffd000,0,1.97,0,boss.g);crest.userData={x:0,y:1.97,z:0};
bots.forEach(b=>b.g.traverse(m=>m.castShadow=m.receiveShadow=true))}
function end(win,text){on=false;firing=false;if(window.speechSynthesis)speechSynthesis.cancel();win?me++:them++;if(me>=opt.wins||them>=opt.wins){matchOver=true;text=(me>them?'МАТЧ ВЫИГРАН! ':'Матч проигран. ')+text}
input.setEnabled(false);
const acc=shots?Math.round(hitsMade/shots*100):0;
ui.result(win,text,`Время ${Math.round(time)} с, роботов уничтожено ${kills}, точность ${acc}%. Счёт ${me}:${them}`)}
function hud(){
ui.put('round',`Раунд ${wave}: ${me}:${them} · ${Math.max(0,opt.time-time)/60|0}:${String(Math.max(0,opt.time-time)%60|0).padStart(2,'0')}`);ui.put('alive',bots.length);{const e=document.querySelector('[data-h=alive]');if(e&&e.nextSibling)e.nextSibling.textContent='/'+(custom||opt.bots?opt.bots:5)}ui.put('cargo',!opt.cargo?'Без груза':carrier?'Груз несут':'Груз упал');
ui.put('hp',Math.ceil(hp));ui.put('hpbar',Math.max(0,hp)/100);ui.put('ammo',ammo);ui.put('mag',reload>0?Math.round((1-reload/1.4)*MAG)/MAG:ammo/MAG);{const e=document.querySelector('.ammo span');if(e)e.textContent='/ '+MAG}
ui.put('astate',reload>0?'ПЕРЕЗАРЯДКА':ammo<=MAG/4?'МАЛО ПАТРОНОВ':'');
ui.put('spread',Math.round(5+kick*8+moving*6))}
function start(){
bots.forEach(b=>b.bar&&S.remove(b.bar));bots.concat(dead,fx.map(e=>({g:e.m}))).forEach(b=>S.remove(b.g));bots=[];dead=[];fx=[];kick=0;
hp=100;[MAG,RATE,DMG]=GUNS[opt.gun]||GUNS.rifle;ammo=MAG;kills=0;reload=0;yaw=0;pitch=0;
useMap();C.position.set(custom?home[0]:at(16),1.6,custom?home[1]:at(29));nav();next();time=shots=hitsMade=0;gun.visible=true}
const ray=new THREE.Raycaster();
function sees(b){
const a=b.g.position.clone();a.y=1.6;
const d=C.position.clone().sub(a),len=d.length();
ray.set(a,d.normalize());ray.far=len;
return !ray.intersectObjects(solid).length}
function reloadGun(){if(reload<=0&&ammo<MAG){reload=1.4;noise(2500,.05,.4,.25);noise(1200,.07,.5,.85);noise(4000,.05,.4,1.15)}}
function shoot(){
if(cool>0||reload>0)return;
if(!ammo)return reloadGun();
ammo--;shots++;cool=RATE;noise(3500,.14,.5);tone(180,50,.12,.35,'sawtooth');
bots.forEach(b=>{if(b.g.position.distanceTo(C.position)<18){b.hear=Math.max(b.hear||0,1.5);b.hx=C.position.x;b.hz=C.position.z;know(b.hx,b.hz);b.fear=Math.max(b.fear||0,6)}});flash.visible=true;flash.rotation.z=Math.random()*3;kick=1;
C.updateMatrixWorld();
spawn(shell,gun.localToWorld(new THREE.Vector3(.07,.04,0)),new THREE.Vector3(1.6,1.8,0).applyQuaternion(C.quaternion),.7,9);
C.updateMatrixWorld();
ray.setFromCamera({x:0,y:0},C);ray.far=60;
const h=ray.intersectObjects(solid.concat(bots.map(b=>b.g)),true)[0];
if(!h)return;
const i=bots.findIndex(b=>b.g===h.object.parent);
if(i<0)return;
const b=bots[i];hitsMade++;
b.hp-=(h.point.y>1.45?3:1)*DMG;b.hear=3;b.hx=C.position.x;b.hz=C.position.z;know(b.hx,b.hz);b.aw=Math.max(b.aw||0,.6);b.fear=10;
if(b.hp<=0){dead.push({g:b.g,t:0});noise(600,.5,.6);tone(400,40,.6,.2);if(b.bar)S.remove(b.bar);bots.splice(i,1);kills++;if(carrier===b){carrier=null;const q=b.g.position;cargo.position.set(q.x,.25,q.z);cdist=field(cell(q.x),cell(q.z))}}}

const rc=R.domElement;
let shots=0,hitsMade=0,time=0,moving=0,jumpY=0,jumpV=0;
function turn(dx,dy){yaw-=dx;pitch=Math.max(-1.2,Math.min(1.2,pitch-dy))}
const settings=new SettingsStore();let cfg=settings.data;
function playRound(){if(matchOver){me=them=wave=0;matchOver=false}initAudio();radio.textContent='';start();on=true;ui.show('');input.setEnabled(true);input.lock()}
function pause(){if(!on)return;on=false;input.setEnabled(false);window.speechSynthesis?.cancel();ui.show('pause')}
function resume(){on=true;ui.show('');input.setEnabled(true);input.lock()}
function menu(){custom=null;on=false;input.setEnabled(false);ui.show('main')}
let custom=null,base=null,walls=[],spots=[],home=null,edges=null;const mine=new THREE.Group();S.add(mine);
function useMap(){
if(!base)base={G:G.map(r=>r.slice()),solid:solid.slice(),mesh:S.children.filter(o=>(o.isMesh||o.isPoints)&&o!==cargo&&!(o.geometry.parameters&&o.geometry.parameters.width===96))};
mine.clear();solid.length=0;bgDone=false;edges=null;base.mesh.forEach(o=>o.visible=!custom);cargo.visible=!!opt.cargo;
if(!custom){base.G.forEach((r,z)=>r.forEach((t,x)=>G[z][x]=t));solid.push(...base.solid);return}
walls=[];const loader=new THREE.ObjectLoader();
for(const it of custom.items){if(!it.json)continue;const o=loader.parse(it.json);mine.add(o);o.updateMatrixWorld(true);
o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;solid.push(m)}});
for(const b of it.boxes)if(b[4]<1.6&&b[5]>.5)walls.push(b)}
G.forEach((r,z)=>r.forEach((t,x)=>G[z][x]=(!x||!z||x===31||z===31||hit(at(x),at(z),.4))?'#':'.'));
edges=new Set();G.forEach((r,z)=>r.forEach((t,x)=>{if(t==='.')D8.forEach(([i,j])=>{if(free(x+i,z+j)&&!walkable(at(x),at(z),at(x+i),at(z+j),.4))edges.add(x+','+z+','+i+','+j)})}));
const cells=[];G.forEach((r,z)=>r.forEach((t,x)=>{if(t==='.')cells.push([x,z])}));
const nearest=(px,pz)=>cells.slice().sort((a,b)=>Math.hypot(at(a[0])-px,at(a[1])-pz)-Math.hypot(at(b[0])-px,at(b[1])-pz));
const ps=custom.items.find(i=>i.t==='player'),px=ps?ps.p[0]:0,pz=ps?ps.p[2]:36;
if(hit(px,pz,.45)){const c=nearest(px,pz)[0];home=[at(c[0]),at(c[1])]}else home=[px,pz];
let rs=custom.items.filter(i=>i.t==='robot').map(i=>[i.p[0],i.p[2]]);if(!rs.length)rs=[[-home[0],-home[1]||-30]];
const used=new Set();spots=[...Array(opt.bots)].map((_,k)=>{const [x,z]=rs[k%rs.length],c=nearest(x,z).find(c=>!used.has(c+''))||cells[0];used.add(c+'');return c})}
const GUNS={rifle:[24,.16,1,'Автомат'],pistol:[12,.32,2,'Пистолет'],sniper:[5,1.1,8,'Снайперка']};
function maps(){try{return JSON.parse(localStorage.getItem('dvor7-maps'))||{}}catch(e){return{}}}
const setup=document.createElement('div');
setup.style.cssText='position:fixed;inset:0;z-index:999;background:#141a20f5;color:#fff;overflow:auto;display:none;touch-action:pan-y;font:600 15px system-ui,sans-serif;padding:env(safe-area-inset-top,8px) 16px 16px';
document.body.append(setup);
function openSetup(){
const sel=(k,n,list)=>`<label style="display:grid;gap:3px">${n}<select data-k="${k}" style="height:42px;border-radius:6px;background:#232b33;color:#fff;border:1px solid #fff4;font:inherit">${list.map(([v,t])=>`<option value="${v}" ${String(opt[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
const names=Object.keys(maps()).map(n=>n.replace(/[<>"&]/g,''));
setup.innerHTML=`<h2 style="color:#ffb000;margin:10px 0">Настройка матча</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:620px">
${sel('map','Карта',[['','Двор (обычная)'],...names.map(n=>[n,n])])}${sel('bots','Роботов',[3,4,5,6,8,10].map(v=>[v,v]))}
${sel('diff','Сложность',[[0,'Лёгкая'],[1,'Нормальная'],[2,'Сложная']])}${sel('cargo','Коробка с грузом',[[1,'Носят'],[0,'Без груза']])}
${sel('gun','Оружие',Object.entries(GUNS).map(([v,g])=>[v,g[3]]))}${sel('wins','Матч до побед',[1,3,5,10].map(v=>[v,v]))}
${sel('time','Время раунда',[[90,'1:30'],[180,'3:00'],[300,'5:00']])}</div>
<div style="display:flex;gap:10px;margin-top:14px"><button id="mStart" style="height:48px;padding:0 34px;border:0;border-radius:8px;background:#ffb000;font:inherit">Начать матч</button><button id="mBack" style="height:48px;padding:0 20px;border:0;border-radius:8px;background:#3a444f;color:#fff;font:inherit">Назад</button></div>`;
setup.style.display='block'}
setup.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;opt[k]=k==='map'||k==='gun'?e.target.value:+e.target.value;try{localStorage.setItem('dvor7-match',JSON.stringify(opt))}catch(e){}});
setup.addEventListener('click',e=>{if(e.target.id==='mBack')setup.style.display='none';
if(e.target.id==='mStart'){custom=opt.map&&maps()[opt.map]||null;me=them=wave=0;matchOver=false;setup.style.display='none';playRound()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-s="main"] [data-go="play"]')){e.stopPropagation();e.preventDefault();openSetup()}},true);
window.gameSettings=settings;window.getMatch=()=>opt;window.setMatch=o=>{Object.assign(opt,o);try{localStorage.setItem('dvor7-match',JSON.stringify(opt))}catch(e){}};
window.quickStart=()=>{custom=opt.map&&maps()[opt.map]||null;me=them=wave=0;matchOver=false;playRound()};
window.playMap=d=>{custom=d;me=them=wave=0;matchOver=false;playRound()};
const ui=new MenuController(settings,{play:playRound,resume,main:menu,click:()=>{initAudio();tone(700,500,.05,.15)}});
const input=new InputManager(rc,ui.root,settings);input.onLost=pause;
settings.subscribe((d,key)=>{
if(!key||key==='shadows'){sun.castShadow=d.shadows!=='off';const n=d.shadows==='high'?1024:512;sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null}
if(!key||key==='textures')S.traverse(o=>{const t=o.material?.map;if(t){t.anisotropy=d.textures==='high'?4:1;t.needsUpdate=true}});
if(!key||key==='scale'){R.setPixelRatio(Math.min(devicePixelRatio,2)*d.scale);size()}});
ui.show('main');
let last=0;
function loop(t){
requestAnimationFrame(loop);
if(cfg.fps>0&&t-last<1000/cfg.fps-2)return;
const dt=Math.min(.05,(t-last)/1000);last=t;
if(ui.screen==='main'){gun.visible=false;C.position.set(Math.cos(t/9000)*34,24,Math.sin(t/9000)*34);C.lookAt(0,0,0)}
if(on){time+=dt;
cool-=dt;
if(cool<.1)flash.visible=false;
if(reload>0){reload-=dt;if(reload<=0)ammo=MAG}
kick=Math.max(0,kick-dt*8);
const rp=reload>0?1-reload/1.4:0,tilt=Math.sin(Math.PI*rp);
const off=rp<.15?0:rp<.45?(rp-.15)/.3:rp<.75?1-(rp-.45)/.3:0;
gun.position.set(.24-tilt*.08,-.22-tilt*.05+kick*.015,-.55+kick*.09);
gun.rotation.set(kick*.14+tilt*.25,0,tilt*.7);
mag.position.y=-.15-off*.4;
const lh=gun.children.filter(c=>c.isGroup)[1];lh.position.set(-.065,-.06-off*.4,-.19+off*.12);
const inp=input.poll();
if(inp.pausePressed){pause();return}
turn(inp.lookDeltaX,inp.lookDeltaY);
if(inp.reload)reloadGun();
if(inp.jump&&jumpY===0&&!inp.crouch)jumpV=4.2;
jumpV-=12*dt;jumpY=Math.max(0,jumpY+jumpV*dt);if(jumpY===0)jumpV=0;
const f=inp.moveY,sd=inp.moveX;moving=Math.hypot(f,sd);
C.position.y+=((inp.crouch?1.1:1.6)+jumpY-C.position.y)*Math.min(1,dt*14);
const v=(inp.crouch?3.5:inp.run?8.5:6)*dt,sn=Math.sin(yaw),cs=Math.cos(yaw);
const ox=C.position.x,oz=C.position.z;
move(C.position,(-sn*f+cs*sd)*v,(-cs*f-sn*sd)*v,.4);
if(dt>0){pvx=(C.position.x-ox)/dt;pvz=(C.position.z-oz)/dt}
C.rotation.set(pitch,yaw,0);
if(inp.fire)shoot();
navT-=dt;if(navT<=0){navT=.3;nav()}
think(dt);
for(const b of bots){
const p=b.g.position,dx=C.position.x-p.x,dz=C.position.z-p.z,d=Math.hypot(dx,dz)||1;
const toMe=Math.atan2(dx,dz),off=a=>Math.atan2(Math.sin(a-b.g.rotation.y),Math.cos(a-b.g.rotation.y));
const see=d<30&&(d<2.5||Math.abs(off(toMe))<1.05)&&sees(b);
b.react=b.react||(.6+Math.random()*.7)*[1.7,1,.6][opt.diff];
b.hear=Math.max(0,(b.hear||0)-dt);
b.aw=see?Math.min(1,(b.aw||0)+dt/b.react*(d<8?1.5:1)):Math.max(0,(b.aw||0)-dt*.35);
if(see&&b.aw>=1){if(!(b.mem>0))b.t=.3+Math.random()*.4;b.mem=4}else b.mem=Math.max(0,(b.mem||0)-dt);
b.fear=b.fear||0;if(see)b.fear=Math.max(b.fear,3);
if(b.panic){b.pt-=dt;if(b.pt<=0){b.panic=null;b.fear=5}}
else if(b.fear>=10){const k=Math.random()*3|0;b.panic=['rush','fight','flee'][k];b.pt=6;b.order=b.way=null;
say(b.name,['Груз любой ценой!','Сначала убью его!','Мне страшно, отхожу!'][k])}
else if(!see&&!(b.hear>0))b.fear=Math.max(0,b.fear-dt*.6);
const attack=see&&(b.panic?b.panic==='fight':b.mem>0);
const eye=b.g.children[b.g.children.length-1];eye.scale.setScalar(2.2);eye.material.color.set(b.mem>0?0xff2010:b.aw>0||b.hear>0?0xffd000:0x30e060);
const sp=(3+wave*.15)*dt;
let face=b.g.rotation.y,moving=false;
if(see)face=toMe;else if(b.hear>0)face=Math.atan2(b.hx-p.x,b.hz-p.z);
b.coverT=Math.max(0,(b.coverT||0)-dt);b.hideCd=Math.max(0,(b.hideCd||0)-dt);
if(!b.panic&&carrier!==b&&b.hp<=(b===boss?7:4)&&b.hear>0&&!b.hideCd){b.hideCd=9;if(cover(b))say(b.name,'Ранен, ухожу в укрытие!')}
if(b.panic==='flee'){face=go(p,dist.map(r=>r.map(v=>v>900?999:-v)),sp*1.35)}
else if(b.panic==='rush'){face=go(p,carrier?fdist:cdist,sp*1.3,carrier?null:cargo.position);if(!carrier&&Math.hypot(p.x-cargo.position.x,p.z-cargo.position.z)<2)carrier=b}
else if(b.panic==='fight'){if(!see||d>8)face=go(p,dist,sp*1.2);else{face=toMe;move(p,-dz/d*sp*b.side,dx/d*sp*b.side,.45)}}
else if(b.coverT>0&&carrier!==b){go(p,b.cover,sp*1.25)}
else if(carrier===b){if(b.way&&b.way[cell(p.z)][cell(p.x)]<3)b.way=null;
const h=go(p,b.way||fdist,2.4*dt);face=attack?toMe:h}
else if(opt.cargo&&!carrier&&(fetcher?b===fetcher:!(b.mem>0))){face=go(p,cdist,sp,cargo.position);if(Math.hypot(p.x-cargo.position.x,p.z-cargo.position.z)<2)carrier=b}
else if(b.order&&!see){const h=go(p,b.order,sp);face=h;b.wx=undefined;if(b.order[cell(p.z)][cell(p.x)]<2)b.order=null}
else if(!(b.mem>0)&&!(b.hear>0)){
if(b.wx===undefined||Math.hypot(at(b.wx)-p.x,at(b.wz)-p.z)<.3){
const cx=cell(p.x),cz=cell(p.z),opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>[cx+i,cz+j]).filter(([x,z])=>free(x,z));
opts.sort((a,c)=>fdist[a[1]][a[0]]-fdist[c[1]][c[0]]);
[b.wx,b.wz]=Math.random()<.9?opts[0]:opts[Math.random()*opts.length|0]}
const gx=at(b.wx)-p.x,gz=at(b.wz)-p.z,gl=Math.hypot(gx,gz)||1;
move(p,gx/gl*sp*.7,gz/gl*sp*.7,.45);face=Math.atan2(gx,gz)}
else if(b.mem>0&&(!see||d>12)){moving=true;b.wx=undefined;const h=go(p,intel.f||dist,sp);if(!see)face=h}
else if(attack){if(Math.random()<dt*.6)b.side*=-1;move(p,-dz/d*sp*.6*b.side,dx/d*sp*.6*b.side,.45)}
b.g.rotation.y+=Math.max(-dt*4,Math.min(dt*4,off(face)));
if(b.panic)b.g.rotation.y+=(Math.random()-.5)*dt*5;
const step=Math.hypot(p.x-(b.px??p.x),p.z-(b.pz??p.z));b.px=p.x;b.pz=p.z;b.ph+=step*3.5;
const sw=step>.001?Math.sin(b.ph):0;
b.g.rotation.z=sw*.07;
b.g.children.forEach(m=>{const u=m.userData,s=Math.sign(u.x),leg=u.y<.6,arm=Math.abs(u.x)>.4&&u.y<1.4;
if(leg||arm){const h=leg?.7:1.38,a=sw*s*(leg?.7:-.45),r=h-u.y;
m.position.y=h-r*Math.cos(a)+u.z*Math.sin(a)+(leg?Math.max(0,sw*s)*.22:0);
m.position.z=u.z*Math.cos(a)+r*Math.sin(a);m.rotation.x=-a}
else m.position.y=u.y+Math.abs(sw)*.09});
b.t-=dt;
if(attack&&b.t<=0){b.burst=(b.burst||0)+1;
if(b.burst<3)b.t=.2;else{b.burst=0;b.t=1.3+Math.random();if(!b.panic&&carrier!==b&&Math.random()<.3&&cover(b))say(b.name,'Меняю позицию!')}const from=new THREE.Vector3(p.x,1.2,p.z),lead=d/45*(.4+Math.random()*.8);
tone(1400,200,.18,Math.min(.25,2/d),'sawtooth');spawn(bolt,from,new THREE.Vector3(C.position.x+pvx*lead+(Math.random()-.5)*d*(b.panic?.25:.08)*[2,1,.6][opt.diff],1.35,C.position.z+pvz*lead+(Math.random()-.5)*d*(b.panic?.25:.08)*[2,1,.6][opt.diff]).sub(from).setLength(45),1.5,0,true)}}
for(let i=0;i<bots.length;i++)for(let j=i+1;j<bots.length;j++){
const a=bots[i].g.position,c=bots[j].g.position,x=c.x-a.x,z=c.z-a.z,q=Math.hypot(x,z);
if(q<1.3){const k=q?(1.3-q)/2/q:0,ux=q?x*k:.1,uz=q?z*k:0;move(a,-ux,-uz,.45);move(c,ux,uz,.45)}}
for(const e of fx){
e.life-=dt;e.v.y-=e.grav*dt;const q=e.m.position,n=e.hurts?Math.ceil(e.v.length()*dt/.3)||1:1;
for(let k=0;k<n&&e.life>0;k++){q.addScaledVector(e.v,dt/n);
if(e.hurts){if(Math.hypot(q.x-C.position.x,q.z-C.position.z)<.55){hp-=[3,5,8][opt.diff];tone(120,60,.2,.5,'triangle');$('hurt').style.opacity=.4;e.life=0}else if(hit(q.x,q.z,0))e.life=0}}
if(e.life<=0)S.remove(e.m)}
fx=fx.filter(e=>e.life>0);
for(const d of dead){d.t+=dt;
d.g.rotation.x=-Math.PI/2*Math.min(1,d.t*d.t*4);
d.g.position.y=d.t<.5?.25*Math.min(1,d.t*2):.25-(d.t-.5>1?(d.t-1.5)*.8:0);
if(d.t>2.5)S.remove(d.g)}
dead=dead.filter(d=>d.t<=2.5);
$('hurt').style.opacity=Math.max(0,$('hurt').style.opacity-dt);
if(carrier){const q=carrier.g.position,r=carrier.g.rotation.y;cargo.position.set(q.x-Math.sin(r)*.42,1.15,q.z-Math.cos(r)*.42)}
if(hp<=0){hp=0;end(false,'Тебя подбили.')}
else if(time>opt.time)end(!!opt.cargo,'Время вышло.')
else if(!bots.length)end(true,'Команда роботов уничтожена, груз остановлен.')
else if(carrier&&Math.hypot(carrier.g.position.x-at(gx),carrier.g.position.z-at(gz))<2.5)end(false,'Груз доставлен на завод.')
hud();radar()}
R.render(S,C)}
C.position.set(at(16),1.6,at(29));
requestAnimationFrame(loop);
