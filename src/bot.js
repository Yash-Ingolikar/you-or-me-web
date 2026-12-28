// The partner when you play alone: stays close, fights to their strengths, always comes back for you.
import{angDiff,clamp}from'./util.js';import{heightAt,BLOOMS}from'./map.js';import{Ruin as W_}from'./stone.js';import{track,onTrack}from'./valley.js';
export class Bot{
 constructor(W){this.W=W;this.tk=null;this.t=0;this.side=1;this.d=0;this.ds=1;this.I={m:0,wy:0}}
 think(h,dt){const W=this.W,I=this.I,P=W.vil?h.ana?W.ash:W.ana:W.me,F=W.foes,p=h.p;I.m=0;I.sprint=false;I.guard=false;h.hold=false;I.k=1;this.t-=dt;this.d-=dt;if(!h.alive||h.frozen||h.st=='bond')return I;
  const to=(x,z,near,run)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>near){I.wy=Math.atan2(dx,dz)+this.dodgeTrees(h,Math.atan2(dx,dz));I.m=clamp((d-near)*.9+.25,0,1);I.sprint=!!run&&d>7}return d};
  if(h.onto)return this.onto(h,P,I,dt);
  // on the other side of a wall: get on with your own job
  if(W.apart&&h.ana){const j=W.story.job;if(j&&j.r==h.role){const d=to(j.x,j.z,.7);if(d<1.3){this.jt=(this.jt||0)+dt;if(this.jt>3){this.jt=0;W.raise(j.n)}}}return I}
  if(P.st=='ride'&&h.st=='move'&&h.ground){const q=W.herd.find(q=>q.role==h.role&&!q.rider);if(q){const d=to(q.p.x,q.p.z,1.2,1);if(d>14)h.act('call',{i:q.i});if(d<2.6)h.act('mount',{i:q.i});return I}}
  h.cr=!!P.cr&&h.st=='move'&&h.ground;
  // on the rope: let go on the way up, catch the next one on the way down
  if(h.st=='swing'){I.wy=Math.atan2(P.p.x-p.x,P.p.z-p.z);I.m=1;I.rm=!(h.t>.55&&h.v.y>5.5);return I}I.rm=false;
  if(h.st=='perch')if(P.st=='perch'&&W.dist<30)return I;
  if(this.follow(h,P,I))return I;
  if(this.tk){const f=this.tk;this.tkT+=dt;if(f.dead||f.gone||!f.quiet||this.tkT>14){this.tk=null}else{h.cr=true;const d=Math.hypot(f.x-p.x,f.z-p.z);const me=P.prey()?.f,go=this.tkT>1.4&&!me;if(d<8.5&&go){this.tk=null;h.takedown({f,k:d<2.6?'take':'drop'});return I}if(d>2.2)to(f.x-Math.sin(f.yaw)*1.5,f.z-Math.cos(f.yaw)*1.5,.8);if(this.tkT>6&&d<15){h.takedown({f,k:'drop'});this.tk=null}return I}}
  const threats=F.targets().filter(f=>!f.calm&&!f.quiet);let nf=null,nd=1e9;for(const f of threats){const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<nd){nd=d;nf=f}}
  // 1. your partner is down
  if(!P.alive&&!(W.vil&&W.vilTired(P))){const d=to(P.p.x,P.p.z,1.5,1);if(d<2){h.hold=true;I.m=0}else if(nf&&nd<2.6&&!h.ana)h.attack();return I}
  // 2. hold together
  const c=W.coop;if(c){const q=c.pt[h.role],d=to(q.x,q.z,.9,1);if(d<1.4){h.hold=true;h.yaw=Math.atan2(c.x-p.x,c.z-p.z)}return I}
  // 3. the kolam is Ana's
  if(h.ana&&W.kolJob){const b=W.kolJob,d=to(b.x,b.z+4.6,.5,1);if(d<1){W.kolSet(true);return I}if(nd>3)return I;I.m=0}
  // 4. fight
  if(threats.length&&h.armed){const pow=W.S.pow,gap=i=>h.cds[i]<=0&&pow[i]&&!(h.stolen>0),gap3=()=>h.cds[2]<=0&&pow[3]&&!(h.stolen>0);
   const danger=threats.find(f=>['wind','swing','dash','leap','rush','fuse','jst'].includes(f.st)&&Math.hypot(f.x-p.x,f.z-p.z)<(f.st=='rush'?6:3.6)||f.K.boss&&this.inShape(f,p));
   if(threats.some(f=>f.st=='shout'&&f.sh?.some(q=>q&&Math.abs(Math.hypot(f.x-p.x,f.z-p.z)-q.r-2.2)<1.2))&&h.ground)h.jump();
   if(danger&&this.d<=0){if(h.threat()&&W.can('counter')&&Math.random()<.22&&h.counter()){this.d=1;return I}const boss=danger.K.boss;if(!h.ana&&!boss&&Math.random()<.5){this.gu=.5}else if(Math.random()<(boss?.9:.55)){const a=Math.atan2(p.x-(danger.ax&&danger.st=='slam'?danger.ax:danger.x),p.z-(danger.ax&&danger.st=='slam'?danger.az:danger.z))+(danger.st=='roll'||danger.st=='rush'?1.5:.4)*this.side;I.wy=h.wy=a;I.m=h.mv=1;h.dodge();this.d=.9;return I}this.d=.55}
   if(this.gu>0){this.gu-=dt;I.guard=true;return I}
   if(!h.ana){ // Ash: go for whoever threatens Ana, then the closest
    let t=null,b=1e9;for(const f of threats){if(f.kind=='balloon'&&threats.length>1)continue;const s=Math.hypot(f.x-p.x,f.z-p.z)+Math.hypot(f.x-P.p.x,f.z-P.p.z)*.5-(f.mk>0?6:0);if(s<b){b=s;t=f}}if(!t)t=nf;const d=Math.hypot(t.x-p.x,t.z-p.z)-t.r;const n=threats.filter(f=>Math.hypot(f.x-p.x,f.z-p.z)<5.5).length;if(gap(0)&&(n>=2||t.K.boss&&d<4)){h.cast(0);return I}if(gap3()&&(t.K.ice||t.K.boss||t.st=='ice'||n>2)&&d<9){h.cast(2);return I}if(gap(1)&&threats.length>1&&this.t<=0){this.t=2;h.lock=t;h.cast(1);h.lock=null;return I}if(d>1.7)to(t.x,t.z,t.r+1.4,1);if(d<2.5&&this.t<=0){I.wy=h.wy=Math.atan2(t.x-p.x,t.z-p.z);h.attack();this.t=t.K.boss?.34:.30}return I}
   // Ana: keep some distance, mark for Ash, heal early
   if(gap3()&&nd<8&&threats.filter(f=>f.st!='ice'&&Math.hypot(f.x-p.x,f.z-p.z)<9).length>1){h.cast(2);return I}
   const low=Math.min(h.hp/h.max,P.hp/P.max);if(gap(1)&&low<.6){if(W.dist<5.5){h.cast(1);return I}to(P.p.x,P.p.z,4,1);return I}
   const n=threats.filter(f=>nf&&Math.hypot(f.x-nf.x,f.z-nf.z)<4.5).length;if(gap(0)&&(n>=3||nd<3.5)&&nd<18){h.cast(0);return I}
   if(nd<5){const a=Math.atan2(p.x-nf.x,p.z-nf.z)+.5*this.side;I.wy=a;I.m=.9}else if(nd>15||W.dist>16)to(P.p.x,P.p.z,7,1);else{I.wy=Math.atan2(nf.x-p.x,nf.z-p.z)+1.5*this.side;I.m=.35;if(Math.random()<dt*.4)this.side*=-1}
   if(this.t<=0&&nd<24){const m=threats.find(f=>f.kind!='balloon'&&!(f.mk>0)&&Math.hypot(f.x-P.p.x,f.z-P.p.z)<7);if(m&&h.mkC<=0){h.lock=m;h.mark();h.lock=null}else h.throw_();this.t=.42+Math.random()*.2}return I}
  // 5. walk with you
  const g=P.h.g.rotation.y;if(W.linked||h.hand||P.hand){const s=this.hs||=1;const x=P.p.x+Math.cos(g)*.62*s,z=P.p.z-Math.sin(g)*.62*s,d=Math.hypot(x-p.x,z-p.z);I.wy=Math.atan2(x-p.x,z-p.z);I.m=clamp(d*2.2,0,1.6);if(d<.12){I.m=0;h.yaw=g}else if(d<.5&&P.mv>.1){h.yaw=g;I.wy=Math.atan2(x-p.x+P.v.x*.3,z-p.z+P.v.z*.3);I.m=clamp(Math.hypot(P.v.x,P.v.z)/3.1*(.7+d*1.5),0,1.5)}I.k=1;I.sprint=false;return I}
  const x=P.p.x+Math.cos(g)*1.5*this.side-Math.sin(g)*1.3,z=P.p.z-Math.sin(g)*1.5*this.side-Math.cos(g)*1.3;const d=to(x,z,W.dist<2.6?1.6:1.0,1);if(d>38){h.p.set(P.p.x-Math.sin(P.cyaw)*7,0,P.p.z-Math.cos(P.cyaw)*7);h.p.y=W.phys.ground(h.p.x,h.p.z,W.lvl(h.p.x,h.p.z))}if(I.m<.1&&W.dist<4&&Math.random()<dt*.5)h.yaw=Math.atan2(P.p.x-p.x,P.p.z-p.z);return I}
 // in the saddle, on skis, on the ice, on a dragon
 onto(h,P,I,dt){const W=this.W,p=h.p,T_=W.foes.targets(),s=h.st;I.ix=I.iy=0;I.sprint=false;I.hj=false;this.sw=(this.sw||0)-dt;const c=W.coop;if(c&&c.r>50){h.hold=true}
  if(s=='fly'){if(this.sw<0){this.sw=1.2+Math.random()*1.6;this.gx=(h.ana?6:-6)+(Math.random()-.5)*14;this.gy=(Math.random()-.4)*10}I.ix=clamp((this.gx-(h.ox||0))*.2,-1,1);I.iy=clamp((this.gy-(h.oy||0))*.25,-1,1);if(W.bolts.some(b=>b.foe&&Math.hypot(b.p.x-p.x,b.p.y-p.y,b.p.z-p.z)<13)&&Math.random()<.12){h.wy=0;h.flyRoll()}if(T_.length&&this.t<=0){this.t=.42+Math.random()*.25;const m=W.me;h.breathe()}return I}
  if(s=='ski'){const q=track(p.x,p.z,h.sk),me=q.s;let g=(h.ana?2.6:-2.6);const lane=(h.ana?1:-1);let bad=null,bd=30;for(const o of W.val.obs){const e=(o.s??0)-me;if(e>0&&e<bd&&Math.abs(o.c-q.d)<(o.r||1)+1.6){bd=e;bad=o}}if(bad)g=bad.c+(q.d>=bad.c?1:-1)*((bad.r||1)+3);g=clamp(g,-8,8);const e=g-q.d;I.ix=clamp(this.ds*e*.35,-1,1);const f=(P.sk??me)-me;I.iy=W.slide&&me-W.slide.s<55||f>6?1:f<-30?-1:.0;if(this.t<=0){const f=T_.find(f=>Math.hypot(f.x-p.x,f.z-p.z)<(h.ana?20:3.2));if(f){h.ana?h.throw_():h.rideHit();this.t=.6}}return I}
  let nf=null,nd=1e9;for(const f of T_){if(f.calm)continue;const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<nd){nd=d;nf=f}}
  if(s=='ride'&&P.st!='ride'&&P.alive&&W.dist<9&&h.speed()<8&&!W.stay&&!W.goals.some(g=>g.id=='m'+P.role)){h.act('dis');return I}
  if(this.t<=0&&nf){if(nd<3.4){h.rideHit();this.t=.55}else if(h.ana&&nd<24){h.throw_();this.t=.45}}
  let x=P.p.x+Math.cos(P.yaw)*3.2*(h.ana?1:-1),z=P.p.z-Math.sin(P.yaw)*3.2*(h.ana?1:-1);if(nf&&nd<26&&W.dist<24&&!h.ana){x=nf.x;z=nf.z}for(const o of W.holes)if(Math.hypot(o.x-p.x-h.v.x*.5,o.z-p.z-h.v.z*.5)<o.r+1.5){x=p.x+(p.x-o.x)*4+h.v.x;z=p.z+(p.z-o.z)*4+h.v.z}const d=Math.hypot(x-p.x,z-p.z);I.wy=Math.atan2(x-p.x,z-p.z)+this.dodgeTrees(h,Math.atan2(x-p.x,z-p.z));I.m=clamp(d*.25,0,1);if(d<1.2)I.m=0;I.sprint=d>7||P.speed()>9;return I}
 // the thread carries them after you when you leave the ground
 follow(h,P,I){const W=this.W,p=h.p,dy=P.p.y-p.y;if(!W.can('zip')||h.st!='move')return false;if((P.st=='swing'||P.st=='glide')&&W.can('swing')&&W.dist>7){I.wy=Math.atan2(P.p.x-p.x,P.p.z-p.z);I.m=1;I.sprint=true;if(h.ground){if(this.t<=0){h.wy=I.wy;h.mv=1;h.jump();this.t=.3}}else if(h.v.y<2)I.rm=true;return true}
  const s=P.st=='perch'?P.p:P.safe;if(s&&(P.ground||P.st=='perch')&&(Math.abs(s.y-p.y)>2.2||W.dist>19)&&P.st!='zip'){this.z=(this.z||0)+1/60;if(this.z>.5){this.z=0;const c=Math.cos(P.yaw)*1.1,q=Math.sin(P.yaw)*1.1;let x=s.x+c,z=s.z-q;if(Math.abs(W.phys.ground(x,z,s.y+.4)-s.y)>.6){x=s.x;z=s.z}h.act('zip',{x:+x.toFixed(2),y:+s.y.toFixed(2),z:+z.toFixed(2),k:3});return true}}else this.z=0;return false}
 // you take one, they take the next one
 join(f){const W=this.W,h=W.mate;if(!['move','perch'].includes(h.st)||!h.alive)return;let b=this.tk&&!this.tk.dead&&this.tk.quiet?this.tk:null,bd=8.5;if(!b)for(const q of W.foes.l){if(q==f||q.dead||!q.quiet||q.K.air||q.held>0)continue;const d=Math.hypot(q.x-h.p.x,q.z-h.p.z);if(d<bd&&Math.hypot(q.x-f.x,q.z-f.z)<10&&Math.abs(q.y-h.p.y)<6){bd=d;b=q}}if(b&&Math.hypot(b.x-h.p.x,b.z-h.p.z)<15){this.tk=null;h.takedown({f:b,k:'drop'});W.ui.pop('Together')}}
 inShape(f,p){if(f.K.stone)return W_.rShape.call(null,f,p);if(f.st=='snp')return Math.hypot(f.x-p.x,f.z-p.z)<5.2&&f.t>.35;if(f.st=='shout')return false;if(f.st=='chr'){const dx=p.x-f.x,dz=p.z-f.z,a=dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw),b=Math.abs(dx*Math.cos(f.yaw)-dz*Math.sin(f.yaw));return f.t>.7&&a>0&&a<12&&b<2.4}if(f.st=='lap')return(f.pts||[]).some(q=>Math.abs(f.t-q.t-.4)<.3&&Math.hypot(q.x-p.x,q.z-p.z)<2.1);if(f.st=='snip')return Math.hypot(f.x-p.x,f.z-p.z)<5.8&&f.t>.35;if(f.st=='slam')return f.t>.5&&Math.hypot(f.ax-p.x,f.az-p.z)<4.4;if(f.st=='roll'){const dx=p.x-f.x,dz=p.z-f.z,a=dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw),b=Math.abs(dx*Math.cos(f.yaw)-dz*Math.sin(f.yaw));return f.t>.8&&a>0&&a<12&&b<3}if(f.st=='roots')return(f.pts||[]).some(q=>!q.done&&q.t-f.t<.45&&Math.hypot(q.x-p.x,q.z-p.z)<2);return false}
 // slide along whatever is in the way
 dodgeTrees(h,a){const st=h._lp||=[h.p.x,h.p.z,0];st[2]+=.016;if(st[2]>.5){const mv=Math.hypot(h.p.x-st[0],h.p.z-st[1]);this.stk=mv<.5&&h.mv>.3?(this.stk||0)+1:Math.max(0,(this.stk||0)-1);st[0]=h.p.x;st[1]=h.p.z;st[2]=0;if(this.stk==2)this.sl=Math.random()<.5?1.2:-1.2}return this.stk>=2?this.sl:0}
}
