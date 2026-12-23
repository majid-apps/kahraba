// لصق نص الفاتورة من برامج الذكاء الاصطناعي (Gemini، DeepSeek، ChatGPT…): جداول بعناوين أو بلا عناوين، وقوائم مرقّمة وعريض، وكلام قبل المواد وبعدها،
// وزر نسخ الطلب الجاهز، والإضافة وحدها عند اللصق. لا يخرج أي طلب إلى الإنترنت.
const {chromium}=require('playwright');const {harness,D}=require('./h.js');
const SAMPLES=[...require('./ai/samples1.js'),...require('./ai/samples2.js'),...require('./ai/samples3.js')];
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.grantPermissions(['clipboard-read','clipboard-write']);
await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());const net=[];await ctx.route(/^https?:\/\/(?!127\.0\.0\.1:)/,r=>{net.push(r.request().url());r.abort()});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
// أ) المحلّل على نماذج من نصوص برامج الذكاء الاصطناعي (بلا مواد في المحل)
for(const [name,text,exp] of SAMPLES)chk('parse: '+name,await p.evaluate(t=>__T.scParseText(t,'text').map(L=>__T.scRow(L,'text')).map(r=>[r.n,r.q,r.us||'',r.p].concat(r.on?[]:['off'])),text),exp);
chk('prose lines are not items',await p.evaluate(()=>['إليك المواد الموجودة في الفاتورة:','هل تريد أن أحسب الربح؟','**ملاحظة:** سعر الشريط غير واضح','قاطع 16 أمبير','بريزة شوكو عدد 20'].map(__T.scProse)),[true,true,true,false,false]);
// ب) شاشة الإضافة مع مواد المحل
await p.evaluate(()=>{const ops=[];let n=0;const at=Date.now();for(const [c,u,names,u2,f2] of __T.STARTER)for(const nm of names.split(';')){const id='s'+(n++);ops.push(['cat',id,{id,n:nm,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at}])}__T.putMany(ops,true)});
await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(300);await p.evaluate(()=>__T.scanSheet());await p.waitForTimeout(200);
chk('paste box and copy link name Gemini and DeepSeek (they work in Syria)',await p.evaluate(()=>[/Gemini أو DeepSeek/.test(document.querySelector('#sc-tx').placeholder),document.querySelector('#sc-aip').textContent,/ChatGPT/.test(document.querySelector('.sc-tx').outerHTML)]),[true,'📋 نسخ طلب جاهز لـGemini أو DeepSeek',false]);
// زر نسخ الطلب: الطلب الجاهز في الحافظة، والشرح في الحالة
await p.click('#sc-aip');await p.waitForTimeout(200);
chk('copy prompt: prompt in the clipboard, next steps shown',[await p.evaluate(async()=>(await navigator.clipboard.readText())===__T.SC_AIPROMPT),/الصقه مع صورة الفاتورة/.test(await p.$eval('#sc-st',e=>e.textContent))],[true,true]);
chk('prompt asks for one line per item: name | qty | unit | price | total',await p.evaluate(()=>/الاسم \| العدد \| الوحدة \| سعر الوحدة \| المجموع/.test(__T.SC_AIPROMPT)),true);
// اللصق: جواب بالشكل المطلوب يُضاف وحده، والسطر غير الواضح غير محدد مع تنبيه
const paste=async t=>{await p.evaluate(t=>navigator.clipboard.writeText(t),t);await p.focus('#sc-tx');await p.keyboard.press('Control+V');await p.waitForTimeout(300)};
await paste(`قاطع 16 أمبير | 10 | قطعة | 25000 | 250000
بريزة شوكو | 20 | قطعة | 3500 | 70000
شاسيه مفرد | 30 | قطعة | 1000 | 30000 ؟
كبل 3×2.5 | 100 | متر | 4000 | 400000`);
const rows=()=>p.$$eval('#sc-rows .sc-row',a=>a.map(d=>[d.querySelector('[data-f=n]').value,+d.querySelector('[data-f=q]').value,d.querySelector('[data-f=u]').value,+d.querySelector('[data-f=p]').value||0,
  (d.querySelector('[data-f=m]').selectedOptions[0]||{}).textContent.replace(/^✓ /,''),d.querySelector('[data-f=on]').checked,!!d.querySelector('.warn')]));
const r1=await rows();
chk('paste: added by itself, matched to shop items, unclear row unchecked with a warning',r1,[['قاطع 16 أمبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true,false],['بريزة شوكو',20,'قطعة',3500,'بريزة أرضي (شوكو)',true,false],
  ['شاسيه مفرد',30,'قطعة',1000,'شاسيه مفرد',false,true],['كبل 3×2.5',100,'متر',4000,'كبل 3×2.5',true,false]]);
chk('paste: box emptied, status counts the unclear row',[await p.$eval('#sc-tx',e=>e.value),/أُضيفت 4 مواد إلى القائمة \(واحدة منها غير واضحة لم تُحدَّد\)/.test(await p.$eval('#sc-st',e=>e.textContent))],['',true]);
chk('totals bar: 3 selected, sum without the unclear row',await p.$eval('#sc-bar',e=>[/3 مواد/.test(e.textContent),/720,000/.test(e.textContent)]),[true,true]);
// جدول ChatGPT بعناوين وكلام قبله وبعده
await paste(SAMPLES[0][1]);
chk('paste a ChatGPT table: 4 more rows, no prose rows',(await rows()).slice(4).map(r=>[r[0],r[1],r[3]]),[['قاطع 16 أمبير',10,25000],['بريزة شوكو',20,3500],['كبل 3×2.5',100,4000],['علبة 10',5,300]]);
// سطر واحد لا يُضاف وحده (قد يكمل الكتابة)، ويُضاف بالزر
await paste('لمبة ليد 9 واط عدد 50 بسعر 1500');
chk('single pasted line waits for the button',[(await rows()).length,await p.$eval('#sc-tx',e=>e.value)],[8,'لمبة ليد 9 واط عدد 50 بسعر 1500']);
await p.click('#sc-add');await p.waitForTimeout(200);chk('button adds it',[(await rows()).length,(await rows())[8].slice(0,4)],[9,['لمبة ليد 9 واط',50,'قطعة',1500]]);
// كلام بلا مواد: لا يُضاف شيء ولا تنبيه عند اللصق، ويبقى النص
await paste('إليك المواد:\nلم أتمكن من قراءة الصورة، هل يمكنك إرسال صورة أوضح؟');
chk('pasted prose: nothing added, text kept',[(await rows()).length,!!(await p.$eval('#sc-tx',e=>e.value))],[9,true]);
await p.screenshot({path:D+'test/t26-paste.png'});
// فاتورة شراء بالمواد المحددة
await p.evaluate(()=>{document.querySelector('#sc-tx').value=''});
await p.click('#sc-bar [data-sc=buy]');await p.waitForTimeout(500);
chk('purchase invoice opened with the selected rows (unclear row left out)',await p.evaluate(()=>__T.ui.ed&&__T.ui.ed.k==='buy'?__T.ui.ed.L.length:-1),8);
chk('nothing sent anywhere (only fonts and the sync check, both blocked)',net.filter(u=>!/fonts\.g|\/rpc\/kh_hello$/.test(u)),[]);
chk('no horizontal overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=390),true);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close()})();
