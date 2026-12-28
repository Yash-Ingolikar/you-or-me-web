// Kolam: line drawings on the ground. One stroke is mirrored four ways, so a short trace makes a full pattern.
import*as T from'three';import{fx}from'./gl.js';
// dots are on a 0..4 grid measured from the centre; each step is one key
export const DESIGNS=[
 {s:[1,0],d:'urruldlurd'.split('')},
 {s:[0,1],d:'rurdruulldl'.split('')},
 {s:[1,1],d:'ruldrrulurdd'.split('')}];
const D={u:[0,1],d:[0,-1],l:[-1,0],r:[1,0]};
export const points=g=>{let[x,y]=g.s;const o=[[x,y]];for(const k of g.d){x=Math.max(0,x+D[k][0]);y=Math.max(0,y+D[k][1]);o.push([x,y])}return o};
// draw the first n strokes (n may be fractional) on a 2D canvas
export function drawKolam(x,S,g,n,o={}){const P=points(g),u=S*.108,c=S/2;x.save();x.translate(c,c);x.lineCap=x.lineJoin='round';
 x.fillStyle=o.dot||'rgba(255,255,255,.9)';for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(Math.abs(a)+Math.abs(b)<=5){x.beginPath();x.arc(a*u,b*u,S*(o.dr||.0065),0,7);x.fill()}
 const lw=S*(o.w||.017);for(const pass of o.glow?[1,0]:[0]){x.strokeStyle=pass?o.glow:o.line||'#fff';x.lineWidth=pass?lw*2.6:lw;for(let q=0;q<4;q++)for(const m of[1,-1]){x.save();x.rotate(q*Math.PI/2);x.scale(m,1);for(let i=0;i<Math.min(P.length-1,Math.ceil(n));i++){const f=Math.min(1,n-i),[ax,ay]=P[i],[bx,by]=P[i+1],s=i%2?1:-1;const cx=(ax+bx)/2-(by-ay)*.42*s,cy=(ay+by)/2+(bx-ax)*.42*s;x.beginPath();x.moveTo(ax*u,-ay*u);const N=8;for(let k=1;k<=N*f;k++){const t=k/N,w=1-t;x.lineTo((w*w*ax+2*w*t*cx+t*t*bx)*u,-(w*w*ay+2*w*t*cy+t*t*by)*u)}x.stroke()}x.restore()}}
 if(o.rim){x.strokeStyle=o.line||'#fff';x.lineWidth=lw*.8;x.beginPath();x.arc(0,0,S*.475,0,7);x.stroke();for(let i=0;i<24;i++){const a=i/24*6.283;x.beginPath();x.arc(Math.cos(a)*S*.455,Math.sin(a)*S*.455,S*.02,0,7);x.stroke()}}x.restore()}
export function kolamTex(g,n=99,o={rim:1,glow:'rgba(255,255,255,.28)'}){const c=document.createElement('canvas');c.width=c.height=512;drawKolam(c.getContext('2d'),512,g,n,o);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
const geo=(()=>{let g;return()=>{if(!g){g=new T.PlaneGeometry(2,2,20,20);g.rotateX(-Math.PI/2)}return g}})();
// a pattern lying on the ground, following its shape
export function decal(scene,tex,x,z,r,c,y=0){const U={uT:{value:tex},uA:{value:0},uC:{value:new T.Vector3(...c)},uY:{value:y}};const m=new T.Mesh(geo(),fx({uniforms:U,vHead:'uniform float uY;',fHead:'uniform sampler2D uT;uniform float uA;uniform vec3 uC;',vs:`vec4 w=modelMatrix*vec4(position,1.);w.y=max(textureLod(uHm,wuv(w.xz),0.).r,uY)+.10;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;`,fs:`vec2 q=vUv*2.-1.;float r=length(q);float k=texture(uT,vUv).a;float ap=smoothstep(r-.15,r+.02,uA*1.15);c=vec4(uC*(.8+.25*sin(uTime*3.-r*6.)),k*ap*min(1.,uA*4.)+smoothstep(1.,.2,r)*.10*uA*step(r,1.));`}));m.position.set(x,0,z);m.scale.set(r,1,r);m.renderOrder=7;m.frustumCulled=false;scene.add(m);return{m,U}}
