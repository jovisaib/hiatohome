// Sonido: música y efectos grabados con instrumentos reales (bancos de muestras CC0), más un poco de ruido para los derrumbes
let C,sal,mus,mudo=false,fuente;
const datos={},B={};for(const n of['musica','fanfarria','pellizco','golpe'])datos[n]=fetch(n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null);
const no=[0,2,4,7,9,12,14,16,19,21,24];
export function encender(){if(C){C.resume();return}try{C=new (window.AudioContext||window.webkitAudioContext)}catch{return}
  sal=C.createGain();sal.gain.value=mudo?0:.85;const k=C.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=5;sal.connect(k).connect(C.destination);mus=C.createGain();mus.gain.value=.62;mus.connect(sal);
  for(const n in datos)datos[n].then(d=>d&&C.decodeAudioData(d)).then(b=>{if(!b)return;B[n]=b;if(n==='musica')musica()}).catch(()=>{})}
export function silenciar(v){mudo=v;if(sal)sal.gain.setTargetAtTime(v?0:.85,C.currentTime,.05)}
export function pausar(v){if(C)v?C.suspend():C.resume()}
// el archivo lleva medio segundo de más por cada lado; el bucle de 80 s salta entre dos puntos idénticos
function musica(){fuente=C.createBufferSource();fuente.buffer=B.musica;fuente.loop=true;fuente.loopStart=.5;fuente.loopEnd=80.5;fuente.connect(mus);fuente.start(C.currentTime+.02,.5)}
const toca=(n,v,r=1,dur)=>{if(!B[n])return;const s=C.createBufferSource(),g=C.createGain();s.buffer=B[n];s.playbackRate.value=r;g.gain.value=v;s.connect(g).connect(sal);s.start();if(dur){g.gain.setTargetAtTime(0,C.currentTime+dur,.05);s.stop(C.currentTime+dur+.4)}};
let buf;const ruido=(t,d,v,f,q=1)=>{if(!buf){buf=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=C.createBufferSource(),g=C.createGain(),b=C.createBiquadFilter();s.buffer=buf;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(.0008,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(sal);s.start(t,Math.random()*.9);s.stop(t+d)};
let ult=0,esc=0;
export function pop(rel,D){if(!C||C.currentTime-ult<.05)return;const t=C.currentTime;esc=t-ult<.7?(esc+1)%no.length:0;ult=t;const b=2-Math.min(19,Math.log10(D*20)*6);toca('pellizco',.3+.12*Math.random(),2**((Math.round(b/12)*12+no[esc])/12));if(rel>.4)toca('golpe',.35*rel,1.5,.18)}
export function golpe(f){if(C)toca('golpe',.75*f,1.15)}
export function derrumbe(f){if(!C)return;const t=C.currentTime;ruido(t,1.1,.5*f,170,.6);ruido(t+.05,.6,.12*f,900,.7);toca('golpe',.6*f,.75)}
export function fanfarria(){if(!C)return;const t=C.currentTime;mus.gain.setTargetAtTime(.34,t,.05);mus.gain.setTargetAtTime(.62,t+1.3,.4);toca('fanfarria',.6)}
