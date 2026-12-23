// قراءة صورة الفاتورة بقارئ Tesseract الحقيقي (من vendor/tesseract عبر http محلي) + ذاكرة kh-ocr-1 والعمل دون إنترنت
const {chromium}=require('playwright');const {harness,D,blankKey}=require('./h.js');const fs=require('fs');const {spawn,execSync}=require('child_process');
(async()=>{harness();const SRV=D+'test/srv';execSync(`rm -rf ${SRV} && cp -r ${D}pwa ${SRV} && cp ${D}test/harness.html ${SRV}/h.html && cp ${D}test/inv/*.png ${D}test/inv/*.jpg ${SRV}/`);blankKey(SRV+'/index.html');
const srv=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory',SRV],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const info=(name,v)=>R.push(['INFO',name,typeof v==='string'?v:JSON.stringify(v),'']);
const rowsOf=p=>p.$$eval('#sc-rows .sc-row',a=>a.map(d=>[d.querySelector('[data-f=n]').value,+d.querySelector('[data-f=q]').value,d.querySelector('[data-f=u]').value,+d.querySelector('[data-f=p]').value||0,
  (d.querySelector('[data-f=m]').selectedOptions[0]||{}).textContent.replace(/^✓ /,''),d.querySelector('[data-f=on]').checked]));
async function ocr(p,file){const t0=Date.now();await p.setInputFiles('#sc-img input',SRV+'/'+file);
  await p.waitForFunction(()=>{const s=document.querySelector('#sc-st');return s&&/قُرئت|لم أجد|لم أستطع|تعذّر|استغرقت/.test(s.textContent)},null,{timeout:300000});
  return {ms:Date.now()-t0,st:await p.$eval('#sc-st',e=>e.textContent),raw:await p.$eval('#sc-raw',e=>e.textContent).catch(()=>''),rows:await rowsOf(p)}}
const EXP1=[['قاطع 1 فاز 16 أمبير',10,25000],['بريزة مزدوجة',20,3500],['كبل 3×2.5',100,4000],['لمبة ليد 9 واط',50,1500],['شاسيه مفرد',30,1000],['مفتاح درج (ذهاب وإياب)',12,4500]];
const score=(rows,exp)=>exp.map(([n,q,pr])=>rows.some(r=>r[4]===n&&r[1]===q&&r[3]===pr&&r[5])?1:0);
// أ) نسخة الاختبار مع مواد القائمة الجاهزة
{const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await p.goto('http://127.0.0.1:8765/h.html');await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
 await p.evaluate(()=>{const ops=[];let n=0;const at=Date.now();for(const [c,u,names,u2,f2] of __T.STARTER)for(const nm of names.split(';')){const id='s'+(n++);ops.push(['cat',id,{id,n:nm,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at}])}__T.putMany(ops,true)});
 await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(300);await p.evaluate(()=>__T.scanSheet());await p.waitForTimeout(200);
 for(const [f,exp,min] of [['inv1.png',EXP1,6],['inv1-photo.jpg',EXP1,5]]){
   await p.evaluate(()=>{const s=window.__T.SC;s.rows.forEach(r=>r.del=1);document.querySelector('#sc-rows').innerHTML='';document.querySelector('#sc-raw').textContent=''});
   const r=await ocr(p,f);const sc=score(r.rows,exp);info(f+' time',Math.round(r.ms/1000)+' s');info(f+' status',r.st);info(f+' raw',r.raw);info(f+' rows',r.rows);
   chk(f+' items read correctly (>= '+min+')',sc.reduce((a,b)=>a+b,0)>=min,true);info(f+' per item',sc);
   chk(f+' no header/footer rows checked',r.rows.filter(x=>x[5]).length<=exp.length,true)}
 await p.evaluate(()=>{const s=window.__T.SC;s.rows.forEach(r=>r.del=1);document.querySelector('#sc-rows').innerHTML=''});
 const r2=await ocr(p,'inv2.png');info('inv2 raw',r2.raw);info('inv2 rows',r2.rows);
 chk('inv2 (lines with × and =)',r2.rows.filter(x=>x[5]).map(x=>[x[0],x[4],x[1],x[2],x[3]]),[['قاطع 32 أمبير','➕ مادة جديدة · قواطع',4,'قطعة',30000],['شريط 2.5 مم','شريط 2.5 مم',2,'لفة',150000],['سبوت ليد 7 واط','سبوت ليد 7 واط',40,'قطعة',2000]]);
 await ctx.close()}
// ج) فاتورة بخط اليد (محاكاة بخط الرقعة): لا تُضاف مواد خاطئة، وتبقى الصورة أمامه ليقرأها بصوته
for(const f of ['hand1.png','hand2.png','hand1-photo.jpg']){const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await p.goto('http://127.0.0.1:8765/h.html');await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
 await p.evaluate(()=>{const ops=[];let n=0;const at=Date.now();for(const [c,u,names,u2,f2] of __T.STARTER)for(const nm of names.split(';')){const id='s'+(n++);ops.push(['cat',id,{id,n:nm,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at}])}__T.putMany(ops,true)});
 await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(300);await p.evaluate(()=>__T.scanSheet());await p.waitForTimeout(200);
 chk(f+': photo panel hidden before a photo',await p.$eval('#sc-picd',d=>d.hidden),true);
 const r=await ocr(p,f);info(f+' status',r.st);info(f+' rows',r.rows);
 chk(f+': nothing added',r.rows.length,0);chk(f+': says handwriting/unclear + voice',/بخط اليد/.test(r.st)&&/🎤/.test(r.st),true);
 chk(f+': photo shown open',await p.$eval('#sc-picd',d=>[d.hidden,d.open,d.querySelectorAll('img').length,d.querySelector('img').naturalWidth>100]),[false,true,1,true]);
 if(f==='hand1-photo.jpg'){await p.click('#sc-pics img');chk('tap zooms the photo',await p.$eval('#sc-pics',e=>[e.classList.contains('zoom'),e.scrollWidth>e.clientWidth]),[true,true]);
   await p.click('#sc-pics img');chk('tap again: back to fit',await p.$eval('#sc-pics',e=>e.classList.contains('zoom')),false);
   await p.screenshot({path:D+'test/t22-hand.png'});
   chk('no horizontal overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=390),true);
   const urls=await p.evaluate(()=>window.__T.SC.urls.slice());await p.click('#modals .modal [data-x]');await p.waitForTimeout(300);
   chk('sheet closed, photo url released',await p.evaluate(async u=>{try{await fetch(u[0]);return 'still'}catch(e){return 'released'}},urls),'released')}
 await ctx.close()}
// مطبوعة: الصورة متاحة لكن مطويّة
{const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await p.goto('http://127.0.0.1:8765/h.html');await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
 await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(300);await p.evaluate(()=>__T.scanSheet());await p.waitForTimeout(200);
 const r=await ocr(p,'inv2.png');chk('printed: rows read (empty catalog)',r.rows.filter(x=>x[5]).length,3);
 chk('printed: photo available, folded',await p.$eval('#sc-picd',d=>[d.hidden,d.open]),[false,false]);await ctx.close()}
// ب) البرنامج المثبّت الحقيقي على localhost: ذاكرة kh-ocr-1 ثم دون إنترنت
{const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('pwa: '+e.message));
 await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await p.goto('http://localhost:8765/');
 await p.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:20000}).catch(()=>{});
 info('sw controls page',await p.evaluate(()=>!!navigator.serviceWorker.controller));
 await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(400);await p.click('#main [data-act=scanItems]');await p.waitForTimeout(200);
 const r=await ocr(p,'inv2.png');chk('pwa online read',r.rows.filter(x=>x[5]).length,3);
 const cached=await p.evaluate(async()=>{const c=await caches.open('kh-ocr-1');return (await c.keys()).map(r=>r.url.split('/').pop()).sort()});info('kh-ocr-1 cache',cached);
 chk('loader cached in kh-ocr-1',cached.includes('tesseract.min.js'),true);
 await ctx.setOffline(true);await p.reload();await p.waitForTimeout(800);
 await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(400);await p.click('#main [data-act=scanItems]');await p.waitForTimeout(200);
 const r3=await ocr(p,'inv2.png');info('pwa offline status',r3.st);chk('pwa offline read (after first use)',r3.rows.filter(x=>x[5]).length,3);
 await ctx.close()}
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:r[0]==='INFO'?'\n   '+r[2].slice(0,1500):'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close();srv.kill()})();
