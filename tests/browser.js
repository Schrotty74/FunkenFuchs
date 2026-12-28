// Spielablauf im echten Browser, braucht Playwright. Aufruf: node tests/browser.js
// Ablauf im Browser: Start, Pause, Grafikwechsel in der Pause, Sieg, naechstes Level, Game over, Finale
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),e=[];const p=await b.newPage({viewport:{width:900,height:600}});p.on('pageerror',x=>e.push(x.message));await p.addInitScript(()=>{if(!localStorage.getItem('fips-sonnensplitter-1'))localStorage.setItem('fips-sonnensplitter-1','{"lang":"de","diff":"leicht","done":{"dschungel:leicht":{"g":2,"s":70}}}')});await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1500);
const dlg=()=>p.$eval('#dlg',d=>d.hidden?null:d.innerText.replace(/\n+/g,' | '));const st=()=>p.evaluate(()=>[__fips.W.li,__fips.mode,document.getElementById('gl').style.visibility]);
console.log('alter Spielstand',await p.$eval('.lv small',x=>x.textContent),await st());
await p.click('#bHelp');await p.click('#box .big');
await p.click('#lv-riff');await p.click('#start');await p.waitForTimeout(500);const y=await p.evaluate(()=>__fips.W.p.y);for(let i=0;i<6;i++){await p.keyboard.press('Space');await p.waitForTimeout(180)}console.log('schwimmt',Math.round(await p.evaluate(()=>__fips.W.p.y)-y),await st());
await p.keyboard.press('p');await p.click('#box >> text=Grafik');await p.click('#g-hoch');await p.click('text=Fertig');console.log('nach Grafik',await dlg());await p.click('text=Weiter');
const win=()=>p.evaluate(()=>{const W=__fips.W;W.bossDead=true;W.p.x=W.ex.x;W.p.y=W.ex.y;W.p.vy=0});
await win();await p.waitForTimeout(5000);console.log(await dlg());await p.click('#box .big');await p.waitForTimeout(500);console.log(await st());
await p.evaluate(()=>{const W=__fips.W;W.lives=1;W.p.y=2000;W.p.hp=1});await p.waitForTimeout(5000);console.log(await dlg());
await p.evaluate(()=>__fips.start(Sim.LEVELS.length-1));await p.waitForTimeout(300);await win();await p.waitForTimeout(5000);console.log(await dlg());await p.click('text=Zum Menü');await p.waitForTimeout(2500);console.log(await st());console.log('Fehler',e);await b.close()})()
