const fs=require('fs'),path=require('path');
module.exports=function(I){let s=fs.readFileSync(path.join(__dirname,'core.js'),'utf8');
 s=s.replace('/*BORES*/','const INSTRUMENTS='+(typeof I==='string'?I:JSON.stringify(I))+';').replace(/if\(typeof module[^\n]*/,'');
 return new Function(s+';return coreFactory()')();};
