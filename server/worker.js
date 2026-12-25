// Serves the game and runs its rooms. One Durable Object per room code passes messages between two players.
// It keeps no accounts, stores nothing about players and trusts nothing it is sent: only this site may open
// a room, each address can open a few a minute, every connection has a message allowance, rooms close after 3 hours.
import{newCode,goodCode,addressKey,spend,allowed,sameSite,BURST}from'./checks.js';
const ROOM_MS=3*60*60*1000,say=(w,m)=>{try{w.send(JSON.stringify(m))}catch{}};
const refuse=reason=>{const[c,s]=Object.values(new WebSocketPair());s.accept();say(s,{type:'error',reason});s.close(1000,reason);return new Response(null,{status:101,webSocket:c})};
export default{async fetch(req,env){const u=new URL(req.url);if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(req.headers.get('Upgrade')?.toLowerCase()!='websocket')return new Response('Not found',{status:404});if(!sameSite(req.headers.get('Origin'),u.host))return new Response('Forbidden',{status:403});
 const join=u.pathname.match(/^\/api\/join\/([A-Za-z0-9]{6})$/),host=u.pathname=='/api/host';if(!join&&!host)return new Response('Not found',{status:404});
 const code=host?newCode():join[1].toUpperCase();const{success}=await(host?env.HOST_LIMIT:env.JOIN_LIMIT).limit({key:addressKey(req.headers.get('CF-Connecting-IP')??'')});if(!success)return refuse('too_many_tries');if(!goodCode(code))return refuse('no_room');
 const i=new URL('/room',req.url);i.searchParams.set('role',host?'host':'join');i.searchParams.set('code',code);return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(new Request(i,req))}};
export class Room{
 constructor(state){this.state=state;this.b=new WeakMap}
 open(role){return this.state.getWebSockets(role).filter(w=>w.readyState==WebSocket.READY_STATE_OPEN)}
 async fetch(req){const u=new URL(req.url),role=u.searchParams.get('role'),code=u.searchParams.get('code'),H=this.open('host'),J=this.open('join');
  if(role=='host'&&(H.length||J.length))return refuse('code_taken');if(role=='join'&&!H.length)return refuse('no_room');if(role=='join'&&J.length)return refuse('room_full');
  const[c,s]=Object.values(new WebSocketPair());this.state.acceptWebSocket(s,[role]);if(role=='host'){say(s,{type:'code',code});await this.state.storage.setAlarm(Date.now()+ROOM_MS)}else{say(s,{type:'joined',code});for(const h of H)say(h,{type:'peer_joined'})}return new Response(null,{status:101,webSocket:c})}
 other(w){return this.open(this.state.getTags(w).includes('host')?'join':'host')}
 webSocketMessage(w,m){let b=this.b.get(w);if(!b)this.b.set(w,b={t:BURST,at:Date.now()});if(!spend(b,Date.now())){b.bad=(b.bad||0)+1;if(b.bad>600){w.close(1008,'too many messages');this.left(w)}return}if(allowed(m))for(const o of this.other(w))try{o.send(m)}catch{}}
 webSocketClose(w){try{w.close()}catch{}this.left(w)}
 webSocketError(w){this.left(w)}
 left(w){const h=this.state.getTags(w).includes('host');for(const o of this.other(w)){say(o,{type:'peer_left'});if(h)o.close(1000,'host left')}}
 async alarm(){for(const w of this.open()){say(w,{type:'error',reason:'room_expired'});w.close(1000,'room expired')}}
}
