// Cuts the two open-licence fonts (SIL OFL) down to the letters the game uses.
import fs from'fs';import subset from'subset-font';fs.mkdirSync('src/fonts',{recursive:true});
const L=[...Array(95)].map((_,i)=>String.fromCharCode(32+i)).join('')+'’‘“”…·',d='node_modules/@fontsource/';
for(const[o,f]of[['rozha','rozha-one/files/rozha-one-latin-400-normal.woff2'],['hind5','hind/files/hind-latin-500-normal.woff2'],['hind7','hind/files/hind-latin-700-normal.woff2']])fs.writeFileSync(`src/fonts/${o}.woff2`,await subset(fs.readFileSync(d+f),L,{targetFormat:'woff2'}));
