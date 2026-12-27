// Inlines engine.wasm, the core, the bores and the page scripts into ../index.html
const fs=require('fs'),p=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const bores=JSON.stringify(JSON.parse(p('bores.json')));
const core=p('core.js').replace('/*BORES*/',()=>'const INSTRUMENTS='+bores+';').replace('/*RIGS*/',()=>p('rig.js').replace('/*PERC*/',()=>p('perc.js')).replace('/*BELLS*/{}',()=>p('bells.json')).replace('/*CURSED*/',()=>p('cursed.js')).replace('/*DJ*/',()=>p('dj.js')).replace('/*VOICE*/',()=>p('voice.js').replace('/*VOWELS*/{}',()=>p('vowels.json'))).replace('/*KEYS*/',()=>p('keys.js').replace('/*PIPES*/{}',()=>p('pipes.json')))).replace('/*SPEAK*/{}',()=>p('speak.json')).replace(/if\(typeof module[^\n]*\n?/,'');
let h=p('page.html');const put=(k,v)=>h=h.replace('/*'+k+'*/',()=>v.replace(/<\/script/gi,'<\\/script'));
put('CORE',core);put('RUNTIME',p('runtime.js'));const mod=s=>s.replace(/if\(typeof module[^\n]*\n?/,'');put('SCORES',p('scores.js')+mod(p('hall.js'))+mod(p('perform.js')));put('APP',p('app.js').replace('/*RIGDRAW*/',()=>p('rigdraw.js')+p('voicedraw.js')+p('djui.js')));put('FXWASM',fs.readFileSync(__dirname+'/fx.wasm').toString('base64'));put('WASM',fs.readFileSync(__dirname+'/engine.wasm').toString('base64'));
fs.writeFileSync(__dirname+'/../index.html',h);console.log('index.html',(h.length/1024).toFixed(0)+' KB');
