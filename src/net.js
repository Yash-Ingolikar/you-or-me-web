// Two players, one room. The room only passes messages on: the host's machine runs the enemies and the story flags,
// each machine runs its own hero. Everything that arrives is checked before it is used.
const num=(v,a=-1e4,b=1e4)=>typeof v=='number'&&isFinite(v)&&v>=a&&v<=b;
const ok=(m,o)=>Object.entries(o).every(([k,t])=>t=='n'?num(m[k]):t=='n?'?m[k]==null||num(m[k]):t=='s'?typeof m[k]=='string'&&m[k].length<60:t=='o'?typeof m[k]=='object'&&m[k]!==null:true);
const ACTS={atk:{c:'n',y:'n',l:'n'},thr:{y:'n',f:'n?',n:'n'},dodge:{y:'n'},jump:{},cast:{i:'n',y:'n',x:'n',z:'n'},hurt:{y:'n',k:'n'},parry:{y:'n'},down:{},up:{hp:'n?'}};
const KINDS=['snatch','jogger','joggerF','dog','seller','balloon','gardener'],ST=['idle','wind','dash','flee','leap','swing','lower','rush','rec','stag','fuse','snip','slam','roots','seed','roll','crash','reel','kneel','over'];
export class Net{
 constructor(W){this.W=W;this.on=false;this.role=null;this.t=0;this.lag=0}
 get can(){return location.protocol.startsWith('http')&&!window.YOM_OFFLINE}
 open(role,code,cb){this.close();const u=(location.protocol=='https:'?'wss://':'ws://')+location.host+(role=='host'?'/api/host':'/api/join/'+encodeURIComponent(code));let w;try{w=new WebSocket(u)}catch(e){cb('error','no_server');return}this.ws=w;this.role=role;this.cb=cb;let got=false;
  w.onmessage=e=>{if(w!=this.ws)return;let m;try{m=JSON.parse(e.data)}catch(_){return}if(!m||typeof m!='object')return;got=true;if(m.type){if(m.type=='peer_joined'||m.type=='joined'){this.on=true;this.seen=performance.now()}if(m.type=='peer_left'){this.on=false;this.W.peerLeft()}cb(m.type,m.code||m.reason);return}try{this.recv(m)}catch(err){console.warn('net',err.message)}};
  w.onclose=()=>{if(w!=this.ws)return;const was=this.on;this.on=false;this.ws=null;if(was)this.W.peerLeft();else cb('error',got?'closed':'no_server')};w.onerror=()=>{}}
 close(){const w=this.ws;this.ws=null;this.on=false;if(w)try{w.close()}catch(e){}}
 send(m){if(this.on&&this.ws?.readyState==1)this.ws.send(JSON.stringify(m))}
 // ~12 snapshots a second
 tick(dt){if(!this.on)return;this.t+=dt;if(this.t<1/12)return;this.t%=1/12;const W=this.W,h=W.me;if(!h||W.state=='menu')return;const r=v=>+v.toFixed(2);const m={k:'s',h:[r(h.p.x),r(h.p.y),r(h.p.z),r(h.yaw),r(h.v.x),r(h.v.y),r(h.v.z),(h.ground?1:0)|(h.guard?2:0)|(h.hand?4:0)|(h.hold?8:0)|(h.armed?16:0),Math.ceil(h.hp),r(h.bleed)]};if(W.auth){m.f=W.foes.pack();m.b=Math.round(W.bond);if(W.coop)m.c=r(W.coop.k)}this.send(m)}
 recv(m){const W=this.W,F=W.foes,host=this.role?this.role=='host':W.auth,o=W.mate;this.seen=performance.now();
  switch(m.k){
   case's':{if(!o||!Array.isArray(m.h)||m.h.length<10||!m.h.every(v=>num(v)))return;const h=m.h;o.net={x:h[0],y:h[1],z:h[2],yaw:h[3],vx:h[4],vy:h[5],vz:h[6],g:h[7]&1,gd:h[7]&2,age:0};o.hand=!!(h[7]&4);o.hold=!!(h[7]&8);if(o.st!='down'||h[8]<=0)o.hp=Math.min(h[8],o.max);if(o.st=='down')o.bleed=h[9];if(!host&&Array.isArray(m.f)){F.unpack(m.f.filter(f=>Array.isArray(f)&&f.every(v=>num(v))).slice(0,40));if(num(m.b,0,100))W.bond=m.b;if(W.coop&&num(m.c))W.coop.k=m.c}break}
   case'a':if(o&&m.r==o.role&&Object.hasOwn(ACTS,m.n)&&typeof m.p=='object'&&m.p&&ok(m.p,ACTS[m.n])){if(m.n=='atk'&&!(m.p.c>=0&&m.p.c<4)||m.n=='cast'&&!(m.p.i==0||m.p.i==1)||m.n=='thr'&&m.p.n>5)return;if(m.p.f!=null&&!num(m.p.f)&&!(Array.isArray(m.p.f)&&m.p.f.length<9&&m.p.f.every(v=>num(v))))return;o['on_'+m.n](m.p)}break;
   case'h':if(host&&ok(m,{id:'n',n:'n',x:'n',z:'n',lau:'n?',root:'n?',mk:'n?'})&&m.n<=120){const f=F.get(m.id);if(f)F.hit(f,{n:Math.max(0,m.n),x:m.x,z:m.z,big:!!m.big,lau:Math.min(m.lau||0,12)||0,root:Math.min(m.root||0,5),mk:m.mk?8:0,r:o.role,par:!!m.par})}break;
   case'st':if(host){const f=F.get(m.id);if(f)f.loot=1}break;case'bp':if(host&&num(m.n,0,20))W.bondUp(m.n);break;case'bx':if(host)W.tryBond();break;
   case'rev':if(W.me&&!W.me.alive)W.me.act('up');break;case'qp':if(num(m.i,0,9)&&o)W.say_(o,m.i|0);break;case'y':if(ok(m,{n:'s'}))W.setFlag(m.n,m.d);break;case'kp':if(num(m.n,0,60)&&W.kol)W.kol.n=m.n;break;case'ks':W.kolSet(!!m.v,true);break;case'fl':if(host&&o&&W.state=='play')W.fail();break;case're':if(host&&W.state=='over')W.retry();break;case'ps':W.ui.pop(m.v?'Your partner opened the menu':'');break;
   // from the host only
   case'sp':if(!host&&KINDS.includes(m.kind)&&ok(m,{id:'n',x:'n',z:'n',y:'n?',hm:'n?'})&&F.l.length<40)F.born(m);break;case'g':{if(host||!ST.includes(m.st)||!ok(m,{id:'n',yaw:'n',x:'n',z:'n',ax:'n?',az:'n?',d:'n?'}))return;const f=F.get(m.id);if(f&&!f.dead){f.yaw=m.yaw;if(f.net){f.net.x=m.x;f.net.z=m.z}F.enter(f,m.st,m)}break}
   case'fh':{const f=!host&&ok(m,{id:'n',n:'n'})&&F.get(m.id);if(f)F.show(f,m);break}case'bu':{const f=!host&&F.get(m.id);if(f)F.burst(f);break}case'kd':{const f=!host&&F.get(m.id);if(f)F.die(f,m.q);break}case'dr':if(!host&&ok(m,{x:'n',y:'n',z:'n'}))W.dropAt(m.x,m.y,m.z);break;case'bm':if(!host&&ok(m,{x:'n',z:'n'}))W.startBond(m.x,m.z);break;case'ov':if(!host)W.over();break;
   case'go':if(!host&&ok(m,{ch:'n',ep:'n',me:'s'})&&Array.isArray(m.bl)&&m.bl.length==3)W.go({ch:m.ch|0,bl:m.bl.map(v=>v?1:0),ep:m.ep|0,me:m.me=='ash'?'ash':'ana',online:1});break}}
}
