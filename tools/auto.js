// Test helper, put in front of a playtest script: steps the game by hand and plays it on its own.
const D=(n=30,draw=1)=>p.evaluate(async([n,draw])=>{const W=window.g;for(let i=0;i<n;i++){W.step(1/30);for(let j=0;j<6;j++)await null}if(draw)W.draw()},[n,draw]);
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const W=g;W.manual=true;W.noLock=true;W.log=[];const o=W.say.bind(W);W.say=(w,t,q)=>{W.log.push(w+': '+t);return o(w,t,q)};
 W.auto=()=>{const B=new W.bot.constructor(W);W.forceI=h=>{const m=W.me,o=W.mate;W.me=o;W.mate=m;let I;try{I={...B.think(m,1/30)}}finally{W.me=m;W.mate=o}const T=W.foes.targets().filter(f=>!f.calm).length;if(!T&&!W.coop&&!(m.ana&&W.kolJob)&&m.alive&&o.alive){const G=W.goals[0];if(G){const a=Math.atan2(G.x-m.p.x,G.z-m.p.z);I.wy=a+B.dodgeTrees(m,a);I.m=Math.hypot(G.x-m.p.x,G.z-m.p.z)>.8?1:0;I.sprint=!!W.autoRun}for(const a of W.acts)if(!a.r_&&Math.hypot(a.x-m.p.x,a.z-m.p.z)<(a.r||2))a.f()}return I}}});
const until=async(f,max=200,a)=>{for(let i=0;i<max;i++){if(await ev(f,a))return i;await D(30,0)}console.log('> never: '+String(f).slice(0,90));return-1};
const st=()=>ev(()=>{const W=g;return JSON.stringify({s:W.state,ch:W.S.ch,bl:W.S.bl,foes:W.foes.count(),me:W.me.hp|0,mate:W.mate.hp|0,p:[W.me.p.x|0,W.me.p.z|0],bond:W.bond|0,h:+W.sky.hour.toFixed(2),last:W.log.at(-1)})});
