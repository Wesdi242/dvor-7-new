// Командный режим: раунды, деньги, закупка, союзники и противники
import { markTeam } from './models.js';

const BLUE=0x3f8fe0,RED=0xd4503c,PRICE={pistol:0,rifle:2700,sniper:4750,armor:650};
const NAMES=['Сокол','Бобр','Ворон','Лис'],FOES=['R-1','R-2','R-3','R-4','R-5'];

export function createTeams(c){
let mates=[],foes=[],phase='off',timer=0,money=800,gun='pistol',armor=false,alive=true,banner='',round=0,kills=0;
const css=document.createElement('style');
css.textContent=`body.team .top{justify-content:flex-start;padding-left:12px}body.team .top span{display:none}body.team #radio{top:calc(64px + env(safe-area-inset-top,0px))}
#tmBar{position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:none;gap:8px;align-items:flex-start;pointer-events:none;z-index:40;font:700 11px system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000}
#tmBar .side{display:flex;gap:3px}#tmBar .av{width:34px;text-align:center}#tmBar img{width:34px;height:34px;display:block;border-radius:6px;border:2px solid}
#tmBar .dead{opacity:.35;filter:grayscale(1)}#tmBar .mid{min-width:96px;text-align:center;background:#141a20d0;border-radius:6px;padding:3px 6px}#tmBar .mid b{font-size:19px}
#tmMsg{position:fixed;left:50%;top:24%;transform:translateX(-50%);display:none;pointer-events:none;z-index:41;background:#141a20e0;color:#ffab1a;border-radius:8px;padding:10px 24px;font:800 20px system-ui,sans-serif;text-align:center;white-space:pre-line}
#tmBuy{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:none;z-index:60;width:min(620px,96vw);background:#141a20f2;color:#fff;border-radius:12px;padding:10px;font:600 14px system-ui,sans-serif;touch-action:manipulation}
#tmBuy header{display:flex;justify-content:space-between;margin-bottom:8px}#tmBuy header b{color:#7ed957;font-size:20px}
#tmBuy div{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#tmBuy button{min-height:62px;border:2px solid #ffffff20;border-radius:8px;background:#232b33;color:#fff;font:inherit}
#tmBuy button small{display:block;color:#aab4bd}#tmBuy button.have{border-color:#ffab1a}#tmBuy button:disabled{opacity:.4}#tmBuy button.go{background:#ffab1a;color:#15181b;font-weight:800}`;
document.head.append(css);
const el=id=>{const d=document.createElement('div');d.id=id;document.body.append(d);return d};
const bar=el('tmBar'),msg=el('tmMsg'),buy=el('tmBuy');

function avatar(color,me){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d');
g.fillStyle='#1d242b';g.fillRect(0,0,64,64);g.fillStyle=color;
if(me){g.beginPath();g.arc(32,30,20,Math.PI,0);g.fill();g.fillRect(10,30,44,7);g.fillStyle='#e0b08a';g.fillRect(19,37,26,15);g.fillStyle='#15181b';g.fillRect(24,41,5,4);g.fillRect(36,41,5,4)}
else{g.fillRect(14,16,36,32);g.fillRect(30,6,4,10);g.fillStyle='#15181b';g.fillRect(18,25,28,10);g.fillStyle='#ff3b1f';g.fillRect(22,29,20,3);g.fillStyle=color;g.fillRect(8,52,48,12)}
return k.toDataURL()}
const AV={me:avatar('#ffab1a',true),mate:avatar('#3f8fe0'),foe:avatar('#d4503c')};

let barKey='';
function drawBar(){
const score=c.score(),left=Math.max(0,Math.ceil(phase==='buy'?timer:c.limit()-c.time()));
const team=[{name:'Ты',alive,src:AV.me,col:'#ffab1a'},...mates.map(b=>({name:b.name,alive:b.hp>0,src:AV.mate,col:'#3f8fe0'}))];
const enemy=foes.map(b=>({name:b.name,alive:b.hp>0,src:AV.foe,col:'#d4503c'}));
const key=[round,score,left,team.map(u=>+u.alive),enemy.map(u=>+u.alive)].join();if(key===barKey)return;barKey=key;
const side=a=>`<div class="side">${a.map(u=>`<div class="av ${u.alive?'':'dead'}"><img style="border-color:${u.col}" src="${u.src}" alt="">${u.alive?u.name:'✕'}</div>`).join('')}</div>`;
bar.innerHTML=`${side(team)}<div class="mid"><b><span style="color:#6fb0ff">${score[0]}</span> : <span style="color:#ff7a66">${score[1]}</span></b><br>Раунд ${round} · ${left/60|0}:${String(left%60).padStart(2,'0')}</div>${side(enemy)}`}

function drawBuy(){
const item=(k,n,have)=>`<button data-buy="${k}" class="${have?'have':''}" ${!have&&money<PRICE[k]?'disabled':''}>${n}<small>${have?'есть':PRICE[k]?'$'+PRICE[k]:'даром'}</small></button>`;
buy.innerHTML=`<header><span>Закупка · <i id="tmLeft">${Math.ceil(timer)}</i> с</span><b>$${money}</b></header><div>${item('pistol','Пистолет',gun==='pistol')}${item('rifle','Автомат',gun==='rifle')}${item('sniper','Снайперка',gun==='sniper')}${item('armor','Броня',armor)}<button class="go" data-buy="go">В БОЙ</button></div>`}
function purchase(k){if(phase!=='buy')return;
if(k==='go'){fight();return}
if(k==='armor'){if(!armor&&money>=PRICE.armor){armor=true;money-=PRICE.armor}}
else if(k!==gun&&money>=PRICE[k]){money-=PRICE[k];gun=k;c.setGun(k)}
drawBuy()}
buy.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&!b.disabled)purchase(b.dataset.buy)});
addEventListener('keydown',e=>{if(phase!=='buy'||buy.style.display==='none')return;const k={Digit1:'pistol',Digit2:'rifle',Digit3:'sniper',Digit4:'armor',Enter:'go'}[e.code];if(k)purchase(k)});
function fight(){phase='fight';banner='В БОЙ!';timer=1.2}

function unit(cx,cz,color,name,friend){const [x,z]=c.near(cx,cz),b=c.robot(x,z);markTeam(b.g,color);
Object.assign(b,{name,friend,hp:8,lastHp:8,t:1,scan:Math.random()*.3,repath:0,path:null,tg:null,burst:0,side:1,sideT:0,cd:0,coverT:0,pause:0,track:0,ammo:12,reload:0,hear:0,last:null,hitFrom:null,lane:false,style:'rush'});
b.g.traverse(m=>m.castShadow=m.receiveShadow=true);return b}

function clear(){mates.forEach(b=>c.S.remove(b.g));mates=[];foes=[];phase='off';document.body.classList.remove('team');bar.style.display=buy.style.display=msg.style.display='none'}

// начало раунда: все на своих базах, открыта закупка
function begin(round1){
if(round1===1){money=800;gun='pistol';armor=false}else if(!alive){gun='pistol';armor=false}
clear();document.body.classList.add('team');round=round1;alive=true;barKey='';kills=0;
const n=Math.max(3,Math.min(5,c.size())),home=c.home(),enemy=c.enemySpawns(n);
[[-2,0],[2,0],[-3,-1],[3,-1]].slice(0,n-1).forEach(([i,j],k)=>mates.push(unit(home[0]+i,home[1]+j,BLUE,NAMES[k],true)));
for(let k=0;k<n;k++){const b=unit(enemy[k][0],enemy[k][1],RED,FOES[k],false);c.bots().push(b);foes.push(b)}
mates.forEach(b=>b.g.rotation.y=Math.PI);
intel[0]=intel[1]=null;talkAt=0;
// маршруты и характеры перемешиваются каждый раунд
const shift=Math.random()*3|0,styles=['rush','guard','rush','guard','rush'],first=[c.cell(foes[0].g.position.x),c.cell(foes[0].g.position.z)];
for(const [team,from,to] of [[mates,home,first],[foes,first,home]])team.forEach((b,i)=>{b.style=styles[(i+shift)%5];route(b,from,to,(i+shift)%3-1)});
c.setGun(gun);phase='buy';timer=10;drawBuy()}

const eye=new THREE.Vector3(),dir=new THREE.Vector3(),ray=new THREE.Raycaster();
function visible(a,x,z){eye.set(a.x,1.6,a.z);dir.set(x-a.x,-.2,z-a.z);const len=dir.length();ray.set(eye,dir.normalize());ray.far=len;return !ray.intersectObjects(c.solid).length}
function targets(b){if(!b.friend){const list=mates.filter(m=>m.hp>0).map(m=>({u:m,p:m.g.position}));if(alive)list.push({u:'me',p:c.C.position});return list}
return c.bots().map(m=>({u:m,p:m.g.position}))}

// реплики союзников: не чаще одной в 3,5 секунды
let talkAt=0;
function call(b,text){const now=performance.now();if(!b||!b.friend||b.hp<=0||now<talkAt)return;talkAt=now+3500;c.say(b.name,text)}

// что команда знает о противнике: увидел один, бегут проверять все
const intel={1:null,0:null};

// ближайшая клетка, куда враг не дострелит
function cover(b,threat){const p=b.g.position,f=c.field(c.cell(p.x),c.cell(p.z)),list=[];
f.forEach((r,z)=>r.forEach((v,x)=>{if(v>0&&v<7)list.push([v,x,z])}));list.sort((a,d)=>a[0]-d[0]);
for(const [,x,z] of list)if(!visible(threat,c.at(x),c.at(z))){b.coverPath=c.field(x,z);b.coverT=2.8;return true}
return false}

// у каждого свой маршрут: слева, по центру или справа
function route(b,from,to,lane){const mx=(from[0]+to[0])/2,mz=(from[1]+to[1])/2,dx=to[0]-from[0],dz=to[1]-from[1],l=Math.hypot(dx,dz)||1;
const [x,z]=c.near(mx-dz/l*lane*9,mz+dx/l*lane*9);b.path=c.field(x,z);b.lane=true;b.repath=14}

function think(b,dt){
const p=b.g.position,list=targets(b),side=b.friend?1:0,enemyDiff=c.diff();
b.coverT=Math.max(0,b.coverT-dt);b.cd-=dt;
if(intel[side]&&(intel[side].t+=dt/(b.friend?4:5))>8)intel[side]=null;
b.scan-=dt;
if(b.scan<=0){b.scan=.18+Math.random()*.12;let best=null,bs=1e9;
for(const t of list){const dx=t.p.x-p.x,dz=t.p.z-p.z,d=Math.hypot(dx,dz);if(d>40)continue;
const off=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-b.g.rotation.y),Math.cos(Math.atan2(dx,dz)-b.g.rotation.y)));
if(off>1.4&&d>6&&!(b.tg&&b.tg.u===t.u))continue; // за спиной не видит
const score=d*(b.tg&&b.tg.u===t.u?.6:1);if(score<bs&&visible(p,t.p.x,t.p.z)){bs=score;best=t}}
if(best&&(!b.tg||b.tg.u!==best.u)){b.t=(b.friend?.55:[1.2,.8,.5][enemyDiff])*(.8+Math.random()*.4);b.track=0;
if(!b.tg)call(b,'Вижу врага '+c.where(best.p.x,best.p.z)+'!')}
if(!best&&b.tg)b.last={x:b.tg.p.x,z:b.tg.p.z,t:6};
b.tg=best}
if(b.tg&&!list.some(t=>t.u===b.tg.u)){b.tg=null;b.last=null;call(b,'Минус один!')}
if(b.tg)intel[side]={x:b.tg.p.x,z:b.tg.p.z,t:0};

// попали: разворачивается на стрелка и, если плохо, уходит за угол
if(b.hp<b.lastHp){b.lastHp=b.hp;const src=b.hitFrom||(b.hear>0?{x:b.hx,z:b.hz}:null);
if(src){if(!b.tg){b.last={x:src.x,z:src.z,t:6};b.path=null}
if(b.cd<=0&&b.hp<=(b.style==='guard'?6:b.style==='rush'?2:4)&&cover(b,src)){b.cd=7;call(b,'Ранен, ухожу в укрытие!')}}}
if(b.hear>0){b.hear-=dt;if(!b.tg&&!b.last)b.last={x:b.hx,z:b.hz,t:5}}

const sp=(b.style==='rush'?4.8:4.1)*dt;let face=b.g.rotation.y;
if(b.reload>0){b.reload-=dt;if(b.reload<=0)b.ammo=12}

if(b.coverT>0){c.go(p,b.coverPath,sp*1.3);
face=b.tg?Math.atan2(b.tg.p.x-p.x,b.tg.p.z-p.z):b.last?Math.atan2(b.last.x-p.x,b.last.z-p.z):face;b.path=null}
else if(b.tg){const q=b.tg.p,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1;face=Math.atan2(dx,dz);b.track+=dt;
b.sideT-=dt;if(b.sideT<=0){b.sideT=.35+Math.random()*1.1;b.side=Math.random()<.25?0:Math.random()<.5?1:-1} // то стоит, то уходит в сторону
const far=b.style==='rush'?7:b.style==='guard'?22:15;
if(d>far){if(!b.path||(b.repath-=dt)<=0){b.path=c.field(c.cell(q.x),c.cell(q.z));b.repath=1.5;b.lane=false}c.go(p,b.path,sp*.65)}
else c.move(p,-dz/d*sp*.6*b.side,dx/d*sp*.6*b.side,.45)}
else{
if(b.last&&(b.last.t-=dt)<=0)b.last=null;
const goal=b.last||(!b.lane&&intel[side]);
b.repath-=dt;
if(goal){if(!b.path||b.repath<=0||b.lane){const [x,z]=c.near(c.cell(goal.x),c.cell(goal.z));b.path=c.field(x,z);b.lane=false;b.repath=1.8}}
else if((!b.path||b.repath<=0)&&list.length){const t=list[Math.random()*list.length|0],[x,z]=c.near(c.cell(t.p.x)+(Math.random()-.5)*8,c.cell(t.p.z)+(Math.random()-.5)*8);
b.path=c.field(x,z);b.lane=false;b.repath=4+Math.random()*3}
if(b.pause>0){b.pause-=dt;face=b.look+Math.sin(b.pause*3)*1.1} // остановился и осматривается
else if(b.path){face=c.go(p,b.path,sp);
if(b.path[c.cell(p.z)][c.cell(p.x)]<1){b.path=null;b.last=null;b.lane=false;b.pause=b.style==='guard'?1.6:.7;b.look=face}
if(b.style==='guard'&&!goal&&Math.random()<dt*.12){b.pause=1.2;b.look=face}}}

// стрельба очередями, магазин кончается
if(b.tg&&b.reload<=0){const q=b.tg.p,d=Math.hypot(q.x-p.x,q.z-p.z)||1;b.t-=dt;
if(b.t<=0){b.burst++;b.ammo--;const len=d<10?4:d<22?3:1;
if(b.burst<len)b.t=.16;else{b.burst=0;b.t=(d>22?1.1:.6)+Math.random()*.7}
const calm=Math.max(.6,1.5-b.track*.5)*(b.style==='guard'?.85:1),err=d*(b.friend?[.07,.085,.1]:[.17,.115,.075])[enemyDiff]*calm,me=b.tg.u==='me';
c.fire(b,new THREE.Vector3(q.x+(Math.random()-.5)*err+(me?c.vel()[0]*d/45*.5:0),1.3,q.z+(Math.random()-.5)*err+(me?c.vel()[1]*d/45*.5:0)),d);
for(const m of b.friend?c.bots():mates)if(m.hp>0&&!m.tg&&m.g.position.distanceTo(p)<20){m.hear=1.5;m.hx=p.x;m.hz=p.z}
if(b.ammo<=0){b.reload=2;call(b,'Перезаряжаюсь, прикройте!');if(cover(b,q))b.coverT=2}}}
if(!b.tg&&b.ammo<6&&b.reload<=0)b.reload=2;

const turn=Math.atan2(Math.sin(face-b.g.rotation.y),Math.cos(face-b.g.rotation.y)),rate=b.tg?7:4.5;
b.g.rotation.y+=Math.max(-dt*rate,Math.min(dt*rate,turn));
c.pose(b)}

function update(dt){
if(phase==='buy'){timer-=dt;const t=document.getElementById('tmLeft');if(t)t.textContent=Math.max(0,Math.ceil(timer));c.holdTime(dt);if(timer<=0)fight();return}
if(timer>0){timer-=dt;if(timer<=0&&phase==='fight')banner=''}
if(phase!=='fight')return;
mates.forEach(b=>b.hp>0&&think(b,dt));c.bots().forEach(b=>think(b,dt));
const all=mates.filter(b=>b.hp>0).concat(c.bots());
for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i].g.position,q=all[j].g.position,x=q.x-a.x,z=q.z-a.z,l=Math.hypot(x,z);
if(l<1.3){const k=l?(1.3-l)/2/l:0,ux=l?x*k:.1,uz=l?z*k:0;c.move(a,-ux,-uz,.45);c.move(q,ux,uz,.45)}}}

// пуля робота: возвращает true, если в кого-то попала
function bulletHit(e,q){
if(phase!=='fight'||q.y<0||q.y>2.2)return false;
const close=p=>Math.hypot(q.x-p.x,q.z-p.z)<.55;
if(!e.friend){if(alive&&close(c.C.position)){if(c.hurt([9,13,18][c.diff()]*(armor?.55:1))){alive=false;banner='Ты выбыл\nСмотришь за своей командой';timer=99}return true}
const m=mates.find(b=>b.hp>0&&close(b.g.position));if(m){m.hitFrom=e.from;if(--m.hp<=0){c.kill(m.g);call(mates.find(o=>o.hp>0),m.name+' выбыл!')}return true}return false}
const list=c.bots(),i=list.findIndex(b=>close(b.g.position));if(i<0)return false;
list[i].hitFrom=e.from;if(--list[i].hp<=0){c.kill(list[i].g);list.splice(i,1)}return true}

// конец раунда, пауза и переход к следующему
function check(dt,myKills){
if(myKills>kills){money=Math.min(16000,money+300*(myKills-kills));kills=myKills}
if(phase==='over'){timer-=dt;if(timer<=0)c.nextRound();return}
if(phase!=='fight')return;
const ours=(alive?1:0)+mates.filter(b=>b.hp>0).length,theirs=c.bots().length;
let win=null;if(!theirs)win=true;else if(!ours)win=false;else if(c.time()>c.limit())win=ours>theirs;
if(win===null)return;
const pay=win?3000:1900;money=Math.min(16000,money+pay);c.addScore(win);
phase='over';timer=3.5;banner=(win?'РАУНД ЗА ТВОЕЙ КОМАНДОЙ':'РАУНД ЗА РОБОТАМИ')+`\n+$${pay}`}

// каждый кадр: что показывать на экране
function sync(on){
const show=on&&phase!=='off';
bar.style.display=show?'flex':'none';buy.style.display=show&&phase==='buy'?'block':'none';
msg.style.display=show&&banner&&phase!=='buy'?'block':'none';if(msg.textContent!==banner)msg.textContent=banner;
if(show)drawBar()}

// после гибели камера летит за живым союзником
function camera(){if(alive||phase==='off')return false;const m=mates.find(b=>b.hp>0);if(!m)return true;
const r=m.g.rotation.y,p=m.g.position;c.C.position.set(p.x,3.4,p.z);c.C.rotation.set(-.35,r+Math.PI,0);return true}

return {begin,clear,update,check,sync,camera,bulletHit,
frozen:()=>phase==='buy'||!alive,dead:()=>!alive,mates:()=>mates.filter(b=>b.hp>0)}}
