// People on watch: rounds, sight, hearing, raising the alarm. Mixed into Foes. The host decides, both machines draw it.
import*as T from'three';import{fx}from'./gl.js';import{clamp,damp,dampAng,angDiff}from'./util.js';
const R=Math.random,SEE=14,WIDE=.92;
export const Quiet={
 // how well this person sees a hero, 0 when not at all
 sees(f,h){const W=this.W;if(!h.alive||h.ctl=='bot'||h.st=='fin')return 0;const dx=h.p.x-f.x,dz=h.p.z-f.z,d=Math.hypot(dx,dz),dy=h.p.y-f.y;const far=SEE*(h.cr?.74:1)*(W.S.badge==h.role?.72:1)*(W.dark?.62:1);if(d>far)return 0;if(f.K.drone){if(d>5.2||dy>1||dy<-6)return 0}else{if(dy>3.4||dy<-2.6)return 0;if(d>2&&Math.abs(angDiff(f.yaw,Math.atan2(dx,dz)))>WIDE)return 0;if(d<=2&&h.cr&&Math.abs(angDiff(f.yaw,Math.atan2(dx,dz)))>1.4)return 0}
  if(!W.phys.clear({x:f.x,y:f.y+(f.K.drone?0:1.6),z:f.z},{x:h.p.x,y:h.p.y+(h.cr?.8:1.4),z:h.p.z},1))return 0;return(1.75-d/far*1.2)*(h.cr?.6:1)*(h.speed()>1?1:.75)},
 watch(f,dt,A){const W=this.W;if(!A)return[f.yaw,0];let s=0,who=null;for(const h of W.heroes){const v=this.sees(f,h);if(v>s){s=v;who=h}}
  f.det=clamp(f.det+(s?s*dt*1.05:-dt*.3));if(f.det>=1&&who){this.spot(f);return[f.yaw,0]}
  // footsteps
  if(f.st!='sus'&&f.st!='look')for(const h of W.heroes)if(h.ctl!='bot'&&h.alive&&h.ground&&!h.cr&&h.speed()>5&&Math.hypot(h.p.x-f.x,h.p.z-f.z)<7.5&&Math.abs(h.p.y-f.y)<3)this.hear(f,h.p.x,h.p.z);
  if(f.det>.45&&f.st=='pat'&&who)this.hear(f,who.p.x,who.p.z);
  const go=(x,z,v)=>{const a=Math.atan2(x-f.x,z-f.z);f.yaw=dampAng(f.yaw,a,5,dt);return[f.yaw,Math.abs(angDiff(f.yaw,a))<.8?v:.2]};
  if(f.st=='sus'){f.yaw=dampAng(f.yaw,Math.atan2(f.nx-f.x,f.nz-f.z),4,dt);if(f.t>1.5)this.go(f,'look');return[f.yaw,0]}
  if(f.st=='look'){const d=Math.hypot(f.nx-f.x,f.nz-f.z);if(d>1.3&&f.t<7){return go(f.nx,f.nz,2.4)}f.lk=(f.lk||0)+dt;f.yaw+=Math.sin(f.lk*1.8)*dt*1.5;if(f.lk>3.2){f.lk=0;this.go(f,'pat')}return[f.yaw,0]}
  const P=f.path;if(!P||P.length<2){const q=P?.[0];if(Math.hypot(f.hx-f.x,f.hz-f.z)>1)return go(f.hx,f.hz,1.7);f.yaw=dampAng(f.yaw,f.hyaw+Math.sin(f.t*.45+f.ph)*(q?.[2]??.7),2.5,dt);return[f.yaw,0]}
  const n=P[f.pi%P.length];if(Math.hypot(n[0]-f.x,n[1]-f.z)<.7){f.pw+=dt;if(n[2]!=null)f.yaw=dampAng(f.yaw,n[2],4,dt);if(f.pw>(n[3]??1.6)){f.pw=0;f.pi++}return[f.yaw,0]}return go(n[0],n[1],1.55)},
 hear(f,x,z){if(!f.quiet||f.st=='sus'||f.held>0)return;f.nx=x;f.nz=z;f.lk=0;this.go(f,'sus')},
 // a thrown coin, a knocked cup: everyone near turns to look
 noise(x,y,z,r=13){if(this.W.auth)for(const f of this.l)if(f.quiet&&!f.dead&&!f.K.drone&&Math.hypot(f.x-x,f.z-z)<r&&Math.abs(f.y-y)<4)this.hear(f,x,z)},
 spot(f){if(!f.quiet)return;f.quiet=0;f.det=1;f.lost=0;this.W.spotted=(this.W.spotted||0)+1;this.go(f,'alert');this.W.story.onSpot?.(f)},
 call(f){if(f.calledIt)return;f.calledIt=1;for(const q of this.l)if(q.quiet&&!q.dead&&Math.hypot(q.x-f.x,q.z-f.z)<15&&Math.abs(q.y-f.y)<5){q.quiet=0;q.det=1;this.go(q,'alert');q.calledIt=1}},
 // drones: a cone of light on rounds, a slow warned shot in a fight
 fly(f,h,d,a,dt,A){const W=this.W;if(f.st=='rise'){f.st='idle';f.t=0}f.by=damp(f.by,(h?h.p.y:f.y)+3.1,1.5,dt);if(W.auth)f.y=f.by;let my=f.yaw,mv=0;if(f.st=='idle'&&A){f.yaw=dampAng(f.yaw,a,5,dt);my=a+(d>7?0:d<4?Math.PI:f.dir*1.5);mv=d>7||d<4?4:1.8;if(f.cool<0&&d<12)this.go(f,'zap',{ax:+h.p.x.toFixed(1),az:+h.p.z.toFixed(1)})}
  else if(f.st=='zap'){const g=W.phys.ground(f.ax,f.az,f.y);for(let i=0;i<2;i++){const k=R();W.fx.p(4,f.x+(f.ax-f.x)*k,f.y+(g-f.y)*k,f.z+(f.az-f.z)*k,0,0,0,.10+f.t*.12,.1,[1.6,.4,.3])}if(f.t>.75&&!f.did){f.did=true;W.au.fx('zap',.7);W.fx.burst(f.ax,g+.2,f.az,14,0,[1.6,.6,.4],8,.05,.35,{d:3});for(let i=0;i<16;i++)W.fx.p(4,f.x+(f.ax-f.x)*i/16,f.y+(g-f.y)*i/16,f.z+(f.az-f.z)*i/16,0,0,0,.4,.16,[1.7,.7,.5]);this.strike(f,{x:f.ax,z:f.az,r:1.9,dmg:11,kb:5,hy:9})}if(f.t>1.2&&W.auth){f.cool=1.8+R()*1.6;this.go(f,'idle')}}
  else if(f.st=='stag'||f.st=='rec'){if(f.t>.5&&W.auth){f.cool=1;this.go(f,'idle')}}return[my,mv]},
 quietPose(f,m,t,sp){const s=f.st;if(s=='held'){m.k=16;m.mood='blink';m.set({hx:-.25,sx:-.3,cx:-.15,nx:-.4,Lf:1.9,Rf:1.8,Lo:.1,Ro:.1,Lb:1.9,Rb:1.9,lf:.5,lk:.9,rf:.1,rk:.7,hy:-.16});return 1}
  if(s=='daze'){m.k=10;m.set({hx:.12,hz:Math.sin(t*4)*.10,sx:.35+Math.sin(t*3)*.12,sz:Math.sin(t*4+1)*.2,cx:.2,nx:.5,nz:Math.sin(t*5)*.25,Lf:.15,Rf:.2,Lb:.3,Rb:.3,lf:.35,lk:.6,rf:-.1,rk:.5,hy:-.12});if(R()<.3)this.W.fx.p(4,f.x+Math.cos(t*6)*.4,f.y+f.h+.15,f.z+Math.sin(t*6)*.4,0,.1,0,.22,.3,[1.6,1.4,.6]);return 1}
  if(s=='alert'){m.k=20;m.mood='angry';m.set({hr:-.3,cy:-.3,Lf:1.9,Lb:.2,Lo:.1,Rf:.9,Rb:1.4,Ro:.4,lf:.5,lk:.5,rf:-.3,rk:.4,hy:-.08,nx:-.1});return 1}
  if(f.quiet&&sp<.5){m.k=6;m.idle(t,s=='sus'?{ny:Math.sin(t*2)*.3,nx:-.05,Rf:.9,Rb:1.5,Ro:.3,look:0}:{Lf:-.35,Rf:-.35,Lb:.7,Rb:.7,Lo:.05,Ro:.05,ny:Math.sin(t*.7)*.5});return 1}
  if(f.quiet){f.wph=(f.wph||0)+(this.dt_||.016)*(2.2+sp*1.6);const c=Math.sin(f.wph),e=Math.cos(f.wph);m.k=18;m.set({hy:-.02+Math.abs(e)*.03,lf:c*.42+.05,rf:-c*.42+.05,lk:.1+Math.max(0,e)*.8,rk:.1+Math.max(0,-e)*.8,Lf:-c*.35,Rf:c*.35,Lb:.35,Rb:.35,cy:c*.12,ny:Math.sin(t*.8)*.35});return 1}return 0},
 // what they can see, drawn on the floor
 cones(){const W=this.W,L=this.cn||=[];let n=0;const me=W.me;if(W.state=='play'||W.state=='pause')for(const f of this.l){if(!f.quiet||f.dead||f.st=='held'||Math.hypot(f.x-me.p.x,f.z-me.p.z)>30||Math.abs(f.y-me.p.y)>9)continue;let c=L[n];if(!c){const g=new T.CircleGeometry(1,28,Math.PI/2-WIDE,WIDE*2);g.rotateX(-Math.PI/2);g.scale(1,1,-1);const U={uD:{value:0},uDr:{value:0}};c={U,m:new T.Mesh(g,fx({uniforms:U,fHead:'uniform float uD,uDr;',vs:`vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vUv=position.xz;gl_Position=projectionMatrix*viewMatrix*w;`,fs:`float r=length(vUv);vec3 k=mix(vec3(.75,.85,1.),mix(vec3(1.6,1.1,.3),vec3(1.7,.3,.2),smoothstep(.55,.95,uD)),smoothstep(.02,.3,uD));float fr=step(r,uD);float e=smoothstep(.965,.985,r);c=vec4(k,(.22+.16*fr+e*.6+.05*step(.5,fract(r*9.-uTime)))*smoothstep(0.,.12,r)*(1.-r*.35));`}))};c.d=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-Math.PI/2),c.m.material);for(const q of[c.m,c.d]){q.frustumCulled=false;q.renderOrder=6;W.scene.add(q)}L[n]=c}n++;const dr=!!f.K.drone,q=dr?c.d:c.m,y=dr?W.phys.ground(f.x,f.z,f.y-1):f.y;c.m.visible=!dr;c.d.visible=dr;q.position.set(f.x,y+.09,f.z);q.rotation.y=dr?0:f.m.g.rotation.y;const r=dr?5.2:SEE*(me.cr?.74:1)*(W.dark?.62:1)*(W.S.badge==me.role?.72:1);q.scale.set(r,1,r);c.U.uD.value=f.det}for(let i=n;i<L.length;i++)L[i].m.visible=L[i].d.visible=false},
 coneOff(){for(const c of this.cn||[])c.m.visible=c.d.visible=false}
};
