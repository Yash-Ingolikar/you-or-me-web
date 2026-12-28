// Hampi as numbers: a river between boulder hills, a market street, a fort and the king's platform.
import{HALF,TX,N,RN,H,NRM,COL,REG,PATHD}from'./map.js';import{clamp,lerp,ss,noise,fbm,ridged,segDist,hex,mix3,smoothPath,rng}from'./util.js';
export const COURT={x:122,z:150,h:9},STREET={x0:-78,x1:92,z:150,w:13,h:9},GOPURA={x:-92,z:150},FIELD={x:0,z:-26,r:34,h:7},WALL={z:-72,x:128,h:12.5,gate:5.2},FORT={h:8},DIBBA={x:0,z:-168,top:15.8,r:23},STABLE={x:-84,z:-118},TANK={x:62,z:-116,r:15},HILLT={x:-104,z:4,h:27};
// flat ground: x, z, half width, half depth, height, blend
const FL=[[COURT.x,COURT.z,32,30,9,13],[8,150,100,24,9,13],[-108,150,18,16,8.6,14],[FIELD.x,FIELD.z,38,36,7,16],[0,-74,134,9,8,10],[0,-142,106,72,8,16],[HILLT.x,HILLT.z,15,12,HILLT.h,20]];
export const RIVER=smoothPath([[-290,0],[-200,44],[-110,64],[-20,58],[70,56],[140,28],[188,-30],[290,-74]],14),RW=17;
// where the horses run: from the temple gate, along the bank, over the old causeway to the field below the fort
const raw=smoothPath([[-108,150],[-136,140],[-146,116],[-122,99],[-60,95],[0,94],[60,92],[108,80],[150,54],[184,24],[179,10],[150,-15],[120,-26],[80,-27],[34,-26]],10);
export const ROAD=(()=>{const o=[];let s=0;raw.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-raw[i-1][0],q[1]-raw[i-1][1]);o.push({x:q[0],z:q[1],s})});return o})(),ROADL=ROAD.at(-1).s;
export function onRoad(s){s=clamp(s,0,ROADL-.01);let i=0;while(ROAD[i+1].s<s)i++;const a=ROAD[i],b=ROAD[i+1],k=(s-a.s)/(b.s-a.s),l=Math.hypot(b.x-a.x,b.z-a.z);return{x:lerp(a.x,b.x,k),z:lerp(a.z,b.z,k),tx:(b.x-a.x)/l,tz:(b.z-a.z)/l,yaw:Math.atan2(b.x-a.x,b.z-a.z)}}
export function road(x,z){let bd=1e9,r=null;for(let i=0;i<ROAD.length-1;i++){const p=ROAD[i],q=ROAD[i+1],dx=q.x-p.x,dz=q.z-p.z,t=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz)),d=Math.hypot(x-p.x-dx*t,z-p.z-dz*t);if(d<bd){bd=d;r={s:lerp(p.s,q.s,t),d}}}return r}
export const PATHS=[raw,smoothPath([[150,150],[92,150],[0,150],[-108,150]]),smoothPath([[0,14],[0,-26],[0,-74],[0,-124]]),smoothPath([[0,-96],[-40,-104],[-72,-118]]),smoothPath([[0,-100],[36,-104],[46,-114]]),smoothPath([[-30,-20],[-64,-6],[-88,2]])];
// x, z, radius, height
export const HILLS=[[178,212,52,44],[-178,206,58,40],[30,236,60,30],[-70,232,40,24],[232,96,44,36],[-206,-26,50,42],[-226,110,42,32],[196,-140,56,52],[-184,-178,60,56],[70,-246,58,40],[-60,-250,56,46],[206,34,22,14],[-104,4,40,20],[74,20,17,10],[-26,20,13,6]];
export const riverD=(x,z)=>segDist(x,z,RIVER);
const sq=(x,z,c)=>Math.max(Math.abs(x-c.x),Math.abs(z-c.z));
export function gen(){REG.fill(0);PATHD.fill(99);const R=RIVER;
 for(const p of PATHS)for(let s=0;s<p.length-1;s++){const[ax,az]=p[s],[bx,bz]=p[s+1],x0=Math.min(ax,bx)-8,x1=Math.max(ax,bx)+8,z0=Math.min(az,bz)-8,z1=Math.max(az,bz)+8;for(let j=Math.max(0,(z0+HALF)/TX|0);j<=Math.min(N-1,(z1+HALF)/TX);j++)for(let i=Math.max(0,(x0+HALF)/TX|0);i<=Math.min(N-1,(x1+HALF)/TX);i++){const d=segDist((i+.5)*TX-HALF,(j+.5)*TX-HALF,[p[s],p[s+1]]),k=j*N+i;if(d<PATHD[k])PATHD[k]=d}}
 // the river only needs measuring near itself
 const rd=new Float32Array(N*N).fill(99);for(let s=0;s<R.length-1;s++){const[ax,az]=R[s],[bx,bz]=R[s+1],q=52;for(let j=Math.max(0,(Math.min(az,bz)-q+HALF)/TX|0);j<=Math.min(N-1,(Math.max(az,bz)+q+HALF)/TX);j++)for(let i=Math.max(0,(Math.min(ax,bx)-q+HALF)/TX|0);i<=Math.min(N-1,(Math.max(ax,bx)+q+HALF)/TX);i++){const d=segDist((i+.5)*TX-HALF,(j+.5)*TX-HALF,[R[s],R[s+1]]),k=j*N+i;if(d<rd[k])rd[k]=d}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF,e=Math.max(Math.abs(x),Math.abs(z));
  let h=6.2+fbm(x*.012+5,z*.012+3,4)*5+ss(206,252,e)*(14+16*ridged(x*.012,z*.012,3));for(const[a,b,r,q]of HILLS){const d=Math.hypot(x-a,z-b)/r;if(d<1.5)h+=q*Math.exp(-d*d*2.6)*(.78+.5*fbm(x*.045+a,z*.045,3))}
  for(const[a,b,w,d,q,bl]of FL){const u=Math.hypot(Math.max(0,Math.abs(x-a)-w),Math.max(0,Math.abs(z-b)-d));if(u<bl)h=lerp(q,h,ss(0,bl,u))}
  // the bank road keeps to a shelf above the water
  const pd=PATHD[k];if(z<142&&z>-60&&(z>-8||x>20)){const w=ss(15,5,pd);if(w>0)h=lerp(h,clamp(h,3.2,6.6),w)}
  const d=rd[k];if(d<50){h=d<RW?lerp(-3,-.5,ss(RW-11,RW,d)):lerp(-.5,h,ss(RW,RW+(d<50?20:20),d));if(pd<5&&d<RW+12)h=Math.max(h,lerp(.42,h,ss(2.6,5,pd)))}
  // the king's platform: three great steps and one stair
  {const q=sq(x,z,DIBBA);if(q<30){let y=q<23.2?15.7:q<26.2?13.1:q<29.2?10.5:8;const sx=Math.abs(x);if(sx<4.6&&z>DIBBA.z+22&&z<DIBBA.z+44)y=Math.max(y,lerp(15.7,8,clamp((z-DIBBA.z-23)/16)));h=y}else if(Math.abs(x)<4.6&&z>DIBBA.z+22&&z<DIBBA.z+44)h=lerp(15.7,8,clamp((z-DIBBA.z-23)/16))}
  // the stepped tank
  {const q=sq(x,z,TANK);if(q<TANK.r)h=8-Math.min(5,Math.ceil((TANK.r-q)/2.1))*1.0}
  H[k]=h}
 const G1=hex(0x8f9a4a),G2=hex(0xb9a552),G3=hex(0x5e8440),E1=hex(0xbf7e4c),E2=hex(0xa4653c),PV=hex(0xcfa27a),PV2=hex(0xb98a66),SAND=hex(0xd9b684),BED=hex(0x5d6a4c),PAD=hex(0x6fae3e);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF,h=H[k],hx=H[j*N+Math.min(i+1,N-1)]-H[j*N+Math.max(i-1,0)],hz=H[Math.min(j+1,N-1)*N+i]-H[Math.max(j-1,0)*N+i],l=1/Math.hypot(hx,hz,2*TX),ny=2*TX*l;NRM[k*4]=(-hx*l*.5+.5)*255;NRM[k*4+1]=(ny*.5+.5)*255;NRM[k*4+2]=(-hz*l*.5+.5)*255;NRM[k*4+3]=255;
  const n1=fbm(x*.024+7,z*.024,3),n2=noise(x*.12+40,z*.12),d=rd[k],wet=ss(48,24,d);let c=mix3(G2,G1,ss(-.25,.3,n1+n2*.15));c=mix3(c,G3,clamp(wet*.8+ss(.15,.5,-n1)*.4));c=mix3(c,E1,ss(.05,.35,-n1+n2*.4)*(1-wet)*.75);let den=1-ss(.05,.35,-n1+n2*.4)*(1-wet)*.6,tall=.2+.25*ss(-.2,.5,n2)+.35*wet;
  // rice fields by the water, in strips
  const pf=ss(44,40,d)*ss(23,26,d)*ss(6,9,PATHD[k])*(z>0&&x<110?1:0);if(pf>0){const u=Math.abs((x*.16+z*.03)%1),b=u<.06?0:1;c=mix3(c,b?PAD:E2,pf*.9);tall=lerp(tall,b?.62:.05,pf)}
  const pd=PATHD[k]+n2*.6+n1*.6,pa=ss(3.8,2.6,pd);c=mix3(c,mix3(E1,E2,ss(-.2,.4,n2+n1*.6)),pa);den*=ss(2.8,4.6,pd);
  // dressed stone underfoot: the court, the street, the field, the fort
  let pv=Math.max(ss(33,31,Math.abs(x-COURT.x))*ss(30,28,Math.abs(z-150)),ss(14,12.5,Math.abs(z-150))*ss(104,100,Math.abs(x+4)),ss(20,18.6,Math.hypot(x,z+26))*.9,ss(30,29,Math.abs(x))*ss(60,56,Math.abs(z+150)),ss(6,5,Math.abs(x))*ss(14,12,Math.abs(z+80)),ss(21,19,sq(x,z,TANK)),sq(x,z,DIBBA)<30.2?1:0,ss(12,10.5,Math.abs(x-HILLT.x))*ss(10,8.5,Math.abs(z-HILLT.z)),ss(7,5,Math.abs(x+70))*ss(32,30,Math.abs(z+118)));
  pv*=1-ss(.32,.5,n2+n1*.5)*.45*(sq(x,z,DIBBA)<30?0:1);c=mix3(c,mix3(PV,PV2,ss(-.3,.4,n1+n2*.5)),pv);den*=1-pv;
  const be=ss(1.6,.9,h+n2*.3);c=mix3(c,SAND,be);c=mix3(c,BED,ss(.1,-1.4,h));den*=1-be;den*=ss(.72,.86,ny);
  COL[k*4]=c[0]*255;COL[k*4+1]=c[1]*255;COL[k*4+2]=c[2]*255;COL[k*4+3]=clamp(den)*255;if(!(i&1)&&!(j&1)){const q=((j>>1)*RN+(i>>1))*4;REG[q]=pv*255;REG[q+3]=clamp(tall)*255}}}
