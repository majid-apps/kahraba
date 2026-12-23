// الديون المتأخرة + آخر سعر للزبون + النسخة الاحتياطية بضغطة واحدة
const {chromium}=require('playwright');const {harness,D}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(4000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});
await p.goto(U);await p.waitForTimeout(400);
const R=[];const chk=(name,act,exp)=>{const ok=typeof exp==='number'?Math.abs(act-exp)<0.006:JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const W=ms=>p.waitForTimeout(ms);
const closeAll=()=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close?m.close():m.remove()));
await p.evaluate(()=>{const now=Date.now(),T=__T.dstr();const ad=n=>{const x=new Date();x.setDate(x.getDate()+n);return __T.dstr(x)};
  const it=(id,n,cost,pr)=>['cat',id,{id,n,c:'قواطع',u:'قطعة',k:'',usd:false,cost,pr,pw:pr,pj:pr,q0:500,min:0,del:false,at:now}];
  const PH={C1:'0933000001',C2:'0933000002',C3:'0933000003',C4:'0933000004',W1:'0933000005',S1:'',C5:'0933000006'};const pp=(id,n,ty,b0=0)=>['ppl',id,{id,n,ty,lv:'',ph:PH[id],addr:'',note:'',b0,del:false,at:now}];
  let no=0;const tx=(id,k,days,o)=>{const d=ad(days);return ['days',id,{id,k,no:++no,d:d+' 10:00',doc:d,lv:'r',disc:0,paid:0,pm:'cash',note:'',void:false,at:now,...o},d]};
  const L=(i,q,p)=>({i,n:i==='A'?'قاطع 16 أمبير':'لمبة ليد',u:'قطعة',f:1,q,p,c:1000});
  __T.putMany([it('A','قاطع 16 أمبير',1000,1500),it('B','لمبة ليد',1000,3000),
    pp('C1','أبو أحمد','c'),pp('C2','أبو علي','c'),pp('C3','أبو محمود','c'),pp('C4','أبو سعيد','c'),pp('W1','ورشة سامر','w',15000),pp('S1','شركة النور','s',-90000),pp('C5','أبو زيد','c',-5000),
    // C1: دين قبل 40 يوماً (50000) ودفعة 20000 قبل 10 أيام ← متأخر 40 يوماً، الرصيد 30000
    tx('T1','sale',-40,{pid:'C1',L:[L('A',20,1450),L('B',4,5250)],tot:50000}),tx('T2','rcpt',-10,{pid:'C1',amt:20000}),
    // C2: دين قبل 10 أيام فقط ← ليس متأخراً
    tx('T3','sale',-10,{pid:'C2',L:[L('A',10,1500)],tot:15000}),
    // C3: دين قديم سُدّد كله ثم دين جديد قبل 5 أيام ← ليس متأخراً
    tx('T4','sale',-60,{pid:'C3',L:[L('B',5,4000)],tot:20000}),tx('T5','rcpt',-50,{pid:'C3',amt:20000}),tx('T6','sale',-5,{pid:'C3',L:[L('B',2,4000)],tot:8000}),
    // C4: دينان (قبل 45 و35 يوماً) ودفعة تسدّد الأقدم ← متأخر 35 يوماً، الرصيد 10000
    tx('T7','sale',-45,{pid:'C4',L:[L('A',1,5000)],tot:5000}),tx('T8','sale',-35,{pid:'C4',L:[L('A',1,10000)],tot:10000}),tx('T9','rcpt',-3,{pid:'C4',amt:5000}),
    // C5: رصيد سابق لصالحه 5000 ثم دين 4000 قبل 60 يوماً ← لا دين عليه
    tx('T10','sale',-60,{pid:'C5',L:[L('A',1,4000)],tot:4000}),
    // فاتورة ملغاة قديمة لـC2 لا تُحسب
    tx('T11','sale',-90,{pid:'C2',L:[L('A',1,9999)],tot:9999,void:true}),
    // شراء آجل من مورد (لا يدخل في القائمة)
    tx('T12','buy',-70,{pid:'S1',L:[L('A',10,1000)],tot:10000}),
    ...Array.from({length:10},(_,i)=>tx('E'+i,'exp',-1,{amt:1000,ec:'نثريات'}))])});
await W(250);

// 1) الحساب
const late=await p.evaluate(()=>__T.lateDebts().map(x=>[x.id,x.d?Math.round((new Date(__T.dstr())-new Date(x.d))/864e5):'',x.b]));
chk('late list (order, age, balance)',late,[['W1','',15000],['C1',40,30000],['C4',35,10000]]);
chk('balances C2/C3/C5',await p.evaluate(()=>[__T.M.bal.C2,__T.M.bal.C3,__T.M.bal.C5]),[15000,8000,-1000]);
chk('cache: same array while data unchanged',await p.evaluate(()=>__T.lateDebts()===__T.lateDebts()),true);

// 2) الرئيسية: تنبيه + الانتقال إلى القائمة
await p.evaluate(()=>__T.go('home'));await W(150);
const ban=await p.evaluate(()=>[...document.querySelectorAll('main .banner')].map(e=>e.textContent).find(t=>t.includes('أقدم من'))||'');
chk('home banner text',ban.includes('3 حسابات عليها دين أقدم من 30 يوماً')&&ban.includes('55,000'),true);
await p.click('main [data-act=lateList]');await W(150);
chk('people opens on overdue tab',await p.evaluate(()=>[__T.ui.view,__T.ui.f.people.ty,document.querySelector('.seg .on').textContent]),['people','late','متأخرة (3)']);
const rows=await p.evaluate(()=>[...document.querySelectorAll('#pl .li')].map(r=>r.querySelector('b').textContent+' | '+r.querySelector('small').textContent));
chk('overdue rows',rows,['ورشة سامر | رصيد سابق · 0933000005','أبو أحمد | أقدم دين منذ 40 يوماً · 0933000001','أبو سعيد | أقدم دين منذ 35 يوماً · 0933000004']);
await p.fill('[data-in=pq]','سعيد');await W(120);
chk('search inside overdue',await p.evaluate(()=>document.querySelectorAll('#pl .li').length),1);
await p.fill('[data-in=pq]','');await W(120);
await p.click('#pl .li:nth-child(2) [data-act=stmtShare]');await W(150);
const st=await p.evaluate(()=>{const m=document.querySelector('#modals .mback:last-child');return m?m.textContent:''});
chk('reminder opens statement of C1',st.includes('أبو أحمد')&&st.includes('30,000'),true);
const wa=await p.evaluate(()=>{const a=[...document.querySelectorAll('#modals a')].find(a=>/wa\.me|whatsapp/.test(a.href));return a?a.href:''});
chk('reminder has WhatsApp to C1 phone',/963933000001/.test(wa),true);
await closeAll();await W(80);
await p.click('#pl .li:nth-child(1) .lirow');await W(150);
chk('row opens account',await p.evaluate(()=>__T.ui.party),'W1');
await p.click('[data-act=partyBack]');await W(120);
// «+ حساب» من تبويب المتأخرة يفتح زبوناً لا نوعاً غريباً
await p.click('[data-act=partyNew]');await W(150);
chk('new account type from overdue tab',await p.evaluate(()=>{const f=document.querySelector('#modals form');const x=f&&f.querySelector('[name=ty]');return x?x.value:''}),'c');
await closeAll();await W(80);
// بعد قبض كامل من C1 يخرج من القائمة
await p.evaluate(()=>{const d=__T.dstr();__T.put('days','TX',{id:'TX',k:'rcpt',no:99,pid:'C1',amt:30000,d:d+' 12:00',doc:d,lv:'r',pm:'cash',note:'',void:false,at:Date.now()},d)});await W(150);
chk('paid off → removed',await p.evaluate(()=>__T.lateDebts().map(x=>x.id)),['W1','C4']);
chk('tab label updates',await p.evaluate(()=>document.querySelector('.seg .on').textContent),'متأخرة (2)');
await p.setViewportSize({width:360,height:740});await p.evaluate(()=>scrollTo(0,9999));await W(100);await p.screenshot({path:D+'test/t15-late.png'});await p.setViewportSize({width:390,height:844});

// 3) آخر سعر للزبون في الفاتورة
await p.evaluate(()=>{__T.ui.ed=null;__T.openEd('sale')});await W(150);
await p.click('[data-act=edParty]');await W(80);await p.fill('#pp-q','أبو أحمد');await W(60);await p.click('#pp-l .li');await W(100);
await p.fill('#ed-q','قاطع 16');await W(60);await p.press('#ed-q','Enter');await W(100);
const lp=await p.evaluate(()=>{const e=document.querySelector('#ed-lines .lp');return e?e.textContent:''});
chk('last price hint',lp.includes('آخر سعر له: 1,450')&&lp.includes('استعمله'),true);
chk('line price before',await p.evaluate(()=>__T.ui.ed.L[0].p),1500);
await p.click('#ed-lines [data-act=useLast]');await W(100);
chk('use last price',await p.evaluate(()=>[__T.ui.ed.L[0].p,__T.ui.ed.L[0].man,document.querySelector('input[data-in=p][data-i="0"]').value]),[1450,1,'1450']);
chk('button hides once equal',await p.evaluate(()=>!!document.querySelector('#ed-lines [data-act=useLast]')),false);
// لمبة: آخر سعر 5250
await p.fill('#ed-q','لمبة');await W(60);await p.press('#ed-q','Enter');await W(100);
chk('second item hint',await p.evaluate(()=>(document.querySelectorAll('#ed-lines .lp')[1]||{}).textContent||''),'آخر سعر له: 5,250 / قطعة · '+await p.evaluate(()=>{const x=new Date();x.setDate(x.getDate()-40);const d=__T.dstr(x).split('-');return `${+d[2]}/${+d[1]}/${d[0]}`})+' استعمله');
await p.setViewportSize({width:360,height:740});await W(100);await p.screenshot({path:D+'test/t15-sell.png'});await p.setViewportSize({width:390,height:844});
// زبون آخر بلا سجل لهذه المادة: لا تلميح
await p.click('[data-act=edParty]');await W(80);await p.fill('#pp-q','أبو زيد');await W(60);await p.click('#pp-l .li');await W(100);
chk('other customer: hints for his own history only',await p.evaluate(()=>[...document.querySelectorAll('#ed-lines .lp')].map(e=>e.textContent.split(' · ')[0])),['آخر سعر له: 4,000 / قطعة']);
// بلا زبون: لا تلميح
await p.evaluate(()=>{__T.ui.ed.pid=null;__T.render()});await W(100);
chk('no customer: no hint',await p.evaluate(()=>document.querySelectorAll('#ed-lines .lp').length),0);
// تعديل فاتورة: لا تقترح سعرها هي
chk('editing excludes itself',await p.evaluate(()=>{const s=__T.ui.ed;__T.ui.ed={id:'T8',k:'sale'};const r=__T.lastPx('C4','A');__T.ui.ed={id:'T7',k:'sale'};const r2=__T.lastPx('C4','A');__T.ui.ed=s;return [r&&r.p,r2&&r2.p]}),[5000,10000]);
// الشراء: لا تلميح
await p.evaluate(()=>{__T.ui.ed=null;__T.openEd('buy');__T.ui.ed.pid='C1';__T.render()});await W(120);
await p.fill('#ed-q','قاطع 16');await W(60);await p.press('#ed-q','Enter');await W(100);
chk('purchase: no hint',await p.evaluate(()=>document.querySelectorAll('#ed-lines .lp').length),0);
await p.evaluate(()=>{__T.ui.ed=null});

// 4) النسخة الاحتياطية بضغطة واحدة
await p.evaluate(()=>{window.__sh=[];navigator.canShare=o=>!!(o&&o.files&&o.files.length);navigator.share=async o=>{const f=o.files[0];window.__sh.push({name:f.name,type:f.type,txt:await f.text()})}});
await p.evaluate(()=>__T.put('meta','lastBk','2020-01-01'));await W(100);
await p.evaluate(()=>__T.go('settings'));await W(150);
chk('restore accepts .txt',await p.evaluate(()=>document.querySelector('#restore').accept.includes('.txt')),true);
await p.click('[data-act=backupShare]');await W(250);
const sh=await p.evaluate(()=>window.__sh[0]);
chk('shared file name/type',[!!sh&&/^نسخة-احتياطية-الياسين-\d{4}-\d{2}-\d{2}\.txt$/.test(sh.name),sh&&sh.type],[true,'text/plain']);
chk('shared file is the backup',(()=>{try{const o=JSON.parse(sh.txt);return [o.app,Array.isArray(o.days)||typeof o==='object']}catch(e){return ['bad json']}})(),['daftar-kahraba',true]);
chk('lastBk updated',await p.evaluate(()=>__T.M.set.lastBk),await p.evaluate(()=>__T.dstr()));
// إلغاء المشاركة: لا تتغير
await p.evaluate(()=>{__T.put('meta','lastBk','2020-01-01');navigator.share=async()=>{throw new DOMException('x','AbortError')}});await W(80);
await p.click('[data-act=backupShare]');await W(200);
chk('cancel keeps lastBk',await p.evaluate(()=>__T.M.set.lastBk),'2020-01-01');
// مشاركة ممنوعة (داخل إطار مثلاً) ← تنزيل تلقائي
await p.evaluate(()=>{navigator.share=async()=>{throw new DOMException('x','NotAllowedError')}});
{const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=backupShare]')]);chk('not allowed → download',dl.suggestedFilename(),'نسخة-احتياطية-الياسين-'+await p.evaluate(()=>__T.dstr())+'.json')}
// لا دعم للمشاركة ← تنزيل
await p.evaluate(()=>{navigator.canShare=undefined});
{const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=backupShare]')]);const fp=await dl.path();const o=JSON.parse(require('fs').readFileSync(fp,'utf8'));chk('no share → json download',[dl.suggestedFilename().endsWith('.json'),o.app],[true,'daftar-kahraba'])}
// الاسترجاع من ملف .txt
{const txt=sh.txt;await p.evaluate(()=>{__T.put('cat','A',{...__T.M.items.A,n:'اسم معدّل'});__T.put('cat','ZZ',{id:'ZZ',n:'مادة مؤقتة',c:'قواطع',u:'قطعة',cost:1,pr:2,q0:0,min:0,del:false,at:Date.now()})});await W(100);
  await p.setInputFiles('#restore',{name:'نسخة.txt',mimeType:'text/plain',buffer:Buffer.from(txt)});await W(300);
  for(let k=0;k<3;k++){const ok=await p.$('#modals [data-ok]');if(!ok)break;await ok.click();await W(300)}
  chk('restore from .txt (merges, restores records)',await p.evaluate(()=>[!!__T.M.items.ZZ,__T.M.items.A.n,__T.M.bal.C1,__T.M.bal.C4]),[true,'قاطع 16 أمبير',0,10000])}
// تنبيه النسخة في الرئيسية يرسلها مباشرة
await p.evaluate(()=>{__T.put('meta','lastBk','2020-01-01');window.__sh=[];navigator.canShare=o=>true;navigator.share=async o=>{window.__sh.push(o.files[0].name)}});await W(80);
await p.evaluate(()=>__T.go('home'));await W(150);
chk('home backup banner button',await p.evaluate(()=>!!document.querySelector('main .banner [data-act=backupShare]')),true);
await p.click('main .banner [data-act=backupShare]');await W(200);
chk('banner shares and hides',await p.evaluate(()=>[window.__sh.length,!!document.querySelector('main .banner [data-act=backupShare]')]),[1,false]);

for(const r of R)console.log(r.join(' | '));
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL','errors',JSON.stringify(errs));
await p.screenshot({path:D+'test/t15-home.png'});
await b.close()})();
