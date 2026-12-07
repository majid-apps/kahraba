const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await c.route(/fonts\.g/,r=>r.abort());await c.route(/sw\.js/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__opened=[];window.open=(u)=>{window.__opened.push(u);return null}});return p};
const U='http://localhost:8765/';
const fix=l=>l.replace('https://majid-apps.github.io/kahraba/',U);
const lastWa=async p=>{const o=await p.evaluate(()=>window.__opened);return o[o.length-1]||''};
// workshop
const w=await mk();await w.goto(U+'#order');await w.waitForTimeout(500);
console.log('nav hidden:',await w.evaluate(()=>getComputedStyle(document.querySelector('#nav')).display));
await w.fill('[data-f=w]','ورشة مجيد');await w.fill('[data-f=ph]','0933111222');await w.fill('[data-f=j]','بيت أبو خالد');
for(const [n,q,u] of [['قاطع 1 فاز 16 أمبير','3','قطعة'],['شريط 2.5 مم','2','لفة'],['مادة غريبة','5','قطعة']]){await w.fill('#rq-n',n);await w.fill('#rq-q',q);await w.selectOption('#rq-u',u);await w.click('[data-act=rqAdd]')}
await w.screenshot({path:'test/req-1.png'});
await w.click('[data-act=rqSend]');await w.waitForTimeout(400);
const u1=await lastWa(w);const wa=decodeURIComponent(u1);console.log('to:',u1.slice(0,32));console.log(wa.split('text=')[1].split('\n').slice(0,8).join(' | '));
const link=wa.match(/https:\/\/majid-apps\.github\.io\/kahraba\/#in=\S+/)[0];console.log('link len',link.length);
// shop
const s=await mk();await s.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await s.goto(U);await s.waitForTimeout(500);await s.click('[data-act=starter]');await s.waitForTimeout(300);{const m=await s.$('#modals .btn.pri');if(m)await m.click()}await s.waitForTimeout(400);await s.evaluate(()=>document.querySelectorAll('#modals>*').forEach(x=>x.remove()));
await s.goto(fix(link));await s.waitForTimeout(700);
console.log('shop modal:',(await s.textContent('#modals')).replace(/\s+/g,' ').slice(0,260));await s.screenshot({path:'test/req-2.png'});
await s.click('#rq-price');await s.waitForTimeout(500);
console.log('editor:',await s.textContent('main h1'),'| lines',await s.evaluate(()=>document.querySelectorAll('#ed-lines .ln').length));
const ps=await s.$$('#ed-lines input[data-in=p]');console.log('price inputs',ps.length);const v=[12000,35000,8000];for(let i=0;i<ps.length;i++){await ps[i].fill(String(v[i]||1000))}
await s.screenshot({path:'test/req-3.png'});
await s.click('[data-act=edSave]');await s.waitForTimeout(600);console.log('saved modal:',(await s.textContent('#modals')).replace(/\s+/g,' ').slice(0,160));
await s.click('[data-act=sendQ]');await s.waitForTimeout(500);
const u2=await lastWa(s);const wa2=decodeURIComponent(u2);console.log('to:',u2.slice(0,32));console.log(wa2.split('text=')[1].split('\n').slice(0,9).join(' | '));
const link2=wa2.match(/https:\/\/majid-apps\.github\.io\/kahraba\/#in=\S+/)[0];
await s.evaluate(()=>{location.hash='jobs'});await s.waitForTimeout(300);console.log('shop jobs:',(await s.textContent('main')).replace(/\s+/g,' ').slice(0,200));
// workshop gets reply
await w.goto(fix(link2));await w.waitForTimeout(700);console.log('reply:',(await w.textContent('main')).replace(/\s+/g,' ').slice(0,300));await w.screenshot({path:'test/req-4.png',fullPage:true});
await w.click('[data-act=rqOk]');await w.waitForTimeout(300);console.log('ok msg:',decodeURIComponent(await lastWa(w)).slice(0,200));
await w.click('[data-act=rqEdit]');await w.waitForTimeout(300);console.log('edit draft lines:',await w.evaluate(()=>document.querySelectorAll('#rq-lines .li').length),'hist',await w.evaluate(()=>document.querySelectorAll('[data-act=rqView]').length));
console.log('errs',errs);await b.close()})();
