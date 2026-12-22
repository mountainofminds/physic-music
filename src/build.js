// Inlines engine.wasm, the core, the bores and the page scripts into ../index.html
const fs=require('fs'),p=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const bores=JSON.stringify(fs.existsSync(__dirname+'/bores.json')?JSON.parse(p('bores.json')):require('./I'));
const core=p('core.js').replace('/*BORES*/',()=>'const INSTRUMENTS='+bores+';').replace(/if\(typeof module[^\n]*\n?/,'');
let h=p('page.html');const put=(k,v)=>h=h.replace('/*'+k+'*/',()=>v.replace(/<\/script/gi,'<\\/script'));
put('CORE',core);put('RUNTIME',p('runtime.js'));put('SCORES',p('scores.js'));put('APP',p('app.js'));put('WASM',fs.readFileSync(__dirname+'/engine.wasm').toString('base64'));
fs.writeFileSync(__dirname+'/../index.html',h);console.log('index.html',(h.length/1024).toFixed(0)+' KB');
