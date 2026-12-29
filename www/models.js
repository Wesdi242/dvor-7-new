// Модели и текстуры оружия и роботов
const cache=new Map();
const once=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
function canvasTex(draw){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');draw(g);
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
// рисунки светлые: цвет детали умножается на текстуру
function base(g){g.fillStyle='#e6e6e6';g.fillRect(0,0,128,128);
for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#00000016':'#ffffff45';g.fillRect(Math.random()*128,Math.random()*128,2,2)}
g.strokeStyle='#ffffffaa';g.lineWidth=1;for(let i=0;i<14;i++){const x=Math.random()*128,y=Math.random()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+Math.random()*16,y-4);g.stroke()}}
const DRAW={
armor(g){base(g);g.strokeStyle='#555';g.lineWidth=4;g.strokeRect(5,5,118,118);g.lineWidth=2;g.beginPath();g.moveTo(5,84);g.lineTo(50,84);g.lineTo(70,64);g.lineTo(123,64);g.stroke();
g.fillStyle='#444';for(const [x,y] of [[15,15],[113,15],[15,113],[113,113]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}},
metal(g){base(g);for(let y=0;y<128;y+=3){g.fillStyle=Math.random()<.5?'#00000012':'#ffffff30';g.fillRect(0,y,128,1)}g.strokeStyle='#666';g.lineWidth=2;g.strokeRect(2,2,124,124)},
grip(g){base(g);g.strokeStyle='#0007';g.lineWidth=3;for(let i=-128;i<128;i+=14){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.moveTo(i+128,0);g.lineTo(i,128);g.stroke()}},
wood(g){base(g);g.strokeStyle='#0006';g.lineWidth=3;for(let y=8;y<128;y+=13){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(40,y-9,80,y+9,128,y);g.stroke()}},
stripes(g){g.fillStyle='#ffab1a';g.fillRect(0,0,128,128);g.fillStyle='#14181c';for(let x=-128;x<128;x+=48){g.beginPath();g.moveTo(x,128);g.lineTo(x+24,128);g.lineTo(x+152,0);g.lineTo(x+128,0);g.fill()}},
};
const mat=(c,map)=>once('m'+c+map,()=>new THREE.MeshLambertMaterial({color:c,map:map?once(map,()=>canvasTex(DRAW[map])):null}));
function add(p,geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
// брусок
function B(p,w,h,d,c,x,y,z,map,rx=0){const o=add(p,once(`b${w},${h},${d}`,()=>new THREE.BoxGeometry(w,h,d)),mat(c,map),x,y,z);o.rotation.x=rx;return o}
// цилиндр вдоль оси: поворот запечён в геометрию, чтобы анимация ног и рук его не сбивала
function C(p,r,len,axis,c,x,y,z,map,r2=r){return add(p,once(`c${r},${r2},${len},${axis}`,()=>{const g=new THREE.CylinderGeometry(r2,r,len,10);
if(axis==='z')g.rotateX(-Math.PI/2);if(axis==='x')g.rotateZ(-Math.PI/2);return g}),mat(c,map),x,y,z)}
const glow=(p,w,h,d,c,x,y,z)=>add(p,once(`b${w},${h},${d}`,()=>new THREE.BoxGeometry(w,h,d)),once('g'+c,()=>new THREE.MeshBasicMaterial({color:c})),x,y,z);

const DARK=0x2a3036,STEEL=0x6d7880,BLACK=0x15181b,AMBER=0xffab1a,GRAPH=0x46515a;
function hand(p,x,y,z,ry){const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;h.userData={x,y,z};p.add(h);
const s=x>0?-1:1;
B(h,.095,.075,.1,DARK,0,0,0,'grip');
for(let k=0;k<4;k++){B(h,.021,.028,.075,BLACK,-.036+k*.024,.042,-.035,'grip');B(h,.02,.012,.02,AMBER,-.036+k*.024,.056,-.012)}
B(h,.03,.032,.085,BLACK,s*.06,.018,-.02,'grip');
C(h,.052,.08,'z',BLACK,0,-.02,.085);
C(h,.058,.36,'z',GRAPH,0,-.06,.29,'armor',.076).rotation.x=.2;
glow(h,.05,.008,.07,AMBER,0,.008,.24);
return h}

function rifle(g){
B(g,.092,.1,.36,GRAPH,0,0,0,'metal');
B(g,.07,.035,.42,DARK,0,.066,-.05,'metal');
for(let k=0;k<7;k++)B(g,.052,.012,.022,BLACK,0,.089,.1-k*.055);
B(g,.082,.078,.2,DARK,0,-.004,-.28,'armor');
for(const s of [-1,1])for(let k=0;k<3;k++)B(g,.004,.022,.038,BLACK,s*.043,.004,-.22-k*.06);
C(g,.018,.14,'z',STEEL,0,.012,-.44,'metal');
C(g,.031,.07,'z',BLACK,0,.012,-.53);
B(g,.012,.045,.018,BLACK,0,.112,-.22);glow(g,.008,.008,.008,AMBER,0,.134,-.22);
B(g,.05,.035,.03,BLACK,0,.11,.1);
glow(g,.094,.012,.17,AMBER,0,.028,-.02);
B(g,.058,.15,.075,BLACK,0,-.115,.13,'grip',-.3);
B(g,.012,.012,.09,BLACK,0,-.095,.055);
B(g,.05,.045,.2,DARK,0,.012,.27,'metal');
B(g,.066,.12,.06,GRAPH,0,-.02,.37,'armor');
const mag=new THREE.Group();g.add(mag);
B(mag,.056,.12,.085,AMBER,0,-.1,-.055,'metal',.12);
B(mag,.054,.1,.082,AMBER,0,-.19,-.08,'metal',.34);
B(mag,.064,.024,.095,BLACK,0,-.24,-.1,'',.34);
return {mag,lh:hand(g,-.055,-.07,-.25,-.55),rh:hand(g,.028,-.13,.15,.22),muzzle:-.6,eject:[.07,.035,-.01]}}

function pistol(g){
B(g,.072,.062,.27,STEEL,0,.035,-.1,'metal');
for(let k=0;k<4;k++)B(g,.076,.046,.007,BLACK,0,.035,.01-k*.018);
B(g,.064,.04,.24,DARK,0,-.015,-.09,'armor');
glow(g,.066,.007,.14,AMBER,0,.006,-.15);
C(g,.016,.04,'z',BLACK,0,.035,-.25);
B(g,.012,.02,.016,BLACK,0,.074,-.215);glow(g,.007,.007,.007,AMBER,0,.088,-.215);
B(g,.046,.022,.022,BLACK,0,.075,.015);
B(g,.064,.16,.085,DARK,0,-.105,.015,'grip',-.24);
B(g,.012,.01,.08,BLACK,0,-.075,-.07);B(g,.012,.05,.01,BLACK,0,-.052,-.112);
const mag=new THREE.Group();g.add(mag);
B(mag,.05,.13,.062,BLACK,0,-.12,.02,'metal',-.24);
B(mag,.07,.024,.095,AMBER,0,-.192,.038,'',-.24);
return {mag,lh:hand(g,-.05,-.15,.01,-.7),rh:hand(g,.028,-.11,.04,.2),muzzle:-.3,eject:[.06,.06,-.05]}}

function sniper(g){
B(g,.078,.088,.32,0x56604a,0,0,0,'armor');
B(g,.072,.05,.24,0x6b4a2f,0,-.02,-.27,'wood');
C(g,.02,.46,'z',STEEL,0,.022,-.39,'metal');
C(g,.033,.09,'z',BLACK,0,.022,-.66);
for(let k=0;k<3;k++)B(g,.072,.008,.01,STEEL,0,.022,-.635-k*.025);
C(g,.033,.22,'z',BLACK,0,.108,-.04,'metal');
C(g,.046,.07,'z',DARK,0,.108,-.18,'metal',.033);
C(g,.038,.05,'z',DARK,0,.108,.09,'metal');
glow(g,.04,.04,.004,0x33e0ff,0,.108,-.217);
B(g,.02,.04,.025,BLACK,0,.06,-.11);B(g,.02,.04,.025,BLACK,0,.06,.04);
C(g,.01,.075,'x',STEEL,.07,.025,.09);B(g,.025,.025,.025,AMBER,.115,.022,.09);
B(g,.055,.13,.065,BLACK,0,-.1,.13,'grip',-.35);
B(g,.064,.09,.22,0x6b4a2f,0,-.02,.27,'wood');
B(g,.066,.13,.045,BLACK,0,-.035,.4,'grip');
glow(g,.08,.01,.12,AMBER,0,.02,-.06);
for(const s of [-1,1])B(g,.012,.012,.2,BLACK,s*.035,-.055,-.3);
const mag=new THREE.Group();g.add(mag);
B(mag,.055,.1,.08,DARK,0,-.085,-.04,'metal');
B(mag,.059,.018,.084,AMBER,0,-.14,-.04);
return {mag,lh:hand(g,-.055,-.08,-.27,-.55),rh:hand(g,.028,-.12,.15,.22),muzzle:-.72,eject:[.065,.03,.04]}}

export function buildWeapons(gun){
const out={};
for(const [k,f] of Object.entries({rifle,pistol,sniper})){const g=new THREE.Group();gun.add(g);out[k]={g,...f(g)}}
return out}

// Все детали робота кладутся прямо в g: на этом держатся попадания и анимация
export function buildRobot(g){
const col=[0x7f8b95,0xb5683a,0x6f805c][Math.random()*3|0];
const A=(o)=>{o.userData.armor=true;return o};
// грудь, живот, таз
A(B(g,.68,.4,.44,col,0,1.22,0,'armor'));
A(B(g,.52,.2,.4,col,0,.96,.01,'armor'));
B(g,.3,.14,.26,BLACK,0,.82,0,'grip');
B(g,.48,.16,.34,DARK,0,.68,0,'metal');
B(g,.34,.07,.02,0xffffff,0,.68,.182,'stripes');
B(g,.3,.2,.04,BLACK,0,1.2,.232);
glow(g,.11,.11,.03,0x33e0ff,0,1.2,.258);
B(g,.4,.34,.16,DARK,0,1.2,-.29,'armor');
for(const s of [-1,1])C(g,.055,.3,'y',STEEL,s*.13,1.24,-.38,'metal');
// шея и голова
C(g,.085,.12,'y',BLACK,0,1.48,0);
A(B(g,.4,.26,.38,col,0,1.67,0,'armor'));
A(B(g,.3,.09,.3,col,0,1.84,-.01,'armor'));
B(g,.33,.09,.04,BLACK,0,1.7,.19);
glow(g,.26,.035,.02,0xff3b1f,0,1.7,.215);
B(g,.2,.09,.06,DARK,0,1.58,.18,'metal');
for(const s of [-1,1]){
C(g,.09,.06,'x',DARK,s*.23,1.67,0,'metal');
// руки
A(B(g,.26,.2,.36,col,s*.49,1.37,0,'armor'));
B(g,.27,.05,.37,0xffffff,s*.49,1.25,0,'stripes');
C(g,.065,.24,'y',BLACK,s*.5,1.1,0);
C(g,.085,.17,'x',STEEL,s*.5,.96,0,'metal');
A(B(g,.19,.19,.38,col,s*.5,.91,.17,'armor'));
C(g,.055,.22,'z',DARK,s*.5,.9,.46,'metal');
C(g,.072,.05,'z',BLACK,s*.5,.9,.57);
// ноги
A(B(g,.2,.27,.25,col,s*.19,.5,0,'armor'));
C(g,.085,.21,'x',STEEL,s*.19,.33,.02,'metal');
B(g,.19,.22,.19,DARK,s*.19,.18,0,'metal');
A(B(g,.17,.17,.06,col,s*.19,.22,.11,'armor'));
B(g,.25,.09,.4,BLACK,s*.19,.045,.06,'grip')}
}

// командир: янтарная броня, без значков над головой
export function markBoss(b){b.g.children.forEach(m=>{if(m.userData.armor)m.material=mat(AMBER,'armor')})}

// цвет команды на броне
export function markTeam(g,color){g.children.forEach(m=>{if(m.userData.armor)m.material=mat(color,'armor')})}
