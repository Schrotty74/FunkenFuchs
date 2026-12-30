// Steuerung mit Fingern, braucht Playwright. Aufruf: node tests/touch.js
// Im Spiel muss jede Berührung abgefangen sein (sonst zeigt iOS die Textlupe), Knöpfe in Leiste und Menü müssen weiter gehen
const {chromium}=require('playwright'),assert=require('assert');(async()=>{const b=await chromium.launch(),e=[];
const p=await b.newPage({viewport:{width:390,height:780},hasTouch:true,isMobile:true});p.on('pageerror',x=>e.push(x.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{window.P=[];addEventListener('touchstart',e=>P.push(e.defaultPrevented))});
const c=await p.context().newCDPSession(p),send=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
const mid=async s=>{const r=await(await p.$(s)).boundingBox();return[r.x+r.width/2,r.y+r.height/2]},on=()=>p.$$eval('#touch .on',a=>a.map(x=>x.id).join()),last=()=>p.evaluate(()=>P.at(-1)),mode=()=>p.evaluate(()=>__fips.mode);
await p.tap('#start');await p.waitForTimeout(400);assert.equal(await last(),false);assert.equal(await mode(),'play');
const ids=await p.$$eval('#touch button',a=>a.map(x=>x.id)),L=await mid('#'+ids[0]),R=await mid('#'+ids[1]),J=await mid('#tj');
await send('touchStart',R);assert.equal(await last(),true);const x=await p.evaluate(()=>__fips.W.p.x);await p.waitForTimeout(900);
assert.equal(await on(),ids[1]);assert(await p.evaluate(()=>__fips.W.p.x)>x+40,'läuft nicht');
await send('touchMove',[R[0]-12,R[1]-60]);assert.equal(await on(),ids[1],'abgerutschter Finger');
await send('touchMove',L);assert.equal(await on(),ids[0],'Gleiten nach links');
await send('touchStart',L,J);assert.equal(await last(),true);await p.waitForTimeout(80);assert.equal((await on()).split(',').length,2,'zwei Finger');
await send('touchEnd');assert.equal(await on(),'');
await p.tap('#hud button:last-of-type');await p.waitForTimeout(200);assert.equal(await last(),false);assert.equal(await mode(),'pause');
await p.tap('#box .big');await p.waitForTimeout(200);assert.equal(await mode(),'play');
assert.deepEqual(e,[]);console.log('Fingersteuerung in Ordnung');await b.close()})().catch(x=>{console.error(x.message);process.exit(1)})
