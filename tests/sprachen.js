// Sprachen: gleiche Texte und Platzhalter in jeder Sprache, jeder benutzte Text ist vorhanden. Aufruf: node tests/sprachen.js
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
const L=new Function(rd('lang.js')+';return Lang')(),bad=[],ks=Object.keys(L.de),ph=s=>(s.match(/\{\w+\}/g)||[]).sort().join();
for(const l in L){for(const k of ks)if(!L[l][k])bad.push(l+' fehlt '+k);else if(ph(L[l][k])!==ph(L.de[k]))bad.push(l+' Platzhalter '+k);for(const k in L[l])if(!L.de[k])bad.push(l+' zu viel '+k)}
const src=rd('main.js'),page=rd('page.html'),used=[...src.matchAll(/(?:tr|plain)\('(\w+)'[,)]/g),...page.matchAll(/data-(?:text|label)="(\w+)"/g)].map(m=>m[1]);
for(const k of used)if(!L.de[k])bad.push('unbekannt '+k);
console.log(Object.keys(L).join(', '),ks.length,'Texte, Probleme:',bad.length,bad.join('; '));process.exit(bad.length?1:0);
