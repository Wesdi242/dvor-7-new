// Карта «Завод»: своя промзона. Клетка 3×3 м, поле 32×32
import { R, pick, tex, lam, fill, noise, stains, crack, bricks, metal } from './textures.js';

export function buildFactory(){
const at=i=>(i+.5)*3-48,group=new THREE.Group(),solid=[];
const G=[...Array(32)].map(()=>Array(32).fill('#'));
[[2,2,10,9],[11,4,20,6],[21,2,29,10],[15,7,16,10],[11,11,20,20],[3,10,5,20],[6,14,10,16],[26,11,28,20],[21,15,25,16],[15,21,16,23],[2,21,11,28],[12,24,20,29],[21,21,29,29]]
.forEach(([a,b,c,d])=>{for(let z=b;z<=d;z++)for(let x=a;x<=c;x++)G[z][x]='.'});
const boxes=[[4,4],[5,4],[8,7],[24,4],[27,7],[23,8],[13,13],[18,13],[13,18],[18,18],[5,24],[6,24],[9,26],[24,24],[25,24],[23,27],[4,15],[27,16]];
// узкие проходы оставляем свободными: в них ящик только с краю
boxes.forEach(([x,z])=>G[z][x]='c');
const tower=[[15,15],[16,15],[15,16],[16,16]];tower.forEach(([x,z])=>G[z][x]='c');

const M={
tin:lam(tex(g=>metal(g,'#7a6a5c')),{},4),blue:lam(tex(g=>metal(g,'#4b6270')),{},4),
brick:lam(tex(g=>{bricks(g,['#7d4535','#8a4d3a','#6f3d30'],'#a99c89');noise(g);stains(g,9,'rgba(20,15,10,.4)')}),{},4),
concrete:lam(tex(g=>{fill(g,'#8f8d86');noise(g,5000);stains(g,10,'rgba(50,40,30,.3)');g.strokeStyle='#55534d';g.lineWidth=3;g.strokeRect(0,0,256,128);g.strokeRect(0,128,256,128);for(let i=0;i<3;i++)crack(g,R(0,256),R(0,180))}),{},3),
rust:lam(tex(g=>{metal(g,'#8a4a2c');stains(g,22,'rgba(60,25,10,.6)')}),{},4),
green:lam(tex(g=>metal(g,'#4d6248')),{},4),amber:lam(tex(g=>metal(g,'#b98220')),{},4),
steel:lam(tex(g=>metal(g,'#3c444b')),{},3,30),
floor:lam(tex(g=>{fill(g,'#77746c');noise(g,6000);stains(g,8,'rgba(30,25,20,.35)');g.strokeStyle='#4c4942';g.lineWidth=3;g.strokeRect(0,0,256,256);crack(g,R(40,200),R(20,140))}),{color:0xcccccc}),
dirt:lam(tex(g=>{fill(g,'#8d7256');noise(g,7000);stains(g,14,'rgba(70,40,20,.45)');for(let i=0;i<120;i++){g.fillStyle=pick(['#6b5a48','#a58c6e','#57493b']);g.beginPath();g.ellipse(R(0,256),R(0,256),R(2,5),R(1,4),R(0,6),0,7);g.fill()}}),{color:0xcccccc}),
hazard:lam(tex(g=>{fill(g,'#ffab1a');g.fillStyle='#15181b';for(let x=-256;x<256;x+=64){g.beginPath();g.moveTo(x,256);g.lineTo(x+32,256);g.lineTo(x+288,0);g.lineTo(x+256,0);g.fill()}}))};

const geo=new Map(),once=(k,f)=>{if(!geo.has(k))geo.set(k,f());return geo.get(k)};
function add(g,m,x,y,z,hard){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;group.add(o);if(hard)solid.push(o);return o}
const box=(w,h,d,m,x,y,z,hard)=>add(once(`b${w},${h},${d}`,()=>{const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv;
for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(w,d)/3,u.getY(i)*Math.max(h,.6)/3);return g}),m,x,y,z,hard);
const cyl=(r,h,m,x,y,z,hard)=>add(once(`c${r},${h}`,()=>new THREE.CylinderGeometry(r,r,h,14)),m,x,y,z,hard);

// цеха вокруг проходов
const open=(x,z)=>G[z]&&G[z][x]&&G[z][x]!=='#';
for(let z=0;z<32;z++)for(let x=0;x<32;x++){if(open(x,z))continue;
if(![-1,0,1].some(i=>[-1,0,1].some(j=>open(x+i,z+j))))continue;
const k=((x/5|0)+(z/4|0)*2)%4,h=[6,7.5,5,6.5][k];
box(3,h,3,[M.tin,M.brick,M.blue,M.concrete][k],at(x),h/2,at(z),true);
box(3.15,.25,3.15,M.steel,at(x),h+.1,at(z));
[[1,0],[-1,0],[0,1],[0,-1]].forEach(([i,j])=>{if(!open(x+i,z+j))return;
const w=i?.14:3,d=j?.14:3;box(w,.45,d,M.steel,at(x)+i*1.53,.22,at(z)+j*1.53);
if((x+z)%4===0)cyl(.12,h,M.rust,at(x)+i*1.65+j*1.1,h/2,at(z)+j*1.65+i*1.1);
if((x*3+z)%5===0){box(i?.1:1.6,1,j?.1:1.6,M.steel,at(x)+i*1.54,3,at(z)+j*1.54);box(i?.12:1.4,.8,j?.12:1.4,M.blue,at(x)+i*1.56,3,at(z)+j*1.56)}})}

// контейнеры
boxes.forEach(([x,z],n)=>{const m=[M.rust,M.blue,M.amber,M.green][n%4];
const make=(y)=>{box(2.9,2.3,2.9,y>2?[M.green,M.rust][n%2]:m,at(x),y,at(z),true);for(const s of [-1,1])for(const t of [-1,1])box(.14,2.36,.14,M.steel,at(x)+s*1.43,y,at(z)+t*1.43);
for(const dy of [-1.15,1.15])box(3,.1,3,M.steel,at(x),y+dy,at(z))};
make(1.2);if(n%3===0)make(3.6)});

// ржавая вышка в центре: низ служит укрытием
const cx=(at(15)+at(16))/2;
box(6,2.2,6,M.rust,cx,1.1,cx,true);box(6.2,.2,6.2,M.hazard,cx,2.3,cx);
for(const s of [-1,1])for(const t of [-1,1])box(.3,9,.3,M.steel,cx+s*2.6,6.6,cx+t*2.6);
for(const y of [5.5,8.5]){for(const s of [-1,1]){box(5.5,.16,.16,M.rust,cx,y,cx+s*2.6);box(.16,.16,5.5,M.rust,cx+s*2.6,y,cx)}}
cyl(2.2,3,M.rust,cx,10.6,cx);cyl(2.4,.2,M.steel,cx,12.2,cx);cyl(2.4,.2,M.steel,cx,9.1,cx);cyl(.35,6.5,M.tin,cx,5.4,cx);

// трубы над проходами
[[11,4,20,6],[3,10,5,20],[26,11,28,20],[15,21,16,23],[6,14,10,16]].forEach(([a,b,c,d],n)=>{const across=c-a<d-b;
for(const k of [.3,.7]){const p=Math.round((across?b+(d-b)*k:a+(c-a)*k)),len=((across?c-a:d-b)+1)*3;
const o=cyl(.22,len,n%2?M.rust:M.tin,across?(at(a)+at(c))/2:at(p),4.4,across?at(p):(at(b)+at(d))/2);if(across)o.rotation.z=Math.PI/2;else o.rotation.x=Math.PI/2}});

// бочки у стен (сквозь них можно пройти)
for(let z=1;z<31;z++)for(let x=1;x<31;x++)if(G[z][x]==='.'&&(x*11+z*7)%17===0&&!open(x-1,z))
for(let k=0;k<3;k++)cyl(.38,1,[M.rust,M.green,M.blue][(x+k)%3],at(x)-1.05,.5,at(z)-.8+k*.8);

// пол
const flat=new THREE.PlaneGeometry(3,3).rotateX(-Math.PI/2);
for(let z=0;z<32;z++)for(let x=0;x<32;x++)if(open(x,z)){const yard=x>=11&&x<=20&&z>=11&&z<=20;add(flat,yard?M.dirt:M.floor,at(x),.015,at(z)).castShadow=false}

// место доставки груза
const ring=new THREE.Mesh(new THREE.RingGeometry(2,2.6,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffab1a}));ring.position.set(at(27),.04,at(28));group.add(ring);
return {G,solid,group}}
