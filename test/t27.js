// رابط الطلب: رقم المحل وقائمة مواده (مشفّرة وموقّعة) عند الورشة، بأسعارها ومجموعها (PostgREST المحلي على 3901؛ لا شيء يصل إلى السيرفر الحقيقي)
const {chromium}=require('playwright');const {harness}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();PG('truncate kahraba.shops cascade; truncate kahraba.hits;');
const b=await chromium.launch();const R=[];const errs=[];const calls=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const APP='https://majid-apps.github.io/kahraba/';
async function device(name,role,ops,url){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();calls.push(name+':'+fn);
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});await r.fulfill({status:res.status(),body:await res.body(),headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(r=>{window.__opened=[];window.open=u=>{window.__opened.push(u);return null};if(r&&!localStorage.getItem('kh:role'))localStorage.setItem('kh:role',JSON.stringify(r))},role||'');
  await p.goto(url||U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');if(ops)await p.evaluate(o=>__T.putMany(o),ops);await p.waitForTimeout(200);return {ctx,p}}
const IT=(id,n,c,u,pr,pw,pj,x)=>['cat',id,{id,n,c,u,k:'',usd:false,cost:Math.round(pr*0.7),pr,pw,pj,q0:10,min:0,del:false,at:1,...x}];
const SHOP=[IT('I1','قاطع 1 فاز 16 أمبير','قواطع','قطعة',1500,1400,1450),IT('I2','قاطع 1 فاز 32 أمبير','قواطع','قطعة',2500,2300,2400),
  IT('I3','شريط 2.5 مم','أسلاك وكابلات (شريط)','متر',600,550,580,{u2:'لفة',f2:100,pr2:55000,pw2:0,pj2:52000}),IT('I4','بريزة أرضي (شوكو)','برايز ومفاتيح','قطعة',900,850,870),
  IT('I5','لمبة ليد 12 واط','إنارة وليدات','قطعة',0,0,0),IT('I6','مادة محذوفة','قواطع','قطعة',100,100,100,{del:true}),['meta','name','محل الاختبار'],['meta','phone','0933000111']];
const view=async(p,v)=>{await p.evaluate(v=>{location.hash='#'+v},v);await p.waitForTimeout(300)};
const lastWa=async p=>decodeURIComponent((await p.evaluate(()=>window.__opened)).slice(-1)[0]||'');
const box=p=>p.$eval('#ol-box',e=>e.textContent.replace(/\s+/g,' ').trim());
const tot=p=>p.$eval('#rq-tot .ol-tot b',e=>e.textContent.trim());
async function share(p,lv){if(!(await p.$('#ol-lv'))){await view(p,'more');await p.click('[data-act=shareOrderLink]')}
  await p.selectOption('#ol-lv',lv);
  if(lv)await p.waitForFunction(()=>/✓|تعذّر/.test(document.querySelector('#ol-st').textContent));
  await p.waitForFunction(()=>/order=/.test(decodeURIComponent(document.querySelector('#ol-wa').getAttribute('href')||'')));
  const msg=decodeURIComponent((await p.getAttribute('#ol-wa','href')).split('text=')[1]);
  return {msg,st:await p.$eval('#ol-st',e=>e.textContent),link:msg.match(/https:\S+#order=\S+/)[0].replace(APP,U)}}
const closeAll=p=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
const addRes=async(p,q,sel)=>{await p.fill('#rq-n',q);await p.waitForTimeout(80);await p.click(sel||'#ol-box .ol-res .li:first-child .btn.pri');await p.waitForTimeout(80)};

// 1) المحل يرسل رابط الطلب بأسعار الورشات: الرابط جاهز وقائمة المواد تُرفع مشفّرة
const A=await device('A','shop',SHOP);
const s1=await share(A.p,'j');
chk('A: list uploaded (5 items, deleted one left out)',/✓ رُفعت القائمة \(5 مادة\)/.test(s1.st),true);
chk('A: message names the shop and asks to pick from the list',[/لطلب المواد من \*محل الاختبار\*/.test(s1.msg),/اختر ما تحتاجه من قائمة المواد/.test(s1.msg)],[true,true]);
chk('link stays short',s1.link.length-U.length<400,true);
chk('server: one list room, one record',[PG('select count(*) from kahraba.shops'),PG("select count(*) from kahraba.recs where path='list/v1' and f='l' and k='v'")],['1','1']);
// مشفّر = base64url لا غير، وطوله 39 على الأقل (12 بايت IV و16 بايت وسم وبايت محتوى): النص والمعرّف الخام لا يمران. (كان يفحص «I1» فيفشل أحياناً حين يقع في النص المشفّر صدفةً)
chk('server holds only encrypted text',PG("select count(*) from kahraba.recs where v !~ '^[A-Za-z0-9_-]{39,}$'"),'0');
await closeAll(A.p);

// 2) الورشة تفتح الرابط على جوال جديد: تنزل القائمة وتعمل باسم المحل ورقمه
const W=await device('W','',null,s1.link);
await W.p.waitForFunction(()=>/في قائمة المحل 5 مادة/.test((document.querySelector('#ol-box')||{}).textContent||''));
chk('W: buyer phone on the order page',[await W.p.evaluate(()=>localStorage.getItem('kh:role')),await W.p.evaluate(()=>location.hash)],['"buyer"','#order']);
chk('W: banner names the shop',/اختر المواد من قائمة محل الاختبار/.test(await W.p.$eval('.banner',e=>e.textContent)),true);
chk('W: category chips from the list',await W.p.$$eval('#ol-box .chip',a=>a.map(e=>e.textContent)),['قواطع','برايز ومفاتيح','أسلاك وكابلات (شريط)','إنارة وليدات']);
await W.p.fill('#rq-n','قاطع');await W.p.waitForTimeout(80);
chk('W: search shows the two breakers with workshop prices',await W.p.$$eval('#ol-box .ol-res .lirow small',a=>a.map(e=>e.textContent)),['1,450 / قطعة','2,400 / قطعة']);
await W.p.click('#ol-box .ol-res .li:nth-child(1) .btn.pri');await W.p.fill('#rq-q','3');await W.p.click('#ol-box .ol-res .li:nth-child(2) .lirow');
chk('W: two lines with line totals',await W.p.$$eval('#rq-lines [data-lt]',a=>a.map(e=>e.textContent)),['1,450 × 1 = 1,450','2,400 × 3 = 7,200']);
chk('W: total',await tot(W.p),'8,650 ل.س');
await W.p.fill('#rq-n','');await W.p.click('#ol-box .chip:nth-child(3)');await W.p.waitForTimeout(80);
chk('W: chip shows the category, with the big unit',[await W.p.$$eval('#ol-box .ol-res .lirow b',a=>a.map(e=>e.textContent)),await W.p.$$eval('#ol-box .ol-res .lirow small',a=>a.map(e=>e.textContent)),await W.p.$$eval('#ol-box .ol-res .btn',a=>a.map(e=>e.textContent))],[['شريط 2.5 مم'],['580 / متر · 52,000 / لفة'],['+ لفة','+ متر']]);
await W.p.click('#ol-box .ol-res [data-u="2"]');await W.p.click('#ol-box .chip:nth-child(3)');
await addRes(W.p,'ليد');
await W.p.fill('#rq-n','مادة غريبة');await W.p.click('[data-act=rqAdd]');
await W.p.fill('#rq-n','بريزة ارضي (شوكو)');await W.p.selectOption('#rq-u','متر');await W.p.click('[data-act=rqAdd]');
const lines=await W.p.evaluate(()=>__T.reqDraft().L);
chk('W: draft lines (big unit, typed name matched to the list name and unit)',lines,[['قاطع 1 فاز 16 أمبير',1,'قطعة'],['قاطع 1 فاز 32 أمبير',3,'قطعة'],['شريط 2.5 مم',1,'لفة'],['لمبة ليد 12 واط',1,'قطعة'],['مادة غريبة',1,'قطعة'],['بريزة أرضي (شوكو)',1,'قطعة']]);
chk('W: total and the note on lines without price',[await tot(W.p),await W.p.$eval('#rq-tot p',e=>e.textContent)],['61,520 ل.س','مادتان بلا سعر في القائمة · السعر النهائي في تسعير المحل']);
await W.p.fill('#rq-lines input[data-i="0"]','2');await W.p.waitForTimeout(80);
chk('W: changing a quantity updates its line and the total',[await W.p.$eval('[data-lt="0"]',e=>e.textContent),await tot(W.p)],['1,450 × 2 = 2,900','62,970 ل.س']);
await W.p.fill('[data-f=w]','ورشة مجيد');await W.p.fill('[data-f=ph]','0944555666');await W.p.click('[data-act=rqSend]');await W.p.waitForTimeout(300);
const req=await lastWa(W.p);
chk('W: request goes to the shop number from the link',req.startsWith('https://wa.me/963933000111?text='),true);
chk('W: request names the shop and shows the list total',[/\*طلب مواد\* — محل الاختبار/.test(req),/المجموع حسب قائمة الأسعار: 62,970 ل.س/.test(req)],[true,true]);
chk('W: never writes to the server',[calls.includes('W:kh_pull'),calls.some(c=>/^W:kh_(push|open|drop)/.test(c))],[true,false]);

// 3) المحل يفتح الطلب: الأسماء تطابق مواده فيُسعَّر وحده بأسعار الورشات
await A.p.goto(req.match(/https:\S+#in=\S+/)[0].replace(APP,U));await A.p.waitForSelector('#rq-price');
chk('A: only the unknown item is missing from the materials',await A.p.$$eval('#modals .owe',a=>a.length),1);
await A.p.click('#rq-price');await A.p.waitForTimeout(400);
chk('A: quote priced at workshop prices',await A.p.evaluate(()=>[__T.ui.ed.lv,__T.ui.ed.L.map(l=>[l.n,l.q,l.u,l.p])]),['j',[['قاطع 1 فاز 16 أمبير',2,'قطعة',1450],['قاطع 1 فاز 32 أمبير',3,'قطعة',2400],['شريط 2.5 مم',1,'لفة',52000],['لمبة ليد 12 واط',1,'قطعة',0],['مادة غريبة',1,'قطعة',0],['بريزة أرضي (شوكو)',1,'قطعة',870]]]);
await A.p.evaluate(()=>{__T.ui.ed=null;localStorage.removeItem('kh:draft')});await view(A.p,'home');

// 4) المحل يغيّر سعراً: تُرفع القائمة وحدها وتصل الورشة؛ ولا رفع إن لم يتغير شيء
await A.p.evaluate(()=>__T.put('cat','I1',{...__T.M.items.I1,pj:1600,at:2}));
chk('A: auto upload after a price change',await A.p.evaluate(()=>__T.olAuto()),true);
await A.p.evaluate(()=>__T.olKick(1e9));let n0=calls.filter(c=>c==='A:kh_push').length;await A.p.evaluate(()=>__T.olAuto());
chk('A: nothing re-uploaded when unchanged',calls.filter(c=>c==='A:kh_push').length,n0);
await W.p.evaluate(()=>__T.olFetch(true));await W.p.waitForTimeout(150);
chk('W: new price reached the workshop',[await W.p.$eval('[data-lt="0"]',e=>e.textContent),await tot(W.p)],['1,600 × 2 = 3,200','63,270 ل.س']);

// 5) تزوير: من عنده الرابط يرفع قائمة بمفتاح آخر (وبوقت مستقبلي) فيرفضها جوال الورشة، وجوال المحل يكشفها ويعيد قائمته
const forge=(samePub)=>W.p.evaluate(async same=>{const sh=__T.ordShop(),d=await __T.syDerive(sh.k);
  const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);let pub=new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey));
  if(same){const r=await __T.syCall('kh_pull',{p_key:d.auth,p_since:0});const a=Uint8Array.from(atob(r.r[0][3].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12),additionalData:new TextEncoder().encode('list/v1\nl\nv')},d.key,a.slice(12)));pub=pt.slice(0,65)}
  const fake={v:1,t:'l',s:'محل مزوّر',sp:'0999999999',cur:'ل.س',lv:'j',d:Date.now(),C:[],I:[['قاطع 1 فاز 16 أمبير','قطعة',1,-1]]};
  const v=await __T.olSeal(fake,d.key,kp.privateKey,pub);return __T.syCall('kh_push',{p_key:d.auth,p_ops:[['list/v1','l','v',v,Date.now()+50000]]})},samePub);
for(const same of [true,false]){await forge(same);await W.p.evaluate(()=>__T.olFetch(true));await W.p.waitForTimeout(100);
  chk(`W: forged list rejected (${same?'shop public key, wrong signature':'other key'}); old list and shop number kept`,[await W.p.evaluate(()=>__T.OL.err),await W.p.$eval('[data-lt="0"]',e=>e.textContent),await W.p.evaluate(()=>JSON.parse(localStorage.getItem('kh:shop')).sp)],['sig','1,600 × 2 = 3,200','0933000111'])}
chk('A: periodic check finds the forgery',await A.p.evaluate(()=>__T.olMine('j')),false);
await A.p.evaluate(()=>localStorage.removeItem('kh:olc'));chk('A: re-uploads its list over the forged one',await A.p.evaluate(()=>__T.olAuto()),true);
chk('A: server holds its signed list again',await A.p.evaluate(()=>__T.olMine('j')),true);
await W.p.evaluate(()=>__T.olFetch(true));chk('W: list accepted again',await W.p.evaluate(()=>[__T.OL.err,__T.olList().s]),['','محل الاختبار']);

// 6) رابط بأسعار المفرق لزبون: أسعار المفرق، والطلب يُسعَّر بالمفرق لحساب زبون
const s2=await share(A.p,'r');await closeAll(A.p);
chk('A: second room for retail prices',PG('select count(*) from kahraba.shops'),'2');
const W2=await device('W2','',null,s2.link);await W2.p.waitForFunction(()=>/في قائمة المحل 5 مادة/.test((document.querySelector('#ol-box')||{}).textContent||''));
await W2.p.fill('#rq-n','16 امبير');await W2.p.waitForTimeout(80);
chk('W2: retail price shown',await W2.p.$$eval('#ol-box .ol-res .lirow small',a=>a.map(e=>e.textContent)),['1,500 / قطعة']);
await W2.p.click('#ol-box .ol-res .btn.pri');await W2.p.fill('[data-f=w]','أبو سمير');await W2.p.fill('[data-f=ph]','0955111222');await W2.p.click('[data-act=rqSend]');await W2.p.waitForTimeout(300);
const req2=await lastWa(W2.p);await A.p.goto(req2.match(/https:\S+#in=\S+/)[0].replace(APP,U));await A.p.waitForSelector('#rq-price');await A.p.click('#rq-price');await A.p.waitForTimeout(400);
chk('A: retail request priced at retail for a customer account',await A.p.evaluate(()=>[__T.ui.ed.lv,__T.ui.ed.L[0].p,__T.M.parties[__T.ui.ed.pid].ty]),['r',1500,'c']);
await A.p.evaluate(()=>{__T.ui.ed=null;localStorage.removeItem('kh:draft')});await view(A.p,'home');

// 7) رابط بلا أسعار، ورابط بلا قائمة
const s3=await share(A.p,'n');await closeAll(A.p);
const W3=await device('W3','',null,s3.link);await W3.p.waitForFunction(()=>/في قائمة المحل 5 مادة:/.test((document.querySelector('#ol-box')||{}).textContent||''));
await addRes(W3.p,'شريط');
chk('W3: no prices anywhere, no total',[await W3.p.$$eval('#ol-box .ol-res .lirow small',a=>a.map(e=>e.textContent)),await W3.p.$('#rq-tot'),await W3.p.$$eval('#rq-lines [data-lt]',a=>a.length)],[['متر · لفة'],null,0]);
const s4=await share(A.p,'');await closeAll(A.p);
chk('A: link without a list',[/اكتب المواد التي تحتاجها وأرسلها/.test(s4.msg),await A.p.evaluate(async l=>{const o=await __T.unpackObj(l.split('#order=')[1]);return [o.k||'',o.sp]},s4.link)],[true,['','0933000111']]);
const n1=calls.length;const W4=await device('W4','',null,s4.link);await W4.p.waitForTimeout(300);
chk('W4: manual entry, named shop, no server call',[await W4.p.$eval('#ol-box',e=>e.textContent.trim()),!!(await W4.p.$('#rq-dl')),/إلى محل الاختبار/.test(await W4.p.$eval('.banner',e=>e.textContent)),calls.slice(n1).filter(c=>c==='W4:kh_pull').length],['',true,true,0]);
await W4.p.fill('[data-f=w]','ورشة');await W4.p.fill('[data-f=ph]','0933222333');await W4.p.fill('#rq-n','قاطع');await W4.p.click('[data-act=rqAdd]');await W4.p.click('[data-act=rqSend]');await W4.p.waitForTimeout(300);
chk('W4: request goes to the shop number',(await lastWa(W4.p)).startsWith('https://wa.me/963933000111?text='),true);

// 8) جوال المحل يرى صفحة الطلب بقائمته هو دون سيرفر
const n2=calls.length;await view(A.p,'order');
chk('A: own order page shows its list without the server',[/في قائمة المحل 5 مادة بأسعارها/.test(await box(A.p)),calls.slice(n2).filter(c=>c==='A:kh_pull').length],[true,0]);

// 9) رابط قديم بلا بيانات، والتسعير الواصل يعرّف الجوال بالمحل
const W5=await device('W5','',null,U+'#order');await W5.p.waitForTimeout(300);
chk('W5: old plain link works with the original shop',/الياسين للمشاريع/.test(await W5.p.$eval('.banner',e=>e.textContent)),true);
const q=await A.p.evaluate(()=>__T.packObj({v:1,t:'q',id:'x1',no:7,s:'محل الاختبار',sp:'0933000111',cur:'ل.س',d:'2026-12-08',j:'بيت',w:'ورشة',L:[['قاطع 1 فاز 16 أمبير',1,'قطعة',1600]],disc:0,tot:1600,n:''}));
await W5.p.goto(U+'#in='+q);await W5.p.waitForTimeout(400);await view(W5.p,'order');
chk('W5: a received quote sets the shop name and number',[/إلى محل الاختبار/.test(await W5.p.$eval('.banner',e=>e.textContent)),await W5.p.evaluate(()=>__T.ordShop().sp)],[true,'0933000111']);

// 10) إيقاف القوائم المرسلة: تُحذف الغرف وتعود الورشة إلى الكتابة اليدوية
await view(A.p,'more');await A.p.click('[data-act=shareOrderLink]');await A.p.click('#modals details summary');await A.p.click('#ol-stop');await A.p.click('#modals [data-ok]');
await A.p.waitForFunction(()=>!__T.M.set.olk);await A.p.waitForTimeout(200);
chk('A: rooms dropped from the server',PG('select count(*) from kahraba.shops'),'0');
await W.p.evaluate(()=>__T.olFetch(true));await W.p.waitForTimeout(200);
chk('W: list gone, manual entry back',[await W.p.evaluate(()=>[__T.OL.err,__T.olList(),localStorage.getItem('kh:shopl')]),/غير متاحة الآن/.test(await box(W.p)),!!(await W.p.$('#rq-dl'))],[['none',null,null],true,true]);
chk('W: the request lines are kept',await W.p.evaluate(()=>__T.reqDraft().L.length),6);

// 11) الشكل على جوال
await W2.p.fill('#rq-n','');await W2.p.click('#ol-box .chip:nth-child(1)');await W2.p.waitForTimeout(100);
await W2.p.screenshot({path:'test/t27-workshop.png',fullPage:true});
await share(A.p,'j');await A.p.screenshot({path:'test/t27-share.png'});
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
