// التقارير الأعمق: المواد (الربح والهامش، البيع بأقل من الكلفة، الراكدة)، الحسابات (المشتريات والسداد)، إعادة الطلب، ومقارنة الملخص
// الأرقام المتوقعة محسوبة يدوياً من البيانات أدناه (التواريخ نسبةً إلى اليوم: k = قبل كم يوم)
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const ctx=await b.newContext({viewport:{width:360,height:780},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"');localStorage.setItem('kh:news','99')});
await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
await p.evaluate(()=>{const day=k=>{const d=new Date();d.setDate(d.getDate()-k);return __T.dstr(d)};const now=Date.now();
  const it=(id,n,u,cost,pr,q0,min,x={})=>['cat',id,{id,n,c:'قواطع',u,k:'',usd:false,cost,pr,pw:pr,pj:pr,q0,min,del:false,at:1,...x}];
  const pp=(id,n,ty)=>['ppl',id,{id,n,ty,lv:ty==='w'?'j':'r',ph:'',addr:'',note:'',b0:0,del:false,at:1}];
  const ops=[it('A','قاطع 16 أمبير','قطعة',10000,15000,0,10),it('B','كبل 2.5 مم','متر',1800,2600,0,0,{u2:'لفة',f2:100}),it('C','لمبة ليد 12 واط','قطعة',2000,3000,50,0),
    it('D','مفتاح إضاءة','قطعة',1500,1400,20,0),it('E','علبة شاسيه','قطعة',500,800,40,0),it('F','فيش ثلاثي','قطعة',1000,1500,2,5),
    pp('S1','مؤسسة النور','s'),pp('S2','شركة الأمل','s'),pp('C1','أبو أحمد','c'),pp('W1','ورشة سامر','w')];
  const N={A:'قاطع 16 أمبير',B:'كبل 2.5 مم',D:'مفتاح إضاءة',E:'علبة شاسيه'};let no=0;
  const tx=(k,kd,o)=>{const d=day(kd);no++;const t={id:'T'+no,k,no,d:d+' 10:00',doc:d,pid:null,jid:null,lv:'r',disc:0,paid:0,pm:'cash',note:'',void:false,at:now+no,...o};ops.push(['days',t.id,t,d])};
  const l=(i,q,pr,c)=>({i,n:N[i],u:'',q,p:pr,c});
  tx('buy',120,{pid:'S1',L:[l('B',500,1800,1800),l('A',50,10000,10000)],tot:1400000,paid:1400000});
  tx('buy',110,{pid:'S2',L:[l('A',20,10000,10000)],tot:200000,paid:0});
  tx('sale',100,{pid:'C1',L:[l('E',5,800,500)],tot:4000,paid:4000});
  tx('sale',50,{pid:'C1',L:[l('A',20,15000,10000),l('B',150,2600,1800)],tot:690000,paid:290000});
  tx('sale',40,{pid:'W1',lv:'j',L:[l('A',20,14000,10000),l('B',200,2400,1800)],tot:760000,paid:0});
  tx('rcpt',30,{pid:'C1',amt:400000});
  tx('sale',20,{pid:'C1',L:[l('D',4,1400,1500),l('A',20,15000,10000)],tot:305600,paid:305600});
  tx('rcpt',10,{pid:'W1',amt:500000});
  tx('sale',5,{pid:'C1',L:[l('B',100,2600,1800)],disc:90000,tot:170000,paid:170000});   // خصم يجعل السطر أقل من كلفته
  __T.putMany(ops)});
await p.waitForTimeout(300);
const W=ms=>p.waitForTimeout(ms);
const open=async o=>{await p.evaluate(o=>{const day=k=>{const d=new Date();d.setDate(d.getDate()-k);return __T.dstr(d)};
  __T.ui.f.rep={p:'custom',from:day(o.from??200),to:day(o.to??0),...o.x};if(location.hash!=='#reports')location.hash='reports';else __T.render()},o||{});await W(250)};
const tab=async t=>{await p.click(`main .rtabs button:has-text("${t}")`);await W(200)};
const segc=async t=>{await p.click(`main .seg button:text-is("${t}")`);await W(200)};
const sec=h=>p.evaluate(h=>{const s=[...document.querySelectorAll('main section')].find(s=>{const x=s.querySelector('h2');return x&&x.textContent.includes(h)});if(!s)return null;
  return {rows:[...s.querySelectorAll('tbody tr')].map(tr=>[...tr.cells].map(td=>td.innerText.replace(/\s+/g,' ').trim())),text:s.innerText.replace(/\s+/g,' ').trim()}},h);
const kpis=()=>p.$$eval('main .kpis .kpi',a=>a.map(k=>k.innerText.replace(/\s+/g,' ').trim()));
const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth);

// الفترة السابقة للمقارنة
chk('previous period',await p.evaluate(()=>[__T.prevRange('month','2026-12-01','2026-12-08'),__T.prevRange('lmonth','2026-11-01','2026-11-30'),__T.prevRange('year','2026-01-01','2026-12-08'),
  __T.prevRange('month','2026-03-01','2026-03-31'),__T.prevRange('custom','2026-12-01','2026-12-08'),__T.prevRange('lmonth','2026-01-01','2026-01-31'),__T.prevRange('today','2026-03-01','2026-03-01')]),
  [['2026-11-01','2026-11-08'],['2026-10-01','2026-10-31'],['2025-01-01','2025-12-08'],['2026-02-01','2026-02-28'],['2026-11-23','2026-11-30'],['2025-12-01','2025-12-31'],['2026-02-28','2026-02-28']]);
chk('Arabic counts',await p.evaluate(()=>[1,2,3,10,11,26,103].map(__T.ndays)),['يوم واحد','يومان','3 أيام','10 أيام','11 يوماً','26 يوماً','103 أيام']);

// 1) التبويبات
await open();
chk('four tabs, summary first',await p.$$eval('main .rtabs button',a=>a.map(e=>[e.textContent,e.classList.contains('on')])),[['الملخص',true],['المواد',false],['الحسابات',false],['إعادة الطلب',false]]);

// 2) المواد: الأكثر ربحاً
await tab('المواد');
const pr=await sec('ربح المواد');
chk('items by profit (sales after discount share, profit, margin)',pr.rows,[['قاطع 16 أمبير 60 قطعة','880,000','280,000','32%'],['كبل 2.5 مم 450 متر','1,040,000','230,000','22%'],['علبة شاسيه 5 قطعة','4,000','1,500','38%'],['مفتاح إضاءة 4 قطعة','5,600','-400','-7%']]);
chk('negative numbers keep the minus on the left (isolated LTR)',await p.$$eval('main section:has(h2:has-text("ربح المواد")) td span[dir=ltr]',a=>a.map(e=>e.textContent)),['-400','-7%']);
chk('no share button outside the summary',await p.$$eval('main [data-act=repShare]',a=>a.length),0);
await segc('الأعلى هامشاً');chk('highest margin first',(await sec('ربح المواد')).rows.map(r=>r[0].split(' ')[0]),['علبة','قاطع','كبل','مفتاح']);
await segc('الأقل هامشاً');chk('lowest margin first',(await sec('ربح المواد')).rows.map(r=>r[0].split(' ')[0]),['مفتاح','كبل','قاطع','علبة']);
const ls=await sec('بيعت بأقل من كلفتها');
chk('sold below cost: heading and rows (discount explained)',[ls&&ls.text.split(' راجع')[0],ls&&ls.rows],['بيعت بأقل من كلفتها (2)',[['كبل 2.5 مم بيعت بـ1,700 والكلفة 1,800 · بسبب خصم الفاتورة','100 متر','10,000'],['مفتاح إضاءة بيعت بـ1,400 والكلفة 1,500','4 قطعة','400']]]);
let st=await sec('مواد راكدة');
chk('stagnant (3 months): never sold and last sold 100 days ago',st.rows,[['لمبة ليد 12 واط','50 قطعة','100,000','لم تُبع'],['علبة شاسيه','35 قطعة','17,500','منذ 100 يوماً'],['فيش ثلاثي','2 قطعة','2,000','لم تُبع']]);
chk('stagnant total',/3 مواد بقيمة 119,500 بالكلفة/.test(st.text),true);
await segc('شهر');chk('stagnant (1 month): same three',(await sec('مواد راكدة')).rows.length,3);
await segc('6 أشهر');st=await sec('مواد راكدة');chk('stagnant (6 months): recording started 120 days ago',[st.rows.length,/بدأ التسجيل في/.test(st.text)],[0,true]);
chk('items tab fits a 360 px phone',await wide(),360);
await p.screenshot({path:'test/t32-items.png',fullPage:true});
await p.click('main section:has(h2:has-text("مواد راكدة")) tbody tr >> nth=0').catch(()=>{});

// 3) الحسابات
await p.evaluate(()=>{document.querySelectorAll('#modals .mback').forEach(m=>m.remove())});
await open({x:{tab:'acc'}});
chk('accounts KPIs',await kpis(),['ديون لنا الآن 260,000 عند حساب واحد','متأخرة أكثر من 30 يوماً 260,000 حساب واحد','حُصّل في الفترة 1,669,600','متوسط مدة السداد 26 يوماً للديون التي سُدّدت']);
let ac=await sec('الزبائن والورشات');
chk('customers and workshops by purchases',ac.rows,[['أبو أحمد زبون · 4 فواتير','1,169,600 سدّد 1,169,600','—','20 يوماً'],['ورشة سامر ورشة · فاتورة واحدة','760,000 سدّد 500,000','260,000 أقدمه منذ 40 يوماً','30 يوماً']]);
await segc('الأبطأ سداداً');chk('slowest payer first',(await sec('الزبائن والورشات')).rows.map(r=>r[3]),['30 يوماً','20 يوماً']);
await segc('الأكبر ديناً');chk('largest debt: only the workshop',(await sec('الزبائن والورشات')).rows.map(r=>r[0]),['ورشة سامر ورشة · فاتورة واحدة']);
chk('suppliers: bought, paid, owed now',(await sec('المشتريات من الموردين')).rows,[['مؤسسة النور','1,400,000','1,400,000','—'],['شركة الأمل','200,000','0','200,000']]);
chk('accounts tab fits a 360 px phone',await wide(),360);
await p.screenshot({path:'test/t32-acc.png',fullPage:true});
// الفترة تغيّر المشتريات ولا تغيّر الرصيد ولا مدة السداد
await open({from:15,x:{tab:'acc',as:'buy'}});
chk('last 15 days: purchases in the period only',(await sec('الزبائن والورشات')).rows,[['أبو أحمد زبون · فاتورة واحدة','170,000 سدّد 170,000','—','20 يوماً']]);

// 4) إعادة الطلب
await open({x:{tab:'reo'}});
chk('reorder: no period buttons',await p.$$eval('main .seg button',a=>a.some(e=>e.textContent==='هذا الشهر')),false);
const groups=()=>p.$$eval('main section h2',a=>a.map(e=>e.innerText.replace(/\s+/g,' ').trim()));
chk('grouped by last supplier, largest order first',await groups(),['مؤسسة النور (1)','شركة الأمل (1)','بلا مورد سابق (1)']);
chk('supplier 1: cable in rolls (7.5 m a day, 50 m left)',(await sec('مؤسسة النور')).rows,[['كبل 2.5 مم يُباع 225 متر في الشهر · يكفي 6 أيام','50','2 لفة']]);
chk('supplier 2: breakers (1 a day, 10 left, minimum 10)',(await sec('شركة الأمل')).rows,[['قاطع 16 أمبير يُباع 30 قطعة في الشهر · يكفي 10 أيام','10','30 قطعة']]);
chk('no supplier: under the minimum',(await sec('بلا مورد سابق')).rows,[['فيش ثلاثي تحت الحد الأدنى (5)','2','3 قطعة']]);
chk('approximate cost per supplier',await p.$$eval('main section p.mute',a=>a.map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(t=>t.startsWith('الكلفة'))),['الكلفة التقريبية 360,000 ل.س','الكلفة التقريبية 300,000 ل.س','الكلفة التقريبية 3,000 ل.س']);
await segc('أسبوع');chk('one week of cover: small cable need stays in metres',[(await sec('مؤسسة النور')).rows[0][2],(await sec('شركة الأمل')).rows[0][2]],['3 متر','7 قطعة']);
await segc('30 يوماً');chk('last 30 days speed: cable no longer needed',await groups(),['شركة الأمل (1)','بلا مورد سابق (1)']);
chk('breakers at the 30-day speed',(await sec('شركة الأمل')).rows[0],['قاطع 16 أمبير يُباع 20 قطعة في الشهر · يكفي 15 يوماً','10','5 قطعة']);
chk('reorder tab fits a 360 px phone',await wide(),360);
await segc('60 يوماً');await segc('شهر');
await p.screenshot({path:'test/t32-reo.png',fullPage:true});
await p.click('main [data-act=poReo][data-id=S1]');await W(300);
chk('order button opens a supplier order with the suggestion',await p.evaluate(()=>{const e=__T.ui.ed;return e&&[location.hash,e.k,e.pid,e.L.map(l=>[l.i,l.u,l.f,l.q,l.p,l.c])]}),['#sell','po','S1',[['B','لفة',100,2,180000,180000]]]);
chk('order total at cost',await p.evaluate(()=>{const e=__T.ui.ed;return e.L.reduce((s,l)=>s+l.q*l.p,0)}),360000);
await p.evaluate(()=>{__T.ui.ed=null;localStorage.removeItem('kh:draft')});
// من شاشة الطلبيات
await p.evaluate(()=>{location.hash='orders'});await W(250);
await p.click('main [data-act=reoGo]');await W(250);
chk('orders screen link opens the reorder tab',[await p.evaluate(()=>location.hash),await p.$eval('main .rtabs button.on',e=>e.textContent)],['#reports','إعادة الطلب']);

// 5) الملخص: المقارنة مع الفترة السابقة (آخر 30 يوماً 475,600 مقابل 1,450,000 قبلها)
await open({from:29,x:{tab:'sum'}});
const k1=(await kpis())[0];
chk('summary compares with the previous 30 days',[k1.includes('475,600'),k1.includes('▼ 67%')],[true,true]);
chk('comparison dates shown',await p.evaluate(()=>{const day=k=>{const d=new Date();d.setDate(d.getDate()-k);return __T.dstr(d)};const f=s=>{const [y,m,d]=s.split('-');return `${+d}/${+m}/${y}`};
  return document.querySelector('main p.mute').textContent.includes(`المقارنة مع ${f(day(59))} – ${f(day(30))}`)}),true);
chk('summary keeps its share button',await p.$$eval('main [data-act=repShare]',a=>a.length),1);
await open({from:200,x:{tab:'sum'}});
chk('no comparison when the previous period is empty',(await kpis())[0].includes('%'),false);

// 6) حساب مرة واحدة للبيانات نفسها، ويتجدد بعد أي حركة
chk('cached per data version',await p.evaluate(()=>{const a=__T.itemStats(),b=__T.itemStats();const c=__T.payDays(),d=__T.payDays();return [a===b,c===d]}),[true,true]);
await p.evaluate(()=>{const d=__T.dstr();__T.put('days','T99',{id:'T99',k:'sale',no:99,d:d+' 12:00',doc:d,pid:'C1',jid:null,lv:'r',L:[{i:'C',n:'لمبة ليد 12 واط',u:'',q:1,p:3000,c:2000}],disc:0,tot:3000,paid:3000,pm:'cash',note:'',void:false,at:Date.now()},d)});await W(200);
await open({x:{tab:'items'}});
chk('a new sale takes the bulb out of the stagnant list',(await sec('مواد راكدة')).rows.map(r=>r[0]),['علبة شاسيه','فيش ثلاثي']);

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
