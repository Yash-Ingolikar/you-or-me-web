// Terrain chunks, GPU grass & flowers, sea, wind particles.
import*as T from'three';import{G,toon,fx}from'./gl.js';import{WORLD,HALF,TX,heightAt,H,N}from'./map.js';import{rng}from'./util.js';import{COAST as C0}from'./coast.js';
// the street, drawn from its distance to the sea wall: tiles, kerbs, lanes, and lamps in wet tar
const COAST=C0+`
void cityG(vec3 w,inout vec3 base,out float wet){vec2 q=coast(w.xz);float d=q.x,s=q.y*1.06;float dist=distance(w,cameraPosition),aa=clamp(dist*.004,.012,.5),far=smoothstep(120.,30.,dist);vec4 n=texture(uNoise,w.xz*.05),m=texture(uNoise,w.xz*.31);wet=0.;
 if(d<0.){base=mix(vec3(.27,.26,.26),vec3(.44,.42,.40),n.r);return;}
 if(d<12.){vec2 t=vec2(d,s)/.62;t.x+=.5*mod(floor(t.y),2.);vec2 g=abs(fract(t)-.5);float jo=smoothstep(.46-aa,.49,max(g.x,g.y))*far;base=mix(vec3(.60,.50,.43),vec3(.70,.60,.51),hash1(floor(t)))*(.86+.28*n.r);float wv=sin(s*.42)*1.1;float band=smoothstep(.32+aa,.32-aa,abs(d-6.2-wv))+smoothstep(.32+aa,.32-aa,abs(d-6.2+wv));base=mix(base,vec3(.36,.30,.30),min(band,1.)*.72);base*=1.-.30*jo;wet=.28*smoothstep(.45,.62,n.a);}
 else if(d<34.){if(d>22.&&d<24.6)return;float a=d<23.?d-12.2:33.9-d;base=mix(vec3(.155,.155,.175),vec3(.235,.23,.24),n.r*.7+m.r*.3);base*=.92+.16*m.b*far;float lane=min(abs(a-3.4),abs(a-6.7));float mk=smoothstep(.09+aa,.09-aa*.5,lane)*step(.45,fract(s/7.))+smoothstep(.07+aa,.07-aa*.5,abs(a-.45))+smoothstep(.07+aa,.07-aa*.5,abs(a-9.5));base=mix(base,vec3(.80,.78,.70),min(mk,1.)*(.55+.35*m.r));for(int i=0;i<3;i++){float zc=float(i)*62.-28.;float e=abs(s-zc);if(e<2.2)base=mix(base,vec3(.80,.78,.70),step(.5,fract(d*.9))*.8);}
  wet=.35+.65*smoothstep(.42,.60,n.a*.6+n.r*.4);}
 else if(d<38.){vec2 t=vec2(d,s)/.9;vec2 g=abs(fract(t)-.5);base=vec3(.56,.52,.49)*(.85+.25*n.r)*(.95+.1*hash1(floor(t)))*(1.-.3*smoothstep(.47-aa,.495,max(g.x,g.y))*far);wet=.2;}
 else{base=mix(vec3(.38,.36,.36),vec3(.48,.45,.43),n.r)*(.9+.2*m.r);wet=.25*smoothstep(.5,.6,n.a);}}
vec3 wetC(vec3 c,vec3 w,vec3 N,float wet){if(wet<=0.)return c;vec3 V=normalize(cameraPosition-w);vec4 a=texture(uNoise,w.xz*.23),b=texture(uNoise,w.xz*1.3);vec3 n=normalize(vec3((a.r-.5)*.10+(b.r-.5)*.05,1.,(a.a-.5)*.10+(b.a-.5)*.05));vec3 R=reflect(-V,n);float f=.03+.97*pow(1.-max(dot(n,V),0.),5.);c=mix(c*mix(1.,.72,wet),skyGrad(normalize(vec3(R.x,max(R.y,.02)*.8,R.z))),wet*min(f*1.1,.62));
 // the lamps, pulled long towards you
 float sg=sign(cameraPosition.z-w.z);vec2 q=coast(w.xz);float k0=floor(q.y/24.);for(int i=0;i<5;i++){float s=(k0+.5-sg*(float(i)-.5))*24.;s=floor(s/24.+.5)*24.;float t=-180.*s/52900.,l=sqrt(1.+t*t);vec2 nr=vec2(1.,-t)/l,p=vec2(shoreX(s),s)+nr*23.3;for(int j=0;j<2;j++){vec3 L=vec3(p.x,12.9,p.y);L.xz+=nr*(float(j)*5.4-2.7);vec3 D=normalize(L-w);vec2 hr=normalize(R.xz),hd=normalize(D.xz);float side=1.-dot(hr,hd);float up=abs(D.y-R.y);float sp=exp(-side*420.)*exp(-up*up*22.);c+=vec3(1.5,.92,.42)*sp*wet*uNight*1.15*min(1.,f*8.+.25);}}return c;}`;
// the frozen lake: cracks at two depths, trapped air, the sky lying on top of it
const ICE=`
vec3 iceG(vec3 w,vec3 base,float d){vec3 V=normalize(cameraPosition-w);vec2 p=w.xz,q=p-V.xz/max(V.y,.12)*.9;float lod=smoothstep(140.,20.,d);
 float a=texture(uNoise,p*.021+texture(uNoise,p*.02).ra*.05).g,b=texture(uNoise,q*.034+.4).g,f=texture(uNoise,p*.11+.2).g;vec4 n=texture(uNoise,q*.012);
 vec3 c=mix(base*.55,base*1.12,smoothstep(.35,.68,n.r));c=mix(c,vec3(.02,.12,.20),smoothstep(.55,.72,n.a)*.45);
 c=mix(c,vec3(.72,.92,1.02),smoothstep(.030,.004,b)*.45);c=mix(c,vec3(.93,1.,1.06),smoothstep(.022,.003,a)*.9);c=mix(c,vec3(.85,.97,1.03),smoothstep(.02,.0,f)*.35*lod);
 vec2 u=q*2.2;vec2 id=floor(u);float h=hash1(id);float r=length(fract(u)-.5-.3*(vec2(h,fract(h*7.))-.5));c=mix(c,vec3(.80,.95,1.),smoothstep(.05+.13*h,.02+.10*h,r)*step(.72,h)*.55*lod);
 float dr=smoothstep(.52,.66,texture(uNoise,p*.016+vec2(.3,.1)).r+(texture(uNoise,p*.2).a-.5)*.2);return mix(c,vec3(.93,.96,1.03),dr*.8);}
vec3 iceR(vec3 c,vec3 w,float k){vec3 V=normalize(cameraPosition-w);vec4 a=texture(uNoise,w.xz*.31);vec3 n=normalize(vec3((a.r-.5)*.07,1.,(a.a-.5)*.07));vec3 R=reflect(-V,n);float f=.05+.95*pow(1.-max(dot(n,V),0.),4.);vec3 s=skyGrad(normalize(vec3(R.x,max(R.y,.02),R.z)));c=mix(c,s,k*min(f*.95,.72));vec3 H=normalize(V+uSunPos);c+=uFogSun*pow(max(dot(n,H),0.),420.)*1.6*k*(1.-uNight);return c;}`;
const HMV=`float hAt(vec2 p){return textureLod(uHm,wuv(p),0.).r;}`;
export class Land{
 constructor(scene){this.scene=scene;this.chunks=[];const CS=64,n=WORLD/CS;
 const mk=(seg)=>{const g=new T.BufferGeometry,p=[],ix=[],m=seg+3;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=Math.min(Math.max(i-1,0),seg),b=Math.min(Math.max(j-1,0),seg);const sk=(i==0||j==0||i==m-1||j==m-1)?1:0;p.push(a/seg*CS,sk,b/seg*CS)}
  for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i,b=a+1,c=a+m,d=c+1;ix.push(a,c,b,b,c,d)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.length).fill(0).map((_,i)=>i%3==1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);return g};
 this.geo=[mk(64),mk(32),mk(16),mk(8)];
 const mat=toon({veins:1,rim:0,edge:.55,soft:.05,vHead:HMV,fHead:COAST+ICE,vWorld:`worldPosition.y=hAt(worldPosition.xz)-position.y*3.;wn=normalize(textureLod(uNm,wuv(worldPosition.xz),0.).xyz*2.-1.);`,
 fBase:`float wet=0.;vec2 wp=wuv(vW.xz);N=normalize(texture(uNm,wp).xyz*2.-1.);vec4 cm=texture(uCm,wp);base=cm.rgb;
 vec4 n1=texture(uNoise,vW.xz*.045),n2=texture(uNoise,vW.xz*.011);float d=distance(vW,cameraPosition);
 // painterly dabs
 float dab=smoothstep(.46,.52,n1.r)*.5+smoothstep(.56,.60,n1.a)*.5;base*=mix(1.,.90+.17*dab,smoothstep(500.,40.,d));base*=.95+.12*smoothstep(.4,.6,n2.r);
 // cliffs: layered ink-wash rock
 float slope=1.-N.y;float rk=smoothstep(.25,.33,slope+(n1.r-.5)*.09);
 float st=texture(uNoise,vec2((vW.x+vW.z)*.012,vW.y*.075)).r;float cr=texture(uNoise,vec2((vW.x-vW.z)*.05,vW.y*.028)).r;
 vec3 rock=mix(vec3(.50,.47,.52),vec3(.73,.68,.66),smoothstep(.42,.50,st));rock=mix(rock,vec3(.86,.80,.74),smoothstep(.57,.61,cr)*.7);rock*=1.-.30*smoothstep(.40,.36,cr);
 rock=mix(rock,vec3(.60,.62,.76),smoothstep(60.,110.,vW.y)*.7);rock=mix(rock,cm.rgb,smoothstep(.62,.68,n1.a+N.y*.18)*.55);
 float ice=0.;if(uSnow>.5){ice=texture(uRegion,wp).r;vec4 b1=texture(uNoise,vW.xz*.0055);st=texture(uNoise,vec2((vW.x-vW.z)*.007+b1.a*.5,vW.y*.030+b1.r*.9)).r;cr=texture(uNoise,vec2((vW.x+vW.z)*.024+b1.r*.6,vW.y*.016)).r;rk=smoothstep(.30,.40,slope+(b1.r-.5)*.42+(st-.5)*.24);rock=mix(vec3(.25,.27,.36),vec3(.47,.48,.56),smoothstep(.40,.56,st));rock=mix(rock,vec3(.60,.60,.66),smoothstep(.56,.62,cr)*.6);rock*=1.-.35*smoothstep(.42,.36,cr);rock=mix(rock,vec3(.93,.96,1.05),smoothstep(.56,.62,texture(uNoise,vec2((vW.x+vW.z)*.006,vW.y*.05)).a*.5+N.y*.42));
  float rp=texture(uNoise,vec2(vW.x*.055+vW.z*.02,vW.z*.21-vW.x*.05)).r;float lo=smoothstep(90.,12.,d);base=mix(base,vec3(1.0,1.02,1.08)*(.92+.10*b1.a),.55*(1.-ice)*smoothstep(.45,.75,dot(base,vec3(.333))));base*=.97+.08*smoothstep(.40,.60,rp)*lo;N=normalize(N+vec3(0.,0.,(rp-.5)*.34*lo)*(1.-ice));if(ice>.01)base=mix(base,iceG(vW,base,d),ice);rk*=1.-ice;}
 if(uWarm>.5){rk=smoothstep(.30,.42,slope+(n1.r-.5)*.14);rock=mix(vec3(.56,.38,.30),vec3(.83,.62,.46),smoothstep(.38,.60,cr*.6+n1.r*.4));rock*=1.-.35*smoothstep(.54,.70,texture(uNoise,vec2((vW.x+vW.z)*.06,vW.y*.006)).r);rock=mix(rock,cm.rgb,smoothstep(.60,.70,n1.a+N.y*.2)*.6);float pv=smoothstep(.35,.62,texture(uRegion,wp).r+(n1.r-.5)*.3);if(pv>.0&&d<170.){vec2 q=vW.xz/vec2(1.9,1.25);float r=floor(q.y);q.x+=hash1(vec2(r,4.));vec2 g=abs(fract(q)-.5);float jo=min((.5-g.x)*1.9,(.5-g.y)*1.25);float lo=smoothstep(110.,22.,d);base*=mix(1.,mix(.50,1.,smoothstep(.0,.07,jo))*(.86+.26*hash1(vec2(floor(q.x),r))),pv*lo);N=normalize(mix(N,bumpN(N,vW,smoothstep(.0,.08,jo)+n1.r*.4,.05),pv*lo*step(d,34.)));}}
 if(uCity>.5)rk=0.;base=mix(base,rock,rk);edge=mix(.0,.75,rk);if(uCity>.5)cityG(vW,base,wet);
 // wet caustics
 if(vW.y<.35){float ca=texture(uNoise,vW.xz*.05+uTime*.006).g*texture(uNoise,vW.xz*.043-uTime*.007).g;base+=smoothstep(.03,.006,ca)*.16*smoothstep(.3,-.4,vW.y)*smoothstep(-6.,-1.,vW.y);}`,
 fPost:`if(uCity>.5)c=wetC(c,vW,N,wet);if(uRain>.01)c=wetC(c,vW,N,uRain*(.30+.70*smoothstep(.44,.60,n1.r*.6+n2.a*.4))*(1.-rk));if(uSnow>.5){if(ice>.01)c=iceR(c,vW,ice);
 // the sun picks out single crystals, and snow in shade is blue
 vec2 gp=vW.xz*26.;vec2 gi=floor(gp);float gh=hash1(gi);vec3 gv=normalize(cameraPosition-vW);float gl=step(.985,gh)*pow(.5+.5*sin(gh*900.+dot(gv.xz,vec2(37.,29.))+uTime*.4),24.)*smoothstep(26.,5.,d)*smoothstep(.4,.1,length(fract(gp)-.5));c+=vec3(1.4,1.35,1.25)*gl*(1.-rk)*(1.-ice)*sh;}float g0=gust(vW.xz)*smoothstep(.2,.8,cm.a)*(1.-rk);c+=c*g0*.13;`});
 this.mat=mat;for(let j=0;j<n;j++)for(let i=0;i<n;i++){let lo=1e9,hi=-1e9;const s=CS/TX;for(let b=0;b<=s;b+=2)for(let a=0;a<=s;a+=2){const h=H[Math.min(N-1,j*s+b)*N+Math.min(N-1,i*s+a)];if(h<lo)lo=h;if(h>hi)hi=h}
  if(hi<-13)continue;const m=new T.Mesh(this.geo[3],mat);m.position.set(i*CS-HALF,0,j*CS-HALF);m.updateMatrixWorld();m.matrixAutoUpdate=false;m.receiveShadow=true;m.frustumCulled=false;m.box=new T.Box3(new T.Vector3(m.position.x,lo-4,m.position.z),new T.Vector3(m.position.x+CS,hi+1,m.position.z+CS));this.chunks.push(m);scene.add(m)}
 // grass
 this.grass=[this.mkGrass(60,15000,0),this.mkGrass(190,17000,1)];this.flowers=this.mkFlowers();
 this.water()}
 bounds(){const s=64/TX;for(const m of this.chunks){let lo=1e9,hi=-1e9;const i=(m.position.x+HALF)/TX|0,j=(m.position.z+HALF)/TX|0;for(let b=0;b<=s;b+=2)for(let a=0;a<=s;a+=2){const h=H[Math.min(N-1,j+b)*N+Math.min(N-1,i+a)];if(h<lo)lo=h;if(h>hi)hi=h}m.box.min.y=lo-4;m.box.max.y=hi+1}}
 mkGrass(S,n,far){const g=new T.InstancedBufferGeometry,p=[],nm=[],uv=[],ix=[];const R=rng(3+far);const bl=far?3:5,seg=far?1:2;
  for(let b=0;b<bl;b++){const a=R()*6.28,r=far?.55*R():.22*Math.sqrt(R()),ox=Math.cos(b*2.4)*r,oz=Math.sin(b*2.4)*r,w=(far?.15:.048)*(.8+R()*.5),h=(.7+R()*.5),ln=(.18+R()*.28)*h,dx=Math.cos(a),dz=Math.sin(a),b0=p.length/3;
   for(let s=0;s<seg;s++){const t=s/seg,ww=w*(1-t*.45),q=ln*t*t;p.push(ox-dz*ww+dx*q,h*t,oz+dx*ww+dz*q,ox+dz*ww+dx*q,h*t,oz-dx*ww+dz*q);nm.push(dx,1,dz,dx,1,dz);uv.push(0,t,1,t)}
   p.push(ox+dx*ln,h,oz+dz*ln);nm.push(dx,1,dz);uv.push(.5,1);for(let s=0;s<seg-1;s++){const k=b0+s*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}const k=b0+(seg-1)*2;ix.push(k,k+1,k+2)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const o=new Float32Array(n*4);const k=Math.ceil(Math.sqrt(n));for(let i=0;i<n;i++){o[i*4]=((i%k)+R())/k;o[i*4+1]=((i/k|0)+R())/k;o[i*4+2]=R();o[i*4+3]=R()}g.setAttribute('off',new T.InstancedBufferAttribute(o,4));g.instanceCount=n;g.full=n;
  const m=toon({rim:0,edge:0,soft:.12,side:T.DoubleSide,vHead:HMV+`attribute vec4 off;varying float vH;varying float vG;varying vec3 vB;`,fHead:'varying float vH;varying float vG;varying vec3 vB;',
  vLocal:`float S=${S.toFixed(1)};vec2 ce=cameraPosition.xz+uCamF.xz*S*.36;vec2 b=off.xy*S;b+=floor((ce-b)/S+.5)*S;vec4 cm=textureLod(uCm,wuv(b),0.);float tall=textureLod(uRegion,wuv(b),0.).a;float dc=distance(b,cameraPosition.xz);
  float keep=step(off.z,cm.a*1.05-.03);float sc=keep*(1.-smoothstep(S*.62,S*.82,dc))${far?'*smoothstep(26.,44.,dc)':''};float hh=(.28+tall*1.05)*(.65+.6*off.w)*${far?'1.12':'1.'};float ca=cos(off.w*40.),sa=sin(off.w*40.);transformed.xz=mat2(ca,sa,-sa,ca)*transformed.xz*(1.+tall*.5)*sc*(1.+dc*.012);transformed.y*=hh*sc;float k=uv.y*uv.y*hh*sc;`,
  vWorld:`vec2 sw=sway(b,1.)*k*1.15;worldPosition.xz=b+transformed.xz+sw;float hb=hAt(b);worldPosition.y=hb+transformed.y-dot(sw,sw)*.35;if(sc<=0.)worldPosition.y=-900.;
  vec3 pv=vec3(b.x,hb,b.y)-uPlayer.xyz;float pd=length(pv);float pu=smoothstep(1.35,.2,pd)*uv.y;worldPosition.xz+=pv.xz/max(pd,.05)*pu*.55*hh;worldPosition.y-=pu*.38*hh;
  if(uPulse.z>0.){vec2 q=b-uPulse.xy;float qd=length(q);float pw=smoothstep(3.5,0.,abs(qd-uPulse.z))*uPulse.w*uv.y*hh;worldPosition.xz+=q/max(qd,.1)*pw;worldPosition.y-=pw*.4;}
  vec3 tn=normalize(textureLod(uNm,wuv(b),0.).xyz*2.-1.);wn=normalize(tn+vec3(normal.x,0.,normal.z)*.22);vH=uv.y;vG=gust(b);vB=cm.rgb;`,
  fBase:`base=vB*mix(vec3(.80,.88,.84),vec3(1.17,1.13,.98),vH);`,fShade:`c=toon(base,N,vW,sh,0.,0.,.12);c+=base*vH*(vG*.34)*uSunCol*(.35+.65*sh);vec3 V=normalize(vW-cameraPosition);c+=base*uSunCol*pow(max(dot(V,uSunDir),0.),4.)*vH*.5*sh;`});
  const me=new T.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;this.scene.add(me);return me}
 mkFlowers(){const n=5200,S=80,g=new T.InstancedBufferGeometry,R=rng(9);const p=[],nm=[],uv=[],ix=[];
  // stem + tilted bloom
  p.push(-.012,0,0,.012,0,0,0,1,0);nm.push(0,1,0,0,1,0,0,1,0);uv.push(-1,0,-1,0,-1,1);ix.push(0,1,2);const q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const[a,b]of q){p.push(a*.13,1+b*.055,b*.12);nm.push(0,1,0);uv.push(a,b)}ix.push(3,4,5,3,5,6);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const o=new Float32Array(n*4);for(let i=0;i<n*4;i++)o[i]=R();g.setAttribute('off',new T.InstancedBufferAttribute(o,4));g.instanceCount=n;g.full=n;
  const m=toon({rim:0,edge:0,soft:.2,side:T.DoubleSide,vHead:HMV+`attribute vec4 off;varying vec3 vF;`,fHead:'varying vec3 vF;',vLocal:`float S=${S}.;vec2 ce=cameraPosition.xz+uCamF.xz*S*.36;vec2 b=off.xy*S;b+=floor((ce-b)/S+.5)*S;vec4 cm=textureLod(uCm,wuv(b),0.);vec4 rg=textureLod(uRegion,wuv(b),0.);
  float pt=nz(b*.0105).r;float pt2=nz(b*.0123+.37).r;float keep=step(off.z,smoothstep(.50,.66,max(pt,pt2))*cm.a+.02*cm.a)*step(rg.a,.8)*step(.3,cm.a);float dc=distance(b,cameraPosition.xz);float sc=keep*(1.-smoothstep(S*.55,S*.78,dc));float hh=(.35+rg.a*.75)*(.8+.5*off.w);float ca=cos(off.w*40.),sa=sin(off.w*40.);transformed.xz=mat2(ca,sa,-sa,ca)*transformed.xz*sc*(.75+.7*off.z);transformed.y=(position.y>.5?(position.y-1.)+hh:position.y)*sc;
  float pk=step(.55,fract(off.w*7.3));vF=pt>pt2?mix(vec3(1.,.98,.95),vec3(1.,.80,.25),pk):mix(vec3(.55,.62,1.),vec3(1.,.55,.72),pk);if(rg.g>.3)vF=vec3(1.,.72,.86);`,
  vWorld:`vec2 sw=sway(b,1.)*step(.3,position.y)*hh*.8;worldPosition.xz=b+transformed.xz+sw;worldPosition.y=sc>0.?hAt(b)+transformed.y:-900.;wn=vec3(0.,1.,0.);`,
  fBase:`if(vUv.x<-.99&&vUv.y>=0.&&vL.y<.9&&abs(vL.x)<.02)base=vec3(.35,.62,.3);else{float r=length(vUv),a=atan(vUv.y,vUv.x);float pe=.62+.36*abs(cos(a*2.5));if(r>pe)discard;base=mix(vF,vF*vec3(.92,.78,.86),smoothstep(.55,.2,r));if(r<.24)base=vec3(1.,.82,.25);}`,fShade:`c=toon(base,N,vW,sh,0.,0.,.2)*1.06;`});
  const me=new T.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;this.scene.add(me);return me}
 water(){const g=new T.PlaneGeometry(1,1,1,1);g.rotateX(-Math.PI/2);
  const rings=[];const n=72;const p=[],ix=[];const rs=[0,4,9,16,26,40,60,90,140,220,360,600,1000,1800,3400];rs.forEach((r,i)=>{for(let k=0;k<n;k++){const a=k/n*6.2832;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}if(i)for(let k=0;k<n;k++){const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}});
  const w=new T.BufferGeometry;w.setAttribute('position',new T.Float32BufferAttribute(p,3));w.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));w.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));w.setIndex(ix);
  const m=toon({rim:0,edge:.0,vWorld:`worldPosition.xz=position.xz+floor(cameraPosition.xz);float dc=length(position.xz);worldPosition.y=(sin(worldPosition.x*.11+uTime*.9)+sin(worldPosition.z*.13-uTime*.75))*.07*(1.-smoothstep(200.,600.,dc));`,
  fShade:`vec2 p=vW.xz;float hb=(abs(p.x)<255.&&abs(p.y)<255.)?texture(uHm,wuv(p)).r:-16.;float dp=max(vW.y-hb,0.);float ds=distance(vW,cameraPosition);vec3 V=(cameraPosition-vW)/ds;
  vec2 fl=vec2(uTime*.010,uTime*.007);vec4 a=texture(uNoise,p*.021+fl),b2=texture(uNoise,p*.017-fl*1.3);float lod=smoothstep(520.,60.,ds);
  vec2 nn=(vec2(a.r+b2.a,a.a+b2.r)-1.)*mix(.10,.36,lod);N=normalize(vec3(nn.x,1.,nn.y));
  vec3 sh0=vec3(.62,.80,.58),md=vec3(.20,.58,.56),dp0=vec3(.10,.36,.46);vec3 wc=mix(sh0,md,smoothstep(.2,2.6,dp));wc=mix(wc,dp0,smoothstep(2.4,11.,dp));
  float cl=cloudSh(p);wc=wc*mix(uShade*1.02,uSunCol,.35+.65*sh*cl);
  float fr=pow(1.-max(dot(N,V),0.),3.6);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyGrad(normalize(vec3(R.x,R.y*.9+.05,R.z)));c=mix(wc,sk,clamp(fr*.85+.08,0.,.86));
  // drawn ripple lines
  float v1=texture(uNoise,p*.034+a.rg*.05+fl*1.6).g;float v2=texture(uNoise,p*.013-fl+b2.rg*.05).g;float rp=smoothstep(.075,.03,v1)*smoothstep(.42,.6,b2.r)*lod;c+=rp*.20*uSunCol*(1.-uNight*.6);c+=smoothstep(.05,.02,v2)*.09*smoothstep(900.,200.,ds)*uSunCol;
  // foam
  float wv=dp+(a.r-.5)*1.1;float t=uTime*.55;float f1=smoothstep(.62,.40,wv);float bnd=fract(wv*.62-t*.32);float f2=smoothstep(.80,.88,bnd)*smoothstep(2.5,.7,wv)*step(.40,b2.a+.12*sin(p.x*.13+p.y*.1));float fo=clamp(f1+f2*.85,0.,1.);
  c=mix(c,vec3(1.02)*mix(uShade*1.15,uSunCol,.3+.7*sh*cl),fo*.92);
  // sun glitter
  vec3 hv=normalize(V+(uNight>.5?normalize(vec3(-uSunPos.x,abs(uSunPos.y)+.12,-uSunPos.z)):uSunPos));float gl=pow(max(dot(normalize(vec3(N.x*.8,1.,N.z*.8)),hv),0.),240.);float sp=smoothstep(.18,.32,gl*(.4+1.3*a.a));c+=sp*mix(uFogSun*1.5,vec3(.7,.8,1.1),uNight)*(1.-fo);
  alpha=clamp(smoothstep(.0,.35,dp)*mix(.62,.97,smoothstep(.3,4.,dp))+fo,0.,1.);`,
  fPost:`float al=alpha;`,noInk:false});
  m.transparent=true;m.fragmentShader=m.fragmentShader.replace('o0=vec4(c,1.);o1=vec4(N*.5+.5,edge);','o0=vec4(c,al);o1=vec4(.5,1.,.5,0.);');
  this.sea=new T.Mesh(w,m);this.sea.frustumCulled=false;this.sea.receiveShadow=true;this.sea.renderOrder=5;this.scene.add(this.sea)}
 density(k){this.grass.forEach(g=>g.geometry.instanceCount=g.geometry.full*k|0);this.flowers.geometry.instanceCount=this.flowers.geometry.full*k|0}
 update(cam,fr){const c=cam.position;for(const m of this.chunks){if(!(m.visible=!this.off&&fr.intersectsBox(m.box)))continue;const d=m.box.distanceToPoint(c);m.geometry=this.geo[d<50?0:d<190?1:d<480?2:3]}}
}
// Petals / leaves / snow / fireflies drifting around the camera, plus anime wind streaks
export class Air{
 constructor(scene){const n=2400,g=new T.InstancedBufferGeometry,pl=new T.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);const R=rng(4),o=new Float32Array(n*4);for(let i=0;i<n*4;i++)o[i]=R();g.setAttribute('off',new T.InstancedBufferAttribute(o,4));g.instanceCount=700;this.g=g;
 this.m=new T.Mesh(g,fx({uniforms:{},vHead:'attribute vec4 off;varying vec4 vK;varying float vS;',fHead:'varying vec4 vK;varying float vS;',vs:`float S=46.;vec3 v=vec3(uWind.x*1.9,-.75-.5*off.w,uWind.y*1.9)*mix(.35,1.,uWind.z);float st=max(uSnow-.75,0.);if(uSnow>.5)v=vec3(uWind.x*(1.5+st*14.),-1.6-off.w*1.4,uWind.y*(1.5+st*14.));if(uRain>.01){S=24.;v=vec3(uWind.x*3.4,-19.-5.*off.w,uWind.y*3.4);}vec3 ce=cameraPosition+uCamF*S*.3;vec3 p=off.xyz*S+v*uTime+vec3(sin(uTime*.9+off.w*30.),sin(uTime*1.3+off.x*30.)*.4,cos(uTime*.8+off.w*20.))*.9;p+=floor((ce-p)/S+.5)*S;
 vec2 uvw=wuv(p.xz);vec4 rg=textureLod(uRegion,uvw,0.);float h=textureLod(uHm,uvw,0.).r;float hu=blight(p.xz);float a=p.y-h;float mode=0.;vec3 col=mix(vec3(1.,.58,.78),vec3(1.,.82,.92),off.w);float den=.10+rg.g*.9;
 if(rg.r>.3){mode=1.;col=vec3(.92,.80,.36);den=.45;}
 if(hu>.5){mode=off.w>.72?4.:1.;col=mode>3.?vec3(.35,1.5,.6):vec3(.09,.07,.14);den=.34;p.y=h+mod(-(p.y-h)+S*2.,S*.4)+.1;a=1.;}
 else if(uNight>.4&&off.w>.45){mode=3.;col=vec3(1.4,1.25,.5);den=.8;p.y=h+.4+off.y*3.2+sin(uTime*.6+off.x*40.)*.5;a=1.;}
 if(uSnow>.5){mode=2.;col=vec3(1.05,1.07,1.12);den=uSnow-.5;a=1.;}
 if(uRain>.01){mode=2.;col=vec3(.66,.72,.92);den=uRain;a=1.;}float sz=uRain>.01?.011:mode>3.5?.05:mode>2.5?.07:mode>1.5?.055+.05*off.w:.085+.05*off.w;float on=step(fract(off.x*13.7+off.z*5.1),den)*step(0.,a)*step(0.,p.y);float r=uTime*(1.+off.w*2.)+off.x*40.;vec3 cr=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),cu=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));vec2 q=position.xy;q.x*=mode<1.5?.35+.65*abs(cos(r)):1.;q=mat2(cos(r*.6),sin(r*.6),-sin(r*.6),cos(r*.6))*q;float dd=distance(p,cameraPosition);if(uSnow>.5){sz*=1.+st*.4;p+=normalize(v)*position.y*st*.9*on;}if(uRain>.01){p+=normalize(v)*position.y*.85*on;q.y=0.;q=vec2(position.x,0.);}p+=(cr*q.x+cu*q.y)*sz*2.*on*smoothstep(1.,3.,dd);vW=p;
 vS=mode;vK=vec4(uRain>.01?col*.8:col*mix(uSunCol,vec3(1.),mode>2.5?1.:0.),mode>2.5?.5+.5*sin(uTime*2.+off.x*60.):1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);`,
 fs:`vec2 q=vUv*2.-1.;float r=length(q);if(vS<.5){float a=atan(q.x,q.y);float pe=.95-.30*smoothstep(.45,0.,abs(a))-.25*abs(sin(a*.5));if(r>pe)discard;c=vec4(vK.rgb*(.92+.16*q.y),1.);}else if(vS<1.5){if(abs(q.x)>(1.-q.y*q.y)*.55)discard;c=vec4(vK.rgb,1.);}else if(vS<2.5){c=vec4(vK.rgb,smoothstep(1.,.3,uRain>.01?abs(q.x):r)*(uRain>.01?.42*(1.-q.y*q.y):.9));}else c=vec4(vK.rgb*2.,smoothstep(1.,.1,r)*vK.a);`}));
 this.m.frustumCulled=false;this.m.renderOrder=20;scene.add(this.m);
 // wind streaks: ribbons that loop through the air
 const sn=26,k=22,p=[],ix=[],id=[];for(let s=0;s<sn;s++)for(let i=0;i<=k;i++){const b=(s*(k+1)+i)*2;p.push(i/k,-1,0,i/k,1,0);id.push(s,s);if(i<k)ix.push(b,b+1,b+2,b+1,b+3,b+2)}const sg=new T.BufferGeometry;sg.setAttribute('position',new T.Float32BufferAttribute(p,3));sg.setAttribute('id',new T.Float32BufferAttribute(id,1));sg.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.length),3));sg.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(id.length*2),2));sg.setIndex(ix);
 this.s=new T.Mesh(sg,fx({vHead:'attribute float id;varying float vA;',fHead:'varying float vA;',vs:`float T0=6.+hash1(vec2(id,2.))*4.;float t=uTime/T0+hash1(vec2(id,1.));float cy=floor(t);float f=fract(t);vec2 rr=vec2(hash1(vec2(id,cy)),hash1(vec2(cy,id+9.)));vec2 ce=cameraPosition.xz+uCamF.xz*28.;vec2 st=ce+(rr-.5)*80.;st=mix(st,floor(st/90.+.5)*90.+(rr-.5)*88.,1.);
 float s=(f*1.35-.18)-(1.-position.x)*.17;vec2 dir=normalize(uWind.xy);vec2 sd=vec2(-dir.y,dir.x);float L=62.;float al=(s-.5)*L;float lp=smoothstep(.0,.14,s-.46)*smoothstep(.66,.55,s)*0.+clamp((s-.45)/.13,0.,1.);float an=lp*6.2832;float R=1.7+rr.x*1.4;vec2 xz=st+dir*(al-sin(an)*-R*.9)+sd*sin(al*.13+rr.y*9.)*1.6;float h=max(textureLod(uHm,wuv(xz),0.).r,0.);float y=h+2.2+rr.y*5.+(1.-cos(an))*R+sin(al*.17)*.5;vec3 w=vec3(xz.x,y,xz.y);vA=sin(position.x*3.14159)*smoothstep(0.,.12,f)*smoothstep(1.,.86,f)*(1.-blight(xz))*uWind.z;
 float dd=distance(w,cameraPosition);w.y+=position.y*(.018+.0011*dd)*vA;vA*=smoothstep(3.,8.,dd)*smoothstep(75.,40.,dd);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);`,fs:`c=vec4(vec3(1.05)*mix(uSunCol,vec3(1.),.5),vA*.62);`}));this.s.frustumCulled=false;this.s.renderOrder=21;scene.add(this.s)}
}
