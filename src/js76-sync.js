/* ---------- المزامنة بين أجهزة المحل على سيرفر الدليل، مشفّرة على الجهاز ----------
   رمز سرّي (32 بايت) يُولد على أول جهاز ويُنقل إلى غيره برابط #sync=… لا يغادر أجهزة المحل.
   منه يُشتق رمز دخول للسيرفر (kahraba-auth) ومفتاح AES-GCM للتشفير (kahraba-enc)، فالسيرفر لا يستطيع فك البيانات.
   كل سجل [path, f, k, قيمة مشفّرة, وقت التعديل]؛ الأحدث يفوز، والسحب بما تغيّر بعد آخر رقم rev. */
const SY_URL='https://dalil-hama.majid.cfd/rest/v1/rpc/',SY_BATCH=400,SYK='sync';
const SY={on:false,secret:'',auth:'',key:null,since:0,out:[],merge:false,busy:false,again:false,err:'',retry:0,last:0,ok:null,prog:'',tm:0,join:'',badDec:0};
const syState=()=>SY.on?{v:1,secret:SY.secret,since:SY.since,out:SY.out,last:SY.last,merge:SY.merge}:null;
const b64u=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const ub64u=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const TE=new TextEncoder(),TD=new TextDecoder();
const syCan=()=>S.mode!=='cloud'&&!!(window.crypto&&crypto.subtle&&window.fetch);
async function syDerive(secret){const h=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode(s)));
  return {auth:b64u(await h('kahraba-auth:'+secret)),key:await crypto.subtle.importKey('raw',await h('kahraba-enc:'+secret),{name:'AES-GCM'},false,['encrypt','decrypt'])}}
/* المفتاح جزء من التشفير (additionalData): لا تنتقل قيمة سجل إلى سجل آخر */
const syAd=o=>TE.encode(o[0]+'\n'+o[1]+'\n'+o[2]);
async function syEnc(o){const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:syAd(o)},SY.key,TE.encode(JSON.stringify(o[3]??null))));
  const a=new Uint8Array(12+ct.length);a.set(iv);a.set(ct,12);return b64u(a)}
async function syDec(r){const a=ub64u(r[3]);return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.subarray(0,12),additionalData:syAd(r)},SY.key,a.subarray(12))))}
async function syCall(fn,args){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),30000);let r;
  try{r=await fetch(SY_URL+fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(args),cache:'no-store',signal:ac.signal})}
  catch(e){throw {code:'net'}}finally{clearTimeout(t)}
  if(r.status===404)throw {code:'missing'};if(!r.ok)throw {code:'http'+r.status};
  let j;try{j=await r.json()}catch(e){throw {code:'net'}}if(j&&j.err)throw {code:j.err};return j}
/* هل السيرفر يقدّم المزامنة؟ (يظهر قسمها في الإعدادات عند النجاح فقط) */
/* يُحفظ الجواب (نعم دائماً، ولا لست ساعات) فلا يُسأل السيرفر عند كل فتح؛ وفتح الإعدادات يسأله من جديد (force) مرة في الجلسة،
   فيظهر القسم فور تفعيل السيرفر ولو حُفظ «لا» قبله */
async function syProbe(force){if(SY.on)return true;if(!syCan())return SY.ok;
  if(!force){if(SY.ok!==null)return SY.ok;
    const c=LS.get('kh:syok',null);if(c&&(c.ok===true||c.ok===false&&Date.now()-c.at<216e5)){SY.ok=c.ok;return SY.ok}}
  try{await syCall('kh_hello',{});SY.ok=true}catch(e){if(e.code==='missing'||/^http/.test(e.code))SY.ok=false}
  if(SY.ok!==null)LS.set('kh:syok',{ok:SY.ok,at:Date.now()});return SY.ok}
const syId=o=>o[0]+'\n'+o[1]+'\n'+o[2];
function syAll(t){const a=[];for(const p in S.remote){const d=S.remote[p];if(!d)continue;for(const f in d)for(const k in d[f]||{})a.push([p,f,k,d[f][k],t])}return a}
function syCompact(a){const m=new Map();for(const o of a){const id=syId(o);m.delete(id);m.set(id,o)}return [...m.values()]}
const syRecs=()=>{let n=0;for(const p in S.remote){const d=S.remote[p];if(d)for(const f in d)n+=Object.keys(d[f]||{}).length}return n};
let syKT=0;const syKick=()=>{if(!SY.on)return;clearTimeout(syKT);syKT=setTimeout(sySync,1200)};
const arN=(n,w)=>n===1?w[0]:n===2?w[1]:n<=10?`${n} ${w[2]}`:`${n} ${w[3]}`;
const syAgo=t=>{const s=Math.max(0,Math.round((Date.now()-t)/1000));if(s<60)return 'الآن';const m=Math.round(s/60);if(m<60)return 'قبل '+arN(m,['دقيقة','دقيقتين','دقائق','دقيقة']);
  const h=Math.round(m/60);if(h<24)return 'قبل '+arN(h,['ساعة','ساعتين','ساعات','ساعة']);return 'قبل '+arN(Math.round(h/24),['يوم','يومين','أيام','يوماً'])};
const syErrTxt=c=>({net:'لا اتصال بالإنترنت',rate:'السيرفر مشغول، تُعاد المحاولة',full:'امتلأت مساحة المحل على السيرفر',missing:'المزامنة غير متاحة على السيرفر',shops:'السيرفر ممتلئ'})[c]||'تعذّر الاتصال بالسيرفر';

async function sySync(){if(!SY.on)return;if(SY.busy){SY.again=true;return}
  SY.busy=true;SY.again=false;clearTimeout(SY.tm);syncBadge();let changed=false;
  try{
    if(SY.merge){const keys=new Set();let since=0;
      for(let more=true;more;){const r=await syCall('kh_pull',{p_key:SY.auth,p_since:since});
        const got=[];for(const x of r.r){keys.add(syId(x));let v;try{v=await syDec(x)}catch(e){SY.badDec++;continue}got.push({path:x[0],f:x[1],k:x[2],v})}if(got.length){applyOps(S.remote,got);changed=true}
        since=r.rev;more=!!r.more;if(more){SY.prog=`تنزيل البيانات (${fmt(keys.size)} سجل)`;syncBadge()}}
      SY.out=syAll(0).filter(o=>!keys.has(syId(o))).concat(SY.out);SY.since=since;SY.merge=false;saveLocal()}
    const total=SY.out.length;
    while(SY.out.length){SY.out=syCompact(SY.out);
      // رأس إقفال السنة (meta/yr) في دفعة وحده: ما قبله من أرصدة الإقفال يصل الأجهزة الأخرى قبله، وما بعده (حذف الحركات) بعده
      let n=Math.min(SY_BATCH,SY.out.length);const hi=SY.out.findIndex((o,i)=>i<n&&o[0]==='meta/yr');if(hi>=0)n=hi||1;const b=SY.out.slice(0,n);
      if(total>SY_BATCH){SY.prog=`رفع البيانات ${Math.min(99,Math.round((total-SY.out.length)/total*100))}%`;syncBadge()}
      const ops=[];for(const o of b)ops.push([o[0],o[1],o[2],await syEnc(o),o[4]]);
      const r=await syCall('kh_push',{p_key:SY.auth,p_ops:ops});
      if(r.bad&&r.bad.length){const d=r.bad.map(i=>b[i]).filter(Boolean).map(o=>({path:o[0],f:o[1],k:o[2],v:o[3]}));S.dead.push(...d);LS.set(DEADK,S.dead);toast(`${d.length} عملية لم يقبلها السيرفر؛ نسختها في الإعدادات`,'bad')}
      for(const x of r.lost||[]){try{applyOp(S.remote,{path:x[0],f:x[1],k:x[2],v:await syDec(x)});changed=true}catch(e){SY.badDec++}}
      if(r.prev<=SY.since)SY.since=r.rev;
      SY.out.splice(0,b.length);saveLocal()}
    for(let more=true,got=0;more;){const r=await syCall('kh_pull',{p_key:SY.auth,p_since:SY.since});
      if(r.r.length){const pend=new Set(SY.out.map(syId));
        const ops=[];for(const x of r.r){if(pend.has(syId(x)))continue;let v;try{v=await syDec(x)}catch(e){SY.badDec++;continue}ops.push({path:x[0],f:x[1],k:x[2],v})}if(ops.length){applyOps(S.remote,ops);changed=true}
        got+=r.r.length;if(r.more){SY.prog=`تنزيل البيانات (${fmt(got)} سجل)`;syncBadge()}}
      SY.since=r.rev;more=!!r.more;saveLocal()}
    SY.err='';SY.retry=0;SY.last=Date.now();saveLocal()}
  catch(e){const c=(e&&e.code)||'net';SY.err=c;
    if(c==='none'){syOff();toast('أُوقفت المزامنة من جهاز آخر؛ البيانات باقية على هذا الجهاز','bad')}
    else if(c==='missing')SY.ok=false;
    else if(c==='full')toast(syErrTxt(c)+'؛ تواصل مع مطوّر البرنامج','bad');
    if(SY.on){SY.retry=Math.min(SY.retry+1,6);SY.tm=setTimeout(sySync,[5,10,20,40,60,120][SY.retry-1]*1000)}}
  finally{SY.busy=false;SY.prog='';if(changed)rebuild(true);syncBadge();if(ui.view==='settings'&&!ui.ed)syPanel();if(SY.again&&SY.on)setTimeout(sySync,0)}}

/* how: up = أول جهاز يرفع كل شيء، merge = جوال عنده بيانات ينضم (بيانات المحل تغلب)، none = لا شيء محلي إلا مفتاح Gemini (بوقت 0 فمفتاح المحل يغلبه) */
async function syOn(secret,how){const d=await syDerive(secret);
  Object.assign(SY,{on:true,secret,auth:d.auth,key:d.key,since:0,err:'',retry:0,last:0,ok:true,out:how==='merge'?[]:syAll(0),merge:how==='merge'});
  await saveLocal();syncBadge();sySync()}
function syOff(){clearTimeout(SY.tm);clearTimeout(syKT);Object.assign(SY,{on:false,secret:'',auth:'',key:null,since:0,out:[],merge:false,err:'',retry:0,last:0});saveLocal();syncBadge();if(ui.view==='settings')render()}
async function syLoad(st){if(!st||typeof st.secret!=='string'||!syCan())return;
  try{const d=await syDerive(st.secret);Object.assign(SY,{on:true,ok:true,secret:st.secret,auth:d.auth,key:d.key,since:+st.since||0,out:Array.isArray(st.out)?st.out:[],last:+st.last||0,merge:!!st.merge})}catch(e){return}
  syncBadge();sySync()}
setInterval(()=>{if(SY.on&&!document.hidden&&!SY.busy&&Date.now()-SY.last>40000&&!SY.tm)sySync()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SY.on)sySync()});
addEventListener('online',()=>{if(SY.on)sySync()});

/* ---------- الواجهة: قسم في الإعدادات + الربط برابط ---------- */
const syLinkUrl=()=>APP_URL+'#sync='+SY.secret;
function syPanelHtml(){
  if(!SY.on&&(SY.ok!==true||!syCan()))return '';   // يظهر القسم حين يجيب السيرفر فقط
  if(!SY.on)return `<h2>المزامنة بين الأجهزة</h2><p class="mute" style="margin-top:0">احفظ بيانات المحل على السيرفر واعمل عليها من أكثر من جوال معاً: كل فاتورة أو تعديل على جوال يصل إلى الآخر. تُشفَّر البيانات على جوالك قبل إرسالها، فلا يقرؤها أحد غير أجهزتك. وإن ضاع الجوال تبقى بياناتك.</p>
    <div class="row"><button type="button" class="btn pri" data-act="syStart">تشغيل المزامنة</button></div><p class="mute" style="font-size:13px;margin-bottom:0">عندك رابط ربط من جوال المحل الآخر؟ افتحه على هذا الجوال.</p>`;
  const st=SY.busy?(SY.prog||'جارٍ المزامنة…'):SY.err?`<span class="neg">${esc(syErrTxt(SY.err))}</span>`:SY.last?'متزامن · آخر مزامنة '+esc(syAgo(SY.last)):'متزامن';
  return `<h2>المزامنة بين الأجهزة <small class="pos" style="font-size:14px">● تعمل</small></h2>
    <p style="margin-top:0">${st}${SY.out.length?` · ${fmt(SY.out.length)} تعديل بانتظار الإرسال`:''}</p>
    <div class="row"><button type="button" class="btn pri" data-act="syLink">ربط جوال آخر</button><button type="button" class="btn" data-act="syNow">مزامنة الآن</button></div>
    <details style="margin-top:10px"><summary class="mute">خيارات أخرى</summary><div class="row" style="margin-top:8px"><button type="button" class="btn" data-act="syStop">إيقاف المزامنة على هذا الجوال</button><button type="button" class="btn dark" data-act="syDrop">حذف بيانات المحل من السيرفر</button></div></details>`}
function syPanel(){const el=$('#sy');if(!el)return;const h=syPanelHtml();el.hidden=!h;el.innerHTML=h;
  if(!SY.on&&SY.ok!==true&&!SY.probing&&syCan()&&(SY.ok===null||!SY.fresh)){SY.fresh=SY.probing=1;
    syProbe(true).then(ok=>{SY.probing=0;if(ok)syPanel()},()=>{SY.probing=0})}}
function syLinkModal(first){const url=syLinkUrl(),msg=`رابط ربط جوال آخر ببيانات ${M.set.name||DEF.name} (لا ترسله لأحد):\n${url}`;
  const m=modal(first?'تعمل المزامنة الآن':'ربط جوال آخر',`${first?'<p style="margin-top:0">تُرفع بيانات المحل الآن مشفّرة. لتعمل من جوال آخر افتح عليه هذا الرابط:</p>':'<p style="margin-top:0">افتح هذا الرابط على الجوال الآخر فتصله بيانات المحل كلها وتبقى متزامنة:</p>'}
    <p dir="ltr" style="text-align:left;word-break:break-all;white-space:normal;user-select:all;background:var(--pan2);padding:8px 10px;border-radius:10px;font-size:13px">${esc(url)}</p>
    <p class="neg" style="font-size:14px">⚠️ من يفتح هذا الرابط يرى بيانات المحل ويعدّلها. أرسله لنفسك فقط (إلى جوالك الآخر).</p>
    <div class="row"><a class="btn pri" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">إرسال على واتساب</a><button type="button" class="btn" data-c>نسخ الرابط</button></div>`);
  m.querySelector('[data-c]').onclick=()=>copy(url)}
async function syStart(){if(!(await ask('تُرفع بيانات المحل كلها إلى السيرفر مشفّرة، ثم تستطيع ربط جوال آخر برابط. تشغيل المزامنة؟','تشغيل')))return;
  const secret=b64u(crypto.getRandomValues(new Uint8Array(32)));let d;
  try{d=await syDerive(secret);await syCall('kh_open',{p_key:d.auth,p_create:true})}catch(e){return toast(syErrTxt(e&&e.code),'bad')}
  await syOn(secret,'up');render();syLinkModal(true)}
/* فتح رابط #sync=… على جوال: ربطه بالمحل (بعد تحميل بيانات الجهاز) */
async function syJoin(){const secret=SY.join;SY.join='';if(!secret)return;
  if(!syCan())return toast(S.mode==='cloud'?'هذه النسخة تحفظ بياناتها في حسابك على Claude؛ افتح الرابط في برنامج الجوال':'هذا المتصفح لا يدعم المزامنة المشفّرة','bad');
  if(!/^[A-Za-z0-9_-]{43}$/.test(secret))return toast('رابط الربط غير مكتمل؛ انسخه كاملاً','bad');
  if(SY.on&&SY.secret===secret)return toast('هذا الجوال مربوط بالمحل مسبقاً');
  const it=M.itemList.length,pa=M.partyList.length,tx=M.all.length,n=it+pa+tx+M.jobList.length;
  const m=modal('ربط هذا الجوال ببيانات المحل',`<p style="margin-top:0">تصل إلى هذا الجوال بيانات المحل كلها (المواد والحسابات والفواتير)، وكل تعديل هنا يصل إلى أجهزة المحل الأخرى.</p>
    ${SY.on?'<p class="neg">هذا الجوال مربوط بمحل آخر؛ الربط الجديد يوقف القديم.</p>':''}
    ${n?`<p>على هذا الجوال الآن: ${fmt(it)} مادة، ${fmt(pa)} حساب، ${fmt(tx)} حركة. ماذا نفعل بها؟</p><div class="row"><button type="button" class="btn pri" data-j="merge">دمجها مع بيانات المحل</button><button type="button" class="btn" data-j="replace">حذفها والاكتفاء ببيانات المحل</button></div><p class="mute" style="font-size:13px">عند الحذف تُنزَّل نسخة احتياطية منها أولاً.</p>`
      :'<div class="row end"><button type="button" class="btn" data-x>إلغاء</button><button type="button" class="btn pri" data-j="join">ربط</button></div>'}`);
  m.querySelectorAll('[data-j]').forEach(b=>b.onclick=async()=>{const how=b.dataset.j;b.disabled=true;let d;
    try{d=await syDerive(secret);await syCall('kh_open',{p_key:d.auth,p_create:false})}
    catch(e){b.disabled=false;return toast(e&&e.code==='none'?'الرابط غير صحيح أو أُوقفت مزامنة هذا المحل':syErrTxt(e&&e.code),'bad')}
    if(how==='replace'){if(!(await saveFile(`نسخة-قبل-الربط-${dstr()}.json`,backupData())))return toast('لم تُحفظ النسخة؛ لم يُحذف شيء','bad');const ai=S.remote[AIP];S.remote=ai?{[AIP]:ai}:{};rebuild(true)}
    if(SY.on)syOff();setRole('shop');m.close();await syOn(secret,how==='replace'?'none':'merge');toast('رُبط الجوال؛ تصل البيانات الآن');go('home')})}
