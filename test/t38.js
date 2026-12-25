// رقمان للمحل برابط واحد: زر واتساب لكل رقم بالطلب نفسه، وطلب سُعّر من قبل يُنبَّه إليه (بلا سيرفر)
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness(),b=await chromium.launch(),R=[],errs=[];
const chk=(n,a,e)=>R.push([JSON.stringify(a)===JSON.stringify(e)?'PASS':'FAIL',n,JSON.stringify(a),JSON.stringify(e)]);
async function dev(role,url){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.route(/^https:/,r=>r.abort());
  const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(r=>{window.__opened=[];window.open=u=>{window.__opened.push(u);return null};if(!localStorage.getItem('kh:role'))localStorage.setItem('kh:role',JSON.stringify(r))},role);
  await p.goto(url||U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p.waitForTimeout(300);return p}
const save=async v=>{await A.fill('[name=phone2]',v);await A.evaluate(()=>document.querySelector('#sf').requestSubmit());await A.waitForTimeout(300)};

// 1) الإعدادات
const A=await dev('shop');await A.evaluate(()=>{location.hash='#settings'});await A.waitForSelector('[name=phone2]');
chk('unset: the list does not mention a second number',await A.evaluate(()=>'sp2' in __T.olData('n')),false);
await A.fill('[name=phone]','0933000111');await save('0944000222');
chk('settings save the second number',await A.evaluate(()=>[__T.M.set.phone,__T.M.set.phone2]),['0933000111','0944000222']);
chk('shop list carries it',await A.evaluate(()=>__T.olData('n').sp2),'0944000222');

// 2) الزبون
async function order(o){const z=await A.evaluate(o=>__T.packObj(o),o),W=await dev('buyer',U+'#order='+z);
  await W.fill('[data-f=w]','ورشة سامر');await W.fill('[data-f=ph]','0955000333');await W.fill('#rq-n','قاطع');await W.click('[data-act=rqAdd]');await W.click('[data-act=rqSend]');await W.waitForTimeout(400);return W}
const W=await order({v:1,t:'o',s:'محل',sp:'0933000111',sp2:'0944000222',cur:'ل.س'}),h=await W.$$eval('.wa2',a=>a.map(x=>x.href));
chk('two buttons, one per number',h.map(x=>x.match(/me\/(\d+)/)[1]),['963933000111','963944000222']);
chk('same order in both',h[0].split('text=')[1]===h[1].split('text=')[1],true);
if(process.env.SHOT)await W.screenshot({path:process.env.SHOT});
const W1=await order({v:1,t:'o',s:'محل',sp:'0933000111',cur:'ل.س'});
chk('one number: opens directly as before',[(await W1.$$('.wa2')).length,(await W1.evaluate(()=>window.__opened)).length],[0,1]);

// 3) المحل: الطلب نفسه بعد تسعيره (وصل بالمزامنة من الجوال الآخر)
const inz='#in='+decodeURIComponent(h[0]).match(/#in=([\w-]+)/)[1];
const open=async()=>{await A.evaluate(z=>{location.hash=z},inz);await A.waitForSelector('#rq-price');return A.$$eval('.banner',a=>a.some(x=>/سُعّر هذا الطلب/.test(x.textContent)))};
chk('new order: no notice',await open(),false);
await A.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
await A.evaluate(async z=>{const id=(await __T.unpackObj(z.slice(4))).id;
  await __T.putMany([['days','T1',{id:'T1',k:'quote',no:5,d:'2026-12-25 10:00',pid:null,L:[],tot:0,rq:{id},void:false,at:1},'2026-12-25']])},inz);
await A.waitForTimeout(300);
chk('already priced: notice',[await A.evaluate(()=>__T.M.all.length),await open()],[1,true]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?r.slice(2):'');console.log('errors',errs);await b.close();process.exit(errs.length||R.some(r=>r[0]==='FAIL')?1:0)})().catch(e=>{console.error(e);process.exit(1)});
