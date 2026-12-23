// قراءة الفاتورة بـGemini (مُحاكى: لا يخرج أي طلب إلى Google) + المفتاح على الجهاز وحده + الرجوع إلى القراءة على الجهاز عند الخطأ
const {chromium}=require('playwright');const {harness,D,blankKey,KEYRE}=require('./h.js');const {spawn,execSync}=require('child_process');const fs=require('fs');
(async()=>{harness();const SRV=D+'test/srv';execSync(`rm -rf ${SRV} && cp -r ${D}pwa ${SRV} && cp ${D}test/harness.html ${SRV}/h.html && cp ${D}test/inv/*.png ${D}test/inv/*.jpg ${SRV}/`);blankKey(SRV+'/index.html');
const srv=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory',SRV],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const info=(name,v)=>R.push(['INFO',name,typeof v==='string'?v:JSON.stringify(v),'']);
const KEY='test-key-not-real-0123456789';   // ليس مفتاحاً حقيقياً
const DEF='builtin-test-key-not-real-01';   // مكان مفتاح البرنامج المدمج في الاختبار (ليس حقيقياً)
const LEAKED=new Set();   // مفاتيح «أوقفتها Google لأنها منشورة»
let mode='ok';const reqs=[];
const ITEMS=[{name:'قاطع 16 أمبير',qty:10,unit:'قطعة',price:25000,total:250000,item:'قاطع 1 فاز 16 أمبير',unclear:false},
  {name:'بريزة شوكو',qty:20,unit:'',price:3500,total:70000,item:'بريزة أرضي (شوكو)',unclear:false},
  {name:'كبل 3×2.5',qty:100,unit:'متر',price:4000,total:400000,item:'كبل 3×2.5',unclear:false},
  {name:'لمبة ليد 9 واط',qty:50,unit:'',price:1500,total:70000,item:'لمبة ليد 9 واط',unclear:false},   // المجموع لا يساوي العدد × السعر
  {name:'شاسيه مفرد',qty:30,unit:'',price:1000,total:30000,item:'',unclear:true},
  {name:'محول ستلايت',qty:2,unit:'',price:12000,total:24000,item:'',unclear:false}];
async function gem(route){const r=route.request(),u=new URL(r.url()),cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
  if(r.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
  const k=r.headers()['x-goog-api-key'];reqs.push({path:u.pathname+u.search,method:r.method(),key:k,body:r.postData()});
  const J=(status,obj)=>route.fulfill({status,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify(obj)});
  if(LEAKED.has(k))return J(403,{error:{code:403,message:'Your API key was reported as leaked. Please use another API key.',status:'PERMISSION_DENIED'}});
  if(k!==KEY&&k!==DEF)return J(400,{error:{code:400,message:'API key not valid. Please pass a valid API key.',status:'INVALID_ARGUMENT',details:[{reason:'API_KEY_INVALID'}]}});
  if(u.pathname.endsWith('/models'))return J(200,{models:['gemini-2.5-flash','gemini-flash-latest','gemini-3.8-flash','gemini-flash-lite-latest','gemini-2.5-flash-lite','gemini-2.5-flash-preview-tts'].map(n=>({name:'models/'+n,supportedGenerationMethods:['generateContent','countTokens']}))
    .concat([{name:'models/text-embedding-004',supportedGenerationMethods:['embedContent']}])});
  const lite=/lite/.test(u.pathname);
  if(mode==='503full'&&!lite||mode==='503')return J(503,{error:{code:503,message:'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.',status:'UNAVAILABLE'}});
  if(mode==='404first'&&u.pathname.includes('/gemini-flash-latest:'))return J(404,{error:{code:404,message:'This model models/gemini-flash-latest is no longer available to new users.',status:'NOT_FOUND'}});
  if(mode==='429'||mode==='429first'&&u.pathname.includes('/gemini-flash-latest:'))return J(429,{error:{code:429,message:'Resource has been exhausted (e.g. check quota).',status:'RESOURCE_EXHAUSTED'}});
  if(mode==='free')return J(403,{error:{code:403,message:'The Gemini API free tier is not available for this project. To use the Gemini API, please set up billing to upgrade to the paid tier at https://aistudio.google.com/billing. For more information, see https://ai.google.dev/gemini-api/docs/troubleshooting#project-unavailable.',status:'PERMISSION_DENIED'}});
  if(mode==='geo')return J(400,{error:{code:400,message:'User location is not supported for the API use.',status:'FAILED_PRECONDITION'}});
  return J(200,{candidates:[{content:{role:'model',parts:[{text:JSON.stringify({items:ITEMS,invoice_total:844000})}]},finishReason:'STOP'}]})}
// المفتاح المحفوظ: في بيانات المحل (meta/ai)، ولا شيء في localStorage
const keyOf=q=>q.evaluate(()=>{const d=__T.S.remote[__T.AIP];return [d&&d.s?d.s.gk:null,localStorage.getItem('kh:gk')]});
const rowsOf=p=>p.$$eval('#sc-rows .sc-row',a=>a.map(d=>[d.querySelector('[data-f=n]').value,+d.querySelector('[data-f=q]').value,d.querySelector('[data-f=u]').value,+d.querySelector('[data-f=p]').value||0,
  (d.querySelector('[data-f=m]').selectedOptions[0]||{}).textContent.replace(/^✓ /,''),d.querySelector('[data-f=on]').checked]));
const waitSt=(p,re)=>p.waitForFunction(re=>{const s=document.querySelector('#sc-st');return s&&new RegExp(re).test(s.textContent)},re.source,{timeout:300000});
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());await ctx.route('https://generativelanguage.googleapis.com/**',gem);
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));await p.goto('http://127.0.0.1:8765/h.html');await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
await p.evaluate(()=>{const ops=[];let n=0;const at=Date.now();for(const [c,u,names,u2,f2] of __T.STARTER)for(const nm of names.split(';')){const id='s'+(n++);ops.push(['cat',id,{id,n:nm,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at}])}__T.putMany(ops,true)});
await p.evaluate(()=>{location.hash='#items'});await p.waitForTimeout(300);await p.evaluate(()=>__T.scanSheet());await p.waitForTimeout(200);
// أ) بلا مفتاح: الإعداد ظاهر مطويّاً، وصورة خط اليد لا تُقرأ فيُفتح الإعداد
chk('no key: setup shown folded',await p.$eval('#sc-ai',d=>[d.hidden,d.open]),[false,false]);
await p.setInputFiles('#sc-img input',SRV+'/hand1.png');await waitSt(p,/لم أستطع|قُرئت/);
chk('no key: unreadable, nothing added, setup opened',[await p.$$eval('#sc-rows .sc-row',a=>a.length),await p.$eval('#sc-ai',d=>d.open),/فعّل Gemini/.test(await p.$eval('#sc-st',e=>e.textContent))],[0,true,true]);
chk('no request to Gemini without a key',reqs.length,0);
await p.fill('#sc-ai .ai-k','wrong-key-0123456789abcdef');await p.click('#sc-ai .ai-save');await p.waitForFunction(()=>/غير صحيح/.test(document.querySelector('#sc-ai .ai-st').textContent));
chk('wrong key: refused, not saved',await keyOf(p),[null,null]);
// مفتاح ملصوق مع غيره: الرابط كاملاً، أو من محادثة بعلامات اتجاه خفية وتنصيص، أو بكلام حوله
chk('pasted with a link, hidden marks or words: the key is taken',await p.evaluate(k=>{const r='AQ.Ab12Cd34Ef56Gh78Ij90Kl12Mn34Op56Qr78St90Uv12';return [__T.aiPick('https://majid-apps.github.io/kahraba/?n=3#ai='+encodeURIComponent(k)),__T.aiPick('\u200f«'+k+'»\u200e.'),__T.aiPick(' مفتاحي:\n'+k+' '),
  __T.aiPick('\u2067'+r+'\u2069.'),__T.aiPick('المفتاح '+r+'، شكراً'),__T.aiPick('abc')].map(x=>x===k?'K':x===r?'R':x)},KEY),['K','K','K','R','R','abc']);
// مفتاح صحيح لكن Google أغلقت الطبقة المجانية لمشروعه: قائمة النماذج تعمل والقراءة لا، فلا يُحفظ وتظهر رسالة Google
mode='free';await p.fill('#sc-ai .ai-k',KEY);await p.click('#sc-ai .ai-save');await p.waitForFunction(()=>/لا تتيح الاستعمال المجاني/.test(document.querySelector('#sc-ai .ai-st').textContent));
chk('free tier closed: real test call fails, key not saved',[await keyOf(p),/billing/.test(await p.$eval('#sc-ai .ai-st',e=>e.textContent)),await p.$eval('#sc-ai',d=>d.hidden)],[[null,null],true,false]);mode='ok';
// ب) المفتاح الصحيح: يُحفظ، ويُختار النموذج، وتُقرأ الصورة نفسها من جديد بـGemini
await p.fill('#sc-ai .ai-k','  '+KEY+' ');await p.click('#sc-ai .ai-save');await waitSt(p,/قُرئت/);
chk('key saved with the shop data, model picked',await p.evaluate(()=>[__T.S.remote[__T.AIP].s.gk,localStorage.getItem('kh:gk'),JSON.parse(localStorage.getItem('kh:gm')).m,JSON.parse(localStorage.getItem('kh:gm')).l]),[KEY,null,'gemini-flash-latest',['gemini-flash-latest','gemini-3.8-flash','gemini-2.5-flash','gemini-flash-lite-latest','gemini-2.5-flash-lite']]);
chk('setup hidden after enabling',await p.$eval('#sc-ai',d=>d.hidden),true);
const rows=await rowsOf(p);info('rows',rows);
chk('rows from Gemini (matched, unclear and wrong-total unchecked)',rows,[['قاطع 16 أمبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true],['بريزة شوكو',20,'قطعة',3500,'بريزة أرضي (شوكو)',true],
  ['كبل 3×2.5',100,'متر',4000,'كبل 3×2.5',true],['لمبة ليد 9 واط',50,'قطعة',1500,'لمبة ليد 9 واط',false],['شاسيه مفرد',30,'قطعة',1000,'شاسيه مفرد',false],['محول ستلايت',2,'قطعة',12000,'➕ مادة جديدة · محولات وبطاريات',true]].map((r,i)=>i===5?[r[0],r[1],r[2],r[3],rows[5]&&rows[5][4],r[5]]:r));
chk('new item is offered as new',/^➕ مادة جديدة/.test(rows[5]&&rows[5][4]||''),true);
chk('two warnings shown',await p.$$eval('#sc-rows .sc-row .warn',a=>a.filter(x=>/غير واضحة/.test(x.textContent)).length),2);
const st=await p.$eval('#sc-st',e=>e.textContent);info('status',st);
chk('status: count, unclear, total mismatch',[/قُرئت 6 مواد/.test(st),/2 غير واضحة/.test(st),/مجموع المواد 849,000 ومجموع الفاتورة 844,000/.test(st)],[true,true,true]);
chk('photo not duplicated on re-read',await p.$$eval('#sc-pics img',a=>a.length),1);
const gen=reqs.filter(r=>r.method==='POST'&&/inline_data/.test(r.body||''));chk('one image call to the picked model',gen.map(r=>r.path),['/v1beta/models/gemini-flash-latest:generateContent']);
chk('key tested with a short text call before saving',reqs.some(r=>r.method==='POST'&&r.key===KEY&&!/inline_data/.test(r.body||'')),true);
const body=JSON.parse(gen[0].body);const parts=body.contents[0].parts;
chk('request: key header, jpeg image, json schema, shop items in prompt',[gen[0].key===KEY,parts[0].inline_data.mime_type,parts[0].inline_data.data.length>5000,body.generationConfig.responseMimeType,!!body.generationConfig.responseSchema.properties.items,
  /مواد المحل/.test(parts[1].text)&&parts[1].text.includes('قاطع 1 فاز 16 أمبير')],[true,'image/jpeg',true,'application/json',true,true]);
chk('image is real jpeg',await p.evaluate(d=>atob(d.slice(0,8)).charCodeAt(0)===0xFF&&atob(d.slice(0,8)).charCodeAt(1)===0xD8,parts[0].inline_data.data),true);
chk('editing an unclear row name checks it',await p.evaluate(async()=>{const d=document.querySelectorAll('#sc-rows .sc-row')[4],n=d.querySelector('[data-f=n]');n.value='شاسيه مفرد';n.dispatchEvent(new Event('change',{bubbles:true}));
  await new Promise(r=>setTimeout(r,50));return document.querySelectorAll('#sc-rows .sc-row')[4].querySelector('[data-f=on]').checked}),true);
chk('key is not in the backup',await p.evaluate(k=>__T.backupData().includes(k),KEY),false);
// يبقى بعد إعادة فتح البرنامج (محفوظ على الجهاز مع بيانات المحل)
chk('key kept after reopening the app',await (async()=>{const q=await ctx.newPage();await q.goto('http://127.0.0.1:8765/h.html');await q.waitForFunction(()=>window.__T&&__T.S.mode==='local');const k=[await keyOf(q),await q.evaluate(()=>__T.aiKey())];await q.close();return k})(),[[KEY,null],KEY]);
await p.screenshot({path:D+'test/t23-ai.png'});
const clear=()=>p.evaluate(()=>{const s=window.__T.SC;s.rows.forEach(r=>r.del=1);document.querySelector('#sc-rows').innerHTML=''});
const posts=n0=>reqs.slice(n0).filter(r=>r.method==='POST').map(r=>r.path.replace(/^\/v1beta\/models\/|:generateContent$/g,''));
// ج) انتهى حدّ النموذج الأول: يُقرأ بالنموذج التالي دون أن يشعر
{mode='429first';const n0=reqs.length;await clear();await p.setInputFiles('#sc-img input',SRV+'/hand2.png');await waitSt(p,/قُرئت|لم أستطع/);
 chk('first model out of quota: next model reads it',[posts(n0),(await rowsOf(p)).length,/فقُرئت على الجهاز/.test(await p.$eval('#sc-st',e=>e.textContent))],[['gemini-flash-latest','gemini-3.8-flash'],6,false])}
// كل نماذج Flash مزدحمة (503): يُقرأ بـFlash-Lite رابعاً
{mode='503full';const n0=reqs.length;await clear();await p.setInputFiles('#sc-img input',SRV+'/hand2.png');await waitSt(p,/قُرئت|لم أستطع/);
 chk('all Flash busy: Lite reads it (4th try)',[posts(n0),(await rowsOf(p)).length],[['gemini-flash-latest','gemini-3.8-flash','gemini-2.5-flash','gemini-flash-lite-latest'],6])}
// نموذج سُحب (404 «no longer available»): تُحدَّث القائمة ويُجرَّب التالي
{mode='404first';const n0=reqs.length;await clear();await p.setInputFiles('#sc-img input',SRV+'/hand2.png');await waitSt(p,/قُرئت|لم أستطع/);
 chk('withdrawn model: list refreshed, next model reads it',[posts(n0),reqs.slice(n0).some(r=>r.method==='GET'&&/\/models\?/.test(r.path)),(await rowsOf(p)).length],[['gemini-flash-latest','gemini-3.8-flash'],true,6])}
// د) خطأ من Gemini: يعود إلى القراءة على الجهاز ويقول السبب (الحد في كل النماذج، أو الموقع فلا يُجرَّب غيره)
for(const [m,re,name,tries] of [['429',/انتهى الحد المسموح/,'quota',['gemini-flash-latest','gemini-3.8-flash','gemini-2.5-flash','gemini-flash-lite-latest','gemini-2.5-flash-lite']],['geo',/غير متاح من موقعك/,'location',['gemini-flash-latest']],['free',/لا تتيح الاستعمال المجاني/,'free tier closed',['gemini-flash-latest']]]){mode=m;const n0=reqs.length;
  await clear();await p.setInputFiles('#sc-img input',SRV+'/inv2.png');await waitSt(p,/قُرئت|لم أستطع/);const s2=await p.$eval('#sc-st',e=>e.textContent);info(name+' status',s2);
  chk(name+': reason shown, read on the device instead',[re.test(s2),/فقُرئت على الجهاز/.test(s2),(await rowsOf(p)).filter(x=>x[5]).length],[true,true,3]);chk(name+': models tried',posts(n0),tries)}
mode='ok';
// هـ) الإعدادات: الحالة وإزالة المفتاح
await p.click('#modals .modal [data-x]');await p.evaluate(()=>{location.hash='#settings'});await p.waitForTimeout(500);
// مفتاح رفضته Google (الطبقة المجانية مغلقة) يُترك يوماً: الإعدادات تقول السبب، وبعد يوم يُجرَّب من جديد
chk('refused key set aside for a day: settings say why',await p.$eval('#ai',e=>[/^✓/.test(e.querySelector('.ai-h').textContent),/لا تتيح الاستعمال المجاني/.test(e.querySelector('.ai-st').textContent),!!e.querySelector('.ai-del')]),[false,true,true]);
await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('kh:gbad'));for(const x in d)d[x].t-=2*864e5;localStorage.setItem('kh:gbad',JSON.stringify(d));location.hash='#home'});await p.waitForTimeout(300);
await p.evaluate(()=>{location.hash='#settings'});await p.waitForTimeout(500);
chk('settings: section shows enabled',await p.$eval('#ai',e=>[e.hidden,/^✓/.test(e.querySelector('.ai-h').textContent)]),[false,true]);
await p.click('#ai .ai-del');chk('settings: key removed',[await keyOf(p),await p.evaluate(()=>localStorage.getItem('kh:gm')),/لقراءة المكتوبة بخط اليد/.test(await p.$eval('#ai .ai-h',e=>e.textContent))],[[null,null],null,true]);
// الرابط المباشر #ai: الإعدادات عند قسم Gemini وخانة المفتاح جاهزة للصق (من داخل البرنامج، وعند فتحه بالرابط)
const atAi=q=>q.evaluate(()=>{const e=document.querySelector('#ai'),r=e.getBoundingClientRect(),t=document.querySelector('.top').getBoundingClientRect();
  return [location.hash,!e.hidden,r.top>=t.bottom-1&&r.top<innerHeight-100,!!document.activeElement&&document.activeElement.classList.contains('ai-k')]});
await p.evaluate(()=>{location.hash='#home'});await p.waitForTimeout(400);await p.evaluate(()=>{location.hash='#ai'});await p.waitForTimeout(600);
chk('direct link #ai: Gemini section in view, key box focused',await atAi(p),['#ai',true,true,true]);
{const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push('p2: '+e.message));await p2.goto('http://127.0.0.1:8765/h.html#ai');await p2.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p2.waitForTimeout(900);
 chk('app opened by the #ai link',await atAi(p2),['#ai',true,true,true]);await p2.close()}
mode='429';await p.fill('#ai .ai-k',KEY);await p.click('#ai .ai-save');await p.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
chk('settings: key saved again (out of quota today: saved with a note)',[(await keyOf(p))[0],/انتهى حد اليوم/.test(await p.$eval('#ai .ai-st',e=>e.textContent))],[KEY,true]);
await p.click('#ai .ai-del');mode='503';await p.fill('#ai .ai-k',KEY);await p.click('#ai .ai-save');await p.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
chk('settings: all models busy: key still saved with a note',[(await keyOf(p))[0],/مزدحم/.test(await p.$eval('#ai .ai-st',e=>e.textContent))],[KEY,true]);mode='ok';
// سطر بلا سعر بين أسطر مسعّرة لا يُحدَّد (قراءة حقيقية لصورة مائلة أزاحت الأسعار سطراً)؛ وفاتورة بلا أسعار كلها تبقى محددة
chk('priceless line among priced lines unchecked',await p.evaluate(()=>[__T.aiRows([{name:'قاطع 16 أمبير',qty:10,price:0,total:0,unclear:false},{name:'بريزة شوكو',qty:20,price:3500,total:70000,unclear:false}]).map(r=>[r.on,r.weak]),
  __T.aiRows([{name:'قاطع 16 أمبير',qty:10,price:0,total:0,unclear:false},{name:'بريزة شوكو',qty:20,price:0,total:0,unclear:false}]).map(r=>[r.on,r.weak])]),[[[false,true],[true,false]],[[true,false],[true,false]]]);
// رابط فيه المفتاح #ai=…: يُحذف من العنوان، ويُسأل قبل الحفظ، ويُجرَّب ثم يُحفظ؛ و«رجوع» لا يحفظ شيئاً
await p.evaluate(async()=>{__T.aiSet(null);await new Promise(r=>setTimeout(r,400))});
{const p3=await ctx.newPage();p3.on('pageerror',e=>errs.push('p3: '+e.message));await p3.goto('http://127.0.0.1:8765/h.html#ai='+encodeURIComponent(KEY));await p3.waitForFunction(()=>window.__T&&__T.S.mode==='local');
 await p3.waitForSelector('#modals [data-ok]');const q=await p3.$eval('#modals .modal',e=>e.textContent);
 chk('key link: address cleaned, asks with the last 4 chars only',[await p3.evaluate(()=>location.hash),await p3.evaluate(k=>location.href.includes(k),KEY),q.includes(KEY.slice(-4))&&!q.includes(KEY)],['#ai',false,true]);
 await p3.click('#modals [data-ok]');await p3.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
 chk('key link: tested and saved',[(await keyOf(p3))[0],await p3.$eval('#ai .ai-k',e=>e.value)],[KEY,'']);
 await p3.evaluate(()=>{location.hash='#ai=other-key-0123456789abcdef'});await p3.waitForSelector('#modals [data-ok]');await p3.click('#modals [data-x]');await p3.waitForTimeout(300);
 chk('key link declined: nothing saved, box empty',[(await keyOf(p3))[0],await p3.$eval('#ai .ai-k',e=>e.value),await p3.evaluate(()=>location.hash)],[KEY,'','#ai']);await p3.close()}
// مفتاح حُفظ على الجهاز قبل هذا الإصدار (localStorage): يُنقل إلى بيانات المحل عند الفتح ويعمل
await p.evaluate(async()=>{__T.aiSet(null);await new Promise(r=>setTimeout(r,400))});
{const p4=await ctx.newPage();p4.on('pageerror',e=>errs.push('p4: '+e.message));await p4.addInitScript(k=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('kh:gk',JSON.stringify(k))}},KEY);
 await p4.goto('http://127.0.0.1:8765/h.html#settings');await p4.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p4.waitForTimeout(500);
 chk('old device key moved into the shop data',[await keyOf(p4),await p4.evaluate(()=>__T.aiKey()),/^✓/.test(await p4.$eval('#ai .ai-h',e=>e.textContent))],[[KEY,null],KEY,true]);await p4.close()}
// ترتيب النماذج من قائمة مفتاح حقيقي (12/2026)
chk('model order from a real key list',await p.evaluate(()=>__T.aiOrder(['gemini-2.5-flash-preview-tts','gemini-flash-latest','gemini-flash-lite-latest','gemini-2.5-flash','gemini-2.5-flash-lite','gemini-2.5-flash-image','gemini-3-flash-preview','gemini-3.1-flash-lite-preview','gemini-3.1-flash-lite','gemini-3.1-flash-image-preview','gemini-3.1-flash-image','gemini-3.1-flash-lite-image','gemini-3.5-flash','gemini-3.5-flash-lite','gemini-omni-flash-preview','gemini-omni-1.1-flash','gemini-omni-1.2-flash','gemini-3.6-flash','gemini-3.7-flash','gemini-3.8-flash','gemini-3.1-flash-tts-preview','gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts','gemini-3-pro-preview','gemma-3-27b-it'])),
  ['gemini-flash-latest','gemini-3.8-flash','gemini-3.7-flash','gemini-flash-lite-latest','gemini-3.6-flash','gemini-3.5-flash','gemini-2.5-flash','gemini-3-flash-preview']);
// جوال جديد لم يفتح البرنامج قبلاً: رابط المفتاح لا يضيع خلف سؤال «من يستعمل هذا الجوال؟»
{const c2=await b.newContext({viewport:{width:390,height:844}});await c2.route(/fonts\.g|majid\.cfd/,r=>r.abort());await c2.route('https://generativelanguage.googleapis.com/**',gem);
 const p5=await c2.newPage();p5.on('pageerror',e=>errs.push('p5: '+e.message));await p5.goto('http://127.0.0.1:8765/h.html#ai='+encodeURIComponent(KEY));
 await p5.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p5.waitForSelector('#modals [data-ok]');
 chk('fresh phone: key link skips the role question and asks to save',[await p5.evaluate(()=>!!document.querySelector('.role-pick')),/حفظ مفتاح Gemini/.test(await p5.$eval('#modals .modal',e=>e.textContent))],[false,true]);
 await p5.click('#modals [data-ok]');await p5.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
 chk('fresh phone: key saved, phone set up as the shop',[(await keyOf(p5))[0],await p5.evaluate(()=>localStorage.getItem('kh:role')),await p5.evaluate(()=>location.hash)],[KEY,'"shop"','#ai']);
 await p5.screenshot({path:D+'test/t23-fresh.png'});await c2.close()}
// جوال اختير له «ورشة أو زبون» (أو ضُغط ذلك خطأً): رابط المفتاح يجعله جوال المحل ويحفظ المفتاح، فلا حاجة لتصفيره
{const c3=await b.newContext({viewport:{width:390,height:844}});await c3.route(/fonts\.g|majid\.cfd/,r=>r.abort());await c3.route('https://generativelanguage.googleapis.com/**',gem);
 const p6=await c3.newPage();p6.on('pageerror',e=>errs.push('p6: '+e.message));await p6.addInitScript(()=>{if(!sessionStorage.getItem('r')){sessionStorage.setItem('r','1');localStorage.setItem('kh:role','"buyer"')}});
 await p6.goto('http://127.0.0.1:8765/h.html');await p6.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p6.waitForTimeout(300);
 chk('buyer phone shows the order screen',await p6.evaluate(()=>location.hash),'#order');
 await p6.goto('http://127.0.0.1:8765/h.html?n=2#ai='+encodeURIComponent(KEY));await p6.waitForFunction(()=>window.__T&&__T.S.mode==='local');await p6.waitForSelector('#modals [data-ok]');
 await p6.click('#modals [data-ok]');await p6.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
 chk('buyer phone: key link makes it the shop phone and saves the key',[(await keyOf(p6))[0],await p6.evaluate(()=>localStorage.getItem('kh:role')),await p6.evaluate(()=>location.search+location.hash)],[KEY,'"shop"','?n=2#ai']);
 chk('settings footer shows the version',await p6.evaluate(()=>/الإصدار \d{1,2}\/\d{1,2} \d\d:\d\d/.test(document.querySelector('#main').textContent)),true);await c3.close()}
// و) مفتاح البرنامج المدمج (في الاختبار المفتاح الوهمي DEF مكانه): يقرأ بلا إدخال، ومفتاح المحل يغلبه،
// والمفتاح الذي أوقفته Google لأنه منشور يُترك يوماً ويُقرأ بالآخر، أو تُفتح خانة مفتاح جديد وفيها السبب
chk('real page carries the built-in key slot; test copies are blank',[KEYRE.test(fs.readFileSync(D+'pwa/index.html','utf8')),/AI_DEF=\{k:''\}/.test(fs.readFileSync(D+'test/harness.html','utf8')),/AI_DEF=\{k:''\}/.test(fs.readFileSync(SRV+'/index.html','utf8'))],[true,true,true]);
{const c4=await b.newContext({viewport:{width:390,height:844}});await c4.route(/fonts\.g|majid\.cfd/,r=>r.abort());await c4.route('https://generativelanguage.googleapis.com/**',gem);
 const q=await c4.newPage();q.on('pageerror',e=>errs.push('q: '+e.message));await q.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));
 await q.goto('http://127.0.0.1:8765/h.html');await q.waitForFunction(()=>window.__T&&__T.S.mode==='local');
 await q.evaluate(k=>{__T.AI_DEF.k=k;const ops=[];let n=0;const at=Date.now();for(const [c,u,names,u2,f2] of __T.STARTER)for(const nm of names.split(';')){const id='s'+(n++);ops.push(['cat',id,{id,n:nm,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at}])}__T.putMany(ops,true)},DEF);
 const view=async v=>{await q.evaluate(v=>{location.hash='#'+v},v);await q.waitForTimeout(400)};
 const sheet=async()=>{await view('items');await q.evaluate(()=>__T.scanSheet());await q.waitForTimeout(200)};
 const scan=async f=>{const n0=reqs.length;await q.setInputFiles('#sc-img input',SRV+'/'+f);await q.waitForFunction(()=>{const s=document.querySelector('#sc-st');return s&&/قُرئت|لم أستطع/.test(s.textContent)},null,{timeout:300000});
   return {keys:[...new Set(reqs.slice(n0).map(r=>r.key))],st:await q.$eval('#sc-st',e=>e.textContent),rows:await q.$$eval('#sc-rows .sc-row',a=>a.length)}};
 const close=()=>q.click('#modals .modal [data-x]');
 // 1) بلا أي إدخال: مفعّلة بمفتاح البرنامج، وخانة المفتاح الخاص مطويّة، وتُقرأ المكتوبة بخط اليد
 await view('settings');
 chk('built-in: enabled without entering a key',await q.evaluate(()=>{const e=document.querySelector('#ai');return [__T.aiKey()===__T.AI_DEF.k,__T.aiOwn(),/^✓/.test(e.querySelector('.ai-h').textContent),/مفعّلة بمفتاح البرنامج/.test(e.querySelector('.ai-st').textContent),!!e.querySelector('.ai-del'),e.querySelector('.ai-more').open]}),[true,'',true,true,false,false]);
 await q.screenshot({path:D+'test/t23-builtin.png'});
 await sheet();chk('built-in: handwriting setup hidden in the sheet',await q.$eval('#sc-ai',d=>d.hidden),true);
 {const r=await scan('hand1.png');chk('built-in: handwritten invoice read with the built-in key',[r.keys,r.rows,/فقُرئت على الجهاز/.test(r.st)],[[DEF],6,false])}await close();
 // 2) مفتاح المحل يغلب مفتاح البرنامج
 await view('settings');await q.click('#ai .ai-more summary');await q.fill('#ai .ai-k',KEY);await q.click('#ai .ai-save');await q.waitForFunction(()=>/يعمل/.test(document.querySelector('#ai .ai-st').textContent));
 chk('own key saved, used instead of the built-in',await q.evaluate(()=>[__T.aiOwn(),__T.aiKey()]),[KEY,KEY]);
 await sheet();{const r=await scan('hand1.png');chk('own key: reading uses it',[r.keys,r.rows],[[KEY],6])}await close();
 // 3) إزالة مفتاح المحل: تعود القراءة بمفتاح البرنامج
 await view('settings');await q.click('#ai .ai-del');
 chk('own key removed: back to the built-in key',await q.evaluate(()=>[__T.aiOwn(),__T.aiKey()===__T.AI_DEF.k,/تعود القراءة بمفتاح البرنامج/.test(document.querySelector('#ai .ai-st').textContent),/^✓/.test(document.querySelector('#ai .ai-h').textContent)]),['',true,true,true]);
 // 4) أوقفت Google مفتاح البرنامج لأنه منشور: يُقرأ على الجهاز، ويُقال السبب، وتُفتح خانة مفتاح جديد
 LEAKED.add(DEF);await sheet();
 {const r=await scan('inv2.png');info('leaked built-in status',r.st);
  chk('built-in key leaked: reason shown, read on the device',[/أوقفت Google مفتاح البرنامج لأنه منشور/.test(r.st),/فقُرئت على الجهاز/.test(r.st),r.rows>=3,r.keys],[true,true,true,[DEF]]);
  chk('built-in key leaked: new-key box opened with the reason',await q.$eval('#sc-ai',d=>[d.hidden,d.open,/أوقفت Google مفتاح البرنامج/.test(d.querySelector('.ai-st').textContent),d.querySelector('.ai-k').offsetParent!==null]),[false,true,true,true])}
 await q.screenshot({path:D+'test/t23-leaked.png'});await close();
 chk('leaked built-in: set aside for a day',await q.evaluate(()=>[__T.aiKey(),!!__T.aiBad(__T.AI_DEF.k)]),['',true]);
 await sheet();chk('leaked built-in: sheet shows the new-key box',await q.$eval('#sc-ai',d=>[d.hidden,/أوقفت Google مفتاح البرنامج/.test(d.querySelector('.ai-st').textContent)]),[false,true]);
 {const r=await scan('inv2.png');chk('leaked built-in: next reading on the device, no call to Google',[r.keys,r.rows>=3],[[],true])}
 // 5) مفتاح جديد من الخانة نفسها: يُحفظ ويُقرأ به
 await q.fill('#sc-ai .ai-k',KEY);await q.click('#sc-ai .ai-save');await q.waitForFunction(()=>document.querySelector('#sc-ai').hidden);
 chk('new key from the box: saved and used',await q.evaluate(()=>[__T.aiOwn(),__T.aiKey()]),[KEY,KEY]);await close();
 // 6) مفتاح المحل أوقفته Google ومفتاح البرنامج يعمل: تُقرأ الفاتورة نفسها بمفتاح البرنامج فوراً
 LEAKED.clear();LEAKED.add(KEY);await q.evaluate(()=>localStorage.removeItem('kh:gbad'));
 await sheet();{const r=await scan('hand1.png');chk('own key leaked: same reading retried with the built-in key',[r.keys,r.rows,/فقُرئت على الجهاز/.test(r.st)],[[KEY,DEF],6,false])}
 await close();await view('settings');
 chk('own key leaked: settings say why, reading uses the built-in',await q.evaluate(()=>{const e=document.querySelector('#ai'),t=e.querySelector('.ai-st').textContent;return [__T.aiKey()===__T.AI_DEF.k,/أوقفت Google هذا المفتاح لأنه منشور/.test(t),/القراءة الآن بمفتاح البرنامج/.test(t),!!e.querySelector('.ai-del'),/^✓/.test(e.querySelector('.ai-h').textContent)]}),[true,true,true,true,true]);
 // 7) بعد يوم يُجرَّب المفتاح المرفوض من جديد
 await q.evaluate(()=>{const d=JSON.parse(localStorage.getItem('kh:gbad'));for(const x in d)d[x].t-=864e5+1000;localStorage.setItem('kh:gbad',JSON.stringify(d))});
 chk('a day later the refused key is tried again',await q.evaluate(()=>[__T.aiKey(),__T.aiBad(__T.aiOwn())]),[KEY,null]);
 await c4.close();LEAKED.clear()}
chk('no real key ever sent',reqs.every(r=>!/^(AQ\.|AIza)/.test(r.key||'')),true);
chk('no horizontal overflow (settings)',await p.evaluate(()=>document.documentElement.scrollWidth<=390),true);
await p.screenshot({path:D+'test/t23-settings.png',fullPage:false});
chk('only mocked Google calls',reqs.every(r=>r.path.startsWith('/v1beta/models')),true);
chk('no page errors',errs,[]);
await ctx.close();
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:r[0]==='INFO'?'\n   '+r[2].slice(0,900):'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close();srv.kill()})();
