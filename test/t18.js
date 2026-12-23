// لقطات المزامنة على جوال صغير (360): الإعدادات قبل التشغيل وبعده، نافذة الرابط، نافذة الربط
const {chromium}=require('playwright');const {harness,D}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();PG('truncate kahraba.shops cascade; truncate kahraba.hits;');const b=await chromium.launch();const errs=[];
const dev=async scheme=>{const ctx=await b.newContext({viewport:{width:360,height:740},colorScheme:scheme,serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});
    await r.fulfill({status:res.status(),body:await res.body(),headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});await p.goto(U);
  await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p.evaluate(()=>__T.putMany([['cat','I1',{id:'I1',n:'قاطع 16 أمبير',c:'قواطع',u:'قطعة',k:'',usd:false,cost:1000,pr:1500,pw:1400,pj:1450,q0:50,min:0,del:false,at:1}]]));return p};
const p=await dev('light');
await p.evaluate(()=>__T.go('home'));await p.waitForTimeout(400);await p.screenshot({path:D+'test/s-home-banner.png'});
await p.evaluate(()=>__T.go('settings'));await p.waitForSelector('#sy:not([hidden])');await p.evaluate(()=>document.querySelector('#sy').scrollIntoView());await p.screenshot({path:D+'test/s-off.png'});
await p.click('[data-act=syStart]');await p.screenshot({path:D+'test/s-ask.png'});await p.click('#modals [data-ok]');
await p.waitForFunction(()=>__T.SY.on&&__T.SY.last>0);await p.waitForTimeout(600);await p.screenshot({path:D+'test/s-link.png'});
const secret=await p.evaluate(()=>__T.SY.secret);
await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));await p.waitForTimeout(150);
await p.evaluate(()=>{document.querySelector('#sy details').open=true;document.querySelector('#sy').scrollIntoView()});await p.screenshot({path:D+'test/s-on.png'});
const q=await dev('dark');await q.goto(U+'#sync='+secret);await q.waitForSelector('#modals [data-j]');await q.waitForTimeout(600);await q.screenshot({path:D+'test/s-join.png'});
const W=await q.evaluate(()=>document.documentElement.scrollWidth);console.log('scrollWidth',W,'errors',JSON.stringify(errs));await b.close()})();
