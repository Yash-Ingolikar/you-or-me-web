// Terrain chunks, GPU grass & flowers, sea, wind particles.
import*as T from'three';import{G,toon,fx}from'./gl.js';import{WORLD,HALF,TX,heightAt,H,N}from'./map.js';import{rng}from'./util.js';
const HMV=`float hAt(vec2 p){return textureLod(uHm,wuv(p),0.).r;}`;
export class Land{
 constructor(scene){this.scene=scene;this.chunks=[];const CS=64,n=WORLD/CS;
 const mk=(seg)=>{const g=new T.BufferGeometry,p=[],ix=[],m=seg+3;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=Math.min(Math.max(i-1,0),seg),b=Math.min(Math.max(j-1,0),seg);const sk=(i==0||j==0||i==m-1||j==m-1)?1:0;p.push(a/seg*CS,sk,b/seg*CS)}
  for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i,b=a+1,c=a+m,d=c+1;ix.push(a,c,b,b,c,d)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.length).fill(0).map((_,i)=>i%3==1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);return g};
 this.geo=[mk(64),mk(32),mk(16),mk(8)];
 const mat=toon({veins:1,rim:0,edge:.55,soft:.05,vHead:HMV,vWorld:`worldPosition.y=hAt(worldPosition.xz)-position.y*3.;wn=normalize(textureLod(uNm,wuv(worldPosition.xz),0.).xyz*2.-1.);`,
 fBase:`vec2 wp=wuv(vW.xz);N=normalize(texture(uNm,wp).xyz*2.-1.);vec4 cm=texture(uCm,wp);base=cm.rgb;
 vec4 n1=texture(uNoise,vW.xz*.045),n2=texture(uNoise,vW.xz*.011);float d=distance(vW,cameraPosition);
 // painterly dabs
 float dab=smoothstep(.46,.52,n1.r)*.5+smoothstep(.56,.60,n1.a)*.5;base*=mix(1.,.90+.17*dab,smoothstep(500.,40.,d));base*=.95+.12*smoothstep(.4,.6,n2.r);
 // cliffs: layered ink-wash rock
 float slope=1.-N.y;float rk=smoothstep(.25,.33,slope+(n1.r-.5)*.09);
 float st=texture(uNoise,vec2((vW.x+vW.z)*.012,vW.y*.075)).r;float cr=texture(uNoise,vec2((vW.x-vW.z)*.05,vW.y*.028)).r;
 vec3 rock=mix(vec3(.50,.47,.52),vec3(.73,.68,.66),smoothstep(.42,.50,st));rock=mix(rock,vec3(.86,.80,.74),smoothstep(.57,.61,cr)*.7);rock*=1.-.30*smoothstep(.40,.36,cr);
 rock=mix(rock,vec3(.60,.62,.76),smoothstep(60.,110.,vW.y)*.7);rock=mix(rock,cm.rgb,smoothstep(.62,.68,n1.a+N.y*.18)*.55);
 base=mix(base,rock,rk);edge=mix(.0,.75,rk);
 // wet caustics
 if(vW.y<.35){float ca=texture(uNoise,vW.xz*.05+uTime*.006).g*texture(uNoise,vW.xz*.043-uTime*.007).g;base+=smoothstep(.03,.006,ca)*.16*smoothstep(.3,-.4,vW.y)*smoothstep(-6.,-1.,vW.y);}`,
 fPost:`float g0=gust(vW.xz)*smoothstep(.2,.8,cm.a)*(1.-rk);c+=c*g0*.13;`});
 this.mat=mat;for(let j=0;j<n;j++)for(let i=0;i<n;i++){let lo=1e9,hi=-1e9;const s=CS/TX;for(let b=0;b<=s;b+=2)for(let a=0;a<=s;a+=2){const h=H[Math.min(N-1,j*s+b)*N+Math.min(N-1,i*s+a)];if(h<lo)lo=h;if(h>hi)hi=h}
  if(hi<-13)continue;const m=new T.Mesh(this.geo[3],mat);m.position.set(i*CS-HALF,0,j*CS-HALF);m.updateMatrixWorld();m.matrixAutoUpdate=false;m.receiveShadow=true;m.frustumCulled=false;m.box=new T.Box3(new T.Vector3(m.position.x,lo-4,m.position.z),new T.Vector3(m.position.x+CS,hi+1,m.position.z+CS));this.chunks.push(m);scene.add(m)}
 // grass
 this.grass=[this.mkGrass(60,15000,0),this.mkGrass(190,17000,1)];this.flowers=this.mkFlowers();
 this.water()}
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
 update(cam,fr){const c=cam.position;for(const m of this.chunks){if(!(m.visible=fr.intersectsBox(m.box)))continue;const d=m.box.distanceToPoint(c);m.geometry=this.geo[d<50?0:d<190?1:d<480?2:3]}}
}
// Petals / leaves / snow / fireflies drifting around the camera, plus anime wind streaks
export class Air{
 constructor(scene){const n=700,g=new T.InstancedBufferGeometry,pl=new T.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);const R=rng(4),o=new Float32Array(n*4);for(let i=0;i<n*4;i++)o[i]=R();g.setAttribute('off',new T.InstancedBufferAttribute(o,4));g.instanceCount=n;
 this.m=new T.Mesh(g,fx({uniforms:{},vHead:'attribute vec4 off;varying vec4 vK;varying float vS;',fHead:'varying vec4 vK;varying float vS;',vs:`float S=46.;vec3 v=vec3(uWind.x*1.9,-.75-.5*off.w,uWind.y*1.9)*mix(.35,1.,uWind.z);vec3 ce=cameraPosition+uCamF*S*.3;vec3 p=off.xyz*S+v*uTime+vec3(sin(uTime*.9+off.w*30.),sin(uTime*1.3+off.x*30.)*.4,cos(uTime*.8+off.w*20.))*.9;p+=floor((ce-p)/S+.5)*S;
 vec2 uvw=wuv(p.xz);vec4 rg=textureLod(uRegion,uvw,0.);float h=textureLod(uHm,uvw,0.).r;float hu=blight(p.xz);float a=p.y-h;float mode=0.;vec3 col=mix(vec3(1.,.58,.78),vec3(1.,.82,.92),off.w);float den=.10+rg.g*.9;
 if(rg.r>.3){mode=1.;col=vec3(.92,.80,.36);den=.45;}
 if(hu>.5){mode=off.w>.72?4.:1.;col=mode>3.?vec3(.35,1.5,.6):vec3(.09,.07,.14);den=.34;p.y=h+mod(-(p.y-h)+S*2.,S*.4)+.1;a=1.;}
 else if(uNight>.4&&off.w>.45){mode=3.;col=vec3(1.4,1.25,.5);den=.8;p.y=h+.4+off.y*3.2+sin(uTime*.6+off.x*40.)*.5;a=1.;}
 float sz=mode>3.5?.05:mode>2.5?.07:mode>1.5?.055+.05*off.w:.085+.05*off.w;float on=step(fract(off.x*13.7+off.z*5.1),den)*step(0.,a)*step(0.,p.y);float r=uTime*(1.+off.w*2.)+off.x*40.;vec3 cr=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),cu=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));vec2 q=position.xy;q.x*=mode<1.5?.35+.65*abs(cos(r)):1.;q=mat2(cos(r*.6),sin(r*.6),-sin(r*.6),cos(r*.6))*q;float dd=distance(p,cameraPosition);p+=(cr*q.x+cu*q.y)*sz*2.*on*smoothstep(1.,3.,dd);vW=p;
 vS=mode;vK=vec4(col*mix(uSunCol,vec3(1.),mode>2.5?1.:0.),mode>2.5?.5+.5*sin(uTime*2.+off.x*60.):1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);`,
 fs:`vec2 q=vUv*2.-1.;float r=length(q);if(vS<.5){float a=atan(q.x,q.y);float pe=.95-.30*smoothstep(.45,0.,abs(a))-.25*abs(sin(a*.5));if(r>pe)discard;c=vec4(vK.rgb*(.92+.16*q.y),1.);}else if(vS<1.5){if(abs(q.x)>(1.-q.y*q.y)*.55)discard;c=vec4(vK.rgb,1.);}else if(vS<2.5){c=vec4(vK.rgb,smoothstep(1.,.3,r)*.9);}else c=vec4(vK.rgb*2.,smoothstep(1.,.1,r)*vK.a);`}));
 this.m.frustumCulled=false;this.m.renderOrder=20;scene.add(this.m);
 // wind streaks: ribbons that loop through the air
 const sn=26,k=22,p=[],ix=[],id=[];for(let s=0;s<sn;s++)for(let i=0;i<=k;i++){const b=(s*(k+1)+i)*2;p.push(i/k,-1,0,i/k,1,0);id.push(s,s);if(i<k)ix.push(b,b+1,b+2,b+1,b+3,b+2)}const sg=new T.BufferGeometry;sg.setAttribute('position',new T.Float32BufferAttribute(p,3));sg.setAttribute('id',new T.Float32BufferAttribute(id,1));sg.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.length),3));sg.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(id.length*2),2));sg.setIndex(ix);
 this.s=new T.Mesh(sg,fx({vHead:'attribute float id;varying float vA;',fHead:'varying float vA;',vs:`float T0=6.+hash1(vec2(id,2.))*4.;float t=uTime/T0+hash1(vec2(id,1.));float cy=floor(t);float f=fract(t);vec2 rr=vec2(hash1(vec2(id,cy)),hash1(vec2(cy,id+9.)));vec2 ce=cameraPosition.xz+uCamF.xz*28.;vec2 st=ce+(rr-.5)*80.;st=mix(st,floor(st/90.+.5)*90.+(rr-.5)*88.,1.);
 float s=(f*1.35-.18)-(1.-position.x)*.17;vec2 dir=normalize(uWind.xy);vec2 sd=vec2(-dir.y,dir.x);float L=62.;float al=(s-.5)*L;float lp=smoothstep(.0,.14,s-.46)*smoothstep(.66,.55,s)*0.+clamp((s-.45)/.13,0.,1.);float an=lp*6.2832;float R=1.7+rr.x*1.4;vec2 xz=st+dir*(al-sin(an)*-R*.9)+sd*sin(al*.13+rr.y*9.)*1.6;float h=max(textureLod(uHm,wuv(xz),0.).r,0.);float y=h+2.2+rr.y*5.+(1.-cos(an))*R+sin(al*.17)*.5;vec3 w=vec3(xz.x,y,xz.y);vA=sin(position.x*3.14159)*smoothstep(0.,.12,f)*smoothstep(1.,.86,f)*(1.-blight(xz))*uWind.z;
 float dd=distance(w,cameraPosition);w.y+=position.y*(.018+.0011*dd)*vA;vA*=smoothstep(3.,8.,dd)*smoothstep(75.,40.,dd);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);`,fs:`c=vec4(vec3(1.05)*mix(uSunCol,vec3(1.),.5),vA*.62);`}));this.s.frustumCulled=false;this.s.renderOrder=21;scene.add(this.s)}
}
