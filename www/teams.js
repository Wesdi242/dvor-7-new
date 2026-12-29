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
#tmBuy{position:fixed;inset:0;display:none;align-items:center;justify-content:center;z-index:60;padding:calc(14px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(14px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));background:radial-gradient(ellipse at 74% 18%,#38402f99,transparent 42%),linear-gradient(135deg,#0b1014f2,#20251ff2);backdrop-filter:blur(9px);color:#f4f1e8;font:600 14px system-ui,sans-serif;touch-action:pan-y}
#tmBuy *{box-sizing:border-box}#tmBuy .tm-window{width:min(1220px,100%);height:min(760px,100%);margin:auto;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:14px;padding:clamp(14px,2.2vw,26px);overflow:hidden;border:1px solid #ffffff20;border-radius:18px;background:linear-gradient(145deg,#182027f5,#101519f7 72%);box-shadow:0 24px 80px #0009}
#tmBuy .tm-head{display:flex;align-items:center;gap:18px;min-width:0;padding-bottom:13px;border-bottom:1px solid #ffffff18}
#tmBuy .tm-brand{display:flex;align-items:center;gap:10px;min-width:0;margin-right:auto}#tmBuy .tm-mark{display:grid;place-items:center;width:42px;height:42px;border-radius:11px;background:#ffb629;color:#171a19;font-size:15px;font-weight:950;letter-spacing:-1px;box-shadow:0 0 24px #ffb6292b}
#tmBuy .tm-title{font-size:clamp(17px,2vw,25px);font-weight:900;letter-spacing:.07em;text-transform:uppercase}#tmBuy .tm-kicker{display:block;margin-top:3px;color:#87929a;font-size:10px;font-weight:700;letter-spacing:.18em}
#tmBuy .tm-countdown{display:flex;align-items:center;gap:9px;color:#aab4b8;font-size:11px;letter-spacing:.08em;text-transform:uppercase}#tmBuy .tm-countdown b{color:#fff;font-size:20px;font-variant-numeric:tabular-nums;letter-spacing:0}#tmBuy .tm-countdown i{font-style:normal;color:#8c989d}
#tmBuy .tm-cash{display:grid;gap:2px;padding:8px 13px;border:1px solid #9ec45b36;border-radius:10px;background:#92bb3210}#tmBuy .tm-cash span{color:#99a58b;font-size:9px;letter-spacing:.16em}#tmBuy .tm-cash b{color:#d6f36b;font-size:21px;font-variant-numeric:tabular-nums}
#tmBuy .tm-close{display:grid;place-items:center;width:40px;height:40px;flex:none;border:1px solid #ffffff20;border-radius:10px;background:#ffffff08;color:#d6dbd8;font-size:25px;line-height:1;cursor:pointer}#tmBuy .tm-close:active{background:#ffb629;color:#171a19}
#tmBuy .tm-content{display:grid;grid-template-columns:minmax(190px,245px) minmax(0,1fr);gap:16px;min-height:0}
#tmBuy .tm-roster{display:flex;flex-direction:column;min-height:0;padding:14px;border:1px solid #ffffff15;border-radius:14px;background:linear-gradient(160deg,#ffffff0a,#ffffff03)}#tmBuy .tm-section-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:11px;color:#f0ede5;font-size:11px;font-weight:850;letter-spacing:.12em;text-transform:uppercase}#tmBuy .tm-section-head small{color:#87929a;font-size:9px;letter-spacing:.08em}
#tmBuy .tm-player-list{display:grid;gap:7px;overflow:auto;overscroll-behavior:contain;touch-action:pan-y}#tmBuy .tm-player{display:grid;grid-template-columns:38px minmax(0,1fr) auto;align-items:center;gap:9px;min-height:53px;padding:6px 8px;border:1px solid #ffffff0d;border-radius:9px;background:#ffffff05}#tmBuy .tm-player img{width:36px;height:36px;border:2px solid #f5f1e7;border-radius:7px;object-fit:cover;background:#252b2e}#tmBuy .tm-player-name{overflow:hidden;color:#ffc447;font-size:12px;font-weight:900;text-overflow:ellipsis;white-space:nowrap}#tmBuy .tm-player-role{display:block;margin-top:3px;color:#828d92;font-size:8px;font-weight:700;letter-spacing:.12em}#tmBuy .tm-player-status{width:7px;height:7px;border-radius:50%;background:#a8df58;box-shadow:0 0 10px #a8df5870}#tmBuy .tm-player.out{opacity:.45;filter:grayscale(1)}#tmBuy .tm-player.out .tm-player-status{background:#7c8487;box-shadow:none}
#tmBuy .tm-team-note{margin-top:auto;padding-top:12px;color:#859096;font-size:10px;line-height:1.45}#tmBuy .tm-team-note b{color:#c8d0ca;font-weight:750}
#tmBuy .tm-shop{display:flex;flex-direction:column;min-width:0;min-height:0}#tmBuy .tm-shop-head{display:flex;justify-content:space-between;align-items:end;gap:12px;margin:1px 1px 11px}#tmBuy .tm-shop-title{font-size:clamp(18px,2.3vw,27px);font-weight:900;letter-spacing:.03em}#tmBuy .tm-shop-sub{margin-top:4px;color:#8f999b;font-size:10px}#tmBuy .tm-chip{padding:6px 9px;border:1px solid #ffffff18;border-radius:7px;color:#aeb7b3;font-size:9px;letter-spacing:.1em;text-transform:uppercase}
#tmBuy .tm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;min-height:0;align-content:stretch}#tmBuy .tm-card{position:relative;display:flex;flex-direction:column;align-items:stretch;min-width:0;min-height:178px;padding:12px;border:1px solid #ffffff17;border-radius:12px;background:linear-gradient(145deg,#222b30,#171d21);color:#f4f1e8;text-align:left;font:inherit;cursor:pointer;transition:border-color .16s,background .16s,transform .16s;touch-action:manipulation}#tmBuy .tm-card:hover{border-color:#ffffff45;background:linear-gradient(145deg,#293237,#1b2225)}#tmBuy .tm-card.selected{border-color:#ffb629;background:linear-gradient(145deg,#343426,#1e211d);box-shadow:inset 0 0 0 1px #ffb62933}#tmBuy .tm-card:disabled{opacity:.48;cursor:default}
#tmBuy .tm-card-top{display:flex;justify-content:space-between;gap:5px;color:#8b9698;font-size:8px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}#tmBuy .tm-state{color:#c0c9c3}#tmBuy .tm-card.selected .tm-state{color:#d6f36b}
#tmBuy .tm-art{display:grid;place-items:center;height:70px;margin:5px 0 7px;color:#eef0ed}#tmBuy .tm-art svg{display:block;width:min(100%,150px);height:62px;filter:drop-shadow(0 6px 5px #0008)}#tmBuy .tm-card-name{font-size:15px;font-weight:900;letter-spacing:.02em}#tmBuy .tm-card-note{min-height:28px;margin-top:4px;color:#8e999b;font-size:9px;line-height:1.4}
#tmBuy .tm-card-foot{display:flex;justify-content:space-between;align-items:center;gap:5px;margin-top:auto;padding-top:9px;border-top:1px solid #ffffff12}#tmBuy .tm-price{color:#ffc447;font-size:15px;font-weight:900;font-variant-numeric:tabular-nums}#tmBuy .tm-action{color:#97a2a2;font-size:8px;font-weight:850;letter-spacing:.09em;text-align:right}#tmBuy .tm-card.selected .tm-action{color:#d6f36b}#tmBuy .tm-card:disabled .tm-action{color:#e0816d}
#tmBuy .tm-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:12px;border-top:1px solid #ffffff18}#tmBuy .tm-tip{color:#899496;font-size:10px;line-height:1.35}#tmBuy .tm-tip b{color:#c9d0ca}#tmBuy .tm-launch{display:flex;justify-content:center;align-items:center;gap:12px;min-width:220px;min-height:46px;padding:0 18px;border:0;border-radius:10px;background:linear-gradient(135deg,#ffd45b,#f3a91e);box-shadow:0 7px 22px #e59c2528;color:#171a18;font-size:12px;font-weight:950;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;touch-action:manipulation}#tmBuy .tm-launch span{font-size:17px;line-height:1}#tmBuy .tm-launch:active{transform:scale(.98)}
@media(max-width:760px){#tmBuy{padding:calc(8px + env(safe-area-inset-top,0px)) calc(8px + env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) calc(8px + env(safe-area-inset-left,0px))}#tmBuy .tm-window{height:100%;gap:9px;padding:12px;border-radius:14px}#tmBuy .tm-head{gap:9px;padding-bottom:9px}#tmBuy .tm-mark{width:34px;height:34px;border-radius:9px;font-size:12px}#tmBuy .tm-kicker{font-size:8px}#tmBuy .tm-countdown{gap:5px;font-size:8px}#tmBuy .tm-countdown b{font-size:16px}#tmBuy .tm-cash{padding:6px 8px}#tmBuy .tm-cash span{font-size:7px}#tmBuy .tm-cash b{font-size:17px}#tmBuy .tm-close{width:34px;height:34px;font-size:21px}
#tmBuy .tm-content{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:9px}#tmBuy .tm-roster{padding:8px 9px}#tmBuy .tm-section-head{margin-bottom:6px;font-size:9px}#tmBuy .tm-player-list{display:flex;gap:6px}#tmBuy .tm-player{grid-template-columns:30px minmax(0,1fr);gap:6px;min-width:102px;min-height:45px;padding:5px 6px}#tmBuy .tm-player img{width:29px;height:29px}#tmBuy .tm-player-name{font-size:10px}#tmBuy .tm-player-role{font-size:7px}#tmBuy .tm-player-status{display:none}#tmBuy .tm-team-note{display:none}
#tmBuy .tm-shop-head{margin:0 1px 7px}#tmBuy .tm-shop-title{font-size:18px}#tmBuy .tm-shop-sub{font-size:9px}#tmBuy .tm-chip{padding:5px 7px;font-size:8px}#tmBuy .tm-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;overflow:auto;align-content:start}#tmBuy .tm-card{min-height:145px;padding:9px;border-radius:10px}#tmBuy .tm-card-top{font-size:7px}#tmBuy .tm-art{height:48px;margin:3px 0 5px}#tmBuy .tm-art svg{height:44px}#tmBuy .tm-card-name{font-size:13px}#tmBuy .tm-card-note{min-height:22px;font-size:8px}#tmBuy .tm-card-foot{padding-top:6px}#tmBuy .tm-price{font-size:13px}#tmBuy .tm-action{font-size:7px}#tmBuy .tm-foot{padding-top:8px}#tmBuy .tm-tip{max-width:42%;font-size:8px}#tmBuy .tm-launch{min-width:150px;min-height:40px;padding:0 11px;font-size:10px}}
@media(max-height:520px) and (orientation:landscape){#tmBuy .tm-window{gap:8px;padding:12px}#tmBuy .tm-head{padding-bottom:7px}#tmBuy .tm-mark{width:30px;height:30px}#tmBuy .tm-content{grid-template-columns:190px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:10px}#tmBuy .tm-roster{padding:8px}#tmBuy .tm-player{min-height:42px}#tmBuy .tm-card{min-height:130px;padding:8px}#tmBuy .tm-art{height:43px;margin:1px 0 3px}#tmBuy .tm-art svg{height:40px}#tmBuy .tm-card-note{min-height:20px;font-size:8px}#tmBuy .tm-foot{padding-top:7px}#tmBuy .tm-launch{min-height:38px}}
@media(max-width:390px){#tmBuy .tm-window{padding:9px}#tmBuy .tm-head{gap:6px}#tmBuy .tm-countdown{display:none}#tmBuy .tm-player{min-width:88px}#tmBuy .tm-tip{display:none}#tmBuy .tm-foot{justify-content:flex-end}}
`;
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
const players=[{name:'Ты',alive,src:AV.me,role:'ИГРОК'},...mates.map(b=>({name:b.name,alive:b.hp>0,src:AV.mate,role:'СОЮЗНИК'}))];
const roster=players.map(p=>`<div class="tm-player ${p.alive?'':'out'}"><img src="${p.src}" alt=""><span><b class="tm-player-name">${p.name}</b><small class="tm-player-role">${p.role}</small></span><i class="tm-player-status"></i></div>`).join('');
const cards=[
{key:'pistol',group:'ПИСТОЛЕТЫ',name:'Пистолет',note:'Стартовое оружие · быстрый выстрел',art:'pistol'},
{key:'rifle',group:'АВТОМАТЫ',name:'Автомат',note:'Универсальный выбор для боя',art:'rifle'},
{key:'sniper',group:'СНАЙПЕРСКИЕ',name:'Снайперка',note:'Большой урон на расстоянии',art:'sniper'},
{key:'armor',group:'СНАРЯЖЕНИЕ',name:'Броня',note:'Снижает урон по игроку',art:'armor'}];
const art={
pistol:'<svg viewBox="0 0 160 80" aria-hidden="true"><path fill="currentColor" d="M13 24h108v20H84l-5 23H57l-7-23H13z"/><path fill="currentColor" d="M115 29h28v7h-28zM31 20h36v4H31z"/><path fill="#161b1e" d="M56 44h24l-4 18H62z"/><path fill="#b7c0ba" d="M22 28h17v3H22z"/></svg>',
rifle:'<svg viewBox="0 0 180 80" aria-hidden="true"><path fill="currentColor" d="M10 30h35l12-10h26v10h72v8h15v6h-22v4H91l-8 20H62l-7-20H42l-5-8H10z"/><path fill="currentColor" d="M67 24h23v8H67zM101 22h34v8h-34z"/><path fill="#161b1e" d="M56 46h27l-5 17H62zM112 46h12v5h-12z"/><path fill="#b7c0ba" d="M18 33h21v3H18z"/></svg>',
sniper:'<svg viewBox="0 0 190 80" aria-hidden="true"><path fill="currentColor" d="M8 34h52l13-8h37v6h44v-5h25v6h7v6h-29v4h-42l-5 20H88l-7-19H60l-7-8H8z"/><path fill="currentColor" d="M81 19h31v7H81zM89 14h18v5H89zM26 29h35v5H26z"/><path fill="#161b1e" d="M84 42h29l-6 18H91z"/><path fill="#b7c0ba" d="M140 33h25v3h-25z"/></svg>',
armor:'<svg viewBox="0 0 100 90" aria-hidden="true"><path fill="currentColor" d="M50 7 84 19v25c0 22-14 34-34 40C30 78 16 66 16 44V19z"/><path fill="#161b1e" d="M50 17 73 25v18c0 15-9 24-23 30-14-6-23-15-23-30V25z"/><path fill="currentColor" d="M45 30h10v25H45zM37 38h26v9H37z"/></svg>'};
const itemHtml=cards.map((item,i)=>{const have=item.key==='armor'?armor:gun===item.key;const disabled=!have&&money<PRICE[item.key];const price=PRICE[item.key]===0?'БЕСПЛАТНО':'$'+PRICE[item.key];return `<button class="tm-card ${have?'selected':''}" data-buy="${item.key}" ${disabled?'disabled':''}><span class="tm-card-top"><span>0${i+1} / ${item.group}</span><span class="tm-state">${have?'ВЫБРАНО':'ДОСТУПНО'}</span></span><span class="tm-art">${art[item.art]}</span><b class="tm-card-name">${item.name}</b><small class="tm-card-note">${item.note}</small><span class="tm-card-foot"><b class="tm-price">${have?'КУПЛЕНО':price}</b><span class="tm-action">${have?'АКТИВНО':disabled?'НЕ ХВАТАЕТ':'ВЫБРАТЬ'}</span></span></button>`}).join('');
buy.innerHTML=`<div class="tm-window"><header class="tm-head"><div class="tm-brand"><span class="tm-mark">Д7</span><span><b class="tm-title">Оружейная</b><small class="tm-kicker">Подготовка к раунду</small></span></div><div class="tm-countdown"><span>Закупка закрывается</span><b id="tmLeft">${Math.ceil(timer)}</b><i>сек</i></div><div class="tm-cash"><span>БАЛАНС</span><b>$${money}</b></div><button class="tm-close" data-buy="go" aria-label="Начать раунд">×</button></header><div class="tm-content"><aside class="tm-roster"><div class="tm-section-head"><span>Твой отряд</span><small>${players.length} В СОСТАВЕ</small></div><div class="tm-player-list">${roster}</div><div class="tm-team-note"><b>Подготовься к раунду.</b><br>Выбери оружие и снаряжение для боя.</div></aside><section class="tm-shop"><div class="tm-shop-head"><div><div class="tm-shop-title">Арсенал</div><div class="tm-shop-sub">Выбери снаряжение перед выходом</div></div><span class="tm-chip">Раунд ${round}</span></div><div class="tm-grid">${itemHtml}</div></section></div><footer class="tm-foot"><div class="tm-tip"><b>Совет:</b> броня поможет пережить больше попаданий.</div><button class="tm-launch" data-buy="go">Начать раунд <span>↗</span></button></footer></div>`}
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
bar.style.display=show?'flex':'none';buy.style.display=show&&phase==='buy'?'flex':'none';
msg.style.display=show&&banner&&phase!=='buy'?'block':'none';if(msg.textContent!==banner)msg.textContent=banner;
if(show)drawBar()}

// после гибели камера летит за живым союзником
function camera(){if(alive||phase==='off')return false;const m=mates.find(b=>b.hp>0);if(!m)return true;
const r=m.g.rotation.y,p=m.g.position;c.C.position.set(p.x,3.4,p.z);c.C.rotation.set(-.35,r+Math.PI,0);return true}

return {begin,clear,update,check,sync,camera,bulletHit,
frozen:()=>phase==='buy'||!alive,dead:()=>!alive,mates:()=>mates.filter(b=>b.hp>0)}}
