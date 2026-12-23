// كل الشاشات على جوال صغير (360) وعادي (390) وكمبيوتر (1280)، فاتح وداكن: فحص الخروج عن عرض الشاشة + لقطات
const {chromium}=require('playwright');const {harness,D}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const out=[];
for(const [w,h,scheme] of [[360,740,'light'],[360,740,'dark'],[390,844,'light'],[1280,800,'light'],[1280,800,'dark']]){
  const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme,deviceScaleFactor:1});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"')});await p.goto(U);await p.waitForTimeout(300);
  await p.evaluate(()=>{const now=Date.now(),d=__T.dstr(),it=(id,n,c,u,cost,pr,q0,x={})=>['cat',id,{id,n,c,u,k:'',usd:false,cost,pr,pw:pr*.9,pj:pr*.95,q0,min:5,del:false,at:now,...x}];
    const tx=(id,k,o)=>['days',id,{id,k,no:o.no||1,d:d+' 1'+(o.h||0)+':00',doc:d,lv:'r',disc:0,paid:0,pm:'cash',note:'',void:false,at:now,...o},d];
    __T.putMany([['meta','cash0',250000],
      it('A','قاطع 1 فاز 16 أمبير شنايدر الأصلي','قواطع','قطعة',12000,15000,40),it('B','شريط 2.5 مم نحاس','أسلاك وكابلات (شريط)','متر',1000,1500,300,{u2:'لفة',f2:100,pr2:140000}),
      it('C','لمبة ليد 12 واط','إنارة وليدات','قطعة',2000,3000,3),it('D','بريزة أرضي (شوكو) مع غطاء','برايز ومفاتيح','قطعة',3500,5000,60),
      ['ppl','C1',{id:'C1',n:'أبو أحمد الحلبي',ty:'c',lv:'',ph:'0933000001',b0:0,del:false,at:now}],['ppl','W1',{id:'W1',n:'ورشة سامر للتمديدات',ty:'w',lv:'',ph:'0933000002',b0:0,del:false,at:now}],['ppl','S1',{id:'S1',n:'شركة النور للتجارة',ty:'s',lv:'',ph:'',b0:-150000,del:false,at:now}],['ppl','C2',{id:'C2',n:'أبو محمود الرفاعي',ty:'c',lv:'',ph:'0933000009',b0:20000,del:false,at:now}],
      ['jobs','J1',{id:'J1',n:'بيت أبو خالد — الطابق الثاني',pid:'W1',kind:'بيت',own:'أبو خالد',ph:'0944000003',addr:'حي الأربعين',note:'',st:'open',d,del:false,at:now}],
      tx('T1','sale',{no:1,pid:'C1',L:[{i:'A',n:'قاطع 1 فاز 16 أمبير شنايدر الأصلي',u:'قطعة',f:1,q:2,p:15000,c:12000},{i:'B',n:'شريط 2.5 مم نحاس',u:'لفة',f:100,q:1,p:140000,c:100000}],tot:170000,paid:100000,h:1}),
      tx('T2','sale',{no:2,L:[{i:'C',n:'لمبة ليد 12 واط',u:'قطعة',f:1,q:4,p:3000,c:2000}],tot:12000,paid:12000,h:2}),
      tx('T3','issue',{no:1,pid:'W1',jid:'J1',lv:'j',L:[{i:'D',n:'بريزة أرضي (شوكو) مع غطاء',u:'قطعة',f:1,q:12,p:4750,c:3500},{i:'B',n:'شريط 2.5 مم نحاس',u:'متر',f:1,q:80,p:1425,c:1000}],tot:171000,paid:0,h:3}),
      tx('T4','wret',{no:1,pid:'W1',jid:'J1',lv:'j',L:[{i:'D',n:'بريزة أرضي (شوكو) مع غطاء',u:'قطعة',f:1,q:2,p:4750,c:3500}],tot:9500,paid:0,h:4}),
      tx('T5','buy',{no:1,pid:'S1',L:[{i:'C',n:'لمبة ليد 12 واط',u:'قطعة',f:1,q:50,p:2000,c:2000}],tot:100000,paid:50000,h:5}),
      tx('T6','rcpt',{no:1,pid:'C1',amt:30000,h:6}),tx('T7','exp',{no:1,amt:15000,ec:'إيجار',h:7}),
      tx('T8','quote',{no:1,pid:'W1',jid:'J1',lv:'j',L:[{i:'A',n:'قاطع 1 فاز 16 أمبير شنايدر الأصلي',u:'قطعة',f:1,q:6,p:14250,c:12000}],tot:85500,h:8}),
      tx('T9','po',{no:1,pid:'S1',L:[{i:'C',n:'لمبة ليد 12 واط',u:'قطعة',f:1,q:100,p:2000,c:2000}],tot:200000,h:9})])});
  await p.waitForTimeout(200);
  const shots=[['home'],['sell',async()=>{await p.evaluate(()=>{__T.ui.ed=null});await p.goto(U+'#sell');await p.waitForTimeout(150);await p.fill('#ed-q','قاطع');await p.press('#ed-q','Enter');await p.fill('#ed-q','شريط');await p.press('#ed-q','Enter');await p.waitForTimeout(100)}],
    ['jobs'],['job',async()=>{await p.evaluate(()=>{__T.ui.job='J1';__T.go('jobs',true)})}],['items'],['people'],['late',async()=>{await p.evaluate(()=>{__T.ui.party=null;__T.ui.f.people={ty:'late',q:''};__T.go('people',true)})}],['party',async()=>{await p.evaluate(()=>{__T.ui.party='C1';__T.go('people',true)})}],
    ['buy'],['docs'],['cash'],['orders'],['reports'],['settings'],['more'],['receipt',async()=>{await p.evaluate(()=>{__T.go('home');__T.showTx('T1')})}],
    ['order',async()=>{await p.evaluate(()=>{document.querySelectorAll('#modals .mback').forEach(m=>m.close());__T.go('order')})}],
    ['reply',async()=>{await p.evaluate(()=>{__T.inQuote({v:1,t:'q',id:'q1',no:7,s:'الياسين للمشاريع والصيانة الكهربائية المنزلية',sp:'0966650956',cur:'ل.س',d:__T.dstr(),j:'بيت أبو خالد',w:'ورشة سامر',L:[['قاطع 1 فاز 16 أمبير شنايدر الأصلي',6,'قطعة',14250],['شريط 2.5 مم نحاس',2,'لفة',140000]],disc:500,tot:365000,n:'التسليم غداً'})})}]];
  for(const [v,f] of shots){if(f)await f();else{await p.evaluate(v=>{__T.ui.job=null;__T.ui.party=null;__T.ui.ed=null;__T.go(v)},v)}await p.waitForTimeout(160);
    const ov=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const bad=[];
      for(const e of document.querySelectorAll('main *,#modals *')){const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)){let q=e.parentElement,clip=false;while(q){const s=getComputedStyle(q);if(/(auto|scroll|hidden)/.test(s.overflowX)){clip=true;break}q=q.parentElement}if(!clip)bad.push((e.className||e.tagName)+':'+Math.round(r.left)+'..'+Math.round(r.right))}}
      return {sw:document.documentElement.scrollWidth,W,bad:bad.slice(0,4)}});
    const tag=`${w}-${scheme}-${v}`;if(ov.sw>ov.W+1||ov.bad.length)out.push(`OVERFLOW ${tag}: scrollWidth ${ov.sw}/${ov.W} ${ov.bad.join(' ')}`);
    if(w!==390)await p.screenshot({path:`${D}test/v-${tag}.png`,fullPage:w===360})}
  out.push(`${w} ${scheme}: ${shots.length} screens, errors ${JSON.stringify(errs)}`);await ctx.close()}
console.log(out.join('\n'));await b.close()})();
