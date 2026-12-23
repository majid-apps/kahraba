// بوابة الورشة: رابط حساب خاص لكل ورشة (PostgREST المحلي على 3901 كـt27؛ لا شيء يصل إلى السيرفر الحقيقي)
const {chromium}=require('playwright');const {harness}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();PG('truncate kahraba.shops cascade; truncate kahraba.hits;');
const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const APP='https://majid-apps.github.io/kahraba/';
async function device(name,role,ops,url){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});await r.fulfill({status:res.status(),body:await res.body(),headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(r=>{window.__opened=[];window.open=u=>{window.__opened.push(u);return null};localStorage.setItem('kh:news','99');if(r&&!localStorage.getItem('kh:role'))localStorage.setItem('kh:role',JSON.stringify(r))},role||'');
  await p.goto(url||U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');if(ops)await p.evaluate(o=>__T.putMany(o),ops);await p.waitForTimeout(200);return {ctx,p}}
const IT=(id,n,c,u,pr,pw,pj)=>['cat',id,{id,n,c,u,k:'',usd:false,cost:Math.round(pr*0.7),pr,pw,pj,q0:50,min:0,del:false,at:1}];
const D0=new Date(Date.now()-3*864e5),dd=`${D0.getFullYear()}-${String(D0.getMonth()+1).padStart(2,'0')}-${String(D0.getDate()).padStart(2,'0')}`;
const SHOP=[IT('I1','قاطع 1 فاز 16 أمبير','قواطع','قطعة',1500,1400,1450),IT('I2','شريط 2.5 مم','أسلاك','متر',600,550,580),['meta','name','محل الاختبار'],['meta','phone','0933000111'],
  ['ppl','W1',{id:'W1',n:'ورشة أبو سمير',ty:'w',lv:'j',ph:'0944555666',addr:'',note:'',b0:2000,del:false,at:1}],
  ['ppl','W2',{id:'W2',n:'ورشة أخرى',ty:'w',lv:'j',ph:'0944000000',addr:'',note:'',b0:0,del:false,at:1}],
  ['jobs','J1',{id:'J1',n:'بيت أبو خالد',pid:'W1',kind:'بيت',own:'',ph:'',addr:'',note:'',st:'open',d:dd,del:false,at:1}],
  ['days','X1',{id:'X1',k:'issue',no:1,d:dd+' 10:00',doc:dd,pid:'W1',jid:'J1',lv:'j',L:[{i:'I1',n:'قاطع 1 فاز 16 أمبير',u:'قطعة',q:10,p:1450,c:1050}],disc:0,tot:14500,paid:0,pm:'cash',note:'',void:false,at:1},dd],
  ['days','X2',{id:'X2',k:'issue',no:2,d:dd+' 11:00',doc:dd,pid:'W2',jid:null,lv:'j',L:[{i:'I2',n:'شريط 2.5 مم',u:'متر',q:5,p:580,c:420}],disc:0,tot:2900,paid:0,pm:'cash',note:'سرّي لورشة أخرى',void:false,at:1},dd]];
const view=async(p,v)=>{await p.evaluate(v=>{location.hash='#'+v},v);await p.waitForTimeout(300)};
const txt=(p,s)=>p.$eval(s,e=>e.innerText.replace(/\s+/g,' ').trim());

// 1) المحل يرسل رابط الحساب من صفحة الورشة
const A=await device('A','shop',SHOP);
chk('shop: W1 balance (2,000 before + 14,500 issued)',await A.p.evaluate(()=>__T.M.bal.W1),16500);
await A.p.evaluate(()=>{__T.ui.party='W1';__T.ui.view='people';__T.render()});
chk('party page: «رابط حسابه» button',await txt(A.p,'#main [data-act=ptShare]'),'🔗 رابط حسابه');
await A.p.click('#main [data-act=ptShare]');await A.p.waitForFunction(()=>/✓|تعذّر/.test(document.querySelector('#pt-st').textContent));await A.p.waitForTimeout(400);await A.p.screenshot({path:'test/t34-share.png'});
chk('link ready, statement and list uploaded',await txt(A.p,'#pt-st'),'✓ الرابط جاهز، والكشف يتحدّث عنده وحده بعد كل حركة.');
const wa=await A.p.getAttribute('#pt-wa','href'),msg=decodeURIComponent(wa.split('text=')[1]);
chk('WhatsApp to the workshop number, message explains the link',[wa.startsWith('https://wa.me/963944555666?'),/رابط حسابك عند \*محل الاختبار\*/.test(msg),/ترى فيه رصيدك ومشاريعك وكشف حسابك/.test(msg)],[true,true,true]);
const link=msg.match(/https:\S+#order=\S+/)[0].replace(APP,U);
chk('token kept in shop settings (synced to its other phones)',await A.p.evaluate(()=>/^[A-Za-z0-9_-]{43}$/.test(__T.ptTok('W1'))&&!__T.ptTok('W2')),true);
chk('server: list room + one portal room, everything encrypted',[PG('select count(*) from kahraba.shops'),PG("select count(*) from kahraba.recs where v !~ '^[A-Za-z0-9_-]{39,}$'"),PG("select count(*) from kahraba.recs where path='pt/v1'")],['2','0','1']);
await A.p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
await A.p.evaluate(()=>{__T.render()});
chk('party page: button marked ✓ once sent',await txt(A.p,'#main [data-act=ptShare]'),'🔗 رابط حسابه ✓');

// 2) الورشة تفتح الرابط: حسابها ومشاريعها وكشفها، لا غير
const W=await device('W',null,null,link);await W.p.waitForFunction(()=>location.hash==='#order');await W.p.waitForTimeout(500);
chk('workshop: order page has «حسابي» and direct sending',[await txt(W.p,'#main .head .btn'),await txt(W.p,'#rq-btns')],['حسابي','عبر واتساب إرسال الطلب للمحل مباشرة']);
await view(W.p,'acct');await W.p.waitForFunction(()=>__T.ptAcc());await W.p.waitForTimeout(200);
const acc=await txt(W.p,'#main');
chk('account: balance in the workshop own words',/رصيدك الآن عليك 16,500/.test(acc),true);
chk('account: project with its remaining',/بيت أبو خالد مفتوح · صُرف 14,500 · دُفع 0/.test(acc),true);
chk('account: statement rows and opening balance',[/صرف مواد لورشة #1 — بيت أبو خالد/.test(acc),/رصيد سابق/.test(acc)],[true,true]);
chk('account: nothing from the other workshop',/أخرى|سرّي/.test(acc),false);
chk('role: this phone is a workshop',await W.p.evaluate(()=>__T.curRole()),'buyer');

// 3) تزوير الكشف (من يملك الرمز يكتب في الغرفة) لا يُقبل
await W.p.evaluate(async()=>{const sh=__T.ordShop(),d=await __T.syDerive(sh.pt);const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const pub=new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey));const v=await __T.olSeal({v:1,t:'s',s:'محل الاختبار',n:'ورشة أبو سمير',bal:0,R:[],J:[]},d.key,kp.privateKey,pub,new TextEncoder().encode('pt\ns'));
  await __T.syCall('kh_push',{p_key:d.auth,p_ops:[['pt/v1','s','v',v,Date.now()+1000]]});localStorage.removeItem('kh:ptacc');__T.PTS.mem=null;await __T.ptFetch(true)});
chk('forged statement refused (not signed by the shop)',[await W.p.evaluate(()=>[!!__T.ptAcc(),__T.PTS.err]),/تعذّر تحميل الحساب/.test(await txt(W.p,'#main'))],[[false,'none'],true]);
await A.p.evaluate(()=>__T.ptPush('W1',true));await W.p.evaluate(()=>__T.ptFetch(true));
chk('shop re-uploads: real statement back',/عليك 16,500/.test(await txt(W.p,'#main')),true);

// 4) الورشة ترسل الطلب مباشرة
await view(W.p,'order');
await W.p.evaluate(()=>{const d=__T.reqDraft();d.w='أبو سمير';d.ph='0944555666';d.j='بيت أبو خالد';d.L=[['قاطع 1 فاز 16 أمبير',4,'قطعة'],['شريط 2.5 مم',30,'متر']];localStorage.setItem('kh:wreq',JSON.stringify(d));__T.render()});
await W.p.click('[data-act=ptSend]');await W.p.waitForFunction(()=>__T.ptSent().length===1);await W.p.waitForTimeout(300);
chk('sent: no WhatsApp opened, draft emptied, listed as sent',[await W.p.evaluate(()=>window.__opened.length),await W.p.evaluate(()=>__T.reqDraft().L.length),/طلباتي المرسلة بيت أبو خالد .* 2 مادة · أُرسل/.test(await txt(W.p,'#main'))],[0,0,true]);
chk('server: the order stored encrypted',[PG("select count(*) from kahraba.recs where path like 'po/%'"),PG("select count(*) from kahraba.recs where v !~ '^[A-Za-z0-9_-]{39,}$'")],['1','0']);

// 5) المحل يستلمه: تنبيه في الرئيسية، ثم التسعير
await A.p.evaluate(()=>__T.ptPoll());await view(A.p,'home');
chk('shop: banner on home',/📥 طلب مواد جديد من ورشة وصل مباشرة/.test(await txt(A.p,'#main')),true);await A.p.screenshot({path:'test/t34-home.png'});
await A.p.click('#main [data-act=ptInbox]');
chk('inbox: workshop, project, count',await txt(A.p,'#modals .mback:last-child [data-go]'),'ورشة أبو سمير بيت أبو خالد · 2 مادة · '+await A.p.evaluate(()=>__T.dstr().split('-').reverse().map(Number).join('/')));
await A.p.click('#modals [data-go]');await A.p.waitForSelector('#rq-price');
chk('order window: items matched',(await txt(A.p,'#modals .mback:last-child .list')).includes('في المواد: قاطع 1 فاز 16 أمبير'),true);
await A.p.click('#rq-price');await A.p.waitForFunction(()=>__T.ui.ed&&__T.ui.ed.k==='quote');
chk('quote for the exact account and project (by the link, not by name)',await A.p.evaluate(()=>{const e=__T.ui.ed;return [e.pid,e.jid,e.L.map(l=>[l.i,l.q,l.p])]}),['W1','J1',[['I1',4,1450],['I2',30,580]]]);
await A.p.evaluate(()=>__T.edSave());await A.p.waitForTimeout(300);
const qid=await A.p.evaluate(()=>__T.M.all.find(t=>t.k==='quote').id);
await A.p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
await A.p.evaluate(id=>__T.sendQuote(__T.M.tx[id]),qid);await A.p.waitForTimeout(300);
chk('quote sent: in the portal and still on WhatsApp',[await A.p.evaluate(()=>window.__opened.slice(-1)[0].startsWith('https://wa.me/963944555666')),await A.p.evaluate(()=>__T.ptNew().length)],[true,0]);
await view(A.p,'home');chk('banner gone after pricing',/طلب مواد جديد/.test(await txt(A.p,'#main')),false);

// 6) الورشة ترى التسعير في رابطها
await view(W.p,'order');await W.p.evaluate(()=>__T.ptFetch(true));
chk('workshop: order shows priced with total',/سُعّر · عرض رقم 1 23,200/.test(await txt(W.p,'#main')),true);await W.p.screenshot({path:'test/t34-order.png',fullPage:true});
await W.p.click('[data-act=ptQ]');await W.p.waitForTimeout(300);
chk('opens the quote page (approve / edit)',[await W.p.evaluate(()=>__T.ui.view),/23,200/.test(await txt(W.p,'#main'))],['reply',true]);

// 7) دفعة في المحل: الكشف يتحدّث عند الورشة
await A.p.evaluate(()=>{const d=__T.dstr();__T.putMany([['days','P1',{id:'P1',k:'rcpt',no:1,d:d+' 12:00',doc:d,pid:'W1',jid:'J1',amt:6500,pm:'cash',note:'',void:false,at:Date.now()},d]])});
await A.p.evaluate(()=>__T.ptAuto());await view(W.p,'acct');await W.p.evaluate(()=>__T.ptFetch(true));
const acc2=await txt(W.p,'#main');await W.p.screenshot({path:'test/t34-acct.png',fullPage:true});
chk('payment reaches the workshop: balance 10,000, receipt in statement, project paid',[/عليك 10,000/.test(acc2),/سند قبض #1/.test(acc2),/دُفع 6,500/.test(acc2)],[true,true,true]);
chk('nothing re-uploaded when unchanged',await A.p.evaluate(async()=>{const n0=performance.getEntriesByType('resource').length;await __T.ptAuto();return performance.getEntriesByType('resource').length-n0}),0);

// 8) إيقاف الرابط
await A.p.evaluate(()=>__T.ptStop('W1'));await A.p.waitForTimeout(200);
await W.p.evaluate(()=>{localStorage.removeItem('kh:ptacc');__T.PTS.mem=null;return __T.ptFetch(true)});
chk('stopped: token removed, room gone, workshop cannot load',[await A.p.evaluate(()=>__T.ptTok('W1')),PG('select count(*) from kahraba.shops'),/تعذّر تحميل الحساب/.test(await txt(W.p,'#main'))],['','1',true]);

// 9) شاشة صغيرة
const S=await device('S',null,null,link);await S.p.setViewportSize({width:360,height:740});
chk('360 px: no horizontal overflow on order page',await S.p.evaluate(()=>document.documentElement.scrollWidth<=360),true);

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
