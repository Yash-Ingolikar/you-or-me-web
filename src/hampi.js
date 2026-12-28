// The door to Hampi: the portal, the photograph, the armour, and one courtyard at sunset.
import*as T from'three';import{Kit}from'./kit.js';import{fx,toon,G}from'./gl.js';import{own}from'./gear.js';import{ICE}from'./valley.js';import{rng}from'./util.js';import{Phys}from'./kit.js';
const PI=Math.PI,S=Math.sin,C=Math.cos;
// sunset, river, boulders and the temple tower as one small painting: used in the door and in the photograph
const PAINT=`vec3 hampiPic(vec2 p,float t){vec3 s=mix(vec3(1.9,.92,.36),vec3(.62,.34,.62),smoothstep(-.1,.95,p.y));vec2 q=p-vec2(.22,.20);float d=length(q);s+=vec3(1.5,.75,.25)*exp(-d*3.2)*.55;s=mix(s,vec3(2.6,1.9,1.0),smoothstep(.145,.13,d));
 float b=.02+.10*nz(vec2(p.x*.22+.1,.3)).r+.05*abs(sin(p.x*7.+1.));s=mix(s,vec3(.58,.30,.36),step(p.y,b+.03));
 {float x=abs(p.x+.42),h=clamp((p.y+.02)/.62,0.,1.);float w=mix(.19,.055,h)+.012*step(.5,fract(h*8.));if(p.y>-.02&&p.y<.60&&x<w)s=mix(vec3(.42,.20,.27),vec3(.95,.48,.28),smoothstep(-.1,.12,p.x+.42)*.6+.25*step(.62,fract(h*8.)));if(length(vec2(x*1.4,p.y-.62))<.065)s=vec3(.62,.30,.28);}
 if(p.y<0.){float r=nz(vec2(p.x*.6,p.y*3.4+t*.05)).r;s=mix(vec3(.72,.36,.40),vec3(2.0,1.15,.55),smoothstep(.45,.62,r)*smoothstep(.55,.0,abs(p.x-.22)));}
 for(int i=0;i<5;i++){float f=float(i);vec2 c=vec2(-.95+f*.47+.07*sin(f*5.),-.62+.12*sin(f*3.1)),e=(p-c)/vec2(.25+.05*sin(f*2.),.17);if(dot(e,e)<1.)s=mix(vec3(.24,.13,.21),vec3(.70,.35,.27),smoothstep(.1,1.1,e.y+e.x*.4));}
 return s;}`;
export function portal(){const g=new T.Group,U={uT:{value:0}},R=3.4;const m=new T.Mesh(new T.CircleGeometry(R,72),fx({uniforms:U,fHead:'uniform float uT;'+PAINT,fs:`vec2 q=vUv*2.-1.;float r=length(q),a=atan(q.y,q.x);float n=nz(vec2(a*.32+uT*.05,r*.5-uT*.16)).r;float e=.80+.13*(n-.5)*2.;if(r>e+.16)discard;
 float sw=smoothstep(.35,.95,r);vec2 p=q*mat2(cos(sw*.3),-sin(sw*.3),sin(sw*.3),cos(sw*.3));vec3 pic=hampiPic(p*1.12+vec2(.0,.06),uT)*.74;float rim=smoothstep(.17,.0,abs(r-e)),arm=smoothstep(.55,.70,nz(vec2(a*.65-r*1.6+uT*.2,r*.8)).r)*smoothstep(.45,.95,r);
 c=vec4(pic+vec3(1.5,.62,.18)*arm*.6+vec3(2.6,1.25,.42)*rim*rim,step(r,e)+rim*step(e,r));`}));m.renderOrder=6;g.add(m);
 // sparks that run around the edge
 const s=new T.Mesh(new T.RingGeometry(R*.74,R*1.35,90,1),fx({add:true,uniforms:U,fHead:'uniform float uT;',fs:`vec2 q=(vUv*2.-1.)*1.35;float r=length(q),a=atan(q.y,q.x);float k=nz(vec2(a*1.4+uT*.6,r*2.-uT*.5)).r;c=vec4(vec3(1.3,.55,.18)*smoothstep(.60,.78,k)*smoothstep(1.34,.86,r)*smoothstep(.72,.9,r),1.);`}));s.renderOrder=7;g.add(s);
 return{g,t(v){U.uT.value=v}}}
// a small square photograph with a white border: the two of them, a long time ago
let PM;export function photo(){PM||=toon({noInk:true,rim:0,edge:0,side:T.DoubleSide,fHead:PAINT,fBase:`vec2 q=vUv;bool in_=q.x>.07&&q.x<.93&&q.y>.20&&q.y<.94;if(in_){vec2 p=(q-vec2(.5,.57))/vec2(.43,.37);base=min(hampiPic(p,0.)*.62,vec3(1.05));
 {vec2 w=p-vec2(.30,-.36);float d=length(w);if(d<.24)base=mix(vec3(.36,.22,.24),vec3(.72,.48,.36),step(.5,fract(atan(w.y,w.x)*1.9))*step(.07,d)*step(d,.19)+step(.20,d));if(abs(p.x-.48)<.46&&p.y>-.16&&p.y<.22)base=vec3(.55,.36,.32)*(.8+.35*step(.5,fract(p.x*7.)));if(abs(p.x-.48)<.52-max(0.,p.y-.22)*2.&&p.y>=.22&&p.y<.36)base=vec3(.42,.27,.29);}
 for(int i=0;i<2;i++){float f=float(i);vec2 h=p-vec2(-.36+f*.20,-.18-f*.05);vec3 cl=i==0?vec3(.16,.42,.32):vec3(.86,.34,.30);if(length(h)<.075)base=vec3(.72,.47,.34);if(length(h-vec2(0.,.025))<.078&&h.y>.01)base=vec3(.13,.09,.11);if(i==1&&abs(h.x)<.085&&h.y<.03&&h.y>-.14&&length(h)>.07)base=vec3(.13,.09,.11);if(abs(h.x)<.10+max(0.,-h.y-.3)*.12&&h.y<-.07&&h.y>-.62)base=cl;}}else base=vec3(1.05,1.02,.96);`});const m=new T.Mesh(new T.PlaneGeometry(.115,.135),PM);return m}
// ---- bronze
const BZ=0xb9803a,BD=0x7a4c24,GD=0xe8b860;let AM;const am=()=>AM||=own({spec:.9,rim:.8,noInk:false});
// ---- the courtyard. Local axes: the heroes stand at +z and look along -z, into the sun
const ST=[0xc98a5e,0xb87a54,0xd69a68,0xa86c50];
export function hampi(W){const g=new T.Group,R=rng(77),x=6,z=42,y=ICE+.4,ry=2.007;g.position.set(x,y,z);g.rotation.y=ry;const k=new Kit,c=()=>ST[R()*4|0];
 const stone=toon({vc:true,rim:.4,soft:.03,edge:1,side:T.DoubleSide,twoSided:true,fBase:`if(vC.a>.4)emit=clamp(vC.a,0.,1.);float n=triN(vW*.55,N)*.6+triN(vW*2.6,N)*.4;base*=.72+.56*n;{float dd=distance(vW,cameraPosition);if(dd<30.)N=bumpN(N,vW,n,.05*smoothstep(30.,6.,dd));}`});
 // ground: warm granite, paved in the middle
 k.sheet((u,v)=>{const X=u*330,Z=v*330,r=Math.hypot(X,Z);return[X,r<34?-.06:-.06+Math.min(1,(r-34)/60)*(S(X*.05)*1.6+C(Z*.043+1)*1.5-1.5),Z]},90,90,0xb87a50);for(let i=-7;i<=7;i++)for(let j=-7;j<=8;j++){if(R()<.07)continue;k.box(i*2.05+(j%2)*.5,-.05,j*2.05,1.98,.12+R()*.03,1.98,c())}
 // the stone chariot
 k.at(3.6,0,-8.5,.34,0,0,K=>{K.box(0,.25,0,4.6,.5,7.0,ST[1]);K.box(0,.62,0,4.0,.26,6.2,ST[2]);K.box(0,1.6,.1,3.0,1.7,4.6,ST[0]);for(let i=0;i<8;i++)for(const s of[-1,1])K.box(s*1.53,1.6,-1.9+i*.57,.08,1.5,.22,i%2?ST[2]:ST[1]);K.box(0,2.52,.1,3.5,.18,5.1,ST[2]);for(const s of[-1,1])for(const e of[-1,1]){K.box(s*1.22,3.45,.1+e*1.85,.36,1.8,.36,ST[1]);K.box(s*1.22,3.45,.1+e*.6,.28,1.8,.28,ST[2])}K.box(0,3.4,.1,1.5,1.6,2.8,ST[3]);K.box(0,4.42,.1,3.6,.22,5.2,ST[2]);for(let i=0;i<4;i++)K.box(0,4.72+i*.42,.1,2.9-i*.62,.42,4.1-i*.9,ST[i%2?1:2]);K.sph(0,6.55,.1,.46,ST[2],{s:[1,1.1,1]});K.cyl(0,7.15,.1,.09,.02,.6,ST[0]);
  for(const s of[-1,1])for(const e of[-1,1])K.at(s*1.86,1.12,.1+e*1.75,0,0,PI/2,w=>{w.cyl(0,0,0,1.08,1.08,.34,ST[1],{seg:26});w.cyl(0,-s*.18,0,.88,.88,.10,ST[3],{seg:26});w.cyl(0,-s*.24,0,.30,.26,.20,ST[2],{seg:14});for(let i=0;i<8;i++){const t=i*PI/4;w.box(S(t)*.60,-s*.24,C(t)*.60,.15,.10,.64,ST[2],{ry:t})}});
  for(const s of[-1,1])K.at(s*.95,0,4.4,s*-.12,0,0,e=>{e.sph(0,1.05,-.1,.62,ST[0],{s:[.85,.95,1.25],seg:14,seg2:10});e.sph(0,1.5,.72,.40,ST[2],{s:[.9,1.05,.9]});for(const a of[-1,1]){e.box(a*.30,.35,.38,.26,.8,.28,ST[1]);e.box(a*.30,.35,-.55,.26,.8,.28,ST[1]);e.sph(a*.42,1.55,.62,.30,ST[1],{s:[.2,1,.8]})}for(let i=0;i<6;i++)e.cyl(0,1.35-i*.2,1.08+S(i*.6)*.12,.15-i*.013,.14-i*.013,.24,ST[2],{seg:8})})});
 // two pillared halls
 for(const s of[-1,1]){const X=s*17;k.box(X,.45,-7,9,.9,30,ST[1]);k.box(X,5.0,-7,10.4,.5,31.4,ST[2]);k.box(X,5.45,-7,9.4,.5,30.4,ST[0]);for(let i=0;i<9;i++)for(const q of[-3.6,0,3.6]){const Z=-20.4+i*3.35;k.box(X+q,1.35,Z,.86,.9,.86,c());k.cyl(X+q,2.6,Z,.34,.31,1.7,c(),{seg:8});k.box(X+q,3.5,Z,.74,.34,.74,c());k.box(X+q,4.3,Z,.5,1.3,.5,c());k.box(X+q,4.72,Z,1.3,.24,1.0,c())}for(let i=0;i<14;i++)k.box(X-s*4.9,6.0,-21+i*2.15,.5,.7,1.1,c(),{rx:.0});for(let i=0;i<4;i++)k.box(X-s*(4.9+i*.4),.72-i*.2,1.5,.5,.2+.0,4,c())}
 // the tower, far off, with the sun beside it
 k.at(-26,0,-92,.18,0,0,K=>{K.box(0,5,0,24,10,15,ST[1]);K.box(0,3.6,7.6,5.5,7.2,.6,0x5a3430);for(let i=0;i<10;i++){const q=1-i*.082;K.box(0,11.8+i*3.5,0,20*q,2.9,12*q,c());K.box(0,13.4+i*3.5,0,21.4*q,.6,13.2*q,ST[2]);for(let j=0;j<7;j++){K.box((j-3)*2.85*q,11.7+i*3.5,6.1*q,1.3*q,2.1,.9,ST[(i+j)%4]);K.sph((j-3)*2.85*q,13.2+i*3.5,6.3*q,.62*q,ST[2])}}K.at(0,47.8,0,0,0,PI/2,q=>q.cyl(0,0,0,3.0,3.0,7.6,ST[2],{seg:16}));for(let i=0;i<5;i++)K.cyl((i-2)*1.5,51.6,0,.3,.04,2.2,0xe8b860,{seg:7})});
 // boulders, stacked the way only Hampi stacks them
 const heap=(X,Z,s,n)=>{for(let i=0;i<n;i++){const l=Math.floor(Math.sqrt(i)*.9),a=R()*6.28,r=(1-l/5)*s*(.3+R()*1.1);k.at(X+S(a)*r*1.5,l*s*.62+s*.2,Z+C(a)*r,R()*6,R()*.5,R()*.5,q=>q.sph(0,0,0,s*(.55+R()*.42),c(),{s:[1.25+R()*.4,.82+R()*.25,1],seg:14,seg2:10}))}};
 for(let i=0;i<34;i++){const a=i/34*6.28,r=66+R()*110;if(Math.abs(S(a)*r+26)<24&&C(a)*r<-60)continue;heap(S(a)*r,C(a)*r,3+R()*7,7+R()*9|0)}heap(-9,-26,1.6,8);heap(25,14,1.9,9);heap(-23,15,1.5,8);
 // palms
 for(const[X,Z]of[[-10,-34],[12,-31],[29,-32],[-31,8],[-29,-38],[31,6]]){const h=8+R()*4,l=(R()-.5)*2.4;for(let i=0;i<9;i++){const t=i/9;k.cyl(X+l*t*t,h*(t+.055),Z,.26-.10*t,.25-.10*t,h/8.6,0x6a4a3a,{seg:7})}for(let i=0;i<11;i++){const a=i/11*6.28+R()*.3,L=3+R();k.sheet((u,v)=>{const t=(v+1)/2,rr=t*L;return[X+l+S(a)*rr+C(a)*u*.42*S(t*PI*.92+.12),h+.9*S(t*2.5)-t*t*2.6-Math.abs(u)*.16,Z+C(a)*rr-S(a)*u*.42*S(t*PI*.92+.12)]},2,6,i%2?0x3f6a3a:0x587a3e)}}
 // lamps along the court
 for(const s of[-1,1])for(let i=0;i<5;i++){k.cyl(s*7.4,.45,8-i*4.6,.20,.13,.9,c(),{seg:8});k.sph(s*7.4,1.0,8-i*4.6,.12,[1.9,1.0,.35],{em:1})}
 const m=k.mesh(stone);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
 // two guards that everyone took for carvings
 const GU=[-1,1].map(s=>{const q=new T.Group,K=(f,p,X=0,Y=0,Z=0)=>{const e=new Kit;f(e);const M=e.mesh(stone),h=new T.Group;h.position.set(X,Y,Z);M.castShadow=true;h.add(M);p.add(h);return h};K(e=>{e.box(0,.5,0,2.6,1,2.6,ST[1]);e.box(0,1.08,0,2.2,.2,2.2,ST[2])},g,s*6.8,0,-6.5);q.position.set(s*6.8,1.16,-6.5);q.rotation.y=-s*.5;g.add(q);
  K(e=>{for(const a of[-1,1]){e.box(a*.36,.7,0,.42,1.4,.5,ST[0]);e.box(a*.36,.12,.14,.5,.24,.8,ST[2])}e.box(0,1.55,0,1.25,.5,.66,ST[2]);for(let i=0;i<6;i++)e.box(-.52+i*.21,1.28,.36,.17,.5,.08,i%2?ST[1]:ST[2])},q);const top=K(e=>{e.sph(0,.62,0,.78,ST[0],{s:[1.05,1,.66],seg:16,seg2:12});e.sph(0,.95,.10,.70,ST[2],{s:[1.12,.55,.62]});for(const a of[-1,1]){e.sph(a*.82,1.12,0,.34,ST[2]);e.cyl(a*1.0,.55,.12,.20,.24,1.0,ST[0],{seg:9,rz:a*.16})}},q,0,1.75,0);
  const hd=K(e=>{e.sph(0,.30,.04,.36,ST[2],{s:[.95,1.1,1]});e.cyl(0,.78,0,.40,.20,.5,ST[1],{seg:12});e.cyl(0,1.12,0,.20,.05,.36,ST[2],{seg:10});for(const a of[-1,1]){e.sph(a*.13,.32,.36,.055,[2.2,1.0,.25],{em:1});e.box(a*.15,.42,.36,.20,.06,.10,ST[3]);e.box(a*.40,.25,0,.10,.46,.22,ST[1])}e.box(0,.10,.37,.40,.09,.10,ST[3])},top,0,1.42,0);const ma=K(e=>{e.cyl(0,0,0,.10,.09,3.0,ST[1],{seg:8});e.sph(0,1.5,0,.44,ST[2],{s:[1,1.2,1]});for(let i=0;i<6;i++)e.box(S(i*1.047)*.42,1.5,C(i*1.047)*.42,.10,.7,.10,ST[1],{ry:i*1.047})},q,s*1.05,1.5,.55);ma.rotation.x=.12;const eye=hd.children[0].material;hd.rotation.x=.55;top.rotation.x=.16;return{q,top,hd,ma,eye}});
 W.scene.add(g);const phys=new Phys;phys.cyl(x,z,240,y);
 return{g,x,y,z,ry,phys,
  // local to world
  at(X,Y,Z){return new T.Vector3(x+X*C(ry)+Z*S(ry),y+Y,z-X*S(ry)+Z*C(ry))},
  wake(){GU.forEach((o,i)=>W.wait(.3+i*.7).then(()=>{W.au.fx('creak');W.fx.puff(this.at((i?1:-1)*6.8,1.4,-6),14,4,.8);W.anim(1.3,k=>{const e=k*k*(3-2*k);o.hd.rotation.x=.55-.62*e;o.top.rotation.x=.16-.18*e;o.q.rotation.y=(i?-1:1)*(.5+e*.35);o.ma.position.y=1.5+e*.5;o.ma.rotation.x=.12-.55*e})}))}}}
