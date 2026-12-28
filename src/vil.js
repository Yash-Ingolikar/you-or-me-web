// The two bad endings are played as him. Ash's player swings, Ana's player walks and calls things out of the ground.
// The host's machine runs him and both heroes; the other machine only sends what its player wants.
import*as T from'three';import{clamp,damp}from'./util.js';import{heightAt}from'./map.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),S=Math.sin,C=Math.cos;
// key, state, name, seconds before it can be used again, whose it is
export const VIL=[['mouse','kmac','Mace',.2,'ash'],['mouse2','kslm','Slam',3.5,'ash'],['q','kbol','Lightning',9,'ash'],['r','karm','Pillars',7,'ana'],['f','kmsl','Curse',8,'ana'],['shift','kchg','Charge',6,'ana']];
export const Vil={
 vilOn(f){this.vil=f;f.vil=1;f.g3=1;this.vI={m:0,wy:f.yaw};this.vcd=VIL.map(()=>0);this.vyaw=f.yaw;this.vpit=.30;this.vcam=null;for(const h of this.heroes){h.ctl=this.auth?'bot':'net';h.net=null;h.hp=h.max;h.armed=true;h.vf=0}this.ui.vil(true)},
 vilOff(){if(!this.vil)return;this.vil.vil=0;this.vil=null;this.ui.vil(false);this.setMe(this.me.role)},
 // may this player press it?
 vilMine(o){return!this.net.on||o==this.me.role},
 vilKey(k){const f=this.vil;if(k=='j')k='mouse';if(k=='k')k='mouse2';const i=VIL.findIndex(v=>v[0]==k);if(i<0||this.state!='play')return;if(!this.vilMine(VIL[i][4]))return;if(this.vcd[i]>0){this.ui.nopeV(i);return}if(f.st!='idle')return;this.vcd[i]=VIL[i][3];const y=+this.vyaw.toFixed(2);if(this.auth)this.vilDo(i,y);else this.net.send({k:'va',i,y})},
 vilDo(i,y){const f=this.vil,F=this.foes;if(!f||!this.auth||f.st!='idle'||!VIL[i])return;let a=y,l=9;const h=F.vAim(f);if(h){const e=Math.atan2(h.p.x-f.x,h.p.z-f.z),d=Math.hypot(h.p.x-f.x,h.p.z-f.z);if(Math.abs(Math.atan2(S(e-y),C(e-y)))<1.0){a=e;l=Math.min(12,d)}}f.yaw=a;F.go(f,VIL[i][1],{ax:+(f.x+S(a)*l).toFixed(1),az:+(f.z+C(a)*l).toFixed(1)})},
 vilGuest(i,y){if(VIL[i]?.[4]==this.mate.role)this.vilDo(i,y)},
 vilStep(dt,I){const f=this.vil;if(!f)return;const K=this.K,on=this.state=='play';for(let i=0;i<this.vcd.length;i++)this.vcd[i]=Math.max(0,this.vcd[i]-dt);this.vyaw-=I.dx;this.vpit=clamp(this.vpit+I.dy,-.05,1.0);
  if(this.vilMine('ana')){const w=this.vI;let x=(K.KeyD||K.d?1:0)-(K.KeyA||K.a?1:0),y=(K.KeyW||K.w?1:0)-(K.KeyS||K.s?1:0);x+=this.touch.s.x;y+=this.touch.s.y;const l=Math.hypot(x,y);w.m=on?Math.min(1,l):0;if(l)w.wy=this.vyaw+Math.atan2(-x,y);if(this.forceV)Object.assign(w,this.forceV());if(!this.auth&&(this.vt=(this.vt||0)+dt)>.08){this.vt=0;this.net.send({k:'vi',m:+w.m.toFixed(2),y:+(w.wy||0).toFixed(2)})}}
  if(on&&!this.camFn){const c=this.cam,q=this.vcam||=V(f.x,f.y+4,f.z);q.x=damp(q.x,f.x,9,dt);q.y=damp(q.y,f.y+4.3,9,dt);q.z=damp(q.z,f.z,9,dt);const r=12*(this.zoom||1),cp=C(this.vpit);c.position.set(q.x-S(this.vyaw)*cp*r-C(this.vyaw)*1.6,q.y+S(this.vpit)*r,q.z-C(this.vyaw)*cp*r+S(this.vyaw)*1.6);const g=heightAt(c.position.x,c.position.z)+.4;if(c.position.y<g)c.position.y=g;c.lookAt(q.x-C(this.vyaw)*1.6,q.y-.4,q.z+S(this.vyaw)*1.6);const s=this.me.shake;this.me.shake=damp(s,0,6,dt);if(s>.02){c.position.x+=(Math.random()-.5)*s*.3;c.position.y+=(Math.random()-.5)*s*.3}this.fovTo(56)}
  // they help each other up a few times, and then they cannot
  if(this.auth&&on)for(const h of this.heroes)if(h.alive&&h.vd_){h.vd_=0;h.vf++}else if(!h.alive)h.vd_=1},
 // they go down for good after this many times
 vilTired(h){return(h.vf||0)>=2}
};
