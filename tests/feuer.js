// Feuerbälle gegen alle Gegnerarten und beide Endgegner. Aufruf: node tests/feuer.js index.html
const {Sim}=require('./level.js');
// alle Gegnerarten
const seen={};Sim.LEVELS.forEach((L,li)=>{const W0=Sim.make(li,'schwer');for(const e0 of W0.es){if(!'whfst'.includes(e0.t)||seen[li+e0.t])continue;seen[li+e0.t]=1;const W=Sim.make(li,'schwer'),e=W.es.find(e=>e.id===e0.id);W.es=[e];W.ps=[];e.c=1;W.p.x=e.x-90;W.p.y=e.y-14;W.p.inv=999;let n=0;while(!e.dead&&n++<90){W.p.x=e.x-90;W.p.y=e.y-10;W.p.vy=0;W.p.face=1;W.p.hp=9;Sim.step(W,{f:n%20===1})}if(!e.dead)console.log('NICHT getroffen',L.id,e.t)}});
for(const li of[4,9])for(const d of['leicht','schwer']){const W=Sim.make(li,d);const e=W.es.find(e=>e.t==='X');W.p.x=e.lo+100;W.p.y=e.y+50;let n=0,s=0;while(!W.bossDead&&n++<6000){W.p.hp=9;W.p.inv=9;if(n%20===1)s++;W.p.face=e.x+54>W.p.x+14?1:-1;Sim.step(W,{f:n%20===1})}console.log(Sim.LEVELS[li].boss,d,'besiegt',W.bossDead,'Treffer noetig',e.max*5,'Zeit',(n/60).toFixed(0)+'s')}
