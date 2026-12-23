// رصيد المحفظة (تحويل / محفظة) بجانب الصندوق، وفروق الجرد في تقرير الربح
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"');window.__shared=[];});
await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
const W=ms=>p.waitForTimeout(ms);const view=async v=>{await p.evaluate(v=>{location.hash='#'+v},v);await W(250)};
const money=()=>p.evaluate(()=>[__T.M.cash,__T.M.bank,__T.M.bankUsed]);
// مواد وحساب
await p.evaluate(()=>{const d=__T.dstr(),now=Date.now();const it=(id,n,cost,pr)=>['cat',id,{id,n,c:'قواطع',u:'قطعة',k:'',usd:false,cost,pr,pw:pr,pj:pr,q0:20,min:0,del:false,at:1}];
  __T.putMany([it('A','قاطع 16',100,150),it('B','بريزة',50,80),['ppl','C1',{id:'C1',n:'زبون',ty:'c',lv:'',ph:'',addr:'',note:'',b0:0,del:false,at:1}],['meta','cash0',500]])});
chk('no wallet before any transfer',await money(),[500,0,false]);
await view('cash');chk('cash screen: no wallet section yet',[await p.$$eval('.kpi.hi',a=>a.length),!!(await p.$('[data-act=bankSet]'))],[1,false]);
// كل أنواع الدفع
await p.evaluate(()=>{const d=__T.dstr(),now=Date.now();let n=0;const tx=(k,o)=>{const id='T'+(++n);return ['days',id,{id,k,no:n,d:d+' 10:0'+(n%10),doc:d,pid:null,jid:null,lv:'r',disc:0,paid:0,pm:'cash',note:'',void:false,at:now+n,...o},d]};
  const L=[{i:'A',n:'قاطع 16',u:'قطعة',q:1,p:1000,c:100}];
  __T.putMany([tx('sale',{L,tot:1000,paid:1000,pm:'cash'}),tx('sale',{L,tot:2000,paid:2000,pm:'bank'}),tx('buy',{L,tot:500,paid:500,pm:'bank'}),
    tx('rcpt',{pid:'C1',amt:300,pm:'bank'}),tx('pay',{pid:'C1',amt:100,pm:'bank'}),tx('exp',{amt:50,pm:'bank',ec:'أخرى'}),tx('exp',{amt:20,pm:'cash',ec:'أخرى'}),
    tx('cash',{amt:40,dir:'in'}),tx('cash',{amt:100,dir:'in',acc:'bank'}),tx('cash',{amt:30,dir:'out',acc:'bank'}),tx('cash',{amt:200,dir:'out',tr:1}),tx('cash',{amt:70,dir:'out',acc:'bank',tr:1}),
    tx('sale',{L,tot:999,paid:999,pm:'bank',void:true})])});
// الصندوق: 500 +1000 −20 +40 −200 +70 = 1390 · المحفظة: 2000 −500 +300 −100 −50 +100 −30 +200 −70 = 1850
chk('cash and wallet balances',await money(),[1390,1850,true]);
await p.evaluate(()=>__T.put('meta','bank0',1000));chk('opening wallet balance from settings',await money(),[1390,2850,true]);
await view('cash');
chk('cash screen: wallet KPI and section',[await p.$$eval('.kpi.hi b',a=>a.map(e=>e.textContent)),await p.$eval('[data-act=bankSet]',e=>e.closest('section').querySelector('p').textContent.replace(/\s+/g,' '))],[['1,390','2,850'],'في هذا اليوم: داخل 2,600 · خارج 750']);
chk('wallet list shows only wallet moves',await p.$$eval('[data-act=bankSet]',a=>a[0].closest('section').querySelectorAll('.li').length),9);   // البيع الملغى لا يدخل
chk('cash breakdown names the transfers',await p.$$eval('.sec table td:first-child',a=>a.map(e=>e.textContent).filter(t=>/تحويل|إيداع|سحب/.test(t)).sort()),['إيداع في الصندوق','تحويل من الصندوق إلى المحفظة','تحويل من المحفظة إلى الصندوق'].sort());
// سند حركة من الواجهة: تحويل من الصندوق إلى المحفظة
await p.click('[data-act=vch][data-mv=c2b]');
chk('move form has six kinds, transfer preselected',[await p.$$eval('#modals select[name=mv] option',a=>a.map(e=>e.value)),await p.$eval('#modals select[name=mv]',e=>e.value)],[['in','out','bin','bout','c2b','b2c'],'c2b']);
await p.fill('#modals input[name=amt]','100');await p.click('#modals form .btn.pri');await W(300);
chk('transfer saved: cash down, wallet up',await money(),[1290,2950,true]);
const last=await p.evaluate(()=>{const t=__T.M.all.find(t=>t.k==='cash'&&t.amt===100&&t.tr);return t&&[t.dir,t.acc,t.tr]});chk('transfer record',last,['out',null,1]);
await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
// مصروف من المحفظة
await p.click('.quick [data-act=vch][data-k=exp]');await p.selectOption('#modals select[name=pm]','bank');await p.fill('#modals input[name=amt]','25');await p.click('#modals form .btn.pri');await W(300);
chk('expense paid from the wallet',await money(),[1290,2925,true]);
await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
// ضبط الرصيد على المبلغ الحقيقي
await p.click('[data-act=bankSet]');await p.fill('#modals input[name=amt]','3000');await p.click('#modals form .btn.pri');await W(300);
chk('wallet set to the real amount',await money(),[1290,3000,true]);
chk('adjustment recorded as a wallet deposit',await p.evaluate(()=>{const t=__T.M.all.find(t=>t.note==='ضبط رصيد المحفظة');return [t.dir,t.acc,t.amt]}),['in','bank',75]);
// تقرير الإقفال والتقارير
await view('reports');chk('reports show the wallet',await p.$$eval('.kpi small',a=>a.some(e=>e.textContent==='في المحفظة')),true);
await p.evaluate(()=>{window.__T.ACT.dayShare({dataset:{d:__T.dstr()}})});await W(300);
chk('closing report has the wallet',await p.evaluate(()=>/—— المحفظة ——[\s\S]*رصيد المحفظة: 3,000/.test(document.querySelector('#modals').textContent)),true);
await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
// فروق الجرد: عجز 3 قواطع (كلفة 100) وزيادة 2 بريزة (كلفة 50) = −200
const before=await p.evaluate(()=>{const d=__T.dstr(),a=__T.agg(d,d);return [a.net,a.adj]});
await p.evaluate(()=>{const d=__T.dstr();__T.put('days','ADJ1',{id:'ADJ1',k:'adj',no:1,d:d+' 18:00',doc:d,pid:null,jid:null,L:[{i:'A',n:'قاطع 16',u:'قطعة',q:-3,act:17,sys:20,p:100,c:100},{i:'B',n:'بريزة',u:'قطعة',q:2,act:22,sys:20,p:50,c:50}],tot:0,paid:0,note:'',void:false,at:Date.now()},d)});
const after=await p.evaluate(()=>{const d=__T.dstr(),a=__T.agg(d,d);return [a.net,a.adj,a.adjn]});
chk('stocktake differences in net profit',[before[1],after[1],after[2],Math.round(after[0]-before[0])],[0,-200,1,-200]);
await view('reports');
chk('reports KPI for stocktake',await p.$$eval('.kpi',a=>a.filter(e=>/فروق الجرد/.test(e.textContent)).map(e=>e.textContent.replace(/\s+/g,' ').trim())),['فروق الجرد-200عجز بسعر الكلفة · جرد واحد']);
await p.screenshot({path:'test/t28-reports.png',fullPage:true});
await p.click('[data-act=repShare]');await W(300);
chk('shared summary has the stocktake line',await p.evaluate(()=>/فروق الجرد: -200 \(عجز\)/.test(document.querySelector('#modals').textContent)),true);
await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
await view('cash');await p.screenshot({path:'test/t28-cash.png',fullPage:true});
// إعدادات: الرصيد الافتتاحي للمحفظة يُحفظ من النموذج
await view('settings');await p.fill('input[name=bank0]','1500');await p.click('#sf button.pri, #sf .btn.pri');await W(300);
chk('settings save the opening wallet balance',await p.evaluate(()=>[__T.M.set.bank0,__T.M.bank]),[1500,3500]);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
