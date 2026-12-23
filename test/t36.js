// نافذة المادة وحركتها، واختيار الدور، وطلب ورشة باليد وتسعيره والرد عليه، ووضع السحابة (بمحاكاة mock.js)
const {chromium}=require('playwright');const {harness,D}=require('./h.js');const fs=require('fs');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
async function dev(name,o={}){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  if(o.mock)await ctx.addInitScript({content:fs.readFileSync(D+'test/mock.js','utf8')});
  const p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(r=>{if(r&&!localStorage.getItem('kh:role'))localStorage.setItem('kh:role',JSON.stringify(r));localStorage.setItem('kh:news','99');window.__opened=[];window.open=u=>{window.__opened.push(u);return null}},o.role||'');
  await p.goto(U+(o.hash||''));await p.waitForFunction(m=>window.__T&&__T.S.mode===m,o.mock?'cloud':'local');return p}
const T=(p,s)=>p.$eval(s,e=>e.innerText.replace(/\s+/g,' ').trim());
const go=async(p,v)=>{await p.evaluate(v=>{location.hash='#'+v},v);await p.waitForTimeout(200)};
const shut=p=>p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
const nav=p=>p.evaluate(()=>getComputedStyle(document.querySelector('#nav')).display!=='none');
const lastWa=p=>p.evaluate(()=>decodeURIComponent(window.__opened[window.__opened.length-1]||''));

// ═════ 1) نافذة المادة: بحركات وبلا حركات (كانت لا تُفتح لمادة عليها حركة) ═════
{const p=await dev('item',{role:'shop'});
await p.evaluate(()=>{const d=__T.dstr(),I=(id,n,q0)=>['cat',id,{id,n,c:'قواطع',u:'قطعة',k:'',usd:false,cost:1000,pr:1500,pw:1400,pj:1450,q0,min:0,del:false,at:1}],
  X=(id,k,no,h,q)=>['days',id,{id,k,no,pid:null,d:d+' '+h,doc:d,lv:'r',L:[{i:'I1',n:'قاطع 16',u:'قطعة',f:1,q,p:1500,c:1000}],disc:0,tot:q*1500,paid:q*1500,pm:'cash',note:'',void:false,at:1},d];
  __T.putMany([I('I1','قاطع 16',50),I('I2','بلا حركة',5),X('T1','sale',1,'10:00',2),X('T2','sret',1,'11:00',1)])});
await go(p,'items');
await p.click('#il tr[data-id=I2]');chk('item without moves: window opens, opening quantity shown',await T(p,'#modals .sec'),'حركة المادة لا حركة بعد · الكمية الافتتاحية 5');await shut(p);
await p.click('#il tr[data-id=I1]');
chk('item with moves: window opens on its data',[await T(p,'#modals .mhead h2'),await p.$eval('#modals [name=n]',e=>e.value)],['تعديل مادة','قاطع 16']);
chk('item with moves: newest first, running stock, opening row last',await p.$$eval('#modals .sec tbody tr',a=>a.map(r=>[...r.querySelectorAll('td.n')].map(x=>x.textContent).join('/'))),['+1/49','-2/48','50/50']);
chk('opening row label',await p.$eval('#modals .sec tbody tr:last-child td:nth-child(2)',e=>e.textContent),'الكمية الافتتاحية');
await p.fill('#modals [name=pr]','1700');await p.click('#modals form .btn.pri');await p.waitForTimeout(200);
chk('its price can be edited again',await p.evaluate(()=>[__T.M.items.I1.pr,document.querySelectorAll('#modals .mback').length]),[1700,0])}

// ═════ 2) الدور: جوال جديد يختار، والزبون لا يصل إلى شاشات المحل ═════
{const a=await dev('role');
chk('fresh phone: chooser, no shop nav',[!!(await a.$('[data-act=roleBuy]')),!!(await a.$('[data-act=roleShop]')),await nav(a)],[true,true,false]);
await a.click('[data-act=roleBuy]');await a.waitForTimeout(200);chk('buyer: order screen',await a.evaluate(()=>[location.hash,__T.curRole()]),['#order','buyer']);
await go(a,'home');chk('buyer opening #home stays on the order screen, no nav',[await a.evaluate(()=>location.hash),await nav(a)],['#order',false]);
await a.reload();await a.waitForFunction(()=>window.__T&&__T.S.mode==='local');chk('buyer after reopening',await a.evaluate(()=>[location.hash,__T.curRole()]),['#order','buyer']);
await a.click('[data-act=roleSwitch]');await a.click('#modals .btn.pri, #modals .btn.dark');await a.waitForTimeout(300);
chk('switch to shop: nav back',[await a.evaluate(()=>__T.curRole()),await nav(a)],['shop',true]);
const o=await dev('order first',{hash:'#order'});chk('fresh phone opening an order link is a buyer',await o.evaluate(()=>__T.curRole()),'buyer')}

// ═════ 3) طلب ورشة مكتوب باليد ← تسعير المحل ← الرد والموافقة ═════
{const w=await dev('workshop',{hash:'#order'}),s=await dev('shop',{role:'shop'});
await w.fill('[data-f=w]','ورشة سامر');await w.fill('[data-f=ph]','0944000001');await w.fill('[data-f=j]','بيت أبو خالد');
for(const [n,q,u] of [['قاطع 1 فاز 16 أمبير','3','قطعة'],['شريط 2.5 مم','2','لفة'],['مادة غريبة','5','قطعة']]){await w.fill('#rq-n',n);await w.fill('#rq-q',q);await w.selectOption('#rq-u',u);await w.click('[data-act=rqAdd]')}
await w.click('[data-act=rqSend]');await w.waitForTimeout(300);
const m1=await lastWa(w),l1=(m1.match(/#in=\S+/)||[''])[0];
chk('order message lists the three materials and carries a link',[['قاطع 1 فاز 16 أمبير','شريط 2.5 مم','مادة غريبة'].every(x=>m1.includes(x)),l1.length>20],[true,true]);
const st=s.click('[data-act=starter]').then(()=>s.click('#modals [data-ok]'));await st;await s.waitForTimeout(300);await shut(s);
await s.evaluate(h=>{location.hash=h},l1);await s.waitForSelector('#rq-price');
const q=await T(s,'#modals .mbody');chk('shop sees the workshop, its project and the unknown material',[q.includes('ورشة سامر'),q.includes('بيت أبو خالد'),(q.match(/غير موجودة في المواد/g)||[]).length],[true,true,1]);
await s.click('#rq-price');await s.waitForSelector('#ed-lines .ln');
const pr=await s.$$('#ed-lines input[data-in=p]');for(const [i,v] of [12000,35000,8000].entries())await pr[i].fill(String(v));
await s.click('[data-act=edSave]');await s.waitForSelector('#modals [data-act=sendQ]');
chk('quote saved for the workshop and the project',await s.evaluate(()=>{const t=__T.M.all[0];return [t.k,t.tot,__T.M.parties[t.pid].n,__T.M.jobs[t.jid].n]}),['quote',146000,'ورشة سامر','بيت أبو خالد']);
await s.click('[data-act=sendQ]');await s.waitForTimeout(300);
const l2=((await lastWa(s)).match(/#in=\S+/)||[''])[0];
await w.evaluate(h=>{location.hash=h},l2);await w.waitForSelector('[data-act=rqOk]');
chk('workshop sees the priced total',(await T(w,'#main')).includes('146,000'),true);
await w.click('[data-act=rqOk]');await w.waitForTimeout(200);chk('approval goes to the shop on WhatsApp',/موافق/.test(await lastWa(w)),true);
await w.click('[data-act=rqEdit]');await w.waitForTimeout(200);chk('edit: the three lines are back in the draft',(await w.$$('#rq-lines .li')).length,3)}

// ═════ 4) وضع السحابة (نسخة Claude): كتابة دون اتصال تصل بعد عودته، وتعديل جهاز آخر يندمج ═════
{const p=await dev('cloud',{role:'shop',mock:1});const badge=()=>T(p,'#sync');await p.waitForFunction(()=>__T.S.loaded.size===5);
chk('cloud: badge saved',await badge(),'محفوظ');
await p.evaluate(()=>{window.__offline=true;__T.put('cat','K1',{id:'K1',n:'قاطع 32',c:'قواطع',u:'قطعة',k:'',usd:false,cost:1,pr:2,pw:2,pj:2,q0:30,min:0,del:false,at:1})});await p.waitForTimeout(150);
chk('cloud offline: kept in the outbox and shown',[await badge(),await p.evaluate(()=>[JSON.parse(localStorage.getItem('kh:out')).length,__T.M.stock.K1])],['غير متصل · 1 بانتظار الحفظ',[1,30]]);
await p.evaluate(()=>{window.__ext('ppl/b0',{p:{Z1:{id:'Z1',n:'زبون من جهاز آخر',ty:'c',b0:0,del:false}}});window.__offline=false});
await p.waitForFunction(()=>__T.S.out.length===0&&!__T.S.busy);await p.waitForTimeout(100);
chk('cloud back online: sent, merged with the other device',[await badge(),await p.evaluate(()=>[Object.keys(window.__store()).filter(k=>k.startsWith('cat/')).length,!!__T.M.parties.Z1])],['محفوظ',[1,true]]);
await go(p,'settings');await p.click('[data-act=backup]');await p.waitForTimeout(200);
chk('cloud: backup saved through the app',await p.evaluate(()=>[/^نسخة-احتياطية-.*\.json$/.test(window.__saved.filename),JSON.parse(window.__saved.data).items.length]),[true,1])}

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close()})().catch(e=>{console.error('ERROR',e);process.exit(1)});
