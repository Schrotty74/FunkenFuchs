// Zeichnet für den Benchmark je Level einen ganzen Durchlauf auf und schreibt src/demo.js.
// Nach jeder Änderung an Regeln oder Leveln neu ausführen, danach node build.js. Dauert einige Minuten.
// Aufruf: node tools/demo.js            Prüfung ohne Aufzeichnen: node tests/benchmark.js
const {execFile}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),root=path.join(__dirname,'..');
if(process.argv[2]==='src/sim.js'){const {Sim,search,bossS}=require('../tests/level.js');const li=+process.argv[3];
 for(const beam of[100,150,260,400]){const r=search(Sim.make(li,'mittel'),W=>W.win,bossS,1500,beam);if(r.path){console.log(r.path);process.exit(0)}}process.exit(1)}
else{const n=20,out=Array(n);let i=0,bad=0;const next=()=>{if(i>=n)return;const li=i++;execFile('node',[__filename,'src/sim.js',li],{cwd:root},(e,s)=>{if(e){bad=1;console.log('kein Weg in Level',li+1)}else out[li]=s.trim();next();if(!bad&&out.filter(Boolean).length===n&&!next.done){next.done=1;fs.writeFileSync(path.join(root,'src/demo.js'),'/* Eingaben für den Benchmark, erzeugt von tools/demo.js */\nconst Demo = [\n'+out.map(p=>`  '${p}'`).join(',\n')+'\n];\n');console.log('src/demo.js geschrieben')}})};
 for(let k=0;k<Math.max(1,os.cpus().length-4);k++)next()}
