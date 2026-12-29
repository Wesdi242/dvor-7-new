// Звуки выстрелов и перезарядки. Если в папке sounds лежит запись
// (pistol.mp3, rifle.mp3, sniper.mp3, robot.mp3, reload.mp3), играет она, иначе звук собирается кодом
const FILES=['pistol','rifle','sniper','robot','reload'];

export function createSounds(getCtx,volume,camera){
let ac=null,master,echo,noiseBuf;const samples={};

function setup(){const c=getCtx();if(!c)return false;if(c===ac)return true;ac=c;
master=ac.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=6;master.connect(ac.destination);
noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const n=noiseBuf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
// эхо двора: затухающий шум вместо записи помещения
const ir=ac.createBuffer(2,ac.sampleRate*1.4|0,ac.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let last=0;
for(let i=0;i<d.length;i++){last+=(Math.random()*2-1-last)*.25;d[i]=last*Math.pow(1-i/d.length,3.5)}}
echo=ac.createConvolver();echo.buffer=ir;const wet=ac.createGain();wet.gain.value=.7;echo.connect(wet).connect(master);
for(const name of FILES)fetch(`sounds/${name}.mp3`).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&ac.decodeAudioData(b)).then(b=>{if(b)samples[name]=b}).catch(()=>{});
return true}

// выход для одного звука: дальние тише, глуше и слышны со своей стороны
function output(from,send){const out=ac.createGain();let gain=volume(),far=0;
let end=out;
if(from){const dx=from.x-camera.position.x,dz=from.z-camera.position.z,d=Math.hypot(dx,dz),yaw=camera.rotation.y;far=d;gain*=1/(1+d/9);
const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=14000/(1+d/10);out.connect(low);end=low;
if(ac.createStereoPanner){const pan=ac.createStereoPanner();pan.pan.value=Math.max(-.9,Math.min(.9,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(d||1)));low.connect(pan);end=pan}}
out.gain.value=gain;end.connect(master);
if(send){const s=ac.createGain();s.gain.value=Math.min(1,send*(1+far/30));end.connect(s).connect(echo)}
return out}

function envelope(out,src,vol,dur,at){const g=ac.createGain();g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+.002);g.gain.exponentialRampToValueAtTime(.001,at+dur);src.connect(g).connect(out)}
// слой шума через фильтр
function hiss(out,type,freq,q,vol,dur,at,freqEnd){const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,at);
if(freqEnd)f.frequency.exponentialRampToValueAtTime(freqEnd,at+dur);s.connect(f);envelope(out,f,vol,dur,at);s.start(at,Math.random());s.stop(at+dur+.02)}
// слой тона с падающей высотой
function thump(out,type,a,b,vol,dur,at){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(a,at);o.frequency.exponentialRampToValueAtTime(b,at+dur);envelope(out,o,vol,dur,at);o.start(at);o.stop(at+dur+.02)}
const click=(out,at,freq,vol)=>{hiss(out,'bandpass',freq,6,vol,.035,at);thump(out,'square',freq/4,freq/8,vol*.15,.025,at)};

const SYNTH={
pistol(o,t,p){hiss(o,'highpass',2500*p,.7,.9,.035,t);hiss(o,'bandpass',1500*p,.9,1.1,.12,t,600);thump(o,'sine',260*p,70,.8,.09,t)},
rifle(o,t,p){hiss(o,'highpass',1800*p,.7,.8,.03,t);hiss(o,'lowpass',4200*p,.8,1,.17,t,500);thump(o,'sine',150*p,45,1.1,.14,t);thump(o,'sawtooth',95*p,50,.3,.08,t)},
sniper(o,t,p){hiss(o,'highpass',3000*p,.7,1.2,.05,t);hiss(o,'lowpass',3200*p,.8,1.4,.55,t,180);thump(o,'sine',110*p,28,1.5,.45,t);hiss(o,'bandpass',700*p,1.2,.6,.3,t+.02);
click(o,t+.55,2600,.4);click(o,t+.75,1700,.5)},
robot(o,t,p){hiss(o,'highpass',2000,.7,.4,.03,t);thump(o,'sawtooth',1500*p,220,.35,.14,t);thump(o,'square',700*p,110,.2,.11,t);hiss(o,'bandpass',900,2,.5,.1,t,300)},
};
const ECHO={pistol:.25,rifle:.3,sniper:.75,robot:.2};

function play(name,out,at,pitch){const s=ac.createBufferSource();s.buffer=samples[name];s.playbackRate.value=pitch;s.connect(out);s.start(at)}

return {
preload:setup,
shot(name,from){if(!setup())return;const o=output(from,ECHO[name]),t=ac.currentTime,pitch=.95+Math.random()*.1;
if(samples[name])play(name,o,t,pitch);else SYNTH[name](o,t,pitch)},
// три щелчка: вынуть магазин, вставить, передёрнуть затвор
reload(name){if(!setup())return;const o=output(null,0),t=ac.currentTime;
if(samples.reload){play('reload',o,t,1);return}
const f=name==='sniper'?.75:name==='pistol'?1.25:1;
click(o,t+.2,1800*f,.5);hiss(o,'bandpass',900*f,2,.25,.12,t+.24);click(o,t+.82,1300*f,.8);click(o,t+1.12,2800*f,.6);click(o,t+1.2,2100*f,.7)}}}
