// Небо, солнце и облака. Всё рисуется кодом, тумана нет
export const SUN=new THREE.Vector3(.52,.62,-.46).normalize();

// бесшовный шум для облаков
function noiseTex(){const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),img=g.createImageData(S,S),v=new Float32Array(S*S);
for(let cells=4,amp=.5;cells<=128;cells*=2,amp*=.55){const grid=[...Array(cells*cells)].map(Math.random),k=S/cells;
for(let y=0;y<S;y++)for(let x=0;x<S;x++){const gx=x/k,gy=y/k,i=gx|0,j=gy|0,fx=gx-i,fy=gy-j,s=fx*fx*(3-2*fx),t=fy*fy*(3-2*fy),at=(a,b)=>grid[(b%cells)*cells+a%cells];
v[y*S+x]+=amp*((at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t)}}
let min=9,max=0;for(const n of v){min=Math.min(min,n);max=Math.max(max,n)}
for(let i=0;i<S*S;i++){const n=(v[i]-min)/(max-min)*255;img.data.set([n,n,n,255],i*4)}
g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}

export function createSky(S){
const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
uniforms:{noise:{value:noiseTex()},time:{value:0},sun:{value:SUN}},
vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform sampler2D noise;uniform float time;uniform vec3 sun;varying vec3 d;
void main(){vec3 v=normalize(d);float h=max(v.y,0.);
vec3 col=mix(vec3(.74,.85,.95),vec3(.36,.6,.9),smoothstep(0.,.3,h));col=mix(col,vec3(.13,.34,.72),smoothstep(.3,1.,h));
float s=max(dot(v,sun),0.);
col+=vec3(1.,.82,.5)*(pow(s,8.)*.18+pow(s,90.)*.5);
col=mix(col,vec3(1.,.98,.9),smoothstep(.9991,.99945,s));
if(v.y>0.){vec2 uv=v.xz/(v.y+.18)*.22+vec2(time*.0035,time*.0012);
float n=texture2D(noise,uv).r*.68+texture2D(noise,uv*2.7-vec2(time*.004,0.)).r*.32;
float a=smoothstep(.5,.74,n)*smoothstep(.02,.16,v.y);
float lit=texture2D(noise,uv+sun.xz*.025).r*.68+texture2D(noise,(uv+sun.xz*.025)*2.7-vec2(time*.004,0.)).r*.32;
vec3 cloud=mix(vec3(.66,.72,.82),vec3(1.,.98,.95),clamp(.6+(n-lit)*5.,0.,1.));cloud+=vec3(.3,.2,.08)*pow(s,12.);
col=mix(col,cloud,a*.95);}
gl_FragColor=vec4(col,1.);}`});
const dome=new THREE.Mesh(new THREE.SphereGeometry(150,32,16),m);dome.renderOrder=-1;dome.frustumCulled=false;S.add(dome);
return dome}
