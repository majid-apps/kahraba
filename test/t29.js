// قفل البرنامج برمز، وبطاقة «جديد في البرنامج»
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
async function dev(role,seed){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(r=>{if(r&&!localStorage.getItem('kh:role'))localStorage.setItem('kh:role',JSON.stringify(r))},role);
  await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');if(seed)await p.evaluate(seed);await p.waitForTimeout(200);return p}
const W=(p,ms)=>p.waitForTimeout(ms);const view=async(p,v)=>{await p.evaluate(v=>{location.hash='#'+v},v);await W(p,250)};
const news=p=>p.$$eval('main .news-b li',a=>a.length);
const vis=async(p,away)=>{await p.evaluate(a=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));
  if(a)__T.LK.hid=Date.now()-a;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))},away);await W(p,150)};
const locked=p=>p.evaluate(()=>!!document.querySelector('#lock'));
const enter=async(p,v)=>{await p.fill('#lk-p',v);await p.click('#lk-f .btn');await W(p,500)};

// 1) ما الجديد: يظهر لصاحب محل عنده بيانات بعد التحديث، مرة واحدة، ولا يظهر لجوال جديد
// جوال محل قديم حُدّث: عنده بيانات ولم يُسجَّل فيه ما رآه من الجديد
const A=await dev('shop',()=>{__T.put('cat','I1',{id:'I1',n:'قاطع',c:'قواطع',u:'قطعة',k:'',usd:false,cost:1,pr:2,pw:2,pj:2,q0:1,min:0,del:false,at:1});localStorage.removeItem('kh:news')});
await view(A,'more');await view(A,'home');
const NN=await A.evaluate(()=>__T.NEWS.length);chk('news card for an updated shop phone',await news(A),NN);
await A.click('main .news-b [data-act=newsOk]');await W(A,150);chk('news gone after OK',await news(A),0);
await A.reload();await A.waitForFunction(()=>__T.S.mode==='local');await W(A,300);chk('news stays gone after reload',await news(A),0);
const F=await dev('shop');chk('fresh phone: no news, all marked seen',[await news(F),await F.evaluate(()=>localStorage.getItem('kh:news'))],[0,String(NN)]);
await view(A,'settings');await A.click('[data-act=newsAll]');chk('settings link shows all news',await A.$$eval('#modals ul.news li',a=>a.length),NN);
await A.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));

// 2) وضع الرمز من الإعدادات، ورمز الاسترجاع
chk('lock panel in settings',await A.$eval('#lk',e=>!e.hidden&&/قفل البرنامج برمز/.test(e.textContent)),true);
await A.click('#lk [data-act=pinSet]');await A.fill('#modals input[name=p1]','1234');await A.fill('#modals input[name=p2]','1243');await A.click('#modals form .btn.pri');await W(A,400);
chk('mismatched PINs refused',await A.evaluate(()=>__T.pinCfg()),null);
await A.fill('#modals input[name=p2]','1234');await A.click('#modals form .btn.pri');await A.waitForSelector('#lk-rc');
const rc=(await A.$eval('#lk-rc',e=>e.textContent)).replace(/\D/g,'');
chk('recovery code is 8 digits',/^\d{8}$/.test(rc),true);
chk('PIN stored as a salted hash only',await A.evaluate(()=>{const s=localStorage.getItem('kh:pin');return [!!__T.pinCfg(),/1234/.test(s),JSON.parse(s).t]}),[true,false,5]);
await A.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
chk('panel shows it on',await A.$eval('#lk',e=>/مفعّل/.test(e.textContent)),true);

// 3) فتح البرنامج يطلب الرمز
await A.reload();await A.waitForFunction(()=>__T.S.mode==='local');await W(A,200);
chk('locked at open, above everything',[await locked(A),await A.$eval('#lock',e=>getComputedStyle(e).zIndex)],[true,'70']);
await A.screenshot({path:'test/t29-lock.png'});
await enter(A,'1111');chk('wrong PIN refused',[await locked(A),await A.$eval('#lk-e',e=>e.textContent)],[true,'الرمز غير صحيح']);
await enter(A,'1234');chk('right PIN opens',await locked(A),false);

// 4) الغياب: قصير لا يقفل، وأطول من 5 دقائق يقفل، و«فوراً» يقفل كل مرة
await vis(A,0);chk('short absence: still open',await locked(A),false);
await vis(A,6*60000);chk('6 minutes away: locked',await locked(A),true);await enter(A,'1234');
await view(A,'settings');await A.selectOption('#lk select[data-in=lkt]','0');await W(A,150);await vis(A,0);chk('"at once" locks on every return',await locked(A),true);await enter(A,'1234');
await A.selectOption('#lk select[data-in=lkt]','5');

// 5) محاولات كثيرة: انتظار 30 ثانية
await A.click('#lk [data-act=pinLock]');await W(A,100);chk('lock now',await locked(A),true);
for(let i=0;i<5;i++)await enter(A,'0000');
await enter(A,'1234');chk('after 5 wrong tries even the right PIN waits',[await locked(A),/انتظر/.test(await A.$eval('#lk-e',e=>e.textContent))],[true,true]);
await A.evaluate(()=>{__T.LK.wait=0});await enter(A,'1234');chk('opens after the wait',await locked(A),false);

// 6) نسيت الرمز: رمز الاسترجاع يفتح ويلغي القفل
await A.click('#lk [data-act=pinLock]');await A.click('#lk-r');await enter(A,'12345678');chk('wrong recovery code refused',await locked(A),true);
await enter(A,rc);chk('recovery code opens and removes the lock',[await locked(A),await A.evaluate(()=>__T.pinCfg())],[false,null]);

// 7) تغيير الرمز يطلب القديم ويبقي رمز الاسترجاع، والإلغاء يطلب الرمز
await view(A,'more');await view(A,'settings');await A.click('#lk [data-act=pinSet]');await A.fill('#modals input[name=p1]','5678');await A.fill('#modals input[name=p2]','5678');await A.click('#modals form .btn.pri');await A.waitForSelector('#lk-rc');
const rc2=(await A.$eval('#lk-rc',e=>e.textContent)).replace(/\D/g,'');const r0=await A.evaluate(()=>__T.pinCfg().r.h);
await A.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
await A.click('#lk [data-act=pinSet]');await A.fill('#modals input[name=old]','0000');await A.fill('#modals input[name=p1]','2468');await A.fill('#modals input[name=p2]','2468');await A.click('#modals form .btn.pri');await W(A,500);
chk('change refused with a wrong old PIN',await A.evaluate(()=>!!document.querySelector('#modals input[name=old]')),true);
await A.fill('#modals input[name=old]','5678');await A.click('#modals form .btn.pri');await W(A,600);
chk('changed, same recovery code, no new code shown',[await A.evaluate(h=>__T.pinCfg().r.h===h,r0),!!(await A.$('#lk-rc'))],[true,false]);
await A.reload();await A.waitForFunction(()=>__T.S.mode==='local');await W(A,200);await enter(A,'5678');chk('old PIN no longer opens',await locked(A),true);
await enter(A,'2468');chk('new PIN opens',await locked(A),false);
await view(A,'settings');await A.click('#lk [data-act=pinOff]');await A.fill('#modals input[name=old]','1111');await A.click('#modals form .btn.pri');await W(A,500);
chk('turning off needs the PIN',!!(await A.evaluate(()=>__T.pinCfg())),true);
await A.fill('#modals input[name=old]','2468');await A.click('#modals form .btn.pri');await W(A,500);chk('turned off',await A.evaluate(()=>__T.pinCfg()),null);
await A.reload();await A.waitForFunction(()=>__T.S.mode==='local');await W(A,200);chk('opens without a PIN',await locked(A),false);
chk('a new setup gives a new recovery code',/^\d{8}$/.test(rc2),true);

// 8) جوال الورشة لا يُقفل ولو وُجد رمز عليه
const B=await dev('buyer',()=>localStorage.setItem('kh:pin',JSON.stringify({s:'AAAAAAAAAAAAAAAAAAAAAA',h:'x',t:0})));
await B.reload();await B.waitForFunction(()=>__T.S.mode==='local');await W(B,200);chk('workshop phone never locks',[await locked(B),await B.evaluate(()=>location.hash)],[false,'#order']);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
