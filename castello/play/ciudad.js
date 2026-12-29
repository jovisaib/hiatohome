// Ciudad entera por sectores: edificios reales (planta y número de plantas), locales según su tipo, suelos y horizonte.
import * as T from 'three';
import {lienzo} from './modelos.js';
import {Obra,MONU,texturaRotulos} from './monumentos.js';
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const V2=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));return o};
export const triang=(R)=>{const c=R.map(V2);return[c.flat(),T.ShapeUtils.triangulateShape(c[0],c.slice(1))]};
const SEC=500; // lado del sector
const variar=(m,esc=1,fuerza=.35)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMun;').replace('#include <project_vertex>','#include <project_vertex>\nvMun=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vMun;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
float nn=rui(vMun.xz*${(.9*esc).toFixed(2)})*.3+rui(vMun.xz*${(.13*esc).toFixed(3)})*.4+rui(vMun.xz*.021)*.3;diffuseColor.rgb*=${(1-fuerza/2).toFixed(2)}+nn*${fuerza.toFixed(2)};`)};return m};
// búfer que crece: posición, normal, uv y color
class Buf{constructor(){this.n=0;this.cap=768;this.p=new Float32Array(this.cap*3);this.q=new Int8Array(this.cap*4);this.u=new Float32Array(this.cap*2);this.c=new Uint8Array(this.cap*4)}
  pide(k){if(this.n+k<=this.cap)return;while(this.n+k>this.cap)this.cap=this.cap*2;const g=(a,C,s)=>{const b=new C(this.cap*s);b.set(a);return b};this.p=g(this.p,Float32Array,3);this.q=g(this.q,Int8Array,4);this.u=g(this.u,Float32Array,2);this.c=g(this.c,Uint8Array,4)}
  v(x,y,z,nx,ny,nz,u,v,r,g,b){const n=this.n++;this.p[n*3]=x;this.p[n*3+1]=y;this.p[n*3+2]=z;this.q[n*4]=nx*127;this.q[n*4+1]=ny*127;this.q[n*4+2]=nz*127;this.u[n*2]=u;this.u[n*2+1]=v;this.c[n*4]=r>1.27?254:r*200;this.c[n*4+1]=g>1.27?254:g*200;this.c[n*4+2]=b>1.27?254:b*200;this.c[n*4+3]=255}}
const F6=[0,1,2,0,2,3];
export async function crearCiudad(D,tx,LOC,escena,av=()=>{}){
  const std=o=>new T.MeshStandardMaterial(o),fac=(k,o={})=>std({map:tx[k+'_d'],normalMap:tx[k+'_n'],roughnessMap:tx[k+'_r']||null,vertexColors:true,side:2,envMapIntensity:1.1,...o}),
    // el color real de cada finca solo tiñe la pared (canal alfa de la textura), no ventanas ni persianas
    pin=(k,o)=>{const m=fac(k,o);m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','float mk=diffuseColor.a;diffuseColor.a=1.;diffuseColor.rgb*=mix(vec3(1.),vColor.rgb*1.7,mk);')};return m},
    // cubiertas: ortofoto PNOA con un detalle fino para que aguante de cerca
    orto=(t,l)=>{const m=std({map:t,vertexColors:true,roughness:.95,side:2});m.onBeforeCompile=s=>{s.uniforms.det={value:tx.losa_d};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D det;').replace('#include <map_fragment>',`#include <map_fragment>
vec2 du=vMapUv*${(l/2.2).toFixed(1)};diffuseColor.rgb=min(diffuseColor.rgb*1.35,vec3(.9))*(.72+1.5*texture2D(det,du).g*mix(.88,1.12,step(.5,fract(du.y*4.))));`)};return m};
  const reja=lienzo(256,256,x=>{x.clearRect(0,0,256,256);x.fillStyle='#26282b';for(let i=0;i<16;i++)x.fillRect(i*16+4,0,5,256);x.fillRect(0,0,256,14);x.fillRect(0,226,256,14);x.fillRect(0,40,256,8)},true);
  const K={loc:11,terrat:12,teja:13,reja:14,sillar:15,liso:16,mao:17,vidre:18,rotul:19,metall:20,oc:21,og:22};
  const mats=[...Array.from({length:11},(_,i)=>pin('f'+i)),fac('locales',{roughness:.45}),variar(std({map:tx.losa_d,vertexColors:true,roughness:.9,side:2}),1,.3),variar(std({map:tx.teja_d,normalMap:tx.teja_n,vertexColors:true,roughness:.85,side:2})),std({map:reja,alphaTest:.4,side:2,roughness:.5,metalness:.3,vertexColors:true}),
    fac('sillar',{roughness:.85}),std({map:tx.liso_d,vertexColors:true,side:2,roughness:.8}),fac('mao',{roughness:.85}),std({vertexColors:true,side:2,roughness:.12,metalness:.35,envMapIntensity:1.5}),std({map:texturaRotulos(),vertexColors:true,side:2,roughness:.5}),std({vertexColors:true,side:2,roughness:.35,metalness:.8}),orto(tx.orto_c,1440),orto(tx.orto_g,4600)];
  mats.forEach((m,i)=>i<11?0:i===K.terrat?m.color.setRGB(3.9,1.9,1.2):m.color.setScalar(1.27));
  const NM=mats.length,[X0,Z0,X1,Z1]=D.b,NX=Math.ceil((X1-X0)/SEC),NZ=Math.ceil((Z1-Z0)/SEC),sec=Array.from({length:NX*NZ},(_,i)=>({x:X0+(i%NX+.5)*SEC,z:Z0+(Math.floor(i/NX)+.5)*SEC,b:[],m:[],s:[]}));
  const donde=(x,z)=>sec[Math.min(NX-1,Math.max(0,Math.floor((x-X0)/SEC)))+NX*Math.min(NZ-1,Math.max(0,Math.floor((z-Z0)/SEC)))];
  let S;const quad=(m,P,n,uv,c)=>{const b=S.b[m]||(S.b[m]=new Buf);b.pide(6);for(const i of F6)b.v(P[i][0],P[i][1],P[i][2],n[0],n[1],n[2],uv[i][0],uv[i][1],c[0],c[1],c[2])};
  const obra=new Obra((m,g,c)=>{if(m!=='rotul')c=c.map(v=>(v*.93)**2.1);const b=S.b[K[m]]||(S.b[K[m]]=new Buf),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;b.pide(p.count);for(let i=0;i<p.count;i++)b.v(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),u.getX(i),u.getY(i),c[0],c[1],c[2])});
  const edif=[],marq=[[.78,.16,.14],[.18,.45,.26],[.9,.62,.2],[.2,.32,.5],[.55,.2,.24]],AWN=new Set(['bar','cafe','rest','frut','forn','gel','peix','carn','flor','kebab']);
  const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},U1=[[0,0],[.1,0],[.1,.1],[0,.1]];
  let trozo=0;
  for(let ix=0;ix<D.B.length;ix++){if(++trozo%1500===0){av(ix/D.B.length);await new Promise(r=>setTimeout(r))}
    const[V0,t,rgb,any,nom,emb]=D.B[ix],MO=MONU[emb],r=rng(ix*37+11);for(let i=0;i<3;i++)r();
    const V=V0.map(([R0,h,sl])=>({R:R0.map(([a,s])=>[a.map(v=>v/10),s]),h:MO?MO.h:h,sl}));
    let vol=0,ar=0,hm=0,bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(const v of V){const o=v.R[0][0],n=o.length/2;let a=0,sx=0,sz=0;for(let i=0;i<n;i++){const j=(i+1)%n,x=o[i*2],z=o[i*2+1];a+=x*o[j*2+1]-o[j*2]*z;sx+=x;sz+=z;bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);bz0=Math.min(bz0,z);bz1=Math.max(bz1,z)}v.ar=Math.abs(a)/2;v.sx=sx/n;v.sz=sz/n;ar+=v.ar;vol+=v.ar*v.h;hm=Math.max(hm,v.h)}
    const cx=(bx0+bx1)/2,cz=(bz0+bz1)/2,dc=Math.hypot(cx,cz);S=donde(cx,cz);const ini=[];for(let m=0;m<NM;m++)ini[m]=S.b[m]?S.b[m].n:0;
    const e={id:ix,o:V[0].R[0][0],os:V.map(v=>v.R[0][0]),sh:V[0].R[0][1],h:hm,area:ar,nombre:nom||0,x:cx,z:cz,bb:[bx0,bz0,bx1,bz1],tam:Math.cbrt(vol),largo:Math.max(hm,Math.hypot(bx1-bx0,bz1-bz0)*.8),S,ini,vivo:true,emb,any};
    const w0=rgb||[225,212,190],md=(w0[0]+w0[1]+w0[2])/3,w=w0.map(v=>Math.max(28,Math.min(250,md+(v-md)*1.5))),c=w.map(v=>lin(v)*.86),ls=w.map(v=>Math.min(1.2,lin(v)*1.05)),gc=w.map(v=>.42+.58*lin(v)/.7),cb=gc.map(v=>Math.min(1.05,v)),mur=c.map(v=>v*.62+.2);
    if(MO){MO.f(obra,e);if(!MO.exento)V[0].R.forEach(([a,sh])=>{const n=a.length/2;for(let i=0;i<n;i++){if(!sh[i])continue;const j=(i+1)%n,x1=a[i*2],z1=a[i*2+1],x2=a[j*2],z2=a[j*2+1],L=Math.hypot(x2-x1,z2-z1);if(L<.05)continue;quad(4,[[x2,0,z2],[x1,0,z1],[x1,hm-.6,z1],[x2,hm-.6,z2]],[(z2-z1)/L,0,-(x2-x1)/L],[[0,0],[L/12.8,0],[L/12.8,hm/9.3],[0,hm/9.3]],mur)}})}
    else{const u0=Math.floor(r()*4)*2,v0=Math.floor(r()*3),nave=t===8,det=dc<1100,bal=det?[.85,.7,.4,0,0,0,0,0,0,0,0][t]:0,vola=any>=1955&&hm>12&&(t===1||t===2||t===3||t===7||t===9)&&r()<.75?.45+r()*.4:0;let portal=0;
     for(const v of V){const h=v.h,gh=Math.min(4,h),hp=h+(h>6&&!nave?.55:0);
      v.R.forEach(([a,sh],ri)=>{const n=a.length/2;for(let i=0;i<n;i++){const s=sh[i],y00=s<0?-s/10:0;if(s<0&&y00>=h-.15)continue;
        const x1=a[i*2],z1=a[i*2+1],j=(i+1)%n,x2=a[j*2],z2=a[j*2+1],dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);if(L<.05)continue;const nx=dz/L,nz=-dx/L,nn=[nx,0,nz],ex=-dx/L,ez=-dz/L;
        const pared=(m,a0,a1,y0,y1,uu,v1,v2,cc,d=0)=>quad(m,[[x2+ex*a0+nx*d,y0,z2+ez*a0+nz*d],[x2+ex*a1+nx*d,y0,z2+ez*a1+nz*d],[x2+ex*a1+nx*d,y1,z2+ez*a1+nz*d],[x2+ex*a0+nx*d,y1,z2+ez*a0+nz*d]],nn,[[uu[0],v1],[uu[1],v1],[uu[1],v2],[uu[0],v2]],cc);
        const bays=Math.max(1,Math.round(L/3.1));
        if(s>0&&s<9999||L<1.5||t===4){pared(4,0,L,y00,hp,[0,L/12.8],0,(hp-y00)/9.3,s>0?mur:c);continue}
        if(s===9999&&!nave){const f=Math.max(1,Math.round(h/3.05));pared(L<2.4?4:2,0,L,0,h,[u0/4,(u0+bays)/4],0,f/3,mur);if(hp>h)pared(4,0,L,h,hp,[0,L/12.8],0,.05,mur);continue}
        let y=y00;const calle=s===0&&(!nave||v.sl)&&h>=3.1;
        if(calle){
          const loc=(id,a0,a1)=>{const T0=Math.floor(id),m=id%1,C=T0%8,F=Math.floor(T0/8),u=C/8+(m?1/16:0),w=id<45?1/8:1/16;pared(K.loc,a0,a1,0,gh,[u+.0006,u+w-.0006],1-(F+1)/8+.0008,1-F/8-.0008,cb)};
          const mios=(v.sl?v.sl.filter(q=>q[0]===ri&&q[1]===i):[]).map(q=>[(1-q[2])*L,q[3]]).sort((a,b)=>a[0]-b[0]).slice(0,Math.max(1,Math.floor(L/3.4)));const hue=[];
          if(mios.length){const w=Math.min(6.2,L/mios.length);let prev=0;mios.forEach((q,j)=>{let a0=Math.max(prev,Math.min(q[0]-w/2,L-w*(mios.length-j)));if(a0-prev<1.6)a0=prev;let a1=Math.min(L,a0+w);if(j===mios.length-1&&L-a1<1.6)a1=L;hue.push([prev,a0]);const T1=LOC[q[1]]||LOC.tancat,id=T1[Math.floor(r()*T1.length)];loc(id,a0,a1);
              const P=(u,d,Y)=>[x2+ex*u+nx*d,Y,z2+ez*u+nz*d],mc=marq[Math.floor(r()*5)];if(AWN.has(q[1])&&r()<.6&&gh>3.8){const m=8;for(let f=0;f<m;f++){const b0=a0+.35+(a1-a0-.7)*f/m,b1=a0+.35+(a1-a0-.7)*(f+1)/m,co=f%2?mc:[1.15,1.12,1.02];quad(K.liso,[P(b0,1.15,2.32),P(b1,1.15,2.32),P(b1,.03,2.82),P(b0,.03,2.82)],[nx*.4,.9,nz*.4],[[0,0],[.1,0],[.1,.2],[0,.2]],co);quad(K.liso,[P(b0,1.15,2.1),P(b1,1.15,2.1),P(b1,1.15,2.32),P(b0,1.15,2.32)],nn,[[0,0],[.1,0],[.1,.05],[0,.05]],co)}}
              if(q[1]==='farm'){const u=a1-.35;for(const[w2,h2]of[[.42,.15],[.15,.42]])for(const sd of[-.05,.05])quad(K.liso,[P(u+sd,.85-w2,3.35-h2),P(u+sd,.85+w2,3.35-h2),P(u+sd,.85+w2,3.35+h2),P(u+sd,.85-w2,3.35+h2)],[ex*Math.sign(sd),0,ez*Math.sign(sd)],U1,[.1,1.2,.35])}
              prev=a1});hue.push([prev,L])}else hue.push([0,L]);
          for(const[a0,a1]of hue){const w=a1-a0;if(w<.05)continue;const m=Math.max(1,Math.round(w/3.2));for(let j=0;j<m;j++){let q;const z=r();if(ri>0)q=z<.4?'reixa':'mur';else if(!portal&&(j===Math.floor(m/2)||hue.length>1)){q='portal';portal=1}else q=nave?(z<.5?'nau':'mur'):h>9?(z<.4?'tancat':z<.56?'garatge':z<.66?'portal':z<.8?'reixa':'mur'):(z<.12?'tancat':z<.36?'garatge':z<.44?'portal':z<.8?'reixa':'mur');const T1=LOC[q];loc(T1[Math.floor(r()*T1.length)],a0+w*j/m,a0+w*(j+1)/m)}}
          y=gh}
        if(h-y<.4){if(hp>y)pared(4,0,L,y,hp,[0,L/12.8],0,(hp-y)/9.3,c);continue}
        const fl=Math.max(1,Math.round((h-y)/3.05)),vo=calle&&vola&&L>4.2?vola:0,m0=vo?.3:0;
        if(vo){ // cuerpo volado sobre la planta baja, como en los bloques de los 60 en adelante
          const P=(u,d,Y)=>[x2+ex*u+nx*d,Y,z2+ez*u+nz*d],a0=m0,a1=L-m0;pared(4,0,a0,y,h,[0,.02],0,(h-y)/9.3,c);pared(4,a1,L,y,h,[0,.02],0,(h-y)/9.3,c);
          quad(4,[P(a0,0,y),P(a1,0,y),P(a1,vo,y),P(a0,vo,y)],[0,-1,0],U1,mur);quad(K.liso,[P(a0,vo,h),P(a1,vo,h),P(a1,0,h),P(a0,0,h)],[0,1,0],U1,ls);
          for(const[u,sg]of[[a0,-1],[a1,1]])quad(4,[P(u,0,y),P(u,vo,y),P(u,vo,h),P(u,0,h)],[ex*sg,0,ez*sg],[[0,0],[vo/12.8,0],[vo/12.8,(h-y)/9.3],[0,(h-y)/9.3]],c)}
        pared(t,m0,L-m0,y,h,[u0/4,(u0+bays)/4],v0/3,(v0+fl)/3,c,vo);if(hp>h)pared(4,0,L,h,hp,[0,L/12.8],0,.05,c);
        // cornisa en la casa tradicional
        if(det&&s===0&&(t===0||t===10||t===6)){const P=(u,d,Y)=>[x2+ex*u+nx*d,Y,z2+ez*u+nz*d],q=.38,k=[.9,.84,.72];quad(K.liso,[P(0,q,h-.05),P(L,q,h-.05),P(L,q,h+.2),P(0,q,h+.2)],nn,U1,k);quad(K.liso,[P(0,0,h-.3),P(L,0,h-.3),P(L,q,h-.05),P(0,q,h-.05)],[nx*.5,-.85,nz*.5],U1,k);quad(K.liso,[P(0,q,h+.2),P(L,q,h+.2),P(L,0,h+.2),P(0,0,h+.2)],[0,1,0],U1,k)}
        if(bal&&s===0&&ri===0&&h>6){const w=(L-2*m0)/bays,B0=r();const corrido=t===0&&L<8&&B0<.3;for(let f=0;f<fl;f++)for(let q=0;q<(corrido&&f===0?1:bays);q++){const ti=(u0+q)%4;if(t===1&&ti%2||t===2&&ti%2)continue;if(r()>bal)continue;
          const cc=corrido&&f===0,u=cc?L/2:m0+(q+.5)*w,mx=x2+ex*u+nx*vo,mz=z2+ez*u+nz*vo,hw=cc?L/2-.35:Math.min(w*.46,t===0?.85:1.35),pr=t===0?.55:.9,yy=y+f*(h-y)/fl+.04;const P=(s,d,Y)=>[mx+ex*hw*s+nx*d,Y,mz+ez*hw*s+nz*d],g=[.9,.86,.78],T1=yy+.02,T0=yy-.14,RR=yy+1.02;
          quad(K.liso,[P(-1,pr,T0),P(1,pr,T0),P(1,pr,T1),P(-1,pr,T1)],nn,U1,g);quad(K.liso,[P(-1,pr,T1),P(1,pr,T1),P(1,0,T1),P(-1,0,T1)],[0,1,0],U1,g);quad(K.liso,[P(-1,0,T0),P(1,0,T0),P(1,pr,T0),P(-1,pr,T0)],[0,-1,0],U1,g);
          quad(K.reja,[P(-1,pr,T1),P(1,pr,T1),P(1,pr,RR),P(-1,pr,RR)],nn,[[0,0],[hw*1.1,0],[hw*1.1,1],[0,1]],[1,1,1]);for(const sd of[-1,1])quad(K.reja,[P(sd,0,T1),P(sd,pr,T1),P(sd,pr,RR),P(sd,0,RR)],[ex*sd,0,ez*sd],[[0,0],[pr*.55,0],[pr*.55,1],[0,1]],[1,1,1])}}
      }})}}
    // cubiertas con la ortofoto real
    if(!MO||!MO.sinTecho&&!MO.exento)for(const v of V){const o=v.R[0][0],n0=o.length/2,h=MO?hm-.6:v.h,oc=Math.abs(cx)<700&&Math.abs(cz)<700,m=oc?K.oc:K.og,LL=oc?1440:4600,ox=oc?-720:-2600,oz=oc?-720:-2300,b=S.b[m]||(S.b[m]=new Buf),uv=(x,z)=>[(x-ox)/LL,1-(z-oz)/LL];
      let es=v.R.length===1&&!MO&&(t===0||t===10||t===2)&&any<1962&&h<14&&v.ar<320&&v.ar>18&&n0<12;if(es)for(let i=0;i<n0;i++){const j=(i+1)%n0;if((o[i*2]-v.sx)*(o[j*2+1]-v.sz)-(o[j*2]-v.sx)*(o[i*2+1]-v.sz)<.05){es=false;break}}
      if(es){const H=h+.55+Math.min(1.6,Math.sqrt(v.ar)*.12);b.pide(n0*3);for(let i=0;i<n0;i++){const j=(i+1)%n0,A=[o[i*2],h+.5,o[i*2+1]],E=[o[j*2],h+.5,o[j*2+1]],C=[v.sx,H,v.sz];const nn=new T.Vector3(A[0]-E[0],0,A[2]-E[2]).cross(new T.Vector3(C[0]-E[0],C[1]-E[1],C[2]-E[2])).normalize();if(nn.y<0)nn.negate();for(const p of[A,C,E]){const q=uv(p[0],p[2]);b.v(p[0],p[1],p[2],nn.x,nn.y,nn.z,q[0],q[1],1,1,1)}}}
      else{const[pt,tr]=triang(v.R.map(q=>q[0])),y=MO?h:h-.1;b.pide(tr.length*3);for(const f of tr)for(const i of f){const q=uv(pt[i].x,pt[i].y);b.v(pt[i].x,y,pt[i].y,0,1,0,q[0],q[1],1,1,1)}}}
    e.fin=[];for(let m=0;m<NM;m++)e.fin[m]=S.b[m]?S.b[m].n:0;edif.push(e)}
  let tris=0;
  for(const s of sec)s.b.forEach((b,i)=>{const n=b.n;tris+=n/3;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(b.p.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(b.q.slice(0,n*4),4,true));g.setAttribute('uv',new T.BufferAttribute(b.u.slice(0,n*2),2));g.setAttribute('color',new T.BufferAttribute(b.c.slice(0,n*4),4,true));g.computeBoundingSphere();const m=new T.Mesh(g,mats[i]);m.castShadow=i!==K.reja&&i!==K.rotul;m.receiveShadow=true;escena.add(m);s.m[i]=m;s.b[i]=null});
  const CEL=24,rej=new Map;for(const e of edif)for(let i=Math.floor(e.bb[0]/CEL);i<=Math.floor(e.bb[2]/CEL);i++)for(let j=Math.floor(e.bb[1]/CEL);j<=Math.floor(e.bb[3]/CEL);j++){const k=i*4096+j;(rej.get(k)||rej.set(k,[]).get(k)).push(e)}
  let marca=0;const cerca=(x,z,r,f)=>{marca++;for(let i=Math.floor((x-r)/CEL);i<=Math.floor((x+r)/CEL);i++)for(let j=Math.floor((z-r)/CEL);j<=Math.floor((z+r)/CEL);j++){const l=rej.get(i*4096+j);if(l)for(const e of l)if(e.vivo&&e.m!==marca){e.m=marca;if(x+r>e.bb[0]&&x-r<e.bb[2]&&z+r>e.bb[1]&&z-r<e.bb[3])f(e)}}};
  const extraer=(e,copia=true)=>{const ps=[];e.S.m.forEach((m,i)=>{const a=e.ini[i],n=e.fin[i]-a;if(!n)return;if(copia){const g=new T.BufferGeometry;for(const k of['position','normal','uv','color']){const s=m.geometry.attributes[k];g.setAttribute(k,new T.BufferAttribute(s.array.slice(a*s.itemSize,(a+n)*s.itemSize),s.itemSize,s.normalized))}g.translate(-e.x,-e.h/2,-e.z);const q=new T.Mesh(g,mats[i]);q.castShadow=true;ps.push(q)}
      const p=m.geometry.attributes.position;p.array.fill(0,a*3,(a+n)*3);p.addUpdateRange(a*3,n*3);p.needsUpdate=true});e.vivo=false;const g=new T.Group;if(ps.length)g.add(...ps);return g};
  // ---- suelos por sector
  const po=n=>({depthTest:false,depthWrite:false,userData:{orden:n}}),SUE=(o,m)=>{m.depthTest=m.depthWrite=false;o.renderOrder=-40+(m.userData.orden||0);return o};
  const capa=(P,m,y,uv)=>{m.side=2;const G=new Map;for(const R of P){const[pt,tr]=triang(R);let mx=0,mz=0;for(let i=0;i<R[0].length;i+=2){mx+=R[0][i];mz+=R[0][i+1]}const s=donde(mx/R[0].length*2,mz/R[0].length*2);const g=G.get(s)||G.set(s,[]).get(s);for(const f of tr)for(const i of[f[0],f[2],f[1]])g.push(pt[i].x,pt[i].y)}
    for(const[s,a]of G){const n=a.length/2,p=new Float32Array(n*3),u=new Float32Array(n*2),q=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=a[i*2];p[i*3+2]=a[i*2+1];u[i*2]=a[i*2]/uv;u[i*2+1]=a[i*2+1]/uv;q[i*3+1]=1}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('normal',new T.BufferAttribute(q,3));const o=SUE(new T.Mesh(g,m),m);o.receiveShadow=true;escena.add(o);s.s.push(o)}};
  const base=new T.Mesh(new T.PlaneGeometry(40000,40000).rotateX(-Math.PI/2),variar(std({map:tx.cesped_d,normalMap:tx.cesped_n,roughness:1,color:0xb4c98a}),.25,.7));const bu=base.geometry.attributes.uv;for(let i=0;i<4;i++)bu.setXY(i,bu.getX(i)*4500,bu.getY(i)*4500);base.receiveShadow=true;SUE(base,base.material);escena.add(base);
  capa(D.urb,variar(std({map:tx.suelo_d,normalMap:tx.suelo_n,roughness:.8,color:new T.Color(1.5,1.52,1.6),...po(1)}),1,.4),.001,2.4);
  capa(D.hort,variar(std({map:tx.cesped_d,roughness:1,color:0xb98f5e,...po(2)}),.6,.7),.0025,3);
  capa(D.beach,variar(std({color:0xead6a6,roughness:1,map:tx.liso_d,...po(2)}),1,.25),.0025,5);
  capa(D.grass,variar(std({map:tx.cesped_d,normalMap:tx.cesped_n,roughness:1,color:0xc8e0a0,...po(3)}),1,.6),.004,2.2);
  capa(D.play,variar(std({map:tx.losa_d,roughness:1,color:0xd8a27a,...po(3)}),1,.4),.005,3);
  capa(D.plaza,variar(std({map:tx.suelo_d,normalMap:tx.suelo_n,roughness:.75,color:new T.Color(1.75,1.85,2.05),...po(2)}),1,.25),.003,1.8);
  {const px=a=>a.map((v,i)=>i%2?57.7+v*.0895:-34.1+v*.0895); // píxel de la ortofoto -> metros
   const lad=(c,n)=>variar(std({map:tx.suelo_d,normalMap:tx.suelo_n,roughness:.8,color:new T.Color(...c),...po(n)}),1,.15);
   capa([[px([85,290,640,400,700,395,985,455,830,775,560,680,20,555])]],lad([1.75,1.62,1.68],2.2),0,1.6);
   capa([[px([118,325,205,330,335,432,268,478,190,497,278,437])],[px([705,425,805,455,690,592,622,602,500,562,560,520])],[px([622,602,690,592,835,745,700,705])],[px([420,560,470,470,500,480,480,560])]],lad([1.02,1.12,1.32],2.4),0,1.6);
   capa([[px([372,392,492,430,470,560,345,520])]],std({map:tx.losa_d,roughness:.8,color:new T.Color(3.6,3.1,2.5),...po(2.6)}),0,2);
   // plaza Mayor: retícula del enlosado y laberinto circular frente al Fadrí
   const ln=std({map:tx.losa_d,color:new T.Color(1.35,1.2,.98),roughness:.85,...po(3.4)}),A=[],a=.235,c=Math.cos(a),n=Math.sin(a),G=(u,v)=>[5+u*c-v*n,17+u*n+v*c],B=(u0,v0,u1,v1)=>A.push([[...G(u0,v0),...G(u1,v0),...G(u1,v1),...G(u0,v1)]]);
   for(let u=-22;u<=24;u+=4.6)B(u,-14,u+.3,14);for(let v=-14;v<=14;v+=4.6)B(-22,v,24,v+.3);
   const ar=(x,z,r,w,f0,f1)=>{const o=[],m=26;for(let i=0;i<=m;i++){const t=f0+(f1-f0)*i/m;o.push(x+Math.cos(t)*r,z+Math.sin(t)*r)}for(let i=m;i>=0;i--){const t=f0+(f1-f0)*i/m;o.push(x+Math.cos(t)*(r-w),z+Math.sin(t)*(r-w))}A.push([o])};
   capa(A.splice(0),ln,0,1.4);const di=[];for(let i=0;i<40;i++)di.push(20.6+Math.cos(i*.157)*5.2,11.7+Math.sin(i*.157)*5.2);capa([[di]],std({map:tx.losa_d,color:new T.Color(2.5,2.3,2.05),roughness:.8,...po(3.45)}),0,2);for(let k=0;k<8;k++){const r=4.9-k*.56;ar(20.6,11.7,r,.17,k*2.1,k*2.1+2.9);ar(20.6,11.7,r,.17,k*2.1+3.2,k*2.1+6.1)}capa(A,std({map:tx.losa_d,color:new T.Color(.62,.56,.52),roughness:.8,...po(3.5)}),0,1.4)}
  capa(D.kerb,std({map:tx.losa_d,roughness:.8,color:0xe6e4de,...po(4)}),.008,1.2);
  capa(D.road,variar(std({map:tx.asfalto_d,normalMap:tx.asfalto_n,roughness:.95,color:0xd2d2d6,...po(5)}),1,.45),.006,4);
  capa(D.water,std({color:0x3f8fa8,roughness:.05,metalness:.1,...po(5)}),.01,3);
  {const m=std({color:0x23688f,roughness:.16,metalness:.15,...po(3)});const h=new T.Mesh(new T.PlaneGeometry(16000,30000).rotateX(-Math.PI/2),m);h.position.set(5400+8000,0,0);SUE(h,m);escena.add(h)}
  // pintura vial y vías del tren, también por sector
  {const G=new Map;const q=(x,z,ux,uz,l,w)=>{const s=donde(x,z),p=G.get(s)||G.set(s,[]).get(s),nx=-uz,nz=ux,P=(a,b)=>[x+ux*l*a+nx*w*b,0,z+uz*l*a+nz*w*b],A=[P(-.5,-.5),P(.5,-.5),P(.5,.5),P(-.5,.5)];for(const i of F6)p.push(...A[i])};
    for(const[x,z,a,w]of D.X){const ux=Math.cos(a),uz=Math.sin(a),n=Math.floor(w);for(let i=0;i<n;i++){const o=-w/2+.5+i*(w/n);q(x-uz*o,z+ux*o,ux,uz,3.2,.5)}}
    for(const[,w,one,P]of D.R){if(w<7||one)continue;for(let i=0;i+3<P.length;i+=2){const dx=P[i+2]-P[i],dz=P[i+3]-P[i+1],L=Math.hypot(dx,dz);for(let s=1;s<L-1;s+=6)q(P[i]+dx/L*s,P[i+1]+dz/L*s,dx/L,dz/L,2,.13)}}
    const hacer=(G,m,y)=>{for(const[s,p]of G){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));const n=new Float32Array(p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new T.BufferAttribute(n,3));const o=SUE(new T.Mesh(g,m),m);o.receiveShadow=true;escena.add(o);s.s.push(o)}};
    hacer(G,std({color:0xe9e9e4,roughness:.8,side:2,...po(7)}),.009);G.clear();
    for(const P of D.rail)for(let i=0;i+3<P.length;i+=2){const dx=P[i+2]-P[i],dz=P[i+3]-P[i+1],L=Math.hypot(dx,dz);q(P[i]+dx/2,P[i+1]+dz/2,dx/L,dz/L,L,3)}hacer(G,std({color:0x8d8174,roughness:1,side:2,...po(6)}),.0075)}
  // un único plano invisible, centrado en la cámara, da la profundidad del suelo a todo lo demás
  const fondo=new T.Mesh(new T.PlaneGeometry(1,1,24,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({colorWrite:false}));fondo.renderOrder=-10;fondo.frustumCulled=false;escena.add(fondo);
  const nivelar=(D0,x=0,z=0)=>{const l=D0*160+60;fondo.scale.set(l,1,l);fondo.position.set(x,0,z)};
  // sierra del Desert de les Palmes: acompaña a la cámara
  const sierra=(()=>{const p=[],c=[],r=(a,b)=>Math.sin(a*3.1+b)*.5+Math.sin(a*7.7+b*2)*.27+Math.sin(a*17.3+b*3)*.14+Math.sin(a*41+b)*.06;for(let k=0;k<2;k++){const R=9000+k*1500,n=200;const H=i=>{const a=i/n*Math.PI*1.35+Math.PI*.78;const e=Math.sin(Math.min(1,i/n*4)*1.57)*Math.sin(Math.min(1,(1-i/n)*4)*1.57);return[Math.cos(a)*R,Math.max(40,(560+k*420)*(.75+.5*r(a,k*2)))*e,Math.sin(a)*R]};for(let i=0;i<n;i++){const a=H(i),b=H(i+1);for(const q of[[a[0],-80,a[2]],[b[0],-80,b[2]],b,[a[0],-80,a[2]],b,a]){p.push(...q);c.push(...(k?[.36,.47,.56]:[.22,.31,.3]))}}}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:2,fog:false}));m.frustumCulled=false;m.material.depthTest=m.material.depthWrite=false;m.renderOrder=-60;escena.add(m);return m})();
  nivelar(.06);
  const mostrar=(x,z,R)=>{for(const s of sec){const d=Math.max(Math.abs(s.x-x),Math.abs(s.z-z))-SEC/2,v=d<R,g=d<R*2.2+300;if(s.v!==v){s.v=v;for(const m of s.m)if(m)m.visible=v}if(s.g!==g){s.g=g;for(const m of s.s)m.visible=g}}sierra.position.set(x,0,z)};
  return{edif,cerca,extraer,nivelar,mostrar,mats,sec,tris};
}
export function estaDentro(x,z,o){let d=false;for(let i=0,n=o.length/2,j=n-1;i<n;j=i++){const zi=o[i*2+1],zj=o[j*2+1];if((zi>z)!==(zj>z)&&x<(o[j*2]-o[i*2])*(z-zi)/(zj-zi)+o[i*2])d=!d}return d}
export function borde(x,z,o,s=[]){let b=1e9,px=0,pz=0;for(let i=0,n=o.length/2;i<n;i++){const j=(i+1)%n,ax=o[i*2],az=o[i*2+1],dx=o[j*2]-ax,dz=o[j*2+1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),qx=ax+dx*t,qz=az+dz*t,d=(x-qx)**2+(z-qz)**2;if(d<b){b=d;px=qx;pz=qz}}s[0]=Math.sqrt(b)*(estaDentro(x,z,o)?-1:1);s[1]=px;s[2]=pz;return s}

export function bordeE(x,z,e,s){let b=null;for(const o of e.os){const t=borde(x,z,o,[]);if(!b||t[0]<b[0])b=t}s[0]=b[0];s[1]=b[1];s[2]=b[2];return s}
