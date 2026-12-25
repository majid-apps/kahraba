/* ---------- قائمة مواد المحل داخل رابط الطلب ----------
   لكل مستوى سعر (ورشات j، مفرق r، بلا أسعار n) غرفة على سيرفر المزامنة برمز عشوائي يحمله رابط الطلب وحده.
   القائمة مضغوطة ومشفّرة على جوال المحل (السيرفر لا يقرؤها)، وموقّعة بمفتاح لا يغادر أجهزة المحل (ECDSA P-256):
   من يصله الرابط يقرأ القائمة ولا يستطيع تزويرها، فجوال الورشة يرفض قائمة لا يطابق توقيعها بصمة المفتاح في الرابط.
   الأسعار تتحدّث عند الورشة وحدها: جوال المحل يعيد رفع القائمة كلما تغيّرت المواد أو أسعارها. */
const SHOPK='kh:shop',OLCK='kh:shopl',OLHK='kh:olh',OL_REC=['list/v1','l','v'],OL_LV=['j','r','n'],OL_MAX=5000,OL_AD=TE.encode(OL_REC.join('\n'));
const OL={ix:null,own:null,mem:null,tk:null,busy:0,fetching:0,err:'',sk:null,skp:''};
const olF=()=>ui.f.ol||(ui.f.ol={q:'',c:-1});
const olTel=v=>toLat(String(v??'')).slice(0,24).replace(/[^\d+]/g,'');
function cleanShop(o){if(!o||typeof o!=='object'||o.v!==1||o.t!=='o')return null;const s=(v,n)=>String(v??'').slice(0,n).trim();
  const k=typeof o.k==='string'&&/^[A-Za-z0-9_-]{43}$/.test(o.k)&&typeof o.h==='string'&&/^[A-Za-z0-9_-]{22}$/.test(o.h);
  const pt=k&&typeof o.pt==='string'&&/^[A-Za-z0-9_-]{43}$/.test(o.pt)?o.pt:'';
  return {v:1,t:'o',s:s(o.s,120),sp:olTel(o.sp),sp2:olTel(o.sp2),cur:s(o.cur,12),k:k?o.k:'',h:k?o.h:'',lv:OL_LV.includes(o.lv)?o.lv:'j',pt,at:num(o.at)}}
/* المحل الذي تطلب منه هذه الورشة: من آخر رابط فتحته، وإلا محل البرنامج؛ وجوال المحل يرى صفحته هو (للتجربة) */
function ordShop(){if(curRole()==='shop')return {s:M.set.name||DEF.name,sp:shopPhone(),sp2:olTel(M.set.phone2),cur:cur(),k:'',h:'',lv:'j',own:1};
  const o=cleanShop(LS.get(SHOPK,null))||{k:'',h:'',lv:'j'};return {...o,s:o.s||DEF.name,sp:o.sp||DEF.phone,cur:o.cur||DEF.cur}}

/* رقم ثانٍ يستقبل الطلبات (الإعدادات): لا يُذكر إن لم يُضبط قط، ويُرسل فارغاً إن مُسح فيزول عند الورشات */
const olSp2=()=>M.set.phone2===undefined?{}:{sp2:olTel(M.set.phone2)};

/* ---------- المحل: بناء القائمة ورفعها ---------- */
function olData(lv){const used=new Set();for(const it of M.itemList)if(it.c)used.add(it.c);
  const C=cats().filter(c=>used.has(c)),ci=new Map(C.map((c,i)=>[c,i])),z=lv==='n';
  const I=M.itemList.slice(0,OL_MAX).map(it=>{const r=[String(it.n).slice(0,120),String(it.u||'قطعة').slice(0,20),z?0:r2(priceOf(it,lv)),ci.has(it.c)?ci.get(it.c):-1];
    if(hasU2(it))r.push(String(it.u2).slice(0,20),z?0:r2(priceOf2(it,lv)));return r});
  return {v:1,t:'l',s:M.set.name||DEF.name,sp:shopPhone(),...olSp2(),cur:cur(),lv,C,I}}
const olH=async o=>b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',ub64u(o.pk)))).slice(0,22);
/* مفتاح التوقيع ورموز الغرف في إعدادات المحل (تصل بالمزامنة إلى أجهزته الأخرى فتعيد الرفع هي أيضاً) */
async function olKeys(lv){let o=M.set.olk&&typeof M.set.olk==='object'?M.set.olk:null,ch=false;
  if(!o||!o.sk||!o.pk){const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
    o={sk:await crypto.subtle.exportKey('jwk',kp.privateKey),pk:b64u(new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey)))};ch=true}
  if(lv&&!o[lv]){o={...o,[lv]:b64u(crypto.getRandomValues(new Uint8Array(32)))};ch=true}
  if(ch)put('meta','olk',o);return o}
let olKQ=Promise.resolve();const olKeysQ=lv=>(olKQ=olKQ.catch(()=>{}).then(()=>olKeys(lv)));   // واحداً بعد الآخر: لا مفتاحان لمحل واحد
async function olSk(o){if(OL.skp!==o.pk){OL.sk=await crypto.subtle.importKey('jwk',o.sk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);OL.skp=o.pk}return OL.sk}
async function olZip(b,un){return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(un?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw'))).arrayBuffer())}
/* السجل: تشفير( المفتاح العام 65 بايت + التوقيع 64 بايت + [ضغط؟ 1 بايت + القائمة] ) */
async function olSeal(data,key,sk,pub,ad=OL_AD){const raw=TE.encode(JSON.stringify(data));let z=raw,c=0;
  if(typeof CompressionStream==='function')try{z=await olZip(raw);c=1}catch(e){z=raw;c=0}
  const body=new Uint8Array(1+z.length);body[0]=c;body.set(z,1);
  const sig=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},sk,body));
  const pt=new Uint8Array(pub.length+sig.length+body.length);pt.set(pub);pt.set(sig,pub.length);pt.set(body,pub.length+sig.length);
  const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:ad},key,pt));
  const a=new Uint8Array(12+ct.length);a.set(iv);a.set(ct,12);return b64u(a)}
async function olOpen(v,key,h,ad=OL_AD){const a=ub64u(v);
  const pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12),additionalData:ad},key,a.slice(12)));
  const pub=pt.slice(0,65),sig=pt.slice(65,129),body=pt.slice(129);
  if(b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',pub))).slice(0,22)!==h)throw {code:'sig'};
  const pk=await crypto.subtle.importKey('raw',pub,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(!(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pk,sig,body)))throw {code:'sig'};
  const z=body.slice(1);return JSON.parse(TD.decode(body[0]===1?await olZip(z,1):z))}
/* رفع قائمة مستوى واحد؛ لا يُرفع شيء إن لم تتغير منذ آخر رفع من هذا الجهاز (إلا force) */
async function olPush(lv,force){const o=M.set.olk;if(!syCan()||!o||!o[lv]||!o.sk||!o.pk)return false;
  const data=olData(lv),hs=b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode(JSON.stringify([data,o.pk,o[lv]]))))).slice(0,22);
  if(!force&&LS.get(OLHK,{})[lv]===hs)return true;
  const [d,sk]=await Promise.all([syDerive(o[lv]),olSk(o)]);
  const v=await olSeal({...data,d:Date.now()},d.key,sk,ub64u(o.pk));if(v.length>290000)throw {code:'big'};
  let t=Date.now(),r;const push=()=>syCall('kh_push',{p_key:d.auth,p_ops:[[...OL_REC,v,t]]});
  try{r=await push()}catch(e){if(!e||e.code!=='none')throw e;await syCall('kh_open',{p_key:d.auth,p_create:true});r=await push()}
  if(r.lost&&r.lost.length){t=Math.max(...r.lost.map(x=>+x[4]||0))+1;r=await push()}   // على السيرفر نسخة بوقت أحدث (ساعة جوال متأخرة): تُرفع بوقت بعدها
  if((r.bad&&r.bad.length)||(r.lost&&r.lost.length))throw {code:'bad'};
  const m=LS.get(OLHK,{});m[lv]=hs;LS.set(OLHK,m);if(force)LS.set('kh:olc',Date.now());return true}
let olT=0;
function olKick(ms){clearTimeout(olT);if(S.mode!=='local'||!M.set.olk||LS.get(ROLEK,null)!=='shop'||!syCan())return;olT=setTimeout(olAuto,ms??15000)}
/* كل 6 ساعات يتحقق جوال المحل أن القائمة على السيرفر قائمته الموقّعة؛ وإن زُوّرت أو ضاعت الغرفة يرفعها من جديد */
async function olMine(lv){const o=M.set.olk,d=await syDerive(o[lv]);let r;
  try{r=await syCall('kh_pull',{p_key:d.auth,p_since:0})}catch(e){if(e&&e.code==='none')return false;throw e}
  const x=(r.r||[]).find(x=>x[0]===OL_REC[0]&&x[1]===OL_REC[1]&&x[2]===OL_REC[2]);if(!x)return false;
  try{return !!cleanList(await olOpen(x[3],d.key,await olH(o)))}catch(e){return false}}
async function olAuto(){if(OL.busy)return olKick();OL.busy=1;let bad=0;const chk=Date.now()-num(LS.get('kh:olc',0))>216e5;
  try{for(const lv of OL_LV)if(M.set.olk&&M.set.olk[lv])try{await olPush(lv,chk&&!(await olMine(lv)))}catch(e){bad=1}}finally{OL.busy=0}
  if(bad)olKick(300000);else if(chk)LS.set('kh:olc',Date.now());return !bad}
addEventListener('online',()=>olKick(3000));
async function olStop(){const o=M.set.olk;if(!o)return;
  try{for(const lv of OL_LV)if(o[lv]){const d=await syDerive(o[lv]);await syCall('kh_drop',{p_key:d.auth})}}
  catch(e){return toast('تعذّر الإيقاف الآن ('+syErrTxt(e&&e.code)+')؛ أعد المحاولة عند الاتصال','bad')}
  put('meta','olk',null);LS.del(OLHK);OL.sk=null;OL.skp='';toast('أُوقفت قائمة المواد في الروابط المرسلة')}

/* نافذة «إرسال رابط الطلب»: الرابط جاهز فوراً، ورفع القائمة يجري معه */
function olShare(){const can=syCan(),lv0=LS.get('kh:ollv','j'),has=!!(M.set.olk&&OL_LV.some(l=>M.set.olk[l]));
  const m=modal('رابط طلب المواد',`<p style="margin-top:0">أرسله للورشة أو الزبون: ${can?'يختار المواد من قائمة موادك ويرى أسعارها والمجموع، ':'يكتب المواد '}ثم يرسل الطلب إليك على واتساب، فتفتحه هنا وتسعّره وتعيده له.</p>
   ${can?`<div class="fld"><label>قائمة المواد في الرابط</label><select id="ol-lv">${[['j','بأسعار الورشات'],['r','بأسعار المفرق'],['n','بلا أسعار'],['','بلا قائمة (يكتب المواد بنفسه)']].map(([v,t])=>`<option value="${v}"${v===lv0?' selected':''}>${t}</option>`).join('')}</select></div>
   <p class="mute ol-st" id="ol-st"></p>`:''}
   <div class="row end"><a class="btn pri" id="ol-wa" target="_blank" rel="noopener">إرسال على واتساب</a><button type="button" class="btn" id="ol-cp">نسخ الرسالة</button></div>
   ${has?`<details style="margin-top:14px"><summary class="mute">إيقاف القوائم المرسلة</summary><p class="mute" style="font-size:14px">تختفي قائمة المواد من كل الروابط التي أرسلتها (تبقى صفحة الطلب تعمل بلا قائمة)، والروابط الجديدة تحمل قائمة جديدة.</p><button type="button" class="btn dark" id="ol-stop">إيقاف القوائم المرسلة</button></details>`:''}`);
  let txt='',seq=0;const wa=$('#ol-wa',m),st=t=>{const e=$('#ol-st',m);if(e)e.textContent=t};
  const prep=async()=>{const n=++seq,lv=can?$('#ol-lv',m).value:'';if(can)LS.set('kh:ollv',lv);wa.removeAttribute('href');txt='';st('');
    let o={v:1,t:'o',s:M.set.name||DEF.name,sp:shopPhone(),...olSp2(),cur:cur()},ok=false;
    if(lv){try{const k=await olKeysQ(lv);o={...o,k:k[lv],h:await olH(k),lv};ok=true}catch(e){st('تعذّر تجهيز القائمة على هذا الجوال؛ يُرسل الرابط بلا قائمة.')}}
    const url=APP_URL+'#order='+await packObj(o);if(n!==seq)return;
    txt=`لطلب المواد من *${o.s}* وتسعيرها:\n${url}\n${ok?'اختر ما تحتاجه من قائمة المواد وأرسله':'اكتب المواد التي تحتاجها وأرسلها'}، ويصلك التسعير على واتساب.`;
    wa.href='https://wa.me/?text='+encodeURIComponent(txt);if(!ok)return;
    st('جارٍ رفع قائمة المواد…');
    try{await olPush(lv,true);if(n===seq)st(`✓ رُفعت القائمة (${fmt(M.itemList.length)} مادة)، وتتحدّث عند الورشة وحدها كلما غيّرت المواد أو الأسعار.`)}
    catch(e){if(n===seq)st(`تعذّر رفع القائمة الآن (${syErrTxt(e&&e.code)})؛ تُرفع وحدها عند الاتصال، والرابط يعمل.`);olKick(60000)}};
  if(can)$('#ol-lv',m).onchange=prep;prep();
  wa.onclick=e=>{if(!wa.getAttribute('href')){e.preventDefault();return}setTimeout(()=>m.close(),300)};
  $('#ol-cp',m).onclick=()=>{if(txt)copy(txt)};
  const sb=$('#ol-stop',m);if(sb)sb.onclick=async()=>{if(!(await ask('إيقاف قائمة المواد في كل الروابط المرسلة؟','إيقاف',true)))return;m.close();await olStop()}}

/* ---------- الورشة: فتح الرابط وتنزيل القائمة ---------- */
async function openShopLink(z){let o=null;try{o=cleanShop(await unpackObj(z))}catch(e){}
  history.replaceState(null,'',location.pathname+location.search+'#order');
  if(!o)toast('رابط الطلب ناقص؛ انسخه كاملاً','bad');
  else if(LS.get(ROLEK,null)!=='shop'){const old=cleanShop(LS.get(SHOPK,null));LS.set(SHOPK,{...o,at:Date.now()});
    if(!old||old.k!==o.k){OL.ix=null;OL.tk=null;OL.err='';OL.mem=null}}
  route()}
/* التسعير الواصل من المحل يعرّف الورشة باسمه ورقمه (إن لم يكن عندها رابط بقائمة محل آخر) */
function olSaw(o){if(LS.get(ROLEK,null)==='shop')return;const sp=olTel(o.sp);if(!sp)return;const sh=cleanShop(LS.get(SHOPK,null));
  if(sh&&waNum(sh.sp)===waNum(sp))LS.set(SHOPK,{...sh,s:o.s||sh.s,cur:o.cur||sh.cur});
  else if(!sh||!sh.k)LS.set(SHOPK,{v:1,t:'o',s:String(o.s||'').slice(0,120),sp,cur:String(o.cur||'').slice(0,12),k:'',h:'',lv:'j',at:Date.now()})}
function cleanList(o){if(!o||typeof o!=='object'||o.v!==1||o.t!=='l'||!Array.isArray(o.I))return null;const s=(v,n)=>String(v??'').slice(0,n);
  const C=(Array.isArray(o.C)?o.C:[]).slice(0,300).map(c=>s(c,60)),p=v=>Math.max(0,r2(num(v)));
  const I=o.I.filter(x=>Array.isArray(x)&&s(x[0],120).trim()).slice(0,OL_MAX).map(x=>{const r=[s(x[0],120).trim(),s(x[1],20).trim()||'قطعة',p(x[2]),Number.isInteger(x[3])&&x[3]>=0&&x[3]<C.length?x[3]:-1];
    if(x[4]&&s(x[4],20).trim())r.push(s(x[4],20).trim(),p(x[5]));return r});
  return {v:1,t:'l',s:s(o.s,120).trim(),sp:olTel(o.sp),...(o.sp2===undefined?{}:{sp2:olTel(o.sp2)}),cur:s(o.cur,12),lv:OL_LV.includes(o.lv)?o.lv:'j',d:num(o.d),C,I}}
function olIndex(L){L.sx=L.I.map(x=>norm(x[0]+' '+(x[3]>=0?L.C[x[3]]:'')));L.ix=new Map();L.I.forEach((x,i)=>{const k=norm(x[0]);if(!L.ix.has(k))L.ix.set(k,i)});return L}
/* القائمة المعروضة: جوال المحل يرى قائمته هو بأسعار الورشات، والورشة آخر قائمة نزلت (تبقى بلا إنترنت) */
function olList(){const sh=ordShop();
  if(sh.own){if(!syCan()||!M.itemList.length)return null;if(!OL.own||OL.own.M!==M)OL.own={M,L:olIndex({...olData('j'),d:0})};return OL.own.L}
  if(!sh.k)return null;if(OL.ix&&OL.ix.k===sh.k)return OL.ix.L;
  const c=OL.mem&&OL.mem.k===sh.k?OL.mem:LS.get(OLCK,null);if(!c||c.k!==sh.k)return null;const L=cleanList(c.L);if(!L)return null;
  OL.ix={k:sh.k,L:olIndex(L)};return OL.ix.L}
async function olFetch(force){const sh=ordShop();if(sh.own||!sh.k||!syCan()||OL.fetching)return;
  if(!force&&OL.tk&&OL.tk.k===sh.k&&Date.now()-OL.tk.at<6e5)return;   // مرة كل 10 دقائق على الأكثر، وزر «إعادة المحاولة» يعيدها
  if(!force&&!OL.tk){const c=OL.mem&&OL.mem.k===sh.k?OL.mem:LS.get(OLCK,null);if(c&&c.k===sh.k&&Date.now()-c.at<6e5){OL.tk={k:sh.k,at:c.at};return}}
  OL.tk={k:sh.k,at:Date.now()};OL.fetching=1;OL.err='';olRefresh();
  try{const d=await syDerive(sh.k),r=await syCall('kh_pull',{p_key:d.auth,p_since:0});
    const x=(r.r||[]).find(x=>x[0]===OL_REC[0]&&x[1]===OL_REC[1]&&x[2]===OL_REC[2]);if(!x)throw {code:'none'};
    const L=cleanList(await olOpen(x[3],d.key,sh.h));if(!L)throw {code:'bad'};
    const e={k:sh.k,at:Date.now(),L};OL.mem=LS.set(OLCK,e)?null:e;OL.ix=null;
    const o=cleanShop(LS.get(SHOPK,null));if(o&&o.k===sh.k)LS.set(SHOPK,{...o,s:L.s||o.s,sp:L.sp||o.sp,sp2:L.sp2??o.sp2,cur:L.cur||o.cur})}   // رقم المحل الجديد يصل مع قائمته الموقّعة
  catch(e){OL.err=(e&&e.code)||'bad';if(OL.err==='none'){LS.del(OLCK);OL.mem=null;OL.ix=null}}
  finally{OL.fetching=0}
  olRefresh()}
function olRefresh(){if(ui.view!=='order'||!$('#ol-box'))return;const ae=document.activeElement;
  if(!(ae&&ae.matches&&ae.matches('#main input,#main select,#main textarea')))return render();
  $('#ol-box').innerHTML=olBox();if(!ae.closest('#rq-lines')){const l=$('#rq-lines');if(l)l.innerHTML=rqLines(reqDraft())}}
const olErrTxt=e=>e==='none'?'قائمة مواد المحل غير متاحة الآن؛ اكتب المواد بنفسك.':e==='sig'||e==='bad'?'تعذّر فتح قائمة المحل؛ اطلب منه رابطاً جديداً، واكتب المواد بنفسك الآن.'
  :`تعذّر تحميل قائمة مواد المحل (${esc(syErrTxt(e))}). <button type="button" class="lnk" data-act="olRe">إعادة المحاولة</button>`;
function olBox(){const sh=ordShop(),L=olList(),f=olF();
  if(!L)return sh.own||!sh.k?'':`<p class="mute ol-st">${OL.fetching||!OL.err?'جارٍ تحميل قائمة مواد المحل…':olErrTxt(OL.err)}</p>`;
  const ws=norm(f.q).split(' ').filter(Boolean),z=L.lv==='n',a=[];
  if(ws.length||f.c>=0)for(let i=0;i<L.I.length&&a.length<80;i++){if(f.c>=0&&L.I[i][3]!==f.c)continue;if(ws.length&&!ws.every(w=>L.sx[i].includes(w)))continue;a.push(i)}
  const pu=(p,u)=>z||!p?esc(u):`${fmt(p)} / ${esc(u)}`;
  const chips=L.C.length>1?`<div class="chips ol-c">${L.C.map((c,i)=>`<button type="button" class="chip${f.c===i?' on':''}" data-act="olCat" data-v="${i}">${esc(c)}</button>`).join('')}</div>`:'';
  return chips+(a.length?`<div class="list ol-res">${a.map(i=>{const x=L.I[i];return `<div class="li"><button type="button" class="lirow t" data-act="olAdd" data-i="${i}"><b>${esc(x[0])}</b><small class="num">${pu(x[2],x[1])}${x[4]?' · '+pu(x[5],x[4]):''}</small></button>${x[4]?`<button type="button" class="btn sm" data-act="olAdd" data-i="${i}" data-u="2">+ ${esc(x[4])}</button>`:''}<button type="button" class="btn sm pri" data-act="olAdd" data-i="${i}">+ ${esc(x[1])}</button></div>`}).join('')}</div>${a.length>=80?'<p class="mute ol-st">تظهر أول 80 مادة؛ اكتب اسماً أدق.</p>':''}`
    :ws.length||f.c>=0?'<p class="mute ol-st">لا مادة بهذا الاسم في قائمة المحل؛ اضغط «إضافة» لتُضاف كما كتبتها.</p>'
    :`<p class="mute ol-st">في قائمة المحل ${fmt(L.I.length)} مادة${z?'':' بأسعارها'}: اكتب اسم المادة أو اختر تصنيفاً.${L.d?` آخر تحديث للقائمة ${esc(syAgo(L.d))}.`:''}</p>`)}
function olPx(L,l){const i=L.ix.get(norm(l[0]));if(i==null)return 0;const x=L.I[i];return !l[2]||l[2]===x[1]?x[2]:x[4]&&l[2]===x[4]?x[5]||0:0}
const rqLt=(L,l)=>{const p=olPx(L,l);return p?`${fmt(p)} × ${fq(l[1])} = <b>${fmt(p*num(l[1]))}</b>`:'لا سعر لها في القائمة'};
function rqTot(d,L){let s=0,n=0;for(const l of d.L){const p=olPx(L,l);if(p)s+=p*num(l[1]);else n++}
  return `<div class="row sp ol-tot"><span>المجموع حسب أسعار القائمة</span><b class="num">${fmt(s)} ${esc(L.cur||cur())}</b></div><p class="mute ol-st">${n?arN(n,['مادة واحدة','مادتان','مواد','مادة'])+' بلا سعر في القائمة · ':''}السعر النهائي في تسعير المحل</p>`}
function rqTotUpd(d,i){const L=olList();if(!L||L.lv==='n')return;const s=$(`[data-lt="${i}"]`);if(s&&d.L[i])s.innerHTML=rqLt(L,d.L[i]);const t=$('#rq-tot');if(t)t.innerHTML=rqTot(d,L)}
Object.assign(REQ_ACT,{
  olAdd:a=>{const L=olList(),x=L&&L.I[+a.dataset.i];if(!x)return;const u=a.dataset.u==='2'&&x[4]?x[4]:x[1],qe=$('#rq-q'),q=num(qe&&qe.value)||1;
    const d=reqDraft();let l=d.L.find(l=>norm(l[0])===norm(x[0])&&l[2]===u);if(l)l[1]=r3(num(l[1])+q);else d.L.push(l=[x[0],q,u]);saveReq(d);if(qe)qe.value='1';
    const e=$('#rq-lines');if(e)e.innerHTML=rqLines(d);const c=$('#rq-cnt');if(c)c.textContent=d.L.length;const b=$('#rq-btns');if(b)b.innerHTML=rqBtns(d);
    toast(`أُضيف: ${x[0]} — ${fq(l[1])} ${u}`)},
  olCat:a=>{const f=olF(),v=+a.dataset.v;f.c=f.c===v?-1:v;const b=$('#ol-box');if(b)b.innerHTML=olBox()},
  olRe:()=>olFetch(true)});
Object.assign(REQ_IN,{rqn:e=>{olF().q=e.value;const b=$('#ol-box');if(b&&olList())b.innerHTML=olBox()}});
