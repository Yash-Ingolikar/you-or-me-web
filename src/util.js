export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const dampAng=(a,b,k,dt)=>a+angDiff(a,b)*(1-Math.exp(-k*dt));
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const P=new Uint8Array(512);{const r=rng(77),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const GX=[],GY=[];for(let i=0;i<256;i++){const a=i/256*Math.PI*2*7;GX.push(Math.cos(a));GY.push(Math.sin(a))}
// gradient noise, roughly [-1,1]; wrap = optional period
export function noise(x,y,w=256){let X=Math.floor(x),Y=Math.floor(y);const fx=x-X,fy=y-Y;
 const X0=((X%w)+w)%w&255,X1=(((X+1)%w)+w)%w&255,Y0=((Y%w)+w)%w&255,Y1=(((Y+1)%w)+w)%w&255;
 const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
 const a=P[P[X0]+Y0],b=P[P[X1]+Y0],c=P[P[X0]+Y1],d=P[P[X1]+Y1];
 const n0=GX[a]*fx+GY[a]*fy,n1=GX[b]*(fx-1)+GY[b]*fy,n2=GX[c]*fx+GY[c]*(fy-1),n3=GX[d]*(fx-1)+GY[d]*(fy-1);
 return 1.5*lerp(lerp(n0,n1,u),lerp(n2,n3,u),v)}
export function fbm(x,y,o=4,w=256){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x+i*17.3*(w==256),y+i*9.1*(w==256),w);x*=2;y*=2;if(w<256)w*=2;a*=.5}return s}
export function ridged(x,y,o=4){let s=0,a=.5;for(let i=0;i<o;i++){const n=1-Math.abs(noise(x,y));s+=a*n*n;x=x*2+3.1;y=y*2+1.7;a*=.5}return s}
export function segDist(px,pz,pts){let best=1e9,bt=0,bi=0;for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az;const t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz));const d=Math.hypot(px-ax-dx*t,pz-az-dz*t);if(d<best){best=d;bt=t;bi=i}}return best}
export const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// catmull-rom smoothing of a polyline
export function smoothPath(p,n=8){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(i-1,0)],b=p[i],c=p[i+1],d=p[Math.min(i+2,p.length-1)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(p[p.length-1]);return o}
