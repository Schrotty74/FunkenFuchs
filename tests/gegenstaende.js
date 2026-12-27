// Herzen, Flügel und Sterne müssen vom Würfel auf den Boden fallen. Aufruf: node tests/gegenstaende.js index.html
const {Sim}=require('./level.js');const T=48;let bad=0,n=0;
Sim.LEVELS.forEach((L,li)=>{for(const d of['leicht','mittel','schwer']){const W0=Sim.make(li,d);for(const k in W0.q){const q=W0.q[k];if(q==='Q')continue;for(const side of[-8,8]){
 const W=Sim.make(li,d),x=k%W.w,y=k/W.w|0;W.es=[];n++;W.p.x=x*T+10+side;W.p.y=(y+1)*T+2;W.p.vy=-8;W.p.on=false;
 Sim.step(W,{j:true});const it=W.items[0];if(!it){bad++;console.log('kein Gegenstand',L.id,d,q);continue}
 const px=W.p.x;W.p.x=100;W.p.y=300;let low=0,f=0;W.p.x=Math.max(60,px-700);for(;f<240;f++){W.p.y=-500;W.p.vy=0;W.p.hp=5;Sim.step(W,{});if(it.dead)break;if(it.y>y*T+T)low++}
 const reach=q==='S'?low>30:!it.dead&&it.on&&it.vx===0&&it.y>y*T+T;
 if(!reach){bad++;console.log('PROBLEM',L.id,d,q,x,y,'Ende',it.x/T|0,it.y/T|0,it.dead,f)}}}}});
console.log(n,'Faelle geprueft, Probleme:',bad);process.exit(bad?1:0)
