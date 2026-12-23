// إقفال السنة والأرشيف (js7d-year.js): كل الأرصدة قبل الإقفال وبعده متطابقة (المخزون والحسابات والصندوق والمحفظة والمشاريع ومواد المشاريع
// والديون المتأخرة ومدة السداد وآخر بيع وآخر مورد والكشوف وتقرير هذه السنة)، على إقفالين متتاليين؛ الترقيم يستمر؛ التاريخ القديم مرفوض؛
// الحركة المتأخرة من جوال آخر تُحسب والمؤرشفة العائدة تُتجاهل؛ النسخة القديمة لا تفسد الأرصدة؛ جوال جديد من نسخة بعد الإقفال؛ التراجع؛
// الأرشيف للقراءة فقط؛ المزامنة بين جوالين عبر PostgREST المحلي (3901)؛ والسرعة ببيانات سنة كاملة.
const {chromium}=require('playwright');const {harness}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act).slice(0,900),JSON.stringify(exp).slice(0,900)])};
const Y=new Date().getFullYear(),TO=`${Y-1}-12-31`,TO2=`${Y-2}-12-31`;const pushes=[];
async function device(name,o={}){const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  if(o.sync)await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();
    if(o.off&&o.off())return r.abort('internetdisconnected');
    if(fn==='kh_push')try{pushes.push([name,JSON.parse(r.request().postData()).p_ops.map(x=>x[0]+'|'+x[1])])}catch(e){}
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});await r.fulfill({status:res.status(),body:await res.body(),headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"');localStorage.setItem('kh:news','99')});
  await p.goto(o.url||U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');return {ctx,p}}
const toastTxt=p=>p.evaluate(()=>document.querySelector('#toast').textContent.trim());
const closeModals=p=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));

/* بيانات محل على ثلاث سنوات: كل أنواع الحركات، وحدة كبيرة، رصيد سابق، ملغاة، خصم، محفظة وتحويلات، مشروعان، جرد، عرض سعر وطلبية */
const seed=Y=>{const T=__T,now=Date.now(),ops=[];let n=0;const no={};
  const it=(id,nm,u,cost,pr,q0,x={})=>ops.push(['cat',id,{id,n:nm,c:'قواطع',u,k:'',usd:false,cost,pr,pw:pr,pj:pr,q0,min:0,del:false,at:1,...x}]);
  const pp=(id,nm,ty,b0=0)=>ops.push(['ppl',id,{id,n:nm,ty,lv:ty==='w'?'j':'r',ph:'',addr:'',note:'',b0,del:false,at:1}]);
  it('A','قاطع 16 أمبير','قطعة',10000,15000,20);it('B','كبل 2.5 مم','متر',1800,2600,0,{u2:'لفة',f2:100});it('C','لمبة ليد 12 واط','قطعة',2000,3000,50);it('D','مادة محذوفة','قطعة',500,800,5,{del:true});
  pp('C1','أبو أحمد','c',50000);pp('C2','أبو خالد','c');pp('W1','ورشة سامر','w');pp('S1','مؤسسة النور','s',-100000);pp('S2','شركة الأمل','s');
  ops.push(['jobs','J1',{id:'J1',n:'بيت أبو محمد',pid:'W1',kind:'بيت',own:'',ph:'',addr:'',note:'',st:'open',d:`${Y-1}-01-20`,del:false,at:1}]);
  ops.push(['jobs','J2',{id:'J2',n:'محل الحلبي',pid:'W1',kind:'محل',own:'',ph:'',addr:'',note:'',st:'open',d:`${Y-1}-12-01`,del:false,at:1}]);
  ops.push(['meta','cash0',200000]);
  const NM={A:'قاطع 16 أمبير',B:'كبل 2.5 مم',C:'لمبة ليد 12 واط'};const L=(i,q,p,c,f)=>({i,n:NM[i],u:f?'لفة':'',q,p,c,...(f?{f}:{})});
  const tx=(k,d,o)=>{n++;no[k]=(no[k]||0)+1;const doc=d.slice(0,10);const t={id:'T'+n,k,no:no[k],d:d.length===10?d+' 10:00':d,doc,pid:null,jid:null,lv:'r',disc:0,paid:0,pm:'cash',note:'',void:false,at:now+n,...o};
    if(t.L&&o.tot==null)t.tot=t.L.reduce((s,l)=>s+l.q*l.p,0)-T.num(t.disc);ops.push(['days',t.id,t,doc])};
  const a=Y-2,p=Y-1;
  tx('buy',`${a}-11-10`,{pid:'S1',L:[L('A',30,10000,10000),L('B',10,180000,180000,100)],paid:1000000});
  tx('sale',`${a}-12-05`,{pid:'C1',L:[L('A',5,15000,10000)],disc:5000,paid:20000});
  tx('rcpt',`${a}-12-20`,{pid:'C1',amt:30000});
  tx('issue',`${p}-02-01`,{pid:'W1',jid:'J1',lv:'j',L:[L('A',4,14500,10000),L('B',150,2500,1800),L('C',10,2900,2000)]});
  tx('wret',`${p}-03-01`,{pid:'W1',jid:'J1',lv:'j',L:[L('B',20,2500,1800),L('C',2,2900,2000)]});
  tx('rcpt',`${p}-04-01`,{pid:'W1',jid:'J1',amt:200000});
  tx('rcpt',`${p}-05-01`,{pid:'W1',jid:'J1',amt:2000,pm:'disc'});
  tx('sale',`${p}-06-10`,{pid:'C2',L:[L('C',5,3000,2000)]});
  tx('sale',`${p}-06-15`,{pid:'C2',L:[L('C',3,3000,2000)],void:true});
  tx('sret',`${p}-07-01`,{pid:'C2',ref:'T8',L:[L('C',1,3000,2000)]});
  tx('bret',`${p}-08-01`,{pid:'S1',L:[L('A',2,10000,10000)]});
  tx('pay',`${p}-08-15`,{pid:'S1',amt:50000,pm:'bank'});
  tx('exp',`${p}-09-01`,{amt:10000,ec:'إيجار'});
  tx('cash',`${p}-09-10`,{amt:30000,acc:'cash',dir:'out',tr:1});
  tx('adj',`${p}-10-01`,{L:[L('A',-1,0,10000)],tot:0});
  tx('quote',`${p}-11-01`,{pid:'C1',L:[L('A',1,15000,10000)]});
  tx('po',`${p}-11-15`,{pid:'S2',L:[L('C',10,2000,2000)]});
  tx('sale',`${p}-12-31 23:59`,{pid:'C1',L:[L('A',2,15000,10000)],paid:10000,pm:'bank'});
  tx('issue',`${p}-12-20`,{pid:'W1',jid:'J2',lv:'j',L:[L('A',2,14500,10000)]});
  tx('sale',`${Y}-01-01 00:00`,{pid:'C1',L:[L('C',4,3000,2000)],paid:12000});
  tx('rcpt',`${Y}-01-15`,{pid:'C1',amt:60000});
  tx('issue',`${Y}-02-01`,{pid:'W1',jid:'J1',lv:'j',L:[L('B',50,2500,1800)]});
  tx('wret',`${Y}-02-10`,{pid:'W1',jid:'J1',lv:'j',L:[L('A',1,14500,10000)]});
  tx('rcpt',`${Y}-03-01`,{pid:'C2',amt:5000});
  tx('buy',`${Y}-03-05`,{pid:'S2',L:[L('B',2,185000,185000,100)],paid:370000});
  tx('pay',`${Y}-04-01`,{pid:'S1',amt:30000});
  tx('sale',`${Y}-04-10`,{pid:'C2',L:[L('A',1,15000,10000)]});
  tx('rcpt',`${Y}-04-12`,{pid:'W1',jid:'J2',amt:10000});
  tx('cash',`${Y}-04-20`,{amt:5000,acc:'bank',dir:'out',tr:1});
  T.putMany(ops)};
/* كل ما يعتمد على الأرصدة، مقرّباً ومرتّباً */
const snap=()=>{const T=__T,M=T.M,R2=x=>Math.round(x*100)/100,R3=x=>Math.round(x*1000)/1000;
  const nz=(o,f)=>{const r={};for(const k of Object.keys(o).sort()){const v=f(o[k]);if(v)r[k]=v}return r},srt=o=>{const r={};for(const k of Object.keys(o).sort())r[k]=o[k];return r};
  const jm={},ja={};for(const id of Object.keys(M.jobs).sort()){jm[id]=T.jobMat(id).rows.map(r=>[r.i||'~'+r.n,r.n,R3(r.iq),R2(r.iv),R3(r.rq),R2(r.rv),R2(r.cq),R3(r.nq),R2(r.nv),R2(r.p),R2(r.c)]).sort();
    const a=M.ja[id];ja[id]=[R2(a.iss),R2(a.ret),R2(a.paid),R2(a.disc),a.n,a.last,T.jobRem(id)]}
  const pd=T.payDays(),is=T.itemStats(),st={};for(const p of M.partyList){const r=T.stmt(p.id);st[p.id]=R2(r.length?r[r.length-1].bal:T.b0Of(p.id))}
  const y=String(new Date().getFullYear()),a=T.agg(y+'-01-01',T.dstr());
  return {stock:nz(M.stock,R3),bal:nz(M.bal,R2),cash:M.cash,bank:M.bank,bu:M.bankUsed,max:srt(M.max),ja,jm,late:T.lateDebts().map(x=>[x.id,x.d,R2(x.b)]),
    pd:{by:srt(pd.by),all:pd.all},last:srt(is.last),sup:srt(is.sup),start:is.start,stmt:st,
    agg:{rev:R2(a.rev),cogs:R2(a.cogs),gp:R2(a.gp),exp:R2(a.exp),adj:R2(a.adj),net:R2(a.net),cnt:a.cnt,cin:R2(a.cin),cout:R2(a.cout)}}};
const nulls=p=>p.evaluate(()=>{let n=0;for(const k in __T.S.remote)if(k.startsWith('days/'))for(const v of Object.values(__T.S.remote[k].t||{}))if(v==null)n++;return n});
const head=p=>p.evaluate(()=>{const h=__T.yrHead();return h&&{to:h.to,pto:h.pto,p:h.p,n:h.n,hist:(h.hist||[]).length,prev:h.prev?h.prev.to:null}});
const confirm=async(p,fn,arg)=>{await p.evaluate(([f,a])=>{window.__r=__T[f](a)},[fn,arg]);await p.waitForSelector('#modals [data-ok]');
  const msg=await p.evaluate(()=>{const m=[...document.querySelectorAll('#modals .mback')].pop();return m.querySelector('p').textContent});
  await p.click('#modals [data-ok]');await p.evaluate(()=>Promise.resolve(window.__r).then(()=>1));return msg};

// ═════ 1) جوال واحد: إقفالان متتاليان والأرصدة كما هي ═════
const A=await device('A');await A.p.evaluate(seed,Y);await A.p.waitForTimeout(150);
const S0=await A.p.evaluate(snap);const bk0=await A.p.evaluate(()=>__T.backupData());
chk('seed: hand-computed stock (A 34, B 1020 m, C 34, deleted D 5)',[S0.stock.A,S0.stock.B,S0.stock.C,S0.stock.D],[34,1020,34,5]);
chk('seed: hand-computed balances',[S0.bal.C1,S0.bal.C2,S0.bal.W1,S0.bal.S1,S0.bal.S2||0],[30000,22000,333700,-1100000,0]);
chk('seed: cash and wallet',[S0.cash,S0.bank,S0.bu],[-898000,-15000,true]);
chk('seed: 29 transactions, nothing archived',await A.p.evaluate(()=>[__T.M.all.length,__T.M.yr]),[29,null]);
chk('settings: closing offered for last year with its count (Y-2 and Y-1 together: 19)',await A.p.evaluate(()=>{__T.ui.view='settings';__T.render();return document.querySelector('#yr [data-act=yrClose]').textContent}),`إقفال سنة ${Y-1} (19 حركة)`);

// إقفال أول (حتى نهاية Y-2) من الدالة نفسها، ثم إقفال Y-1 من الواجهة: يمرّان بالخانتين
chk('closing 1 (to '+TO2+'): 3 transactions archived',await A.p.evaluate(to=>{const r=__T.yrOps(to);__T.putOps(r.ops);__T.yrCompact();return r.n},TO2),3);
chk('closing 1: header (slot a, no previous closing)',await head(A.p),{to:TO2,pto:'',p:'yr/a',n:3,hist:1,prev:null});
chk('closing 1: every balance identical',await A.p.evaluate(snap),S0);
const msg=await confirm(A.p,'yrClose');
chk('closing 2: confirmation names the year and count',msg.includes(`إقفال سنة ${Y-1}: تنتقل 16 حركة`),true);
await A.p.waitForFunction(()=>[...document.querySelectorAll('#modals h2')].some(h=>h.textContent==='أُقفلت السنة'));
chk('closing 2: done window offers sending/opening the archive',await A.p.evaluate(()=>[...document.querySelectorAll('#modals .mback:last-child [data-act]')].map(b=>b.textContent)),['إرسال الأرشيف','فتح الأرشيف']);
await closeModals(A.p);
chk('closing 2: header (slot b, previous kept for undo)',await head(A.p),{to:TO,pto:TO2,p:'yr/b',n:19,hist:2,prev:TO2});
const S1=await A.p.evaluate(snap);chk('closing 2: every balance identical (stock, accounts, cash, wallet, jobs, materials, late debts, pay days, last sale, statements, this year report)',S1,S0);
for(const k of Object.keys(S0))if(JSON.stringify(S0[k])!==JSON.stringify(S1[k]))console.log('  differs:',k,JSON.stringify(S0[k]).slice(0,300),'→',JSON.stringify(S1[k]).slice(0,300));
chk('closing 2: only this year left in the book, no deleted entries kept on the phone',await A.p.evaluate(TO=>[__T.M.all.length,__T.M.all.filter(t=>t.d.slice(0,10)<=TO).length,Object.keys(__T.S.remote).filter(k=>k.startsWith('days/')&&k.slice(5,15)<=TO).length],TO).then(async x=>[...x,await nulls(A.p)]),[10,0,0,0]);
chk('closing 2: archive on the phone = full book before closing',await A.p.evaluate(async()=>{const L=__T.archList();const d=JSON.parse(await __T.archGet(L[0].k));return [L.length,L[0].to,L[0].n,d.arch.to,d.tx.length,d.yr.h.to,d.items.length]}),[1,TO,16,TO,26,TO2,4]);
chk('settings: last closing shown, nothing more to close, archive listed with undo',await A.p.evaluate(()=>{__T.ui.view='settings';__T.render();const e=document.querySelector('#yr');return [e.textContent.includes('آخر إقفال'),!e.querySelector('[data-act=yrClose]'),e.querySelectorAll('[data-act=archOpen]').length,e.querySelectorAll('[data-act=yrUndo]').length]}),[true,true,1,1]);
chk('statement starts from the closing balance',await A.p.evaluate(()=>{__T.ui.party='C1';__T.ui.view='people';__T.render();return document.querySelector('#main').textContent.includes('الرصيد حتى')}),true);
chk('reports: period before the closing says it is in the archive',await A.p.evaluate(()=>{__T.ui.f.rep={p:'custom',from:'2000-01-01',to:__T.dstr(),tab:'sum'};__T.ui.view='reports';__T.render();return document.querySelector('#main .banner').textContent.includes('في أرشيف')}),true);

// الترقيم يستمر، والتاريخ داخل السنة المقفلة مرفوض
chk('numbering continues after closing',await A.p.evaluate(()=>[__T.M.max.sale,__T.M.max.issue,__T.M.max.rcpt]),[S0.max.sale,S0.max.issue,S0.max.rcpt]);
chk('editor: sale dated in the closed year is refused',await A.p.evaluate(async TO=>{__T.ui.ed=null;await __T.openEd('sale');const e=__T.ui.ed;e.d=TO+' 12:00';e.L.push({i:'C',n:'لمبة ليد 12 واط',u:'قطعة',q:1,p:3000,c:2000});
  const n=__T.M.all.length;await __T.edSave();return [__T.M.all.length===n,document.querySelector('#toast').textContent.includes('سنة مُقفلة')]},TO),[true,true]);
chk('editor: same sale today is saved with the next number',await A.p.evaluate(async()=>{const e=__T.ui.ed;e.d=__T.tstr();await __T.edSave();const t=__T.M.all[0];return [t.k,t.no,t.d.slice(0,10)===__T.dstr()]}),['sale',S0.max.sale+1,true]);
await A.p.evaluate(()=>{const t=__T.M.all[0];__T.putOps([{path:'days/'+t.doc,f:'t',k:t.id,v:null}])});
chk('removing that sale: back to the same balances',await A.p.evaluate(snap),S0);

// حركة متأخرة من جوال آخر بتاريخ السنة المقفلة تُحسب؛ وحركة مؤرشفة تعود من جوال قديم تُتجاهل
chk('late sale dated in the closed year (another phone) is counted',await A.p.evaluate(TO=>{const t={id:'LATE1',k:'sale',no:99,d:TO+' 18:00',doc:TO,pid:'C2',jid:null,lv:'r',L:[{i:'A',n:'قاطع 16 أمبير',u:'',q:1,p:15000,c:10000}],disc:0,tot:15000,paid:0,pm:'cash',note:'',void:false,at:Date.now()};
  __T.putOps([{path:'days/'+TO,f:'t',k:t.id,v:t}]);const r=[__T.M.bal.C2,__T.M.stock.A,__T.M.all.some(x=>x.id==='LATE1')];__T.putOps([{path:'days/'+TO,f:'t',k:t.id,v:null}]);return r},TO),[37000,33,true]);
chk('archived transactions coming back (old phone) are ignored, both closings, also moved to a new date',await A.p.evaluate(async()=>{const d=JSON.parse(await __T.archGet(__T.archList()[0].k));const t8=d.tx.find(t=>t.id==='T8'),td=__T.dstr();
  const t2={id:'T2',k:'sale',no:1,d:'2000-01-01 10:00',doc:'2000-01-01',pid:'C1',L:[],tot:70000,paid:20000,pm:'cash',void:false,at:1};t2.d=(__T.M.yr.pto)+' 09:00';t2.doc=__T.M.yr.pto;
  __T.putOps([{path:'days/'+t8.doc,f:'t',k:'T8',v:{...t8,tot:99999}},{path:'days/'+t2.doc,f:'t',k:'T2',v:t2}]);const r=__T.M.all.some(t=>t.id==='T8'||t.id==='T2');
  __T.putOps([{path:'days/'+t8.doc,f:'t',k:'T8',v:null},{path:'days/'+td,f:'t',k:'T8',v:{...t8,d:td+' 08:00',doc:td,tot:99999}}]);const r2=__T.M.all.some(t=>t.id==='T8');
  __T.putOps([{path:'days/'+td,f:'t',k:'T8',v:null},{path:'days/'+t2.doc,f:'t',k:'T2',v:null}]);return [r,r2]}),[false,false]);
chk('…and the balances did not move',await A.p.evaluate(snap),S0);

// نسخة احتياطية قديمة (قبل الإقفال) تُستورد: حركات السنة المقفلة تُترك والأرصدة كما هي
const rmsg=await A.p.evaluate(s=>{window.__r=__T.restore(new File([s],'old.json',{type:'application/json'}))},bk0).then(()=>A.p.waitForSelector('#modals [data-ok]')).then(()=>A.p.evaluate(()=>document.querySelector('#modals .mback p').textContent));
await A.p.click('#modals [data-ok]');await A.p.evaluate(()=>window.__r);
chk('old backup: confirmation says 19 closed-year transactions are skipped',rmsg.includes('وتُترك 19 حركة من سنة مُقفلة'),true);
chk('old backup imported: same balances, closed year not back',await A.p.evaluate(snap).then(async s=>[JSON.stringify(s)===JSON.stringify(S0),await A.p.evaluate(()=>__T.M.all.length)]),[true,10]);

// التراجع عن آخر إقفال ثم الإقفال من جديد (الخانة a لم تُمسّ)
await confirm(A.p,'yrUndo',(await A.p.evaluate(()=>__T.archList()[0].k)));
chk('undo: previous closing back, its transactions back in the book',[await head(A.p),await A.p.evaluate(()=>__T.M.all.length)],[{to:TO2,pto:'',p:'yr/a',n:3,hist:1,prev:null},26]);
chk('undo: every balance identical',await A.p.evaluate(snap),S0);
await confirm(A.p,'yrClose');await A.p.waitForFunction(()=>__T.M.yr&&__T.M.yr.to===__T.yrTarget());await closeModals(A.p);
chk('close again: slot b reused and cleaned, balances identical',[await head(A.p),JSON.stringify(await A.p.evaluate(snap))===JSON.stringify(S0)],[{to:TO,pto:TO2,p:'yr/b',n:19,hist:2,prev:TO2},true]);

// حركة متأخرة بتاريخ السنة الأقدم تُحسب، ويأخذها الإقفال التالي، والتراجع عنه يعيدها (لا يكفي مدى التاريخ)
await confirm(A.p,'yrUndo',(await A.p.evaluate(()=>__T.archList()[0].k)));
const SL=await A.p.evaluate(TO2=>{const t={id:'LATE2',k:'sale',no:98,d:TO2+' 18:00',doc:TO2,pid:'C2',jid:null,lv:'r',L:[{i:'A',n:'قاطع 16 أمبير',u:'',q:1,p:15000,c:10000}],disc:0,tot:15000,paid:0,pm:'cash',note:'',void:false,at:Date.now()};
  __T.putOps([{path:'days/'+TO2,f:'t',k:t.id,v:t}]);return [__T.M.bal.C2,__T.M.all.some(x=>x.id==='LATE2')]},TO2);
const SL2=await A.p.evaluate(snap);
await confirm(A.p,'yrClose');await A.p.waitForFunction(()=>__T.M.yr&&__T.M.yr.to===__T.yrTarget());await closeModals(A.p);
const c2=[await head(A.p),await A.p.evaluate(()=>[__T.M.yr.xs.has('LATE2'),__T.M.all.some(x=>x.id==='LATE2')]),JSON.stringify(await A.p.evaluate(snap))===JSON.stringify(SL2)];
await confirm(A.p,'yrUndo',(await A.p.evaluate(()=>__T.archList()[0].k)));
const u2=[await A.p.evaluate(()=>__T.M.all.some(x=>x.id==='LATE2')),JSON.stringify(await A.p.evaluate(snap))===JSON.stringify(SL2)];
chk('late sale dated in the older closed year: counted, taken by the next closing, back after undo',[SL,c2,u2],[[37000,true],[{to:TO,pto:TO2,p:'yr/b',n:20,hist:2,prev:TO2},[true,false],true],[true,true]]);
await A.p.evaluate(TO2=>__T.putOps([{path:'days/'+TO2,f:'t',k:'LATE2',v:null}]),TO2);
await confirm(A.p,'yrClose');await A.p.waitForFunction(()=>__T.M.yr&&__T.M.yr.to===__T.yrTarget());await closeModals(A.p);
chk('…removed and closed again: balances identical',[await head(A.p),JSON.stringify(await A.p.evaluate(snap))===JSON.stringify(S0)],[{to:TO,pto:TO2,p:'yr/b',n:19,hist:2,prev:TO2},true]);

// الأرشيف للقراءة فقط: يُفتح بإعادة التحميل، ولا يكتب شيئاً، و«خروج» يعيد بيانات المحل
const remoteBefore=await A.p.evaluate(()=>JSON.stringify(__T.S.remote).length);
await A.p.evaluate(()=>{__T.LS.set('kh:draft',{k:'sale',L:[{i:'C',n:'x',q:1,p:1}]});__T.archOpen(__T.archList()[0].k)});
await A.p.waitForFunction(()=>window.__T&&__T.S.mode==='view');
chk('archive: read-only bar and badge',await A.p.evaluate(()=>[document.querySelector('.viewbar').textContent.includes(`أرشيف سنة ${new Date().getFullYear()-1}`),document.querySelector('#sync').textContent.trim()]),[true,'أرشيف للقراءة فقط']);
chk('archive: whole book at closing time (26 transactions), balances identical',await A.p.evaluate(snap).then(async s=>[await A.p.evaluate(()=>__T.M.all.length),JSON.stringify(s)===JSON.stringify(S0)]),[26,true]);
chk('archive: writes refused, editor closed, sale screen not opened, drafts untouched',await A.p.evaluate(async()=>{const w=__T.putMany([['meta','name','تجربة']]);const t=document.querySelector('#toast').textContent;await __T.openEd('sale');__T.go('sell');await new Promise(r=>setTimeout(r,50));
  return [w,t.includes('للقراءة فقط'),__T.ui.ed,__T.ui.view,!!__T.LS.get('kh:draft',null)]}),[false,true,null,'docs',true]);
chk('archive: settings page only offers exit',await A.p.evaluate(()=>{__T.ui.view='settings';__T.render();return [!!document.querySelector('#main [data-act=viewExit]'),!document.querySelector('#sf')]}),[true,true]);
await A.p.click('.viewbar [data-act=viewExit]');await A.p.waitForFunction(()=>window.__T&&__T.S.mode==='local'&&__T.M.yr);
chk('exit: shop data back, untouched',await A.p.evaluate(()=>[__T.M.all.length,__T.M.set.name!=='تجربة',!document.querySelector('.viewbar'),JSON.stringify(__T.S.remote).length]).then(async x=>[...x,JSON.stringify(await A.p.evaluate(snap))===JSON.stringify(S0)]),[10,true,true,remoteBefore,true]);

// ═════ 2) جوال جديد من نسخة بعد الإقفال، وفتح ملف الأرشيف ═════
const bk1=await A.p.evaluate(()=>__T.backupData());const arch=await A.p.evaluate(async()=>__T.archGet(__T.archList()[0].k));
chk('backup after closing carries the closing, not the archived transactions',JSON.parse(bk1).yr.h.to+' '+JSON.parse(bk1).tx.length,TO+' 10');
const C=await device('C');
await C.p.evaluate(s=>{window.__r=__T.restore(new File([s],'b.json',{type:'application/json'}))},bk1);await C.p.waitForSelector('#modals [data-ok]');
chk('new phone: confirmation mentions the closing taken from the backup',await C.p.evaluate(()=>document.querySelector('#modals .mback p').textContent.includes(`ويُؤخذ إقفال سنة ${new Date().getFullYear()-1}`)),true);
await C.p.click('#modals [data-ok]');await C.p.evaluate(()=>window.__r);
chk('new phone: same balances as the shop',JSON.stringify(await C.p.evaluate(snap))===JSON.stringify(S0),true);
chk('new phone: closing stored in its own slot',await head(C.p),{to:TO,pto:TO2,p:'yr/a',n:19,hist:2,prev:null});
await C.p.evaluate(()=>{__T.ui.view='settings';__T.render()});
await C.p.setInputFiles('#archfile',{name:'archive.txt',mimeType:'text/plain',buffer:Buffer.from(arch)});
await C.p.waitForFunction(()=>window.__T&&__T.S.mode==='view');
chk('archive file opened on another phone: read-only, whole book',await C.p.evaluate(()=>[__T.M.all.length,__T.archList().length,__T.archList()[0].file]),[26,1,1]);
await C.p.click('.viewbar [data-act=viewExit]');await C.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
chk('…exit keeps the restored data',JSON.stringify(await C.p.evaluate(snap))===JSON.stringify(S0),true);
chk('…and no undo from a received file',await C.p.evaluate(()=>{__T.ui.view='settings';__T.render();return document.querySelectorAll('#yr [data-act=yrUndo]').length}),0);
await C.ctx.close();

// ═════ 3) جوالان متزامنان: الإقفال يصل الآخر، المتأخرة تُحسب، والمعدّلة بعد الإقفال من جوال قديم لا تُحسب مرتين ═════
PG('truncate kahraba.shops cascade; truncate kahraba.hits;');
let offB=false;const P=await device('P',{sync:true}),Q=await device('Q',{sync:true,off:()=>offB});
await P.p.evaluate(seed,Y);await P.p.waitForTimeout(150);const SP=await P.p.evaluate(snap);
await P.p.evaluate(()=>__T.go('settings'));await P.p.waitForSelector('#sy:not([hidden]) [data-act=syStart]');
await P.p.click('[data-act=syStart]');await P.p.click('#modals [data-ok]');await P.p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0&&!__T.SY.out.length);
const secret=await P.p.evaluate(()=>__T.SY.secret);await closeModals(P.p);
const settle=async p=>{for(let k=0;k<2;k++)await p.evaluate(async()=>{const T=__T;for(let i=0;i<600&&(T.SY.busy||T.SY.out.length);i++)await new Promise(r=>setTimeout(r,25));await T.sySync();for(let i=0;i<600&&T.SY.busy;i++)await new Promise(r=>setTimeout(r,25))})};
await Q.p.goto(U+'#sync='+secret);await Q.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await Q.p.waitForSelector('#modals [data-j=join]');await Q.p.click('#modals [data-j=join]');
await Q.p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0);await settle(Q.p);
chk('sync: second phone has the same balances',JSON.stringify(await Q.p.evaluate(snap))===JSON.stringify(SP),true);
// Q بلا إنترنت: يسجّل بيعاً بتاريخ آخر يوم في السنة الماضية، ويعدّل فاتورة قديمة (ستُؤرشف)
offB=true;await Q.p.evaluate(TO=>{const t={id:'LATE2',k:'sale',no:90,d:TO+' 17:00',doc:TO,pid:'C2',jid:null,lv:'r',L:[{i:'C',n:'لمبة ليد 12 واط',u:'',q:2,p:3000,c:2000}],disc:0,tot:6000,paid:0,pm:'cash',note:'',void:false,at:Date.now()};
  __T.putOps([{path:'days/'+TO,f:'t',k:t.id,v:t}])},TO);
await Q.p.waitForTimeout(300);
// P يُقفل السنة (يزامن أولاً، فلا يصله بيع Q)
pushes.length=0;await confirm(P.p,'yrClose');await P.p.waitForFunction(()=>__T.M.yr&&__T.M.yr.to===__T.yrTarget());await closeModals(P.p);await settle(P.p);
chk('sync: closing pushed, no pending records',await P.p.evaluate(()=>[__T.SY.out.length,__T.SY.err]),[0,'']);
const pp=pushes.filter(x=>x[0]==='P').map(x=>x[1]);const hi=pp.findIndex(b=>b.some(o=>o.startsWith('meta/yr')));
chk('sync: closing header sent alone, after all its balances and before the deletions',[hi>0,hi>=0&&pp[hi].length,pp.slice(0,hi).flat().filter(o=>o.startsWith('days/')).length,pp.slice(hi+1).flat().filter(o=>o.startsWith('yr/')).length,pp.slice(hi+1).flat().filter(o=>o.startsWith('days/')).length],[true,1,0,0,19]);
// Q يعدّل فاتورة مؤرشفة بعد الإقفال وهو بلا إنترنت (تعديله أحدث من الحذف)
await Q.p.evaluate(()=>{const t=__T.M.tx.T8;__T.putOps([{path:'days/'+t.doc,f:'t',k:'T8',v:{...t,tot:16000,L:[{...t.L[0],q:5}],note:'تعديل من جوال قديم',ed:Date.now()}}])});
offB=false;await settle(Q.p);await settle(P.p);await settle(Q.p);
const SPa=await P.p.evaluate(snap),SQa=await Q.p.evaluate(snap);
chk('sync: both phones agree after the closing',JSON.stringify(SPa)===JSON.stringify(SQa),true);
chk('sync: second phone got the closing; old phone edit of an archived sale is ignored',[await head(Q.p),await Q.p.evaluate(()=>__T.M.all.some(t=>t.id==='T8'))],[{to:TO,pto:'',p:'yr/a',n:19,hist:1,prev:null},false]);
chk('sync: late sale (dated before the closing, never seen by the closing phone) counted on both',[SPa.bal.C2,SQa.bal.C2,SPa.stock.C,await P.p.evaluate(()=>__T.M.all.some(t=>t.id==='LATE2'))],[SP.bal.C2+6000,SP.bal.C2+6000,SP.stock.C-2,true]);
chk('sync: everything else as before the closing',JSON.stringify({...SPa,bal:{...SPa.bal,C2:SP.bal.C2},stock:{...SPa.stock,C:SP.stock.C},stmt:{...SPa.stmt,C2:SP.stmt.C2},late:SP.late,pd:SP.pd,max:SP.max})===JSON.stringify(SP),true);
chk('sync: second phone cleans deleted entries on next open',await Q.p.reload().then(()=>Q.p.waitForFunction(()=>window.__T&&__T.S.mode==='local'&&__T.M.yr)).then(()=>nulls(Q.p)),0);
chk('sync: …and keeps sync on with the same balances',await Q.p.evaluate(()=>__T.SY.on).then(async on=>[on,JSON.stringify(await Q.p.evaluate(snap))===JSON.stringify(SQa)]),[true,true]);
chk('server: archived sales stored as tiny deletions (bytes went down)',Number(PG("select count(*) from kahraba.recs where path like 'days/%' and length(v)<60")),18);
await P.ctx.close();await Q.ctx.close();

// ═════ 4) السرعة: سنة كاملة (15,000 حركة) على جوال متوسط (المعالج أبطأ 4 مرات) ═════
const F=await device('F');
await F.p.evaluate(Y=>{const now=Date.now(),ops=[],rnd=(()=>{let s=7;return n=>{s=(s*16807)%2147483647;return s%n}})(),pad=n=>String(n).padStart(2,'0');
  for(let i=0;i<3000;i++)ops.push(['cat','I'+i,{id:'I'+i,n:'مادة كهربائية رقم '+i,c:'قواطع',u:'قطعة',k:'',usd:false,cost:1000+i,pr:1500+i,pw:1300+i,pj:1400+i,q0:1000,min:0,del:false,at:now}]);
  for(let i=0;i<400;i++)ops.push(['ppl','P'+i,{id:'P'+i,n:'حساب '+i,ty:['c','w','s'][i%3],lv:'',ph:'',addr:'',note:'',b0:0,del:false,at:now}]);
  for(let i=0;i<150;i++)ops.push(['jobs','J'+i,{id:'J'+i,n:'مشروع '+i,pid:'P'+(1+3*(i%130)),kind:'بيت',own:'',ph:'',addr:'',note:'',st:'open',d:(Y-1)+'-01-01',del:false,at:now}]);
  for(let i=0;i<17000;i++){const yy=i<15000?Y-1:Y,d=new Date(yy,0,1+rnd(i<15000?365:330)),ds=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
    const k=['sale','sale','sale','sale','issue','issue','wret','buy','rcpt','exp'][i%10],L=[];const nl=1+rnd(6);
    for(let j=0;j<nl;j++){const it=rnd(3000);L.push({i:'I'+it,n:'مادة كهربائية رقم '+it,u:'قطعة',f:1,q:1+rnd(5),p:1500+it,c:1000+it})}
    const tot=L.reduce((s,l)=>s+l.q*l.p,0);const pid=k==='sale'?(i%3?null:'P'+(3*rnd(133))):k==='issue'||k==='wret'?'P1':k==='buy'?'P2':k==='rcpt'?'P'+(3*rnd(133)):null;
    ops.push(['days','T'+i,{id:'T'+i,k,no:i+1,d:ds+' 10:'+pad(rnd(60)),doc:ds,pid,jid:k==='issue'||k==='wret'?'J'+rnd(150):null,lv:'r',L:['rcpt','exp'].includes(k)?undefined:L,disc:0,tot,paid:k==='sale'&&i%2?tot:0,amt:['rcpt','exp'].includes(k)?5000:undefined,pm:'cash',ec:k==='exp'?'إيجار':null,note:'',void:false,at:now+i},ds])}
  __T.putMany(ops)},Y);
await F.p.waitForTimeout(800);
const quick=()=>{const T=__T,M=T.M,R2=x=>Math.round(x*100)/100;let s=0,b=0;for(const k in M.stock)s+=M.stock[k];for(const k in M.bal)b+=Math.abs(M.bal[k]);let j=0;for(const k in M.ja)j+=T.jobRem(k);
  return [Math.round(s*1000)/1000,R2(b),M.cash,R2(j),T.lateDebts().length,T.payDays().all,JSON.stringify(T.jobMat('J7').rows.map(r=>[r.i,Math.round(r.nq*1000)/1000,R2(r.nv)]).sort())]};
const Fb=await F.p.evaluate(quick);const sizeB=await F.p.evaluate(()=>JSON.stringify(__T.S.remote).length);
const cdp=await F.ctx.newCDPSession(F.p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const openB=await F.p.evaluate(()=>{const a=performance.now();__T.doRebuild();return performance.now()-a});
const ms=await F.p.evaluate(()=>{const a=performance.now();const r=__T.yrOps(__T.yrTarget());__T.putOps(r.ops);__T.yrCompact();return [performance.now()-a,r.n,r.ops.length]});
const openA=await F.p.evaluate(()=>{const a=performance.now();__T.doRebuild();return performance.now()-a});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
console.log(`year of data: closing ${Math.round(ms[0])} ms (${ms[1]} transactions, ${ms[2]} records), recalculation ${Math.round(openB)} → ${Math.round(openA)} ms, size ${Math.round(sizeB/1024)} → ${Math.round(await F.p.evaluate(()=>JSON.stringify(__T.S.remote).length)/1024)} KB`);
chk('big year: 15,000 archived, every total identical',[ms[1],JSON.stringify(await F.p.evaluate(quick))===JSON.stringify(Fb)],[15000,true]);
chk('big year: closing under 6 s on a mid phone, recalculation faster after',[ms[0]<6000,openA<openB],[true,true]);
await F.ctx.close();

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
