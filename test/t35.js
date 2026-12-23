// الموظفون: اسم ورمز لكل موظف، صلاحيات محدودة، وسجل بمن سجّل ماذا
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"');localStorage.setItem('kh:news','99');window.__opened=[];window.open=u=>{window.__opened.push(u);return null}});
await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
const IT=(id,n,pr)=>['cat',id,{id,n,c:'قواطع',u:'قطعة',k:'',usd:false,cost:Math.round(pr*0.7),pr,pw:pr,pj:pr,q0:50,min:0,del:false,at:1}];
await p.evaluate(a=>__T.putMany(a),[IT('A','قاطع 16 أمبير',1500),IT('B','لمبة ليد',500),['meta','name','محل الاختبار'],
  ['ppl','C1',{id:'C1',n:'أبو أحمد',ty:'c',lv:'r',ph:'',addr:'',note:'',b0:0,del:false,at:1}],['ppl','S1',{id:'S1',n:'مؤسسة النور',ty:'s',lv:'',ph:'',addr:'',note:'',b0:0,del:false,at:1}]]);
// شراء ومصروف سجّلهما المالك من قبل: لا يراهما الموظف
await p.evaluate(()=>{const d=__T.dstr(),X=(id,k,o)=>['days',id,{id,k,no:1,pid:null,d:d+' 08:00',doc:d,lv:'r',disc:0,paid:0,pm:'cash',note:'',void:false,at:1,...o},d];
  __T.putMany([X('B1','buy',{pid:'S1',L:[{i:'A',n:'قاطع 16 أمبير',u:'قطعة',f:1,q:10,p:1050,c:1050}],tot:10500}),X('E1','exp',{amt:700,ec:'كهرباء المحل'})])});
const txt=s=>p.$eval(s,e=>e.innerText.replace(/\s+/g,' ').trim());
const toast=()=>p.$eval('#toast',e=>e.textContent.trim()).catch(()=>'');
const go=async v=>{await p.evaluate(v=>{location.hash='#'+v},v);await p.waitForTimeout(250)};
const shut=()=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
const login=async(who,pin)=>{await p.waitForSelector('#lock');if(await p.$('#lk-u'))await p.selectOption('#lk-u',who);await p.fill('#lk-p',pin);await p.click('#lk-f button');await p.waitForTimeout(500)};

// 1) المالك يضع رمز القفل، ثم يضيف موظفاً من لوحة الإعدادات
await p.evaluate(async()=>{const s='AAAAAAAAAAAAAAAAAAAAAA';__T.LS.set('kh:pin',{s,h:await __T.pinHash('1234',s),t:0,r:null})});
await go('settings');
chk('settings: employees section shown to the owner',(await txt('#stf')).includes('الموظفون'),true);
await p.click('#stf [data-act=stfAdd]');await p.fill('#modals input[name=n]','سامر');await p.fill('#modals input[name=p1]','5678');await p.fill('#modals input[name=p2]','5678');await p.click('#modals form .btn.pri');await p.waitForTimeout(500);
chk('employee added, listed with today count',/سامر.*اليوم: 0 حركة/.test(await txt('#stf')),true);
chk('stored hashed: no raw PIN, owner hash synced with the list',await p.evaluate(()=>{const s=__T.M.set.staff,id=Object.keys(s).find(k=>k!=='o');return [JSON.stringify(s).includes('5678'),typeof s[id].h,!!s.o,JSON.stringify(__T.LS.get('kh:staff',null))===JSON.stringify(s)]}),[false,'string',true,true]);
chk('owner cannot remove the lock while employees exist',await p.evaluate(()=>{__T.ACT.pinOff();return document.querySelector('#toast')&&document.querySelector('#toast').textContent}),'احذف الموظفين أولاً: رمزك يحمي صلاحياتهم');
const sid=await p.evaluate(()=>__T.stfIds()[0]);

// 2) القفل: يختار المستخدم، والرمز الخطأ مرفوض
await p.evaluate(()=>__T.lockNow());
chk('lock screen lists owner and employee',await p.$$eval('#lk-u option',a=>a.map(o=>o.textContent)),['المالك','سامر']);
await login(sid,'1234');
chk('employee PIN is not the owner PIN: refused, still locked',[!!(await p.$('#lock')),await p.evaluate(()=>__T.S.who)],[true,'']);
await login(sid,'5678');
chk('employee in: no lock, body marked, who set',[!(await p.$('#lock')),await p.evaluate(()=>[document.body.classList.contains('staff'),__T.S.who])],[true,[true,sid]]);

// 3) ما يراه الموظف
await go('home');
const home=await txt('#main');
chk('home: no profit, no cash box; sale buttons and his name shown',[/ربح اليوم|الصندوق/.test(home),/أنت: سامر/.test(home),/بيع مفرق/.test(home)],[false,true,true]);
chk('nav (phone): «more» hidden, only the four work tabs',await p.$$eval('#nav a',a=>a.filter(e=>getComputedStyle(e).display!=='none').map(e=>e.dataset.v)),['home','sell','jobs','items']);
for(const v of ['reports','settings','cash','buy'])await go(v),chk('#'+v+' goes back to home',await p.evaluate(()=>__T.ui.view),'home');
for(const w of [390,1000]){await p.setViewportSize({width:w,height:844});await go('home');await go('items');
  chk(`items (${w}): prices without the cost or the stock value; one tool: the price list`,[await p.evaluate(()=>/الكلفة|1,050/.test(document.querySelector('#main').textContent)),/1,500/.test(await txt('#main')),await p.$$eval('#main .head [data-act]',a=>a.map(e=>e.dataset.act))],[false,true,['priceList']])}
await p.setViewportSize({width:390,height:844});
await p.click('[data-act=priceList]');await p.waitForTimeout(150);chk('price list for the employee has no cost',await p.evaluate(()=>/الكلفة|1,050/.test(document.querySelector('#modals').textContent)),false);await shut();
await go('home');chk('home: latest entries without the purchase and the expense',/مؤسسة النور|كهرباء المحل|فاتورة شراء|مصروف/.test(await txt('#main')),false);
await go('docs');chk('log: no purchase, expense or supplier, and their types are not offered',[await txt('#dl'),await p.$$eval('[data-in=dk] option',a=>a.filter(o=>['buy','bret','po','adj','exp','cash'].includes(o.value)).length)],['0 حركة لا حركات في هذه الفترة',0]);
await go('people');chk('accounts: customers and workshops only',/المورد|مؤسسة النور/.test(await txt('#main')),false);

// 4) ما يُمنع
const denied=async html=>{await p.evaluate(h=>{document.body.insertAdjacentHTML('beforeend',h)},html);await p.evaluate(()=>document.querySelector('#t1').click());await p.waitForTimeout(100);const t=await toast();await p.evaluate(()=>document.querySelector('#t1').remove());return t};
chk('cancel invoice denied',await denied('<button id="t1" data-act="voidTx" data-id="x">x</button>'),'هذا الإجراء لصاحب المحل');
chk('purchase invoice denied',await denied('<button id="t1" data-act="new" data-k="buy">x</button>'),'هذا الإجراء لصاحب المحل');
chk('payment to a supplier denied',await denied('<button id="t1" data-act="vch" data-k="pay">x</button>'),'هذا الإجراء لصاحب المحل');
for(const a of ['itemNew','itemsMenu','bulkPrice','importItems','starter'])chk(a+' denied',await denied(`<button id="t1" data-act="${a}">x</button>`),'هذا الإجراء لصاحب المحل');
chk('a purchase by its link denied',await denied('<button id="t1" data-act="tx" data-id="B1">x</button>'),'هذا الإجراء لصاحب المحل');
chk('a supplier by its link denied',await denied('<button id="t1" data-act="party" data-id="S1">x</button>'),'هذا الإجراء لصاحب المحل');
chk('edit an item (and its cost) denied',await denied('<button id="t1" data-act="item" data-id="A">x</button>'),'هذا الإجراء لصاحب المحل');

// 5) يبيع ويقبض: الحركة تحمل اسمه
await go('sell');
const sale=await p.evaluate(async()=>{const e=__T.ui.ed;e.pid='C1';e.L.push({i:'A',n:'قاطع 16 أمبير',u:'قطعة',q:2,p:1500,c:1050,f:1});e.paid=1000;await __T.edSave();const t=__T.M.all[0];return [t.k,t.wo,t.tot]});
chk('sale saved with his id',sale,['sale',sid,3000]);
await p.waitForSelector('#modals .rcpt');
chk('sale window says who recorded it',(await txt('#modals .mback:last-child')).includes('سجّلها: سامر'),true);
chk('no edit/cancel buttons act: edit denied',await denied('<button id="t1" data-act="editTx" data-id="'+(await p.evaluate(()=>__T.M.all[0].id))+'">x</button>'),'هذا الإجراء لصاحب المحل');
await shut();
await p.evaluate(()=>__T.voucher('rcpt',{pid:'C1'}));await p.waitForSelector('#modals form');await p.fill('#modals [name=amt]','500');await p.click('#modals form .btn.pri');await p.waitForTimeout(400);
chk('receipt allowed and stamped',await p.evaluate(()=>{const t=__T.M.all.find(x=>x.k==='rcpt');return t&&[t.wo,t.amt]}),[sid,500]);
await shut();

// 6) المالك: يدخل برمزه، يرى سجل الموظف، ويلغي
await p.evaluate(()=>__T.lockNow());await login('','5678');
chk('owner PIN needed for the owner (employee PIN refused)',[!!(await p.$('#lock')),await p.evaluate(()=>__T.S.who)],[true,sid]);
await login('','1234');
chk('owner in: not marked as staff, full nav back',[await p.evaluate(()=>[__T.S.who,document.body.classList.contains('staff')]),await p.$$eval('#nav a',a=>a.filter(e=>getComputedStyle(e).display!=='none').length)],[['',false],5]);
await go('settings');chk('employee today: 2 transactions, sales total',/سامر.*اليوم: 2 حركة · 3,000/.test(await txt('#stf')),true);
await p.click('#stf [data-act=stfLog]');
chk('employee log lists both his records',(await p.$$('#modals .mback:last-child .li')).length,2);
await shut();
await go('home');chk('owner home shows profit again',/ربح اليوم/.test(await txt('#main')),true);

// 6ب) لكلٍّ فاتورته غير المحفوظة، ونافذة المالك المفتوحة قبل القفل لا تبقى للموظف، ورابط الطلب الذي وصل أثناء القفل يبقى
await p.evaluate(async()=>{await __T.openEd('buy',{pid:'S1',lines:[{i:'A',n:'قاطع 16 أمبير',u:'قطعة',f:1,q:7,p:1050,c:1050}]})});await p.waitForTimeout(500);
await p.evaluate(()=>__T.showTx('B1'));chk('owner: a purchase window is open over his unsaved purchase',/مؤسسة النور/.test(await txt('#modals')),true);
await p.evaluate(()=>__T.lockNow());
await p.evaluate(async()=>{location.hash='#in='+await __T.packObj({v:1,t:'r',id:'q1',w:'ورشة الأمل',ph:'0944000001',j:'بيت',a:'',n:'',d:__T.dstr(),L:[['قاطع 16 أمبير',2,'قطعة']]})});await p.waitForTimeout(300);
await login(sid,'5678');
chk('employee: the owner window is gone, the order that came while locked is there',await p.evaluate(()=>[document.querySelectorAll('#modals .mback').length,/ورشة الأمل/.test(document.querySelector('#modals').textContent),/مؤسسة النور/.test(document.body.innerText)]),[1,true,false]);
await shut();await go('sell');chk('employee: an empty sale, not the owner purchase',await p.evaluate(()=>[__T.ui.ed.k,__T.ui.ed.L.length]),['sale',0]);
await p.fill('#ed-q','لمبة');await p.press('#ed-q','Enter');await p.waitForTimeout(500);
await p.evaluate(()=>__T.lockNow());await login('','1234');await go('sell');
chk('owner: his unsaved purchase is back',await p.evaluate(()=>[__T.ui.ed.k,__T.ui.ed.pid,__T.ui.ed.L.map(l=>[l.i,l.q])]),['buy','S1',[['A',7]]]);
await p.evaluate(()=>__T.lockNow());await login(sid,'5678');await go('sell');
chk('employee: his own unsaved sale is back',await p.evaluate(()=>[__T.ui.ed.k,__T.ui.ed.L.map(l=>l.i)]),['sale',['B']]);
await p.evaluate(()=>{__T.ui.ed.L=[];__T.lockNow()});await login('','1234');await go('sell');await p.click('[data-act=edClose]');await p.click('#modals [data-ok]');await p.waitForTimeout(300);
chk('closing the draft clears it',await p.evaluate(()=>localStorage.getItem('kh:draft')),null);

// 7) إعادة فتح البرنامج: القفل يعرف الموظفين قبل تحميل البيانات
await p.reload();await p.waitForSelector('#lock');
chk('reopen: lock lists the employee from the local copy',await p.$$eval('#lk-u option',a=>a.length),2);
await login(sid,'5678');chk('employee again after reopen',await p.evaluate(()=>[__T.S.who,document.body.classList.contains('staff')]),[sid,true]);

// 8) إيقاف الموظف وهو داخل: يُطرد إلى القفل ولا يظهر في القائمة
await p.evaluate(()=>{__T.S.who='';__T.LS.del('kh:who')});await p.evaluate(()=>__T.lockNow());await login('','1234');
await go('settings');await p.click('#stf [data-act=stfOff]');await p.waitForTimeout(300);
await p.evaluate(()=>__T.lockNow());
chk('disabled employee not offered on the lock screen',await p.$$eval('#lk-u option',a=>a.length),1);
await login('','1234');
// 9) حذف الموظف: يبقى سجله على الحركات، وإلغاء القفل يصير ممكناً
await go('settings');await p.click('#stf [data-act=stfDel]');await p.click('#modals [data-ok]');await p.waitForTimeout(400);
chk('deleted: list gone, his transactions kept, lock can be removed',[await p.evaluate(()=>[__T.stfIds().length,__T.M.all.filter(t=>t.wo).length,__T.stfName(Object.values(__T.M.all).find(t=>t.wo).wo)]),await p.evaluate(()=>{__T.ACT.pinOff();return !!document.querySelector('#modals form')})],[[0,2,'موظف سابق'],true]);

// 9ب) جوال الموظف (لا رمز قفل محلي عليه؛ رمز المالك يصله مع القائمة) حين يحذف المالك آخر موظف من جواله: يُقفل ولا يصير جوال المالك
{const pin=await p.evaluate(()=>localStorage.getItem('kh:pin'));
await p.evaluate(async()=>{const s='BBBBBBBBBBBBBBBBBBBBBB',o=JSON.parse(localStorage.getItem('kh:pin'));__T.putMany([['meta','staff',{e9:{n:'رامي',s,h:await __T.pinHash('9999',s)},o:{s:o.s,h:o.h}}]]);localStorage.removeItem('kh:pin')});await p.waitForTimeout(200);
await p.evaluate(()=>__T.lockNow());await login('e9','9999');chk('employee in on a phone without a local lock',await p.evaluate(()=>[__T.S.who,!!localStorage.getItem('kh:pin')]),['e9',false]);
await p.evaluate(()=>__T.put('meta','staff',null));await p.waitForTimeout(300);
chk('last employee deleted: his phone locks at once',[!!(await p.$('#lock')),await p.$('#lk-u')],[true,null]);
await login('','9999');chk('his old PIN does not open it',!!(await p.$('#lock')),true);
await login('','1234');chk('the owner PIN does, with the owner lock kept on it',[!!(await p.$('#lock')),await p.evaluate(()=>[__T.S.who,!!localStorage.getItem('kh:pin')])],[false,['',true]]);
await p.evaluate(v=>localStorage.setItem('kh:pin',v),pin)}

// 10) شاشة صغيرة
await p.setViewportSize({width:360,height:740});await go('settings');
chk('360 px: no horizontal overflow in settings',await p.evaluate(()=>document.documentElement.scrollWidth<=360),true);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
