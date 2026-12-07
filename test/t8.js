const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const sc of ['light','dark']){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme:sc});const p=await c.newPage();await p.addInitScript(()=>{if(!localStorage.getItem('kh:role'))localStorage.setItem('kh:role','"shop"')});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file://'+process.cwd()+'/send/daftar-kahraba.html');await p.waitForTimeout(800);
if(sc==='dark'){await p.click('[data-act=starter]');await p.waitForTimeout(300);const m=await p.$('#modals .btn.pri');if(m)await m.click();await p.waitForTimeout(300);
 await p.evaluate(()=>{document.querySelectorAll('#modals>*').forEach(x=>x.remove());location.hash='home'});await p.waitForTimeout(400);await p.click('.sell2 .gold');await p.waitForTimeout(200);for(const q of ['قاطع','لمبة','شريط']){await p.fill('#ed-q',q);await p.press('#ed-q','Enter')}await p.click('[data-act=edSave]');await p.waitForTimeout(400);await p.keyboard.press('Escape');await p.evaluate(()=>{location.hash='home'});await p.waitForTimeout(400)}
await p.evaluate(()=>{document.querySelectorAll('.banner,#modals>*').forEach(b=>b.remove())});
await p.screenshot({path:`test/home-${sc}.png`});await p.evaluate(()=>scrollTo(0,700));await p.screenshot({path:`test/home-${sc}2.png`});console.log(sc,e)}await b.close()})();
