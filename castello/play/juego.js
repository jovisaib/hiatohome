// La Gran Gaiata — motor del juego
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {crearModelos,naranjaReal} from './modelos.js';
import {crearCiudad,bordeE} from './ciudad.js';
import * as S from './sonido.js';
import {t as tr,EN,local} from './idioma.js';
const $=i=>document.getElementById(i),{min,max,abs,sin,cos,PI,hypot,floor,round,random}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const movil=matchMedia('(pointer:coarse)').matches,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sem=20260322;const R=()=>(sem=sem*16807%2147483647)/2147483647,ent=(a,b)=>a+(b-a)*R();
const META=140,D0=.06;
// ---------- niveles: diámetro, título, pista
const NIV=[[.06,'La Plaza Mayor a ras de suelo','Pega chinchetas, monedas, aceitunas y botones.'],[.2,'Hora del almuerzo','Ya caben naranjas, tazas, limones y azulejos.'],[.6,'De tardeo por la plaza','A por balones, maletas, palomas y cajas.'],[1.7,'Que corra la gente','Ahora caen sillas, motos, bancos y peatones.'],[4.5,'Atasco en el centro','Coches, naranjos, quioscos y contenedores.'],[12,'Adiós, TRAM','Autobuses, plataneros, el ficus y las primeras casas.'],[28,'Reforma integral','Manzanas enteras. El Fadrí empieza a temblar.'],[65,'Media Plana a cuestas','Del Ribalta al Lledó: barrios enteros, universidad y polígonos.'],[140,'La gaiata más grande del mundo','']];
// ---------- objetos: id -> [nombre, escala, opciones]
const NOM={chincheta:'Chincheta',moneda:'Moneda de un euro',boton:'Botón',aceituna:'Aceituna rellena',cacau:'Cacau del collaret',chapa:'Chapa',dado:'Dado',domino:'Ficha de dominó',caramelo:'Caramelo de la cabalgata',peon:'Peón',caballo:'Caballo de ajedrez',rey:'Rey de ajedrez',mechero:'Mechero',tabaco:'Paquete de tabaco',lichi:'Lichi',limon:'Limón',lima:'Lima',kiwi:'Kiwi',manzana:'Manzana',cebolla:'Cebolla',naranja:'Naranja de la Plana',pelota:'Pelota',granada:'Granada',aguacate:'Aguacate',taza:'Taza de café con leche',plato:'Platito',tetera:'Tetera',croissant:'Cruasán',pan:'Panecillo',cuchara:'Cuchara de madera',azulejo:'Azulejo de l’Alcora',gafas:'Gafas redondas',gafasol:'Gafas de sol',relojb:'Reloj de bolsillo',reloj:'Reloj digital',bombilla:'Bombilla',destornillador:'Destornillador',lupa:'Lupa',grapadora:'Grapadora',raton:'Ratonera',camara:'Cámara de fotos',copa:'Copa',vino:'Botella de vino',cava:'Botella de cava',platanos:'Plátanos',pato:'Pato de goma',despertador:'Despertador',limpiador:'Limpiasuelos',zapato:'Zapatilla',mando:'Mando de consola',tartaz:'Tarta de zanahoria',tartaf:'Tarta de fresa',rata:'Rata',paloma:'Paloma',balon:'Balón',maceta:'Maceta',caballoe:'Caballito de mármol',jarron:'Jarrón',ukelele:'Ukelele',regadera:'Regadera',diana:'Diana',cajap:'Caja de plástico',caja:'Caja de cartón',cono:'Cono',gnomo:'Gnomo de jardín',busto:'Busto romano',radio:'Radiocasete',portatil:'Portátil viejo',tele:'Televisor',caja_reg:'Caja registradora',butano:'Bombona de butano',bolsa:'Bolsa de basura',neumatico:'Neumático',maleta:'Maleta',mojado:'Suelo mojado',boca:'Boca de riego',arqueta:'Tapa de alcantarilla',papelera:'Papelera',silla:'Silla de plástico',planta:'Planta',barrica:'Barrica',aire:'Aire acondicionado',jardinera:'Jardinera',jardinera2:'Jardinera',pizarra:'Pizarra de menú',armario:'Armario eléctrico',banco:'Banco antiguo',bancoM:'Banco',patinete:'Patinete',bici:'Bicicleta',moto:'Moto',mesa:'Mesa de terraza',sombrilla:'Sombrilla',barrera:'Barrera de hormigón',carrito:'Carrito de café',estatua:'Estatua',farola:'Farola antigua',farolaM:'Farola',semaforo:'Semáforo',stop:'Señal de stop',ceda:'Ceda el paso',persona1:'Vecina',persona2:'Oficinista',persona4:'Turista',persona5:'Vecino',persona6:'Corredor',gaiateta:'Gaiateta',parada:'Parada de fruta',parada2:'Parada de fruta',contV:'Contenedor de vidrio',contA:'Contenedor de envases',contB:'Contenedor de papel',contG:'Contenedor',utilitario:'Coche',taxi:'Taxi',furgo:'Furgoneta',coche:'Deportivo',cochef:'Coche con funda',marquesina:'Marquesina',quiosco:'Quiosco',naranjo:'Naranjo',olivo:'Olivo',palmera:'Palmera',platanero:'Platanero',platanero2:'Platanero',autobus:'Autobús',tram:'TRAM',gaiata:'Gaiata de sector',gaiatota:'Gaiata monumental',ficus:'Ficus de Maria Agustina',taronger:'Naranjo de la huerta',pi:'Pino del Pinar',gavina:'Gaviota',gato:'Gato',perro:'Perro',todocamino:'Todocamino',farola4:'Farola de forja',lafarola:'La Farola',font:'Fuente',portic:'Porche de Santa Clara',esteles:'Estelas de Santa Clara',grada:'Gradas',mastil:'Mástil de luz'};
const ESC={mando:.55,coche:1,boca:.95};const PATAS=new Set(['mesa','silla','sombrilla','marquesina','bici','parada','parada2','bancoM','portic']);
const TRONCO={naranjo:.2,olivo:.35,palmera:.3,platanero:.3,platanero2:.26,ficus:1.3,farola:.2,farolaM:.15,semaforo:.12,stop:.08,ceda:.08,taronger:.2,pi:.35,farola4:.3};
// ---------- carga con progreso real
const TXN=['suelo','asfalto','cesped','teja','terrazo','corteza','palmera','losa','sillar','mao'];
const LISTA=[['city.json',5.6],['mask.png',.3],['mask2.png',.6],['locales.json',.01],['cielo.webp',.3],['objetos.json',9],['locales_d.webp',.44],['locales_n.webp',.06],['liso_d.webp',.1],['orto_c.webp',3.2],['orto_g.webp',3.2],...TXN.flatMap(n=>[[n+'_d.webp',.2],[n+'_n.webp',.08]]),...[0,1,2,3,4,5,6,7,8,9,10].flatMap(t=>['d','n','r'].map(k=>[`f${t}_${k}.webp`,.07])),['hojaA.webp',.1],['hojaC.webp',.12]];
const tot=LISTA.reduce((s,a)=>s+a[1],0);let car=0;const barra=$('bar').firstChild;const avanza=v=>{car+=v;barra.style.width=min(100,car/tot*100)+'%'};
const baja=async(u,w)=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const L=[];let n=0,p=0;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;const q=min(w,n/1048576);avanza(q-p);p=q}avanza(w-p);return new Blob(L)};
const imagen=b=>new Promise((s,e)=>{const i=new Image;i.onload=()=>s(i);i.onerror=e;i.src=URL.createObjectURL(b)});
const lienzoC=$('c');const ren=new T.WebGLRenderer({canvas:lienzoC,antialias:true,powerPreference:'high-performance'});
let pr=min(devicePixelRatio||1,movil?1.5:1.75);ren.setPixelRatio(pr);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const esc=new T.Scene,cam=new T.PerspectiveCamera(55,1,.01,6000);esc.fog=new T.Fog(0xcfe2ec,350,3200);
const ajusta=()=>{ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?68:55;cam.updateProjectionMatrix()};addEventListener('resize',ajusta);ajusta();
const sol=new T.DirectionalLight(0xfff0d6,3.1);sol.castShadow=true;sol.shadow.mapSize.set(movil?1024:2048,movil?1024:2048);sol.shadow.bias=-.0004;esc.add(sol,sol.target);const DSOL=new T.Vector3(-.5,.74,.45).normalize();
esc.add(new T.HemisphereLight(0xe6f0ff,0xd8c3a4,1.25));
// ---------- estado
const G={D:D0,x:0,z:0,vx:0,vz:0,yaw:0,pit:.36,t:0,n:0,ne:0,niv:0,on:false,fin:false,libre:false,golpe:0,imp:0,sinCoger:0,salto:0,vy:0,cdist:1};
const tipos={},obj=[],mov=[];let CI,DAT,mask,mask2,mw,mh,mw2,mh2,bola,nucleo,gr;const q1=new T.Quaternion,v1=new T.Vector3,v2=new T.Vector3,v3=new T.Vector3,m1=new T.Matrix4,UNO=new T.Vector3(1,1,1),ARR=new T.Vector3(0,1,0);
const celda=(x,z)=>{const c=DAT.c;let i=floor((x-c[0])*2),j=floor((z-c[1])*2);if(i>=0&&j>=0&&i<mw&&j<mh)return mask[j*mw+i];i=floor((x-DAT.b[0])*.5);j=floor((z-DAT.b[1])*.5);return i<0||j<0||i>=mw2||j>=mh2?1:mask2[j*mw2+i]}; // bits: 1 edificio o mar, 2 calzada, 4 verde
const libre=(x,z,r,no=1)=>{if(celda(x,z)&no)return false;for(let k=0;k<8;k++)if(celda(x+cos(k*.785)*r,z+sin(k*.785)*r)&no)return false;return true};
// ---------- tipos instanciados
const CAPA=movil?65:92,CAPP=movil?60:110;
function tipo(id,pr0,s=1){const b=new T.Box3;for(const p of pr0){p.geometry.computeBoundingBox();b.union(p.geometry.boundingBox)}const c=b.getCenter(new T.Vector3),t=b.getSize(new T.Vector3).multiplyScalar(s);
  const prims=pr0.map(p=>{const g=p.geometry.clone();g.translate(-c.x,-c.y,-c.z);if(s!==1)g.scale(s,s,s);return{g,m:p.material,tinte:p.tinte}});
  const mx=max(t.x,t.y,t.z),f=v=>max(v,mx*.25);tipos[id]={id,prims,w:t.x,h:t.y,d:t.z,tam:Math.cbrt(f(t.x)*f(t.y)*f(t.z)),mx,n:0,L:[],per:id.startsWith('persona')};return tipos[id]}
const matPintura=m=>{m=m.clone();m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','float mk=diffuseColor.a;diffuseColor.a=1.;\n#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)\ndiffuseColor.rgb*=mix(vec3(1.),vColor.rgb,mk);\n#endif')};return m};
const matPersona=m=>{m=m.clone();m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aF;').replace('#include <begin_vertex>',`vec3 transformed=position;{float H=1.72;float f=position.y/H+.5;float sd=position.x>0.?1.:-1.;float w=sin(aF)*step(-50.,aF);
  if(abs(position.x)>.17&&f>.38&&f<.84){float a=-w*sd*.42*smoothstep(.84,.7,f);float y=transformed.y-.3*H,z=transformed.z;transformed.y=.3*H+y*cos(a)-z*sin(a);transformed.z=y*sin(a)+z*cos(a);}
  else if(f<.5){float k=smoothstep(.52,.44,f);if(f<.27){float b=max(0.,cos(aF)*sd)*.95*smoothstep(.29,.22,f);float y=transformed.y+.23*H,z=transformed.z;transformed.y=-.23*H+y*cos(b)+z*sin(b);transformed.z=-y*sin(b)*-1.+z*cos(b);}
  float a=w*sd*.4*k;float y=transformed.y-.02*H,z=transformed.z;transformed.y=.02*H+y*cos(a)-z*sin(a);transformed.z=y*sin(a)+z*cos(a);}}`)};return m};
function montar(){for(const t of Object.values(tipos)){t.cap=max(1,t.L.length);const colores=t.prims.some(p=>p.tinte);t.im=[];t.ap=[];
    t.capP=min(CAPP,t.cap);const fz=t.per?new T.InstancedBufferAttribute(new Float32Array(t.cap),1):0,fp=t.per?new T.InstancedBufferAttribute(new Float32Array(t.capP),1):0;t.fz=fz;
    for(const p of t.prims){const mat=t.per?(p.mp=matPersona(p.m)):p.m;const mk=(cap,g)=>{const im=new T.InstancedMesh(g,mat,cap);im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.count=0;if(p.tinte)im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);return im};
      let g=p.g,h=p.g;if(t.per){g=p.g.clone();g.setAttribute('aF',fz);h=p.g.clone();h.setAttribute('aF',fp)}
      const a=mk(t.cap,g);esc.add(a);t.im.push(a);const b=mk(t.capP,h);bola.add(b);t.ap.push(b)}
    t.peg=[]}}
const CLASES=[[.35,1.5],[3,10],[1e9,48]],rejas=CLASES.map(()=>new Map);const CARR=[0xf4f4f2,0xf4f4f2,0xb9bec3,0x2b2f34,0x8a1c22,0x1f4f86,0x6d7378,0xd7d2c4,0x3f5f4a,0xe8e8e6];
function poner(id,x,z,o={}){const t=tipos[id];if(!t)return null;const s=o.s||1,y=(o.y||0)+(o.tumba?min(t.w,t.d)*s/2:t.h*s/2);const e={t,x,y,z,s,yaw:o.yaw??ent(0,6.283),tam:t.tam*s,mx:t.mx*s,hw:t.w*s/2,hh:t.h*s/2,hd:t.d*s/2,vivo:true,nombre:o.nombre,M:new Float32Array(16),f:ent(0,6),mv:o.mv,kids:null};
  if(o.tumba){q1.setFromEuler(new T.Euler(PI/2,0,e.yaw,'YXZ'));e.hh=t.d*s/2}else q1.setFromAxisAngle(ARR,e.yaw);const tr=TRONCO[id];if(tr){e.cw=e.cd=tr}else{e.cw=e.hw;e.cd=e.hd}
  if(t.prims.some(p=>p.tinte))e.c=new T.Color(o.c??CARR[floor(R()*CARR.length)]);
  m1.compose(v1.set(x,y,z),q1,v2.set(s,s,s)).toArray(e.M);e.i=obj.length;obj.push(e);t.L.push(e);if(e.mv)mov.push(e);else{const k=e.tam<.35?0:e.tam<3?1:2,c=CLASES[k][1],K=floor(x/c)*8192+floor(z/c);(rejas[k].get(K)||rejas[k].set(K,[]).get(K)).push(e)}return e}
const CERC=[];function cercanos(x,z,r){CERC.length=0;for(let k=0;k<3;k++){const c=CLASES[k][1];if(k===0&&G.D>25)continue;if(k===1&&G.D>220)continue;const m=r+(k===2?9:k?2:.4);const a=floor((x-m)/c),b=floor((x+m)/c),d=floor((z-m)/c),e=floor((z+m)/c);if((b-a)*(e-d)>6000)continue;for(let i=a;i<=b;i++)for(let j=d;j<=e;j++){const l=rejas[k].get(i*8192+j);if(l)for(const o of l)if(o.vivo)CERC.push(o)}}return CERC}
// ---------- colocación de objetos
const INI={x:20,z:14};
const ocupado=[];const hueco=(x,z,r)=>{for(const o of ocupado)if((o[0]-x)**2+(o[1]-z)**2<(o[2]+r)**2)return false;return true};
function busca(r0,r1,rad,no=3,pat=60){for(let i=0;i<pat;i++){const a=ent(0,6.283),r=r0+(r1-r0)*R()**.8,x=INI.x+cos(a)*r,z=INI.z+sin(a)*r;if(libre(x,z,rad,no)&&hueco(x,z,rad)){return[x,z]}}return null}
function patron(ids,n,r0,r1,no=3){ // colocaciones con intención: filas, corros, cuadrículas, espirales y sueltos
  let q=0,seg=0;while(q<n&&seg++<n*3){const id=ids[floor(R()*ids.length)],t=tipos[id];if(!t)continue;const p=busca(r0,r1,max(.05,t.mx*1.5),no);if(!p)continue;const k=R(),e=t.mx*1.35,a=ent(0,6.283),c=cos(a),s=sin(a);const L=[];
    if(k<.2)for(let i=0;i<6;i++)L.push([p[0]+c*i*e,p[1]+s*i*e,a]);else if(k<.34){const m=7,r=e*m/6.283*1.15;for(let i=0;i<m;i++)L.push([p[0]+cos(i/m*6.283)*r,p[1]+sin(i/m*6.283)*r,-i/m*6.283])}
    else if(k<.44)for(let i=0;i<9;i++){const u=(i%3-1)*e,v=(floor(i/3)-1)*e;L.push([p[0]+c*u-s*v,p[1]+s*u+c*v,a])}else if(k<.52)for(let i=0;i<8;i++){const r=e*(.6+i*.28);L.push([p[0]+cos(i*1.1)*r,p[1]+sin(i*1.1)*r,i])}else L.push([p[0],p[1],a]);
    for(const l of L){if(q>=n)break;if(!libre(l[0],l[1],t.mx*.5,no)||!hueco(l[0],l[1],t.mx*.4))continue;poner(id,l[0],l[1],{yaw:l[2],s:ent(.92,1.12)});q++}}}
const alF=(x,z)=>{for(let r=0;r<6;r+=.7)for(let k=0;k<8;k++){const a=x+cos(k*.785)*r,b=z+sin(k*.785)*r;if(!(celda(a,b)&3))return[a,b]}return null};
function poblar(){const P=DAT.P,A=['platanero','platanero2'];
  // entorno real: árboles, bancos, papeleras, contenedores, farolas, paradas y fuentes en su sitio
  for(const[x,z,k]of P.tree){if(celda(x,z)&1)continue;const pinar=false;const id=k===3?(R()<.86?A[floor(R()*2)]:'pi'):k===2?'palmera':k===1?'naranjo':pinar?(R()<.75?'pi':'palmera'):R()<.62?A[floor(R()*2)]:R()<.6?'naranjo':R()<.5?'palmera':'olivo';poner(id,x,z,{s:ent(.82,1.2)});ocupado.push([x,z,.5])}
  for(const[x,z]of P.huerta)if(!(celda(x,z)&3))poner('taronger',x+ent(-.5,.5),z+ent(-.5,.5),{s:ent(.8,1.15)});
  ocupado.push([-675,29,46]);poner('ficus',258,-242,{s:1.05});poner('lafarola',-441,-176,{});ocupado.push([-441,-176,3]);// Santa Clara, medida sobre la ortofoto
  {const px=(a,b)=>[-34.1+a*.0895,57.7+b*.0895],fila=(a,b,n,id,gi=0)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz),y=-Math.atan2(dz,dx)+gi;for(let i=0;i<n;i++){const x=a[0]+dx*(i+.5)/n,z=a[1]+dz*(i+.5)/n;poner(id,x,z,{yaw:y,s:id==='portic'?L/n/3.76:1});ocupado.push([x,z,2.4])}};
   fila(px(60,270),px(630,395),14,'portic');fila(px(95,310),px(35,520),5,'portic');fila(px(30,535),px(575,660),13,'portic');fila(px(975,470),px(838,752),7,'grada',PI);
   const c=px(420,478);poner('esteles',c[0],c[1],{yaw:.2,nombre:'Estelas de Santa Clara'});ocupado.push([c[0],c[1],5.5]);
   for(const q of[[705,410],[745,418],[790,430],[835,440],[650,630],[690,640],[735,650],[780,660]])poner('mastil',...px(...q),{yaw:q[1]>500?PI-.2:-.2});for(const q of[[875,485],[915,490],[960,487],[390,420],[370,512],[462,533],[808,670]])poner('jardinera2',...px(...q),{s:1.3})}
  const pon=(l,f)=>{for(const p of l||[]){const q=alF(p[0],p[1]);if(q&&hueco(q[0],q[1],.4))f(q[0],q[1],p)}};
  pon(P.fountain,(x,z)=>{if(libre(x,z,2.6,1)){poner('font',x,z,{s:hypot(x,z)<60?1.25:.8});ocupado.push([x,z,4])}});
  pon(P.bench,(x,z)=>{poner(R()<.85?'bancoM':'banco',x,z);ocupado.push([x,z,1])});pon(P.waste_basket,(x,z)=>poner('papelera',x,z));
  pon(P.waste_disposal,(x,z)=>{poner('contG',x,z);ocupado.push([x,z,1.2])});pon(P.recycling,(x,z)=>{const y=ent(0,6);['contV','contA','contB'].forEach((c,i)=>{const a=x+(i-1)*2.1*cos(y),b=z-(i-1)*2.1*sin(y);if(libre(a,b,.8)&&hueco(a,b,.9)){poner(c,a,b,{yaw:y});ocupado.push([a,b,1])}})});
  pon(P.motorcycle_parking,(x,z)=>{for(let i=0;i<4;i++)if(!(celda(x+i*.9,z)&1))poner('moto',x+i*.9,z,{yaw:.2})});pon(P.bicycle_parking,(x,z)=>{for(let i=0;i<5;i++)if(!(celda(x+i*.6,z)&1))poner('bici',x+i*.6,z,{yaw:.15})});
  pon(P.bus_stop,(x,z)=>{if(libre(x,z,1.4)){poner('marquesina',x,z);ocupado.push([x,z,2.5])}});pon(P.street_lamp,(x,z)=>poner(R()<.5?'farola':'farola4',x,z));pon(P.traffic_signals,(x,z)=>poner('semaforo',x,z));pon(P.stop,(x,z)=>poner('stop',x,z));pon(P.give_way,(x,z)=>poner('ceda',x,z));
  pon(P.artwork,(x,z)=>{const k=R();poner(k<.4?'estatua':k<.7?'caballoe':'busto',x,z,{s:k<.4?ent(1,1.5):k<.7?ent(4,5.5):ent(2,3),nombre:'Escultura'});ocupado.push([x,z,1.5])});
  for(let i=0;i<10;i++){const p=busca(6,60,.5);if(p){poner('farola4',...p);ocupado.push([...p,.6])}}
  // gaiates repartidas
  for(const[a,b]of[[30,60],[40,120],[90,200],[120,260],[150,350],[200,420],[250,500]]){const p=busca(a,b,2.4);if(p){poner('gaiata',...p);ocupado.push([...p,2.5])}}
  {const p=busca(18,45,3)||busca(20,90,3);if(p){poner('gaiatota',...p,{s:.8});ocupado.push([...p,4])}}
  for(let i=0;i<16;i++){const p=busca(6,120,1);if(p){poner('gaiateta',...p);ocupado.push([...p,1])}}
  for(let i=0;i<13;i++){const p=busca(10,240,1.8);if(p){poner('quiosco',...p);ocupado.push([...p,2.2])}}
  // mercado y terrazas con la mesa puesta
  for(let i=0;i<20;i++){const p=busca(5,i<9?26:170,1.7);if(p){const id=i%2?'parada':'parada2';poner(id,...p);ocupado.push([...p,2])}}
  const terraza=(x,z)=>{const y=ent(0,6.28),m=poner('mesa',x,z,{yaw:y});ocupado.push([x,z,1.3]);m.kids=[];const c=['taza','plato','copa','vino','croissant','tetera','cava','camara','gafasol','limon'];for(let i=0;i<3;i++){const a=i*2.1+y;m.kids.push(poner(c[floor(R()*c.length)],x+cos(a)*.2,z+sin(a)*.2,{y:.74}))}if(R()<.45)poner('sombrilla',x+cos(y)*1.1,z-sin(y)*1.1);for(let i=0;i<2;i++){const a=R()*6.28;if(R()<.6&&!(celda(x+cos(a)*1.4,z+sin(a)*1.4)&3))poner('silla',x+cos(a)*1.4,z+sin(a)*1.4)}};
  for(let i=0;i<9;i++){const p=busca(3.5,24,1.3);if(p)terraza(...p)}pon(P.terraza,(x,z)=>{for(let i=0;i<(hypot(x,z)<900?3:1);i++){const a=x+ent(-4,4),b=z+ent(-4,4);if(libre(a,b,1.1)&&hueco(a,b,1.2))terraza(a,b)}});
  // escalera de tamaños alrededor de la salida
  patron(['chincheta','moneda','boton','aceituna','cacau','chapa','dado','caramelo'],260,.25,3.2);patron(['domino','moneda','caramelo','peon','chapa','dado','mechero','aceituna'],240,.7,6);
  patron(['peon','caballo','rey','lichi','mechero','tabaco','relojb','domino'],170,1.2,8);patron(['limon','lima','kiwi','manzana','cebolla','naranja','pelota','granada','bombilla','reloj'],230,1.6,13);
  patron(['taza','plato','azulejo','croissant','pan','gafas','gafasol','naranja','aguacate','cuchara','destornillador','raton','camara','lupa','grapadora'],260,2.5,20);
  patron(['copa','vino','cava','platanos','pato','despertador','limpiador','zapato','mando','tartaz','tartaf','tetera','caballoe'],260,4,34);
  patron(['balon','maceta','jarron','ukelele','regadera','diana','cajap','cono','caballoe'],240,6,55);patron(['caja','gnomo','busto','radio','portatil','tele','caja_reg','cono','balon','cajap'],270,9,85);
  patron(['butano','bolsa','neumatico','maleta','mojado','boca','caja','tele','cono','silla'],300,14,130);patron(['silla','planta','barrica','aire','jardinera','jardinera2','pizarra','armario','patinete'],330,18,230);
  patron(['naranja','limon','manzana','caja','cajap'],200,20,260);patron(['bici','moto','banco','barrera','carrito','jardinera2','patinete','barrica','arqueta'],240,30,420);patron(['cono','barrera','bolsa','caja','butano'],200,60,560);
  patron(['farolaM'],170,40,900);patron(['naranjo','olivo','palmera'],170,60,1100);
  // coches aparcados junto al bordillo y tráfico
  const vias=[];for(const[k,w,one,p]of DAT.R){if(k==='ser'||k==='liv'||k==='unk')continue;const q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);let L=0;for(let i=1;i<q.length;i++)L+=hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);vias.push({k,w,q,L,one});if(k==='mot'||k==='tru'||k==='unc')continue;const lej=hypot(q[0][0],q[0][1]);const pa=lej<750?.4:lej<1500?.2:.09;
    for(let i=1;i<q.length;i++){const[a,b]=[q[i-1],q[i]],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);if(l<8)continue;for(let s=5;s<l-5;s+=5.6)for(const sd of k==='res'?[1]:[-1,1]){if(R()>pa)continue;const o=(w/2-.95)*sd,x=a[0]+dx/l*s-dz/l*o,z=a[1]+dz/l*s+dx/l*o;if(!libre(x,z,1.2,1)||!hueco(x,z,2.4))continue;const r=R();poner(r<.45?'utilitario':r<.7?'todocamino':r<.84?'furgo':r<.9?'taxi':r<.985?'cochef':'coche',x,z,{yaw:Math.atan2(dx,dz)+(sd>0&&!one?0:PI),});ocupado.push([x,z,2.3])}}}
  const ex=new Map,kk=p=>round(p[0]/3)+','+round(p[1]/3);for(const v of vias){for(const[s,p]of[[1,v.q[0]],[-1,v.q.at(-1)]]){const k=kk(p);(ex.get(k)||ex.set(k,[]).get(k)).push([v,s])}}G.ex=ex;G.kk=kk;
  const gord=vias.filter(v=>v.L>45&&v.k!=='res'),fino=vias.filter(v=>v.L>50);for(let i=0;i<130;i++){const v=fino[floor(R()*fino.length)],r=R();const e=poner(r<.45?'utilitario':r<.7?'todocamino':r<.84?'furgo':r<.96?'taxi':'coche',0,0,{mv:'coche'});e.v=v;e.sn=1;e.s0=R()*v.L;e.vel=ent(5,8);e.cv=0}
  for(let i=0;i<24;i++){const v=gord[floor(R()*gord.length)];const e=poner(i%2?'tram':'autobus',0,0,{mv:'coche'});e.v=v;e.sn=1;e.s0=R()*v.L;e.vel=5;e.cv=0}
  // gente, palomas y ratas
  const per=['persona1','persona2','persona4','persona5','persona6'];for(let i=0;i<460;i++){const p=busca(i<60?4:16,i<60?45:i<190?170:i<400?600:1300,.5,3,30);if(p){const e=poner(per[floor(R()*5)],...p,{mv:'gente',s:ent(.93,1.06)});e.vel=ent(.9,1.4);e.ru=e.yaw}}
  for(let i=0;i<130;i++){const p=busca(2,i<50?28:i<100?240:700,.2);if(p){const id=i%9===4?'rata':i%9===6&&i>8?'gato':i%9===8&&i>12?'perro':'paloma';const e=poner(id,...p,{mv:'bicho',s:id==='rata'?1.5:id==='paloma'?1.1:1});e.vel=id==='perro'?.9:id==='gato'?0:.35;e.ru=e.yaw;e.pa=0}}
  for(let i=0;i<0;i++){const x=0,z=0;if(celda(x,z)&3)continue;const e=poner('gavina',x,z,{mv:'bicho',s:1.7});e.vel=.4;e.ru=e.yaw;e.pa=0}
}
// ---------- la bola
function crearBola(M){bola=new T.Group;esc.add(bola);nucleo=naranjaReal();nucleo.rotation.set(.45,0,-.38);bola.add(nucleo);gr=new T.Group;bola.add(gr)}
const edPeg=[];
function pegar(e,cx,cy,cz){const r=G.D/2;v1.set(cx-G.x,cy-bola.position.y,cz-G.z);if(v1.lengthSq()<1e-12)v1.set(0,1,0);v1.normalize();const dst=r*(.97-.09*min(1,G.n/40))+min(e.tam*.16,r*.25);const t=e.t;q1.setFromRotationMatrix(m1.fromArray(e.M));v2.copy(v1).multiplyScalar(dst);
  const inv=bola.quaternion.clone().invert();v2.applyQuaternion(inv);q1.premultiply(inv);m1.compose(v2,q1,v3.setScalar(e.s));const l=t.peg;let k;if(l.length<t.capP){k=l.length;l.push(0)}else{k=t.rot=((t.rot??-1)+1)%t.capP}
  l[k]={d:dst,tam:e.tam,mx:e.mx,m:m1.clone(),c:e.c};for(const im of t.ap){im.count=l.length;im.setMatrixAt(k,m1);im.instanceMatrix.needsUpdate=true;if(im.instanceColor&&e.c){im.setColorAt(k,e.c);im.instanceColor.needsUpdate=true}}
  // rebote visual
  e.vivo=false}
function limpiarPeg(){const r=G.D/2;for(const t of Object.values(tipos)){const l=t.peg;if(!l.length)continue;let ch=false;for(let i=l.length-1;i>=0;i--)if(l[i].d+l[i].mx*.5<r*(G.nu-.03)||l[i].mx<G.D*.016){l[i]=l[l.length-1];l.pop();ch=true}if(ch){t.rot=-1;for(const im of t.ap){l.forEach((a,i)=>{im.setMatrixAt(i,a.m);if(im.instanceColor&&a.c)im.setColorAt(i,a.c)});im.count=l.length;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}}
  for(let i=edPeg.length-1;i>=0;i--){const e=edPeg[i];if(e.d+e.mx*.5<r*(G.nu-.03)||edPeg.length-i>60){gr.remove(e.g);e.g.children.forEach(m=>m.geometry.dispose());edPeg.splice(i,1)}}}
const crecer=(tam,f)=>{G.D=Math.cbrt(G.D**3+f*tam**3)};
let ultN=0;function anuncia(nom,tam){const t=performance.now();if(t-ultN<90)return;ultN=t;const c=$('cog');c.textContent=tr(nom);c.classList.remove('no');clearTimeout(anuncia.k);anuncia.k=setTimeout(()=>c.classList.add('no'),1500)}
function coger(e){if(!e.vivo)return;pegar(e,e.x,e.y,e.z);crecer(e.tam,G.D<.2?.55:G.D<1.7?.72:G.D<4.5?1.5:G.D<12?.24:.3);G.n++;G.sinCoger=0;const rel=e.tam/G.D;S.pop(min(1,rel*1.6),G.D);anuncia(e.nombre||NOM[e.t.id]||e.t.id);if(e.kids)for(const k of e.kids)if(k?.vivo)coger(k);if(rel>.3)G.golpe=max(G.golpe,.35*rel)}
const NEM={fadri:'El Fadrí',concatedral:'Concatedral de Santa María',ajuntament:'Ajuntament de Castelló',mercat:'Mercat Central',casino:'Casino Antic',correus:'Edificio de Correos',teatre:'Teatre Principal',llotja:'Llotja del Cànem',bous:'Plaza de toros',lledo:'Basílica del Lledó',cigonyes:'Casa de les Cigonyes',chillida:'Casa Chillida',alcon:'Casa Alcón',planetari:'Planetari',diputacio:'Diputació de Castelló'};
function cogerEd(e,px,pz){const g=CI.extraer(e);const r=G.D/2;v1.set(e.x-G.x,min(e.h*.5,r)-r*.9,e.z-G.z);v1.y*=.5;v1.normalize();const dst=r*.94+min(e.tam*.12,r*.2);const inv=bola.quaternion.clone().invert();g.position.copy(v1).multiplyScalar(dst).applyQuaternion(inv);
  // el edificio queda de pie sobre la bola, algo torcido
  q1.setFromUnitVectors(ARR,v2.copy(v1).lerp(ARR,.45).normalize());g.quaternion.copy(inv.multiply(q1));gr.add(g);edPeg.push({g,d:dst,mx:e.largo});crecer(e.tam,G.D<28?.075:G.D<70?.16:.34);G.n++;G.ne++;G.sinCoger=0;S.derrumbe(min(1,e.tam/G.D*1.6));anuncia(NEM[e.emb]||e.nombre||(e.tam<5?'Caseta':e.h<11?'Casa de pueblo':e.h<18?'Edificio de viviendas':e.tam>24?'Manzana entera':'Finca de pisos'));G.golpe=max(G.golpe,.5);polvo(e.x,e.z,Math.sqrt(e.area))}
// polvo al arrancar edificios
let pol,pi=0;function crearPolvo(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(226,212,190,.75)');g.addColorStop(1,'rgba(226,212,190,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);pol=[];for(let i=0;i<48;i++){const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));s.visible=false;esc.add(s);pol.push({s,v:0})}}
function polvo(x,z,a){for(let i=0;i<7;i++){const p=pol[pi=(pi+1)%48];p.v=1;p.a=a;p.s.position.set(x+(random()-.5)*a,random()*a*.4,z+(random()-.5)*a);p.s.visible=true}}
// ---------- simulación
const teclas=new Set,ent2={x:0,y:0};
const cajaDist=(e,x,z,s)=>{const c=cos(e.yaw),n=sin(e.yaw),dx=x-e.x,dz=z-e.z,lx=dx*c-dz*n,lz=dx*n+dz*c;const qx=clamp(lx,-e.cw,e.cw),qz=clamp(lz,-e.cd,e.cd);let ex=lx-qx,ez=lz-qz,d=hypot(ex,ez);if(d<1e-9){const a=e.cw-abs(lx),b=e.cd-abs(lz);if(a<b){ex=lx<0?-1:1;ez=0;d=-a}else{ex=0;ez=lz<0?-1:1;d=-b}s.nx=ex*c+ez*n;s.nz=-ex*n+ez*c}else{s.nx=(ex*c+ez*n)/d;s.nz=(-ex*n+ez*c)/d}s.d=d;return d};
const con={d:0,nx:0,nz:0},bd=[0,0,0];
const puede=(tam,mx)=>tam<=G.D*.66&&mx<=G.D*2.6;
const choque=(nx,nz)=>{const vn=G.vx*nx+G.vz*nz;if(vn<0){const f=abs(vn)/(G.D*6);G.vx-=nx*vn*1.35;G.vz-=nz*vn*1.35;if(f>.35){S.golpe(min(1,f));G.golpe=max(G.golpe,min(.5,f*.4))}}};
export function paso(dt){G.t+=dt;G.sinCoger+=dt;const D=G.D,r=D/2;
  // entrada relativa a la cámara
  let ix=ent2.x,iy=ent2.y;if(teclas.has('a'))ix-=1;if(teclas.has('d'))ix+=1;if(teclas.has('w'))iy+=1;if(teclas.has('s'))iy-=1;const il=hypot(ix,iy);if(il>1){ix/=il;iy/=il}if(teclas.has('q'))G.yaw+=dt*1.9;if(teclas.has('e'))G.yaw-=dt*1.9;
  const fx=-sin(G.yaw),fz=-cos(G.yaw),dx=fx*iy-fz*ix,dz=fz*iy+fx*ix;
  const vmax=5.6*D/(1+D/13)+D*.3+.1,ac=vmax*2.6;G.imp=max(0,G.imp-dt);const em=G.imp>1.6?1.9:1;G.vx+=dx*ac*em*dt;G.vz+=dz*ac*em*dt;const v=hypot(G.vx,G.vz),fr=il>.05?.9:2.4;const k=Math.exp(-fr*dt);G.vx*=k;G.vz*=k;if(v>vmax*em){const q=1-(1-vmax*em/v)*min(1,dt*6);G.vx*=q;G.vz*=q}
  if(!G.rat&&il>.1)G.yaw-=ix*dt*1.15; // la cámara acompaña el giro
  const ax=G.x,az=G.z;G.x+=G.vx*dt;G.z+=G.vz*dt;const b=DAT.b;for(const[k,a,c]of[['x',b[0],b[2]],['z',b[1],b[3]]]){const lo=a+r*.6,hi=c-r*.6;if(G[k]<lo){G[k]=lo;G['v'+k]=abs(G['v'+k])*.4}if(G[k]>hi){G[k]=hi;G['v'+k]=-abs(G['v'+k])*.4}}
  // objetos quietos y en movimiento
  let co_=0;const cy=r;const trata=e=>{if(!e.vivo)return;const bajo=e.y-e.hh,alto=e.y+e.hh;const R0=r*1.02;if(abs(e.x-G.x)>R0+e.mx||abs(e.z-G.z)>R0+e.mx)return;const d=cajaDist(e,G.x,G.z,con),dy=max(0,bajo-cy,cy-alto);const dd=d>0?hypot(d,dy):dy;if(dd>=R0)return;
    if(puede(e.tam,e.mx)){coger(e);return}
    if(e.pad||alto<r*.3)return;if(PATAS.has(e.t.id)&&D<e.hh*.8)return;if(bajo>D)return;if(il>.2&&e.tam<=G.D*.85&&e.mx<G.D*2.8){e.ag=(e.ag||0)+dt;if(e.ag>.6){coger(e);return}}const pen=r*.98*(G.est||1)-max(d,-r);if(pen<=0||d>r)return;co_++;G.x+=con.nx*pen;G.z+=con.nz*pen;choque(con.nx,con.nz)};
  for(const e of cercanos(G.x,G.z,r))trata(e);for(const e of mov)if(e.vivo&&abs(e.x-G.x)<r+12&&abs(e.z-G.z)<r+12)trata(e);
  // edificios
  // (la bola se estruja un poco si dos fachadas la aprietan; empujar una finca acaba arrancándola)
  G.est??=1;let sx=0,sz=0,ct=0;const rc=r*.99*G.est,emp=il>.2,an=G.D>4?clamp((G.sinCoger-5)*.14,0,1.8):0; // la paciencia da fuerza
  CI.cerca(G.x,G.z,r*1.02,e=>{bordeE(G.x,G.z,e,bd);if(bd[0]>r)return;if(e.tam<=G.D*.8&&e.largo<=G.D*(e.emb==='fadri'?1.6:3)){cogerEd(e);return}
    if(emp&&e.tam<=G.D*(1.25+an)&&e.h<G.D*(e.emb==='fadri'?1.6:3+an*2)){e.ag=(e.ag||0)+dt*(G.imp>1.6?3:1);if(e.ag>.25&&random()<dt*9)polvo(bd[1],bd[2],r*.5);G.golpe=max(G.golpe,.12);if(e.ag>.45+e.tam/G.D*.6){cogerEd(e);return}}
    const L=abs(bd[0])||1e-6;let nx=(G.x-bd[1])/L,nz=(G.z-bd[2])/L;if(bd[0]<0){nx=-nx;nz=-nz}sx+=nx;sz+=nz;ct++;const pen=rc-bd[0];if(pen>0){G.x+=nx*pen;G.z+=nz*pen;choque(nx,nz)}});
  // si empujas y no avanzas, la bola se va estrujando hasta poder salir
  if(!G.ref||hypot(G.x-G.ref[0],G.z-G.ref[1])>G.D*.35||il<.2)G.ref=[G.x,G.z,G.t];const atas=G.t-G.ref[2]>1.4;
  if(atas)G.est=max(.12,G.est-dt*.8);else if(ct+co_>1&&hypot(sx,sz)<ct*.75)G.est=max(.42,G.est-dt*1.1);else G.est=min(1,G.est+dt*.35);
  // rodar
  const mx=G.x-ax,mz=G.z-az,ml=hypot(mx,mz);if(ml>1e-7){q1.setFromAxisAngle(v1.set(mz/ml,0,-mx/ml),ml/r);bola.quaternion.premultiply(q1).normalize()}
  G.fase=(G.fase||0)+ml/r;const bote=abs(sin(G.fase*1.7))*D*.018*min(1,G.n/15);bola.position.set(G.x,G.D/2+bote,G.z);G.nu=.985-.15*min(1,G.n/40);nucleo.scale.setScalar(G.D*G.nu);
  moverTodo(dt);G.golpe=max(0,G.golpe-dt*1.6);
  while(G.niv<NIV.length-1&&G.D>=NIV[G.niv+1][0]){G.niv++;nivel()}
}
function moverTodo(dt){const r=G.D/2;for(const e of mov){if(!e.vivo)continue;const dx=e.x-G.x,dz=e.z-G.z,dd=hypot(dx,dz);
    if(e.mv==='coche'){let vel=e.vel;const come=puede(e.tam,e.mx);if(dd<r+16&&!come&&G.D>.5){const h=sin(e.yaw)*-dx+cos(e.yaw)*-dz;if(h>0)vel=0}else if(come&&dd<r*5+25)vel*=1.7;e.cv+=(vel-e.cv)*min(1,dt*2.5);e.s0+=e.cv*dt;
      const q=e.v.q;let s=e.sn>0?e.s0:e.v.L-e.s0;if(e.s0>=e.v.L){const p=e.sn>0?q.at(-1):q[0];const o=(G.ex.get(G.kk(p))||[]).filter(a=>a[0]!==e.v&&a[0].L>8);const n=o[floor(random()*o.length)];e.s0=0;if(n){e.v=n[0];e.sn=n[1]}else e.sn=-e.sn;continue}
      let a,c,L=0;for(let i=1;i<q.length;i++){a=q[i-1];c=q[i];L=hypot(c[0]-a[0],c[1]-a[1]);if(s<=L||i===q.length-1)break;s-=L}const ux=(c[0]-a[0])/L*e.sn,uz=(c[1]-a[1])/L*e.sn,o=e.v.one?0:min(1.7,e.v.w/4),tx=a[0]+(c[0]-a[0])/L*s-uz*o,tz=a[1]+(c[1]-a[1])/L*s+ux*o;const kk=e.ya?min(1,dt*5):1;e.ya=1;e.x+=(tx-e.x)*kk;e.z+=(tz-e.z)*kk;let g=Math.atan2(ux,uz)-e.yaw;g=Math.atan2(sin(g),cos(g));e.yaw+=g*(kk===1?1:min(1,dt*4))}
    else{const huye=dd<r*3.2+(e.mv==='gente'?3.5:1.2)&&G.D>e.tam*.9&&hypot(G.vx,G.vz)>.1;let v=e.vel;if(huye){e.ru=Math.atan2(dx,dz)+sin(e.i)*.5;v=e.mv==='gente'?4.2:1.6}else if(e.mv==='bicho'){e.pa-=dt;if(e.pa<0){e.pa=1+random()*3;e.ru+=random()*4-2;e.q=random()<.55}if(e.q)v=0}
      let g=e.ru-e.yaw;g=Math.atan2(sin(g),cos(g));e.yaw+=g*min(1,dt*(huye?9:4));const nx=e.x+sin(e.yaw)*v*dt,nz=e.z+cos(e.yaw)*v*dt,ad=.5;const c=celda(nx+sin(e.yaw)*ad,nz+cos(e.yaw)*ad);if(c&(huye?1:3)){e.ru=e.yaw+(e.i%2?1:-1)*(1+random()*1.2)}else{e.x=nx;e.z=nz}if(e.mv==='gente'&&random()<dt*.12)e.ru+=random()*1.6-.8;e.f+=v*dt*(4.4/e.s);
      if(e.mv==='bicho'&&(e.t.id==='paloma'||e.t.id==='gavina')){const h=huye?1:0;e.al=(e.al||0)+(h-(e.al||0))*min(1,dt*3);e.y=e.hh+e.al*.35}}
    const c=cos(e.yaw)*e.s,s=sin(e.yaw)*e.s,M=e.M;M[0]=c;M[1]=0;M[2]=-s;M[3]=0;M[4]=0;M[5]=e.s;M[6]=0;M[7]=0;M[8]=s;M[9]=0;M[10]=c;M[11]=0;M[12]=e.x;M[13]=e.y;M[14]=e.z;M[15]=1}}
// ---------- dibujo
let cuadro=0;function visibles(todo){const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,f=cam.getWorldDirection(v1),fx=f.x,fy=f.y,fz=f.z,K=CAPA*(G.cal??1),mi=G.D*.011;for(const t of Object.values(tipos)){const m=t.L.length&&t.L[0].mv||t.mz;if(!todo&&!m)continue;let n=0;const lim=(t.mx*K)**2,A=t.im.map(i=>i.instanceMatrix.array),C=t.im.map(i=>i.instanceColor?.array),F=t.fz?.array;let vivos=0;if(t.mx>mi)for(const e of t.L){if(!e.vivo)continue;vivos++;const dx=e.x-cx,dy=e.y-cy,dz=e.z-cz,d=dx*dx+dy*dy+dz*dz;if(d>lim*e.s*e.s)continue;const p=dx*fx+dy*fy+dz*fz;if(p<-e.mx*1.5-G.D)continue;for(let i=0;i<A.length;i++){A[i].set(e.M,n*16);if(C[i]&&e.c)e.c.toArray(C[i],n*3)}if(F)F[n]=e.f;n++}
    for(const im of t.im){im.count=n;im.visible=n>0;im.instanceMatrix.clearUpdateRanges();im.instanceMatrix.addUpdateRange(0,n*16);im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}if(t.fz)t.fz.needsUpdate=true}}
const sR=new T.Vector3,sU=new T.Vector3,co=new T.Vector3,mir=new T.Vector3;let suD=D0;
function tapa(x0,z0,x1,z1,h){let m=1;const mx=(x0+x1)/2,mz=(z0+z1)/2,r=hypot(x1-x0,z1-z0)/2+.5;CI.cerca(mx,mz,r,e=>{if(e.h<h)return;for(const o of e.os)for(let i=0,n=o.length/2;i<n;i++){const j=(i+1)%n,ax=o[i*2],az=o[i*2+1],bx=o[j*2]-ax,bz=o[j*2+1]-az,dx=x1-x0,dz=z1-z0,q=dx*bz-dz*bx;if(abs(q)<1e-9)continue;const t=((ax-x0)*bz-(az-z0)*bx)/q,u=((ax-x0)*dz-(az-z0)*dx)/q;if(t>0&&t<m&&u>=0&&u<=1)m=t}});return m}
export function camara(dt){suD+=(G.D-suD)*min(1,dt*2.2);const D=suD,dist=D*3.1+.09,p=G.pit;const cx=G.x+sin(G.yaw)*cos(p)*dist,cz=G.z+cos(G.yaw)*cos(p)*dist,cy=D*.62+sin(p)*dist;const m=tapa(G.x,G.z,cx,cz,cy*.8);const q=m<1?max(.34,m*.93):1;G.cdist+=(q-G.cdist)*(q<G.cdist?min(1,dt*14):min(1,dt*2));const k=G.cdist;co.set(G.x+(cx-G.x)*k,cy+(1-k)*dist*.55,G.z+(cz-G.z)*k);
  cam.position.copy(co);const s=calmo?0:G.golpe*D*.07;mir.set(G.x+(random()-.5)*s,D*.68+(random()-.5)*s,G.z+(random()-.5)*s);cam.lookAt(mir);cam.near=max(.006,dist*k*.07);cam.far=24000;cam.updateProjectionMatrix();
  const e=clamp(D*13+1.2,1.6,1500);if(!sol.e||abs(e-sol.e)>sol.e*.12){sol.e=e;const c=sol.shadow.camera;sol.ld=150+e*2.6;c.left=c.bottom=-e;c.right=c.top=e;c.near=1;c.far=sol.ld+e*2+20;c.updateProjectionMatrix();sol.shadow.normalBias=e*.0011;sol.shadow.bias=-e*.0007/c.far}
  // la sombra se mueve a saltos de un píxel entero de su propio mapa: así los bordes no tiemblan
  {const px=2*sol.e/sol.shadow.mapSize.x;sR.crossVectors(ARR,DSOL).normalize();sU.crossVectors(DSOL,sR);mir.set(G.x-sin(G.yaw)*sol.e*.45,0,G.z-cos(G.yaw)*sol.e*.45);const a=mir.dot(sR),b=mir.dot(sU);mir.addScaledVector(sR,round(a/px)*px-a).addScaledVector(sU,round(b/px)*px-b);sol.target.position.copy(mir);sol.position.copy(DSOL).multiplyScalar(sol.ld).add(mir)}
  CI.nivelar(G.D,cam.position.x,cam.position.z);
  // en la portada, la naranja se aparta de la tarjeta
  {const w=innerWidth,h=innerHeight;if(!G.empezado){w>560?cam.setViewOffset(w,h,-w*.24,0,w,h):cam.setViewOffset(w,h,0,h*.22,w,h)}else if(cam.view?.enabled)cam.clearViewOffset()}
  if(cuadro%20===0||cuadro<3){CI.mostrar(G.x,G.z,(420+G.D*85)*(G.cal??1));}esc.fog.near=350+D*22;esc.fog.far=3200+D*70}
const mide=d=>{const s=d<1?`${d<.2?(d*100).toFixed(1).replace('.',','):floor(d*100)} cm`:d<10?`${d.toFixed(2).replace('.',',')} m`:`${d.toFixed(1).replace('.',',')} m`;return EN?s.replace(',','.'):s},reloj=t=>`${floor(t/60)}:${String(floor(t%60)).padStart(2,'0')}`;
function hud(){const n=min(G.niv,NIV.length-2),a=NIV[n][0],b=NIV[n+1][0],p=clamp(Math.log(G.D/a)/Math.log(b/a),0,1);$('tn').textContent=mide(G.D);$('tm').textContent=G.libre||G.D>=META?tr('rodaje libre'):`${tr('meta')} ${mide(b).replace(/[.,]0+(?= )/,'')}`;$('aro').setAttribute('stroke-dasharray',`${max(.1,p*100)} 100`);$('tt').textContent=reloj(G.t);$('nn').textContent=`${G.n.toLocaleString(local)} ${tr(G.n===1?'cosa':'cosas')}`;
  // flecha hacia algo que quepa, si llevas un rato sin pegar nada
  const f=$('fle');if(G.sinCoger>3.5&&G.on){const o=objetivo();if(o){const a=Math.atan2(o.x-G.x,o.z-G.z)-G.yaw+PI,r=min(innerWidth,innerHeight)*.27;f.style.transform=`translate(${-sin(a)*r}px,${-cos(a)*r*.75}px)`;f.firstChild.style.transform=`rotate(${-a}rad)`;f.classList.remove('no')}}else f.classList.add('no')}
export function objetivo(evita){ // lo más rentable que quepa y que se alcance sin atravesar edificios
  const top=[];const mira=(e,x,z)=>{const rel=e.tam/G.D;if(rel<.12||!puede(e.tam,e.mx||e.largo)||evita?.has(e))return;const c=(hypot(x-G.x,z-G.z)+G.D*.3)/rel**1.4;if(top.length<14||c<top[top.length-1].c){top.push({c,e,x,z});top.sort((a,b)=>a.c-b.c);if(top.length>14)top.pop()}};
  for(const e of obj)if(e.vivo)mira(e,e.x,e.z);if(G.D>3)for(const e of CI.edif)if(e.vivo&&e.largo<=G.D*2.6)mira({tam:e.tam,largo:e.largo,mx:0,x:e.x,z:e.z,ed:e},e.x,e.z);
  if(G.D<25)for(const t of top)if(tapa(G.x,G.z,t.x,t.z,min(3,G.D*.6))>(t.e.ed?.55:.97))return t.e;return top[0]?.e}
function nivel(){const[,t,p]=NIV[G.niv].map(tr);if(G.niv===NIV.length-1){if(!G.fin&&!G.libre)final();return}S.fanfarria();$('nt').textContent=t;$('np').textContent=p;$('on').textContent=t;$('op').textContent=p;$('niv').classList.remove('no');clearTimeout(nivel.k);nivel.k=setTimeout(()=>$('niv').classList.add('no'),3200)}
function final(){G.fin=true;G.on=false;S.fanfarria();const L=crearLuces();$('ft').textContent=EN?`Your ball is ${mide(G.D)} across and can be seen from the Desert de les Palmes hills. Magdalena, festa plena!`:`Tu bola mide ${mide(G.D)} y se ve desde el Desert de les Palmes. Magdalena, festa plena.`;$('f1').textContent=reloj(G.t);$('f2').textContent=G.n.toLocaleString(local);$('f3').textContent=G.ne;setTimeout(()=>{$('fin').hidden=false;$('lib').focus()},1800)}
let luces;function crearLuces(){const g=new T.SphereGeometry(1,8,6),n=260,im=new T.InstancedMesh(g,new T.MeshBasicMaterial({toneMapped:false}),n),c=[0xff3b2e,0xffc51f,0x35c46b,0x3b8df0,0xe352b0,0xff8a14];const o=G.D*.62;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-y*y);m1.makeScale(G.D*.016,G.D*.02,G.D*.016).setPosition(cos(a)*q*o,y*o,sin(a)*q*o);im.setMatrixAt(i,m1);im.setColorAt(i,new T.Color(c[i%6]))}luces=im;bola.add(im)}
let ant=0,fps=60,tFps=0;function bucle(t){requestAnimationFrame(bucle);const dt=min(.05,(t-ant)/1000||.016);ant=t;if(window.__parado)return;dibuja(dt)}
export function dibuja(dt){cuadro++;if(G.on){let k=dt;while(k>1e-4){const h=min(k,1/60);paso(h);if(!G.on)break;k-=h}if(cuadro%50===0)limpiarPeg()}else if(!G.empezado){G.yaw+=dt*.12}else if(G.fin&&!G.libre){G.yaw+=dt*.25;G.pit+=(.3-G.pit)*dt;if(luces)luces.material.color.setScalar(.8+.35*sin(cuadro*.1))}
  for(const p of pol||[])if(p.v>0){p.v-=dt*.9;const k=1-p.v;p.s.scale.setScalar(p.a*(.5+k*1.1));p.s.material.opacity=max(0,p.v)*.8;p.s.position.y+=dt*p.a*.15;if(p.v<=0)p.s.visible=false}
  camara(dt);visibles(cuadro%3===0||cuadro<3);if(cuadro%6===0)hud();ren.render(esc,cam);
  // calidad automática
  fps+=(1/max(dt,.001)-fps)*.03;tFps+=dt;if(tFps>4&&G.on&&!window.__prueba){tFps=0;if(fps<38){if(pr>.8){pr=max(.75,pr*.82);ren.setPixelRatio(pr);ajusta()}else if((G.cal??1)>.5)G.cal=(G.cal??1)*.75;else if(sol.shadow.mapSize.x>1024){sol.shadow.mapSize.set(1024,1024);sol.shadow.map?.dispose();sol.shadow.map=null}}}}
// ---------- controles
const TEC={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyQ:'q',KeyE:'e'};
addEventListener('keydown',e=>{const k=TEC[e.code];if(k&&G.empezado){teclas.add(k);e.preventDefault()}if(e.code==='Space'&&G.on){impulso();e.preventDefault()}if((e.code==='Escape'||e.code==='KeyP')&&G.empezado&&!G.fin&&!e.repeat)pausa(G.on)});addEventListener('keyup',e=>teclas.delete(TEC[e.code]));addEventListener('blur',()=>{teclas.clear();if(G.on&&!window.__prueba)pausa(true)});
function impulso(){if(G.imp>0||!G.on)return;G.imp=2;const v=hypot(G.vx,G.vz),m=5.6*G.D/(1+G.D/13)+G.D*.3+.1;const fx=v>m*.1?G.vx/v:-sin(G.yaw),fz=v>m*.1?G.vz/v:-cos(G.yaw);G.vx+=fx*m*.8;G.vz+=fz*m*.8}
const pun=new Map;let pal=null;const pp=$('pal');
lienzoC.addEventListener('pointerdown',e=>{try{lienzoC.setPointerCapture(e.pointerId)}catch{}const izq=e.pointerType!=='mouse'&&e.clientX<innerWidth*.55;if(izq&&!pal&&G.on){pal={id:e.pointerId,x:e.clientX,y:e.clientY};pp.style.cssText=`display:block;left:${e.clientX}px;top:${e.clientY}px`}else{pun.set(e.pointerId,[e.clientX,e.clientY]);G.rat=1}});
lienzoC.addEventListener('pointermove',e=>{if(pal?.id===e.pointerId){let x=(e.clientX-pal.x)/52,y=(e.clientY-pal.y)/52;const l=hypot(x,y);if(l>1){x/=l;y/=l}ent2.x=x;ent2.y=-y;pp.firstChild.style.transform=`translate(${x*46}px,${y*46}px)`;return}const p=pun.get(e.pointerId);if(!p)return;G.yaw-=(e.clientX-p[0])*.0055;G.pit=clamp(G.pit+(e.clientY-p[1])*.004,.12,1.15);p[0]=e.clientX;p[1]=e.clientY});
const sue=e=>{if(pal?.id===e.pointerId){pal=null;ent2.x=ent2.y=0;pp.style.display='none';pp.firstChild.style.transform=''}pun.delete(e.pointerId);if(!pun.size)G.rat=0};for(const k of['pointerup','pointercancel'])lienzoC.addEventListener(k,sue);lienzoC.addEventListener('wheel',e=>{G.pit=clamp(G.pit+e.deltaY*.0006,.12,1.15)},{passive:true});
const verHud=v=>['tam','obj','bt','pes'].forEach(i=>$(i).classList.toggle('no',!v));
function pausa(v){G.on=!v;$('pau').hidden=!v;S.pausar(v);teclas.clear();if(v)$('seg').focus()}
$('seg').onclick=()=>pausa(false);$('bp').onclick=()=>pausa(true);$('imp').onpointerdown=e=>{e.preventDefault();impulso()};$('rei').onclick=$('otr').onclick=()=>location.reload();
$('lib').onclick=()=>{G.libre=true;G.on=true;$('fin').hidden=true;lienzoC.focus()};
let mu=false;$('bs').onclick=()=>{mu=!mu;S.silenciar(mu);$('on1').style.display=mu?'none':'';$('on0').style.display=mu?'':'none'};
export function empezar(){if(G.empezado)return;G.empezado=G.on=true;G.yaw=G.yaw%(2*PI);$('ini').hidden=true;verHud(true);S.encender();if(movil)$('imp').style.display='block';nivel();document.activeElement?.blur()}
$('jug').onclick=empezar;
if(movil)$('ayu').innerHTML=EN?'<b>Left thumb</b><span>roll</span><b>Right thumb</b><span>turn the camera</span><b>Boost</b><span>short burst</span>':'<b>Pulgar izquierdo</b><span>rodar</span><b>Pulgar derecho</b><span>girar la cámara</span><b>Impulso</b><span>acelerón corto</span>';
// ---------- arranque
(async()=>{try{
  const B={};await Promise.all(LISTA.map(async([u,w])=>{B[u]=await baja(u,w)}));
  DAT=JSON.parse(await B['city.json'].text());const LOC=JSON.parse(await B['locales.json'].text());const lee=async f=>{const i=await imagen(B[f]),w=i.width,h=i.height,c=document.createElement('canvas');c.width=w;const x=c.getContext('2d',{willReadFrequently:true}),M=new Uint8Array(w*h);c.height=min(512,h);for(let y=0;y<h;y+=512){const a=min(512,h-y);x.clearRect(0,0,w,512);x.drawImage(i,0,-y);const d=x.getImageData(0,0,w,a).data;for(let k=0;k<w*a;k++)M[y*w+k]=(d[k*4]>127?1:0)|(d[k*4+1]>127?2:0)|(d[k*4+2]>127?4:0)}c.width=0;return[M,w,h]};[mask,mw,mh]=await lee('mask.png');[mask2,mw2,mh2]=await lee('mask2.png');
  const tx={};await Promise.all(Object.keys(B).filter(k=>k.endsWith('.webp')).map(async u=>{const t=new T.Texture(await imagen(B[u]));t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=movil?4:8;if(!/_(n|r)\.webp$/.test(u))t.colorSpace=T.SRGBColorSpace;tx[u.slice(0,-5)]=t}));
  tx.cielo.mapping=T.EquirectangularReflectionMapping;tx.cielo.wrapT=T.ClampToEdgeWrapping;esc.background=tx.cielo;const pm=new T.PMREMGenerator(ren);esc.environment=pm.fromEquirectangular(tx.cielo).texture;esc.environmentIntensity=.95;pm.dispose();
  const cg=new GLTFLoader;cg.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'img'}});const gl=await cg.parseAsync(await new Blob(JSON.parse(await B['objetos.json'].text()).map(t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)))).arrayBuffer(),'');
  const Mo=crearModelos(tx);crearBola(Mo);gl.scene.updateMatrixWorld(true);
  for(const n of gl.scene.children){const L=[];n.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone();if(!g.attributes.normal)g.computeVertexNormals();for(const k in g.attributes){const a=g.attributes[k];if(a.isInterleavedBufferAttribute||a.normalized&&k!=='normal'){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);g.setAttribute(k,new T.BufferAttribute(f,a.itemSize))}}{const a=g.attributes.normal,f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i)}g.setAttribute('normal',new T.BufferAttribute(f,3))}g.applyMatrix4(m.matrixWorld);const mt=m.material;mt.envMapIntensity=1;if(!mt.alphaTest&&!/^pint_|^cont|^tram|^auto|^taxi|^palo|^gavi|^gato|^perr/.test(mt.name))mt.side=2;const pt=mt.name.startsWith('pint_');L.push({geometry:g,material:pt?matPintura(mt):mt,tinte:pt})});if(L.length)tipo(n.name,L,ESC[n.name]||1)}
  for(const k in Mo)if(Array.isArray(Mo[k]))tipo(k,Mo[k]);
  $('jug').textContent=tr('Levantando la ciudad');CI=await crearCiudad(DAT,tx,LOC,esc,v=>{barra.style.width=40+v*55+'%'});ocupado.push([INI.x,INI.z,.12]);poblar();montar();crearPolvo();
  G.x=INI.x;G.z=INI.z;bola.position.set(G.x,G.D/2,G.z);nucleo.scale.setScalar(G.D);moverTodo(.01);
  window.__g={G,visibles,NIV,obj,mov,tipos,CI,ren,esc,cam,paso,camara,dibuja,objetivo,empezar,teclas,ent2,limpiarPeg,T};
  visibles(true);barra.style.width='100%';$('jug').disabled=false;$('jug').textContent=tr('¡A rodar!');$('bar').hidden=true;requestAnimationFrame(bucle)
}catch(e){console.error(e);$('jug').textContent=tr('No se pudo cargar');$('ayu').textContent=tr('Recarga la página para volver a intentarlo.')+' '+(e.message||'')}})();
