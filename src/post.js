// Ink lines, bloom, sun shafts, grading and anti-aliasing.
import*as T from'three';import{G}from'./gl.js';
const VS='out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const M=(fs,u)=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:u,vertexShader:VS,fragmentShader:'in vec2 v;layout(location=0) out vec4 o;'+fs,depthTest:false,depthWrite:false,blending:T.NoBlending});
const u=x=>({value:x});
export class Post{
 constructor(r){this.r=r;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));this.q=new T.Mesh(g);this.q.frustumCulled=false;this.s=new T.Scene;this.s.add(this.q);this.c=new T.Camera;
 this.opt={bloom:1,rays:1,lines:1};
 this.mEdge=M(`uniform sampler2D tC,tN,tD;uniform vec2 px;uniform float near,far,lines,th,ao;uniform sampler2D tO;
 float D(vec2 p){return texture(tD,p).r;}
 void main(){vec3 c=texture(tC,v).rgb;vec4 n=texture(tN,v);float d=D(v);
 if(lines>0.){vec2 e=px*th;float a=D(v+vec2(e.x,0.)),b=D(v-vec2(e.x,0.)),f=D(v+vec2(0.,e.y)),g=D(v-vec2(0.,e.y));
 vec4 n1=texture(tN,v+vec2(e.x,0.)),n2=texture(tN,v-vec2(e.x,0.)),n3=texture(tN,v+vec2(0.,e.y)),n4=texture(tN,v-vec2(0.,e.y));
 float mx=max(max(n1.a,n2.a),max(n3.a,n4.a));float str=max(n.a,0.)*step(.01,mx+n.a);
 float inv=max(1.-d,1e-6);float lap=max(abs(a+b-2.*d),abs(f+g-2.*d))/inv;
 float de=smoothstep(.035,.09,lap);
 vec3 dn=abs(n1.rgb-n.rgb)*step(.05,n1.a)+abs(n2.rgb-n.rgb)*step(.05,n2.a)+abs(n3.rgb-n.rgb)*step(.05,n3.a)+abs(n4.rgb-n.rgb)*step(.05,n4.a);
 float ne=smoothstep(.55,1.0,dot(dn,vec3(1.)));
 float z=near*far/(far-d*(far-near));
 float k=max(de*max(str,mx*.9),ne*str)*lines*mix(1.,.0,smoothstep(30.,260.,z));
 c=mix(c,c*c*vec3(.42,.30,.42)+c*vec3(.10,.07,.13),clamp(k,0.,1.)*.52);}
 if(ao>0.)c*=mix(1.,texture(tO,v).r,ao);
 o=vec4(c,step(.99999,d));}`,{tC:u(),tN:u(),tD:u(),px:u(new T.Vector2),near:u(.2),far:u(1),lines:u(1),th:u(1),ao:u(1),tO:u()});
 // contact shade: how far a surface sits behind the line between two opposite neighbours. Depth is linear on a plane, so flat ground stays clean
 this.mAO=M(`uniform sampler2D tD;uniform vec2 pr;uniform float near,far;float Z(float d){return near*far/(far-d*(far-near));}
 void main(){float d=texture(tD,v).r;if(d>.99999){o=vec4(1.);return;}float z=Z(d),k=z*z/near;if(z>140.){o=vec4(1.);return;}vec2 g=mod(gl_FragCoord.xy,4.);float rn=fract((g.x+g.y*4.)*.4375+g.y*.13)*.5236,O=0.;
 for(int i=0;i<6;i++){float an=rn+float(i)*.5236,rr=mix(.16,1.25,fract(float(i)*.618+rn*1.9));vec2 q=vec2(cos(an),sin(an))*min(pr*rr/z,vec2(.18));float a=texture(tD,v+q).r,b=texture(tD,v-q).r;float A=(d-a)*k,B=(d-b)*k;if(abs(A)>rr*2.2)A=min(-B,0.);if(abs(B)>rr*2.2)B=min(-A,0.);O+=clamp((A+B)/rr*.9-.03,0.,1.);}
 o=vec4(1.-min(O/3.2,.82)*smoothstep(140.,60.,z));}`,{tD:u(),pr:u(new T.Vector2),near:u(.2),far:u(1)});
 this.mBl=M(`uniform sampler2D t,tD;uniform vec2 px;uniform float near,far;float Z(float d){return near*far/(far-d*(far-near));}void main(){float z=Z(texture(tD,v).r),s=0.,w=0.;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){vec2 q=v+(vec2(i,j)+.5)*px;float e=1./(.02+abs(Z(texture(tD,q).r)-z)/z*8.);s+=texture(t,q).r*e;w+=e;}o=vec4(s/w);}`,{t:u(),tD:u(),px:u(new T.Vector2),near:u(.2),far:u(1)});
 this.mPre=M(`uniform sampler2D t;uniform vec2 px;uniform float nt;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)*2.-1.;c+=min(texture(t,v+q*px).rgb,vec3(4.));}c*=.25;float l=max(c.r,max(c.g,c.b));float th=mix(.98,.62,nt);o=vec4(c*smoothstep(th,th+.45,l),1.);}`,{t:u(),px:u(new T.Vector2),nt:G.uNight});
 this.mDown=M(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,v).rgb*4.;for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)*2.-1.;c+=texture(t,v+q*px).rgb;}o=vec4(c/8.,1.);}`,{t:u(),px:u(new T.Vector2)});
 this.mUp=M(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)*2.-1.;c+=texture(t,v+q*px*.5).rgb*2.;c+=texture(t,v+vec2(i<2?q.x:0.,i<2?0.:q.x)*px).rgb;}o=vec4(texture(b,v).rgb+c/12.*.85,1.);}`,{t:u(),b:u(),px:u(new T.Vector2)});
 this.mRay=M(`uniform sampler2D t;uniform vec2 sun;uniform float asp,on;void main(){vec2 d=(sun-v)/22.;vec2 p=v+d*fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);float a=0.,w=1.;for(int i=0;i<22;i++){a+=texture(t,clamp(p,0.,1.)).a*w;p+=d;w*=.94;}vec2 q=(v-sun)*vec2(asp,1.);o=vec4(a/14.*exp(-dot(q,q)*1.6)*on);}`,{t:u(),sun:u(new T.Vector2),asp:u(1),on:u(0)});
 this.mFin=M(`uniform sampler2D t,b,ry;uniform vec2 px,sun;uniform vec3 uFogSun;uniform float uBlk,uNight,uGold,bl,rays,vig,fade,sat,asp,flare,hurt,frost,uTime,speed;uniform vec3 fadeC;
 float frH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
 float frN(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);float r=mix(mix(frH(i),frH(i+vec2(1.,0.)),f.x),mix(frH(i+vec2(0.,1.)),frH(i+1.),f.x),f.y);return 1.-abs(r*2.-1.);}
 float L(vec3 c){return dot(min(c,vec3(1.3)),vec3(.299,.587,.114));}
 void main(){vec3 m=texture(t,v).rgb;float lm=L(m);
 float a=L(texture(t,v+vec2(-px.x,-px.y)).rgb),bb=L(texture(t,v+vec2(px.x,-px.y)).rgb),c1=L(texture(t,v+vec2(-px.x,px.y)).rgb),d=L(texture(t,v+px).rgb);
 float mn=min(lm,min(min(a,bb),min(c1,d))),mx=max(lm,max(max(a,bb),max(c1,d)));
 if(mx-mn>max(.045,mx*.11)){vec2 dir=vec2(-((a+bb)-(c1+d)),(a+c1)-(bb+d));float rd=max((a+bb+c1+d)*.03125,.0078);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+rd),-8.,8.)*px;
 vec3 r1=.5*(texture(t,v-dir*.1667).rgb+texture(t,v+dir*.1667).rgb);vec3 r2=r1*.5+.25*(texture(t,v-dir*.5).rgb+texture(t,v+dir*.5).rgb);float l2=L(r2);m=(l2<mn||l2>mx)?r1:r2;}
 vec3 c=m+texture(b,v).rgb*bl*mix(.42,.75,uNight);
 float r=texture(ry,v).r;c+=r*uFogSun*rays*.34;
 // anamorphic-free anime flare: soft ghosts
 if(flare>0.){vec2 s=sun-.5;for(int i=1;i<5;i++){float fi=float(i);vec2 p=(v-.5+s*(fi*.42-.35))*vec2(asp,1.);float R=.02+.018*fi;c+=smoothstep(R,R*.86,length(p))*flare*.05*vec3(1.,.7+.1*fi,.6+.1*fi);}}
 // soft shoulder, grade
 c=mix(c,1.-exp(-c*1.25)*1.0,smoothstep(.8,1.6,max(c.r,max(c.g,c.b))));
 float l=dot(c,vec3(.3,.58,.12));c=mix(vec3(l),c,sat*(.97+.06*uGold));
 c=mix(c,c*c*(3.-2.*c),.30);c+=vec3(.016,.006,.03)*(1.-l);
 vec2 q=v-.5;float vg=dot(q,q);{vec2 g=floor(gl_FragCoord.xy*.7);float pa=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5)*.5+fract(sin(dot(floor(g*.31),vec2(39.3,11.1)))*23421.6)*.5;c*=mix(1.,.93+.12*pa,uBlk*.8+.12);}c*=1.-(vig+uBlk*.45)*vg*.75;c=mix(c,vec3(.75,.08,.16),hurt*smoothstep(.12,.5,vg)*.75);
 if(speed>0.){float an=atan(q.y,q.x*asp);float s=fract(sin(floor(an*42.)*12.3+floor(uTime*14.))*4375.);c+=speed*step(.86,s)*smoothstep(.16,.42,vg)*.28;}
 if(frost>0.){vec2 fp=q*vec2(asp,1.);vec2 g=abs(q)*2.;float e=max(g.x,g.y);float n=frN(fp*7.)*.5+frN(fp*17.)*.3+frN(fp*41.)*.2;float k=smoothstep(1.12-frost*.62,1.18-frost*.25,e+(n-.5)*.55);c=mix(c,vec3(.80,.90,1.02)*(.75+.5*n),k*.82*min(1.,frost*7.));}
 c=mix(c,fadeC,fade);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;o=vec4(c,1.);}`,{t:u(),b:u(),ry:u(),px:u(new T.Vector2),sun:u(new T.Vector2),uFogSun:G.uFogSun,uNight:G.uNight,uGold:G.uGold,uBlk:G.uBlk,uTime:G.uTime,bl:u(1),rays:u(1),vig:u(.55),fade:u(0),fadeC:u(new T.Vector3(1,1,1)),sat:u(1),asp:u(1),flare:u(0),hurt:u(0),frost:u(0),speed:u(0)});
 }
 size(w,h){this.w=w;this.h=h;for(const k of['A','E','ray'])this[k]?.dispose();this.B?.forEach(x=>x.dispose());
 const o={type:T.HalfFloatType,magFilter:T.LinearFilter,minFilter:T.LinearFilter,depthBuffer:false};
 this.A=new T.WebGLRenderTarget(w,h,{...o,count:2,depthBuffer:true});this.A.textures[1].type=T.UnsignedByteType;this.A.textures[1].minFilter=this.A.textures[1].magFilter=T.NearestFilter;
 this.A.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 this.E=new T.WebGLRenderTarget(w,h,o);this.B=[];let a=w>>1,b=h>>1;for(let i=0;i<6&&b>6;i++){this.B.push(new T.WebGLRenderTarget(a,b,o));this.B[i].up=new T.WebGLRenderTarget(a,b,o);a>>=1;b>>=1}
 this.O?.forEach(x=>x.dispose());this.O=[0,1].map(()=>new T.WebGLRenderTarget(w>>1,h>>1,{depthBuffer:false}));this.ray=new T.WebGLRenderTarget(w>>2,h>>2,{depthBuffer:false})}
 pass(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.s,this.c)}
 render(scene,cam,sunNDC,sunVis){const r=this.r,B=this.B;r.setRenderTarget(this.A);r.render(scene,cam);r.info.last={calls:r.info.render.calls,tris:r.info.render.triangles};
 const sm=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
 let U;if((this.opt.ao??.8)>0){U=this.mAO.uniforms;U.tD.value=this.A.depthTexture;U.near.value=cam.near;U.far.value=cam.far;U.pr.value.set(.5*cam.projectionMatrix.elements[0],.5*cam.projectionMatrix.elements[5]);this.pass(this.mAO,this.O[0]);U=this.mBl.uniforms;U.t.value=this.O[0].texture;U.tD.value=this.A.depthTexture;U.near.value=cam.near;U.far.value=cam.far;U.px.value.set(2/this.w,2/this.h);this.pass(this.mBl,this.O[1])}
 U=this.mEdge.uniforms;U.tC.value=this.A.textures[0];U.tN.value=this.A.textures[1];U.tD.value=this.A.depthTexture;U.px.value.set(1/this.w,1/this.h);U.near.value=cam.near;U.far.value=cam.far;U.lines.value=this.opt.lines;U.ao.value=(this.opt.ao??.8)*(this.aoK??.7);U.tO.value=this.O[1].texture;U.th.value=Math.max(.75,this.h/1080);this.pass(this.mEdge,this.E);
 const F=this.mFin.uniforms;
 if(this.opt.bloom){U=this.mPre.uniforms;U.t.value=this.E.texture;U.px.value.set(.5/this.w,.5/this.h);this.pass(this.mPre,B[0]);
 for(let i=1;i<B.length;i++){U=this.mDown.uniforms;U.t.value=B[i-1].texture;U.px.value.set(1/B[i-1].width,1/B[i-1].height);this.pass(this.mDown,B[i])}
 let p=B[B.length-1];for(let i=B.length-2;i>=0;i--){U=this.mUp.uniforms;U.t.value=p.texture;U.b.value=B[i].texture;U.px.value.set(1/p.width,1/p.height);this.pass(this.mUp,B[i].up);p=B[i].up}F.b.value=p.texture}
 F.bl.value=this.opt.bloom?1/2.4:0;
 const on=this.opt.rays&&sunVis>0;U=this.mRay.uniforms;U.t.value=this.E.texture;U.sun.value.copy(sunNDC);U.asp.value=this.w/this.h;U.on.value=on?sunVis:0;if(on||this._r!==on)this.pass(this.mRay,this.ray);this._r=on;
 F.ry.value=this.ray.texture;F.rays.value=on?1:0;F.t.value=this.E.texture;F.px.value.set(1/this.w,1/this.h);F.sun.value.copy(sunNDC);F.asp.value=this.w/this.h;
 this.pass(this.mFin,null);r.shadowMap.autoUpdate=sm}
}
