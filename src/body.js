// People: lofted, skinned bodies with canvas-painted faces, sculpted hair, modern clothes and cloth ropes.
import*as T from'three';import{toon,G,LIB}from'./gl.js';import{hex,mix3,clamp,lerp,ss,rng,damp}from'./util.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),C=c=>typeof c=='number'?hex(c):c;
export const BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','skF','skB','skL','skR'];
const BP={hips:[0,.86,0],spine:[0,.98,0],chest:[0,1.12,0],neck:[0,1.30,0],head:[0,1.355,0],armL:[.125,1.245,0],foreL:[.355,1.245,0],handL:[.555,1.245,0],armR:[-.125,1.245,0],foreR:[-.355,1.245,0],handR:[-.555,1.245,0],thighL:[.078,.84,0],shinL:[.084,.45,0],footL:[.084,.08,0],thighR:[-.078,.84,0],shinR:[-.084,.45,0],footR:[-.084,.08,0],skF:[0,.93,.06],skB:[0,.93,-.06],skL:[.08,.93,0],skR:[-.08,.93,0]};
const PA={spine:'hips',chest:'spine',neck:'chest',head:'neck',armL:'chest',foreL:'armL',handL:'foreL',armR:'chest',foreR:'armR',handR:'foreR',thighL:'hips',shinL:'thighL',footL:'shinL',thighR:'hips',shinR:'thighR',footR:'shinR',skF:'hips',skB:'hips',skL:'hips',skR:'hips'};
const B=Object.fromEntries(BN.map((n,i)=>[n,i]));
export class Body{
 constructor(){this.p=[];this.c=[];this.u=[];this.si=[];this.sw=[];this.i=[]}
 loft(rs,o={}){const seg=o.seg||16,a0=o.a0??0,a1=o.a1??Math.PI*2,up=V(...(o.up||[0,0,1])),b0=this.p.length/3;const N=rs.length;
  for(let r=0;r<N;r++){const R=rs[r],q=rs[Math.max(0,r-1)].p,s=rs[Math.min(N-1,r+1)].p;let t=R.t?V(...R.t):V(s[0]-q[0],s[1]-q[1],s[2]-q[2]);if(t.lengthSq()<1e-9)t=V(0,1,0);t.normalize();const S=up.clone().cross(t).normalize(),U=t.clone().cross(S);
   for(let k=0;k<=seg;k++){const A=lerp(R.a0??a0,R.a1??a1,k/seg);let c=Math.cos(A),n=Math.sin(A);if(R.e){c=Math.sign(c)*Math.abs(c)**R.e;n=Math.sign(n)*Math.abs(n)**R.e}const f=R.f?R.f(A):1;this.p.push(R.p[0]+(S.x*c*R.a+U.x*n*R.b)*f,R.p[1]+(S.y*c*R.a+U.y*n*R.b)*f,R.p[2]+(S.z*c*R.a+U.z*n*R.b)*f);
    const col=C((z=>typeof z=='function'?z(A):z)(R.c??o.c??0xffffff));this.c.push(...col,R.k??o.k??0);this.u.push(k/seg,r/(N-1));
    const w=(typeof R.w=='function'?R.w(A):R.w||o.w||[[0,1]]).slice(0,4);let sum=0;for(const x of w)sum+=x[1];for(let j=0;j<4;j++){this.si.push(w[j]?w[j][0]:0);this.sw.push(w[j]?w[j][1]/sum:0)}}}
  for(let r=0;r<N-1;r++)for(let k=0;k<seg;k++){const a=b0+r*(seg+1)+k,c=a+seg+1;this.i.push(a,a+1,c,a+1,c+1,c)}return this}
 // tapered curved lock of hair / horn / ribbon
 lock(p0,p1,p2,w,th,c0,c1,o={}){const n=o.n||7,rs=[];const pr=o.pr||(t=>Math.pow(Math.sin(Math.min(1,.28+t*.9)*Math.PI*.5+ (t>.55?(t-.55)*2.6:0)),1)*(1-Math.pow(t,3)*.55));for(let i=0;i<=n;i++){const t=i/n,q=[0,1,2].map(j=>(1-t)*(1-t)*p0[j]+2*t*(1-t)*p1[j]+t*t*p2[j]);const s=i==n?.02:Math.max(.05,pr(t));rs.push({p:q,a:w*s,b:th*s,c:mix3(C(c0),C(c1),t*t),w:o.w})}return this.loft(rs,{seg:o.seg||6,up:o.up||[0,0,1],w:o.w,k:o.k??0})}
 ball(p,r,c,w,o={}){const n=o.n||8,rs=[],s=typeof r=='number'?[r,r,r]:r;for(let i=0;i<=n;i++){const a=i/n*Math.PI,q=Math.max(.02,Math.sin(a));rs.push({p:[p[0],p[1]-Math.cos(a)*s[1],p[2]],a:s[0]*q,b:s[2]*q,t:[0,1,0]})}return this.loft(rs,{seg:o.seg||12,c,w,k:o.k})}
 geo(o={}){const n=this.p.length/3,N=new Float32Array(n*3),m=new Map;const key=i=>Math.round(this.p[i*3]*5e3)+'_'+Math.round(this.p[i*3+1]*5e3)+'_'+Math.round(this.p[i*3+2]*5e3);const K=[...Array(n).keys()].map(key);
  const a=V(),b=V(),c=V();for(let t=0;t<this.i.length;t+=3){const[i,j,k]=[this.i[t],this.i[t+1],this.i[t+2]];a.fromArray(this.p,i*3);b.fromArray(this.p,j*3).sub(a);c.fromArray(this.p,k*3).sub(a);b.cross(c);for(const q of[i,j,k]){let e=m.get(K[q]);if(!e)m.set(K[q],e=V());e.add(b)}}
  for(let i=0;i<n;i++){const e=m.get(K[i])||V(0,1,0);const l=e.length()||1;N[i*3]=e.x/l;N[i*3+1]=e.y/l;N[i*3+2]=e.z/l}
  const g=new T.BufferGeometry,F=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));F('position',this.p,3);F('normal',N,3);F('uv',this.u,2);F('aCol',this.c,4);if(!o.rigid){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));F('skinWeight',this.sw,4)}g.setIndex(this.i);g.computeBoundingSphere();return g}
}
export const outline=(w=.0032,col=[.20,.12,.16])=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...G,oW:{value:w*.62},uDis:{value:0}},side:T.BackSide,vertexShader:`
#include <common>
#include <skinning_pars_vertex>
${LIB}
attribute vec4 aCol;varying vec3 vW;varying vec3 vC;uniform float oW;void main(){vec3 objectNormal=normal;vec3 transformed=position;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#endif
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);float d=distance(w.xyz,cameraPosition);w.xyz+=n*oW*clamp(d*.28,.6,5.);vW=w.xyz;vC=aCol.rgb;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
${LIB}varying vec3 vW;varying vec3 vC;uniform float uDis;void main(){if(uDis>.02)discard;vec3 c=mix(vec3(${col.join()}),vC*vC*.30,.55);o0=vec4(fogged(c,vW),1.);o1=vec4(0.);}`});
// ---------- faces
const css=(c,k=1)=>{c=C(c);return`rgb(${c.map(v=>clamp(v*k)*255|0).join()})`};
export function faceTex(o,mood){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const skin=C(o.skin??0xffe3cf);x.fillStyle=css(skin);x.fillRect(0,0,S,S);x.lineCap='round';x.lineJoin='round';
 const L=o.lash??0x2a1a2c,ey=o.eyeY??306,ex=o.eyeX??96,sc=o.eyeS??.92;
 // cheeks
 for(const s of[-1,1]){const g=x.createRadialGradient(256+s*132,392,4,256+s*132,392,52);g.addColorStop(0,`rgba(255,120,110,${o.blush??.42})`);g.addColorStop(1,'rgba(255,130,120,0)');x.fillStyle=g;x.fillRect(0,300,S,170);if(mood=='happy'||o.fem){x.strokeStyle='rgba(235,95,95,.5)';x.lineWidth=3;for(let i=-1;i<2;i++){x.beginPath();x.moveTo(256+s*130+i*13+4,384);x.lineTo(256+s*130+i*13-4,396);x.stroke()}}}
 for(const s of[-1,1]){x.save();x.translate(256+s*ex,ey);x.scale(s*sc,sc);// +x is outwards
  if(mood=='hollow'){x.fillStyle='#0c0814';x.beginPath();x.ellipse(0,2,46,36,0,0,7);x.fill();x.fillStyle='#46ff8c';x.beginPath();x.ellipse(-2,2,20,20,0,0,7);x.fill();x.strokeStyle='#0c0814';x.lineWidth=9;for(const[a,b]of[[-14,96],[6,150],[20,70]]){x.beginPath();x.moveTo(a,24);x.quadraticCurveTo(a+8,b*.6,a-4,b);x.stroke()}x.restore();continue}
  const closed=mood=='blink'||mood=='happy'||o.old;const w=50,h=(o.male?35:44)*(mood=='sad'?.86:1);
  if(closed){x.strokeStyle=css(L);x.lineWidth=o.old?8:11;x.beginPath();if(mood=='happy'||o.old){x.moveTo(-44,14);x.quadraticCurveTo(0,-34,46,14)}else{x.moveTo(-44,12);x.quadraticCurveTo(0,38,48,10)}x.stroke();if(o.fem){x.lineWidth=7;x.beginPath();x.moveTo(46,12);x.lineTo(60,2);x.stroke()}}
  else{const eye=()=>{x.beginPath();x.moveTo(-w+4,6);x.bezierCurveTo(-w+8,-h*.72,-16,-h*1.02,8,-h);x.bezierCurveTo(34,-h*.95,w+2,-h*.45,w,2);x.bezierCurveTo(w-4,h*.62,24,h*.86,2,h*.84);x.bezierCurveTo(-26,h*.80,-w+8,h*.45,-w+4,6);x.closePath()};
   x.save();eye();x.fillStyle='#fffdfb';x.fill();x.clip();
   const ix=-3,iy=0,rx=o.male?27:31,ry=o.male?33:40;const g=x.createLinearGradient(0,iy-ry,0,iy+ry);const e0=C(o.eye??0xf2a13c),e1=C(o.eye2??mix3(e0,[1,1,.85],.45));g.addColorStop(0,css(e0,.28));g.addColorStop(.42,css(e0,.8));g.addColorStop(1,css(e1));x.fillStyle=g;x.beginPath();x.ellipse(ix,iy,rx,ry,0,0,7);x.fill();x.strokeStyle=css(e0,.32);x.lineWidth=5;x.stroke();
   // iris rays + pupil
   x.fillStyle=css(e1,1.12);x.beginPath();x.ellipse(ix,iy+ry*.58,rx*.62,ry*.24,0,0,7);x.globalAlpha=.75;x.fill();x.globalAlpha=1;x.fillStyle=css(e0,.16);x.beginPath();x.ellipse(ix,iy-1,11,15,0,0,7);x.fill();
   x.fillStyle='rgba(40,20,60,.26)';x.beginPath();x.ellipse(0,-h-4,w+10,30,0,0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(ix-11*s,iy-14,9,11,0,0,7);x.fill();x.beginPath();x.ellipse(ix+11*s,iy+15,4.5,5.5,0,0,7);x.fill();x.restore();
   // lashes
   x.fillStyle=css(L);x.beginPath();x.moveTo(-w,10);x.bezierCurveTo(-w+4,-h*.8,-18,-h*1.16,8,-h*1.14);x.bezierCurveTo(38,-h*1.08,w+4,-h*.6,w+(o.fem?17:8),-h*.18);x.bezierCurveTo(w+6,-h*.2,w+6,-h*.02,w+3,8);x.bezierCurveTo(w-2,-h*.42,32,-h*.82,8,-h*.86);x.bezierCurveTo(-16,-h*.88,-w+12,-h*.6,-w,10);x.fill();
   if(o.fem){x.beginPath();x.moveTo(w-4,-h*.5);x.lineTo(w+20,-h*.62);x.lineTo(w+4,-h*.2);x.fill()}
   x.strokeStyle=css(L);x.globalAlpha=.75;x.lineWidth=4;x.beginPath();x.moveTo(-6,h*.93);x.quadraticCurveTo(22,h*.95,34,h*.66);x.stroke();x.globalAlpha=.45;x.strokeStyle=css(mix3(skin,C(0x8a3a3a),.6));x.lineWidth=4;x.beginPath();x.moveTo(-26,-h*1.22);x.quadraticCurveTo(10,-h*1.46,44,-h*1.02);x.stroke();x.globalAlpha=1}
  // brows
  if(!o.old){x.strokeStyle=css(o.brow??o.hair??L,.9);x.lineWidth=o.male?15:10;x.beginPath();const by=-h*1.62;if(mood=='angry'){x.moveTo(-40,by+26);x.quadraticCurveTo(6,by-2,48,by-6)}else if(mood=='sad'){x.moveTo(-38,by-8);x.quadraticCurveTo(4,by-6,48,by+14)}else{x.moveTo(-36,by+6);x.quadraticCurveTo(8,by-14,50,by+8)}x.stroke()}
  x.restore()}
 // nose, mouth
 x.fillStyle=css(mix3(skin,C(0xd8705c),.42));x.beginPath();x.moveTo(254,384);x.lineTo(263,391);x.lineTo(251,393);x.fill();
 const my=432,ln=css(mix3(skin,C(0x7a2430),.8));x.strokeStyle=ln;x.lineWidth=5;x.beginPath();
 if(mood=='talk'){x.fillStyle='#a63a48';x.ellipse(256,my+2,17,15,0,0,7);x.fill();x.stroke();x.fillStyle='#ff9a94';x.beginPath();x.ellipse(256,my+10,10,6,0,0,7);x.fill()}
 else if(mood=='happy'){x.fillStyle='#a63a48';x.moveTo(226,my-8);x.quadraticCurveTo(256,my-2,286,my-8);x.quadraticCurveTo(280,my+24,256,my+24);x.quadraticCurveTo(232,my+24,226,my-8);x.fill();x.stroke();x.fillStyle='#fff';x.fillRect(236,my-3,40,6)}
 else if(mood=='hollow'){x.fillStyle='#0c0814';x.moveTo(214,my-6);x.quadraticCurveTo(256,my+6,298,my-6);x.quadraticCurveTo(286,my+30,256,my+30);x.quadraticCurveTo(226,my+30,214,my-6);x.fill();x.fillStyle='#d9d4c4';for(let i=0;i<6;i++)x.fillRect(224+i*11,my-2,8,7)}
 else if(mood=='sad'){x.moveTo(238,my+7);x.quadraticCurveTo(256,my-2,274,my+7);x.stroke()}
 else if(mood=='smile'){x.moveTo(228,my-4);x.quadraticCurveTo(256,my+14,284,my-4);x.stroke()}
 else if(mood=='angry'){x.moveTo(236,my+5);x.quadraticCurveTo(256,my-7,276,my+5);x.stroke()}
 else{x.moveTo(234,my-1);x.quadraticCurveTo(245,my+8,256,my+3);x.quadraticCurveTo(267,my+8,278,my-1);x.stroke()}
 if(o.stubble){x.fillStyle=css(mix3(skin,C(o.hair),.32));x.globalAlpha=.35;x.beginPath();x.ellipse(256,452,92,52,0,0,7);x.fill();x.globalAlpha=1;x.fillStyle=css(skin);x.beginPath();x.ellipse(256,430,34,17,0,0,7);x.fill();x.strokeStyle=ln;x.lineWidth=5;x.beginPath();if(mood!='talk'&&mood!='happy'){x.moveTo(234,my-1);x.quadraticCurveTo(256,my+(mood=='smile'?12:mood=='sad'?-6:5),278,my-1);x.stroke()}}
 if(o.mask){x.fillStyle=css(o.mask);x.beginPath();x.moveTo(40,362);x.quadraticCurveTo(256,350,472,362);x.lineTo(472,512);x.lineTo(40,512);x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=5;for(let i=0;i<3;i++){x.beginPath();x.moveTo(90,400+i*30);x.quadraticCurveTo(256,388+i*34,420,400+i*30);x.stroke()}}
 if(o.marks){x.strokeStyle=css(o.marks);x.lineWidth=9;for(const s of[-1,1]){x.beginPath();x.moveTo(256+s*150,404);x.lineTo(256+s*122,412);x.stroke()}x.fillStyle=css(o.marks);x.beginPath();x.moveTo(256,196);x.lineTo(270,220);x.lineTo(256,250);x.lineTo(242,220);x.fill()}
 const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t}
const HR=[[0,.010,.012,.080],[.010,.030,.034,.068],[.030,.055,.060,.050],[.055,.079,.086,.028],[.085,.099,.108,.013],[.12,.1105,.121,.005],[.16,.1150,.127,.0],[.20,.109,.121,-.002],[.235,.090,.100,-.004],[.262,.056,.062,-.005],[.274,.004,.004,-.005]];
function headGeo(o){const b=new Body;b.loft(HR.map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0]})),{seg:40,c:0xffffff});
 for(let i=0;i<b.p.length;i+=3){const x=b.p[i],y=b.p[i+1],z=b.p[i+2];if(z>.05){const d=Math.hypot(x*1.7,(y-.078)*1.1);b.p[i+2]+=.013*ss(.026,.0,d);const e=Math.hypot(Math.abs(x)-.047,(y-.108)*.8);b.p[i+2]-=.006*ss(.05,.01,e)}b.u[i/3*2]=x/.236+.5;b.u[i/3*2+1]=y/.272}
 const g=b.geo({rigid:1}),N=g.attributes.normal,P=g.attributes.position;const v=V(),q=V();// soft spherical normals: clean cel shadows on the face
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(N,i);q.set(P.getX(i),(P.getY(i)-.12)*.55,P.getZ(i)+.02).normalize();v.lerp(q,.82).normalize();N.setXYZ(i,v.x,v.y,v.z)}return g}
let HG;
const earGeo=c=>{const b=new Body;for(const s of[-1,1]){b.ball([s*.116,.098,-.004],[.013,.030,.020],c,[[0,1]]);b.ball([s*.123,.099,.002],[.007,.018,.010],mix3(C(c),C(0xe8806a),.45),[[0,1]])}return b.geo({rigid:1})};
function hairGeo(o){const b=new Body,h=C(o.hair),t=C(o.tip??o.hair),R=rng(o.seed||3),st=o.style||'pony';const dk=mix3(h,[.05,.02,.1],.18);
 if(st=='bald'){for(const s of[-1,1])for(let i=0;i<4;i++)b.lock([s*.108,.15-i*.012,-.02-i*.022],[s*.145,.14-i*.02,-.03-i*.025],[s*.150,.075-i*.012,-.045-i*.028],.024,.014,h,t);for(const s of[-1,1])b.lock([s*.03,.147,.118],[s*.065,.172,.125],[s*.105,.13,.105],.016,.012,h,t);
  for(let i=-2;i<3;i++)b.lock([i*.020,.022,.105-Math.abs(i)*.012],[i*.024,-.05,.128-Math.abs(i)*.01],[i*.010,-.16+Math.abs(i)*.028,.10],.024,.018,h,t);for(const s of[-1,1])b.lock([s*.006,.050,.128],[s*.04,.050,.14],[s*.075,.012,.112],.012,.010,h,t);return b.geo({rigid:1})}
 if(st=='short'){b.loft([[.115,.1195,.128,-.010],[.15,.122,.132,-.008],[.20,.1225,.134,-.007],[.25,.103,.113,-.008],[.278,.066,.072,-.008],[.292,.004,.004,-.008]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0],...(r[0]<.17?{a0:Math.PI*.90,a1:Math.PI*2.10}:r[0]<.21?{a0:Math.PI*.80,a1:Math.PI*2.20}:{a0:Math.PI*.5,a1:Math.PI*2.5})})),{seg:30,c:h});
  b.loft([[.03,.085,.092,-.022],[.07,.108,.112,-.016],[.12,.119,.127,-.010]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,a0:Math.PI*.99,a1:Math.PI*2.01,c:dk});
  // swept fringe: thick locks thrown to one side
  if(!o.hat||o.hat=='band'||o.hat=='beanie')for(const[x0,y0,x1,y1,z1,w]of[[-.05,.268,-.112,.205,.088,.030],[-.03,.276,-.085,.188,.122,.031],[-.005,.280,-.045,.190,.140,.032],[.02,.281,.006,.200,.146,.031],[.045,.276,.058,.205,.138,.031],[.07,.262,.104,.198,.105,.030],[.03,.284,-.02,.214,.150,.024]])b.lock([x0,y0,.03],[x0*.8+x1*.4+.03,y0+.034,.115],[x1+(R()-.5)*.01,y1,z1],w,.017,h,mix3(h,t,.6),{n:8});
  for(const s of[-1,1])b.lock([s*.095,.215,.045],[s*.128,.17,.055],[s*.114,.112,.040],.020,.012,h,h,{n:6,up:[s,0,.2]});
  if(!o.hat)for(const[n,r0,y0,r1,y1,r2,y2,w]of[[11,.085,.262,.143,.225,.128,.118,.034],[9,.012,.286,.088,.302,.138,.196,.040]])for(let i=0;i<n;i++){const a=i/n*6.283+r1*3,c=Math.cos(a),q=Math.sin(a);if(n==11&&q>.35)continue;b.lock([c*r0,y0,-.02+q*r0],[c*r1,y1+.008*R(),-.016+q*r1],[c*r2,y2+.022*R(),-.010+q*r2],w,.010,h,mix3(h,t,.3),{n:7,up:[c*.6,1,q*.6]})}
  for(let i=0;i<9;i++){const a=Math.PI*(1.08+.84*i/8),c=Math.cos(a),q=Math.sin(a);b.lock([c*.112,.19,q*.122-.008],[c*.146,.12,q*.152-.01],[c*.108,.055+R()*.012,q*.118-.016],.030,.014,h,dk,{n:6,up:[c,0,q]})}return b.geo({rigid:1})}
 // cap
 b.loft([[.13,.121,.130,-.008],[.175,.1255,.1375,-.006],[.215,.119,.131,-.007],[.25,.098,.108,-.008],[.276,.062,.068,-.008],[.290,.004,.004,-.008]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0],...(r[0]<.2?{a0:Math.PI*(r[0]<.15?.86:.80),a1:Math.PI*(r[0]<.15?2.14:2.20)}:{a0:Math.PI*.5,a1:Math.PI*2.5})})),{seg:30,c:h});
 b.loft([[-.005,.070,.075,-.030],[.03,.098,.098,-.024],[.08,.115,.118,-.014],[.135,.122,.131,-.008]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,a0:Math.PI*.93,a1:Math.PI*2.07,c:dk});
 // fringe
 const fr=o.fringe??1;const F=[[-4,.105,.030],[-3,.112,.032],[-2,.128,.032],[-1,.112,.034],[0,.122,.030],[1,.134,.030],[2,.118,.034],[3,.114,.032],[4,.105,.030]];
 for(const[i,y,w]of F){const x=i*.0275,sw=(o.sweep??.012);const z=.140-Math.abs(i)**2*.0034;b.lock([x*.55+.004,.272,.028],[x*1.04+sw*.4,.262-Math.abs(i)*.004,z+.022],[x*1.02+sw+(R()-.5)*.012,y+(R()-.5)*.012+(1-fr)*.04,z-.002],w,.0135,h,mix3(h,t,.35),{n:8})}
 // face-framing locks
 const sl=o.side??-.035;for(const s of[-1,1]){b.lock([s*.075,.262,.02],[s*.150,.20,.082],[s*.112,sl,.082],.027,.017,h,t,{n:9,up:[s*.8,0,.6]});b.lock([s*.088,.24,-.005],[s*.158,.17,.045],[s*.122,sl+.045,.050],.030,.018,h,t,{n:8,up:[s,0,.2]});b.lock([s*.09,.23,-.02],[s*.155,.14,.0],[s*.118,.035,.004],.030,.016,h,t,{n:7,up:[s,0,0]})}
 // crown tufts
 for(let i=0;i<9;i++){const a=i/9*6.283;b.lock([Math.cos(a)*.012,.282,-.02+Math.sin(a)*.012],[Math.cos(a)*.085,.300,-.02+Math.sin(a)*.085],[Math.cos(a)*.135,.205,-.012+Math.sin(a)*.135*(Math.sin(a)>0?.9:1)],.036,.012,h,h,{n:7})}
 b.lock([0,.283,-.02],[.025,.345,.0],[.085,.318,.05],.0065,.005,h,t,{n:6});
 // nape / back
 const len=o.back??-.045;for(let k=0;k<2;k++)for(let i=0;i<11;i++){const a=Math.PI*(1.02+.96*i/10),c=Math.cos(a),q=Math.sin(a);const l=len-(k?0:-.03)+(R()-.5)*.02;b.lock([c*.112,.15-k*.03,q*.12-.01],[c*(.150+(-len)*.05),.07,q*.155-.012],[c*(.105+.02*k-len*.10),l,q*(.120-len*.12)-.02],.032,.016,h,t,{n:7,up:[c,0,q]})}
 if(st=='long'){for(let k=0;k<2;k++)for(let i=0;i<9;i++){const a=Math.PI*(1.04+.92*i/8),c=Math.cos(a),q=Math.sin(a);b.lock([c*.112,.16-k*.03,q*.12-.01],[c*(.158-.01*k),-.04,q*.150-.025],[c*.112,-.21-(i%3)*.03-R()*.02,q*.085-.075],.038,.018,h,t,{n:9,up:[c,0,q]})}}
 if(st=='bun'||st=='pony'){b.ball([0,.255,-.125],st=='bun'?[.062,.055,.055]:[.026,.026,.028],st=='bun'?h:C(o.tie??0xd8362f),[[0,1]])}
 if(st=='twin')for(const s of[-1,1]){b.ball([s*.125,.215,-.05],[.026,.026,.026],C(o.tie??0xe2452d),[[0,1]]);b.lock([s*.125,.215,-.055],[s*.235,.22,-.07],[s*.20,-.02,-.06],.042,.034,h,t,{n:9})}
 if(o.pin){b.lock([-.10,.265,-.12],[0,.275,-.135],[.12,.29,-.125],.007,.007,0xe8b23c,0xe8b23c);b.ball([.125,.292,-.125],.016,0xe2452d,[[0,1]])}
 if(o.flower)for(let i=0;i<5;i++){const a=i/5*6.283;b.ball([.112+.004,.195+Math.cos(a)*.020,.055+Math.sin(a)*.020],[.008,.014,.014],0xffa8c4,[[0,1]],{n:5,seg:7})}
 return b.geo({rigid:1})}
const hairMat=()=>toon({vc:true,noInk:true,fPost:'c+=base*.09;',rim:.75,soft:.03,edge:.8,side:T.DoubleSide,twoSided:true,fBase:`vec3 vd=normalize(cameraPosition-vW);float hy=dot(N,normalize(vec3(0.,1.,0.)+vd*.55));float zz=sin(atan(vL.x,vL.z)*17.)*.030+sin(atan(vL.x,vL.z)*41.)*.014;float ang=smoothstep(.055,.035,abs(hy-.735+zz));base=mix(base,base*1.45+.13,ang*.85);base*=mix(.86,1.,smoothstep(-.02,.13,vL.y));`});
const skinMat=(tex,skin)=>toon({map:tex,noInk:true,rim:.30,soft:.02,edge:.35,color:0xffffff,uniforms:{uSkin:{value:new T.Vector3(...C(skin))}},fHead:'uniform vec3 uSkin;',fBase:`if(vL.z<.01)base=uSkin;if(tx.g>tx.r+.35&&vL.z>.01){emit=1.;base=vec3(.35,1.5,.6);}`,fShade:`N=normalize(N+vec3(0.,.12,0.));c=toon(base,N,vW,mix(sh,1.,.25),rim,0.,uSoft);c=mix(c,c*vec3(1.05,.97,.95),.5);`});
const clothMat=()=>toon({vc:true,noInk:true,fPost:'c+=base*.09;',rim:.5,soft:.025,edge:.8,side:T.DoubleSide,twoSided:true,fBase:`if(vC.a>2.5){emit=1.;float ck=nz(vL.xy*3.1).g;base*=mix(.15,1.,smoothstep(.02,.05,ck));}else if(vC.a>1.){float s=pow(max(dot(N,normalize(normalize(cameraPosition-vW)+uSunDir)),0.),30.);base+=smoothstep(.4,.5,s)*.4;}else if(vC.a>.75){vec2 g=fract(vec2(vUv.x*9.,vUv.y*7.));float l=step(g.x,.12)+step(g.y,.12);base*=1.-.22*min(l,1.);}else if(vC.a>.6){float s=abs(fract(vUv.x*26.+step(.5,fract(vUv.y*8.))*.5)-.5);base=mix(base,base*.62,smoothstep(.16,.10,s));}else if(vC.a>.5){float s=abs(fract(vUv.y*30.)-.5);base*=1.-.16*smoothstep(.14,.04,s);}else if(vC.a>.3){float n=nz(vL.xy*2.6+vL.z*1.7).r;base=mix(base*.97,base*1.05,smoothstep(.25,.75,n));float s=abs(fract(vUv.x*2.+.25)-.5);base*=1.-.25*smoothstep(.018,.006,s);}`});
export const POSE={hy:0,hx:0,hz:0,hr:0,sx:0,sy:0,sz:0,cx:0,cy:0,cz:0,nx:0,ny:0,nz:0,
 Lf:.05,Lo:.22,Lt:0,Lb:.25,Rf:.05,Ro:.22,Rt:0,Rb:.25,Lhx:0,Lhy:0,Lhz:0,Rhx:0,Rhy:0,Rhz:0,lf:0,lo:.05,lk:.04,la:0,rf:0,ro:.05,rk:.04,ra:0,ht:0};
const PK=Object.keys(POSE);
const GC={},gc=(o,k,f)=>o.key?(GC[o.key+k]||=f()):f();
export class Human{
 constructor(scene,o={}){this.o=o;const g=this.g=new T.Group;g.rotation.order='YXZ';scene.add(g);this.pose={...POSE};this.tg={...POSE};this.k=14;this.mood='open';this.blink=2;this.phase=0;
  const bs=this.b={};const list=BN.map(n=>{const b=new T.Bone;b.name=n;bs[n]=b;return b});const sw=(o.sh??1)*.125-.125,BQ=n=>{const p=BP[n];return/arm|fore|hand/.test(n)?[p[0]+Math.sign(p[0])*sw,p[1],p[2]]:p};for(const n of BN){const p=BQ(n),q=PA[n]?BQ(PA[n]):[0,0,0];bs[n].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);bs[n].rest=bs[n].position.clone();if(PA[n])bs[PA[n]].add(bs[n])}
  const m=new T.SkinnedMesh(gc(o,'b',()=>this.body(o).geo()),this.mat=clothMat());m.add(bs.hips);g.add(m);g.updateMatrixWorld(true);m.bind(new T.Skeleton(list));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.customDepthMaterial=this.mat.userData.dep();this.m=m;
  this.om=outline(o.line??.0032);const ol=new T.SkinnedMesh(m.geometry,this.om);ol.bind(m.skeleton,m.bindMatrix);ol.frustumCulled=false;g.add(ol);this.outs=[ol];
  const hg=this.hg=new T.Group;hg.scale.setScalar(o.head??1.1);bs.head.add(hg);this.tex={};for(const k of['open','blink','happy','talk','angry','sad','smile','hollow'])this.tex[k]=null;this.face=skinMat(this.getTex('open'),o.skin??0xffe3cf);HG||=headGeo();
  const add=(geo,mat,out=1)=>{const q=new T.Mesh(geo,mat);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;hg.add(q);if(out){const l=new T.Mesh(geo,this.om);l.frustumCulled=false;hg.add(l);this.outs.push(l)}return q};
  this.hm=hairMat();add(HG,this.face);add(gc(o,'e',()=>earGeo(o.skin??0xffe3cf)),this.mat);add(gc(o,'h',()=>hairGeo({hair:0x2a2a48,...o})),this.hm);if(o.hat||o.jhumka||o.visor)add(gc(o,'t',()=>hatGeo(o)),this.mat);g.scale.setScalar(o.scale??1);
  this.ropes=[];const an=(p,b)=>{const a=new T.Object3D;a.position.set(...p);b.add(a);return a};
  if((o.style||'pony')=='pony'&&!o.lite)this.ropes.push(new Rope(scene,{a:an([0,.255,-.150],hg),n:9,len:o.ponyLen??.50,w:.050,th:.040,pr:t=>(.35+1.1*Math.sin(Math.min(1,t*1.5+.15)*1.57))*(1-t*t*.93),c0:o.hair??0x2a2a48,c1:o.tip??o.hair,mat:this.hm,grav:3.2,wind:.75,back:.5,own:this}));
  if(o.style=='long'&&!o.lite)for(const s of[-1,0,1])this.ropes.push(new Rope(scene,{a:an([s*.065,.02,-.118+Math.abs(s)*.02],hg),n:8,len:.40-Math.abs(s)*.04,w:.056,th:.026,pr:t=>(1.05-.15*t)*(1-t**4*.9),c0:o.hair,c1:o.tip??o.hair,mat:this.hm,grav:4.2,wind:.55,back:.35,own:this,ph:s*2}));
  if(o.scarf&&!o.lite)for(const s of[-1,1])this.ropes.push(new Rope(scene,{a:an([s*.035,1.315-1.12,-.075],bs.chest),n:12,len:.80+s*.10,w:.062,th:.007,pr:t=>.75+.55*t,c0:o.scarf,c1:o.scarf,tip:o.scarfTip??0xf0b440,mat:this.mat,grav:1.7,wind:1.5,back:1.1,own:this,ph:s*2}));}
 getTex(k){const c=this.o;return this.tex[k]||=gc(c,'f'+k,()=>faceTex(c,k))}
 setMood(m){if(this._m==m)return;this._m=m;this.face.uniforms.map.value=this.getTex(m)}
 body(o){const b=new Body,sk=C(o.skin??0xd9a077),f=o.fat??1,sx=o.sh??1,off=sx*.125-.125,fem=o.fem?1:0,bel=o.belly??1;const c1=C(o.top??0xf2efe8),c2=C(o.trim??0xd9d2c4),pa=C(o.pants??0x39507c),paD=mix3(pa,[.04,.04,.10],.35),sh=C(o.shoes??0xf3f1ec);
  const W=y=>y<.9?[[B.hips,1]]:y<1.02?[[B.hips,1-ss(.88,1.02,y)],[B.spine,ss(.88,1.02,y)]]:y<1.16?[[B.spine,1-ss(1.02,1.16,y)],[B.chest,ss(1.02,1.16,y)]]:y<1.27?[[B.chest,1]]:[[B.chest,1-ss(1.27,1.33,y)],[B.neck,ss(1.27,1.33,y)]];
  const shp=y=>1+(sx-1)*ss(1.0,1.2,y);
  const ring=(rows,c,o2={})=>b.loft(rows.map(r=>({p:[0,r[0],r[3]||0],a:r[1]*f*shp(r[0]),b:r[2]*f*(r[0]<1.12?bel:1),w:W(r[0]),t:[0,1,0],...(r[4]!=null?{c:C(r[4])}:{})})),{seg:28,c,...o2});
  // torso
  const TR=fem?[[.80,.128,.100],[.87,.134,.106],[.95,.108,.092],[1.0,.098,.083],[1.07,.106,.092],[1.135,.121,.112,.006],[1.19,.118,.098],[1.235,.104,.074],[1.268,.070,.056]]:[[.80,.118,.092],[.88,.122,.098],[.95,.113,.092],[1.0,.110,.088],[1.08,.119,.096],[1.155,.129,.104],[1.21,.126,.092],[1.245,.106,.074],[1.27,.070,.056]];
  const neck=()=>b.loft([[1.235,.060,.052],[1.27,.046+(fem?0:.007),.046],[1.33,.040+(fem?0:.007),.043],[1.40,.042+(fem?0:.006),.045]].map(r=>({p:[0,r[0],(r[0]-1.25)*.06],a:r[1],b:r[2],w:W(r[0]),t:[0,1,0]})),{seg:16,c:sk});neck();
  ring(o.kurta||LGl(o)?TR:TR.map((r,i)=>i==0?[.905,.100,.080]:i==1?[.915,r[1]-.006,r[2]-.006]:r),c1,{k:o.topK??0});
  if(o.kind!='suit')ring([[1.262,.073,.060],[1.270,.079,.066],[1.282,.073,.062],[1.284,.062,.054]],c2);
  if(o.tank)for(const s of[-1,1])b.ball([s*(.115*sx),1.232,0],[.040,.036,.045],sk,[[B.chest,.6],[s>0?B.armL:B.armR,.4]],{n:6,seg:10});
  // legs
  const LG=o.legs||'jeans',short=LG=='shorts';for(const s of[1,-1]){const x=s*.082,th=s>0?B.thighL:B.thighR,sn=s>0?B.shinL:B.shinR,ft=s>0?B.footL:B.footR;const w=y=>y>.52?[[th,1]]:y>.38?[[th,ss(.38,.52,y)],[sn,1-ss(.38,.52,y)]]:[[sn,1]];const lw=(o.legW??1)*Math.sqrt(f);
   if(LG!='lungi'){const J=[[.895,.070,.090],[.80,.086,.099],[.68,.081,.090],[.56,.069,.077],[.46,.062,.068],[.36,.061,.069],[.25,.056,.062],[.13,.052,.058]].map(r=>[r[0],r[1]*lw,r[2]*lw]);
    if(short){b.loft(J.slice(0,4).concat([[.52,.090*lw,.096*lw],[.515,.082*lw,.088*lw],[.56,.05,.05]]).map((r,i)=>({p:[x,r[0],.002],a:r[1]+(i>1&&i<4?.012:0),b:r[2]+(i>1&&i<4?.012:0),w:r[0]>.86?[[B.hips,.6],[th,.4]]:w(r[0]),t:[0,-1,0],c:i==4?c2:pa})),{seg:18,c:pa});b.loft([[.60,.064,.070],[.50,.054,.058],[.45,.052,.056],[.40,.049,.054],[.32,.053,.060],[.22,.042,.046],[.12,.034,.040]].map(r=>({p:[x,r[0],-.004],a:r[1]*lw,b:r[2]*lw,w:w(r[0]),t:[0,-1,0]})),{seg:14,c:sk});b.loft([[.165,.036,.042],[.17,.042,.048],[.09,.042,.048]].map(r=>({p:[x,r[0],-.004],a:r[1],b:r[2],w:[[sn,1]],t:[0,-1,0]})),{seg:12,c:0xf4f1ea})}
    else{b.loft(J.map((r,i)=>({p:[x,r[0],i>5?-.004:.002],a:r[1],b:r[2],w:r[0]>.86?[[B.hips,.6],[th,.4]]:w(r[0]),t:[0,-1,0]})),{seg:20,c:pa,k:LG=='jeans'?(o.denim??.35):.0});if(LG=='jeans')b.loft([[.150,.054,.060],[.152,.0585,.0645],[.112,.0585,.0645],[.110,.050,.056]].map(r=>({p:[x,r[0],-.004],a:r[1]*lw,b:r[2]*lw,w:[[sn,1]],t:[0,-1,0]})),{seg:16,c:mix3(pa,[.75,.82,.95],.35)});else if(o.stripe)b.loft([...Array(9)].map((_,i)=>({p:[x+s*.074*lw*(1-.35*i/8),.84-i*.085,0],a:.008,b:.016,w:w(.84-i*.085),t:[0,-1,0]})),{seg:6,c:o.stripe})}}
   // shoes: toe, tongue, white sole
   b.loft([[-.060,.012,.012,.046],[-.052,.036,.036,.046],[-.01,.044,.054,.052],[.03,.045,.046,.046],[.075,.045,.032,.034],[.115,.043,.026,.029],[.148,.030,.018,.024],[.158,.008,.008,.022]].map(r=>({p:[s*.084+s*(r[0]>0?r[0]*.10:0),r[3],r[0]],a:r[1],b:r[2],w:[[ft,1]],t:[0,0,1]})),{seg:16,up:[0,1,0],c:sh});b.loft([[-.066,.030,.012],[-.05,.043,.014],[.04,.050,.014],[.11,.050,.014],[.150,.036,.013],[.164,.012,.008]].map(r=>({p:[s*.084+s*(r[0]>0?r[0]*.10:0),.013,r[0]],a:r[1],b:r[2],w:[[ft,1]],t:[0,0,1]})),{seg:12,up:[0,1,0],c:o.sole??0xe9e4da});if(!o.plain)for(let i=0;i<3;i++)b.loft([[-1],[0],[1]].map(q=>({p:[s*.086+q[0]*.030,.082-i*.012-Math.abs(q[0])*.012,.018+i*.020],a:.005,b:.005,w:[[ft,1]]})),{seg:5,up:[0,1,0],c:o.lace??0xffffff})}
  // hips under everything
  ring([[.80,.05,.05],[.805,.112,.092],[.87,.124,.100],[.93,.118,.096]],LG=='lungi'?c1:pa);
  if(LG=='lungi'||o.kurta){const K=o.kurta,q=K?(o.long??.42):(o.long??.12),kc=K?c1:pa,kh=K?C(o.hem??0xd9a53c):C(o.hem??0xf3e3c6);
   const w=y=>A=>{if(y>.95)return W(y);const n=Math.sin(A),h=ss(.72,.90,y),k=1-h;if(K)return[[B.hips,h+.0001],[n>0?B.skF:B.skB,k*(.35+.65*n*n)],[Math.cos(A)>0?B.skR:B.skL,k*.65*Math.cos(A)**2]];const l=.5+.5*Math.tanh(-Math.cos(A)*3),z=ss(.55,.35,y);return[[B.hips,h],[B.thighL,l*(1-z)*(1-h)],[B.thighR,(1-l)*(1-z)*(1-h)],[l>.5?B.shinL:B.shinR,z*(1-h)*.9]]};
   const R=K?[[.99,.104,.090],[.93,.124,.104],[.86,.142,.118],[.74,.162,.138],[.60,.182,.158],[q+.05,.200,.176],[q+.0499,.201,.177],[q,.206,.182]]:[[.95,.122,.100],[.86,.140,.114],[.66,.146,.122],[.46,.150,.128],[.28,.160,.138],[q+.05,.168,.146],[q+.0499,.169,.147],[q,.172,.150]];
   const slit=y=>K?.05+.20*ss(.86,.45,y):0;const part=(a0,a1)=>b.loft(R.map((r,i)=>({p:[0,r[0],0],a:r[1]*f,b:r[2]*f*(r[0]>.7?bel:1),...(K?{a0:a0+slit(r[0]),a1:a1-slit(r[0])}:{a0,a1}),w:w(r[0]),t:[0,-1,0],c:i>5?kh:kc,k:i>5?.7:K?0:.8})),{seg:K?20:30});
   if(K){part(0,Math.PI);part(Math.PI,Math.PI*2)}else part(0,Math.PI*2);
   if(K){// placket, neckline embroidery
    b.loft([[1.262,.064],[1.20,.099],[1.12,.112],[1.04,.094]].map(p=>({p:[0,p[0],p[1]*f+.004],a:.017,b:.004,w:W(p[0])})),{seg:8,up:[0,0,1],c:kh,k:.7});for(let i=0;i<4;i++)b.ball([0,1.235-i*.045,.092+i*.007-(i==0?.006:0)],.0055,0xf3e3c6,W(1.2),{n:4,seg:6})}}
  // open jacket over the shirt
  if(o.jacket){const jc=C(o.jacket),jd=mix3(jc,[.05,.06,.16],.30),jl=mix3(jc,[.85,.90,1],.30),end=o.jLen??.885;const ga=y=>o.zip?.03:.30+.12*ss(1.25,.95,y);const rows=[[1.262,.080,.068],[1.238,.116,.084],[1.17,.142,.118],[1.08,.137,.113],[1.0,.130,.106],[end+.045,.133,.109],[end+.044,.139,.115],[end,.137,.113]];if(o.puff){const q=rows.slice(0,5).concat([[end,.139,.114]]);rows.length=0;const n=34;for(let i=0;i<=n;i++){const y=lerp(1.262,end,i/n);let j=0;while(j<q.length-2&&q[j+1][0]>y)j++;const k=clamp((q[j][0]-y)/(q[j][0]-q[j+1][0])),e=.003+.024*Math.pow(Math.abs(Math.sin(i/n*Math.PI*6)),.55)*Math.min(1,i/3+.2);rows.push([y,lerp(q[j][1],q[j+1][1],k)+e,lerp(q[j][2],q[j+1][2],k)+e])}}
   b.loft(rows.map((r,i)=>({p:[0,r[0],-.002],a:r[1]*f*shp(r[0]),b:r[2]*f*(r[0]<1.12?bel:1),a0:Math.PI/2+ga(r[0]),a1:Math.PI*2.5-ga(r[0]),w:W(r[0]),t:[0,-1,0],c:i>5&&!o.puff?jd:o.puff2&&r[0]<1.12?C(o.puff2):jc,k:o.puff?0:.35})),{seg:34});
   for(const s of[-1,1]){b.loft(rows.map(r=>{const A=Math.PI/2+s*ga(r[0]);return{p:[-Math.cos(A)*r[1]*f*shp(r[0]),r[0],Math.sin(A)*r[2]*f*(r[0]<1.12?bel:1)+.002],a:.013,b:.007,w:W(r[0]),t:[0,-1,0]}}),{seg:6,c:jd});
    if(!o.zip){b.lock([s*.060,1.285,-.035],[s*.100,1.285,.055],[s*.052,1.205,.108],.034,.008,jl,jl,{w:W(1.25),n:7,up:[0,1,.3],pr:t=>.75+.5*Math.sin(t*3)});// pocket flap + button
     const pz=.106;b.loft([[-.032],[.032]].map(q=>({p:[s*.082*sx+q[0],1.135,pz-Math.abs(s*.082*sx+q[0]-s*.05)*.42],a:.016,b:.004,w:W(1.13)})),{seg:6,up:[0,0,1],c:jd});b.ball([s*.080*sx,1.128,pz-.004],.006,0xd9a53c,W(1.13),{n:4,seg:6})}}
   if(o.hood){b.loft([...Array(15)].map((_,i)=>{const A=i/14*Math.PI*1.7-Math.PI*1.35;return{p:[Math.cos(A)*.088,1.285+.012*Math.sin(A*2),Math.sin(A)*.082-.012],a:.032,b:.030,w:[[B.chest,.6],[B.neck,.4]]}}),{seg:9,up:[0,1,0],c:jc})}}
  if(o.belt)ring([[.905,.125,.101],[.908,.130,.106],[.935,.129,.105],[.938,.122,.099]],o.belt);
  // arms
  for(const s of[1,-1]){const ar=s>0?B.armL:B.armR,fo=s>0?B.foreL:B.foreR,ha=s>0?B.handL:B.handR,Y=1.245,aw=(o.armW??1)*Math.sqrt(f);const w=x=>x<.13?[[B.chest,1-ss(.07,.14,x)],[ar,ss(.07,.14,x)]]:x<.29?[[ar,1]]:x<.42?[[ar,1-ss(.29,.42,x)],[fo,ss(.29,.42,x)]]:[[fo,1]];
   const X=x=>s*(x+off*ss(.03,.11,x));const tube=(rows,c,k=0,se=16)=>b.loft(rows.map(r=>({p:[X(r[0]),Y+(r[3]||0),0],a:r[1]*aw,b:r[2]*aw,w:w(r[0]),t:[s,0,0],c:r[4]!=null?C(r[4]):c,k})),{seg:se});
   tube([[.10,.040,.044],[.16,.043,.043],[.24,.039,.040],[.33,.034,.035],[.39,.034,.034],[.47,.028,.028],[.545,.022,.020],[.565,.021,.019]],sk,0,14);
   const sl=o.sleeve??'long',jc=C(o.jacket??o.top??0xf2efe8);
   if(sl=='long'&&o.puff){const n=30;tube([[.070,.040,.050,.006],...[...Array(n+1)].map((_,i)=>{const x=lerp(.095,.525,i/n);return[x,lerp(.050,.040,i/n)+.017*Math.pow(Math.abs(Math.sin(i/n*Math.PI*7)),.55),lerp(.056,.041,i/n)+.017*Math.pow(Math.abs(Math.sin(i/n*Math.PI*7)),.55),-.002]}),[.530,.044,.044,0,mix3(jc,[.05,.06,.16],.30)],[.552,.043,.043,0,mix3(jc,[.05,.06,.16],.30)],[.553,.030,.030,0,mix3(jc,[0,0,0],.5)],[.51,.026,.026,0,mix3(jc,[0,0,0],.5)]],jc,0,18)}
   else if(sl=='long'){tube([[.070,.040,.050,.006],[.105,.053,.062,-.003],[.16,.054,.056],[.25,.049,.050],[.33,.046,.047],[.42,.044,.045],[.505,.041,.041],[.506,.0445,.0445,0,mix3(jc,[.05,.06,.16],.30)],[.540,.0445,.0445,0,mix3(jc,[.05,.06,.16],.30)],[.541,.034,.034,0,mix3(jc,[0,0,0],.5)],[.50,.028,.028,0,mix3(jc,[0,0,0],.5)]],jc,o.jacket&&!o.zip?.35:0,18)}
   else if(sl=='three'){tube([[.070,.037,.047,.006],[.105,.048,.057,-.003],[.16,.049,.052],[.25,.046,.047],[.34,.047,.047],[.43,.053,.052,-.004],[.431,.054,.053,-.004,o.hem??0xd9a53c],[.455,.056,.055,-.005,o.hem??0xd9a53c],[.456,.044,.044,-.004,mix3(jc,[0,0,0],.4)],[.42,.028,.028,0,mix3(jc,[0,0,0],.4)]],C(o.top),0,18)}
   else if(sl=='half'){tube([[.070,.038,.048,.006],[.105,.051,.060,-.003],[.16,.054,.056],[.225,.056,.056],[.226,.057,.057,0,o.trim??c2],[.24,.058,.058,0,o.trim??c2],[.241,.046,.046,0,mix3(c1,[0,0,0],.4)],[.20,.036,.036]],C(o.top??0xf2efe8),0,16)}
   if(o.bangles&&s>0)for(let i=0;i<4;i++)tube([[.500+i*.012,.026,.026],[.502+i*.012,.031,.031],[.507+i*.012,.031,.031],[.509+i*.012,.026,.026]],C(i%2?0xe23a34:0xe2b04a),1.2,12);
   if(o.watch&&s>0)tube([[.515,.025,.025],[.517,.030,.030],[.537,.029,.029],[.539,.024,.024]],C(0x2a2a36),0,12);
   if(o.wrist)tube([[.500,.026,.026],[.502,.032,.032],[.540,.030,.030],[.542,.024,.024]],C(o.wrist),0,12);
   // hand with fingers
   const gk=C(o.glove??o.skin??0xd9a077),hw=[[ha,1]],hx=x=>s*(x+off);b.loft([[.550,.020,.016],[.572,.029,.0165],[.600,.033,.0165],[.626,.031,.0145],[.640,.022,.010]].map(r=>({p:[hx(r[0]),Y,.002],a:r[1]*.66,b:r[2]*1.55,w:hw,t:[s,0,0]})),{seg:12,c:gk});for(let i=0;i<4;i++){const z=.027-i*.0165,l=[.050,.058,.054,.042][i];b.lock([hx(.625),Y+.002,z],[hx(.625+l*.6),Y+.002,z],[hx(.625+l),Y-.014,z*.92],.0092,.0092,gk,gk,{w:hw,n:4,pr:t=>1-.25*t})}b.lock([hx(.570),Y,.020],[hx(.600),Y+.003,.046],[hx(.634),Y-.004,.048],.0105,.0105,gk,gk,{w:hw,n:5,pr:t=>1-.25*t})}
  if(o.scarf){const c=C(o.scarf);for(const[r0,y,w_,h_,cc]of[[.078,1.290,.036,.034,c],[.070,1.326,.029,.030,mix3(c,[1,.55,.45],.14)]])b.loft([...Array(27)].map((_,i)=>{const A=i/26*Math.PI*2-Math.PI/2;return{p:[Math.cos(A)*r0,y-.020*Math.sin(A)+.007*Math.sin(A*3+y*9),Math.sin(A)*r0*.92+.004],a:w_,b:h_,c:cc,k:.55,w:[[B.chest,.6],[B.neck,.4]]}}),{seg:10,up:[0,1,0]});b.ball([0,1.30,-.082],[.038,.032,.030],c,[[B.chest,1]])}
  if(o.bag){b.loft([...Array(15)].map((_,i)=>{const t=i/14,x=lerp(-.10,.165,t),y=lerp(1.262,.86,t);return{p:[x,y,.125-.02*Math.abs(t-.4)],a:.016,b:.005,w:W(y)}}),{seg:6,up:[0,0,1],c:0x8a5636})}
  return b}
 snap(){Object.assign(this.pose,this.tg)}
 // two-bone arm IK: put a wrist at a world position (weight w), elbow leaning towards pole
 reach(side,tx,ty,tz,w=1,pole){const L=side=='L',a=this.b[L?'armL':'armR'],f=this.b[L?'foreL':'foreR'],h=this.b[L?'handL':'handR'],s=L?1:-1,K=this._ik||={S:V(),T:V(),D:V(),E:V(),P:V(),X:V(),Y:V(),Z:V(),m:new T.Matrix4,q:new T.Quaternion,p:new T.Quaternion,o:new T.Quaternion};
  a.getWorldPosition(K.S);const sc=this.g.scale.x,l1=f.position.length()*sc,l2=h.position.length()*sc;K.T.set(tx,ty,tz);K.D.copy(K.T).sub(K.S);let d=K.D.length();const mx=(l1+l2)*.995;if(d>mx)d=mx;K.D.normalize();const ca=(l1*l1+d*d-l2*l2)/(2*l1*d),al=Math.acos(Math.max(-1,Math.min(1,ca)));
  const y=this.g.rotation.y;if(pole)K.P.set(...pole);else K.P.set(Math.cos(y)*s*.5-Math.sin(y)*.6,-1,-Math.sin(y)*s*.5-Math.cos(y)*.6);K.P.addScaledVector(K.D,-K.P.dot(K.D)).normalize();K.E.copy(K.S).addScaledVector(K.D,Math.cos(al)*l1).addScaledVector(K.P,Math.sin(al)*l1);
  const aim=(b,from,to)=>{K.X.copy(to).sub(from).normalize().multiplyScalar(s);K.Z.copy(K.P).cross(K.X).normalize();if(K.Z.lengthSq()<.01)K.Z.set(0,0,1);K.Y.copy(K.Z).cross(K.X).normalize();K.m.makeBasis(K.X,K.Y,K.Z);K.q.setFromRotationMatrix(K.m);b.parent.getWorldQuaternion(K.p).invert();K.q.premultiply(K.p);b.quaternion.slerp(K.q,w);b.updateMatrixWorld(true)};aim(a,K.S,K.E);f.getWorldPosition(K.S);K.T.sub(K.S);K.T.normalize().multiplyScalar(l2).add(K.S);aim(f,K.S,K.T);}
 ink(v){for(const m of[this.mat,this.face,this.hm])m.uniforms.uInk.value=v}
 dis(v){for(const m of[this.mat,this.face,this.hm,this.om])m.uniforms.uDis.value=v}
 pos(b,o){return this.b[b].getWorldPosition(o||V())}
 kill(){const sc=this.g.parent;sc?.remove(this.g);for(const r of this.ropes){sc?.remove(r.m);r.geo.dispose()}this.g.traverse(m=>{if(m.isSkinnedMesh&&!this.o.key)m.geometry.dispose()})}
 // apply smoothed pose to bones
 update(dt,speed=0){const P=this.pose,Q=this.tg,k=1-Math.exp(-this.k*dt);for(const n of PK)P[n]+=(Q[n]-P[n])*k;const b=this.b;
  b.hips.position.y=b.hips.rest.y+P.hy;b.hips.rotation.set(P.hx,P.hr,P.hz);b.spine.rotation.set(P.sx,P.sy,P.sz);b.chest.rotation.set(P.cx,P.cy,P.cz);b.neck.rotation.set(P.nx*.4,P.ny*.4,P.nz*.4);b.head.rotation.set(P.nx*.6,P.ny*.6,P.nz*.6+P.ht);
  const H=Math.PI/2;b.armL.rotation.set(-P.Lf,P.Lt,-(H-P.Lo));b.foreL.rotation.set(0,-P.Lb,0);b.handL.rotation.set(P.Lhx,P.Lhy,P.Lhz);b.armR.rotation.set(-P.Rf,P.Rt,H-P.Ro);b.foreR.rotation.set(0,P.Rb,0);b.handR.rotation.set(P.Rhx,P.Rhy,P.Rhz);
  b.thighL.rotation.set(-P.lf,0,P.lo);b.shinL.rotation.set(P.lk,0,0);b.footL.rotation.set(P.la,0,0);b.thighR.rotation.set(-P.rf,0,-P.ro);b.shinR.rotation.set(P.rk,0,0);b.footR.rotation.set(P.ra,0,0);
  // coat panels follow the legs and the air
  const w=Math.sin(G.uTime.value*3.1)*.03+Math.min(speed*.055,.75);const S=this.sk||={f:0,b:0,l:0,r:0};S.f=damp(S.f,-Math.max(0,P.lf,P.rf)*.8-.02+w*.25,12,dt);S.b=damp(S.b,Math.max(0,-P.lf,-P.rf)*.75+.05+w,9,dt);S.l=damp(S.l,.05+Math.max(0,P.lo)*.5+w*.22,9,dt);S.r=damp(S.r,-.05-Math.max(0,P.ro)*.5-w*.22,9,dt);
  b.skF.rotation.x=S.f;b.skB.rotation.x=S.b;b.skL.rotation.set(S.b*.6+S.f*.3,0,S.l);b.skR.rotation.set(S.b*.6+S.f*.3,0,S.r);
  this.blink-=dt;let m=this.mood;if(this.talking){m=Math.sin(G.uTime.value*17)+Math.sin(G.uTime.value*11.3)>.2?'talk':(this.mood=='open'?'open':this.mood)}if(this.blink<.12&&(m=='open'||m=='talk'))m='blink';if(this.blink<0)this.blink=1.5+Math.random()*4;this.setMood(m);
  this.g.updateMatrixWorld(true);for(const r of this.ropes)r.update(dt)}
 set(o){Object.assign(this.tg,POSE,o)}
 show(v){this.g.visible=v;for(const r of this.ropes)r.m.visible=v}
 flash(v){for(const m of[this.mat,this.face,this.hm])m.uniforms.uFlash.value=v}
 idle(t,o={}){const s=Math.sin(t*1.7);const kn=this.o.kimono;this.set({hy:-.006+s*.004,sx:.02+s*.012,cx:-.02+s*.012,Lo:.17+s*.015,Ro:.17+s*.015,Lf:.02,Rf:.02,Lb:.28,Rb:.28,lo:kn?-.03:.07,ro:kn?-.03:.07,lf:.03,rf:-.03,ny:Math.sin(t*.37)*.25*(o.look??1),nx:Math.sin(t*.53)*.05,...o})}
}
const PI_=Math.PI;
// his helmet: one smooth shell, a slit of light that wraps around it, two pipes at the jaw and a violet crest
const helm=(b,w)=>{const L=(r,o)=>b.loft(r.map(r=>({p:[r[3]||0,r[0],r[4]??0],a:r[1],b:r[2],t:[0,1,0],...(o.a?{a0:o.a,a1:Math.PI-o.a}:{})})),{seg:o.s||30,c:o.c,k:o.k??1.2,w});
 L([[-.035,.070,.078,0,.004],[-.015,.104,.112,0,.006],[.03,.126,.140,0,.006],[.09,.139,.153],[.15,.145,.160,0,-.004],[.20,.140,.156,0,-.008],[.245,.120,.136,0,-.012],[.278,.082,.096,0,-.016],[.296,.036,.044,0,-.018],[.300,.004,.004,0,-.018]],{c:0x171a24});
 L([[.070,.146,.163],[.076,.151,.169],[.164,.156,.174,0,-.003],[.170,.150,.168,0,-.004]],{c:0x0b0d13,a:.10,s:22});
 L([[.104,.150,.170,0,.002],[.108,.158,.177,0,.001],[.128,.159,.178],[.132,.151,.171]],{c:[.34,1.7,.74],k:3,a:.22,s:22});for(const y of[.085,.150])L([[y,.150,.170],[y+.002,.156,.1745],[y+.005,.150,.170]],{c:[.14,.62,.32],k:3,a:.42,s:18});
 L([[-.030,.090,.118,0,.010],[.0,.112,.140,0,.010],[.050,.132,.158,0,.006],[.054,.120,.146,0,.006]],{c:0x2b3040,a:.55,s:16});for(let i=-2;i<=2;i++)L([[-.012,.004,.004,i*.020,.150-Math.abs(i)*.006],[.036,.004,.004,i*.024,.163-Math.abs(i)*.007]],{c:[.20,1.0,.45],k:3,s:5});
 for(const s of[-1,1]){L([[.06,.018,.030,s*.140,-.03],[.075,.026,.044,s*.146,-.03],[.150,.026,.044,s*.150,-.03],[.165,.016,.028,s*.146,-.03]],{c:0x3a3f52,s:12});L([[.090,.010,.016,s*.172,-.03],[.135,.010,.016,s*.174,-.03]],{c:[.62,.26,1.15],k:3,s:8})}
 b.loft([[.10,.166],[.03,.210],[-.05,.196],[-.11,.140],[-.14,.09]].map(r=>({p:[0,r[1]+.080-(r[0]<-.05?.02:0),r[0]],a:.012,b:.030,t:[0,0,-1]})),{seg:8,c:0x6a3a9a,k:1.2,w})};
function hatGeo(o){const b=new Body;const w=[[0,1]],c=C(o.hatC??0xf4efe4),dk=mix3(c,[.03,.02,.08],.3);
 if(o.hat=='band')b.loft([[.150,.123,.135],[.152,.130,.142],[.182,.131,.143],[.185,.123,.135]].map(r=>({p:[0,r[0],-.006],a:r[1],b:r[2],t:[0,1,0]})),{seg:26,c,w});
 if(o.hat=='hood'){b.loft([[-.02,.120,.118,-.035],[.05,.142,.142,-.026],[.13,.154,.160,-.016],[.20,.150,.158,-.014],[.26,.118,.126,-.018],[.30,.066,.072,-.024],[.318,.004,.004,-.03]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0],...(r[0]<.24?{a0:Math.PI*.82-.18*ss(.2,.0,r[0]),a1:Math.PI*2.18+.18*ss(.2,.0,r[0])}:{a0:Math.PI*.5,a1:Math.PI*2.5})})),{seg:28,c,w});b.loft([...Array(17)].map((_,i)=>{const A=lerp(-.62,Math.PI+.62,i/16);return{p:[Math.cos(A)*.148,.135+Math.sin(A)*.130,.070-.02*Math.sin(A)],a:.015,b:.015}}),{seg:7,up:[0,0,1],c:dk,w})}
 if(o.hat=='beanie'){const cr=mix3(c,[1,1,1],.35);b.loft([...Array(12)].map((_,i)=>{const t=i/11,y=.178+t*.050;return{p:[0,y,-.008],a:.138+.006*Math.sin(t*PI_)+(i%2)*.0,b:.150+.006*Math.sin(t*PI_),t:[0,1,0],f:A=>1+.022*Math.sign(Math.sin(A*26))}}),{seg:104,c:dk,w});b.loft([[.222,.136,.148],[.255,.128,.139],[.285,.106,.115],[.310,.068,.074],[.324,.004,.004]].map((r,i)=>({p:[0,r[0],-.010],a:r[1],b:r[2],t:[0,1,0],f:A=>1+.012*Math.sin(A*30),c:i==1?cr:c})),{seg:60,c,w});for(let i=0;i<30;i++){const a=i*2.4,q=Math.acos(1-2*(i+.5)/30),d=[Math.sin(q)*Math.cos(a),Math.cos(q),Math.sin(q)*Math.sin(a)];b.lock([d[0]*.01,.345+d[1]*.01,-.012+d[2]*.01],[d[0]*.030,.345+d[1]*.030,-.012+d[2]*.030],[d[0]*.046,.340+d[1]*.046,-.012+d[2]*.046],.018,.018,cr,cr,{n:4,seg:5,pr:t=>1-.5*t})}}
 if(o.hat=='cap'){b.loft([[.165,.128,.140],[.21,.126,.138],[.26,.100,.110],[.292,.05,.056],[.300,.004,.004]].map(r=>({p:[0,r[0],-.006],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,c,w});b.loft([[.10,.10,.012,.186],[.165,.092,.010,.180],[.215,.062,.008,.168],[.232,.02,.006,.160]].map(r=>({p:[0,r[3],r[0]],a:r[1],b:r[2],t:[0,0,1]})),{seg:14,up:[0,1,0],c:dk,w})}
 if(o.hat=='sun'){b.loft([[.178,.27,.27],[.183,.272,.272],[.205,.16,.17],[.26,.120,.128],[.30,.07,.075],[.312,.004,.004]].map(r=>({p:[0,r[0],-.006],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,c,w});b.loft([[.177,.268,.268],[.20,.125,.135]].map(r=>({p:[0,r[0],-.006],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,c:dk,w});b.loft([[.205,.152,.162],[.232,.140,.150]].map(r=>({p:[0,r[0],-.006],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,c:C(o.hatB??0x7a2a22),w})}
 if(o.jhumka)for(const s of[-1,1]){b.ball([s*.124,.060,.004],.008,0xe2b04a,w,{n:4,seg:6,k:1.2});b.loft([[.050,.004],[.040,.013],[.026,.017],[.024,.004]].map(r=>({p:[s*.126,r[0],.004],a:r[1],b:r[1],t:[0,1,0]})),{seg:8,c:0xe2b04a,k:1.2,w})}
 if(o.helm)helm(b,w);else if(o.visor){b.loft([[-.01,.118,.122],[.06,.138,.146],[.14,.146,.156],[.21,.138,.148],[.27,.100,.108],[.302,.004,.004]].map(r=>({p:[0,r[0],-.002],a:r[1],b:r[2],t:[0,1,0]})),{seg:26,c:0x14161c,k:1.2,w});b.loft([[.055,.118,.145],[.10,.130,.158],[.16,.132,.162],[.205,.120,.150]].map(r=>({p:[0,r[0],.004],a:r[1],b:r[2],t:[0,1,0],a0:.34,a1:Math.PI-.34})),{seg:18,c:[.30,1.5,.60],k:3,w})}
 return b.geo({rigid:1})}
// verlet rope drawn as a flattened tube (scarf, ponytail, whiskers)
export const LGl=o=>o.legs=='lungi';
class Rope{
 constructor(scene,o){this.o=o;const n=this.n=o.n,sg=this.sg=8;this.q=[...Array(n)].map((_,i)=>V(0,-i*o.len/(n-1),0));this.l=this.q.map(v=>v.clone());this.init=false;const g=this.geo=new T.BufferGeometry;const N=n*(sg+1);this.P=new Float32Array(N*3);this.N=new Float32Array(N*3);const c=[],u=[],ix=[];
  for(let i=0;i<n;i++){const t=i/(n-1);let col=mix3(C(o.c0),C(o.c1),t);if(o.tip!=null&&(i==n-1||i==n-3))col=C(o.tip);for(let k=0;k<=sg;k++){c.push(...col,0);u.push(k/sg,t)}}for(let i=0;i<n-1;i++)for(let k=0;k<sg;k++){const a=i*(sg+1)+k,d=a+sg+1;ix.push(a,a+1,d,a+1,d+1,d)}
  g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('normal',new T.BufferAttribute(this.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('aCol',new T.Float32BufferAttribute(c,4));g.setIndex(ix);this.m=new T.Mesh(g,o.mat);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;scene.add(this.m);this.side=V(1,0,0)}
 update(dt){const o=this.o,q=this.q,l=this.l,n=this.n,sc=o.own?.g.scale.x??1,seg=o.len/(n-1)*sc;dt=Math.min(dt,.04);const a=(this.A||=V());o.a.getWorldPosition(a);if(!this.init||a.distanceToSquared(q[0])>9){const d=(this.D||=V()).set(0,-1,0);q.forEach((v,i)=>{v.copy(a).addScaledVector(d,i*seg);l[i].copy(v)});this.init=true}
  const t=G.uTime.value,W=G.uWind.value,wd=(o.wind||1)*W.z;const yaw=o.own?.g.rotation.y??0,bx=-Math.sin(yaw)*o.back,bz=-Math.cos(yaw)*o.back;const h=(this.H||=V());
  const st=Math.max(1,Math.round(dt/.012)),s=dt/st;if(s>0)for(let e=0;e<st;e++){const dd=s*s;q[0].copy(a);for(let i=1;i<n;i++){const v=q[i],p=l[i];const w=Math.sin(t*4.1+i*.8+(o.ph||0))*1.6+Math.sin(t*7.3+i*1.3)*.8;h.copy(v).sub(p).multiplyScalar(.965);p.copy(v);v.add(h);v.x+=(W.x*wd*2.2+bx+W.y*w*wd)*dd;v.z+=(W.y*wd*2.2+bz-W.x*w*wd)*dd;v.y+=(-o.grav+w*.55*wd)*dd}
   for(let it=0;it<3;it++){for(let i=1;i<n;i++){h.copy(q[i]).sub(q[i-1]);const L=h.length()||1e-5;h.multiplyScalar((L-seg)/L);if(i==1)q[i].sub(h);else{q[i].addScaledVector(h,-.5);q[i-1].addScaledVector(h,.5)}}q[0].copy(a)}
   if(o.own){const p=o.own.g.position,r=.155*sc;for(let i=2;i<n;i++){const v=q[i],dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz);if(v.y>p.y+.1&&v.y<p.y+1.32*sc&&d<r){const k=r/(d||1e-4);v.x=p.x+dx*k;v.z=p.z+dz*k}if(v.y<p.y+.04)v.y=p.y+.04}}}
  const T_=(this.T1||=V()),S=(this.S1||=V()),U=(this.U1||=V()),sg=this.sg;const R=this.side.set(Math.cos(yaw),0,-Math.sin(yaw));
  for(let i=0;i<n;i++){T_.copy(q[Math.min(n-1,i+1)]).sub(q[Math.max(0,i-1)]).normalize();S.copy(R).addScaledVector(T_,-R.dot(T_)).normalize();const tw=o.th<.02?Math.sin(t*2.3+i*.55+(o.ph||0))*.55*i/n:0;U.copy(T_).cross(S);if(tw){S.multiplyScalar(Math.cos(tw)).addScaledVector(U,Math.sin(tw));U.copy(T_).cross(S)}const pr=o.pr(i/(n-1))*sc,w=o.w*pr,th=o.th*pr;for(let k=0;k<=sg;k++){const A=k/sg*6.2832,c=Math.cos(A),z=Math.sin(A),j=(i*(sg+1)+k)*3;for(const[e,f]of[[0,'x'],[1,'y'],[2,'z']]){this.P[j+e]=q[i][f]+S[f]*c*w+U[f]*z*th;this.N[j+e]=S[f]*c*th/w+U[f]*z}const L=Math.hypot(this.N[j],this.N[j+1],this.N[j+2])||1;this.N[j]/=L;this.N[j+1]/=L;this.N[j+2]/=L}}
  this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true}
}
// ---------- the cast
export const ASH={sh:1.17,scale:1.12,head:.98,male:1,skin:0xe0a884,hair:0xe9c06a,tip:0xf7dc97,brow:0xb98a45,eye:0x3f7fc4,eye2:0x9fd4f0,style:'short',top:0xf4f0e8,trim:0xe6dfd2,jacket:0x3f6fa8,pants:0x4a5068,denim:.0,belt:0x5a3a2a,shoes:0xf3f1ec,sleeve:'long',watch:1,blush:.16,seed:5,line:.0034};
export const ANA={fem:1,sh:.94,scale:1.045,head:1.0,skin:0xd69a74,hair:0x7a1f38,tip:0xa83a4c,brow:0x5a1a2a,eye:0x9a5a2c,eye2:0xf0b860,lash:0x2a1018,style:'long',side:.02,top:0xf7f3ea,trim:0xd9a53c,hem:0xc98f2e,kurta:1,long:.43,pants:0x3f5a8c,shoes:0xb8432f,sole:0xf0e6d6,sleeve:'three',scarf:0xe0262e,bangles:1,jhumka:1,blush:.30,seed:9,armW:.9,legW:.94,line:.0030};
// the same two people, dressed for minus fifteen
export const ASH_S={...ASH,top:0xe9e2d4,jacket:0xd9652b,puff2:0x2f4a6a,puff:1,zip:1,hood:1,jLen:.85,pants:0x2f3548,shoes:0x6a4630,sole:0x2a2228,hat:'beanie',hatC:0x2f6f7c,glove:0x2a2c38,watch:0};
export const ANA_S={...ANA,kurta:0,top:0xf2e6d2,jacket:0xf3e4c6,puff2:0x2f8a80,puff:1,zip:1,hood:1,jLen:.82,sleeve:'long',pants:0x4a2f4a,legs:'jeans',shoes:0xb8432f,sole:0xf0e6d6,hat:'beanie',hatC:0xf0b440,glove:0xb8342f,bangles:0};
// and for a city that remembers bronze
export const ASH_H={...ASH,top:0x24507a,trim:0xe8b860,jacket:undefined,sleeve:'half',kurta:1,long:.30,pants:0xe6d8bc,legs:'plain',belt:0x6a3a22,shoes:0x6a4630,sole:0x3a2620,watch:0};
export const ANA_H={...ANA,top:0x9a2636,trim:0xe8b860,hem:0xe8b860,sleeve:'half',long:.40,pants:0xe6d8bc,legs:'plain',shoes:0x6a4630,sole:0x3a2620};
export const KYLIAN={sh:1.24,scale:1.22,head:.98,male:1,skin:0x2a2a33,hair:0x101014,style:'bald',visor:1,helm:1,top:0x1a1d26,trim:0x2f9a5a,jacket:0x1c1a28,zip:1,jLen:.62,pants:0x15161e,legs:'plain',belt:0x6a3a9a,shoes:0x101014,sole:0x1a1d26,plain:1,line:.0034};
export const CHAI={sh:1.08,scale:1.06,head:1,male:1,skin:0xb87a52,hair:0xd9d4cc,brow:0xcfc9c0,style:'short',eye:0x5a3a24,top:0xe9dcc0,sleeve:'half',pants:0x5c6f7a,legs:'lungi',belly:1.25,shoes:0x6a4630,plain:1,trim:0xd9c9a4,seed:4};
export const LOOKS={}; for(const[k,v]of Object.entries({
 snatch:{sh:1.05,scale:1.05,male:1,skin:0xb98058,hair:0x1c1820,style:'short',top:0x3a3f4c,jacket:0x4a4f3a,zip:1,hood:1,hat:'hood',hatC:0x4a4f3a,mask:0xb8432f,pants:0x2f3240,legs:'plain',shoes:0xd2602f,eye:0x5a3a24,brow:0x1c1820,lite:1},
 jogger:{sh:1.12,scale:1.10,male:1,skin:0x8a8492,hair:0x1c1820,style:'short',tank:1,top:0xe58a2a,trim:0xf4e6c8,sleeve:'none',pants:0x2f4f7a,legs:'shorts',hat:'band',hatC:0xf4e6c8,shoes:0x5fc4d0,wrist:0xf4e6c8,lite:1},
 joggerF:{fem:1,sh:.96,scale:1.03,skin:0x938896,hair:0x201822,style:'pony',tie:0xe2b04a,ponyLen:.36,lite:1,tank:1,top:0xc43a6a,trim:0xf4e6c8,sleeve:'none',pants:0x2a2a40,legs:'plain',stripe:0xf4e6c8,shoes:0xf4c542},
 seller:{sh:1.02,scale:1.12,male:1,skin:0x857f90,hair:0xcfc9d4,style:'short',top:0xd9c9a4,sleeve:'long',trim:0xb8432f,pants:0x6a4aa0,legs:'lungi',hat:'sun',hatC:0xd9b46a,hatB:0x6a4aa0,shoes:0x4a3a34,plain:1,legW:.9,armW:.85,lite:1},
 gardener:{sh:1.5,scale:2.25,head:.80,fat:1.22,belly:1.3,male:1,skin:0x7d7868,hair:0x3a4438,style:'short',top:0x59694a,trim:0x8a8a58,sleeve:'half',pants:0x5a4a38,legs:'plain',hat:'sun',hatC:0xa88a4a,hatB:0x3a5a3a,shoes:0x3a3228,plain:1,armW:1.45,legW:1.25,belt:0x4a3626,wrist:0x3a4a34,lite:1,line:.006},
 maali:{sh:1.05,scale:1.05,male:1,skin:0xa87048,hair:0xcfcac4,brow:0xbfb9b0,style:'short',eye:0x4a3020,top:0x6f7f5a,trim:0x9a9a68,sleeve:'half',pants:0x6a5844,legs:'plain',shoes:0x4a3a30,plain:1,seed:4,lite:1}
,
 commuter:{sh:1.08,scale:1.08,male:1,skin:0x8a8492,hair:0x1c1820,style:'short',top:0xdfe4ea,trim:0x8fa0b4,sleeve:'long',belt:0x2a2028,pants:0x39405a,legs:'plain',shoes:0x2a2028,watch:1,lite:1},
 commuterF:{fem:1,sh:.96,scale:1.03,skin:0x938896,hair:0x201822,style:'pony',tie:0xd2382f,ponyLen:.34,lite:1,kurta:1,long:.36,top:0x2f7f8c,trim:0xe2b04a,sleeve:'three',pants:0xe9dcc0,legs:'plain',shoes:0x6a3a2e},
 guard:{sh:1.14,scale:1.09,male:1,skin:0xa87048,hair:0x1c1820,brow:0x1c1820,eye:0x3a2a20,style:'short',top:0x23303f,trim:0x2f9a5a,jacket:0x2b3442,zip:1,pants:0x1f242e,legs:'plain',belt:0x15161c,shoes:0x15161c,hat:'band',hatC:0x2f9a5a,wrist:0x2f9a5a,lite:1},
 riot:{sh:1.32,scale:1.18,male:1,skin:0x3a3f4c,hair:0x1c1820,style:'bald',visor:1,top:0x2b3442,trim:0xe5a62e,jacket:0x20262f,zip:1,pants:0x1f242e,legs:'plain',belt:0xe5a62e,shoes:0x15161c,plain:1,armW:1.25,legW:1.15,lite:1},
 manager:{sh:1.42,scale:1.92,head:.84,fat:1.12,belly:1.35,male:1,skin:0x9a8d80,hair:0x2a2628,brow:0x2a2628,style:'short',top:0xf0ece4,trim:0xb8432f,jacket:0x3a3f5c,jLen:.6,pants:0x3a3f5c,legs:'plain',belt:0x2a1c18,shoes:0x1f1a1c,sleeve:'long',watch:1,armW:1.2,legW:1.1,lite:1,line:.005},
 chotu:{sh:.98,scale:1.0,male:1,skin:0xa06a44,hair:0x1c1820,brow:0x1c1820,eye:0x3a2416,style:'short',top:0xe58a2a,trim:0xf4e6c8,sleeve:'half',pants:0x3f5a8c,legs:'plain',shoes:0xf3f1ec,lite:1,seed:6},
 aunty:{fem:1,sh:1.0,scale:1.0,skin:0xb07a52,hair:0x3a3438,style:'pony',tie:0xe2b04a,ponyLen:.30,lite:1,kurta:1,long:.46,top:0x6a4aa0,trim:0xe2b04a,sleeve:'three',pants:0xe9dcc0,legs:'plain',shoes:0x6a3a2e}
,
 trek:{sh:1.12,scale:1.08,male:1,skin:0x8fa6bc,hair:0xcfe2ee,brow:0xcfe2ee,style:'short',top:0x9fb4c4,jacket:0xa8553c,puff2:0x59646f,puff:1,zip:1,hood:1,jLen:.85,pants:0x3a4354,legs:'plain',shoes:0x4a3a30,hat:'beanie',hatC:0x7f97a8,glove:0x6f8494,lite:1},
 trekF:{fem:1,sh:.98,scale:1.03,skin:0x9ab0c4,hair:0xd6e6f0,brow:0xd6e6f0,style:'pony',tie:0x6fe0ff,ponyLen:.34,top:0x9fb4c4,jacket:0x3f7f8c,puff2:0x8f9fae,puff:1,zip:1,hood:1,jLen:.82,pants:0x44405a,legs:'plain',shoes:0x4a3a30,glove:0x6f8494,lite:1},
 frost:{sh:1.16,scale:1.09,male:1,skin:0xb0805c,hair:0x1c1820,style:'bald',mask:0x20262f,top:0xdfe6ee,trim:0x6fe0ff,jacket:0xdde5ee,puff2:0x9fb0c0,puff:1,zip:1,hood:1,pants:0xc3cedb,legs:'plain',belt:0x2a2c38,shoes:0x2a2c38,glove:0x20262f,hat:'hood',hatC:0xdde5ee,lite:1},
 brute:{sh:1.38,scale:1.24,male:1,skin:0x3a3f4c,hair:0x1c1820,style:'bald',visor:1,top:0xc3cedb,trim:0x6fe0ff,jacket:0xb8c6d4,puff2:0x59646f,puff:1,zip:1,pants:0x59646f,legs:'plain',belt:0x20262f,shoes:0x20262f,glove:0x20262f,plain:1,armW:1.3,legW:1.2,lite:1},
 skier:{sh:1.12,scale:1.06,male:1,skin:0xb0805c,hair:0x1c1820,style:'bald',mask:0x2f9a5a,top:0x23303f,trim:0x2f9a5a,jacket:0x23303f,zip:1,hood:1,pants:0x1f242e,legs:'plain',shoes:0x15161c,glove:0x15161c,hat:'hood',hatC:0x23303f,lite:1},
 lama:{sh:1.02,scale:1.02,male:1,skin:0xb07a52,hair:0xcfcac4,brow:0xd9d4cc,style:'bald',eye:0x3a2416,top:0xd98a2a,trim:0x8a2a24,kurta:1,long:.62,sleeve:'long',pants:0x8a2a24,legs:'plain',shoes:0x5a3222,scarf:0x8a2a24,scarfTip:0xd98a2a,seed:11},
 boatman:{sh:1.04,scale:1.0,male:1,skin:0xc08a62,hair:0xe6e2dc,brow:0xe0dbd4,style:'short',eye:0x5a6a50,top:0x7a5a40,trim:0x5a4030,kurta:1,long:.52,sleeve:'long',pants:0x4a4a52,legs:'plain',shoes:0x3a2a22,hat:'beanie',hatC:0xe9dcc0,lite:1,seed:12},
 meera:{fem:1,sh:.93,scale:1.03,skin:0xbcd6e6,hair:0xeef4fa,tip:0xffffff,brow:0xcfe0ec,eye:0x59c8e8,eye2:0xd6f6ff,lash:0x7f98b0,style:'long',side:.02,top:0xf4f8fc,trim:0x9fd8ee,hem:0x7fc4e0,kurta:1,long:.56,sleeve:'long',pants:0xdfeaf4,shoes:0xcfe0ec,scarf:0xe6f2fa,scarfTip:0x8fd8f0,seed:21,line:.0030},
 kyl:{sh:1.22,scale:1.14,male:1,skin:0x2a2e3a,hair:0x15161c,style:'bald',visor:1,helm:1,top:0x1f2430,trim:0x46ff8c,jacket:0x262c3a,zip:1,jLen:.9,pants:0x1a1e28,legs:'plain',belt:0x6a3a9a,shoes:0x12141a,glove:0x3a2a5a,seed:31}
}))LOOKS[k]={...v,key:k};
