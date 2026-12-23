// المزامنة بين جوالين عبر PostgREST حقيقي على قاعدة اختبار محلية (dh_test بكل الهجرات، والسيرفر على 127.0.0.1:3901)
// طلبات https://dalil-hama.majid.cfd/rest/v1/rpc/* تُحوَّل إلى PostgREST المحلي؛ لا شيء يصل إلى السيرفر الحقيقي.
const {chromium}=require('playwright');const {harness,D}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();PG('truncate kahraba.shops cascade; truncate kahraba.hits;');
const b=await chromium.launch();const R=[];const errs=[];let down=false;const calls=[];const lastPush={};
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
async function device(name,seed){const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,serviceWorkers:'block'});
  await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();calls.push(name+':'+fn);
    if(down)return r.abort('internetdisconnected');
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});const body=await res.body();if(fn==='kh_push')try{lastPush[name]=JSON.parse(body)}catch(e){}
    await r.fulfill({status:res.status(),body,headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});
  await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
  if(seed)await p.evaluate(seed);await p.waitForTimeout(150);return {ctx,p}}
const W=(p,ms)=>p.waitForTimeout(ms);
// انتظار انتهاء المزامنة ثم مزامنة أخرى للتأكد
const settle=async p=>{for(let k=0;k<2;k++){await p.evaluate(async()=>{const T=__T;const idle=()=>!T.SY.busy&&!T.SY.out.length;for(let i=0;i<400&&!idle();i++)await new Promise(r=>setTimeout(r,25));await T.sySync();for(let i=0;i<400&&T.SY.busy;i++)await new Promise(r=>setTimeout(r,25))})}};
const it=(id,n,pr)=>['cat',id,{id,n,c:'قواطع',u:'قطعة',k:'',usd:false,cost:pr-500,pr,pw:pr,pj:pr,q0:10,min:0,del:false,at:1}];
const names=p=>p.evaluate(()=>Object.values(__T.M.items).filter(x=>!x.del).map(x=>x.n).sort());

// ───── الجهاز A: بيانات المحل ثم تشغيل المزامنة من الإعدادات ─────
const A=await device('A',()=>{const d=__T.dstr();__T.putMany([['cat','I1',{id:'I1',n:'قاطع 16 أمبير',c:'قواطع',u:'قطعة',k:'',usd:false,cost:1000,pr:1500,pw:1400,pj:1450,q0:50,min:0,del:false,at:1}],
  ['cat','I2',{id:'I2',n:'لمبة ليد 12 واط',c:'إنارة',u:'قطعة',k:'',usd:false,cost:2000,pr:3000,pw:2800,pj:2900,q0:20,min:0,del:false,at:1}],
  ['ppl','C1',{id:'C1',n:'أبو أحمد الحلبي',ty:'c',lv:'',ph:'0933000001',addr:'',note:'',b0:0,del:false,at:1}],
  ['days','T1',{id:'T1',k:'sale',no:1,pid:'C1',d:d+' 10:00',doc:d,lv:'r',L:[{i:'I1',n:'قاطع 16 أمبير',u:'قطعة',f:1,q:2,p:1500,c:1000}],disc:0,tot:3000,paid:1000,pm:'cash',note:'',void:false,at:1},d],
  ['meta','name','محل الاختبار']])});
await A.p.evaluate(()=>__T.go('settings'));
await A.p.waitForSelector('#sy:not([hidden]) [data-act=syStart]');
chk('A: sync section appears when server answers',await A.p.evaluate(()=>__T.SY.ok),true);
await A.p.click('[data-act=syStart]');await A.p.click('#modals [data-ok]');
await A.p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0&&!__T.SY.out.length);
const link=await A.p.evaluate(()=>{const e=[...document.querySelectorAll('#modals p')].find(p=>p.textContent.includes('#sync='));return e?e.textContent.trim():''});
chk('A: link modal shows the link',/#sync=[A-Za-z0-9_-]{43}$/.test(link),true);
const secret=link.split('#sync=')[1];
const nA=await A.p.evaluate(()=>__T.syRecs());
chk('server: one shop, all records uploaded',[PG('select count(*) from kahraba.shops'),PG('select count(*) from kahraba.recs')],['1',String(nA)]);
const allV=PG('select string_agg(v, \'|\') from kahraba.recs');
chk('server: values are ciphertext only (no names, no numbers)',[/^[A-Za-z0-9_|-]+$/.test(allV),allV.includes('0933000001'),/[؀-ۿ]/.test(PG('select string_agg(path||f||k||v, \'\') from kahraba.recs'))],[true,false,false]);
chk('server: shop id is not the secret',PG('select count(*) from kahraba.shops where id like \'%'+secret.slice(0,10)+'%\''),'0');
chk('A: badge says synced',await A.p.evaluate(()=>document.querySelector('#sync').textContent.trim()),'متزامن');
await A.p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
await A.p.waitForTimeout(100);
chk('A: settings shows status',await A.p.evaluate(()=>{const t=document.querySelector('#sy').textContent;return t.includes('تعمل')&&t.includes('متزامن')}),true);

// ───── الجهاز B: عنده بيانات خاصة به، يفتح الرابط ويدمج ─────
const B=await device('B',()=>{__T.putMany([['cat','IB',{id:'IB',n:'بريزة أرضي',c:'برايز',u:'قطعة',k:'',usd:false,cost:3500,pr:5000,pw:4800,pj:4900,q0:5,min:0,del:false,at:1}],['meta','name','اسم على الجوال الثاني'],['meta','foot','عبارة من الجوال الثاني']])});
await B.p.goto(U+'#sync='+secret);await B.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
await B.p.waitForSelector('#modals [data-j=merge]');
chk('B: join modal offers merge/replace with counts',await B.p.evaluate(()=>document.querySelector('#modals .mbody').textContent.includes('1 مادة')),true);
chk('B: hash cleaned (secret not left in address bar)',await B.p.evaluate(()=>location.hash),'#home');
await B.p.click('#modals [data-j=merge]');
await B.p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0);await settle(B.p);await settle(A.p);
chk('B: has shop data + its own',await names(B.p),['بريزة أرضي','قاطع 16 أمبير','لمبة ليد 12 واط']);
chk('A: received B item',await names(A.p),['بريزة أرضي','قاطع 16 أمبير','لمبة ليد 12 واط']);
chk('B: name, balance and sale arrived (shop settings win on merge)',await B.p.evaluate(()=>[__T.M.set.name,__T.M.bal.C1,__T.M.list.length]),['محل الاختبار',2000,1]);
chk('merge: B-only setting uploaded, shop name kept on A',await A.p.evaluate(()=>[__T.M.set.name,__T.M.set.foot]),['محل الاختبار','عبارة من الجوال الثاني']);

// ───── تعديلات من الجهازين ─────
await A.p.evaluate(()=>{const d=__T.dstr();__T.put('days','T2',{id:'T2',k:'rcpt',no:1,pid:'C1',amt:500,d:d+' 11:00',doc:d,lv:'r',pm:'cash',note:'',void:false,at:2},d)});
await B.p.evaluate(()=>{__T.put('ppl','C2',{id:'C2',n:'ورشة سامر',ty:'w',lv:'',ph:'0933000002',addr:'',note:'',b0:7000,del:false,at:2})});
await settle(A.p);await settle(B.p);await settle(A.p);
chk('both: receipt from A and account from B',[await A.p.evaluate(()=>[__T.M.bal.C1,!!__T.M.parties.C2]),await B.p.evaluate(()=>[__T.M.bal.C1,!!__T.M.parties.C2])],[[1500,true],[1500,true]]);
// تعارض: آخر تعديل يفوز على الجهازين
await A.p.evaluate(()=>__T.put('cat','I1',{...__T.M.items.I1,n:'قاطع A'}));await W(A.p,20);
await B.p.evaluate(()=>__T.put('cat','I1',{...__T.M.items.I1,n:'قاطع B'}));
await settle(A.p);await settle(B.p);await settle(A.p);
chk('conflict: latest edit wins everywhere',[await A.p.evaluate(()=>__T.M.items.I1.n),await B.p.evaluate(()=>__T.M.items.I1.n)],['قاطع B','قاطع B']);
// تعديل أقدم يصل متأخراً (جهاز كان بلا إنترنت): لا يغلب الأحدث، ويأخذ الجهاز النسخة الأحدث
await B.p.evaluate(()=>__T.put('cat','I2',{...__T.M.items.I2,pr:3200}));await settle(B.p);
const pathI2=await A.p.evaluate(()=>Object.keys(__T.S.remote).find(p=>__T.S.remote[p].i&&__T.S.remote[p].i.I2));
await A.p.evaluate(p=>{const old={...__T.M.items.I2,n:'لمبة قديمة'};__T.SY.out=[[p,'i','I2',old,1]];__T.S.remote[p].i.I2=old;__T.doRebuild()},pathI2);
await settle(A.p);
chk('stale edit: server answers lost',[lastPush.A&&lastPush.A.n,lastPush.A&&lastPush.A.lost.length],[0,1]);
chk('stale edit loses and device takes newer version',await A.p.evaluate(()=>[__T.M.items.I2.n,__T.M.items.I2.pr]),['لمبة ليد 12 واط',3200]);

// ───── انقطاع الإنترنت ─────
down=true;
await B.p.evaluate(()=>{const d=__T.dstr();__T.put('days','T3',{id:'T3',k:'sale',no:2,pid:'C2',d:d+' 12:00',doc:d,lv:'j',L:[{i:'IB',n:'بريزة أرضي',u:'قطعة',f:1,q:3,p:4900,c:3500}],disc:0,tot:14700,paid:0,pm:'cash',note:'',void:false,at:3},d)});
await B.p.evaluate(()=>__T.sySync());await W(B.p,300);
chk('offline: badge shows pending',await B.p.evaluate(()=>document.querySelector('#sync').textContent.trim()),'غير متصل · 1 بانتظار الإرسال');
chk('offline: sale saved locally',await B.p.evaluate(()=>__T.M.bal.C2),21700);
await B.p.reload();await B.p.waitForFunction(()=>window.__T&&__T.S.mode==='local'&&__T.SY.on);
chk('offline + reload: pending edit kept',await B.p.evaluate(()=>__T.SY.out.length),1);
// بعد فشل ثم نجاح لا يبقى مؤقت إعادة المحاولة: كان بقاؤه يوقف المزامنة الدورية حتى يُعاد فتح البرنامج
await B.p.evaluate(()=>__T.sySync());await W(B.p,300);chk('offline: a retry is scheduled',await B.p.evaluate(()=>__T.SY.tm!==0),true);
down=false;await settle(B.p);await settle(A.p);chk('back online: no retry timer left, so the periodic sync runs again',await B.p.evaluate(()=>[__T.SY.tm,__T.SY.retry,__T.SY.err]),[0,0,'']);
chk('back online: A gets the sale',await A.p.evaluate(()=>__T.M.bal.C2),21700);
chk('B badge synced again',await B.p.evaluate(()=>document.querySelector('#sync').textContent.trim()),'متزامن');
// بعد إعادة الفتح لا يُنزَّل كل شيء من جديد
calls.length=0;const before=await B.p.evaluate(()=>__T.SY.since);
await B.p.reload();await B.p.waitForFunction(()=>window.__T&&__T.SY.on&&__T.SY.last>0&&!__T.SY.busy);
chk('reload: resumes from last rev (no full download)',[await B.p.evaluate(()=>__T.SY.since)>=before,calls.filter(c=>c==='B:kh_pull').length],[true,1]);
chk('reload: data intact',await names(B.p),['بريزة أرضي','قاطع B','لمبة ليد 12 واط']);

// ───── جهاز ثالث يستبدل بياناته ─────
const C=await device('C',()=>{__T.putMany([['cat','IC',{id:'IC',n:'مادة تجريبية',c:'قواطع',u:'قطعة',k:'',usd:false,cost:1,pr:2,pw:2,pj:2,q0:1,min:0,del:false,at:1}]])});
await C.p.goto(U+'#sync='+secret);await C.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
await C.p.waitForSelector('#modals [data-j=replace]');
{const [dl]=await Promise.all([C.p.waitForEvent('download'),C.p.click('#modals [data-j=replace]')]);chk('replace: local backup downloaded first',/\.json$/.test(dl.suggestedFilename()),true)}
await C.p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0);await settle(C.p);
chk('replace: only shop data on C',await names(C.p),['بريزة أرضي','قاطع B','لمبة ليد 12 واط']);
await settle(A.p);chk('replace: C test item did not reach A',await names(A.p),['بريزة أرضي','قاطع B','لمبة ليد 12 واط']);

// ───── رابط خاطئ ─────
const Z=await device('Z');await Z.p.goto(U+'#sync='+'x'.repeat(43));await Z.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
await Z.p.waitForSelector('#modals [data-j=join]');await Z.p.click('#modals [data-j=join]');await W(Z.p,400);
chk('wrong link: not linked, clear message',[await Z.p.evaluate(()=>__T.SY.on),await Z.p.evaluate(()=>document.querySelector('#toast').textContent)],[false,'الرابط غير صحيح أو أُوقفت مزامنة هذا المحل']);
chk('wrong link: no shop created on server',PG('select count(*) from kahraba.shops'),'1');
await Z.p.goto(U+'#sync=abc');await Z.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await W(Z.p,200);
chk('truncated link: message',await Z.p.evaluate(()=>document.querySelector('#toast').textContent),'رابط الربط غير مكتمل؛ انسخه كاملاً');

// ───── إيقاف على جوال، ثم حذف من السيرفر ─────
await C.p.evaluate(()=>__T.go('settings'));await C.p.waitForSelector('#sy [data-act=syStop]',{state:'attached'});
await C.p.evaluate(()=>{document.querySelector('#sy details').open=true});await C.p.click('#sy [data-act=syStop]');await C.p.click('#modals [data-ok]');await W(C.p,150);
chk('stop on C: off, data kept',[await C.p.evaluate(()=>__T.SY.on),(await names(C.p)).length],[false,3]);
chk('stop on C: stored state cleared',await C.p.evaluate(async()=>(await __T.IDB.get('sync'))===null),true);
await A.p.evaluate(()=>__T.go('settings'));await A.p.waitForSelector('#sy [data-act=syDrop]',{state:'attached'});
await A.p.evaluate(()=>{document.querySelector('#sy details').open=true});await A.p.click('#sy [data-act=syDrop]');await A.p.click('#modals [data-ok]');await W(A.p,400);
chk('drop: server empty, A off',[PG('select count(*) from kahraba.shops')+'/'+PG('select count(*) from kahraba.recs'),await A.p.evaluate(()=>__T.SY.on)],['0/0',false]);
await B.p.evaluate(()=>__T.sySync());await W(B.p,500);
chk('drop: other device stops with a message, keeps data',[await B.p.evaluate(()=>__T.SY.on),await B.p.evaluate(()=>document.querySelector('#toast').textContent),(await names(B.p)).length],[false,'أُوقفت المزامنة من جهاز آخر؛ البيانات باقية على هذا الجهاز',3]);

for(const r of R)console.log(r.join(' | '));
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL','errors',JSON.stringify(errs));
await A.p.screenshot({path:D+'test/t16-A.png'});await b.close()})();
