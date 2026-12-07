const {chromium}=require('playwright');const D='/tmp/claude-0/s/456348499498/scratchpad/kahraba/';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();await p.addInitScript(()=>{if(!localStorage.getItem('kh:role'))localStorage.setItem('kh:role','"shop"')});
const errs=[];p.on('pageerror',x=>errs.push(x.message));await p.route('**/fonts.g*/**',r=>r.abort());
const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(150)};
const ok=async()=>{await p.click('#modals [data-ok]');await p.waitForTimeout(120)};
const X=async()=>{while(await p.$('#modals .mback'))await p.click('#modals .mback:last-child [data-x]');};
const st=n=>p.evaluate(n=>{const it=Object.values(window.__M?__M().items:{});return null},n);
await p.goto('file://'+D+'out/index.html');await p.waitForTimeout(400);
// paste import
await go('items');await p.click('[data-act=itemsMenu]');await p.click('#modals [data-act=importItems]');
await p.fill('#imp','الاسم\tالتصنيف\nقاطع 16\tقواطع\tقطعة\t10000\t15000\t13000\t14000\t50\t10\tB16\nلمبة 12\tإنارة\tقطعة\t4000\t6000\t5000\t5500\t100\t20');
await p.dispatchEvent('#imp','input');console.log('import preview:',await p.textContent('#impi'));await p.click('#impgo');await p.waitForTimeout(200);
const stock=async n=>{await go('items');await p.fill('[data-in=iq]',n);await p.waitForTimeout(80);const r=await p.textContent('#il tbody tr td:nth-child(2)');await p.fill('[data-in=iq]','');return r};
console.log('stock B16:',await stock('قاطع 16'));
// sale by barcode then edit invoice qty
await go('sell');await p.fill('#ed-q','B16');await p.press('#ed-q','Enter');await p.fill('input[data-in=q][data-i="0"]','5');await p.click('[data-act=edSave]');await p.waitForTimeout(250);
console.log('after sale 5:',await (async()=>{await X();return stock('قاطع 16')})());
await go('docs');await p.click('#dl .li');await p.click('#modals [data-act=editTx]');await p.waitForTimeout(200);
await p.fill('input[data-in=q][data-i="0"]','3');await p.click('[data-act=edSave]');await p.waitForTimeout(250);await X();
console.log('after edit to 3:',await stock('قاطع 16'));
// return 1 from invoice
await go('docs');await p.click('#dl .li');await p.click('#modals [data-act=retTx]');await p.waitForTimeout(200);
await p.fill('input[data-in=q][data-i="0"]','1');await p.click('[data-act=edSave]');await p.waitForTimeout(250);await X();
console.log('after return 1:',await stock('قاطع 16'));
// void the original sale
await go('docs');await p.selectOption('[data-in=dk]','sale');await p.waitForTimeout(100);await p.click('#dl .li');await p.click('#modals [data-act=voidTx]');await ok();await X();
console.log('after void sale:',await stock('قاطع 16'));
// quote -> sale
await go('home');await p.click('[data-act=new][data-k=quote]');await p.waitForTimeout(150);await p.fill('#ed-q','لمبة');await p.press('#ed-q','Enter');await p.fill('input[data-in=q][data-i="0"]','10');await p.click('[data-act=edSave]');await p.waitForTimeout(250);
console.log('stock lamp after quote (100):',await (async()=>{await X();return stock('لمبة')})());
await go('orders');await p.click('text=عرض سعر #1');await p.click('#modals [data-act=convQ][data-k=sale]');await p.waitForTimeout(200);
console.log('converted lines:',await p.evaluate(()=>document.querySelectorAll('#ed-lines .ln').length),'total',await p.textContent('#t-tot'));
await p.click('[data-act=edSave]');await p.waitForTimeout(250);await X();console.log('lamp after sale 10:',await stock('لمبة'));
// po -> buy with new cost
await go('buy');await p.click('[data-act=new][data-k=po]');await p.waitForTimeout(150);await p.fill('#ed-q','لمبة');await p.press('#ed-q','Enter');await p.fill('input[data-in=q][data-i="0"]','50');await p.click('[data-act=edSave]');await p.waitForTimeout(250);await X();
await go('buy');await p.click('text=طلبية من مورد #1');await p.click('#modals [data-act=convQ][data-k=buy]');await p.waitForTimeout(200);
await p.fill('input[data-in=p][data-i="0"]','4500');await p.click('[data-act=edSave]');await p.waitForTimeout(250);await X();
await go('items');await p.fill('[data-in=iq]','لمبة');await p.waitForTimeout(80);console.log('lamp row after buy:',(await p.textContent('#il tbody tr')).replace(/\s+/g,' '));await p.fill('[data-in=iq]','');
// stock count adj
await go('home');await p.evaluate(()=>{location.hash='items'});await p.waitForTimeout(100);await p.click('[data-act=itemsMenu]');await p.click('#modals [data-act=new][data-k=adj]');await p.waitForTimeout(200);
await p.fill('#ed-q','قاطع 16');await p.press('#ed-q','Enter');console.log('adj h1',await p.textContent('main h1'),'lines',await p.evaluate(()=>[...document.querySelectorAll('#ed-lines .ln')].map(x=>x.innerText.replace(/\s+/g,' '))));await p.fill('input[data-in=act][data-i="0"]','40');console.log('lt0',await p.textContent('#lt0'),'active',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,90)), 'n act inputs',await p.evaluate(()=>document.querySelectorAll('input[data-in=act]').length));await p.click('[data-act=edSave]');await p.waitForTimeout(200);console.log('toast',await p.textContent('#toast'),'errs',errs,'hash',await p.evaluate(()=>location.hash),'ed',await p.evaluate(()=>document.querySelector('main h1')?.innerText),'after adj save modal:',await p.evaluate(()=>document.querySelector('#modals').innerText.slice(0,200)));await p.waitForTimeout(250);await X();
console.log('after count to 40:',await stock('قاطع 16'));
// voucher pay to supplier? receipt edit
await go('cash');await p.click('[data-act=vch][data-k=exp]');await p.fill('#modals [name=amt]','5000');await p.click('#modals form button.pri');await p.waitForTimeout(200);
await p.click('#modals [data-act=editV]');await p.waitForTimeout(100);await p.fill('#modals [name=amt]','7000');await p.click('#modals form button.pri');await p.waitForTimeout(200);await X();
console.log('cash kpis:',await p.evaluate(()=>[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\n/g,' '))));
// bulk price +10% on قواطع
await go('items');await p.click('[data-act=itemsMenu]');await p.click('#modals [data-act=bulkPrice]');await p.selectOption('#modals [name=c]','قواطع');await p.fill('#modals [name=pct]','10');await p.click('#modals form button.pri');await ok();await X();
await p.fill('[data-in=iq]','قاطع 16');await p.waitForTimeout(80);console.log('breaker after +10%:',(await p.textContent('#il tbody tr')).replace(/\s+/g,' '));
// backup -> clear -> restore
const data=await p.evaluate(()=>new Promise(r=>{const o=indexedDB.open('daftar-kahraba',1);o.onsuccess=()=>{const q=o.result.transaction('kv').objectStore('kv').get('remote');q.onsuccess=()=>r(Object.keys(q.result||{}).length)}}));console.log('local docs:',data);
console.log('ERRORS:',errs);await b.close()})();
