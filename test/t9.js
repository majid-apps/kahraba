const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await c.newPage();await p.addInitScript(()=>{if(!localStorage.getItem('kh:role'))localStorage.setItem('kh:role','"shop"')});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file://'+process.cwd()+'/send/daftar-kahraba.html');await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.setItem('kh:local',JSON.stringify({'meta/settings':{s:{name:'محل الكهرباء',phone:'0999 123 456',addr:'حماة'}}}))});await p.reload();await p.waitForTimeout(700);
console.log('header',await p.textContent('#shop'),'| title',await p.title());
await p.click('[data-act=starter]');await p.waitForTimeout(300);{const m=await p.$('#modals .btn.pri');if(m)await m.click()}await p.waitForTimeout(400);await p.evaluate(()=>{document.querySelectorAll('#modals>*').forEach(x=>x.remove());location.hash='home'});await p.waitForTimeout(300);
await p.click('.sell2 .gold');await p.waitForTimeout(200);for(const q of ['قاطع 16','لمبة']){await p.fill('#ed-q',q);await p.press('#ed-q','Enter')}
await p.click('[data-act=edSave]');await p.waitForTimeout(300);{const m=await p.$('#modals .btn.pri, #modals .btn.bad');if(m)await m.click()}await p.waitForTimeout(500);console.log('btns',await p.evaluate(()=>[...document.querySelectorAll('#modals [data-act]')].map(b=>b.dataset.act+':'+b.innerText)));
const pop=p.context().waitForEvent('page',{timeout:3000}).catch(()=>null);const pr=await p.$('#modals [data-act=printIt]');if(pr)await pr.click();const w=await pop;
if(w){await w.waitForLoadState();await w.setViewportSize({width:320,height:700});await w.screenshot({path:'test/inv.png',fullPage:true});console.log('inv text',(await w.textContent('body')).slice(0,160))}else console.log('no print popup; modal:',(await p.textContent('#modals')).slice(0,200));
const txt=await p.evaluate(()=>document.querySelector('#modals')?.innerText.slice(0,120));console.log('modal',txt);
console.log('errs',e);await b.close()})();
