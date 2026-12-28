// node tools/shot.mjs page.html script.js : opens a built page in headless Chromium and runs the steps in script.js
import{createRequire}from'module';import fs from'fs';import path from'path';let pw;try{pw=createRequire(import.meta.url)('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const W=+(process.env.W||1120),H=+(process.env.H||630),p=await b.newPage(process.env.DEV?pw.devices[process.env.DEV]:{viewport:{width:W,height:H},deviceScaleFactor:+(process.env.DPR||1)});let n=0;const seen=new Set;
p.on('console',m=>{const t=m.text();if((m.type()=='error'||m.type()=='warning'||t.startsWith('>'))&&!/GPU stall/.test(t)&&n++<20&&!seen.has(t.slice(0,80))){seen.add(t.slice(0,80));console.log(t.slice(0,1500))}});p.on('pageerror',e=>{if(n++<14)console.log('ERR',e.stack.slice(0,900))});
const u=process.argv[2];await p.goto(/^http/.test(u)?u:'file://'+path.resolve(u)+(process.env.Q||''));const to=setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},+(process.env.TO||300)*1000);
await p.waitForFunction(()=>window.ready||/^Something/.test(document.querySelector('#lt_')?.textContent||''),null,{timeout:150000}).catch(()=>console.log('notready'));
const shot=(name,q=82)=>p.screenshot({path:`shots/${name}.jpg`,type:'jpeg',quality:q,timeout:120000});
await new Function('p','shot','b','return(async()=>{'+fs.readFileSync(process.argv[3],'utf8')+'})()')(p,shot,b).catch(e=>console.log('STEP',e.message.slice(0,900)));clearTimeout(to);await b.close();
