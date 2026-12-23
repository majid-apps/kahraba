// المزامنة ببيانات سنة كاملة: رفع أول جهاز ثم تنزيلها على جوال جديد، ومطابقة الحسابات (PostgREST المحلي على 3901)
const {chromium}=require('playwright');const {harness}=require('./h.js');const {execSync}=require('child_process');
const PG=q=>execSync('runuser -u postgres -- psql -X -q -At -d dh_test',{input:q}).toString().trim();
(async()=>{const U=harness();PG('truncate kahraba.shops cascade; truncate kahraba.hits;');
const b=await chromium.launch();const errs=[];const sizes=[];
async function device(name){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  await ctx.route('https://dalil-hama.majid.cfd/rest/v1/rpc/*',async r=>{const fn=new URL(r.request().url()).pathname.split('/').pop();
    if(fn==='kh_push')sizes.push(r.request().postData().length);
    const res=await r.fetch({url:'http://127.0.0.1:3901/rpc/'+fn});const body=await res.body();
    if(res.status()!==200)errs.push(name+' '+fn+' HTTP '+res.status()+' '+body.toString().slice(0,200));
    await r.fulfill({status:res.status(),body,headers:{'content-type':'application/json','access-control-allow-origin':'*'}})});
  const p=await ctx.newPage();p.setDefaultTimeout(240000);p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');return p}
const A=await device('A');
const N={items:3000,parties:400,jobs:150,tx:15000};
await A.evaluate(N=>{const now=Date.now(),ops=[],rnd=n=>Math.floor(Math.random()*n),pad=n=>String(n).padStart(2,'0');
  for(let i=0;i<N.items;i++)ops.push(['cat','I'+i,{id:'I'+i,n:'مادة كهربائية رقم '+i,c:['قواطع','إنارة وليدات','برايز ومفاتيح','أسلاك وكابلات (شريط)'][i%4],u:'قطعة',k:'',usd:false,cost:1000+i,pr:1500+i,pw:1300+i,pj:1400+i,q0:1000,min:i%7?0:900,del:false,at:now}]);
  for(let i=0;i<N.parties;i++)ops.push(['ppl','P'+i,{id:'P'+i,n:'حساب '+i,ty:['c','w','s'][i%3],lv:'',ph:'0933'+String(100000+i),addr:'',note:'',b0:0,del:false,at:now}]);
  for(let i=0;i<N.jobs;i++)ops.push(['jobs','J'+i,{id:'J'+i,n:'مشروع '+i,pid:'P'+(1+3*(i%130)),kind:'بيت',own:'',ph:'',addr:'',note:'',st:i%5?'open':'closed',d:'2026-01-01',del:false,at:now}]);
  const base=new Date(2025,11,7);
  for(let i=0;i<N.tx;i++){const d=new Date(base.getTime()+rnd(365)*864e5);const ds=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
    const k=['sale','sale','sale','sale','issue','issue','wret','buy','rcpt','exp'][i%10];const L=[];const nl=1+rnd(6);
    for(let j=0;j<nl;j++){const it=rnd(N.items);L.push({i:'I'+it,n:'مادة كهربائية رقم '+it,u:'قطعة',f:1,q:1+rnd(5),p:1500+it,c:1000+it})}
    const tot=L.reduce((s,l)=>s+l.q*l.p,0);
    const t={id:'T'+i,k,no:i+1,d:ds+' 10:'+pad(rnd(60)),doc:ds,pid:k==='sale'?(i%3?null:'P'+(3*rnd(133))):k==='issue'||k==='wret'?'P1':k==='buy'?'P2':k==='rcpt'?'P0':null,jid:k==='issue'||k==='wret'?'J'+rnd(N.jobs):null,lv:'r',
      L:['rcpt','exp'].includes(k)?undefined:L,disc:0,tot,paid:k==='sale'?tot*(i%4?1:0.5):0,amt:['rcpt','exp'].includes(k)?5000:undefined,pm:'cash',ec:k==='exp'?'إيجار':null,note:'',void:i%97===0,at:now+i};
    ops.push(['days',t.id,t,ds])}
  __T.putMany(ops)},N);
await A.waitForTimeout(500);
const snap=p=>p.evaluate(()=>{const M=__T.M,o=x=>JSON.stringify(Object.keys(x).sort().map(k=>[k,Math.round((x[k]||0)*100)/100]));return {items:M.itemList.length,parties:M.partyList.length,tx:M.all.length,stock:o(M.stock),bal:o(M.bal),cash:Math.round(M.cash||0),recs:__T.syRecs()}});
const sA=await snap(A);
// تشغيل المزامنة على A (كما يفعل الزر) وقياس الرفع
let t0=Date.now();
await A.evaluate(async()=>{const s=new Uint8Array(32);crypto.getRandomValues(s);window.__secret=btoa(String.fromCharCode(...s)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')});
const secret=await A.evaluate(()=>window.__secret);
await A.evaluate(async sec=>{const T=__T;const h=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
  const auth=btoa(String.fromCharCode(...await h('kahraba-auth:'+sec))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const r=await T.syCall('kh_open',{p_key:auth,p_create:true});if(!r.ok)throw new Error('open failed')},secret);
await A.goto(U+'#sync='+secret);await A.waitForFunction(()=>window.__T&&__T.S.mode==='local');
// A يربط نفسه بالمساحة ويختار الدمج: لا شيء على السيرفر بعد فيُرفع كل شيء
await A.waitForSelector('#modals [data-j=merge]');await A.click('#modals [data-j=merge]');
await A.waitForFunction(()=>__T.SY.on&&__T.SY.last>0&&!__T.SY.out.length&&!__T.SY.busy);
const upMs=Date.now()-t0;
console.log('upload: records',sA.recs,'| time',upMs,'ms | pushes',sizes.length,'| largest push',Math.max(...sizes),'bytes | server size',PG('select pg_size_pretty(sum(octet_length(v))::bigint) from kahraba.recs'));
console.log('server recs',PG('select count(*) from kahraba.recs'),'shop counters',PG('select recs||\'/\'||bytes from kahraba.shops'));
// جوال جديد بلا بيانات
const B=await device('B');t0=Date.now();
await B.goto(U+'#sync='+secret);await B.waitForFunction(()=>window.__T&&__T.S.mode==='local');
await B.waitForSelector('#modals [data-j=join]');await B.click('#modals [data-j=join]');
await B.waitForFunction(()=>__T.SY.on&&__T.SY.last>0&&!__T.SY.busy);
const downMs=Date.now()-t0;const sB=await snap(B);
console.log('download on new phone:',downMs,'ms');
console.log('MATCH items/parties/tx',sA.items===sB.items&&sA.parties===sB.parties&&sA.tx===sB.tx,'| stock',sA.stock===sB.stock,'| balances',sA.bal===sB.bal,'| cash',sA.cash===sB.cash,'| records',sA.recs,sB.recs);
// إعادة الفتح بعد التنزيل الكامل: سريعة ولا تعيد التنزيل
t0=Date.now();await B.reload();await B.waitForFunction(()=>window.__T&&__T.SY.on&&__T.SY.last>0&&!__T.SY.busy&&__T.M.itemList.length>=3000);
console.log('reopen B:',Date.now()-t0,'ms');
console.log('errors',JSON.stringify(errs.slice(0,5)));await b.close()})();
