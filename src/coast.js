// Marine Drive as numbers: one long curve of sea wall, and everything measured from it.
import{HALF,TX,N,RN,H,NRM,COL,REG,PATHD}from'./map.js';import{clamp,lerp,ss,noise,fbm,hex,mix3}from'./util.js';
export const Y0=3.2,ROAD=[12,34],shoreX=z=>-20-90*(z/230)**2,slope=z=>-180*z/52900;
// distance inland from the sea wall (negative over the rocks), and the place along it
export function coast(x,z){let c=clamp(z,-300,300);for(let i=0;i<3;i++){const t=slope(c);c+=((x-shoreX(c))*t+(z-c))/(1+t*t)}const t=slope(c),l=Math.hypot(1,t);return{d:(x-shoreX(c)-t*(z-c))/l,s:c}}
export function at(s,d){const t=slope(s),l=Math.hypot(1,t),nx=1/l,nz=-t/l;return{x:shoreX(s)+nx*d,z:s+nz*d,nx,nz,ry:Math.atan2(-nx,-nz),yaw:Math.atan2(-t/l,-1/l)}}
// the office tower at the end of the drive
export const HX={x0:-30,x1:34,z0:-204,z1:-148,cx:2,cz:-176,fl:34,ce:43,rf:45};
export const COAST=`float shoreX(float z){float q=z/230.;return-20.-90.*q*q;}
vec2 coast(vec2 p){float c=clamp(p.y,-300.,300.);for(int i=0;i<3;i++){float t=-180.*c/52900.;c+=((p.x-shoreX(c))*t+(p.y-c))/(1.+t*t);}float t=-180.*c/52900.;return vec2((p.x-shoreX(c)-t*(p.y-c))/sqrt(1.+t*t),c);}`;
let keep=null,cur='park';const A=[H,NRM,COL,REG,PATHD];
export const mapName=()=>cur;
// each map is worked out once, the first time someone goes there, and kept
export function swapMap(n,make){if(n==cur)return false;keep||={park:A.map(a=>a.slice())};if(!keep[n]){make();keep[n]=A.map(a=>a.slice())}else keep[n].forEach((a,i)=>A[i].set(a));cur=n;return true}
export function genCoast(blocks){REG.fill(0);PATHD.fill(99);const SEA=hex(0x3d4a50),ROCK=hex(0x6c6a6c),TILE=hex(0xb9a48e),TAR=hex(0x4a4a52),FOOT=hex(0xa79a90),YARD=hex(0x8d857f),ROOF=hex(0xd9c7ae);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF,{d}=coast(x,z);H[k]=d>0?Y0:d>-11?lerp(-1.8,Y0-.6,ss(-11,-.5,d)):lerp(-7,-1.8,ss(-46,-11,d))+noise(x*.05,z*.05)*.5;const c=d<-11?SEA:d<0?ROCK:d<12?TILE:d<34?TAR:d<38?FOOT:YARD;COL[k*4]=c[0]*255;COL[k*4+1]=c[1]*255;COL[k*4+2]=c[2]*255;COL[k*4+3]=0}
 for(const b of blocks){const c=Math.cos(b.ry),s=Math.sin(b.ry),r=Math.hypot(b.w,b.d)/2;for(let j=Math.max(0,(b.z-r+HALF)/TX|0);j<Math.min(N,(b.z+r+HALF)/TX);j++)for(let i=Math.max(0,(b.x-r+HALF)/TX|0);i<Math.min(N,(b.x+r+HALF)/TX);i++){const dx=(i+.5)*TX-HALF-b.x,dz=(j+.5)*TX-HALF-b.z;if(Math.abs(dx*c-dz*s)<b.w/2&&Math.abs(dx*s+dz*c)<b.d/2){const q=(j*N+i)*4,C=b.c||ROOF;COL[q]=C[0]*255;COL[q+1]=C[1]*255;COL[q+2]=C[2]*255}}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,hx=H[j*N+Math.min(i+1,N-1)]-H[j*N+Math.max(i-1,0)],hz=H[Math.min(j+1,N-1)*N+i]-H[Math.max(j-1,0)*N+i],l=1/Math.hypot(hx,hz,2*TX);NRM[k*4]=(-hx*l*.5+.5)*255;NRM[k*4+1]=(2*TX*l*.5+.5)*255;NRM[k*4+2]=(-hz*l*.5+.5)*255;NRM[k*4+3]=255}}
