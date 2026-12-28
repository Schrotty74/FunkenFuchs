// Testspieler: sucht für jedes Level einen Weg ins Ziel und zu allen Edelsteinen.
// Aufruf: node tests/level.js index.html [Level 0-19] [leicht|mittel|schwer] [Suchbreite]
// Eine größere Suchbreite (z. B. 260) ist gründlicher und langsamer.
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const code=src.includes('<script id="sim">')?src.split('<script id="sim">')[1].split('</script>')[0]:src;
const Sim=new Function(code+';return Sim')();
const A=[{r:1},{r:1,j:1},{},{l:1},{l:1,j:1},{j:1}];const N=6;
const cl=W=>{const e=W.ev;W.ev=[];const c=structuredClone(W);return c};
function search(W0,goal,score,max=900,beam=60){let B=[{W:W0,h:0,s:0}],best=null;
 for(let k=0;k<max;k++){const C=[];for(const b of B)for(let a=0;a<A.length;a++){const W=cl(b.W);const i=A[a];let ok=1;
  const X=W.es.find(e=>e.t==='X'),F=!!X&&X.st!=='wait';/* gegen Endgegner hält der Testspieler die Feuertaste */
  for(let f=0;f<N;f++){Sim.step(W,{f:F,l:!!i.l,r:!!i.r,j:!!i.j,jp:!!i.j&&f===0&&b.h!==2&&!b.held,d:false});W.ev.length=0;if(W.p.dead){ok=0;break}if(goal(W))return{k,W,path:(b.path||'')+a}}
  if(ok)C.push({W,path:(b.path||'')+a,held:!!i.j,s:score(W)})}
  if(!C.length)return{fail:best};C.sort((a,b)=>b.s-a.s);const seen=new Set();B=[];for(const c of C){const p=c.W.p;const key=[p.x/16|0,p.y/24|0,p.vy/4|0,c.held,c.W.es.find(e=>e.t==='X')?.st].join();if(seen.has(key))continue;seen.add(key);B.push(c);if(B.length>=beam)break}
  best=B[0]}
 return{fail:best}}
const bossS=W=>{if(W.room||W.p.den)return -5000;const x=W.es.find(e=>e.t==='X');if(!x||x.st==='wait')return W.p.x+(W.bossDead?50000:0);const d=Math.abs(W.p.x+14-x.x-54);return 40000-x.hp*3000+(x.fire||0)*500+W.p.hp*700-d*(x.st==='tired'?.8:0)-Math.max(0,d-300)};
module.exports={Sim,search,bossS};
if(require.main===module){let bad=0;const only=process.argv[3];
Sim.LEVELS.forEach((L,li)=>{if(only&&only!=li)return;for(const d of(process.argv[4]?[process.argv[4]]:['leicht','mittel','schwer'])){const t0=Date.now();
 const r=search(Sim.make(li,d),W=>W.win,bossS,1500,+process.argv[5]||150);
 if(r.fail!==undefined){bad++;const p=r.fail?.W.p;console.log('FEHLT',L.id,d,p&&[p.x/48|0,p.y/48|0],'von',Sim.make(li,d).w)}else console.log('ok',L.id,d,(r.W.time/60).toFixed(1)+'s','HP',r.W.p.hp,'Breite',r.W.w,(Date.now()-t0)+'ms')}
 if(process.argv[4])return;const W=Sim.make(li,'mittel');W.gems.forEach((g,i)=>{const s=cl(W);const sx=Math.max(3,(g.x/48|0)-9);let col=sx,y;for(;;){y=0;for(let r=Sim.H-1;r>6;r--)if(Sim.at(s,col,r)===0&&Sim.at(s,col,r+1)===1){y=r;break}if(y)break;col--}
  s.p.x=col*48;s.p.y=y*48+6;s.p.hp=50;const r=search(s,w=>w.gems[i].g,w=>-Math.hypot(w.p.x+14-g.x,w.p.y+21-g.y)*(1)+ (w.p.vy<-14?200:0),90,400);console.log('  Stein',i+1,r.fail===undefined?'erreichbar':'FEHLT bei Spalte '+(g.x/48|0));if(r.fail!==undefined)bad++})});
process.exit(bad?1:0)}
