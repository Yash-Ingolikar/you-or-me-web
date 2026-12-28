// The Manali valley as numbers: a frozen lake, a village, a temple hill, and one long piste that winds down the rim of the mountains.
import{HALF,TX,N,RN,H,NRM,COL,REG,PATHD}from'./map.js';import{clamp,lerp,ss,noise,fbm,ridged,segDist,hex,mix3,smoothPath}from'./util.js';
export const ICE=3,LAKE={x:6,z:42,rx:66,rz:52},VILLAGE={x:-14,z:172},TEMPLE={x:-132,z:46,h:24},STORE={x:-20,z:-72,h:9},CAVE={x:-124,z:-66,h:15},TOP={x:-196,z:-150,h:118};
// distance to the shore: negative on the ice
export const lakeD=(x,z)=>(Math.hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz)-1)*56+fbm(x*.03+5,z*.03,2)*7;
const flats=[{...VILLAGE,h:6.2,r:36,b:22},{...STORE,r:31,b:20},{...TEMPLE,r:20,b:24},{...CAVE,r:21,b:16}];
// the piste: x, z, height
const RUN=[[-196,-150,118],[-172,-198,110],[-112,-213,101],[-52,-196,92],[8,-213,83],[70,-195,74],[130,-211,66],[184,-190,58],[210,-132,49],[195,-72,41],[212,-12,33],[194,48,23],[158,84,14],[110,76,6.5],[62,54,3]];
const smooth3=(p,n)=>{const a=smoothPath(p.map(q=>[q[0],q[1]]),n),b=smoothPath(p.map(q=>[q[2],0]),n);return a.map((q,i)=>[q[0],q[1],b[i][0]])};
export const TRACK=(()=>{const l=smooth3(RUN,16),o=[];let s=0;l.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1]);o.push({x:q[0],z:q[1],h:q[2],s})});o.forEach((q,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(o.length-1,i+1)],m=Math.hypot(b.x-a.x,b.z-a.z);q.tx=(b.x-a.x)/m;q.tz=(b.z-a.z)/m});return o})();
export const RUNLEN=TRACK.at(-1).s;
// kickers: places where the snow throws you into the air
export const KICK=[96,205,318,436,548,660].map(s=>s*RUNLEN/760);
export function onTrack(s){s=clamp(s,0,RUNLEN-.01);let a=0,b=TRACK.length-1;while(b-a>1){const m=a+b>>1;TRACK[m].s<=s?a=m:b=m}const p=TRACK[a],q=TRACK[b],k=(s-p.s)/(q.s-p.s);return{x:lerp(p.x,q.x,k),z:lerp(p.z,q.z,k),h:lerp(p.h,q.h,k),tx:lerp(p.tx,q.tx,k),tz:lerp(p.tz,q.tz,k),yaw:Math.atan2(lerp(p.tx,q.tx,k),lerp(p.tz,q.tz,k))}}
// where a point is along the piste, and how far to the side (positive is to the right of travel)
export function track(x,z,near){let bd=1e9,b=null,i0=0,i1=TRACK.length-1;if(near!=null){while(i0<i1&&TRACK[i0+1].s<near-50)i0++;while(i1>i0&&TRACK[i1-1].s>near+70)i1--}for(let i=i0;i<i1;i++){const p=TRACK[i],q=TRACK[i+1],dx=q.x-p.x,dz=q.z-p.z,t=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz)),ex=x-p.x-dx*t,ez=z-p.z-dz*t,d=ex*ex+ez*ez;if(d<bd){bd=d;b={s:lerp(p.s,q.s,t),d:Math.sqrt(d)*(ex*-p.tz+ez*p.tx>0?1:-1),h:lerp(p.h,q.h,t),tx:p.tx,tz:p.tz}}}return b}
export const HALFW=9.5;
export const PATHS=[
 [[-14,206],[-14,172],[-2,132],[2,104]],
 [[-30,170],[-78,150],[-116,112],[-134,78],[-132,58]],
 [[-124,34],[-104,18],[-78,20],[-56,26]],
 [[-6,-12],[-14,-36],[-18,-52]],
 [[-40,-74],[-72,-66],[-104,-64]],
 [[-8,-58],[-2,-84]],
].map(p=>smoothPath(p));
const TOPS=[[-236,-226,58],[-60,-250,46],[96,-252,54],[246,-226,62],[252,-40,58],[246,110,52],[196,206,50],[70,250,40],[-120,248,52],[-246,196,60],[-250,40,64],[-250,-90,56]];
// the bare mountains, also far beyond the edge of the map
export function peaks(x,z){const e=(x**4+z**4)**.25*1.02,r=ridged(x*.0052+3,z*.0052+7,4);let h=ss(118,262,e)*(18+r*112);for(const[a,b,q]of TOPS){const d=Math.hypot(x-a,z-b);h+=q*Math.exp(-(d*d)/2600)*(.6+r*.6)}
 if(e>262){const f=Math.hypot(x,z);h+=ss(300,900,f)*(ridged(x*.0017+9,z*.0017,4)*520-90)}return h}
export function gen(){REG.fill(0);PATHD.fill(99);const td=new Float32Array(N*N).fill(999),th=new Float32Array(N*N),ts=new Float32Array(N*N),tq=new Float32Array(N*N);
 for(let i=0;i<TRACK.length-1;i++){const p=TRACK[i],q=TRACK[i+1],R=74,x0=Math.min(p.x,q.x)-R,x1=Math.max(p.x,q.x)+R,z0=Math.min(p.z,q.z)-R,z1=Math.max(p.z,q.z)+R,dx=q.x-p.x,dz=q.z-p.z,L=dx*dx+dz*dz;for(let j=Math.max(0,(z0+HALF)/TX|0);j<=Math.min(N-1,(z1+HALF)/TX);j++)for(let a=Math.max(0,(x0+HALF)/TX|0);a<=Math.min(N-1,(x1+HALF)/TX);a++){const x=(a+.5)*TX-HALF,z=(j+.5)*TX-HALF,t=clamp(((x-p.x)*dx+(z-p.z)*dz)/L),ex=x-p.x-dx*t,ez=z-p.z-dz*t,d=Math.hypot(ex,ez),k=j*N+a;if(d<td[k]){td[k]=d;th[k]=lerp(p.h,q.h,t);ts[k]=lerp(p.s,q.s,t);tq[k]=ex*-p.tz+ez*p.tx>0?1:-1}}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF;
  let h=6+fbm(x*.013+2,z*.013+9,4)*7+peaks(x,z);for(const f of flats){const q=Math.hypot(x-f.x,z-f.z);if(q<f.r+f.b)h=lerp(f.h,h,ss(f.r,f.r+f.b,q))}
  // the cave is a bowl cut into rock, open towards the east
  {const q=Math.hypot(x-CAVE.x,z-CAVE.z),a=Math.atan2(z-CAVE.z,x-CAVE.x),op=ss(.95,.45,Math.abs(a));h+=ss(20,27,q)*ss(50,34,q)*(1-op)*26}
  const l=lakeD(x,z);if(l<34)h=l<0?ICE:lerp(ICE+.05,h,ss(0,34,l));
  // the piste is cut into the slope, with banks on both sides and a drop on the inside
  const d=td[k];if(d<74){const s=ts[k];const w=ss(22,11,d);let y=th[k]+Math.sin(s*.085)*.5*w;for(const q of KICK){const e=s-q;y+=2.3*w*ss(-15,0,e)*(e<0?1:ss(7,0,e))}y+=ss(6,11,d)*1.5*ss(15,11,d);y=lerp(y,ICE,ss(6,-6,l));h=lerp(y,h,ss(HALFW+2,tq[k]>0?66:50,d))}
  H[k]=h}
 for(const p of PATHS)for(let s=0;s<p.length-1;s++){const[ax,az]=p[s],[bx,bz]=p[s+1],x0=Math.min(ax,bx)-7,x1=Math.max(ax,bx)+7,z0=Math.min(az,bz)-7,z1=Math.max(az,bz)+7;for(let j=Math.max(0,(z0+HALF)/TX|0);j<=Math.min(N-1,(z1+HALF)/TX);j++)for(let i=Math.max(0,(x0+HALF)/TX|0);i<=Math.min(N-1,(x1+HALF)/TX);i++){const d=segDist((i+.5)*TX-HALF,(j+.5)*TX-HALF,[p[s],p[s+1]]),k=j*N+i;if(d<PATHD[k])PATHD[k]=d}}
 const SN=hex(0xeaf0fb),SN2=hex(0xcfdcf2),DIRT=hex(0xb3a59f),PACK=hex(0xd9dfec),IC=hex(0x9fd3e6),IC2=hex(0x5fa3c4),STONE=hex(0x9a94a0);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF,hx=H[j*N+Math.min(i+1,N-1)]-H[j*N+Math.max(i-1,0)],hz=H[Math.min(j+1,N-1)*N+i]-H[Math.max(j-1,0)*N+i],l=1/Math.hypot(hx,hz,2*TX);NRM[k*4]=(-hx*l*.5+.5)*255;NRM[k*4+1]=(2*TX*l*.5+.5)*255;NRM[k*4+2]=(-hz*l*.5+.5)*255;NRM[k*4+3]=255;
  const n1=fbm(x*.03,z*.03,3),n2=noise(x*.13+40,z*.13);let c=mix3(SN,SN2,ss(-.25,.35,n1+n2*.2));c=mix3(c,mix3(PACK,DIRT,ss(-.1,.4,n2)*.7),ss(2.6,1.6,PATHD[k]+n2*.4)*.8);const v=ss(19,17,Math.hypot(x-VILLAGE.x,z-VILLAGE.z)+n2);c=mix3(c,STONE,v*.28);c=mix3(c,PACK,ss(HALFW,HALFW-2,td[k])*.6);
  const ld=lakeD(x,z),ic=ss(1.2,-.6,ld);c=mix3(c,mix3(IC,IC2,ss(-2,-26,ld+n1*14)),ic);COL[k*4]=c[0]*255;COL[k*4+1]=c[1]*255;COL[k*4+2]=c[2]*255;COL[k*4+3]=0;
  if(!(i&1)&&!(j&1)){const q=((j>>1)*RN+(i>>1))*4;REG[q]=ic*255;REG[q+1]=ss(HALFW+1,HALFW-3,td[k])*255}}}
