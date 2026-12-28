// Whoever is given: no legs, no weight, no hands to do anything with. They can walk beside you and watch.
import*as T from'three';import{G,fx,toon}from'./gl.js';import{damp}from'./util.js';
const S=Math.sin,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const HUE=[[.42,.86,1.75],[1.75,.70,1.10]];// Ash, Ana
// what is left of a skirt or a coat, moving as if it were under water
function veil(c){const g=new T.CylinderGeometry(.150,.300,1,40,18,true);g.translate(0,-.5,0);return new T.Mesh(g,fx({uniforms:{uC:{value:V(...c)},uV:{value:V()}},vHead:'uniform vec3 uV;varying float vF;varying float vA;',fHead:'uniform vec3 uC;varying float vF;varying float vA;',
 vs:`float k=-position.y;float a=atan(position.x,position.z);float w=k*k;vec3 p=position;float h=.72+.10*sin(a*3.+uTime*1.7)+.07*sin(a*5.-uTime*2.3);p.y*=h;float f=1.+w*(.16*sin(a*4.+uTime*2.1-k*5.)+.10*sin(a*7.-uTime*1.4+k*4.));p.xz*=f;p.x+=w*(.07*sin(uTime*1.3)-uV.x);p.z+=w*(.06*cos(uTime*1.1)-uV.z);vF=k;vec4 q=modelMatrix*vec4(p,1.);vec3 n=normalize(mat3(modelMatrix)*normal);vA=1.-abs(dot(n,normalize(cameraPosition-q.xyz)));vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;`,
 fs:`float a=(1.-smoothstep(.55,1.,vF))*(.30+.62*vA);a*=.8+.2*nz(vec2(vUv.x*2.,vF*.5-uTime*.12)).r;c=vec4(uC*(.62+.75*vA)+vec3(.12),clamp(a,0.,.92));`}))}
export const Ghosts={
 // turn a hero into what they leave behind; null puts them back
 ghost(h,on=true){const u=h.h;if(!!h.gh==!!on)return;h.gh=on?{t:0,k:0}:null;const c=HUE[h.ana?1:0],set=(m,w)=>{m?.uniforms?.uGh?.value.set(...c,w)};
  if(on&&!u.gm){u.gm=toon({vc:1,rim:1,noInk:true});set(u.gm,2);u.vl=veil(c);u.vl.renderOrder=12;u.vl.frustumCulled=false;u.b.hips.add(u.vl);u.vl.position.set(0,-.02,0)}
  set(u.mat,on?1:0);set(u.hm,on?2:0);set(u.face,on?3:0);for(const o of u.outs)o.visible=!on;if(u.vl)u.vl.visible=!!on;
  for(const q of u.hg.children){if(q.material==u.mat||q._em){if(on){q._em=q.material;q.material=u.gm}else if(q._em){q.material=q._em;q._em=null}}}
  for(const p of u.plt||[]){const low=/hips|shin|thigh|foot/.test(p.parent?.name||'');p.visible=!on||!low;if(on){p._m=p.material;p.material=u.gm}else if(p._m)p.material=p._m}
  if(on){h.armed0=h.armed;h.armed=false;h.guard=false;h.st='move';h.lock=null;h.hp=h.max}else if(h.armed0!=null)h.armed=h.armed0},
 // floating: called last, over whatever pose they were in
 float(h,dt){const g=h.gh,u=h.h;if(!g)return;g.t+=dt;g.k=damp(g.k,1,1.6,dt);const t=G.uTime.value,sp=Math.hypot(h.v.x,h.v.z),l=Math.min(1,sp/6);Object.assign(u.tg,{hy:(g.p?.hy??.16)*g.k+.045*S(t*1.7)*(g.p?.hy?.4:1),hx:.05+.30*l,sx:.02+.08*l,nx:-.04-.22*l,cy:.05*S(t*.9),lf:0,rf:0,lk:0,rk:0,Lf:h.gh.p?.Lf??-.12-.45*l,Rf:h.gh.p?.Rf??-.12-.45*l,Lo:h.gh.p?.Lo??.42+.06*S(t*1.3),Ro:h.gh.p?.Ro??.42+.06*S(t*1.3+1),Lb:h.gh.p?.Lb??.38,Rb:h.gh.p?.Rb??.38});if(h.gh.p){for(const k of['nx','ny','sx','cx','hx'])if(h.gh.p[k]!=null)u.tg[k]=h.gh.p[k]}u.k=6;h.armed=false;
  const y=h.yaw,c=Math.cos(y),s=S(y),q=u.vl.material.uniforms.uV.value;q.set(damp(q.x,(h.v.x*c-h.v.z*s)*.075,4,dt),0,damp(q.z,(h.v.x*s+h.v.z*c)*.075,4,dt));
  const C=HUE[h.ana?1:0];if(Math.random()<dt*14)this.fx.p(4,h.p.x+(Math.random()-.5)*.6,h.p.y+.2+Math.random()*1.5,h.p.z+(Math.random()-.5)*.6,0,.5,0,.16,1.1,C)}};
