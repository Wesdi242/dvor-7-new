// Все текстуры карты «Двор». Рисуются кодом, картинки скачивать не нужно
export const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
// пятна разного размера: убирают ровный «картонный» цвет
let GRAIN;
function grain(){if(GRAIN)return GRAIN;GRAIN=canvas(512,512,g=>{fill(g,'#808080',0,0,512,512);
for(const [n,a] of [[8,.5],[24,.35],[96,.3],[512,.35]]){const small=canvas(n,n,c=>{const d=c.createImageData(n,n);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}c.putImageData(d,0,0)});g.globalAlpha=a;g.imageSmoothingEnabled=true;g.drawImage(small,0,0,512,512)}});return GRAIN}
// рельеф из яркости: тёмные швы и трещины становятся углублениями
function normalFrom(src,k){const w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,H=new Float32Array(w*h);
for(let i=0;i<w*h;i++)H[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
return canvas(w,h,g=>{const o=g.createImageData(w,h),at=(x,y)=>H[(y+h)%h*w+(x+w)%w];
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(at(x-1,y)-at(x+1,y))*k,ny=(at(x,y+1)-at(x,y-1))*k,l=Math.hypot(nx,ny,1),i=(y*w+x)*4;
o.data[i]=(nx/l*.5+.5)*255;o.data[i+1]=(ny/l*.5+.5)*255;o.data[i+2]=(1/l*.5+.5)*255;o.data[i+3]=255}g.putImageData(o,0,0)})}
function wrap(c){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
// картинка 512x512, рисуем в координатах 256x256
export function tex(draw){return wrap(canvas(512,512,g=>{g.save();g.scale(2,2);draw(g);g.restore();g.globalCompositeOperation='overlay';g.globalAlpha=.75;g.drawImage(grain(),0,0)}))}
export const lam=(map,extra,bump=2.5,shine=8)=>new THREE.MeshPhongMaterial(Object.assign({map,normalMap:wrap(normalFrom(map.image,bump)),shininess:shine,specular:0x151515},extra));
export const fill=(g,c,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
export function noise(g,n=2500,w=256,h=256){for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'#00000018':'#ffffff1c';const s=R(1,3.5);g.fillRect(R(0,w),R(0,h),s,s)}}
export function stains(g,n,c){for(let i=0;i<n;i++){const x=R(30,226),y=R(30,226),r=R(10,30),f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}}
export function crack(g,x,y,n=7,c='#00000070'){g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<n;k++)g.lineTo(x+=R(-12,12),y+=R(4,14));g.stroke()}
export function bricks(g,colors,mortar,bw=42.67,bh=21.33){fill(g,mortar);for(let r=0;r<256/bh;r++)for(let k=-1;k<256/bw;k++){const x=k*bw+(r%2)*bw/2,y=r*bh;
fill(g,pick(colors),x+1.5,y+1.5,bw-3,bh-3);fill(g,'#ffffff28',x+1.5,y+1.5,bw-3,2);fill(g,'#00000038',x+1.5,y+bh-4,bw-3,2.5)}}
function planks(g,colors,n,vertical){const s=256/n;for(let i=0;i<n;i++){g.save();if(vertical){g.translate(256,0);g.rotate(Math.PI/2)}
const y=i*s;fill(g,pick(colors),0,y,256,s);g.strokeStyle='#00000030';g.lineWidth=1;for(let k=0;k<6;k++){const yy=y+R(3,s-3);g.beginPath();g.moveTo(0,yy);g.bezierCurveTo(80,yy+R(-4,4),170,yy+R(-4,4),256,yy);g.stroke()}
fill(g,'#00000070',0,y,256,2.5);fill(g,'#ffffff30',0,y+3,256,1.5);for(const x of [8,246]){fill(g,'#2b2b2b',x,y+s/2-2,4,4)}g.restore()}}
export function metal(g,color){fill(g,color);for(let x=0;x<256;x+=32){const f=g.createLinearGradient(x,0,x+32,0);f.addColorStop(0,'#00000055');f.addColorStop(.5,'#ffffff30');f.addColorStop(1,'#00000055');fill(g,f,x,0,32,256)}
noise(g,900);stains(g,14,'rgba(120,60,20,.55)')}

const wallDraw=[
// 1: каменные блоки
g=>{fill(g,'#8d806a');for(let r=0;r<5;r++){let x=-R(0,40);while(x<256){const w=R(48,90),y=r*51.2;fill(g,pick(['#d8c49a','#cbb58a','#e0cfa8','#bfa97f']),x+2,y+2,w-4,47);
fill(g,'#ffffff35',x+2,y+2,w-4,3);fill(g,'#00000035',x+2,y+44,w-4,5);x+=w}}noise(g);stains(g,6,'rgba(60,50,30,.3)')},
// 2: красный кирпич
g=>{bricks(g,['#a4503a','#b35a3f','#944532','#bd6a4a'],'#d9cbb4');noise(g);stains(g,5,'rgba(40,20,10,.35)')},
// 3: старая штукатурка, местами виден кирпич
g=>{fill(g,'#d9b98c');noise(g,4000);stains(g,10,'rgba(110,80,40,.22)');for(let i=0;i<2;i++){const x=R(30,180),y=R(40,170);g.save();g.beginPath();g.moveTo(x,y);for(let a=0;a<7;a+=.7)g.lineTo(x+Math.cos(a)*R(18,42),y+Math.sin(a)*R(14,32));g.closePath();g.clip();
bricks(g,['#a4503a','#944532'],'#c2b39a',32,16);g.restore()}for(let i=0;i<4;i++)crack(g,R(0,256),R(0,180))},
// 4: деревянная обшивка
g=>{planks(g,['#5f7f78','#587770','#668880'],10);noise(g,1500);stains(g,12,'rgba(120,85,50,.4)')},
// 5: бетонные панели
g=>{fill(g,'#a9a8a2');noise(g,5000);g.strokeStyle='#55534e';g.lineWidth=4;g.strokeRect(2,2,252,252);g.lineWidth=2;g.strokeRect(2,126,252,2);
for(const [x,y] of [[24,24],[232,24],[24,232],[232,232],[24,104],[232,104]]){g.fillStyle='#4a4844';g.beginPath();g.arc(x,y,5,0,7);g.fill();fill(g,'rgba(100,55,25,.3)',x-2,y+4,4,R(14,40))}crack(g,R(40,200),130)},
// 6: жёлтая краска с облупленным низом
g=>{fill(g,'#d9a441');noise(g,3000);fill(g,'#8a8378',0,208,256,48);for(let x=0;x<256;x+=8)fill(g,'#8a8378',x,208-R(0,14),8,16);stains(g,9,'rgba(70,45,20,.3)');for(let i=0;i<3;i++)crack(g,R(0,256),R(0,150))},
];
const roofDraw=[
g=>{fill(g,'#5a2116');for(let r=0;r<8;r++)for(let k=-1;k<9;k++){const x=k*32+(r%2)*16,y=r*32;g.fillStyle=pick(['#a4492f','#b25536','#93402a']);g.beginPath();g.moveTo(x+1,y);g.lineTo(x+31,y);g.lineTo(x+31,y+20);g.arc(x+16,y+20,15,0,Math.PI);g.closePath();g.fill()}noise(g,1200)},
g=>metal(g,'#5d676e'),
];
const crateDraw=[
g=>{planks(g,['#a8743c','#9a6a35','#b28047'],6,true);g.strokeStyle='#6f4a22';g.lineWidth=26;g.strokeRect(13,13,230,230);g.lineWidth=20;g.beginPath();g.moveTo(26,230);g.lineTo(230,26);g.stroke();
for(const x of [14,242])for(const y of [14,242]){fill(g,'#30343a',x-7,y-7,14,14)}noise(g)},
g=>{planks(g,['#7c5a34','#8b663b'],7);g.textAlign='center';g.font='800 24px sans-serif';g.fillStyle='#1c1f22c0';g.fillText('ГРУЗ • НЕ КАНТОВАТЬ',128,135);noise(g);stains(g,5,'rgba(30,20,10,.3)')},
g=>{metal(g,'#39434a');g.strokeStyle='#15191c';g.lineWidth=18;g.strokeRect(9,9,238,238);for(let x=18;x<240;x+=32){g.fillStyle='#ffab1a';g.beginPath();g.moveTo(x,206);g.lineTo(x+16,206);g.lineTo(x+32,232);g.lineTo(x+16,232);g.fill()}},
];
const floorDraw={
cobble:g=>{fill(g,'#59534a');for(let r=0;r<8;r++)for(let k=-1;k<8;k++){const x=k*36.57+(r%2)*18+18,y=r*32+16,c=pick(['#a69d8c','#968d7d','#b5ab98','#8d8577']);
for(const dx of [0,256,-256]){g.fillStyle=c;g.beginPath();g.ellipse(x+dx,y,16,13.5,0,0,7);g.fill();g.fillStyle='#ffffff22';g.beginPath();g.ellipse(x+dx-3,y-4,9,6,0,0,7);g.fill()}}noise(g)},
slabs:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){fill(g,pick(['#b9b2a3','#ada697','#c3bcac']),x*64,y*64,64,64);g.strokeStyle='#6d675c';g.lineWidth=2.5;g.strokeRect(x*64,y*64,64,64)}noise(g,4000);stains(g,5,'rgba(60,55,40,.25)');crack(g,R(40,200),R(20,140))},
plaza:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++)fill(g,(x+y)%2?'#9c826a':'#ab9a80',x*64,y*64,64,64);g.strokeStyle='#5c4c3c';g.lineWidth=3;for(let i=0;i<=256;i+=64){g.strokeRect(i,0,0,256);g.strokeRect(0,i,256,0)}g.strokeStyle='#4a3b2e';g.lineWidth=8;g.strokeRect(0,0,256,256);fill(g,'#c98d2a',118,118,20,20);noise(g,4000);stains(g,6,'rgba(60,45,30,.25)');crack(g,R(40,200),R(20,140))},
asphalt:g=>{fill(g,'#55585c');noise(g,7000);stains(g,6,'rgba(10,10,10,.35)');for(let i=0;i<3;i++)crack(g,R(0,256),R(0,150),8,'#00000099')},
grass:g=>{fill(g,'#6c7a3d');noise(g,3000);stains(g,8,'rgba(120,90,50,.6)');for(let i=0;i<900;i++){g.strokeStyle=pick(['#8aa04c','#55692c','#9fb05c']);g.lineWidth=1.5;const x=R(0,256),y=R(0,256);g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-4,4),y-R(4,11));g.stroke()}},
};
const decalDraw=[
// люк, лужа, листья
g=>{g.fillStyle='#2e3236';g.beginPath();g.arc(128,128,100,0,7);g.fill();g.strokeStyle='#71787e';g.lineWidth=12;g.stroke();g.lineWidth=7;for(let x=68;x<200;x+=30){g.beginPath();g.moveTo(x,68);g.lineTo(x,188);g.stroke()}},
g=>{for(let i=0;i<9;i++){g.fillStyle='rgba(60,95,125,.45)';g.beginPath();g.ellipse(R(80,176),R(90,166),R(35,70),R(22,45),0,0,7);g.fill()}fill(g,'#ffffff55',86,104,60,7)},
g=>{for(let i=0;i<60;i++){g.fillStyle=pick(['#c98a2b','#a55a25','#8d8a2f','#d9ab3a']);g.beginPath();g.ellipse(R(30,226),R(30,226),R(6,11),R(3,6),R(0,6),0,7);g.fill()}},
];
const windowDraw=(frame,shutter,kind)=>g=>{fill(g,'#8f8574',8,0,112,128);fill(g,frame,16,6,96,116);const f=g.createLinearGradient(24,14,104,110);f.addColorStop(0,'#203447');f.addColorStop(.5,'#6f93ad');f.addColorStop(.6,'#2c4358');f.addColorStop(1,'#17232f');fill(g,f,24,14,80,100);
if(kind===1){fill(g,'#e8d9b8',24,14,26,100);fill(g,'#e8d9b8',78,14,26,100)}if(kind===2)fill(g,'#ffcf6a',24,14,80,100);
fill(g,frame,61,14,6,100);fill(g,frame,24,56,80,6);if(shutter){for(const x of [0,106]){fill(g,shutter,x,10,22,108);for(let y=16;y<114;y+=9)fill(g,'#00000045',x+3,y,16,3)}}
if(kind===3){g.strokeStyle='#22262a';g.lineWidth=4;for(let x=34;x<104;x+=17){g.beginPath();g.moveTo(x,14);g.lineTo(x,114);g.stroke()}}fill(g,'#cfc3a8',8,118,112,10)};
const doorDraw=(wood,isMetal)=>g=>{fill(g,'#cfc1a4',8,0,112,192);fill(g,wood,20,12,88,180);g.strokeStyle='#00000070';g.lineWidth=4;
if(isMetal){for(let y=24;y<190;y+=28){fill(g,'#00000040',20,y,88,3);for(const x of [26,98])fill(g,'#c8ced3',x,y+8,4,4)}}else for(const [y,h] of [[24,62],[98,80]])for(const x of [30,68])g.strokeRect(x,y,30,h);
fill(g,'#ffab1a',90,104,10,10);};
const signDraw=[
g=>{fill(g,'#e9dfc6',56,6,144,116);fill(g,'#1c1f22',68,18,120,54);g.textAlign='center';g.fillStyle='#ffab1a';g.font='900 24px sans-serif';g.fillText('РОБОТЫ!',128,53);g.fillStyle='#1c1f22';g.font='800 17px sans-serif';g.fillText('БЕРЕГИ ГРУЗ',128,98)},
g=>{g.strokeStyle='#e8e4da';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(30,70);g.bezierCurveTo(70,10,110,120,150,50);g.lineTo(220,66);g.lineTo(196,46);g.moveTo(220,66);g.lineTo(194,86);g.stroke()},
];

export function skinMap(S,G,at){
const walls=wallDraw.map(d=>lam(tex(d))),roofs=roofDraw.map(d=>lam(tex(d))),crates=crateDraw.map(d=>lam(tex(d)));
const rust=lam(tex(g=>metal(g,'#7d4a33'))),paint=lam(tex(g=>metal(g,'#3f6b45'))),iron=lam(tex(g=>metal(g,'#3a434a')));
const bark=lam(tex(g=>{planks(g,['#6b4a2f','#5c3f28'],9,true);noise(g)}));
const leaf=lam(tex(g=>{fill(g,'#3f6229');for(let i=0;i<700;i++){g.fillStyle=pick(['#5c8a38','#74a344','#48702d','#8db452']);g.beginPath();g.ellipse(R(0,256),R(0,256),R(6,12),R(3,6),R(0,6),0,7);g.fill()}}));
const carved=lam(tex(g=>{bricks(g,['#cfc6b4','#beb4a1','#dbd3c2'],'#8f877a',64,42.67);noise(g)}));
const water=lam(tex(g=>{fill(g,'#3f9fc4');g.strokeStyle='#ffffff70';g.lineWidth=3;for(let i=0;i<40;i++){g.beginPath();g.arc(R(0,256),R(0,256),R(8,26),R(0,3),R(3.5,6));g.stroke()}}));
const sack=lam(tex(g=>{fill(g,'#3a3f44');noise(g);for(let i=0;i<8;i++)crack(g,R(0,256),R(0,200),4,'#ffffff30')}));
const awning=lam(tex(g=>bricks(g,['#c9775a','#b86a4e','#d48768'],'#e8dcc4')));
// плотность рисунка одинаковая на стенах любой высоты: 1 картинка = 3 метра
const scaleUV=(geo,sx,sy)=>{const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*sx,u.getY(i)*sy);u.needsUpdate=true};
S.children.forEach(m=>{if(!m.isMesh)return;const g=m.geometry,p=g.parameters,x=m.position.x,z=m.position.z,cx=Math.floor((x+48)/3),cz=Math.floor((z+48)/3);
if(g.type==='BoxGeometry'){
if(p.width===96){const t=tex(floorDraw.cobble);t.repeat.set(32,32);m.material=lam(t,{color:0xc4c4c4});m.material.normalMap.repeat.set(32,32)}
else if(p.width===3&&p.height>3){scaleUV(g,1,p.height/3);m.material=walls[((cx/3|0)+(cz/3|0)*2)%walls.length]}
else if(p.height===.3)m.material=roofs[((cx/3|0)+(cz/3|0))%3?0:1];
else if(p.height===1.3||p.width===1.4&&p.height===1)m.material=crates[(cx+cz*2)%crates.length];
else if(p.height===.6||p.height===.15){scaleUV(g,p.width/3,p.height===.6?.25:.1);m.material=p.height===.6?awning:roofs[0]}}
else if(g.type==='CylinderGeometry'){const r=p.radiusTop;
if(r===.4)m.material=(cx+cz)%2?rust:paint;else if(r===.08)m.material=iron;else if(r===.1)m.material=p.height*m.scale.y<1?rust:bark;else if(r===1.3)m.material=water;else m.material=carved}
else if(g.type==='DodecahedronGeometry')m.material=p.radius>.5?leaf:sack});

// пол: разные покрытия по зонам
const wallAt=(x,z)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>!G[z+j]||G[z+j][x+i]===undefined||G[z+j][x+i]==='#');
const zone=(x,z)=>x>=12&&x<=20&&z>=12&&z<=17?'plaza':(x<6&&z<9)||(x>23&&z>19&&z<27)?'grass':wallAt(x,z)?'slabs':z>=27||(x>=14&&x<=18)?'asphalt':'cobble';
const cells={};G.forEach((r,z)=>r.forEach((t,x)=>{if(t!=='#')(cells[zone(x,z)]||=[]).push([x,z])}));
const flat=(w)=>new THREE.PlaneGeometry(w,w).rotateX(-Math.PI/2),o=new THREE.Object3D();
function many(geo,m,list,y,place){if(!list.length)return;const q=new THREE.InstancedMesh(geo,m,list.length);list.forEach((c,i)=>{o.position.set(at(c[0]),y,at(c[1]));o.rotation.set(0,0,0);if(place)place(c);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.receiveShadow=true;S.add(q)}
for(const k in cells)many(flat(3),lam(tex(floorDraw[k]),{color:0xc4c4c4}),cells[k],.012);
details(S,G,at);
const open=Object.values(cells).flat().filter(([x,z])=>G[z][x]==='.');
decalDraw.forEach((d,k)=>many(flat([1.3,2.6,2.4][k]),new THREE.MeshLambertMaterial({map:wrap(canvas(256,256,d)),transparent:true,depthWrite:false}),open.filter(([x,z])=>(x*13+z*29+k*5)%[37,31,9][k]===0),.02+k*.003,
([x,z])=>{o.position.x+=((x*7+z)%5-2)*.25;o.position.z+=((z*5+x)%5-2)*.25;o.rotation.y=x+z*3}));
}

// окна, двери и плакаты на стенах
const flatMat=(draw,w,h)=>{const c=canvas(w*2,h*2,g=>{g.scale(2,2);draw(g);g.globalCompositeOperation='source-atop';g.globalAlpha=.35;g.drawImage(grain(),0,0,w,h)});return lam(new THREE.CanvasTexture(c),{transparent:true,specular:0x333333},3,30)};
export const makeWindows=()=>[['#efe6d2','#2f6f6a',0],['#e4d8bd','#7a3b2a',1],['#efe6d2','#3d5a80',2],['#d8d2c4',null,3],['#5a4636','#6f7f46',0],['#efe6d2',null,1]].map(a=>flatMat(windowDraw(...a),128,128));
export const makeDoors=()=>[['#5a371d',0],['#2f5450',0],['#4b555e',1]].map(a=>flatMat(doorDraw(...a),128,192));
export const makeSigns=()=>signDraw.map(d=>flatMat(d,256,128));

// цоколи, карнизы, подоконники и мягкая тень там, где стена встречает землю
function details(S,G,at){
const stone=lam(tex(g=>{fill(g,'#9d968a');noise(g,4000);g.strokeStyle='#55504a';g.lineWidth=3;for(let x=0;x<=256;x+=85)g.strokeRect(x,0,0,256);stains(g,6,'rgba(40,35,25,.35)')}));
const shade=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:new THREE.CanvasTexture(canvas(8,64,g=>{const f=g.createLinearGradient(0,0,0,64);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=f;g.fillRect(0,0,8,64)}))});
const o=new THREE.Object3D();
function many(geo,m,list){if(!list.length)return;const q=new THREE.InstancedMesh(geo,m,list.length);list.forEach(([x,y,z,r],i)=>{o.position.set(x,y,z);o.rotation.set(0,r,0);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.receiveShadow=true;S.add(q)}
const base=[],top=[],low=[],foot=[];
const tall={};S.children.forEach(m=>{const p=m.isMesh&&m.geometry.parameters;if(p&&p.width===3&&p.height>3)tall[Math.floor((m.position.x+48)/3)+','+Math.floor((m.position.z+48)/3)]=p.height});
for(const k in tall){const [x,z]=k.split(',').map(Number);for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
if(!G[z+j]||G[z+j][x+i]===undefined||G[z+j][x+i]==='#')continue;const r=Math.atan2(i,j),px=at(x)+i*1.5,pz=at(z)+j*1.5;
base.push([px+i*.04,.25,pz+j*.04,r]);top.push([px+i*.12,tall[k]-.12,pz+j*.12,r]);low.push([px+i*.1,.46,pz+j*.1,r]);foot.push([px+i*.55,.03,pz+j*.55,r])}}
many(new THREE.BoxGeometry(3.02,.5,.12),stone,base);many(new THREE.BoxGeometry(3.3,.2,.3),stone,top);
many(new THREE.PlaneGeometry(3,.9),shade,low.map(([x,y,z,r])=>[x,y+.5,z,r]));
many(new THREE.PlaneGeometry(3,1.1).rotateX(-Math.PI/2),shade.clone(),foot.map(([x,y,z,r])=>[x,y,z,r+Math.PI]));
const sill=[],head=[];S.children.forEach(m=>{const p=m.isMesh&&m.geometry.parameters;if(!p||p.width!==1.4||p.height!==1.5||m.geometry.type!=='PlaneGeometry')return;
const r=m.rotation.y,x=m.position.x+Math.sin(r)*.08,z=m.position.z+Math.cos(r)*.08;sill.push([x,m.position.y-.72,z,r]);head.push([x,m.position.y+.74,z,r])});
many(new THREE.BoxGeometry(1.45,.11,.24),stone,sill);many(new THREE.BoxGeometry(1.35,.14,.16),stone,head)}
