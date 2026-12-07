const {chromium}=require('playwright');const fs=require('fs');
const D='/tmp/claude-0/s/456348499498/scratchpad/kahraba/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:860}});
await ctx.addInitScript({content:fs.readFileSync(D+'test/mock.js','utf8')});
const p=await ctx.newPage();await p.addInitScript(()=>{if(!localStorage.getItem('kh:role'))localStorage.setItem('kh:role','"shop"')});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))errs.push('CONSOLE '+m.text())});
await p.route('**/fonts.g*/**',r=>r.abort());
await p.goto('file://'+D+'out/index.html');await p.waitForTimeout(400);
console.log('badge:',await p.textContent('#sync'));
await p.goto('file://'+D+'out/index.html#items');await p.waitForTimeout(200);
await p.click('[data-act=itemNew]');await p.fill('#modals [name=n]','قاطع 32 أمبير');await p.fill('#modals [name=cost]','20000');await p.click('#calcp');await p.fill('#modals [name=q0]','30');await p.click('#modals form button.pri');await p.waitForTimeout(300);
console.log('store keys:',Object.keys(await p.evaluate(()=>window.__store())));
// offline sale
await p.evaluate(()=>window.__offline=true);
await p.goto('file://'+D+'out/index.html#sell');await p.waitForTimeout(200);
await p.fill('#ed-q','قاطع 32');await p.press('#ed-q','Enter');await p.click('[data-act=edSave]');await p.waitForTimeout(500);
console.log('offline badge:',await p.textContent('#sync'),'| outbox:',await p.evaluate(()=>JSON.parse(localStorage.getItem('kh:out')).length));
await p.click('#modals [data-x]');
console.log('stock shown while offline:',await p.evaluate(()=>{location.hash='items';return 1}));await p.waitForTimeout(200);
console.log(await p.textContent('#il tbody tr td:nth-child(2)'));
// external write from another device (merge test): add a party directly
await p.evaluate(()=>window.__ext('ppl/b0',{p:{zz1:{id:'zz1',n:'زبون من جهاز آخر',ty:'c',b0:0,del:false}}}));
await p.evaluate(()=>window.__offline=false);await p.waitForTimeout(2600);
console.log('online badge:',await p.textContent('#sync'),'| outbox:',await p.evaluate(()=>JSON.parse(localStorage.getItem('kh:out')).length));
const st=await p.evaluate(()=>window.__store());const days=Object.keys(st).filter(k=>k.startsWith('days/'));
console.log('days docs:',days,'tx count:',Object.keys(st[days[0]].t).length);
console.log('parties in ppl/b0:',Object.keys(st['ppl/b0']||{}).length?Object.keys(st['ppl/b0'].p):null);
await p.goto('file://'+D+'out/index.html#people');await p.waitForTimeout(400);console.log('people list:',await p.textContent('#pl'));
// reload: data from store
await p.reload();await p.waitForTimeout(600);await p.goto('file://'+D+'out/index.html#home');await p.waitForTimeout(1500);
console.log('home kpi after reload:',await p.textContent('.hero-main'));
// backup download via capability
await p.goto('file://'+D+'out/index.html#settings');await p.waitForTimeout(300);await p.click('[data-act=backup]');await p.waitForTimeout(200);
const sv=await p.evaluate(()=>window.__saved&&{f:window.__saved.filename,n:window.__saved.data.length});console.log('saved:',sv);
await p.screenshot({path:D+'test/20-settings-desktop.png'});
await p.goto('file://'+D+'out/index.html#sell');await p.waitForTimeout(300);await p.fill('#ed-q','قاطع');await p.waitForTimeout(150);
await p.screenshot({path:D+'test/21-sell-desktop.png'});
console.log('ERRORS:',errs);await b.close()})();
