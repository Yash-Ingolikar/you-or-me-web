// Enemies and the Gardener. The host decides (auth); both machines play the same attack timelines
// and each one checks hits only against the heroes it controls.
import*as T from'three';import{Human,LOOKS}from'./body.js';import{Dog,balloon,TINTS,shears,roller}from'./gear.js';import{G}from'./gl.js';import{heightAt,GLASS}from'./map.js';import{clamp,damp,dampAng,angDiff,lerp}from'./util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random;
export const KIND={snatch:{hp:60,r:.42,h:1.9,sp:5.4},jogger:{hp:84,r:.45,h:1.95,sp:4.6},joggerF:{hp:70,r:.42,h:1.85,sp:5.4},dog:{hp:48,r:.45,h:1.0,sp:6.6},seller:{hp:100,r:.42,h:2.0,sp:2.2},balloon:{hp:1,r:.45,h:1.2,sp:2.6,air:1},gardener:{hp:4000,r:1.05,h:4.0,sp:2.5,boss:1}};
const POOL={snatch:4,jogger:4,joggerF:3,dog:6,seller:2,balloon:6,gardener:1};
const hum=k=>k!='dog'&&k!='balloon';
export class Foes{
 constructor(W){this.W=W;this.l=[];this.free={};this.id=1;this.alert=false;this.spk=[]}
 // build every model once, before the game starts
 make(kind){const s=this.W.scene;let m;if(kind=='dog')m=new Dog(s,{glow:1,c:[0xb98a5a,0x6a5a58,0xd9b88a][R()*3|0]});else if(kind=='balloon'){const g=balloon();const q=new T.Group;q.add(g);s.add(q);m={g:q,b:g,flash(v){g.fm.uniforms.uFlash.value=v},dis(){},show(v){q.visible=v},ink(){}}}else{m=new Human(s,LOOKS[kind]);if(kind=='gardener'){m.sh=shears();m.sh.scale.setScalar(1.15);m.b.handR.add(m.sh);m.sh.position.set(-.05,-.02,.12);m.ro=roller();s.add(m.ro);m.ro.visible=false;const c=this.core=new T.Mesh(new T.IcosahedronGeometry(.16,2),this.W.gl.toon({color:0x59ffa0,emit:1.2,rim:0,edge:0,noInk:1}));m.b.chest.add(c);c.position.set(0,.02,.13);m.core=c}}m.show(false);return m}
 *warm(){for(const k in POOL)for(let i=0;i<POOL[k];i++){(this.free[k]||=[]).push(this.make(k));yield k}}
 get(id){return id==null?null:this.l.find(f=>f.id==id&&!f.gone)}
 targets(){return this.l.filter(f=>!f.dead&&f.st!='rise'&&!(f.K.boss&&(f.st=='intro'||f.st=='over')))}
 count(){return this.l.filter(f=>!f.dead&&f.kind!='balloon').length}
 chain(f,n){const o=[f],T_=this.targets();while(o.length<n){let b=null,bd=13;const l=o.at(-1);for(const q of T_){if(o.includes(q))continue;const d=Math.hypot(q.x-l.x,q.z-l.z);if(d<bd){bd=d;b=q}}if(!b){if(T_.length>1&&o.length<n){const a=o[(o.length-1)%Math.max(1,o.length)-1]||null;if(!a)break;o.push(a);if(o.length>=n)break;o.push(l);continue}break}o.push(b)}return o.slice(0,n).map(q=>q.id)}
 // auth: ask for an enemy; both machines build it
 spawn(kind,x,z,o={}){if(!this.W.auth)return;const p={k:'sp',id:this.id++,kind,x:+x.toFixed(1),z:+z.toFixed(1),...o};this.W.net.send(p);return this.born(p)}
 born(p){const W=this.W,K=KIND[p.kind],m=this.free[p.kind]?.pop()||this.make(p.kind);const max=K.hp*(p.hm||1);const f={m,id:p.id,kind:p.kind,K,x:p.x,z:p.z,y:p.y??W.phys.ground(p.x,p.z,heightAt(p.x,p.z)+2),yaw:R()*6.28,st:'rise',t:0,hp:max,max,r:K.r,h:K.h,kx:0,kz:0,vy:0,air:0,cool:1+R()*1.6,c2:2+R()*3,fl:0,ph:R()*9,root:0,mk:0,sp:0,poise:0,phase:0,tag:p.tag,calm:p.calm,dir:R()<.5?1:-1,hy:0};
  m.show(true);m.g.rotation.set(0,f.yaw,0);m.g.position.set(f.x,f.y,f.z);m.dis(0);m.flash(0);const human=p.kind=='snatch'&&!W.S.red;f.human=human;m.ink(human||p.kind=='balloon'?0:p.kind=='gardener'?.62:.82);if(hum(p.kind)){m.mood=human?'open':'hollow';m.pose&&(m.k=14);m.ropes?.forEach(r=>r.init=false)}
  if(p.kind=='balloon'){const c=TINTS[p.id%5];m.b.tint.value.set(...c);f.y=p.y??f.y+1.4;f.by=f.y}
  if(p.kind=='gardener'){f.y=W.phys.ground(p.x,p.z,9);m.ro.visible=false;f.g3=0;f.open=0;f.st='intro'}
  if(!human&&p.kind!='gardener'&&p.kind!='balloon'){W.fx.ink(V(f.x,f.y+.3,f.z),14);W.fx.ring(V(f.x,f.y,f.z),1.6,.5,[.3,1.1,.5])}
  this.l.push(f);return f}
 // one step of an attack timeline; sent once by the host
 go(f,st,o={}){if(this.W.auth)this.W.net.send({k:'g',id:f.id,st,yaw:+f.yaw.toFixed(2),x:+f.x.toFixed(2),z:+f.z.toFixed(2),...o});this.enter(f,st,o)}
 enter(f,st,o){const W=this.W;f.st=st;f.t=0;f.n=0;f.did=false;f.hitl=null;if(o.ax!=null){f.ax=o.ax;f.az=o.az}if(o.d!=null)f.ln=o.d;const y=f.y+.05,sx=Math.sin(f.yaw),sz=Math.cos(f.yaw);
  if(st=='wind'){W.au.fx(f.kind=='dog'?'growl':f.kind=='seller'?'hiss':'wind',.6);W.ui.warn(f)}
  if(st=='lower'){W.au.fx('wind',.8);W.ui.warn(f);W.lane(f.x,f.z,f.yaw,13,1.3,.75)}
  if(st=='fuse'){W.au.fx('hiss');W.fx.ring(V(f.x,heightAt(f.x,f.z),f.z),2.9,.75,[1.5,.35,.25],{warn:1})}
  if(st=='snip'){W.fx.ring(V(f.x+sx*2.6,y,f.z+sz*2.6),3.3,.85,[1.5,.35,.25],{warn:1});W.au.fx('snip',.5)}
  if(st=='slam'){W.fx.ring(V(f.ax,y,f.az),3.9,1.0,[1.5,.35,.25],{warn:1});W.au.fx('wind')}
  if(st=='roots'){W.au.fx('roar',.5);f.pts=[];const n=6;for(let i=0;i<n;i++)f.pts.push({x:f.x+sx*(2.6+i*2.3),z:f.z+sz*(2.6+i*2.3),t:.75+i*.16});if(f.phase>1)for(const s of[-.6,.6])for(let i=0;i<n;i++)f.pts.push({x:f.x+Math.sin(f.yaw+s)*(2.6+i*2.3),z:f.z+Math.cos(f.yaw+s)*(2.6+i*2.3),t:.85+i*.16});for(const p of f.pts)W.fx.ring(V(p.x,y,p.z),1.7,p.t,[1.5,.35,.25],{warn:1})}
  if(st=='roll'){W.au.fx('roar');f.m.ro.visible=true;W.lane(f.x,f.z,f.yaw,34,2.9,1.15)}
  if(st=='crash'){W.au.fx('crash');W.quake(f.x,f.z,1);W.fx.puff(V(f.x,f.y,f.z),18,7,.8);W.ui.pop('He is stunned. Hit him now!')}
  if(st=='seed'){W.au.fx('roar',.8)}if(st=='kneel'){W.au.fx('roar',.6);W.fx.ring(V(f.x,f.y,f.z),7,.8,[.4,1.5,.7]);f.m.ro.visible=false}
  if(st=='flee'){f.loot=1}}
 hit(f,o){ // auth only
  if(f.dead||!this.W.auth)return;const W=this.W;let n=o.n||0,big=o.big;if(f.kind=='balloon'){this.kill(f,1);return}if(f.K.boss&&(f.st=='kneel'||f.st=='intro'||f.st=='over'))return;
  let duo=0;if(o.r=='ana'&&f.air>.4&&n){n*=2;duo=1}if(o.mk)f.mk=o.mk;if(o.r=='ash'&&f.mk>0&&n){f.mk=0;duo=2;n+=22;W.net.send({k:'bu',id:f.id});this.burst(f);for(const q of this.targets())if(q!=f&&Math.hypot(q.x-f.x,q.z-f.z)<4.2)this.hit(q,{n:24,x:f.x,z:f.z,big:1,r:'duo'})}
  if(f.K.boss&&(f.st=='crash'))n*=1.5;if(duo)W.bondUp(duo==1?5:9);else if(o.r!='duo')W.bondUp(1.1);f.last=o.r=='ana'?'ana':'ash';if(o.root&&!f.K.boss)f.root=Math.max(f.root,o.root);if(f.calm)f.calm=0;
  f.hp-=n;const a=Math.atan2(f.x-o.x,f.z-o.z),m={k:'fh',id:f.id,n:Math.round(n),b:big?1:0,d:duo,r:o.r};W.net.send(m);this.show(f,m);
  if(f.K.boss){f.poise+=n+(o.par?50:0);const th=f.max*(2-f.g3)/3;if(f.hp<=th+.5&&f.st!='kneel'){f.hp=Math.max(1,th);this.go(f,'kneel');return}if(o.par&&f.st=='snip'){this.go(f,'reel')}return}
  const k=(big?9:4.5)*(f.kind=='dog'?1.2:1);f.kx+=Math.sin(a)*k;f.kz+=Math.cos(a)*k;if(o.lau){f.vy=o.lau;f.air=Math.max(f.air,.05)}else if(f.air>.1)f.vy=Math.max(f.vy,3.4);
  if(f.hp<=0){this.kill(f);return}if(n>10||o.lau||f.st=='wind'&&n>6||o.par)if(f.st!='rush'||big)this.go(f,'stag')}
 burst(f){const W=this.W,p=V(f.x,f.y+f.h*.55,f.z);W.au.fx('burst');W.fx.ring(V(f.x,f.y,f.z),4.4,.45,[1.7,.4,.45]);W.fx.burst(p.x,p.y,p.z,18,4,[[1.7,.4,.45],[1.6,1.1,.6]],8,.4,.6,{d:3});f.mk=0}
 show(f,m){const W=this.W;f.fl=.11;if(m.n>0)W.ui.num(f.x,f.y+f.h+.15,f.z,m.n,m.b||m.d,m.d);if(m.d==1)W.ui.pop('Duo: caught in the air');if(m.d==2)W.ui.pop('Duo: mark burst')}
 kill(f,quiet){const W=this.W;if(f.dead)return;W.net.send({k:'kd',id:f.id,q:quiet?1:0});this.die(f,quiet)}
 die(f,quiet){const W=this.W;if(f.dead)return;f.dead=true;f.t=0;f.hp=0;const c=V(f.x,f.y+f.h*.5,f.z);if(f.kind=='balloon'){this.boom(f);f.t=9;return}W.au.fx('kill');if(f.human)W.fx.puff(c,12,3);else{W.fx.ink(c,26,1.1);W.fx.burst(c.x,c.y,c.z,10,4,[.4,1.5,.7],4,.35,.9,{g:2,d:2})}
  for(const h of W.heroes)if(h.stolen>0&&f.loot==1&&h.stoleBy==f.id){h.stolen=0;h.cds=[0,0];if(h.ctl=='me')W.ui.pop('Power returned')}
  if(W.auth){if(R()<.30&&!quiet)W.drop(f.x,f.y+1,f.z);W.onKill(f)}if(f==W.me?.lock)W.me.lock=null}
 boom(f){const W=this.W,p=V(f.x,f.y+.5,f.z);W.au.fx('pop');W.fx.burst(p.x,p.y,p.z,16,3,[[...TINTS[f.id%5]]],8,.22,.8,{g:-6,d:2});W.fx.ring(V(f.x,heightAt(f.x,f.z),f.z),2.9,.35,[.5,1.5,.7]);W.fx.p(4,p.x,p.y,p.z,0,0,0,2.6,.2,[.7,1.6,.9]);if(f.st=='fuse')this.strike(f,{r:2.9,dmg:15,kb:9});if(W.auth)for(const q of this.targets())if(q!=f&&q.kind!='balloon'&&Math.hypot(q.x-f.x,q.z-f.z)<3)this.hit(q,{n:26,x:f.x,z:f.z,big:1,r:'duo'})}
 // hit test against the heroes this machine owns
 strike(f,s){const W=this.W;let any=false;for(const h of W.heroes){if(!h.mine||!h.alive||f.hitl?.has(h))continue;const x=s.x??f.x,z=s.z??f.z,dx=h.p.x-x,dz=h.p.z-z,d=Math.hypot(dx,dz);if(d>s.r+.3||h.p.y>f.y+(s.hy??1.5))continue;if(s.arc&&d>.6&&Math.abs(angDiff(f.yaw,Math.atan2(dx,dz)))>s.arc/2)continue;(f.hitl||=new Set).add(h);if(h.hurt(s.dmg*(W.easy?.7:1),f,{kb:s.kb,un:s.un})){any=h}}return any}
 pick(f){let b=null,bd=1e9;for(const h of this.W.heroes){if(!h.alive)continue;let d=Math.hypot(h.p.x-f.x,h.p.z-f.z);if(f.last==h.role)d-=5;if(h.guard)d-=6;if(d<bd){bd=d;b=h}}return b}
 // ---- frame
 update(dt){const W=this.W,live=W.state=='play';this.alert=false;const t=G.uTime.value;this.lanes(dt);
  let busy=0;for(const f of this.l)if(['wind','swing','lower','rush','leap','dash'].includes(f.st))busy++;
  for(const f of this.l){const m=f.m;f.t+=dt;f.fl-=dt;m.flash(f.fl>0?.7:0);if(f.mk>0)f.mk-=dt;
   if(f.dead){if(f.kind=='balloon'){f.gone=1;continue}const k=Math.min(1,f.t/1.1);m.dis(clamp((k-.25)/.75));if(hum(f.kind)){m.k=9;m.set({hx:.3,sx:.6,cx:.4,nx:.6,hy:-.44,lf:1.35,lk:2.1,rf:.15,rk:1.65,Lf:.4,Rf:.4,Lb:.5,Rb:.5});f.y=damp(f.y,W.phys.ground(f.x,f.z,f.y+.3),9,dt);m.g.position.set(f.x,f.y,f.z);m.update(dt,0)}else m.g.scale.y=Math.max(.2,1.12-k*.7);if(!f.human&&R()<dt*30)W.fx.p(1,f.x+(R()-.5)*.6,f.y+R()*f.h*.7,f.z+(R()-.5)*.6,0,1.5+R()*2,0,.16,.7,[.10,.06,.18],{g:1});if(k>=1)f.gone=1;continue}
   const h=this.pick(f);if(!f.calm&&f.st!='intro')this.alert=true;
   if(f.K.boss){this.gardener(f,h,dt,live&&!!h);continue}
   const dx=h?h.p.x-f.x:0,dz=h?h.p.z-f.z:1,d=Math.hypot(dx,dz)||1e-3,a=Math.atan2(dx,dz);let mv=0,my=f.yaw;f.root-=dt;const A=W.auth&&live&&h;f.cool-=dt;f.c2-=dt;const K=f.K;
   if(f.st=='rise'){const k=Math.min(1,f.t/.6);if(f.t>.65)f.st='idle';if(A)f.yaw=a;f.hy=f.human?0:-(1-k)*1.4}else f.hy=0;
   if(f.kind=='balloon'){if(f.st=='rise')f.st='idle';if(f.st=='idle'&&A){my=a;mv=K.sp;f.by=damp(f.by,h.p.y+1.1,1.2,dt);if((d<1.7||f.t>11)&&f.t>.8)this.go(f,'fuse')}if(f.st=='fuse'){m.flash(Math.sin(f.t*34)>0?.8:0);if(f.t>.72&&W.auth)this.kill(f)}f.y=W.auth?f.by+Math.sin(t*2+f.ph)*.12:f.y;f.yaw=a}
   else if(f.calm){mv=0}
   else if(f.st=='idle'&&A&&f.air<=0){f.yaw=dampAng(f.yaw,a,7,dt);const max=W.S.ch>3?3:2;
    if(f.kind=='snatch'){my=f.yaw+(d>7?0:d<3.6?Math.PI:f.dir*1.4);mv=d>7?K.sp:d<3.6?3:2.4;if(f.cool<0&&d<8.5&&busy<max){busy++;this.go(f,'wind')}}
    else if(f.kind=='dog'){my=f.yaw+(d>8?0:d<4?Math.PI*.8*f.dir:f.dir*1.45);mv=d>8?K.sp:4.2;if(f.cool<0&&d<7.5&&busy<max+1){busy++;this.go(f,'wind')}}
    else if(f.kind=='seller'){my=f.yaw+(d<8?Math.PI:d>13?0:f.dir*1.5);mv=d<8?3:d>13?K.sp:1;if(f.cool<0&&d<20&&this.l.filter(q=>q.kind=='balloon'&&!q.dead).length<5)this.go(f,'wind')}
    else{my=a;mv=d>1.9?K.sp:0;if(d>3&&busy>=max){my=a+f.dir*1.2;mv=2.2}if(f.cool<0&&d<2.5&&busy<max){busy++;this.go(f,'wind')}else if(f.c2<0&&d>6&&d<14&&busy<max){busy++;this.go(f,'lower')}}}
   else if(f.st=='wind'){const w=f.kind=='seller'?.8:f.kind=='dog'?.5:f.kind=='snatch'?.5:.55;if(A&&f.t<w*.8)f.yaw=dampAng(f.yaw,a,8,dt);if(f.t>w&&W.auth){if(f.kind=='seller'){this.spawn('balloon',f.x+Math.sin(f.yaw)*.8,f.z+Math.cos(f.yaw)*.8,{y:+(f.y+2).toFixed(1)});f.st='idle';f.cool=2.6+R()*1.4;this.go(f,'idle')}else this.go(f,f.kind=='dog'?'leap':f.kind=='snatch'?'dash':'swing',{d:+Math.min(d+.6,8).toFixed(1)})}}
   else if(f.st=='dash'){if(f.t<.36){my=f.yaw;mv=(f.ln||4)/.36;if(!f.did){const g=this.strike(f,{r:1.5,dmg:9,kb:4});if(g){f.did=true;if(!f.human){g.steal=f.id;g.stolen=9;g.stoleBy=f.id;W.net.send({k:'st',r:g.role,id:f.id});W.au.fx('steal');if(g.ctl=='me')W.ui.pop('They took your power!');if(W.auth)f.loot=1}}}}else if(W.auth){f.cool=1.6+R()*1.6;this.go(f,f.loot==1?'flee':'rec')}}
   else if(f.st=='flee'){if(A){my=a+Math.PI+Math.sin(t+f.ph)*.7;mv=6.6;f.yaw=dampAng(f.yaw,my,9,dt)}if(R()<dt*30)W.fx.p(4,f.x,f.y+1.9,f.z,0,.4,0,.35,.4,[1.6,1.2,.5]);if(f.t>6&&W.auth){f.loot=0;this.go(f,'idle')}}
   else if(f.st=='leap'){if(f.t<.45){my=f.yaw;mv=(f.ln||4)/.42;f.hy=Math.sin(f.t/.45*Math.PI)*.75;if(!f.did&&this.strike(f,{r:1.1,dmg:8,kb:4})){f.did=true;W.au.fx('bark',.6)}}else if(W.auth){f.cool=1.2+R()*1.7;this.go(f,'rec')}}
   else if(f.st=='swing'){if(f.t<.14&&A){my=f.yaw;mv=4}if(f.t>.12&&!f.did){f.did=true;W.au.fx('swing',.5);W.fx.arc({p:V(f.x,f.y+1.15,f.z),yaw:f.yaw,tilt:.2,r:2.1,dir:1,c:[.35,1.1,.55]});this.strike(f,{r:2.2,arc:2.4,dmg:11,kb:5})}if(f.t>.45&&W.auth){f.cool=1.0+R()*1.4;this.go(f,'rec')}}
   else if(f.st=='lower'){if(A&&f.t<.45)f.yaw=dampAng(f.yaw,a,5,dt);if(f.t>.75&&W.auth)this.go(f,'rush')}
   else if(f.st=='rush'){my=f.yaw;mv=13;if(R()<.5)W.fx.puff(V(f.x,f.y,f.z),1,2,.4);if(!f.did&&this.strike(f,{r:1.05,dmg:15,kb:10})){f.did=true;W.quake(f.x,f.z,.4)}if(f.t>.95&&W.auth){f.c2=4+R()*4;this.go(f,'rec')}}
   else if(f.st=='rec'){if(f.t>(f.ln?.7:.8)&&W.auth)this.go(f,'idle')}
   else if(f.st=='stag'){if(f.t>.42&&f.air<=0&&W.auth){f.cool=Math.max(f.cool,.5);this.go(f,'idle')}}
   if(f.root>0){mv=0;if(R()<dt*12)W.fx.p(4,f.x+(R()-.5),f.y+R()*.8,f.z+(R()-.5),0,.6,0,.25,.5,[1.6,.9,.6])}
   f.mv=damp(f.mv||0,mv,14,dt);
   if(W.auth){f.x+=Math.sin(my)*mv*dt+f.kx*dt;f.z+=Math.cos(my)*mv*dt+f.kz*dt;f.kx*=Math.exp(-6*dt);f.kz*=Math.exp(-6*dt);if(!K.air){for(const q of this.l)if(q!=f&&!q.dead&&!q.K.air){const ex=f.x-q.x,ez=f.z-q.z,e=Math.hypot(ex,ez),r=f.r+q.r+.15;if(e<r&&e>.01){f.x+=ex/e*(r-e)*.3;f.z+=ez/e*(r-e)*.3}}const o=this._o||={};o.x=f.x;o.y=f.y;o.z=f.z;W.phys.resolve(o,f.r,f.h);if(heightAt(o.x,o.z)>-.1){f.x=o.x;f.z=o.z}else{f.x-=Math.sin(my)*mv*dt;f.z-=Math.cos(my)*mv*dt;f.dir*=-1}const le=W.leash;if(le){const q=Math.hypot(f.x-le.x,f.z-le.z);if(q>le.r){f.x=le.x+(f.x-le.x)/q*le.r;f.z=le.z+(f.z-le.z)/q*le.r}}
     const g=W.phys.ground(f.x,f.z,f.y+.2);if(f.air>0||f.vy>0){f.vy-=18*dt;f.y+=f.vy*dt;f.air=f.y-g;if(f.air<=0){f.y=g;f.air=0;f.vy=0;W.fx.puff(V(f.x,g,f.z),4,2)}}else f.y=damp(f.y,g,14,dt)}}
   else if(f.net){const n=f.net;f.x=damp(f.x,n.x+Math.sin(my)*mv*.06,12,dt);f.z=damp(f.z,n.z+Math.cos(my)*mv*.06,12,dt);f.y=damp(f.y,n.y,14,dt);f.air=K.air?0:Math.max(0,f.y-W.phys.ground(f.x,f.z,f.y+.2));if(!['dash','leap','rush','swing'].includes(f.st))f.yaw=dampAng(f.yaw,n.yaw,12,dt)}
   m.g.position.set(f.x,f.y+f.hy,f.z);m.g.rotation.y=dampAng(m.g.rotation.y,f.yaw,16,dt);
   if(f.kind=='dog'){m.update(dt,f.mv,f.st=='wind'?'wind':f.st=='leap'||f.air>.2?'leap':'');m.g.rotation.x=f.air>.2?f.air*.6:0}else if(f.kind=='balloon'){m.b.rotation.z=Math.sin(t*1.7+f.ph)*.14;const s=f.st=='fuse'?1+f.t*.45:1;m.b.scale.setScalar(s*1.25)}else this.anim(f,dt);
   if(f.mk>0){const q=t*4;W.fx.p(4,f.x+Math.cos(q)*.4,f.y+f.h+.3,f.z+Math.sin(q)*.4,0,0,0,.35,.18,[1.7,.45,.5])}}
  if(this.l.some(f=>f.gone)){for(const f of this.l)if(f.gone)this.put(f);this.l=this.l.filter(f=>!f.gone)}}
 put(f){f.m.show(false);f.m.dis(0);f.m.g.scale.setScalar(hum(f.kind)?LOOKS[f.kind].scale:f.kind=='dog'?1.12:1);if(f.m.ro)f.m.ro.visible=false;(this.free[f.kind]||=[]).push(f.m)}
 clear(){for(const f of this.l)this.put(f);this.l=[];for(const s of this.spk)this.W.scene.remove(s.g);this.spk=[];this.W.arena=null;this.W.leash=null}
 anim(f,dt){const m=f.m,t=G.uTime.value+f.ph,st=f.st,sp=f.mv;m.k=14;const hollow=!f.human;m.mood=f.human?(st=='wind'||st=='dash'?'angry':'open'):'hollow';
  if(f.air>.25){m.k=20;m.set({hx:-1.1,sx:-.3,Lf:1.2,Rf:1.6,Lo:1.0,Ro:1.1,Lb:.4,Rb:.3,lf:.7,lk:.8,rf:.2,rk:.6,nx:-.3})}
  else if(st=='stag'){m.k=30;m.set({hx:-.3,sx:-.35,cy:f.dir*.5,nx:.4,Lf:.8,Rf:.8,Lo:.8,Ro:.8,Lb:.7,Rb:.7,lf:.4,lk:.6,rf:.05,rk:.45})}
  else if(st=='wind'){if(f.kind=='seller')m.set({Lf:2.7,Lo:.1,Rf:2.4,Ro:.2,Lb:.2,Rb:.3,sx:-.15,nx:-.3});else m.set({hr:-.4,cy:-.9,sy:-.4,Rf:1.2,Ro:.9,Rb:1.1,Lf:.7,Lb:.9,lf:.6,lk:.8,rf:-.4,rk:.6,hy:-.16,sx:.2})}
  else if(st=='swing'){m.k=34;m.set({hr:.35,cy:1.0,sy:.4,Rf:1.5,Ro:-.3,Rb:.05,Lf:-.4,Lo:.6,lf:.9,lk:.6,rf:-.6,rk:.3,hy:-.14,sx:.3})}
  else if(st=='dash'){m.k=30;m.set({hx:.6,sx:.3,nx:-.5,Rf:1.7,Lf:1.5,Rb:.1,Lb:.3,lf:1.1,lk:.9,rf:-.8,rk:.4,hy:-.2})}
  else if(st=='lower'){m.set({hx:.55,sx:.3,nx:-.6,Lf:-.9,Rf:-.9,Lb:.9,Rb:.9,lf:1.0,lk:1.3,rf:-.4,rk:.8,hy:-.26,hy_:0})}
  else if(st=='rec'){m.set({hx:.2,sx:.5,cx:.3,nx:.3,Lf:.4,Rf:.4,Lb:.4,Rb:.4,lf:.4,lk:.6,rf:-.1,rk:.4,hy:-.10})}
  else if(f.calm==2){m.set({hx:.35,sx:.55,cx:.35,nx:.5,hy:-.42,lf:1.35,lk:2.1,rf:.15,rk:1.65,Lf:.6,Rf:.6,Lb:.9,Rb:.9})}
  else if(sp>.5){const run=sp>3.4;f.wph=(f.wph||0)+dt*(run?3.6+sp*1.05:2.6+sp*1.5);const s=Math.sin(f.wph),c=Math.cos(f.wph),A=run?.95:.42,K=run?1.6:.8;m.k=26;
   const L={hy:-.04+Math.abs(c)*.05,lf:s*A+.1,rf:-s*A+.1,lk:.2+Math.max(0,c)*K,rk:.2+Math.max(0,-c)*K,hr:s*-.12,cy:s*.18};
   m.set(hollow&&f.kind!='snatch'?{...L,hx:run?.32:.12,sx:.25,cx:.1,nx:-.25,nz:.22*f.dir,Lf:run?1.0-s*.3:.25,Rf:run?-.6+s*.3:.1,Lb:.35,Rb:.35,Lo:.15,Ro:.2}:{...L,hx:run?.30:.1,sx:.15,nx:-.35,Lf:-s*.9,Rf:s*.9,Lb:1.4,Rb:1.4,Lo:.2,Ro:.2})}
  else if(hollow&&f.kind!='snatch')m.idle(t,{sx:.28,cx:.2,nx:-.1,nz:.28*f.dir+Math.sin(t*3.1)*.03,Lf:.25,Rf:.1,Lb:.3,Rb:.2,Ro:.12,Lo:.12,hy:-.05});
  else m.idle(t,{hy:-.12,lf:.4,lk:.5,rf:-.25,rk:.4,Lf:.7,Rf:.7,Lb:1.2,Rb:1.2,sx:.2,nx:-.15});
  m.update(dt,sp)}
 // ---- the Gardener
 gardener(f,h,dt,live){const W=this.W,m=f.m,A=W.auth&&live,t=G.uTime.value,[cx,cz]=GLASS;f.cool-=dt;const dx=h?h.p.x-f.x:0,dz=h?h.p.z-f.z:1,d=Math.hypot(dx,dz)||1e-3,a=Math.atan2(dx,dz);let mv=0,my=f.yaw,P=null,k=10;m.mood=f.st=='over'?(f.pose?.nx<0?'sad':'blink'):'hollow';const fast=f.g3>1?.82:1;f.phase=f.g3;const open=f.st=='kneel'||f.st=='crash';f.open=damp(f.open,open?1:0,6,dt);m.core.scale.setScalar(.25+f.open*(1.25+.25*Math.sin(t*6)));m.core.visible=f.st!='over';m.sh.visible=f.st!='roll'&&!f.noSh;
  if(f.st=='idle'){if(A){f.yaw=dampAng(f.yaw,a,2.6,dt);my=f.yaw;mv=d>3.2?K_(f):0;if(f.cool<0){const o=[];if(d<5.2)o.push('snip','snip','slam');else o.push('slam','roots','roll');if(f.g3>0)o.push('roots');if(d>8)o.push('roll','roll');if(f.g3>0&&this.count()<3)o.push('seed');let s=o[R()*o.length|0];if(s==f.prev)s=o[R()*o.length|0];f.prev=s;const l=Math.min(d,11);this.go(f,s,{ax:+(f.x+Math.sin(a)*l).toFixed(1),az:+(f.z+Math.cos(a)*l).toFixed(1)});if(s=='roll'||s=='roots')f.yaw=a}}}
  else if(f.st=='snip'){k=f.t<.7?9:26;const n=f.t<.8?0:f.t<1.35?1:2;P=f.t<.72?{hr:-.4,cy:-.8,sy:-.3,Rf:1.5,Ro:1.0,Rb:.5,Rhy:-.9,Lf:1.0,Lb:.6,lf:.5,lk:.6,rf:-.3,rk:.5,hy:-.12}:n<2?{hr:.3,cy:.8,sy:.3,Rf:1.5,Ro:-.3,Rb:.05,Rhy:-1.3,Lf:.9,Lb:.4,lf:.8,lk:.6,rf:-.5,rk:.4,hy:-.14,sx:.25}:{hr:-.3,cy:-.6,sy:-.3,Rf:1.4,Ro:.9,Rb:.1,Rhy:-1.3,Lf:.8,lf:.2,rf:.5,rk:.5,hy:-.14,sx:.25};if(f.n==0&&f.t>.80||f.n==1&&f.t>1.40){f.n++;f.hitl=null;W.au.fx('snip');W.au.fx('big',.6);W.fx.arc({p:V(f.x,f.y+1.3,f.z),yaw:f.yaw,tilt:f.n==1?.12:-.12,r:5.6,sp:3.0,dir:f.n==1?1:-1,l:.32,c:[.5,1.5,.75]});this.strike(f,{r:5.4,arc:2.5,dmg:18,kb:9});W.quake(f.x,f.z,.3)}if(f.n==1&&f.t>.95&&f.t<1.2&&A)f.yaw=dampAng(f.yaw,a,5,dt);if(f.t>2.0&&W.auth){f.cool=(1.0+R()*.8)*fast;this.go(f,'idle')}}
  else if(f.st=='slam'){k=f.t<.9?8:30;P=f.t<.92?{hx:-.15,sx:-.3,cx:-.25,Rf:2.8,Lf:2.8,Ro:.05,Lo:.05,Rb:.4,Lb:.4,Rhy:-.6,lf:.6,lk:.9,rf:-.1,rk:.7}:{hx:.3,sx:.7,cx:.4,Rf:1.0,Lf:1.0,Rb:.1,Lb:.1,Rhy:-1.3,lf:1.0,lk:1.2,rf:-.5,rk:.8,hy:-.24,nx:-.5};if(f.t<.5&&A){const l=clamp(d,0,11);}if(!f.did&&f.t>1.0){f.did=true;W.au.fx('slam');W.fx.ring(V(f.ax,f.y,f.az),6.5,.6,[.5,1.4,.7]);W.fx.puff(V(f.ax,f.y,f.az),14,6,.7);this.spikes(f.ax,f.az,2.6,9);this.strike(f,{x:f.ax,z:f.az,r:3.9,dmg:22,kb:11});W.quake(f.ax,f.az,.8);W.pulse(f.ax,f.az,1,12)}if(f.t>1.9&&W.auth){f.cool=(.9+R()*.8)*fast;this.go(f,'idle')}}
  else if(f.st=='roots'){k=8;P=f.t<.65?{hx:.1,sx:.3,Rf:2.4,Ro:.6,Rb:.6,Lf:1.0,Lb:1.0,lf:.5,lk:.6,rf:-.3,rk:.5}:{hx:.35,sx:.6,cx:.3,Rf:.8,Ro:.1,Rb:.1,Rhy:-1.3,Lf:.5,Lb:.6,lf:.9,lk:1.4,rf:-.3,rk:1.1,hy:-.32,nx:-.6};for(const p of f.pts||[])if(!p.done&&f.t>p.t){p.done=1;f.hitl=null;this.spikes(p.x,p.z,1.1,5);W.au.fx('root',.6);this.strike(f,{x:p.x,z:p.z,r:1.75,dmg:14,kb:6})}if(f.t>2.5&&W.auth){f.cool=(1.0+R()*.7)*fast;this.go(f,'idle')}}
  else if(f.st=='seed'){P={Rf:2.6,Lf:2.6,Ro:.9,Lo:.9,Rb:.2,Lb:.2,sx:-.25,cx:-.2,nx:-.4};if(!f.did&&f.t>.9){f.did=true;W.fx.ring(V(f.x,f.y,f.z),9,.8,[.4,1.4,.6]);if(W.auth){const n=f.g3>1?3:2;for(let i=0;i<n;i++){const b=i/n*6.28+t;this.spawn(['jogger','dog','snatch'][(i+f.g3)%3],cx+Math.cos(b)*14,cz+Math.sin(b)*14,{hm:.7})}}}if(f.t>1.7&&W.auth){f.cool=2;this.go(f,'idle')}}
  else if(f.st=='roll'){k=10;const s=Math.sin((f.wph=(f.wph||0)+dt*(f.t>1.15?13:0)));P={hx:.3,sx:.25,Rf:1.25,Lf:1.25,Rb:.35,Lb:.35,Ro:-.05,Lo:-.05,lf:s*.8,rf:-s*.8,lk:.5+Math.max(0,Math.cos(f.wph)),rk:.5+Math.max(0,-Math.cos(f.wph)),nx:-.4,hy:-.10};if(f.t<.9){if(A)f.yaw=dampAng(f.yaw,a,3.4,dt)}else if(f.t>1.15){my=f.yaw;mv=15.5;if(!f.rs||t-f.rs>.8){f.rs=t;W.au.fx('roll')}if(R()<.7)W.fx.puff(V(f.x+Math.sin(f.yaw)*2,f.y,f.z+Math.cos(f.yaw)*2),1,3,.6);this.strike(f,{x:f.x+Math.sin(f.yaw)*2.6,z:f.z+Math.cos(f.yaw)*2.6,r:1.9,dmg:24,kb:15,hy:1.2});W.quake(f.x,f.z,.12);const q=Math.hypot(f.x+Math.sin(f.yaw)*2.6-cx,f.z+Math.cos(f.yaw)*2.6-cz);if(W.auth&&q>20.4&&f.t>1.4)this.go(f,'crash')}}
  else if(f.st=='crash'){P={hx:.35,sx:.5,cx:.3,nx:.5,nz:Math.sin(t*5)*.12,Lf:.3,Rf:.3,Lb:.4,Rb:.4,lf:.8,lk:1.5,rf:.1,rk:1.2,hy:-.30};if(f.t<.35){m.ro.rotation.x=0}if(f.t>.6)m.ro.visible=false;if(R()<dt*8)W.fx.p(4,f.x+(R()-.5)*1.5,f.y+4,f.z+(R()-.5)*1.5,0,.3,0,.5,.6,[1.4,1.2,.5]);if(f.t>4.6&&W.auth){f.cool=.8;this.go(f,'idle')}}
  else if(f.st=='reel'){k=24;P={hx:-.3,sx:-.3,nx:.3,Lf:1.0,Rf:1.0,Lo:.9,Ro:.9,lf:.5,lk:.7,rf:-.1,rk:.5};if(f.t>1.1&&W.auth){f.cool=.5;this.go(f,'idle')}}
  else if(f.st=='kneel'||f.st=='over'){k=6;P={hx:.2,sx:.45,cx:.25,nx:f.st=='over'?.7:.1,hy:-.46,lf:1.35,lk:2.15,rf:.1,rk:1.7,Lf:.5,Rf:.7,Lb:.5,Rb:.4,Lo:.5,Ro:.5,...(f.st=='over'?f.pose:{})};if(f.st=='kneel'&&R()<dt*20)W.fx.p(4,f.x+Math.sin(f.yaw)*.7+(R()-.5),f.y+2+(R()-.5),f.z+Math.cos(f.yaw)*.7+(R()-.5),0,1,0,.4,.6,[.5,1.6,.8])}
  else if(f.st=='intro')P=f.pose||{sx:.35,cx:.2,nx:.2,Rf:1.0,Lf:1.0,Rb:.6,Lb:.6,hy:-.05,lf:.1,rf:-.1};
  f.mv=damp(f.mv||0,mv,8,dt);if(W.auth){f.x+=Math.sin(my)*mv*dt;f.z+=Math.cos(my)*mv*dt;const q=Math.hypot(f.x-cx,f.z-cz);if(q>18.6){f.x=cx+(f.x-cx)/q*18.6;f.z=cz+(f.z-cz)/q*18.6}}else if(f.net&&f.st!='intro'){f.x=damp(f.x,f.net.x,11,dt);f.z=damp(f.z,f.net.z,11,dt);f.yaw=dampAng(f.yaw,f.net.yaw,10,dt)}
  f.y=W.phys.ground(f.x,f.z,f.y+.3);const g=m.g;g.position.set(f.x,f.y,f.z);g.rotation.y=f.yaw;if(m.ro.visible){m.ro.position.set(f.x+Math.sin(f.yaw)*2.9,f.y,f.z+Math.cos(f.yaw)*2.9);m.ro.rotation.y=f.yaw;m.ro.children[0].children?.[0];m.ro.m.rotation.x=0;if(f.st=='roll'&&f.t>1.15)m.ro.m.position.y=Math.abs(Math.sin(f.t*17))*.05}
  m.k=k;if(P)m.set(P);else if(f.mv>.4){f.wph=(f.wph||0)+dt*4.2;const s=Math.sin(f.wph),c=Math.cos(f.wph);const q=Math.floor(f.wph/Math.PI);if(q!=f.lq){f.lq=q;W.au.fx('land',1);W.quake(f.x,f.z,.14)}m.set({hy:-.05+Math.abs(c)*.04,hz:s*.05,lf:s*.5,rf:-s*.5,lk:.2+Math.max(0,c)*.9,rk:.2+Math.max(0,-c)*.9,sx:.28,cx:.12,nx:-.2,Lf:-s*.35+.3,Rf:.6,Rb:.5,Ro:.3,Lo:.3,Lb:.4,cy:s*.15})}else m.idle(t,{sx:.3,cx:.15,nx:-.15,Rf:.6,Rb:.5,Ro:.3,Lf:.3,Lb:.4,Lo:.3,hy:-.05});m.update(dt,f.mv)}
 // roots that burst out of the ground for a moment
 spikes(x,z,r,n){const W=this.W;if(!this.sg){const g=new T.ConeGeometry(.20,2.3,6,5);const P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+1.15;P.setX(i,P.getX(i)+Math.sin(y*1.3)*.22)}g.translate(0,1.1,0);g.computeVertexNormals();this.sg=g;this.sm=W.gl.toon({color:0x2a1f38,rim:.8,edge:1,noInk:true,ink:.5,inkS:1.2})}const g=new T.Group;for(let i=0;i<n;i++){const a=i/n*6.28+R(),q=Math.sqrt(R())*r,m=new T.Mesh(this.sg,this.sm);m.position.set(Math.cos(a)*q,0,Math.sin(a)*q);m.rotation.set((R()-.5)*.9,R()*6,(R()-.5)*.9);m.scale.setScalar(.6+R()*.7);m.castShadow=true;g.add(m)}g.position.set(x,W.phys.ground(x,z,heightAt(x,z)+1),z);W.scene.add(g);this.spk.push({g,l:1.0});W.fx.burst(x,g.position.y+.3,z,8,1,[.16,.10,.22],6,.24,.7,{g:-14,d:1})}
 lanes(dt){this.spk=this.spk.filter(s=>{s.l-=dt;const k=1-s.l;s.g.scale.y=k<.12?k/.12:s.l<.35?Math.max(.01,s.l/.35):1;if(s.l<=0){this.W.scene.remove(s.g);return false}return true})}
 pack(){return this.l.filter(f=>!f.dead).map(f=>[f.id,+f.x.toFixed(2),+f.y.toFixed(2),+f.z.toFixed(2),+f.yaw.toFixed(2),Math.ceil(f.hp),+f.mk.toFixed(0),+f.root.toFixed(1)])}
 unpack(l){for(const[id,x,y,z,yaw,hp,mk,root]of l){const f=this.get(id);if(!f||f.dead)continue;f.net={x,y,z,yaw};f.hp=hp;f.mk=mk;f.root=root}}
}
const K_=f=>2.4+f.g3*.7;
