// Bilder für die Spielanleitung, landen in dist/bilder/. Aufruf über tools/anleitung.sh
// Screenshots for the game guide, written to dist/bilder/. Run through tools/anleitung.sh
const path=require('path'),fs=require('fs'),ROOT=path.resolve(__dirname,'..'),PAGE='file://'+ROOT+'/index.html',TMP=ROOT+'/dist/bilder/';fs.mkdirSync(TMP,{recursive:true});
const {chromium}=require('playwright'),l=process.argv[2],set=process.argv[3],O=TMP;(async()=>{const b=await chromium.launch({args:['--enable-gpu']});
const P=async(w,h,g,o={})=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,...o});await c.addInitScript(([l,g])=>localStorage.setItem('fips-sonnensplitter-1',JSON.stringify({lang:l,gfx:g,diff:'mittel',done:{'dschungel:mittel':{g:3,s:80},'hoehle:mittel':{g:1,s:90}}})),[l,g]);const p=await c.newPage();await p.goto(PAGE);await p.waitForTimeout(3500);return p};
const go=(p,i,c)=>p.evaluate(([i,c])=>{const F=__fips;F.start(i);const W=F.W;let y=2;for(let r=15;r>6;r--)if(Sim.at(W,c,r)===0&&Sim.at(W,c,r+1)===1){y=r;break}W.p.x=c*48;W.p.y=y*48+5;F.follow(true)},[i,c]);
if(set==='ui'){const p=await P(1280,720,'ultra');await p.screenshot({path:O+l+'-menu.png'});
// Mittelpunkte der Menüknöpfe in Prozent, für die Zahlen im Menübild der Anleitung
const pins=await p.evaluate(()=>Object.fromEntries(['lang','levels','diff','bGfx','bBench','bKeys','bHelp','start'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return[id,[((r.x+r.width/2)/innerWidth*100).toFixed(1),((r.y+r.height/2)/innerHeight*100).toFixed(1)]]})));fs.writeFileSync(O+l+'-pins.json',JSON.stringify(pins));
const kp=await P(1280,720,'ultra');await kp.click('#bKeys');await kp.waitForTimeout(300);await(await kp.$('#box')).screenshot({path:O+l+'-keys.png'});
const bp=await P(1280,720,'ultra');await bp.click('#bBench');await bp.waitForTimeout(300);await(await bp.$('#box')).screenshot({path:O+l+'-bench.png'});await bp.click('#box .btns button.big');await bp.waitForTimeout(9000);await bp.screenshot({path:O+l+'-bench-run.png'});
await p.addStyleTag({content:'#toast{display:none!important}'});await go(p,2,8);await p.evaluate(()=>{const W=__fips.W;W.coins=37;W.gems[0].g=1;W.p.hp=2});await p.waitForTimeout(1500);await p.screenshot({path:O+l+'-hud.png'});
await p.keyboard.press('p');await p.waitForTimeout(300);await(await p.$('#box')).screenshot({path:O+l+'-pause.png'});await p.click('#box >> text='+(l==='en'?'Graphics':'Grafik'));await p.waitForTimeout(300);await(await p.$('#box')).screenshot({path:O+l+'-gfx.png'});
const q=await P(844,390,'ultra',{hasTouch:true,isMobile:true});await q.addStyleTag({content:'#toast{display:none!important}'});await go(q,3,20);await q.waitForTimeout(1200);await q.screenshot({path:O+l+'-touch.png'})}
else for(const g of set==='low'?['niedrig','mittel']:['hoch','ultra']){const p=await P(1280,720,g);await p.addStyleTag({content:'#toast,#hud{display:none!important}'});await go(p,4,8);await p.waitForTimeout(g==='ultra'?4500:2500);await p.screenshot({path:O+'g-'+g+'.png'})}
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
