// Bundles src/ into dist/ (the web site). SINGLE=1 also writes one self-contained HTML file with the music inside.
import*as esbuild from'esbuild';import fs from'fs';
const debug=process.argv.includes('--debug'),out=process.env.OUT||'dist/index.html';
const r=await esbuild.build({entryPoints:[process.env.ENTRY||'src/main.js'],bundle:true,minify:!debug,format:'iife',write:false,target:'es2022',legalComments:'none'});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=fs.readFileSync('src/style.css','utf8').replace(/FONT\((.*?)\)/g,(_,f)=>`url(data:font/woff2;base64,${fs.readFileSync('src/fonts/'+f).toString('base64')})`);
const page=pre=>fs.readFileSync('src/index.html','utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>pre+js);
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync(out,page(''));if(!process.env.OUT)fs.cpSync('public','dist',{recursive:true});
console.log(out,(fs.statSync(out).size/1e6).toFixed(2),'MB');
if(process.env.SINGLE){const m={};for(const f of fs.readdirSync('public/music'))if(f.endsWith('.mp3'))m[f.replace('.mp3','')]='data:audio/mpeg;base64,'+fs.readFileSync('public/music/'+f).toString('base64');fs.writeFileSync(process.env.SINGLE,page(`window.YOM_OFFLINE=1;window.YOM_MUSIC=${JSON.stringify(m)};`));console.log(process.env.SINGLE,(fs.statSync(process.env.SINGLE).size/1e6).toFixed(2),'MB')}
