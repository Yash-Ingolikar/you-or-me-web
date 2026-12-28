// Playing with two thumbs: the left one walks, the right one looks around and presses.
// Every button only stands in for a key, so the game underneath does not know the difference.
import{clamp}from'./util.js';import{POW}from'./hero.js';
export const TOUCH={on:false};
const I={atk:'<path d="M5 19l3-3M6 14l4 4M9 15L19 5l1 0 0 1L10 16"/>',card:'<rect x="5" y="6" width="10" height="13" rx="2" transform="rotate(-14 10 12)"/><path d="M14 5l5 1.500-2.500 11"/>',bow:'<path d="M7 3c9 2 12 9 14 14M7 3l0 0M21 17L7 3M4 20L15 9M4 20l1-4M4 20l4-1"/>',fire:'<path d="M12 21c-5 0-7-3-7-6.500C5 10 9 9 9 3c5 3 10 7 10 12 0 3-2 6-7 6z"/>',
 jump:'<path d="M12 19V6M6 11l6-6 6 6M6 21h12"/>',dash:'<path d="M4 7h7M2 12h9M4 17h7M13 6l7 6-7 6"/>',grd:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',mark:'<circle cx="12" cy="12" r="6"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',swing:'<path d="M12 2c0 7-7 9-7 14a5 5 0 0010 0"/><circle cx="17" cy="14" r="2"/>',turn:'<path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/>',
 low:'<path d="M3 20h18M5 15l6-1 4-5M15 9l4 6M16 5h0"/><circle cx="17" cy="6" r="1.500"/>',dive:'<path d="M12 4v13M6 12l6 6 6-6M6 21h12"/>',thr:'<path d="M3 20c5 0 3-9 9-9 4 0 4-5 8-6M20 5l-5-1M20 5l-2 5"/>',coin:'<circle cx="12" cy="12" r="8"/><path d="M9 8h6M9 11h6M9 8c5 0 5 6 0 6l5 4"/>',whis:'<circle cx="9" cy="14" r="5"/><path d="M9 9h12v4h-7M16 5V3M20 6l1-2"/>',off:'<path d="M12 4v10M7 10l5 5 5-5M5 20h14"/>',lock:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>',stop:'<path d="M7 7l10 10M17 7L7 17"/>'};
const svg=n=>`<svg viewBox="0 0 24 24">${I[n]}</svg>`;
// the finger sign used in hints for "tap this"
export const TAP='<kbd class="tap"><i></i></kbd>';
// hints are written for a keyboard; these say the same thing for thumbs
export function words(h,ana){if(!h)return h;const n=POW[ana?'ana':'ash'];if(/^You are him now/.test(h))return'You are him now. The left thumb walks, the buttons do the rest.';
 const out=[[/\[W\]\[A\]\[S\]\[D\] Walk\. Move the mouse to look around\./,'The left thumb walks. The right thumb looks around.'],[/\[W\]\[A\]\[S\]\[D\] to ride, hold \[Shift\] to gallop,/,'The left thumb steers. Push it all the way to gallop.'],[/Mouse or \[W\]\[A\]\[S\]\[D\] to steer/,'The left thumb steers'],[/\[A\] and \[D\] carve\. \[W\] tucks for speed, \[S\] brakes\./,'The left thumb carves. Push up to go faster, down to brake.'],[/Hold \[Shift\] to/,'Push the left thumb all the way to'],[/hold \[Shift\] to/,'push the left thumb all the way to'],
  [/When the mouse sign shows over an attacker, press \[Right click\]/,'When [Turn] lights up, tap it'],[/When the mouse sign shows/,'When the sign shows'],[/hold \[Right click\] to swing/,'hold [Swing]'],[/then follow the arrows\. \[E\] again to stop/,'then swipe the way the arrows point. [Stop] to leave it'],[/Draw it with the arrow keys/,'Swipe the way the arrows point'],[/press \[F\]/,'tap [Thread]'],
  [/\[Left click\] breathes/,'[Breathe] sends'],[/\[Right click\]/g,ana?'[Mark]':'[Guard]'],[/\[Left click\]/g,'[Attack]'],[/\[Shift\] rolls/,'[Roll] gets you'],[/\[Shift\]/g,'[Dodge]'],[/\[Space\]/g,'[Jump]'],[/\[C\] crouch, \[G\] coin, \[F\] up/i,'[Crouch] past them, [Coin] draws one away, [Thread] goes up'],[/\[C\] crouch,/i,'[Crouch],'],[/\[C\] Crouch and/,'[Crouch] and'],[/\[C\] while running to slide/,'[Slide] while running'],[/\[C\]/g,'[Dive]'],[/\[G\]/g,'[Coin]'],[/\[H\]/g,'[Whistle]'],[/\[F\]/g,'[Thread]'],[/\[Tab\]/g,`[Tap ${ana?'Ash':'Ana'}’s name]`],[/\[X\]/g,'[Never Let Go]'],[/\[Q\]/g,`[${n[0].n}]`],[/\[R\]/g,`[${n[1].n}]`],[/\[V\]/g,`[${n[2].n}]`]];
 for(const[a,b]of out)h=h.replace(a,b);return h.replace(/\[([^\]]+)\] \1\b/g,'[$1]')}
// what the pause menu lists
export const GUIDE=(W,a,c,can,H)=>[
 ['Thumbs',['Left thumb','Walk. Push all the way to run or gallop'],['Right thumb','Look around, anywhere without a button'],['E','Use, hold hands, help up, get on. The round sign shows up when there is something to do']],
 ['Fight',['Attack',H?a?'Sword. Hold, then let go, to throw the ring':'Bow. Hold to draw. Slide the thumb to aim':a?'Bat':'Cards. Hold to keep throwing'],['Dodge','Get out of the way'],[a?'Guard':'Mark',a?'Hold to block':'Mark one for Ash to burst'],can('counter')&&['Turn','Takes the place of '+(a?'Guard':'Mark')+' when an attack can be turned around'],['Lock','Keep the camera on one enemy']],
 ['Move',['Jump','Again in the air for a second jump'+(can('glide')?'. Hold it to glide':'')],['Slide',can('dive')?'In the air it becomes Dive':'While running'],can('zip')&&['Thread','Pull yourself to a ledge or an enemy'],can('swing')&&['Swing','Hold it in the air. Let go on the way up'],can('crouch')&&c<11&&['Coin','Guards go and look']],
 ['Together',c>2&&['Never Let Go','Tap the red thread when it is full'],!W.net?.on&&['Swap','Tap the other name, top left'],c>10&&['Whistle','Calls your animal']]].filter(l=>l.filter(Boolean).length>1);
const SLOT=[['mouse','atk',18,21,27],['  ','jump',43,14,17],['shift','dash',40,33,17],['mouse2','grd',21,46,17],['c','low',62,13,14],['f','thr',9,62,14],['z','lock',78,30,12],['x_','coin',79,12,14]];
export class Touch{
 constructor(W){this.W=W;this.p=new Map;this.s={x:0,y:0,run:false};const e=this.e=document.createElement('div');e.id='tc';e.innerHTML='<div class="stk"><i></i></div><div class="btns"></div><button class="pz" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><button class="ph">Say</button>';W.ui.r.append(e);this.st=e.firstChild;const b=e.children[1];this.b={};for(const[k,i,x,y,r]of SLOT){const o=document.createElement('div');o.className='tb_';o.dataset.k=k=='  '?' ':k;o.style.cssText=`right:calc(var(--u)*${x-r/2});bottom:calc(var(--u)*${y-r/2});width:calc(var(--u)*${r});height:calc(var(--u)*${r})`;o.innerHTML=svg(i)+'<b></b>';b.append(o);this.b[o.dataset.k]=o}
  e.querySelector('.pz').onclick=()=>W.key('escape');e.querySelector('.ph').onclick=()=>W.key('t');
  const o={capture:true,passive:false},T=e=>e.pointerType=='touch'||e.pointerType=='pen';
  addEventListener('pointerdown',e=>{if(!T(e))return;if(!TOUCH.on)this.set(true);this.down(e)},o);addEventListener('pointermove',e=>{if(this.p.has(e.pointerId)){e.preventDefault();this.move(e)}},o);for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(this.p.has(e.pointerId))this.up(e)},o);
  // a touch must never turn into a pretend mouse click on the game
  addEventListener('touchstart',e=>{if(!this.menuish(e.target))e.preventDefault()},o);addEventListener('blur',()=>this.free());document.addEventListener('visibilitychange',()=>this.free());
  this.set(!!window.matchMedia?.('(pointer:coarse)').matches&&!window.matchMedia('(any-pointer:fine)').matches)}
 set(v){if(TOUCH.on==v)return;TOUCH.on=v;this.W.ui.touch(v);this.free();this.W.size(true);if(this.W.land)this.W.quality()}
 menuish(t){return!!t.closest?.('button,input,label,.pan')}
 at(e){const W=this.W;return W.rot?{x:e.clientY,y:W.vh-e.clientX}:{x:e.clientX,y:e.clientY}}
 press(k){const K=this.W.K;K[k]=1;if(k=='mouse')K.m0=1;if(k=='mouse2')K.m2=1;this.W.key(k)}
 rel(k){const K=this.W.K;K[k]=0;if(k=='mouse')K.m0=0;if(k=='mouse2')K.m2=0}
 free(){for(const o of this.p.values()){if(o.k)this.rel(o.k);o.el?.classList.remove('dn')}this.p.clear();this.s.x=this.s.y=0;this.s.run=false;this.st.classList.remove('on','run')}
 down(e){const W=this.W,t=e.target;if(this.menuish(t))return;e.preventDefault();const q=this.at(e),o={x:q.x,y:q.y,x0:q.x,y0:q.y};
  if(W.state=='cut'){if(t.closest('#skp'))W.key('enter');else if(!W.ui.pick)W.key('mouse');return}if(W.state!='play')return;
  if(t.closest('#sub')&&W.lineOn){W.advance();return}if(t.closest('#ma')&&!W.net.on&&!W.vil){W.key('tab');return}
  this.p.set(e.pointerId,o);if(W.kol?.mine&&!t.closest('[data-k],#prm')){o.t='kol';return}
  const b=t.closest('[data-k],#prm');if(b){let k=b.dataset.k||'e';if(k=='x_')k=this.ctx;if(!k)return;o.t='btn';o.k=k;o.el=b;b.classList.add('dn');this.press(k);return}
  if(q.x<W.vw*.45&&![...this.p.values()].some(p=>p.t=='stick')){o.t='stick';this.st.classList.add('on');this.st.style.left=q.x+'px';this.st.style.top=q.y+'px';this.knob(0,0)}else o.t='look'}
 knob(x,y){this.st.firstChild.style.transform=`translate(${x}px,${y}px)`}
 move(e){const W=this.W,o=this.p.get(e.pointerId),q=this.at(e),dx=q.x-o.x,dy=q.y-o.y;o.x=q.x;o.y=q.y;
  if(o.t=='stick'){const R=this.R;let x=q.x-o.x0,y=q.y-o.y0,l=Math.hypot(x,y);
   // the ring follows a thumb that has wandered off
   if(l>R*1.7){const k=(l-R*1.7)/l;o.x0+=x*k;o.y0+=y*k;x=q.x-o.x0;y=q.y-o.y0;l=R*1.7;this.st.style.left=o.x0+'px';this.st.style.top=o.y0+'px'}
   const S=this.s,m=l<R*.14?0:Math.min(1,l/(R*.85));S.x=l?x/l*m:0;S.y=l?-y/l*m:0;S.run=l>R*1.28||S.run&&l>R*1.02;this.st.classList.toggle('run',S.run);const c=Math.min(l,R*1.2)/(l||1);this.knob(x*c,y*c)}
  else if(o.t=='kol'){const x=q.x-o.x0,y=q.y-o.y0,L=W.vh*.075;if(Math.max(Math.abs(x),Math.abs(y))>L){W.kolKey(Math.abs(x)>Math.abs(y)?x>0?'r':'l':y>0?'d':'u');o.x0=q.x;o.y0=q.y}}
  else if(o.t=='look'||o.k=='mouse'||o.k=='mouse2'){const M=W.M,k=2.5/W.vh*W.opt.ms;M.dx+=clamp(dx,-90,90)*k;M.dy+=clamp(dy,-90,90)*k*.7;if(Math.abs(dx)+Math.abs(dy)>1)M.idle=0}}
 up(e){const o=this.p.get(e.pointerId);this.p.delete(e.pointerId);if(o.k){this.rel(o.k);o.el?.classList.remove('dn')}if(o.t=='stick'){this.s.x=this.s.y=0;this.s.run=false;this.st.classList.remove('on','run')}}
 // which buttons make sense right now, and what they are called
 update(){if(!TOUCH.on)return;const W=this.W,h=W.me;if(!h)return;const play=W.state=='play';this.e.classList.toggle('off',!play);if(!play){if(this.p.size)this.free();return}
  const s=h.st,kol=!!W.kol?.mine,vil=!!W.vil,no=kol||vil||h.gh||!h.alive,arm=h.armed,fly=s=='fly',ski=s=='ski',ride=s=='ride',sk=s=='skate',on=fly||ski||ride||sk,air=!h.ground,H=W.S.ch>15,a=!h.ana,quiet=W.foes.l.some(f=>f.quiet&&!f.dead);
  const set=(k,v,i,t,hot)=>{const b=this.b[k],q=v?i+t+(hot?1:0):'';if(b._q==q)return;b._q=q;b.classList.toggle('no_',!v);if(!v){if(b.classList.contains('dn')){for(const[id,o]of this.p)if(o.el==b){this.rel(o.k);this.p.delete(id)}b.classList.remove('dn')}return}b.classList.toggle('hot',!!hot);b.firstChild.outerHTML=svg(i);b.lastChild.textContent=t};
  set('mouse',!no&&(arm||fly),fly?'fire':H?a?'atk':'bow':a?'atk':'card',fly?'Breathe':'Attack');
  set(' ',!no&&!fly,'jump',s=='glide'||air&&W.can('glide')&&!on?'Glide':'Jump');
  set('shift',!no&&!ski&&!sk,ride?'dash':'dash',fly?'Roll':ride?'Gallop':'Dodge');
  const th=arm&&W.can('counter')&&(s=='move'||s=='atk')&&h.threat(),sw=W.can('swing')&&(air||s=='swing')&&!on;
  set('mouse2',!no&&!on&&(arm||sw),th?'turn':sw?'swing':a?'grd':'mark',th?'Turn':sw?'Swing':a?'Guard':'Mark',!!th);
  set('c',!no&&!on,air&&W.can('dive')?'dive':'low',air&&W.can('dive')?'Dive':W.can('crouch')&&h.speed()<5?h.cr?'Stand':'Crouch':'Slide');
  set('f',!no&&!on&&W.can('zip')&&!W.apart,'thr','Thread',!!h.aim_);
  set('z',!no&&arm&&(!!h.lock||W.foes.alert)&&!fly&&!ski,'lock',h.lock?'Let go':'Lock',!!h.lock);
  let c='',i='coin',t='';if(kol){c='e';i='stop';t='Stop'}else if(!no){if(ride){c='e';i='off';t='Get off'}else if(quiet&&W.can('crouch')){c='g';t='Coin'}else if(!on&&W.herd.some(q=>q.role==h.role&&!q.rider&&Math.hypot(q.p.x-h.p.x,q.p.z-h.p.z)>5)&&!W.noCall){c='h';i='whis';t='Whistle'}}
  this.ctx=c;set('x_',!!c,i,t);this.e.lastChild.classList.toggle('hide',!W.net.on)}
}
