// سيناريو محاسبي كامل بأرقام محسوبة يدوياً + حالات حدّية
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(4000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});
await p.goto(U);await p.waitForTimeout(400);
const R=[];const chk=(name,act,exp)=>{const ok=typeof exp==='number'?Math.abs(act-exp)<0.006:JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const info=(name,v)=>R.push(['INFO',name,typeof v==='string'?v:JSON.stringify(v),'']);
const W=ms=>p.waitForTimeout(ms);
const closeAll=()=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close?m.close():m.remove()));
await p.evaluate(()=>{const now=Date.now();const it=(id,n,c,u,cost,pr,pw,pj,q0,x={})=>['cat',id,{id,n,c,u,k:'',usd:false,cost,pr,pw,pj,q0,min:0,del:false,at:now,...x}];
  __T.putMany([['meta','cash0',100000],
   it('A','قاطع 16 أمبير','قواطع','قطعة',1000,1500,1300,1400,50),
   it('B','شريط 2.5 مم','أسلاك وكابلات (شريط)','متر',1000,1500,1300,1400,500,{u2:'لفة',f2:100,pr2:140000}),
   it('C','لمبة ليد 12 واط','إنارة وليدات','قطعة',2000,3000,2600,2800,20),
   ['ppl','C1',{id:'C1',n:'أبو أحمد',ty:'c',lv:'',ph:'0933000001',addr:'',note:'',b0:0,del:false,at:now}],
   ['ppl','W1',{id:'W1',n:'ورشة سامر',ty:'w',lv:'',ph:'0933000002',addr:'',note:'',b0:0,del:false,at:now}],
   ['ppl','S1',{id:'S1',n:'شركة النور',ty:'s',lv:'',ph:'',addr:'',note:'',b0:0,del:false,at:now}],
   ['jobs','J1',{id:'J1',n:'بيت أبو خالد',pid:'W1',kind:'بيت',own:'',ph:'',addr:'',note:'',st:'open',d:__T.dstr(),del:false,at:now}]])});
await W(200);
const add=async q=>{await p.fill('#ed-q',q);await W(60);await p.press('#ed-q','Enter');await W(60)};
const ix=id=>p.evaluate(id=>__T.ui.ed.L.findIndex(l=>l.i===id),id);
const setQ=async(id,v)=>{const i=await ix(id);await p.fill(`input[data-in=q][data-i="${i}"]`,String(v));await W(30)};
const pickP=async n=>{await p.click('[data-act=edParty]');await W(80);await p.fill('#pp-q',n);await W(60);await p.click('#pp-l .li');await W(80)};
const okAll=async()=>{for(let k=0;k<3;k++){const ok=await p.$('#modals [data-ok]');if(!ok)break;await ok.click();await W(150)}};
const save=async()=>{await p.click('[data-act=edSave]');await W(150);await okAll();await W(100);await closeAll();await W(50)};
const lastTx=k=>p.evaluate(k=>__T.M.all.filter(t=>t.k===k)[0],k);
const vch=async(k,o,amt)=>{await p.evaluate(([k,o])=>__T.voucher(k,o),[k,o]);await W(80);await p.fill('#modals [name=amt]',String(amt));await p.click('#modals form button.pri');await W(150);await closeAll()};

// 1 بيع: 2 قاطع + لفة شريط، خصم 1000، مدفوع 100000
console.log('step 1');
await p.evaluate(()=>__T.openEd('sale'));await W(150);await pickP('أبو أحمد');
await add('قاطع 16');await setQ('A',2);
await add('شريط 2.5');{const i=await ix('B');await p.click(`[data-act=unit][data-i="${i}"]`);await W(60)}
await p.fill('#ed-disc','1000');await p.fill('#ed-paid','100000');await W(50);await save();
const sale=await lastTx('sale');chk('sale tot',sale.tot,142000);chk('sale paid',sale.paid,100000);
{const l=sale.L.find(l=>l.i==='B');chk('sale roll line f/p/c',[l.f,l.p,l.c],[100,140000,100000])}
// 2 قبض + خصم مسموح به
console.log('step 2');
await vch('rcpt',{pid:'C1'},20000);await vch('rcpt',{pid:'C1',pm:'disc'},2000);
// 3 مرتجع قاطع واحد من الفاتورة
console.log('step 3');
await p.evaluate(id=>__T.openEd('sret',{ed:__T.retEd(id)}),sale.id);await W(150);await setQ('A',1);await save();
const sret=await lastTx('sret');chk('sret tot (after discount share)',sret.tot,1489.51);chk('sret paid',sret.paid,0);
// 4 شراء بالدين 10 لمبات، 5 دفع للمورد، 6 مرتجع شراء 2
console.log('step 4');
await p.evaluate(()=>__T.openEd('buy',{pid:'S1'}));await W(150);await add('لمبة ليد 12');await setQ('C',10);await p.click('[data-act=pnone]');await W(40);await save();
await vch('pay',{pid:'S1'},15000);
await p.evaluate(()=>__T.openEd('bret',{pid:'S1'}));await W(150);await add('لمبة ليد 12');await setQ('C',2);await p.click('[data-act=pnone]');await W(40);await save();
// 7 صرف لورشة: 5 قاطع + 50 م شريط بسعر الورشات
console.log('step 7');
await p.evaluate(()=>__T.openEd('issue',{jid:'J1'}));await W(150);await add('قاطع 16');await setQ('A',5);await add('شريط 2.5');await setQ('B',50);await save();
const iss=await lastTx('issue');chk('issue tot',iss.tot,77000);chk('issue party',iss.pid,'W1');
// 8 إرجاع زوائد: 1 قاطع + 10 م
console.log('step 8');
await p.evaluate(()=>__T.openEd('wret',{jid:'J1'}));await W(150);await setQ('A',1);await setQ('B',10);await save();
const wr=await lastTx('wret');chk('wret tot',wr.tot,15400);
// 9 قبض من الورشة على المشروع، 10 مصروف وسحب وإيداع
console.log('step 9');
await vch('rcpt',{pid:'W1',jid:'J1'},50000);
await vch('exp',{},5000);await vch('cash',{dir:'out'},10000);await vch('cash',{dir:'in'},3000);
// 11 جرد: الموجود 27 لمبة بدل 28
console.log('step 11');
await p.evaluate(()=>__T.openEd('adj'));await W(150);await add('لمبة ليد 12');await p.fill('input[data-in=act][data-i="0"]','27');await W(40);await save();

const st=await p.evaluate(()=>({A:__T.M.stock.A,B:__T.M.stock.B,C:__T.M.stock.C,bal:__T.M.bal,cash:__T.M.cash,rem:__T.jobRem('J1'),ag:__T.agg(__T.dstr(),__T.dstr()),n:__T.M.all.length}));
chk('tx count',st.n,14);
chk('stock A',st.A,45);chk('stock B (m)',st.B,360);chk('stock C',st.C,27);
chk('balance customer',st.bal.C1,18510.49);chk('balance workshop',st.bal.W1,11600);chk('balance supplier',st.bal.S1,-1000);
chk('cash box',st.cash,243000);chk('job remaining',st.rem,11600);
chk('report revenue',st.ag.rev,200110.49);chk('report COGS',st.ag.cogs,145000);chk('report gross profit',st.ag.gp,55110.49);chk('report expenses',st.ag.exp,5000);chk('report stocktake (1 bulb short at cost 2,000)',st.ag.adj,-2000);chk('report net',st.ag.net,48110.49);
await p.evaluate(()=>__T.go('cash'));await W(150);chk('cash screen shows 243,000',(await p.textContent('main')).includes('243,000'),true);
await p.evaluate(()=>__T.go('people'));await W(150);chk('accounts screen shows 18,510.49',(await p.textContent('main')).includes('18,510.49'),true);
await p.evaluate(()=>{__T.ui.job='J1';__T.go('jobs',true)});await W(150);chk('job screen shows 11,600',(await p.textContent('main')).includes('11,600'),true);
await p.evaluate(()=>__T.go('reports'));await W(150);chk('reports screen shows 48,110.49',(await p.textContent('main')).includes('48,110.49'),true);

// ---- حالات حدّية ----
// E1 إلغاء الصرف بعد إرجاع الزوائد
console.log('step E1');
await p.evaluate(id=>{__T.ACT.voidTx({dataset:{id}})},iss.id);await W(120);
const e1msg=(await p.textContent('#modals')).replace(/\s+/g,' ');await okAll();await W(100);
const e1=await p.evaluate(()=>({A:__T.M.stock.A,rows:__T.jobMat('J1').rows.map(r=>[r.i,r.nq]),rem:__T.jobRem('J1')}));
info('E1 void issue after workshop return',{msg:e1msg.slice(0,330),after:e1});chk('E1 warns that returns exceed issues',/تنبيه/.test(e1msg),true);
await p.evaluate(id=>__T.ACT.unvoid({dataset:{id}}),iss.id);await W(150);await closeAll();
chk('E1 restored stock A',await p.evaluate(()=>__T.M.stock.A),45);
// E2 تعديل الفاتورة لأقل من المرتجع منها
console.log('step E2');
await p.evaluate(id=>{const t=__T.M.tx[id];__T.ui.ed=null;__T.openEd(t.k,{ed:__T.edFromTx(t)})},sale.id);await W(150);
{const i=await ix('A');await p.click(`[data-act=ldel][data-i="${i}"]`);await W(60)}
await p.click('[data-act=edSave]');await W(200);const e2msg=(await p.textContent('#toast'))+' | '+(await p.textContent('#modals')).replace(/\s+/g,' ').slice(0,160);await okAll();await W(100);await closeAll();
const e2=await p.evaluate(id=>({A:__T.M.stock.A,lines:__T.M.tx[id].L.length}),sale.id);
info('E2 edit sale below returned qty',{msg:e2msg,after:e2});chk('E2 edit blocked, sale unchanged',e2,{A:45,lines:2});
await p.evaluate(s=>{__T.ui.ed=null;__T.put('days',s.id,s,s.doc)},sale);await W(100);
chk('E2 stock A after restore',await p.evaluate(()=>__T.M.stock.A),45);
// E3 تحويل عرض سعر: السعر المتفق عليه والمشروع
console.log('step E3');
await p.evaluate(()=>{const d=__T.dstr();__T.put('days','Q1',{id:'Q1',k:'quote',no:1,d:d+' 10:00',doc:d,pid:'W1',jid:'J1',lv:'j',L:[{i:'B',n:'شريط 2.5 مم',u:'لفة',f:100,q:1,p:135000,c:100000},{i:'A',n:'قاطع 16 أمبير',u:'قطعة',f:1,q:2,p:1350,c:1000}],disc:0,tot:137700,paid:0,pm:null,note:'',void:false,at:Date.now()},d)});await W(100);
await p.evaluate(()=>{__T.ui.ed=null;__T.ACT.convQ({dataset:{id:'Q1',k:'sale'}})});await W(200);
chk('E3 quote->sale keeps agreed prices',await p.evaluate(()=>__T.ui.ed.L.map(l=>l.p)),[135000,1350]);
await p.evaluate(()=>{__T.ui.ed=null;__T.ACT.convQ({dataset:{id:'Q1',k:'issue'}})});await W(250);
chk('E3 quote->issue keeps the job',await p.evaluate(()=>__T.ui.ed.jid),'J1');
chk('E3 quote->issue keeps agreed prices',await p.evaluate(()=>__T.ui.ed.L.map(l=>l.p)),[135000,1350]);
await closeAll();await p.evaluate(()=>{__T.ui.ed=null;__T.put('days','Q1',{...__T.M.tx.Q1,void:true},__T.M.tx.Q1.doc);__T.go('home')});await W(100);
// E4 رابط تسعير مزوّر فيه كود
console.log('step E4');
const z=await p.evaluate(()=>__T.packObj({v:1,t:'q',id:'x1',no:'<img src=x onerror="window.__xss=1">',s:'<b>s</b>',sp:'0933',cur:'ل.س',d:'2026-12-07',j:'',w:'',L:[['a',1,'قطعة',100]],disc:0,tot:100,n:''}));
await p.evaluate(z=>{location.hash='in='+z},z);await W(500);chk('E4 XSS in quote screen',await p.evaluate(()=>!!window.__xss),false);
await p.evaluate(()=>__T.go('order'));await W(300);chk('E4 XSS in saved quotes list',await p.evaluate(()=>!!window.__xss),false);
const e0=errs.length;const z2=await p.evaluate(()=>__T.packObj({v:1,t:'q',id:'x2',no:3,L:'bad'}));await p.evaluate(z=>{location.hash='in='+z},z2);await W(400);
chk('E4 malformed link: no crash',errs.length-e0,0);
await p.evaluate(()=>{__T.LS.set('kh:whist',[]);__T.go('home')});await W(100);
// E5 وحدة مطلوبة لا تملكها المادة
console.log('step E5');
await p.evaluate(()=>{__T.ui.ed=null;__T.inReq({id:'r1',w:'ورشة سامر',ph:'0933000002',j:'',a:'',n:'',L:[['قاطع 16 أمبير',2,'كرتونة'],['شريط 2.5 مم',3,'لفة'],['شريط 2.5 مم',20,'متر']]})});await W(150);
const e5m=(await p.textContent('#modals')).replace(/\s+/g,' ');await p.click('#rq-price');await W(300);
const e5=await p.evaluate(()=>({L:__T.ui.ed.L.map(l=>[l.n,l.q,l.u,l.f||1,l.p,l.c]),note:__T.ui.ed.note}));
info('E5 request in unit the item lacks',{modal:e5m.slice(0,260),lines:e5});
chk('E5 roll line cost per roll',e5.L[1][5],100000);
chk('E5 modal warns about the carton unit',/طلبها بـ«كرتونة»/.test(e5m),true);
chk('E5 editor line flags the unit',await p.evaluate(()=>(document.querySelector('#lw0')||{}).textContent||''),'طلبتها الورشة بـ«كرتونة» وهي هنا بـ«قطعة»: راجع الكمية');
chk('E5 roll and metre lines',e5.L.slice(1).map(l=>[l[1],l[2],l[3],l[4]]),[[3,'لفة',100,140000],[20,'متر',1,1400]]);
await closeAll();await p.evaluate(()=>{__T.ui.ed=null;__T.go('home')});await W(100);
// E6 قراءة الأرقام
console.log('step E6');
const e6=await p.evaluate(()=>['١٢','٢٫٥','1,500','١٬٥٠٠','1.500.000','2,5','12,75','15,000,000'].map(s=>[s,__T.num(s)]));
chk('E6 number parsing',e6.map(x=>x[1]),[12,2.5,1500,1500,1500000,2.5,12.75,15000000]);
// E7 إلغاء فاتورة لها مرتجع ثم استعادتها
console.log('step E7');
await p.evaluate(id=>{__T.ACT.voidTx({dataset:{id}})},sale.id);await W(100);await okAll();await W(150);
const v1=await p.evaluate(([a,b])=>[__T.M.tx[a].void,__T.M.tx[b].void],[sale.id,sret.id]);
await p.evaluate(id=>__T.ACT.unvoid({dataset:{id}}),sale.id);await W(150);await okAll();await W(150);
const v2=await p.evaluate(([a,b])=>[__T.M.tx[a].void,__T.M.tx[b].void],[sale.id,sret.id]);
chk('E7 void sale also voids its return',v1,[true,true]);chk('E7 restoring the sale restores its return',v2,[false,false]);
chk('E7 stock A after restore',await p.evaluate(()=>__T.M.stock.A),45);chk('E7 balance after restore',await p.evaluate(()=>__T.M.bal.C1),18510.49);
// E8 نسخة احتياطية ثم استيراد على جهاز جديد
console.log('step E8');
const bk=await p.evaluate(()=>__T.backupData());
const p2=await ctx.browser().newContext({viewport:{width:390,height:844}}).then(c=>c.newPage());await p2.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});
await p2.route(/fonts\.g|majid\.cfd/,r=>r.abort());await p2.goto(U);await p2.waitForTimeout(300);
await p2.evaluate(bk=>{__T.restore(new File([bk],"b.json"))},bk);await p2.waitForTimeout(150);await p2.click('#modals [data-ok]');await p2.waitForTimeout(300);
const snap=()=>{const o=x=>Object.fromEntries(Object.entries(x).sort());return JSON.stringify([__T.M.cash,o(__T.M.stock),o(__T.M.bal),__T.M.all.length,__T.M.set.name])};
const a1=await p.evaluate(snap),a2=await p2.evaluate(snap);
chk('E8 backup/restore round trip',a2,a1);
await p2.reload();await p2.waitForTimeout(400);chk('E8 restored data survives reload',await p2.evaluate(snap),a1);
// E9 تعديل صرف لأقل من الزوائد المرتجعة: تنبيه
console.log('step E9');
await p.evaluate(id=>{const t=__T.M.tx[id];__T.ui.ed=null;__T.openEd(t.k,{ed:__T.edFromTx(t)})},iss.id);await W(150);
{const i=await ix('B');await p.fill(`input[data-in=q][data-i="${i}"]`,'5');await W(40)}
await p.click('[data-act=edSave]');await W(200);const e9=(await p.textContent('#modals')).replace(/\s+/g,' ');
chk('E9 warns when issue drops below returns',/أكثر من المصروف/.test(e9),true);await closeAll();await W(100);
chk('E9 issue unchanged after cancel',await p.evaluate(id=>__T.M.tx[id].tot,iss.id),77000);
await p.evaluate(()=>{__T.ui.ed=null;__T.go('home')});await W(100);
// E10 الطباعة داخل الصفحة (للبرنامج المثبّت)
console.log('step E10');
await p.evaluate(id=>{window.open=()=>null;window.print=()=>{window.__printed=1};__T.showTx(id);__T.ACT.printIt()},sale.id);await W(150);
chk('E10 in-page print used',await p.evaluate(()=>[!!window.__printed,document.querySelector('#print').textContent.includes('فاتورة بيع رقم')]),[true,true]);
await closeAll();await p.emulateMedia({media:'print'});await p.setViewportSize({width:302,height:700});await W(100);
await p.screenshot({path:'/tmp/claude-0/s/456348499498/scratchpad/kahraba/test/print-inpage.png',fullPage:true});
await p.emulateMedia({media:'screen'});await p.setViewportSize({width:390,height:844});
for(const r of R)console.log(r.join(' | '));
console.log('PASS',R.filter(r=>r[0]==='PASS').length,'FAIL',R.filter(r=>r[0]==='FAIL').length);
console.log('errs',errs);await b.close()})();
