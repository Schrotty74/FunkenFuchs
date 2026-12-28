// Benchmark: jede aufgezeichnete Demo erreicht das Ziel, Auswahl der Einstellungen stimmt. Aufruf: node tests/benchmark.js
const fs=require('fs'),path=require('path'),assert=require('assert'),rd=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
const {Sim,Demo,Bench}=new Function(rd('sim.js')+'const Gfx={RES:{720:921600,1080:2073600,2160:8294400}};'+rd('demo.js')+rd('bench.js')+';return{Sim,Demo,Bench}')();
assert.equal(Demo.length,Sim.LEVELS.length);
Sim.LEVELS.forEach((L,li)=>{const W=Sim.make(li,Bench.DIFF),m={};let f=0;while(!W.win&&!W.over&&f<Demo[li].length*Bench.N+600){Sim.step(W,Bench.input(Demo[li],f++,W,m));W.ev.length=0}assert(W.win&&W.bossDead,'Demo endet nicht am Ziel: '+L.id)});
const a=(n,g)=>Array(n).fill(g);
assert(!Bench.fails(a(600,16.7),60));assert(!Bench.fails(a(60,30),60),'zu früh');assert(Bench.fails(a(80,30),60));assert(Bench.fails(a(400,18.5),60));assert(!Bench.fails(a(400,33.4),30));
assert.deepEqual(Bench.ladder(1920*1080,false)[0],['ultra','1080']);assert.deepEqual(Bench.ladder(2.7e6,true)[0],['hoch','2160']);assert.deepEqual(Bench.ladder(8e5,false)[0],['ultra','720']);assert.deepEqual(Bench.ladder(2e7,false).at(-1),['niedrig','720']);
console.log('Benchmark:',Demo.length,'Demos erreichen das Ziel, Auswahl in Ordnung');
