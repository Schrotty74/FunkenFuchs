// Prüft mit der echten Sprungphysik, ob Fips jeden Block und jeden Funken erreicht, auch wenn alle Kisten schon zerschlagen sind.
// Aufruf: node tests/erreichbar.js index.html [Level 0-19]
const {Sim}=require('./level.js');const T=48,H=Sim.H;
function pruefe(li,diff='mittel'){const W=Sim.make(li,diff);W.es=[];W.dens=[];W.cps=[];W.ex=null;W.hasBoss=false;
 const at=(x,y)=>Sim.at(W,x,y),boxes=[];for(let y=0;y<H;y++)for(let x=0;x<W.w;x++)if(at(x,y)===2||at(x,y)===3)boxes.push([x,y,at(x,y)]);
 for(let y=H-1;y>=0;y--)for(let x=0;x<W.w;x++)if(at(x,y)===2&&![1,2,3].includes(at(x,y+1)))W.g[y*W.w+x]=0;/* zerschlagbare Kisten sind weg */
 const g0=W.g.slice(),seen=new Uint8Array(W.w*H),hit=new Set,todo=[],done=new Set;
 const put=(x,y)=>{const k=y*W.w+x;if(!done.has(k)){done.add(k);todo.push([x,y])}};
 const solid=v=>[1,2,3,4,5,6,9].includes(v);
 for(let x=0;x<W.w;x++)for(let y=6;y<H;y++)if(at(x,y)===1&&!solid(at(x,y-1))&&at(x,y-1)!==7)put(x,y-1);
 const p0=structuredClone(W.p);
 const run=(px,py,vx,d,hold,late,wait,ride)=>{Object.assign(W.p,structuredClone(p0),{x:px,y:py,vx,vy:0,on:true,coy:5,ride:ride||0,hp:9,inv:999,lives:9});
  for(let f=0;f<100;f++){const j=f>=wait&&f<wait+hold,dd=f>=wait+late?d:0;W.p.hp=9;W.p.inv=999;W.room=p0.x>=0&&W.p.x>=W.main*T;Sim.step(W,{l:dd<0,r:dd>0,j,jp:hold>0&&f===wait});W.ev.length=0;W.items.length=0;const p=W.p;if(p.dead||p.y>H*T)break;
   for(const q of[p.y-1,p.y+21,p.y+40]){const y=Math.floor(q/T),x=Math.floor((p.x+14)/T);if(y>=0&&y<H)seen[y*W.w+x]=1}
   if(f>wait+3&&p.on){if(!p.ride){const x=Math.floor((p.x+14)/T),y=Math.floor((p.y+20)/T);if(y>=0&&solid(at(x,y+1)))put(x,y)}break}}
  W.over=0;W.lives=9;for(let i=0;i<W.g.length;i++)if(W.g[i]!==g0[i]){if(W.g[i]===4)hit.add(i);W.g[i]=g0[i]}};
 const jumps=(x,y,wait,ride)=>{for(const d of[-1,1])run(x,y,0,d,0,0,ride?0:45,ride);/* ein Stück gehen */for(const d of[-1,0,1])for(const [hold,late,vx]of d?[[60,0,d*5],[60,0,d*2.5],[60,0,0],[60,14,0],[60,24,0],[9,0,0],[9,0,d*5],[18,0,d*5]]:[[60,0,0]])run(x,y,vx,d,hold,late,wait,ride)};
 const loop=()=>{while(todo.length){const[x,y]=todo.pop();for(const o of[-12,0,10,20,32])jumps(x*T+o,(y+1)*T-42,0)}};loop();
 for(const f0 of W.ps.map(f=>f.id))for(let n=0;n<14;n++){const f=W.ps.find(f=>f.id===f0);if(!f)break;for(let i=0;i<12;i++){W.p.y=-900;W.p.vy=0;W.p.hp=9;Sim.step(W,{});W.ev.length=0}for(const o of[4,f.w/2-14,f.w-32])jumps(f.x+o,f.y-42,0,f.id)}
 loop();
 if(Sim.LEVELS[li].swim){/* unter Wasser kommt Fips überall hin, wo Platz ist */const q=[[3,H-5]];const ok=new Set;while(q.length){const[x,y]=q.pop(),k=y*W.w+x;if(x<0||x>=W.main||y<0||y>=H-1||ok.has(k)||[1,3,4,6,7,9].includes(at(x,y)))continue;ok.add(k);seen[k]=1;q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
  for(const k of ok)if(W.g[k-W.w]===3)hit.add(k-W.w);for(const c of W.cs)if(ok.has((c.y/T|0)*W.w+(c.x/T|0)))c.g=1}
 const bad=[];for(const[x,y,t]of boxes){const i=y*W.w+x;if(t===3?!hit.has(i):g0[i]===0&&!seen[i])bad.push((t===3?'Block':'Kiste')+' '+x+','+y)}
 for(const c of W.cs)if(!c.g)bad.push('Funken '+(c.x/T|0)+','+(c.y/T|0));return{bad,n:boxes.length,c:W.cs.length}}
module.exports={pruefe};
if(require.main===module){let sum=0;const only=process.argv[3];for(let li=0;li<Sim.LEVELS.length;li++){if(only!==undefined&&li!=only)continue;const r=pruefe(li);sum+=r.bad.length;console.log(li+1,Sim.LEVELS[li].id,r.n,'Blöcke',r.c,'Funken',r.bad.length?'NICHT erreichbar: '+r.bad.join(' | '):'alles erreichbar')}console.log('Nicht erreichbar:',sum);process.exit(sum?1:0)}
