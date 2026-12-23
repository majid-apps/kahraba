// يوم عمل كامل بضغطات اليد من الشاشات نفسها (لا من الدوال)، بأرقام محسوبة يدوياً:
// محل جديد ومشروع ورشة وبيع وقبض ومصروف؛ ثم لصق قائمة مواد وتعديل فاتورة ومرتجع وإلغاء وعرض سعر وطلبية وجرد ونسبة أسعار؛ ثم مادة بوحدتين
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
async function dev(name){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"');localStorage.setItem('kh:news','99')});
  await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
  const W=ms=>p.waitForTimeout(ms);
  return {p,W,go:async h=>{await p.evaluate(h=>{location.hash=h},h);await W(120)},txt:s=>p.$eval(s,e=>e.innerText.replace(/\s+/g,' ').trim()),
    top:s=>'#modals .mback:last-child '+s,shut:()=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close())),
    add:async(q)=>{await p.fill('#ed-q',q);await W(50);await p.press('#ed-q','Enter');await W(30)},
    qty:(i,v)=>p.fill(`input[data-in=q][data-i="${i}"]`,String(v)),
    save:async()=>{await p.click('[data-act=edSave]');await W(250)},
    stock:n=>p.evaluate(n=>{const T=__T,it=T.M.itemList.find(x=>x.n.includes(n));return T.M.stock[it.id]},n)}}

// ═════ 1) محل جديد: الإعدادات، المواد الجاهزة وأسعارها، مشروع ورشة، زوائد، دفعة، بيع مفرق وجملة، مصروف ═════
{const {p,W,go,txt,top,shut,add,qty,save,stock}=await dev('day');
await go('settings');await p.fill('#sf [name=name]','كهربائيات النور');await p.fill('#sf [name=cash0]','100000');await p.click('#sf button.pri');await W(100);
chk('settings saved: shop name in the header',await txt('#shop'),'كهربائيات النور');
await go('items');await p.click('[data-act=starter]');await p.click('#modals [data-ok]');await W(150);
chk('starter list added in full',await p.evaluate(()=>__T.M.itemList.length===new Set(__T.STARTER.flatMap(x=>x[2].split(';'))).size),true);
for(const [n,...v] of [['قاطع 1 فاز 16',10000,15000,13000,14000,50,10],['بريزة أرضي',5000,8000,7000,7500,100,20],['شريط 2.5',1000,1500,1300,1400,500,100],['لمبة ليد 12',4000,6000,5200,5500,8,10]]){
  await p.fill('[data-in=iq]',n);await W(80);await p.click('#il tbody tr >> nth=0');for(const [i,k] of ['cost','pr','pw','pj','q0','min'].entries())await p.fill(top(`[name=${k}]`),String(v[i]));await p.click(top('form button.pri'));await W(80)}
await go('jobs');await p.click('[data-act=jobNew]');await p.fill('#modals [name=n]','بيت أبو خالد');await p.click('#jw');await p.fill('#pp-q','ورشة أبو سمير');await p.click('#pp-new');await p.click(top('form button.pri'));await W(60);await p.click('#modals form button.pri');await W(150);
chk('project opened with its new workshop',[await txt('main h1'),await p.evaluate(()=>__T.M.partyList.map(x=>x.n+'/'+x.ty))],['بيت أبو خالد',['ورشة أبو سمير/w']]);
await p.click('[data-act=new][data-k=issue]');await W(120);await add('قاطع 16');await add('بريزة ارضي');await add('شريط 2.5');await qty(0,10);await qty(1,20);await qty(2,200);
await p.click('[data-act=addSvc]');await p.fill('input[data-in=p][data-i="3"]','50000');
chk('issue at workshop price: 10×14,000 + 20×7,500 + 200×1,400 + 50,000 labour',await txt('#t-tot'),'620,000');await save();await shut();
await p.click('[data-act=new][data-k=wret]');await W(120);chk('leftovers form lists the three materials, not the labour',await p.$$eval('#ed-lines .ln',a=>a.length),3);
await qty(1,3);await qty(2,45);await save();await shut();
chk('project: remaining 620,000 − 85,500 of leftovers',await p.evaluate(()=>__T.jobRem(__T.M.jobList[0].id)),534500);
await p.click('[data-act=vch][data-k=rcpt]');await p.fill('#modals [name=amt]','200000');await p.click('#modals form button.pri');await W(150);await shut();
chk('project after a payment of 200,000',await p.evaluate(()=>[__T.jobRem(__T.M.jobList[0].id),__T.M.bal[__T.M.partyList[0].id]]),[334500,334500]);
await go('sell');await add('لمبة ليد 12');await p.click('[data-act=qp][data-i="0"]');await p.fill('#ed-paid','20000');await W(50);
chk('retail sale: 2×6,000, paid 20,000, change shown',[await txt('#t-tot'),/8,000/.test(await txt('#t-rem'))],['12,000',true]);await save();await shut();
await go('home');await go('sell');await p.click('[data-act=seg][data-n=lv][data-v=w]');await add('قاطع 16');await p.click('[data-act=pnone]');await save();
chk('credit sale without a customer is refused',[await p.evaluate(()=>__T.M.all.filter(t=>t.k==='sale').length),(await txt('#toast')).length>0],[1,true]);
await p.click('[data-act=edParty]');await p.fill('#pp-q','محل الأمل');await p.click('#pp-new');await p.click(top('form button.pri'));await W(100);await save();await shut();
chk('credit sale at wholesale price is on his account',await p.evaluate(()=>__T.M.bal[__T.M.partyList.find(x=>x.n==='محل الأمل').id]),13000);
await go('cash');await p.click('[data-act=vch][data-k=exp]');await p.fill('#modals [name=amt]','15000');await p.click('#modals form button.pri');await W(150);await shut();
const all=()=>p.evaluate(()=>[__T.M.cash,...['قاطع 1 فاز 16','بريزة أرضي','شريط 2.5','لمبة ليد 12'].map(n=>__T.M.stock[__T.M.itemList.find(x=>x.n.includes(n)).id])]);
const EXP=[297000,39,83,345,6];   // 100,000 + 200,000 + 12,000 − 15,000 ؛ 50−10−1 ، 100−20+3 ، 500−200+45 ، 8−2
chk('cash box and stock',await all(),EXP);
for(const v of ['home','sell','jobs','items','people','buy','docs','cash','orders','reports','settings','more']){await go(v);const n=await p.evaluate(()=>document.querySelector('#main').innerText.trim().length);if(n<20)R.push(['FAIL','screen '+v,String(n),'content'])}
await p.reload();await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');chk('the same after reopening the app',await all(),EXP)}

// ═════ 2) لصق قائمة مواد، بيع بالباركود، تعديل، مرتجع، إلغاء، عرض سعر ← بيع، طلبية ← شراء، جرد، تعديل مصروف، نسبة أسعار ═════
{const {p,W,go,txt,shut,add,qty,save,stock}=await dev('edit');
await go('items');await p.click('[data-act=itemsMenu]');await p.click('#modals [data-act=importItems]');
await p.fill('#imp','الاسم\tالتصنيف\nقاطع 16\tقواطع\tقطعة\t10000\t15000\t13000\t14000\t50\t10\tB16\nلمبة 12\tإنارة\tقطعة\t4000\t6000\t5000\t5500\t100\t20');await p.dispatchEvent('#imp','input');await p.click('#impgo');await W(150);
chk('pasted list: two materials with stock, the header line skipped',await p.evaluate(()=>__T.M.itemList.map(x=>[x.n,x.cost,x.pr,x.pw,x.pj,__T.M.stock[x.id],x.k||'']).sort((a,b)=>b[1]-a[1])),[['قاطع 16',10000,15000,13000,14000,50,'B16'],['لمبة 12',4000,6000,5000,5500,100,'']]);
await go('sell');await add('B16');await qty(0,5);await save();await shut();chk('sale by barcode',await stock('قاطع'),45);
const inv=async act=>{await go('docs');await p.selectOption('[data-in=dk]','sale');await W(60);await p.click('#dl .li');await p.click(`#modals [data-act=${act}]`);await W(150)};
await inv('editTx');await qty(0,3);await save();await shut();chk('invoice edited from 5 to 3',await stock('قاطع'),47);
await inv('retTx');await qty(0,1);await save();await shut();chk('one returned',await stock('قاطع'),48);
await inv('voidTx');await p.click('#modals [data-ok]');await W(120);await shut();chk('invoice cancelled with its return',await stock('قاطع'),50);
await go('home');await p.click('[data-act=new][data-k=quote]');await W(100);await add('لمبة');await qty(0,10);await save();await shut();chk('a quote does not touch the stock',await stock('لمبة'),100);
await go('orders');await p.click('text=عرض سعر #1');await p.click('#modals [data-act=convQ][data-k=sale]');await W(120);chk('quote becomes a sale with its lines',[await p.$$eval('#ed-lines .ln',a=>a.length),await txt('#t-tot')],[1,'60,000']);
await save();await shut();chk('stock after that sale',await stock('لمبة'),90);
await go('buy');await p.click('[data-act=new][data-k=po]');await W(100);await add('لمبة');await qty(0,50);await save();await shut();
await go('buy');await p.click('text=طلبية من مورد #1');await p.click('#modals [data-act=convQ][data-k=buy]');await W(120);await p.fill('input[data-in=p][data-i="0"]','4500');await save();await shut();
chk('order becomes a purchase: stock and the new cost',[await stock('لمبة'),await p.evaluate(()=>__T.M.itemList.find(x=>x.n==='لمبة 12').cost)],[140,4500]);
await go('items');await p.click('[data-act=itemsMenu]');await p.click('#modals [data-act=new][data-k=adj]');await W(120);await add('قاطع 16');await p.fill('input[data-in=act][data-i="0"]','40');await save();await shut();chk('stocktake: counted 40 instead of 50',await stock('قاطع'),40);
await go('cash');await p.click('[data-act=vch][data-k=exp]');await p.fill('#modals [name=amt]','5000');await p.click('#modals form button.pri');await W(150);await p.click('#modals [data-act=editV]');await W(60);await p.fill('#modals [name=amt]','7000');await p.click('#modals form button.pri');await W(150);await shut();
chk('cash: +60,000 sale − 225,000 purchase − 7,000 expense (edited from 5,000)',await p.evaluate(()=>[__T.M.cash,__T.M.list.filter(t=>t.k==='exp').length]),[-172000,1]);
await go('items');await p.click('[data-act=itemsMenu]');await p.click('#modals [data-act=bulkPrice]');await p.selectOption('#modals [name=c]','قواطع');await p.fill('#modals [name=pct]','10');await p.click('#modals form button.pri');await p.click('#modals [data-ok]');await W(120);await shut();
chk('+10% on one category only',await p.evaluate(()=>__T.M.itemList.map(x=>[x.n,x.pr,x.pw,x.pj]).sort((a,b)=>b[1]-a[1])),[['قاطع 16',16500,14300,15400],['لمبة 12',6000,5000,5500]])}

// ═════ 3) مادة بوحدتين (متر ولفة) تُضاف من الشاشة: بيع لفة وأمتار، صرف لفّات لمشروع، وإرجاع أمتار ═════
{const {p,W,go,txt,top,shut,add,qty,save,stock}=await dev('units');
await go('items');await p.click('[data-act=itemNew]');for(const [k,v] of Object.entries({n:'شريط 2.5 مم',u:'متر',cost:1000,pr:1500,pw:1300,pj:1400,q0:500}))await p.fill(`#modals [name=${k}]`,String(v));
await p.click('#modals summary');for(const [k,v] of Object.entries({u2:'لفة',f2:100,pr2:140000}))await p.fill(`#modals [name=${k}]`,String(v));await p.click('#modals form button.pri');await W(120);
await go('sell');await add('شريط');await p.click('[data-act=unit][data-i="0"]');await add('شريط');await qty(1,20);await W(50);
chk('sale: one roll at its own price + 20 m',await txt('#t-tot'),'170,000');await save();await shut();chk('stock in metres after 120 m',await stock('شريط'),380);
await go('jobs');await p.click('[data-act=jobNew]');await p.fill('#modals [name=n]','محل الحلاق');await p.click('#jw');await p.fill('#pp-q','ورشة 1');await p.click('#pp-new');await p.click(top('form button.pri'));await W(60);await p.click('#modals form button.pri');await W(120);
await p.click('[data-act=new][data-k=issue]');await W(120);await add('شريط');await p.click('[data-act=unit][data-i="0"]');await qty(0,2);await W(50);const tot=await txt('#t-tot');await save();await shut();
await p.click('[data-act=new][data-k=wret]');await W(120);await qty(0,30);await save();await shut();
chk('two rolls issued, 30 m back: stock',await stock('شريط'),210);
chk('project: rolls and metres net to 170 m in one row, remaining matches',await p.evaluate(()=>{const j=__T.M.jobList[0].id,r=__T.jobMat(j).rows;return [r.length,r[0].nq,__T.jobRem(j)===__T.M.ja[j].iss-__T.M.ja[j].ret]}),[1,170,true]);
chk('issue total = 2 rolls',tot,await p.evaluate(()=>__T.fmt(2*__T.priceOf2(__T.M.itemList[0],'j'))))}

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
