// The partner when you play alone: stays close, fights to their strengths, always comes back for you.
import{angDiff,clamp}from'./util.js';import{heightAt,BLOOMS}from'./map.js';
export class Bot{
 constructor(W){this.W=W;this.t=0;this.side=1;this.d=0;this.I={m:0,wy:0}}
 think(h,dt){const W=this.W,I=this.I,P=W.me,F=W.foes,p=h.p;I.m=0;I.sprint=false;I.guard=false;h.hold=false;I.k=1;this.t-=dt;this.d-=dt;if(!h.alive||h.frozen||h.st=='bond')return I;
  const to=(x,z,near,run)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>near){I.wy=Math.atan2(dx,dz)+this.dodgeTrees(h,Math.atan2(dx,dz));I.m=clamp((d-near)*.9+.25,0,1);I.sprint=!!run&&d>7}return d};
  const threats=F.targets().filter(f=>!f.calm);let nf=null,nd=1e9;for(const f of threats){const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<nd){nd=d;nf=f}}
  // 1. your partner is down
  if(!P.alive){const d=to(P.p.x,P.p.z,1.5,1);if(d<2){h.hold=true;I.m=0}else if(nf&&nd<2.6&&!h.ana)h.attack();return I}
  // 2. hold together
  const c=W.coop;if(c){const q=c.pt[h.role],d=to(q.x,q.z,.9,1);if(d<1.4){h.hold=true;h.yaw=Math.atan2(c.x-p.x,c.z-p.z)}return I}
  // 3. the kolam is Ana's
  if(h.ana&&W.kolJob){const b=W.kolJob,d=to(b.x,b.z+4.6,.5,1);if(d<1){W.kolSet(true);return I}if(nd>3)return I;I.m=0}
  // 4. fight
  if(threats.length&&h.armed){const pow=W.S.pow,gap=i=>h.cds[i]<=0&&pow[i]&&!(h.stolen>0);
   const danger=threats.find(f=>['wind','swing','dash','leap','rush','fuse'].includes(f.st)&&Math.hypot(f.x-p.x,f.z-p.z)<(f.st=='rush'?6:3.6)||f.K.boss&&this.inShape(f,p));
   if(danger&&this.d<=0){const boss=danger.K.boss;if(!h.ana&&!boss&&Math.random()<.5){this.gu=.5}else if(Math.random()<(boss?.9:.55)){const a=Math.atan2(p.x-(danger.ax&&danger.st=='slam'?danger.ax:danger.x),p.z-(danger.ax&&danger.st=='slam'?danger.az:danger.z))+(danger.st=='roll'||danger.st=='rush'?1.5:.4)*this.side;I.wy=h.wy=a;I.m=h.mv=1;h.dodge();this.d=.9;return I}this.d=.55}
   if(this.gu>0){this.gu-=dt;I.guard=true;return I}
   if(!h.ana){ // Ash: go for whoever threatens Ana, then the closest
    let t=null,b=1e9;for(const f of threats){if(f.kind=='balloon'&&threats.length>1)continue;const s=Math.hypot(f.x-p.x,f.z-p.z)+Math.hypot(f.x-P.p.x,f.z-P.p.z)*.5-(f.mk>0?6:0);if(s<b){b=s;t=f}}if(!t)t=nf;const d=Math.hypot(t.x-p.x,t.z-p.z)-t.r;const n=threats.filter(f=>Math.hypot(f.x-p.x,f.z-p.z)<5.5).length;if(gap(0)&&(n>=2||t.K.boss&&d<4)){h.cast(0);return I}if(gap(1)&&threats.length>1&&this.t<=0){this.t=2;h.lock=t;h.cast(1);h.lock=null;return I}if(d>1.7)to(t.x,t.z,t.r+1.4,1);if(d<2.5&&this.t<=0){I.wy=h.wy=Math.atan2(t.x-p.x,t.z-p.z);h.attack();this.t=t.K.boss?.34:.30}return I}
   // Ana: keep some distance, mark for Ash, heal early
   const low=Math.min(h.hp/h.max,P.hp/P.max);if(gap(1)&&low<.6){if(W.dist<5.5){h.cast(1);return I}to(P.p.x,P.p.z,4,1);return I}
   const n=threats.filter(f=>nf&&Math.hypot(f.x-nf.x,f.z-nf.z)<4.5).length;if(gap(0)&&(n>=3||nd<3.5)&&nd<18){h.cast(0);return I}
   if(nd<5){const a=Math.atan2(p.x-nf.x,p.z-nf.z)+.5*this.side;I.wy=a;I.m=.9}else if(nd>15||W.dist>16)to(P.p.x,P.p.z,7,1);else{I.wy=Math.atan2(nf.x-p.x,nf.z-p.z)+1.5*this.side;I.m=.35;if(Math.random()<dt*.4)this.side*=-1}
   if(this.t<=0&&nd<24){const m=threats.find(f=>f.kind!='balloon'&&!(f.mk>0)&&Math.hypot(f.x-P.p.x,f.z-P.p.z)<7);if(m&&h.mkC<=0){h.lock=m;h.mark();h.lock=null}else h.throw_();this.t=.42+Math.random()*.2}return I}
  // 5. walk with you
  const g=P.h.g.rotation.y;if(W.linked||h.hand||P.hand){const s=this.hs||=1;const x=P.p.x+Math.cos(g)*.62*s,z=P.p.z-Math.sin(g)*.62*s,d=Math.hypot(x-p.x,z-p.z);I.wy=Math.atan2(x-p.x,z-p.z);I.m=clamp(d*2.2,0,1.6);if(d<.12){I.m=0;h.yaw=g}else if(d<.5&&P.mv>.1){h.yaw=g;I.wy=Math.atan2(x-p.x+P.v.x*.3,z-p.z+P.v.z*.3);I.m=clamp(Math.hypot(P.v.x,P.v.z)/3.1*(.7+d*1.5),0,1.5)}I.k=1;I.sprint=false;return I}
  const x=P.p.x+Math.cos(g)*1.5*this.side-Math.sin(g)*1.3,z=P.p.z-Math.sin(g)*1.5*this.side-Math.cos(g)*1.3;const d=to(x,z,W.dist<2.6?1.6:1.0,1);if(d>38){h.p.set(P.p.x-Math.sin(P.cyaw)*7,0,P.p.z-Math.cos(P.cyaw)*7);h.p.y=W.phys.ground(h.p.x,h.p.z,heightAt(h.p.x,h.p.z)+2)}if(I.m<.1&&W.dist<4&&Math.random()<dt*.5)h.yaw=Math.atan2(P.p.x-p.x,P.p.z-p.z);return I}
 inShape(f,p){if(f.st=='snip')return Math.hypot(f.x-p.x,f.z-p.z)<5.8&&f.t>.35;if(f.st=='slam')return f.t>.5&&Math.hypot(f.ax-p.x,f.az-p.z)<4.4;if(f.st=='roll'){const dx=p.x-f.x,dz=p.z-f.z,a=dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw),b=Math.abs(dx*Math.cos(f.yaw)-dz*Math.sin(f.yaw));return f.t>.8&&a>0&&a<12&&b<3}if(f.st=='roots')return(f.pts||[]).some(q=>!q.done&&q.t-f.t<.45&&Math.hypot(q.x-p.x,q.z-p.z)<2);return false}
 // slide along whatever is in the way
 dodgeTrees(h,a){const st=h._lp||=[h.p.x,h.p.z,0];st[2]+=.016;if(st[2]>.5){const mv=Math.hypot(h.p.x-st[0],h.p.z-st[1]);this.stk=mv<.5&&h.mv>.3?(this.stk||0)+1:Math.max(0,(this.stk||0)-1);st[0]=h.p.x;st[1]=h.p.z;st[2]=0;if(this.stk==2)this.sl=Math.random()<.5?1.2:-1.2}return this.stk>=2?this.sl:0}
}
