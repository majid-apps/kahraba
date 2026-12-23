// مفتاح Gemini يُدخل مرة فيصل إلى كل جوالات المحل عبر المزامنة المشفّرة (PostgREST المحلي على 3901؛ لا شيء يصل إلى السيرفر الحقيقي ولا إلى Google)
const {chromium}=require('playwright');const {harness}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();PG('truncate kahraba.shops cascade; truncate kahraba.hits;');
const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const KEY='test-key-not-real-0123456789',OLD='old-device-key-not-real-0123',OTHER='other-device-key-not-real-01';   // ليست مفاتيح حقيقية
const gemCalls=[];
async function gem(route){const r=route.request(),u=new URL(r.url()),cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
  if(r.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});gemCalls.push(u.pathname);
  const J=(s,o)=>route.fulfill({status:s,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify(o)});
  if(u.pathname.endsWith('/models'))return J(200,{models:[{name:'models/gemini-flash-latest',supportedGenerationMethods:['generateContent']}]});
  return J(200,{candidates:[{content:{role:'model',parts:[{text:'نعم'}]},finishReason:'STOP'}]})}
async function device(name,init,seed){const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,serviceWorkers:'block'});
  await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());await ctx.route('https://generativelanguage.googleapis.com/**',gem);
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});await r.fulfill({status:res.status(),body:await res.body(),headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(k=>{localStorage.setItem('kh:role','"shop"');if(k&&!sessionStorage.getItem('k')){sessionStorage.setItem('k','1');localStorage.setItem('kh:gk',JSON.stringify(k))}},init||'');
  await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');if(seed)await p.evaluate(seed);await p.waitForTimeout(150);return {ctx,p}}
const settle=async p=>{for(let k=0;k<2;k++)await p.evaluate(async()=>{const T=__T;const idle=()=>!T.SY.busy&&!T.SY.out.length;for(let i=0;i<400&&!idle();i++)await new Promise(r=>setTimeout(r,25));await T.sySync();for(let i=0;i<400&&T.SY.busy;i++)await new Promise(r=>setTimeout(r,25))})};
const key=p=>p.evaluate(()=>[__T.aiKey(),localStorage.getItem('kh:gk')]);
const view=async(p,v)=>{await p.evaluate(v=>{location.hash='#'+v},v);await p.waitForTimeout(400)};
async function start(p){await view(p,'settings');await p.waitForSelector('#sy:not([hidden]) [data-act=syStart]');await p.click('[data-act=syStart]');await p.click('#modals [data-ok]');
  await p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0&&!__T.SY.out.length);const s=await p.evaluate(()=>__T.SY.secret);
  await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));return s}
async function join(p,secret,how){await p.goto(U+'#sync='+secret);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p.waitForSelector('#modals [data-j='+how+']');
  if(how==='replace'){const dl=p.waitForEvent('download');await p.click('#modals [data-j=replace]');await dl}else await p.click('#modals [data-j='+how+']');
  await p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0);await settle(p)}

// 1) المحل: A يشغّل المزامنة، وB ينضم بلا بيانات
const A=await device('A',null,()=>__T.putMany([['cat','I1',{id:'I1',n:'قاطع 16 أمبير',c:'قواطع',u:'قطعة',k:'',usd:false,cost:1000,pr:1500,pw:1400,pj:1450,q0:5,min:0,del:false,at:1}],['meta','name','محل الاختبار']]));
const secret=await start(A.p);const B=await device('B');await join(B.p,secret,'join');
chk('B joined the shop',await B.p.evaluate(()=>__T.M.set.name),'محل الاختبار');
// 2) A يحفظ المفتاح مرة من الإعدادات
await view(A.p,'settings');
chk('A: note says the key reaches every shop phone',await A.p.$eval('#ai .ai-note',e=>/يصل وحده إلى كل جوال مربوط بالمحل/.test(e.textContent)),true);
await A.p.fill('#ai .ai-k',KEY);await A.p.click('#ai .ai-save');await A.p.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
chk('A: saved for all shop phones',[await key(A.p),/على كل جوالات المحل/.test(await A.p.$eval('#ai .ai-st',e=>e.textContent))],[[KEY,null],true]);
await settle(A.p);await settle(B.p);
// 3) B يستلمه وحده دون أي إدخال
chk('B: key arrived by sync',await key(B.p),[KEY,null]);
await view(B.p,'settings');chk('B: settings show it enabled for the shop',await B.p.$eval('#ai',e=>[/^✓/.test(e.querySelector('.ai-h').textContent),/مفعّلة على كل جوالات المحل/.test(e.querySelector('.ai-st').textContent)]),[true,true]);
// 4) السيرفر لا يرى المفتاح: سجل مشفّر فقط
chk('server: key record exists, encrypted only',[PG("select count(*) from kahraba.recs where path='meta/ai' and f='s' and k='gk'"),PG("select count(*) from kahraba.recs where v like '%"+KEY+"%' or v like '%"+Buffer.from(KEY).toString('base64').slice(0,20)+"%'")],['1','0']);
chk('key not in backups',[await A.p.evaluate(k=>__T.backupData().includes(k),KEY),await B.p.evaluate(k=>__T.backupData().includes(k),KEY)],[false,false]);
// 5) C عنده مفتاح قديم على الجهاز (قبل هذا الإصدار) وبيانات، وينضم بحذف بياناته: مفتاح المحل يغلب ولا يُستبدل
const C=await device('C',OLD,()=>__T.put('cat','IC',{id:'IC',n:'بريزة',c:'برايز',u:'قطعة',k:'',usd:false,cost:1,pr:2,pw:2,pj:2,q0:1,min:0,del:false,at:1}));
chk('C: old device key moved into its data',await key(C.p),[OLD,null]);
await join(C.p,secret,'replace');await settle(A.p);await settle(C.p);
chk('C: shop key wins over its old key',[await key(C.p),await key(A.p)],[[KEY,null],[KEY,null]]);
// 6) B يزيل المفتاح (بعد سؤال): يُزال من كل الجوالات
await B.p.click('#ai .ai-del');await B.p.waitForSelector('#modals [data-ok]');
chk('B: asks before removing from every phone',await B.p.$eval('#modals .modal',e=>/من كل جوالات المحل/.test(e.textContent)),true);
await B.p.click('#modals [data-ok]');await B.p.waitForFunction(()=>/أُزيل المفتاح من كل جوالات المحل/.test(document.querySelector('#ai .ai-st').textContent));
await settle(B.p);await settle(A.p);await settle(C.p);
chk('removed on all phones',[await key(A.p),await key(B.p),await key(C.p)],[['',null],['',null],['',null]]);
// 7) رابط المفتاح #ai=… على جوال واحد يكفي للمحل كله
await C.p.goto(U+'#ai='+encodeURIComponent(KEY));await C.p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await C.p.waitForSelector('#modals [data-ok]');
chk('C: key link asks to save it for every shop phone',await C.p.$eval('#modals .modal',e=>/لكل جوالات المحل/.test(e.textContent)),true);
await C.p.click('#modals [data-ok]');await C.p.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
await settle(C.p);await settle(A.p);await settle(B.p);
chk('key link on one phone: every phone has it',[await key(A.p),await key(B.p),await key(C.p)],[[KEY,null],[KEY,null],[KEY,null]]);
// 8) محل ثانٍ: E عنده مفتاح قديم على الجهاز ويشغّل المزامنة، وF ينضم فيستلمه
const E=await device('E',OTHER);chk('E: old device key moved into its data',await key(E.p),[OTHER,null]);
const s2=await start(E.p);const F=await device('F');await join(F.p,s2,'join');
chk('F: got the key of the second shop',await key(F.p),[OTHER,null]);
chk('first shop untouched',await key(A.p),[KEY,null]);
chk('Google calls only from saving (mocked)',gemCalls.every(x=>x.startsWith('/v1beta/models')),true);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close()})();
