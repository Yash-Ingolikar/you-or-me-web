// Shared uniforms, the cel-shading material and small GLSL library.
import*as T from'three';import{noise,rng}from'./util.js';import{WORLD}from'./map.js';import{COAST}from'./coast.js';
T.ColorManagement.enabled=false;
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new T.Vector4(x,y,z,w);
export const G={uTime:{value:0},uSunDir:{value:V3(.4,.7,.5)},uSunPos:{value:V3(.4,.7,.5)},uSunCol:{value:V3(1.06,1,.92)},uShade:{value:V3(.55,.6,.85)},uZen:{value:V3()},uMid:{value:V3()},uHor:{value:V3()},uFogSun:{value:V3()},uFogD:{value:1},uNight:{value:0},uGold:{value:0},
 uWind:{value:V4(1,.3,1,0)},uNoise:{value:null},uRegion:{value:null},uHm:{value:null},uNm:{value:null},uCm:{value:null},uBl:{value:V4(0,0,0,0)},uCl:{value:[0,1,2,3,4].map(()=>V4())},uBlk:{value:0},uPlayer:{value:V4()},uPL:{value:[0,1,2,3,4,5].map(()=>V4(0,-999,0,1))},uPLc:{value:[0,1,2,3,4,5].map(()=>V3())},uCamF:{value:V3()},uCLit:{value:V3(1,1,1)},uCShade:{value:V3(.7,.78,.95)},uPulse:{value:V4(0,0,-1,0)},uCity:{value:0},uSnow:{value:0},uWarm:{value:0},uRain:{value:0},uRoom:{value:V3()}};
export const LIB=`
uniform float uTime,uFogD,uNight,uGold,uCity,uSnow,uWarm,uRain;uniform vec3 uRoom;uniform vec3 uSunDir,uSunPos,uSunCol,uShade,uZen,uMid,uHor,uFogSun,uCamF,uCLit,uCShade;uniform vec4 uWind,uPlayer,uPulse;uniform sampler2D uNoise,uRegion,uHm,uNm,uCm;uniform vec4 uBl,uCl[5];uniform float uBlk;uniform vec4 uPL[6];uniform vec3 uPLc[6];
const float WORLD=${WORLD}.;
float hash1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 wuv(vec2 p){return p/WORLD+.5;}
vec4 nz(vec2 p){return textureLod(uNoise,p,0.);}
// blight 0..1: the ink wave that left the broken vial, minus the circles the heroes have cleaned
float blightAt(vec2 p,out float glow,out float front){glow=0.;front=0.;if(uBl.w<=0.)return 0.;float n=(nz(p*.02).r-.5)*14.;float d=distance(p,uBl.xy)+n;float h=smoothstep(uBl.z+1.,uBl.z-5.,d);front=exp(-abs(d-uBl.z)*.22)*uBl.w;for(int i=0;i<5;i++){if(uCl[i].z<=0.)continue;float e=distance(p,uCl[i].xy)+n;h*=smoothstep(uCl[i].z-5.,uCl[i].z+4.,e);glow+=uCl[i].w*exp(-abs(e-uCl[i].z)*.16);}return h;}
float blight(vec2 p){float a,b;return blightAt(p,a,b);}
// wind: travelling gust fronts, 0..1
float gust(vec2 p){vec2 q=p*.012-uWind.xy*uTime*.075;return smoothstep(.42,.72,nz(q).r)*uWind.z;}
vec2 sway(vec2 p,float k){float g;float still=1.-.7*blight(p);float a=nz(p*.021-uWind.xy*uTime*.11).r-.35;float b=sin(uTime*2.6+p.x*.7+p.y*.5)*.13;return(uWind.xy*(a*1.25+gust(p)*.7)+vec2(b,b*.6))*k*still*uWind.z;}
vec3 skyGrad(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.22,y));c=mix(c,uZen,smoothstep(.12,.75,y));float s=max(dot(d,uSunPos),0.);c=mix(c,uFogSun,pow(s,5.)*.55*(1.-smoothstep(0.,.55,y)));
 if(uBlk>0.){vec3 k=mix(vec3(.50,.47,.60),vec3(.17,.14,.27),smoothstep(0.,.30,y));k=mix(k,vec3(.05,.04,.11),smoothstep(.2,.85,y));float g=max(dot(normalize(d.xz+1e-4),normalize(vec2(18.,-176.)-cameraPosition.xz+1e-3)),0.);k+=vec3(.10,.46,.22)*pow(g,7.)*(1.-smoothstep(0.,.42,y))*.75;c=mix(c,k,uBlk);}return c;}
vec3 fogged(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);v/=d;float hf=exp(-max(w.y,0.)*.006);float f=1.-exp(-pow(d*.00088*uFogD*mix(.55,1.,hf),1.45));vec3 fc=skyGrad(vec3(v.x,.03,v.z));return mix(c,fc,clamp(f,0.,.96));}
// the ink look: four flat tones on grey paper, pen hatching in the dark ones, green light in the cracks
vec3 inkCol(vec3 c,vec3 w,vec3 N,float glowK){float gl,fr;float h=blightAt(w.xz,gl,fr);if(h>.004){float l=dot(c,vec3(.34,.52,.14));float dist=distance(w,cameraPosition);
 vec2 q=abs(N.y)>.62?w.xz:vec2(w.x*abs(N.z)+w.z*abs(N.x),w.y*1.2);float lod=clamp(floor(log2(max(dist,3.)/5.)),0.,6.);float fq=26./exp2(lod);float wob=nz(w.xz*.05+w.y*.03).r*7.;
 float h1=sin((q.x+q.y)*fq+wob),h2=sin((q.x-q.y*.9)*fq*1.07-wob);float fade=smoothstep(130.,50.,dist);
 float t=(smoothstep(.10,.16,l)*.24+smoothstep(.30,.36,l)*.27+smoothstep(.55,.63,l)*.33)*.35+smoothstep(.02,.85,l)*.55;vec3 k=mix(vec3(.055,.04,.10),vec3(.80,.78,.88),t+.07);
 k*=1.-.26*fade*smoothstep(.1,.55,h1)*smoothstep(.46,.34,l);k*=1.-.34*fade*smoothstep(.15,.6,h2)*smoothstep(.24,.14,l);
 vec2 vq=w.xz*.018+w.y*.02+(nz(w.xz*.021).ra-.5)*.10+(nz(w.xz*.11).ra-.5)*.018;float v=nz(vq).g;float vein=smoothstep(.040,.012,v)*glowK*smoothstep(.2,.8,N.y)*smoothstep(.47,.60,nz(w.xz*.0071+.31).r);k=mix(k,vec3(.30,1.25,.55)*(.75+.35*sin(uTime*1.7+w.x*.3+w.z*.2)),vein*smoothstep(110.,20.,dist));
 c=mix(c,k,h);}c+=fr*vec3(.35,1.25,.55)*.8+gl*vec3(1.35,.82,.40);return c;}
`;
const FL=`
float cloudSh(vec2 p){float n=nz(p*.0011-uWind.xy*uTime*.0016).r*.65+nz(p*.0034-uWind.xy*uTime*.003).a*.35;return mix(1.,smoothstep(.60,.52,n),.72*(1.-uNight));}
// small bumps from a height function, no tangents needed
vec3 bumpN(vec3 N,vec3 w,float h,float k){vec3 a=dFdx(w),b=dFdy(w);vec3 r=cross(b,N),q=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*N-k*g);}
float triN(vec3 p,vec3 N){vec3 n=abs(N);return n.y>.6?texture(uNoise,p.xz).r:n.x>n.z?texture(uNoise,p.zy).r:texture(uNoise,p.xy).r;}
vec3 plights(vec3 base,vec3 N,vec3 w){vec3 a=vec3(0.);for(int i=0;i<6;i++){vec3 l=uPL[i].xyz-w;float d=length(l);float r=uPL[i].w;if(d<r){float k=1.-d/r;float t=smoothstep(.0,.12,k)*.35+smoothstep(.33,.42,k)*.35+smoothstep(.65,.75,k)*.4;a+=uPLc[i]*t*(.45+.55*smoothstep(-.1,.15,dot(N,l/d)));}}return a*(base*.85+.08);}
vec3 toon(vec3 base,vec3 N,vec3 w,float sh,float rim,float spec,float soft){
 vec3 V=normalize(cameraPosition-w);float nl=dot(N,uSunDir);float s=sh*cloudSh(w.xz);
 // half drawn, half real: a soft terminator with a little of the hard cel edge left in it
 float band=smoothstep(-soft-.05,soft+.07,nl-.06),wrap=clamp((nl+.12)/1.12,0.,1.);float lit=mix(band,sqrt(wrap)*1.06,.62)*s;
 vec3 am=mix(vec3(dot(uShade,vec3(.34,.44,.22))),uShade,.62);vec3 sd=base*am*mix(.70,1.20,N.y*.5+.5);sd+=base*uSunCol*.10*max(-N.y,0.)*(1.-uNight);
 vec3 li=base*uSunCol*(.94+.14*smoothstep(.2,1.,nl));
 vec3 c=mix(sd,li,lit);
 // inside the office: pools of ceiling light, not the sky
 if(uRoom.x>0.&&w.y>33.9&&w.y<43.&&w.x>-30.1&&w.x<34.1&&w.z>-204.1&&w.z<-147.9){float p=0.;vec2 c0=floor(w.xz/8.-.5);for(int i=0;i<4;i++){vec2 ce=c0+vec2(i&1,i>>1),q=w.xz-(ce+.5)*8.;if(mod(ce.x+ce.y*2.,3.)<.5)continue;vec3 L=normalize(vec3(-q.x,42.6-w.y,-q.y));p+=smoothstep(7.2,.4,length(q*vec2(.85,1.)))*(.34+.66*smoothstep(-.1,.6,dot(N,L)));}p=min(p,1.25)*uRoom.y*mix(.58,1.,abs(N.y));c=base*(mix(vec3(.26,.29,.37),vec3(.42,.43,.46),N.y*.5+.5)*uRoom.x+vec3(1.02,.93,.78)*p);lit=0.;s=0.;}
 float edgeBand=lit*(1.-lit)*4.;c+=base*vec3(.22,.03,-.02)*edgeBand*(1.-uNight)*.38;
 float f=1.-max(dot(N,V),0.);float back=.5+.5*smoothstep(.2,-.6,dot(-V,-uSunDir));
 c+=smoothstep(.60,.72,f)*rim*mix(uMid*.16,uSunCol*.30,max(lit,back*s*.6))*(base*.7+.3);
 {vec3 H=normalize(V+uSunDir);float nh=max(dot(N,H),0.);float rg=spec>0.?.10:.30;float d=nh*nh*(rg-1.)+1.;float D=rg/(d*d);float fr=.04+.96*pow(1.-max(dot(H,V),0.),5.);c+=min(D*fr*max(nl,0.),2.5)*uSunCol*s*(spec>0.?.35+spec:.22);if(spec>0.){vec3 R=reflect(-V,N);R.y=abs(R.y);c+=skyGrad(R)*spec*(.05+.6*pow(f,4.));}}
 return c+plights(base,N,w);}
`;
export function toon(o={}){
 const def={...(o.defines||{})};if(o.vc)def.VC=1;if(o.map)def.MAP=1;
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.lights),...G,uRim:{value:o.rim??.55},uSpec:{value:o.spec??0},uSoft:{value:o.soft??.02},uEdge:{value:o.edge??1},uCol:{value:new T.Color(o.color??0xffffff)},uEmit:{value:o.emit??0},uFlash:{value:0},uDis:{value:0},uInk:{value:o.ink??0},uInkS:{value:o.inkS??.55},uGh:{value:new T.Vector4(0,0,0,0)},map:{value:o.map||null},...(o.uniforms||{})};
 const vs=d=>`${d?'#define DEPTHP\n':''}
#include <common>
#include <skinning_pars_vertex>
${d?'':'#include <shadowmap_pars_vertex>'}
${LIB}
#ifdef VC
attribute vec4 aCol;
#endif
varying vec3 vW;varying vec3 vN;varying vec2 vUv;varying vec4 vC;varying vec3 vL;
${o.vHead||''}
void main(){vUv=uv;vC=vec4(1.);
#ifdef VC
vC=aCol;
#endif
vec3 objectNormal=normal;vec3 transformed=position;vL=position;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#endif
mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
${o.vLocal||''}
vec4 worldPosition=M*vec4(transformed,1.);vec3 wn=normalize(mat3(M)*objectNormal);
${o.vWorld||''}
vW=worldPosition.xyz;vN=wn;vec4 mvPosition=viewMatrix*worldPosition;
${o.vView||''}
gl_Position=projectionMatrix*mvPosition;
${d?'':`vec3 transformedNormal=(viewMatrix*vec4(wn,0.)).xyz;
#include <shadowmap_vertex>`}
}`;
 const head=`varying vec3 vW;varying vec3 vN;varying vec2 vUv;varying vec4 vC;varying vec3 vL;uniform sampler2D map;uniform vec3 uCol;uniform float uRim,uSpec,uSoft,uEdge,uEmit,uFlash,uDis,uInk,uInkS;uniform vec4 uGh;`;
 const base=`vec3 base=uCol*vC.rgb;float alpha=1.;float emit=uEmit;float edge=uEdge;vec3 N=normalize(vN);
#ifdef MAP
vec4 tx=texture(map,vUv);base*=tx.rgb;alpha=tx.a;
#endif
${o.twoSided?'if(!gl_FrontFacing)N=-N;':''}
${o.fBase||''}
if(uDis>0.){float dn=nz(vL.xy*.9+vL.z*.7).r*.6+nz(vL.zy*2.3).b*.4;if(dn<uDis*1.05)discard;}
if(uGh.w>.5&&uGh.w<1.5&&vL.y<.89+.02*sin(atan(vL.x,vL.z)*6.+uTime*2.))discard;
${o.alphaTest?`if(alpha<${o.alphaTest.toFixed(2)})discard;`:''}`;
 const fs=`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${LIB}${FL}${head}${o.fHead||''}
void main(){${base}
float rim=uRim;float sh=getShadowMask();vec3 c;
${o.fShade||'c=toon(base,N,vW,sh,rim,uSpec,uSoft);'}
c=mix(c,base*1.25+.1,emit);
${o.noInk?'':`c=inkCol(c,vW,N,${o.veins?'1.':'0.'});`}
if(uInk>0.){float il=dot(c,vec3(.34,.52,.14));float iv=nz(vec2(vL.x+vL.z*.7,vL.y)*uInkS).g;vec3 ik=mix(vec3(.045,.03,.09),vec3(.42,.38,.54),smoothstep(.12,.5,il)*.75);ik=mix(ik,vec3(.32,1.5,.62)*(.8+.3*sin(uTime*2.3+vL.y*4.)),smoothstep(.05,.018,iv)*smoothstep(.45,.6,nz(vL.xy*uInkS*.33+.2).r));c=mix(c,ik,uInk*(1.-min(emit,1.)));}
${o.fPost||''}
if(uDis>0.){float dn=nz(vL.xy*.9+vL.z*.7).r*.6+nz(vL.zy*2.3).b*.4;c=mix(c,vec3(.5,1.6,.8),smoothstep(uDis*1.05+.06,uDis*1.05,dn));}
if(uGh.w>.5){float gl=dot(c,vec3(.33)),gr=pow(1.-abs(dot(N,normalize(cameraPosition-vW))),1.6);vec3 gc=uGh.rgb*(.30+.62*gl)+vec3(.05)+uGh.rgb*gr*.75;c=uGh.w>2.5?mix(gc,c*vec3(1.05,1.05,1.1),smoothstep(.42,.12,gl)*.92):gc;emit=1.;}
c=mix(c,vec3(1.6),uFlash);
c=fogged(c,vW);
o0=vec4(c,1.);o1=vec4(N*.5+.5,edge);}`;
 const m=new T.ShaderMaterial({glslVersion:T.GLSL3,lights:true,uniforms,defines:def,vertexShader:vs(false),fragmentShader:fs,side:o.side??T.FrontSide});
 m.userData.dep=()=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms,defines:{...def},vertexShader:vs(true),side:T.DoubleSide,fragmentShader:`layout(location=0) out vec4 o0;
#include <common>
${LIB}${FL}${head}${o.fHead||''}
void main(){${base}
o0=vec4(1.);}`});
 return m}
export const U=(m,k,v)=>{m.uniforms[k].value=v};
// unlit / fx material with MRT output (normal attachment untouched)
export function fx(o){return new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...G,...(o.uniforms||{})},vertexShader:`
#include <common>
#include <skinning_pars_vertex>
${LIB}
varying vec2 vUv;varying vec3 vW;${o.vHead||''}
void main(){vUv=uv;${o.vs||`vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;`}}`,
 fragmentShader:`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
#include <common>
${LIB}varying vec2 vUv;varying vec3 vW;${o.fHead||''}
void main(){vec4 c=vec4(1.);${o.fs}
o0=c;o1=vec4(0.);}`,transparent:true,depthWrite:false,blending:o.add?T.AdditiveBlending:T.NormalBlending,side:o.side??T.DoubleSide,depthTest:o.depthTest??true,defines:o.defines||{}})}
export function noiseTex(){const S=256,d=new Uint8Array(S*S*4),r=rng(5),cells=[];const C=16;for(let i=0;i<C*C;i++)cells.push([r(),r()]);
 const f=(x,y,p,o)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x*p,y*p,p);p*=2;a*=.5}return s};
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S,k=(j*S+i)*4;let f1=9,f2=9;const cx=x*C|0,cy=y*C|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const c=cells[((cy+b+C)%C)*C+(cx+a+C)%C],q=Math.hypot(cx+a+c[0]-x*C,cy+b+c[1]-y*C);if(q<f1){f2=f1;f1=q}else if(q<f2)f2=q}
  d[k]=Math.max(0,Math.min(255,(f(x,y,4,5)*.75+.5)*255));d[k+1]=Math.min(255,(f2-f1)*255);d[k+2]=r()*255;d[k+3]=Math.max(0,Math.min(255,(f(x+.37,y+.11,8,4)*.75+.5)*255))}
 const t=new T.DataTexture(d,S,S,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
export function dataTex(a,n,fmt,type,mip){const t=new T.DataTexture(a,n,n,fmt,type);t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=!!mip;t.needsUpdate=true;return t}
