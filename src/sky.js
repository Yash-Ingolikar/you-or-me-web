// Day cycle, sky dome, painted cumulus clouds, stars, moon and aurora.
import*as T from'three';import{G,fx,LIB}from'./gl.js';import{hex,mix3,lerp,ss,rng,clamp}from'./util.js';
const K=[ // hour, zenith, mid, horizon, sun, shade, glow, cloudLit, cloudShade, night, gold, fog
[0, 0x0a1238,0x1d2f6b,0x3d5a99,[.42,.52,.86],[.23,.27,.52],0x5b7cc0,0x7f97d6,0x2c3c78,1,0,.9],
[4.6,0x101a48,0x30407f,0x6d6fa8,[.42,.5,.82],[.25,.28,.54],0x9a7fb8,0x8a93cc,0x3a4585,.95,0,1],
[5.8,0x2b4b93,0x8c86c4,0xffb59a,[1.05,.70,.55],[.46,.42,.72],0xffb27a,0xffc4a8,0x8a7bb8,.25,.8,1.1],
[7.2,0x2f77d0,0x77b8ee,0xffe3c4,[1.10,.95,.78],[.52,.55,.83],0xfff0c8,0xfff3e2,0xa9b4e0,0,.35,.95],
[10, 0x1c69d6,0x57aef2,0xc9ecfb,[1.09,1.04,.94],[.53,.60,.88],0xfffbe6,0xffffff,0xa4c0ee,0,0,.8],
[15, 0x1f6bd4,0x5cb2f0,0xd2eef6,[1.10,1.03,.90],[.54,.59,.86],0xfff6d8,0xffffff,0xa9c0ea,0,0,.8],
[17.2,0x2f62bb,0x86a5dc,0xffd9a0,[1.18,.92,.64],[.54,.48,.76],0xffc768,0xffe6bd,0xb09cc8,0,.7,1],
[18.3,0x33438f,0xb5749f,0xff9a5e,[1.18,.66,.42],[.46,.37,.66],0xff8a45,0xffa67c,0x8a5f9c,.15,1,1.1],
[19.3,0x182560,0x4d4a94,0xb0709c,[.52,.50,.82],[.30,.29,.58],0xc77a95,0x9d7fbd,0x4a4585,.75,.3,1],
[24,0x0a1238,0x1d2f6b,0x3d5a99,[.42,.52,.86],[.23,.27,.52],0x5b7cc0,0x7f97d6,0x2c3c78,1,0,.9]].map(k=>k.map((v,i)=>i&&typeof v=='number'&&v>2?hex(v):v));
const BSH=new T.Vector3(.40,.40,.66);
export class Sky{
 constructor(r,scene){this.scene=scene;this.hour=9.2;this.aurora={value:0};
 this.dome=new T.Mesh(new T.SphereGeometry(3600,40,24),fx({side:T.BackSide,uniforms:{uAur:this.aurora,uSt:{value:0}},fHead:'uniform float uAur,uSt;',vs:`vW=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_Position.z=p.w*.999999;`,
 fs:`vec3 d=normalize(vW);vec3 s=skyGrad(d);float sd=dot(d,uSunPos);
 // high brush-stroke cirrus
 if(d.y>.02){vec2 q=d.xz/(d.y+.22);vec2 k=vec2(q.x*.16+q.y*.05,q.y*.55-q.x*.12)*.55+uTime*.0012;float w=nz(k+nz(q*.12).rg*.12).r*.6+nz(k*vec2(2.1,3.3)).a*.4;float ci=smoothstep(.50,.74,w)*smoothstep(.02,.25,d.y)*(.75-.5*d.y);s=mix(s,mix(uCShade,uCLit,.8),ci*mix(.62,.2,uNight)*(1.-uBlk*.8));}
 if(uBlk>0.&&d.y>.02){vec2 q=d.xz/(d.y+.35)*1.6;float r=length(q),an=atan(q.y,q.x)+4./(r+.7)+uTime*.03;float k=nz(vec2(an*.159,r*.10-uTime*.004)).r*.6+nz(vec2(an*.318+.3,r*.23)).a*.4;s=mix(s,mix(vec3(.03,.02,.07),vec3(.46,.43,.58),smoothstep(.40,.44,k)*.6+smoothstep(.56,.60,k)*.4),uBlk*.62*smoothstep(.02,.22,d.y));}
 float disc=smoothstep(.99935,.9996,sd);s=mix(s+disc*vec3(2.6,2.2,1.6)*(1.-uNight*.9),mix(s,vec3(.92,.90,1.),disc),uBlk);s+=uFogSun*(pow(max(sd,0.),380.)*.8+pow(max(sd,0.),42.)*.22)*(1.-uNight)*(1.-uBlk);
 if(uNight>.02){vec3 m=-uSunPos;m=normalize(vec3(m.x,abs(m.y)+.12,m.z));float md=dot(d,m);vec3 rt=normalize(cross(m,vec3(0.,1.,0.))),up=cross(rt,m);vec2 mp=vec2(dot(d,rt),dot(d,up))/.052;float ml=length(mp);
 float cr=nz(mp*.11+.3).r;float mo=smoothstep(1.,.96,ml)*step(0.,md);s=mix(s,mix(vec3(1.25,1.2,1.05),vec3(.93,.93,1.),smoothstep(.5,.56,cr))*1.15,mo*uNight);s+=vec3(.42,.55,.95)*uNight*(pow(max(md,0.),160.)*.42+pow(max(md,0.),14.)*.13);
 // stars
 float ho=smoothstep(.0,.25,d.y);vec3 ad=d*.9;float a2=atan(d.z,d.x);vec2 g=vec2(a2*38.,asin(clamp(d.y,-1.,1.))*42.);vec2 ce=floor(g);float h=hash1(ce);vec2 off=vec2(hash1(ce+3.),hash1(ce+7.))*.6+.2;vec2 l=fract(g)-off;l.x*=max(.25,cos(asin(clamp(d.y,-1.,1.))));float R=(h-.62)*.13;float tw=.65+.35*sin(uTime*2.+h*90.);if(h>.62){float q=smoothstep(R,R*.25,length(l));float cross_=smoothstep(R*3.4,0.,abs(l.x)+abs(l.y)*14.)+smoothstep(R*3.4,0.,abs(l.y)+abs(l.x)*14.);s+=(q*1.3+cross_*step(.955,h)*.9)*tw*uNight*ho*mix(vec3(.75,.86,1.2),vec3(1.2,1.,.8),hash1(ce+1.))*(1.-mo);}
 float mw=exp(-pow(dot(d,normalize(vec3(.6,.35,-.7)))*4.2,2.));float mn=nz(d.xz*.35+d.y*.2).r*.6+nz(d.xz*1.3).a*.4;s+=mw*smoothstep(.35,.8,mn)*vec3(.34,.33,.62)*uNight*ho*.8;
 // aurora
 if(uAur>0.&&d.y>.03){vec3 au=vec3(0.);for(int i=0;i<9;i++){float fi=float(i);float hh=.55+fi*.055;vec2 p=d.xz/d.y*hh;float b=nz(vec2(p.x*.05+uTime*.002,p.y*.022+uTime*.0015)).r;float band=exp(-pow((b-.5)*26.,2.));au+=band*mix(vec3(.15,1.,.62),vec3(.55,.35,1.),fi/8.)*exp(-fi*.22);}s+=au*uAur*uNight*.38*smoothstep(.03,.3,d.y)*smoothstep(.3,-.45,d.z);}}
 s=mix(s,skyGrad(d),uSt);c=vec4(s,1.);`}));
 this.dome.material.transparent=false;this.dome.material.depthTest=true;this.dome.renderOrder=10;this.dome.frustumCulled=false;scene.add(this.dome);
 this.clouds(r,scene);
 this.sun=new T.DirectionalLight(0xffffff,1);this.sun.castShadow=true;this.setShadow(2048,72);scene.add(this.sun,this.sun.target)}
 setShadow(res,rad){const s=this.sun.shadow;this.rad=rad;this.res=res;s.map?.dispose();s.map=null;s.mapSize.set(res,res);const c=s.camera;c.left=c.bottom=-rad;c.right=c.top=rad;c.near=1;c.far=520;c.updateProjectionMatrix();const tx=rad*2/res;s.bias=-.0006*Math.max(1,tx/.07);s.normalBias=tx>.075?tx*2.4:.07;s.radius=1.6}
 clouds(r,scene){ // paint 8 cumulus sprites as normal maps, relight them live
 const W=2048,Hh=1024,rt=new T.WebGLRenderTarget(W,Hh,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...G,S:{value:[...Array(110)].map(()=>new T.Vector4)}},vertexShader:'out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`in vec2 v;out vec4 o;${LIB}uniform vec4 S[110];
 void main(){vec2 p=v*vec2(1.,1.);p+=(nz(v*1.9).ra-.5)*.040+(nz(v*5.).ra-.5)*.017;float best=-9.;vec3 n=vec3(0.,0.,1.);float wsum=0.;vec3 ns=vec3(0.);
 for(int i=0;i<110;i++){vec4 s=S[i];if(s.w<=0.)break;vec2 d=(p-s.xy);float q=s.w*s.w-dot(d,d);if(q>0.){float z=s.z+sqrt(q);float w=exp(z*52.);vec3 nn=vec3(d,sqrt(q))/s.w;ns+=nn*w;wsum+=w;best=max(best,z);}}
 float a=0.;if(wsum>0.){n=normalize(ns/wsum);a=1.;}
 float edge=smoothstep(0.,.10,n.z);vec2 b=(vec2(nz(v*7.+.01).r-nz(v*7.).r,nz(v*7.+vec2(0.,.01)).r-nz(v*7.).r))*2.2;n=normalize(n+vec3(-b,0.));
 a*=edge*smoothstep(.10,.19,v.y+(nz(v*3.).r-.5)*.09);o=vec4(n.xy*.5+.5,clamp(best*2.2+.3,0.,1.),a);}`,depthTest:false});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),m),sc=new T.Scene;q.frustumCulled=false;sc.add(q);const cam=new T.Camera,R=rng(21);rt.scissorTest=true;
 for(let t=0;t<8;t++){const s=m.uniforms.S.value;let k=0;const push=(x,y,z,w)=>{if(k<110)s[k++].set(x,y,z,w)};const tall=t%4<2;const cols=tall?7:11;
 for(let c=0;c<cols;c++){const u=(c+.5)/cols,x=.17+u*.66,env=tall?Math.exp(-(((u-.45-.1*R())/.24)**2)):.35+.3*R();const top=.17+env*(tall?.60:.28)*(0.75+.35*R());let y=.17;while(y<top){const f=(y-.17)/(top-.17+.001);const w=lerp(.10,.052,f)*(.8+.5*R());push(x+(R()-.5)*.075,Math.min(y,.9),(R()-.5)*.10+.05*(1-f),w);y+=w*.62}}
 for(let i=0;i<22;i++){const u=R();push(.10+u*.8,.17+R()*.03,R()*.09,.03+.035*R())}
 while(k<110)s[k++].set(0,0,0,0);const x=(t%4)*512,y=(t>>2)*512;rt.viewport.set(x,y,512,512);rt.scissor.set(x,y,512,512);r.setRenderTarget(rt);r.render(sc,cam)}
 r.setRenderTarget(null);
 const n=46,g=new T.InstancedBufferGeometry;const pl=new T.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);const A=new Float32Array(n*4),B=new Float32Array(n*4);const L=[];
 for(let i=0;i<n;i++){const far=i<30;const a=(far?i/30:R())*Math.PI*2+R()*.12,d=far?2500+R()*500:1500+R()*700,s=far?900+R()*900:420+R()*420;L.push([a,d,far?s*.24+20+R()*90:330+R()*330,s,far?R()*4|0:4+(R()*4|0),R()<.5?1:-1])}
 L.sort((a,b)=>b[1]-a[1]);L.forEach((l,i)=>{A.set(l.slice(0,4),i*4);B.set([l[4]%8,l[5],R(),0],i*4)});
 g.setAttribute('a',new T.InstancedBufferAttribute(A,4));g.setAttribute('b',new T.InstancedBufferAttribute(B,4));g.instanceCount=n;
 this.cm=new T.Mesh(g,fx({uniforms:{t:{value:rt.texture}},vHead:'attribute vec4 a,b;varying vec3 vR;varying float vF;',fHead:'uniform sampler2D t;varying vec3 vR;varying float vF;',
 vs:`float an=a.x+uTime*.0006*(3600./a.y);vec3 w=vec3(cos(an)*a.y,a.z,sin(an)*a.y);vec3 f=normalize(-w*vec3(1.,.0,1.)),r=normalize(cross(vec3(0.,1.,0.),f));vec3 p=w+r*position.x*a.w*1.25+vec3(0.,1.,0.)*position.y*a.w*.8;vec2 q=uv;if(b.y<0.)q.x=1.-q.x;q=q*.98+.01;vUv=(q+vec2(mod(b.x,4.),floor(b.x/4.)))*vec2(.25,.5);
 vR=vec3(dot(uSunPos,r)*b.y,uSunPos.y,dot(uSunPos,f));vF=uv.y;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(cameraPosition.x,0.,cameraPosition.z)*.75,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);`,
 fs:`vec4 k=texture(t,vUv);if(k.a<.02)discard;vec3 n=vec3(k.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 L=normalize(vR+vec3(0.,.35,.12));float nl=dot(n,L);
 float a=smoothstep(-.12,.06,nl),b=smoothstep(.36,.60,nl);vec3 s=mix(uCShade,mix(uCShade,uCLit,.62),a);s=mix(s,uCLit*1.04,b);s=mix(s,mix(uCShade,uHor,.45),smoothstep(.42,.12,vF)*.75);
 float sd=max(dot(normalize(vW),uSunPos),0.);s+=uFogSun*pow(sd,10.)*(1.-k.a*.55)*.9*(1.-uNight)*(1.-uBlk)+uFogSun*pow(sd,40.)*.25*(1.-uBlk);
 {float il=dot(s,vec3(.33));s=mix(s,mix(vec3(.10,.08,.17),vec3(.56,.53,.66),smoothstep(.55,.62,il)*.6+smoothstep(.8,.86,il)*.4),uBlk);}float d=length(vW)*.0003;s=mix(s,skyGrad(normalize(vec3(vW.x,60.,vW.z))),clamp(d*.42-.02,0.,.55)*smoothstep(.75,.1,vF));c=vec4(s,k.a*smoothstep(.02,.5,k.a));`}));
 this.cm.frustumCulled=false;this.cm.renderOrder=11;scene.add(this.cm)}
 update(dt,focus,cam){const h=((this.hour%24)+24)%24;let i=0;while(K[i+1][0]<h)i++;const a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]),m=j=>mix3(a[j],b[j],t),S=(u,v)=>u.value.fromArray(v);
 S(G.uZen,m(1));S(G.uMid,m(2));S(G.uHor,m(3));let sc=m(4);S(G.uShade,m(5));S(G.uFogSun,m(6));S(G.uCLit,m(7));S(G.uCShade,m(8));G.uNight.value=lerp(a[9],b[9],t);G.uGold.value=lerp(a[10],b[10],t);G.uFogD.value=lerp(a[11],b[11],t);
 const an=(h-6)/12*Math.PI;G.uSunPos.value.set(Math.cos(an)*.9,Math.sin(an)*.86,.42).normalize();
 const s=G.uSunDir.value;const day=h>5.6&&h<18.55;if(day)s.copy(G.uSunPos.value);else{s.copy(G.uSunPos.value).negate();s.y=Math.abs(s.y)+.12}s.y=Math.max(s.y,.22);s.normalize();
 const dim=Math.min(1,Math.abs(h-5.6)*2.2+.0,Math.abs(h-18.55)*2.2);const sh=G.uShade.value;sc=[lerp(sh.x,sc[0],dim),lerp(sh.y,sc[1],dim),lerp(sh.z,sc[2],dim)];{const b=G.uBlk.value;sc=sc.map((v,i)=>lerp(v,[.74,.74,.96][i],b));const q=G.uShade.value;q.lerp(BSH,b);G.uFogD.value=lerp(G.uFogD.value,3.1,b)}
 // thin mountain air, and the blizzard
 if(G.uSnow.value>.5){const k=this.storm||0,n=G.uNight.value;G.uSnow.value=.75+k*.75;G.uFogD.value*=.62;const wz=[lerp(.62,.10,n),lerp(.68,.13,n),lerp(.80,.24,n)],wh=[lerp(.84,.17,n),lerp(.88,.21,n),lerp(.96,.34,n)];const W=(u,c)=>{u.value.x=lerp(u.value.x,c[0],k);u.value.y=lerp(u.value.y,c[1],k);u.value.z=lerp(u.value.z,c[2],k)};W(G.uZen,wz);W(G.uMid,wh);W(G.uHor,wh);W(G.uFogSun,wh);W(G.uCLit,wh);W(G.uCShade,wz);G.uFogD.value=lerp(G.uFogD.value,this.fogS??34,k);sc=sc.map((v,i)=>lerp(v,[.62,.66,.76][i],k*.85));this.dome.material.uniforms.uSt.value=k}else if(G.uWarm.value>.5&&(this.storm>0||this.fl>0)){// monsoon at night, and the half second of daylight inside a lightning bolt
  const k=this.storm||0,f=clamp(this.fl||0)*(.55+.45*Math.sin((this.fl||0)*46)),W=(u,c)=>{u.value.x=lerp(u.value.x,c[0],k)+f*.52;u.value.y=lerp(u.value.y,c[1],k)+f*.50;u.value.z=lerp(u.value.z,c[2],k)+f*.66};W(G.uZen,[.07,.08,.15]);W(G.uMid,[.13,.14,.23]);W(G.uHor,[.24,.23,.33]);W(G.uFogSun,[.10,.10,.16]);W(G.uCLit,[.30,.29,.42]);W(G.uCShade,[.08,.08,.15]);const q=G.uShade.value;q.x=lerp(q.x,.30,k)+f*.3;q.y=lerp(q.y,.31,k)+f*.3;q.z=lerp(q.z,.50,k)+f*.35;G.uFogD.value=lerp(G.uFogD.value,1.9,k);sc=sc.map((v,i)=>lerp(v,[.44,.46,.68][i],k*.92)+f*1.1);this.dome.material.uniforms.uSt.value=k*.55}else this.dome.material.uniforms.uSt.value=0;S(G.uSunCol,sc);
 // stable shadow frustum: snap to texels in light space
 const L=this.sun,tx=this.rad*2/this.res*2;const z=s.clone(),x=new T.Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x);const px=Math.round(focus.dot(x)/tx)*tx,py=Math.round(focus.dot(y)/tx)*tx,pz=focus.dot(z);
 L.target.position.set(0,0,0).addScaledVector(x,px).addScaledVector(y,py).addScaledVector(z,pz);L.position.copy(L.target.position).addScaledVector(z,260);L.updateMatrixWorld();L.target.updateMatrixWorld()}
}
