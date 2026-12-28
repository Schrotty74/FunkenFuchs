// Schatzkammern: hinein, alle Diamanten erreichbar, wieder heraus. Aufruf: node tests/kammern.js index.html <Level 0-19>
// Jede Kammer: durch das Loch hinein, alle Diamanten erreichbar?, Loch zurueck
const {Sim}=require('./level.js');const T=48,A=[{r:1},{r:1,j:1},{},{l:1},{l:1,j:1},{j:1}];let bad=0;const only=+process.argv[3];
for(const li of [only]){const W=Sim.make(li,'mittel');W.es=[];W.ps=[];const P=W.dens[0];if(W.dens.length!==2){console.log('LOECHER',W.dens.length);bad++}
 W.p.x=P.x+30;W.p.y=P.y-60;W.p.on=false;let n=0;while(!W.room&&n++<200)Sim.step(W,{});while(W.p.den)Sim.step(W,{});if(!W.room){console.log('kein Eintritt',li);bad++;continue}
 const all=W.cs.filter(c=>c.b).length,main=W.cs.filter(c=>!c.b).length;W.cs=W.cs.filter(c=>c.b);W.ev=[];const got=new Set(),seen=new Set();let back=null,Q=[{W,h:0}],it=0;
 while(Q.length&&it++<60000){const b=Q.pop();for(const i of A){const c={...b.W,p:{...b.W.p},js:b.W.js.map(j=>({...j})),cs:b.W.cs.map(o=>({...o})),dens:b.W.dens.map(o=>({...o})),ev:[],items:[],shots:[],bumps:[]};
  for(let f=0;f<6;f++){Sim.step(c,{l:!!i.l,r:!!i.r,j:!!i.j,jp:!!i.j&&!f&&!b.h});if(c.p.den)break}
  c.cs.forEach((o,k)=>{if(o.g){got.add(k);o.g=0}});if(c.p.dead){console.log('TOD in Kammer');bad++}
  if(c.p.den){back=c;continue}const p=c.p,k=[p.x/24|0,p.y/24|0,p.vy/4|0,p.vx/3|0,!!i.j].join();if(seen.has(k))continue;seen.add(k);Q.push({W:c,h:!!i.j})}}
 let ok=false;if(back){let n=0;while(back.p.den&&n++<300)Sim.step(back,{});ok=!back.room&&Math.abs(back.p.x-P.x)<150;const x=back.p.x;for(let i=0;i<60;i++)Sim.step(back,{});ok=ok&&!back.p.den&&!back.p.dead}
 if(got.size<all||!ok)bad++;console.log('Kammer',li,'Diamanten',got.size+'/'+all,'zurueck',ok,'Funken im Level',main,it)}
process.exit(bad?1:0)
