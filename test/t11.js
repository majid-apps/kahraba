const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await c.route(/fonts\.g/,r=>r.abort());await c.route(/sw\.js/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return p};
const U='http://localhost:8765/';
// fresh device opening root -> chooser
const a=await mk();await a.goto(U);await a.waitForTimeout(600);
console.log('fresh root:',(await a.textContent('main')).replace(/\s+/g,' ').slice(0,120),'| nav',await a.evaluate(()=>getComputedStyle(document.querySelector('#nav')).display));
await a.screenshot({path:'test/role.png'});
await a.click('[data-act=roleBuy]');await a.waitForTimeout(300);console.log('after buyer:',location=await a.evaluate(()=>location.hash),await a.textContent('main h1'));
await a.evaluate(()=>{location.hash='home'});await a.waitForTimeout(300);console.log('buyer tries home ->',await a.evaluate(()=>location.hash),await a.textContent('main h1'));
await a.reload();await a.waitForTimeout(500);console.log('buyer reload ->',await a.evaluate(()=>location.hash),'sync visible',await a.evaluate(()=>getComputedStyle(document.querySelector('#sync')).display));
// buyer switching to shop
await a.click('[data-act=roleSwitch]');await a.waitForTimeout(200);await a.click('#modals .btn.pri, #modals .btn.bad');await a.waitForTimeout(400);console.log('after switch:',await a.evaluate(()=>location.hash),'nav',await a.evaluate(()=>getComputedStyle(document.querySelector('#nav')).display));
// fresh device choosing shop
const s=await mk();await s.goto(U);await s.waitForTimeout(500);await s.click('[data-act=roleShop]');await s.waitForTimeout(200);await s.click('#modals .btn.pri, #modals .btn.bad');await s.waitForTimeout(400);console.log('shop chosen:',await s.evaluate(()=>location.hash),(await s.textContent('main')).replace(/\s+/g,' ').slice(0,60));
// fresh device opening #order directly -> buyer
const o=await mk();await o.goto(U+'#order');await o.waitForTimeout(500);await o.goto(U);await o.waitForTimeout(500);console.log('order-first then root ->',await o.evaluate(()=>location.hash),await o.evaluate(()=>localStorage.getItem('kh:role')));
console.log('errs',errs);await b.close()})();
