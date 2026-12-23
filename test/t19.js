// قسم المزامنة يظهر فور تفعيل السيرفر: فتح الإعدادات يسأل السيرفر من جديد ولو حُفظ «لا» قبل التفعيل
// (PostgREST المحلي على 3901؛ لا شيء يصل إلى السيرفر الحقيقي)
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
// mode: 'ok' السيرفر مفعّل، 'missing' قبل التفعيل (404)، 'down' لا شبكة
async function device(name,state,cacheNo){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());const calls=[];
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();calls.push(fn+':'+state.mode);
    if(state.mode==='down')return r.abort('internetdisconnected');
    if(state.mode==='missing')return r.fulfill({status:404,body:'{"code":"PGRST202","message":"Could not find the function"}',headers:{'content-type':'application/json','access-control-allow-origin':'*'}});
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});await r.fulfill({status:res.status(),body:await res.body(),headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(no=>{localStorage.setItem('kh:role','"shop"');if(no)localStorage.setItem('kh:syok',JSON.stringify({ok:false,at:Date.now()}))},!!cacheNo);
  await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p.waitForTimeout(300);return {p,calls}}
const view=async(p,v)=>{await p.evaluate(v=>{location.hash='#'+v},v);await p.waitForTimeout(500)};
const panel=p=>p.evaluate(()=>{const e=document.querySelector('#sy');return e?(e.hidden?'hidden':(e.querySelector('[data-act=syStart]')?'start':'other')):'none'});

// 1) «لا» محفوظ من قبل التفعيل، والسيرفر الآن مفعّل: فتح الإعدادات يُظهر القسم
{const st={mode:'ok'};const {p,calls}=await device('1',st,true);
 chk('1 init uses the cached no (no request)',calls.length,0);
 await view(p,'settings');chk('1 settings shows the sync section',await panel(p),'start');
 chk('1 one fresh probe',calls,['kh_hello:ok']);
 chk('1 cache now says yes',await p.evaluate(()=>JSON.parse(localStorage.getItem('kh:syok')).ok),true);
 await view(p,'home');await view(p,'settings');chk('1 no more probes once yes',calls.length,1);await p.context().close()}

// 2) قبل التفعيل (404): القسم مخفي، وسؤال واحد إضافي فقط في الجلسة
{const st={mode:'missing'};const {p,calls}=await device('2',st,false);
 chk('2 init probe once',calls,['kh_hello:missing']);
 await view(p,'settings');chk('2 settings hidden before activation',await panel(p),'hidden');
 chk('2 settings asked again once',calls.length,2);
 await view(p,'home');await view(p,'settings');await view(p,'home');await view(p,'settings');
 chk('2 no repeated probes in the same session',calls.length,2);
 // التفعيل الآن: إعادة فتح البرنامج تقرأ «لا» المحفوظ، ثم الإعدادات تسأل وتُظهر القسم
 st.mode='ok';await view(p,'home');await p.reload();await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p.waitForTimeout(300);
 chk('2 reopen uses cached no',calls.length,2);
 await view(p,'settings');chk('2 after activation the section appears',await panel(p),'start');
 chk('2 calls',calls.slice(2),['kh_hello:ok']);await p.context().close()}

// 3) بلا شبكة: لا يُحفظ شيء، ويُسأل عند فتح الإعدادات حين تعود الشبكة
{const st={mode:'down'};const {p,calls}=await device('3',st,false);
 await view(p,'settings');chk('3 offline hidden',await panel(p),'hidden');
 chk('3 nothing cached offline',await p.evaluate(()=>localStorage.getItem('kh:syok')),null);
 st.mode='ok';await view(p,'home');await view(p,'settings');chk('3 back online shows the section',await panel(p),'start');
 chk('3 last call ok',calls[calls.length-1],'kh_hello:ok');await p.context().close()}

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'got '+r[2]+' want '+r[3]:'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close()})();
