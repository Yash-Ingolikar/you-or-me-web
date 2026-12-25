// Cubbon Park: heights, ground colours and region masks, all generated from code.
import{clamp,lerp,ss,noise,fbm,segDist,hex,mix3,smoothPath}from'./util.js';
export const WORLD=512,HALF=256,N=1024,TX=WORLD/N,BASE=3,EDGE=226;
export const GATE=[0,205],BAND=[0,72],POND=[74,82],BAMBOO=[-118,14],TRAIN=[112,-34],LIB=[-84,-108],GLASS=[18,-176],ATTARA=[-88,176];
export const GR=24; // glasshouse radius
// curse blooms: where the three spawns grow
export const BLOOMS=[{id:'bamboo',x:-118,z:14,r:17,name:'The bamboo grove'},{id:'train',x:112,z:-20,r:17,name:'The toy train'},{id:'library',x:-54,z:-104,r:17,name:'The old library'}];
export const PATHS=[
 [[0,236],[0,160],[0,92]],
 [[0,54],[6,0],[4,-60],[16,-120],[18,-148]],
 [[-16,72],[-60,58],[-96,34],[-116,16]],
 [[-10,58],[-34,8],[-40,-50],[-52,-90],[-54,-104]],
 [[13,60],[44,22],[86,-6],[110,-20]],
 [[-122,6],[-116,-44],[-92,-78],[-62,-98]],
 [[-48,-108],[-20,-124],[10,-134],[17,-146]],
 [[112,-40],[92,-88],[50,-122],[22,-140]],
 [[14,80],[34,104],[72,116],[112,96],[116,60],[86,30],[60,24]],
 [[-10,178],[-40,177],[-62,176]],
].map(p=>smoothPath(p));
// railway: an oval that passes the station
export const RAIL=[...Array(97)].map((_,i)=>{const a=i/96*Math.PI*2;return[146+34*Math.cos(a),-44+50*Math.sin(a)]});
export const FLATS=[{x:0,z:72,r:21,b:16,h:3.2},{x:-118,z:14,r:20,b:16,h:4},{x:112,z:-24,r:22,b:14,h:3.4},{x:-66,z:-106,r:30,b:14,h:3.6},{x:18,z:-176,r:30,b:18,h:4.2},{x:-84,z:176,r:34,b:12,h:3.2},{x:0,z:205,r:14,b:12,h:3}];
const PLAZA=[[0,72,19],[112,-22,13],[-56,-104,14],[18,-149,8]];
export const H=new Float32Array(N*N),NRM=new Uint8Array(N*N*4),COL=new Uint8Array(N*N*4),RN=512,REG=new Uint8Array(RN*RN*4),PATHD=new Float32Array(N*N);
const pondD=(x,z)=>Math.hypot((x-POND[0])/1.25,z-POND[1])+noise(x*.05+3,z*.05)*4;
function rawH(x,z){
 const e=Math.max(Math.abs(x),Math.abs(z));
 let h=BASE+(fbm(x*.011+4,z*.011,4)*4.2+1.1)*ss(238,170,e);
 h+=2.6*ss(.12,.5,fbm(x*.006+20,z*.006+7,2))*ss(238,180,e);
 for(const f of FLATS){const q=Math.hypot(x-f.x,z-f.z);if(q<f.r+f.b)h=lerp(f.h,h,ss(f.r,f.r+f.b,q))}
 const d=pondD(x,z);if(d<40)h=d<22?lerp(-1.6,.35,ss(12,22,d)):lerp(.35,h,ss(22,38,d));
 return h}
export function genMap(){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=rawH((i+.5)*TX-HALF,(j+.5)*TX-HALF);
 PATHD.fill(99);
 for(const p of PATHS)for(let s=0;s<p.length-1;s++){const[ax,az]=p[s],[bx,bz]=p[s+1];const x0=Math.min(ax,bx)-8,x1=Math.max(ax,bx)+8,z0=Math.min(az,bz)-8,z1=Math.max(az,bz)+8;
  for(let j=Math.max(0,Math.floor((z0+HALF)/TX));j<=Math.min(N-1,(z1+HALF)/TX);j++)for(let i=Math.max(0,Math.floor((x0+HALF)/TX));i<=Math.min(N-1,(x1+HALF)/TX);i++){const d=segDist((i+.5)*TX-HALF,(j+.5)*TX-HALF,[p[s],p[s+1]]);const k=j*N+i;if(d<PATHD[k])PATHD[k]=d}}
 const G=[hex(0x7fae3a),hex(0x4f9238),hex(0xb4bf49),hex(0x3b7a42)],EARTH=hex(0xc4613a),EARTH2=hex(0xa84a30),PAVE=hex(0xd9b79a),SAND=hex(0xc79a6a),BED=hex(0x5d7f63),PINK=hex(0xef9fc0),LITTER=hex(0xb99a52);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF,h=H[k];
  const hx=H[j*N+Math.min(i+1,N-1)]-H[j*N+Math.max(i-1,0)],hz=H[Math.min(j+1,N-1)*N+i]-H[Math.max(j-1,0)*N+i];
  const l=1/Math.hypot(hx,hz,2*TX),ny=2*TX*l;NRM[k*4]=(-hx*l*.5+.5)*255;NRM[k*4+1]=(ny*.5+.5)*255;NRM[k*4+2]=(-hz*l*.5+.5)*255;NRM[k*4+3]=255;
  const n1=fbm(x*.022,z*.022,3),n2=noise(x*.11+40,z*.11);
  let c=mix3(G[1],G[0],ss(-.3,.25,n1+n2*.15));c=mix3(c,G[2],ss(.10,.5,n1+n2*.25)*.75);c=mix3(c,G[3],ss(.1,.5,-n1+n2*.2)*.7);
  let den=1,tall=.18+.22*ss(-.2,.5,n2)+.3*ss(150,215,Math.max(Math.abs(x),Math.abs(z)));
  // petal carpets under the avenue, dry leaves in the bamboo
  const av=ss(17,6,Math.abs(x))*ss(98,112,z)*ss(232,214,z);c=mix3(c,PINK,av*(.35+.45*ss(-.2,.35,n2+n1)));tall=lerp(tall,.1,av);
  const bm=ss(40,24,Math.hypot(x-BAMBOO[0],z-BAMBOO[1])+n2*5);c=mix3(c,LITTER,bm*.7);den*=1-bm*.6;tall=lerp(tall,.12,bm);
  const pd=PATHD[k]+n2*.5+n1*.6;const pa=ss(2.9,2.2,pd);c=mix3(c,mix3(EARTH,EARTH2,ss(-.2,.4,n2+n1*.6)),pa);den*=ss(2.3,3.8,pd);
  for(const[a,b,r]of PLAZA){const q=Math.hypot(x-a,z-b)+n2*.25;const v=ss(r+.6,r-.2,q);if(v>0){c=mix3(c,PAVE,v);den*=1-v}}
  const gd=Math.hypot(x-GLASS[0],z-GLASS[1]);const gv=ss(GR+3,GR+1.6,gd);if(gv>0){c=mix3(c,mix3(EARTH2,hex(0x7b5a45),.5+n2*.4),gv);den*=1-gv}
  const be=ss(1.5,.9,h+n2*.3);c=mix3(c,SAND,be);c=mix3(c,BED,ss(.2,-1,h));den*=1-be;
  den*=ss(.74,.86,ny);
  COL[k*4]=c[0]*255;COL[k*4+1]=c[1]*255;COL[k*4+2]=c[2]*255;COL[k*4+3]=den*255;
  if(!(i&1)&&!(j&1)){const q=((j>>1)*RN+(i>>1))*4;REG[q]=bm*255;REG[q+1]=av*255;REG[q+2]=0;REG[q+3]=clamp(tall)*255}}
}
export function heightAt(x,z){const u=clamp((x+HALF)/TX-.5,0,N-1.001),v=clamp((z+HALF)/TX-.5,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;return lerp(lerp(H[k],H[k+1],a),lerp(H[k+N],H[k+N+1],a),b)}
export function normalAt(x,z,o={}){const e=.8,a=heightAt(x+e,z)-heightAt(x-e,z),b=heightAt(x,z+e)-heightAt(x,z-e),l=1/Math.hypot(a,b,2*e);o.x=-a*l;o.y=2*e*l;o.z=-b*l;return o}
export const pathDist=(x,z)=>PATHD[clamp((z+HALF)/TX|0,0,N-1)*N+clamp((x+HALF)/TX|0,0,N-1)];
