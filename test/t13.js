// أداء: سنة كاملة من البيانات على جوال متوسط (المعالج أبطأ 4 مرات)
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(60000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});
await p.goto(U);await p.waitForTimeout(400);
const N={items:3000,parties:400,jobs:150,tx:15000};
const t0=Date.now();
await p.evaluate(N=>{const now=Date.now(),ops=[],rnd=n=>Math.floor(Math.random()*n);const pad=n=>String(n).padStart(2,'0');
  for(let i=0;i<N.items;i++)ops.push(['cat','I'+i,{id:'I'+i,n:'مادة كهربائية رقم '+i,c:['قواطع','إنارة وليدات','برايز ومفاتيح','أسلاك وكابلات (شريط)'][i%4],u:'قطعة',k:'',usd:false,cost:1000+i,pr:1500+i,pw:1300+i,pj:1400+i,q0:1000,min:i%7?0:900,del:false,at:now}]);
  for(let i=0;i<N.parties;i++)ops.push(['ppl','P'+i,{id:'P'+i,n:'حساب '+i,ty:['c','w','s'][i%3],lv:'',ph:'0933'+String(100000+i),addr:'',note:'',b0:0,del:false,at:now}]);
  for(let i=0;i<N.jobs;i++)ops.push(['jobs','J'+i,{id:'J'+i,n:'مشروع '+i,pid:'P'+(1+3*(i%130)),kind:'بيت',own:'',ph:'',addr:'',note:'',st:i%5?'open':'closed',d:'2026-01-01',del:false,at:now}]);
  const base=new Date(2025,11,7);
  for(let i=0;i<N.tx;i++){const d=new Date(base.getTime()+rnd(365)*864e5);const ds=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
    const k=['sale','sale','sale','sale','issue','issue','wret','buy','rcpt','exp'][i%10];const L=[];const nl=1+rnd(6);
    for(let j=0;j<nl;j++){const it=rnd(N.items);L.push({i:'I'+it,n:'مادة كهربائية رقم '+it,u:'قطعة',f:1,q:1+rnd(5),p:1500+it,c:1000+it})}
    const tot=L.reduce((s,l)=>s+l.q*l.p,0);
    const t={id:'T'+i,k,no:i+1,d:ds+' 10:'+pad(rnd(60)),doc:ds,pid:k==='sale'?(i%3?null:'P'+(3*rnd(133))):k==='issue'||k==='wret'?'P1':k==='buy'?'P2':k==='rcpt'?'P0':null,jid:k==='issue'||k==='wret'?'J'+rnd(N.jobs):null,lv:'r',
      L:['rcpt','exp'].includes(k)?undefined:L,disc:0,tot,paid:k==='sale'?tot:0,amt:['rcpt','exp'].includes(k)?5000:undefined,pm:'cash',ec:k==='exp'?'إيجار':null,note:'',void:false,at:now+i};
    ops.push(['days',t.id,t,ds])}
  __T.putMany(ops)},N);
await p.waitForTimeout(1500);
const genMs=Date.now()-t0;
const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const time=async(name,fn)=>{const ms=await p.evaluate(fn);console.log(name.padEnd(34),String(Math.round(ms)).padStart(6),'ms');return ms};
console.log('data:',JSON.stringify(N),'| load',genMs,'ms | size',await p.evaluate(()=>Math.round(JSON.stringify(__T.S.remote).length/1024))+' KB');
await time('recalculate everything (calc)',()=>{const a=performance.now();__T.calc();return performance.now()-a});
for(const v of ['home','items','people','docs','reports','jobs','cash','orders','buy'])
  await time('open screen: '+v,v=>{const a=performance.now();__T.go(v);__T.render();return performance.now()-a},v);
await p.evaluate(()=>{location.hash='reports'});await p.waitForTimeout(400);
for(const tab of ['sum','items','acc','reo'])
  await time('reports tab (first time): '+tab,tab=>{const a=performance.now();__T.ui.f.rep={p:'year',from:__T.dstr(),to:__T.dstr(),tab};__T.render();return performance.now()-a},tab);
await time('open sale screen',()=>{const a=performance.now();__T.ui.ed=null;__T.go('sell');__T.render();return performance.now()-a});
await p.evaluate(()=>{__T.go('sell')});await p.waitForTimeout(200);
{const a=Date.now();await p.fill('#ed-q','مادة 1234');await p.waitForFunction(()=>document.querySelectorAll('#ed-res .ri').length>0);console.log('type search in sale'.padEnd(34),String(Date.now()-a).padStart(6),'ms')}
{await p.press('#ed-q','Enter');await p.waitForTimeout(100);const a=Date.now();await p.click('[data-act=edSave]');await p.waitForFunction(()=>document.querySelector('#modals .mback'));console.log('save a sale (to receipt shown)'.padEnd(34),String(Date.now()-a).padStart(6),'ms')}
await time('write all data to device (IDB)',async()=>{const a=performance.now();await new Promise(r=>{const q=indexedDB.open('daftar-kahraba',1);q.onsuccess=()=>{const t=q.result.transaction('kv','readwrite');t.objectStore('kv').put(__T.S.remote,'perf');t.oncomplete=r}});return performance.now()-a});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
{const a=Date.now();await p.reload();await p.waitForFunction(()=>window.__T&&__T.M.itemList.length>=3000&&document.querySelector('main .hero,main h1'));console.log('reopen app with all data (no throttle)'.padEnd(34),String(Date.now()-a).padStart(6),'ms')}
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
{const a=Date.now();await p.reload();await p.waitForFunction(()=>window.__T&&__T.M.itemList.length>=3000&&document.querySelector('main .hero,main h1'));console.log('reopen app with all data (4x slow)'.padEnd(34),String(Date.now()-a).padStart(6),'ms')}
console.log('errs',errs);await b.close()})();
