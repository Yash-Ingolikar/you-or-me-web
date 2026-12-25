// Pure checks for the room server, kept apart so they can be tested in Node.
export const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';// no 0/O or 1/I
export const MAX=8192,RATE=60,BURST=180;
export const newCode=(b=crypto.getRandomValues(new Uint8Array(6)))=>[...b].map(v=>ALPHABET[v%32]).join('');
export const goodCode=c=>/^[A-HJ-NP-Z2-9]{6}$/.test(c);
// One home gets a whole /64 of IPv6 addresses, so count those together.
export function addressKey(ip){if(!ip.includes(':'))return ip;const[head,tail]=ip.split('::');const g=head?head.split(':'):[];if(tail!==undefined){const e=tail?tail.split(':'):[];while(g.length+e.length<8)g.push('0');g.push(...e)}return g.slice(0,4).map(q=>parseInt(q,16).toString(16)).join(':')}
// a refill of RATE messages a second, with room for short bursts
export function spend(b,now){const t=Math.min(BURST,b.t+(now-b.at)/1000*RATE);b.at=now;b.t=t-1;return t>=1}
// only the game's own messages are passed on; "type" belongs to the room itself
export function allowed(m){if(typeof m!='string'||m.length>MAX||m[0]!='{')return false;try{const o=JSON.parse(m);return typeof o.k=='string'&&o.k.length<4&&!('type'in o)}catch{return false}}
export const sameSite=(origin,host)=>{try{return new URL(origin).host==host}catch{return false}};
