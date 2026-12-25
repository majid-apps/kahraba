/* ---------- طلب مواد من ورشة ← تسعير المحل ← رد للورشة (عبر روابط واتساب) ---------- */
const APP_URL='https://kahraba.majid.cfd/';
const WREQK='kh:wreq',WHISTK='kh:whist';
async function packObj(o){const raw=new TextEncoder().encode(JSON.stringify(o));let b=raw,p='0';
  if(typeof CompressionStream==='function'){try{b=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());p='1'}catch(e){b=raw;p='0'}}
  let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));
  return p+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function unpackObj(z){const p=z[0];let s=z.slice(1).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';
  const bin=atob(s),b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);
  const out=p==='1'?new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):b;
  return JSON.parse(new TextDecoder().decode(out))}
const shopPhone=()=>M.set.phone||DEF.phone;
/* إرسال رسالة إلى المحل: رقم واحد يُفتح واتساب فوراً، ورقمان بزر لكل رقم (واتساب لا يرسل إلى رقمين معاً) */
function waShop(sp,sp2,txt){const a=waNum(sp),b=sp2?waNum(sp2):'',url=n=>`https://wa.me/${n}?text=${encodeURIComponent(txt)}`;
  if(!b||b===a){window.open(url(a),'_blank','noopener');toast('فُتح واتساب: اضغط إرسال');return}
  const m=modal('إرسال إلى المحل',`<p style="margin-top:0">للمحل رقمان. أرسل إلى الأول ثم ارجع وأرسل إلى الثاني.</p><div class="row">${[[a,sp],[b,sp2]].map(([n,t])=>`<a class="btn pri wa2" href="${esc(url(n))}" target="_blank" rel="noopener">واتساب <span class="num" dir="ltr">${esc(t)}</span></a>`).join('')}</div>`);
  m.querySelectorAll('.wa2').forEach(e=>e.onclick=()=>{if(!e.dataset.ok){e.dataset.ok=1;e.classList.remove('pri');e.prepend('✓ ')}})}
const reqDraft=()=>{const d=LS.get(WREQK,null);return d&&Array.isArray(d.L)?d:{w:'',ph:'',j:'',a:'',n:'',L:[]}};
const saveReq=d=>LS.set(WREQK,d);
/* كل ما يصل من رابط يُنظَّف: نصوص قصيرة وأرقام فقط، فلا يُنفَّذ كود مدسوس ولا تنكسر الشاشة */
function cleanIn(o){if(!o||typeof o!=='object'||o.v!==1||(o.t!=='r'&&o.t!=='q'))return null;const s=v=>String(v??'').slice(0,300);
  const L=(Array.isArray(o.L)?o.L:[]).filter(l=>Array.isArray(l)&&String(l[0]??'').trim()).slice(0,300).map(l=>o.t==='q'?[s(l[0]),num(l[1]),s(l[2]),num(l[3])]:[s(l[0]),num(l[1])||1,s(l[2])]);
  const r={v:1,t:o.t,id:s(o.id),d:s(o.d).slice(0,10),j:s(o.j),w:s(o.w),n:s(o.n),L};
  return o.t==='r'?{...r,ph:s(o.ph),a:s(o.a),lv:['r','w','j'].includes(o.lv)?o.lv:''}:{...r,no:Math.max(0,Math.round(num(o.no))),s:s(o.s),sp:s(o.sp),cur:s(o.cur),disc:num(o.disc),tot:num(o.tot)}}
const whist=()=>{const h=LS.get(WHISTK,[]);return Array.isArray(h)?h.map(cleanIn).filter(Boolean):[]};
function catNames(){const s=new Set(M.itemList.map(x=>x.n));if(s.size<20)for(const [,,ns] of STARTER)for(const n of ns.split(';'))s.add(n);return [...s]}
function unitOfName(n){const it=M.itemList.find(x=>x.n===n);if(it)return it.u||'قطعة';for(const [,u,ns] of STARTER)if(ns.split(';').includes(n))return u;return 'قطعة'}

/* شاشة الورشة: كتابة الطلب */
V.order=()=>{const d=reqDraft(),h=whist(),sh=ordShop(),L=olList(),f=olF(),units=[...new Set(['قطعة','متر','لفة','علبة','كرتونة',...units_()])];
  const pm=ptMine();if(sh.k)ui.after=()=>{olFetch();if(pm)ptFetch()};
  return `<div class="head"><h1>طلب مواد من المحل</h1>${pm?'<a href="#acct" class="btn sm">حسابي</a>':''}</div>
  <div class="banner">${pm?`اختر المواد من قائمة <b>${esc(sh.s)}</b> أو اكتبها، فيصل الطلب إليه مباشرة ويصلك التسعير هنا. ومن «حسابي» ترى رصيدك وكشف حسابك.`:L?`اختر المواد من قائمة <b>${esc(sh.s)}</b> أو اكتبها، فيصل الطلب إليه على واتساب ويعيده لك مسعّراً.`:`اكتب المواد التي تحتاجها، فيصل الطلب إلى <b>${esc(sh.s)}</b> على واتساب، ويعيده لك مسعّراً.`}</div>
  <div class="panel">
   <div class="g2"><div class="fld"><label>اسم الورشة / المعلّم *</label><input data-in="rq" data-f="w" value="${esc(d.w)}" autocomplete="name"></div>
   <div class="fld"><label>رقمك (واتساب) *</label><input data-in="rq" data-f="ph" inputmode="tel" value="${esc(d.ph)}"></div></div>
   <div class="g2"><div class="fld"><label>المشروع (بيت، محل…)</label><input data-in="rq" data-f="j" value="${esc(d.j)}" placeholder="مثال: بيت أبو خالد"></div>
   <div class="fld"><label>العنوان</label><input data-in="rq" data-f="a" value="${esc(d.a)}"></div></div></div>
  <section class="sec panel" id="rq-sec"><h2>المواد (<span id="rq-cnt">${d.L.length}</span>)</h2>
   <div class="rq-add"><input id="rq-n" data-in="rqn" ${L?'':'list="rq-dl" '}value="${esc(f.q)}" placeholder="${L?'ابحث في قائمة المحل أو اكتب اسم المادة':'اسم المادة: قاطع، شريط 2.5، ليد…'}" autocomplete="off"><input id="rq-q" inputmode="decimal" value="1" aria-label="الكمية"><select id="rq-u" aria-label="الوحدة">${units.map(u=>`<option>${esc(u)}</option>`).join('')}</select><button type="button" class="btn pri" data-act="rqAdd">إضافة</button></div>
   ${L?'':`<datalist id="rq-dl">${catNames().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`}
   <div id="ol-box">${olBox()}</div>
   <div id="rq-lines">${rqLines(d)}</div>
   <div class="fld" style="margin-top:12px"><label>ملاحظة للمحل</label><input data-in="rq" data-f="n" value="${esc(d.n)}" placeholder="مثال: نوعية أوروبية، التسليم غداً"></div>
   <div class="row end" id="rq-btns" style="margin-top:10px">${rqBtns(d)}</div></section>
  ${ptSentBox()}
  ${h.length?`<section class="sec"><h2>الأسعار التي وصلتني</h2><div class="list">${h.map((r,i)=>`<button type="button" class="li" data-act="rqView" data-i="${i}"><span class="t"><b>${esc(r.j||'طلب مواد')}</b><small>${esc(r.s||'')} · عرض رقم ${num(r.no)} · ${fdate(r.d)}</small></span><span class="v"><b class="num">${fmt(r.tot)}</b><small>${esc(r.cur||'')}</small></span></button>`).join('')}</div></section>`:''}
  ${curRole()==='buyer'?'<p class="mute c-foot"><button type="button" class="lnk" data-act="roleSwitch">أنا صاحب المحل</button></p>':'<p class="mute c-foot"><a href="#more">رجوع إلى المحل</a></p>'}`};
const rqBtns=d=>`${d.L.length?'<button type="button" class="btn bad" data-act="rqClear">تفريغ</button>':''}${ptMine()?'<button type="button" class="btn" data-act="rqSend">عبر واتساب</button><button type="button" class="btn pri" data-act="ptSend">إرسال الطلب للمحل مباشرة</button>':'<button type="button" class="btn pri" data-act="rqSend">إرسال الطلب للمحل عبر واتساب</button>'}`;
const units_=()=>M.itemList.map(x=>x.u).filter(Boolean);
function rqLines(d){if(!d.L.length)return '<div class="empty">لم تضف مواد بعد</div>';const L=olList(),pr=!!L&&L.lv!=='n';
  return `<div class="list">${d.L.map((l,i)=>`<div class="li"><span class="t"><b>${esc(l[0])}</b>${pr?`<small class="num" data-lt="${i}">${rqLt(L,l)}</small>`:''}</span><span class="pin" style="width:92px"><input data-in="rqq" data-i="${i}" inputmode="decimal" value="${esc(plain(l[1]))}" aria-label="الكمية"></span><small style="width:46px">${esc(l[2])}</small><button type="button" class="btn ic sm" data-act="rqDel" data-i="${i}" aria-label="حذف">✕</button></div>`).join('')}</div>${pr?`<div id="rq-tot">${rqTot(d,L)}</div>`:''}`}
function rqText(d,link){const sh=ordShop(),L=olList(),t=L&&L.lv!=='n'?d.L.reduce((s,l)=>s+olPx(L,l)*num(l[1]),0):0;
  return [`*طلب مواد* — ${sh.s}`,`الورشة: ${d.w}${d.ph?' ('+d.ph+')':''}`,d.j?`المشروع: ${d.j}${d.a?' — '+d.a:''}`:'','—————',...d.L.map((l,i)=>`${i+1}. ${l[0]}: ${fq(l[1])} ${l[2]}`),'—————',d.n?`ملاحظة: ${d.n}`:'',t?`المجموع حسب قائمة الأسعار: ${fmt(t)} ${L.cur||''}`:'',`للتسعير افتح الرابط:`,link].filter(Boolean).join('\n')}

/* المحل: استلام الطلب وتسعيره */
function matchItem(n){const k=norm(n);if(!k)return null;let it=M.itemList.find(x=>norm(x.n)===k);if(it)return it;
  const c=M.itemList.filter(x=>norm(x.n).includes(k)||k.includes(norm(x.n)));return c.length===1?c[0]:null}
const unitOff=(it,u)=>!!u&&u!==(it.u||'')&&!(hasU2(it)&&u===it.u2);
function inReq(r){const L=(r.L||[]).filter(l=>Array.isArray(l)&&l[0]),was=r.id?M.all.find(t=>t.rq&&t.rq.id===r.id&&!t.void&&!t.del):null;
  const m=modal('طلب مواد من ورشة',`${was?`<div class="banner">سُعّر هذا الطلب من قبل: عرض رقم <b class="num">${num(was.no)}</b>. لا حاجة لتسعيره مرة ثانية.</div>`:''}<p><b>${esc(r.w||'ورشة')}</b>${r.ph?` · <span class="num">${esc(r.ph)}</span>`:''}${r.j?`<br>المشروع: ${esc(r.j)}${r.a?' — '+esc(r.a):''}`:''}</p>
   <div class="list">${L.map(l=>{const it=matchItem(l[0]),bad=it&&unitOff(it,l[2]);return `<div class="li"><span class="t"><b>${esc(l[0])}</b><small>${it?'في المواد: '+esc(it.n):'<span class="owe">غير موجودة في المواد — تُسعَّر يدوياً</span>'}${bad?`<br><span class="owe">طلبها بـ«${esc(l[2])}» والمادة تُباع بـ«${esc(it.u||'قطعة')}»: راجع الكمية</span>`:''}</small></span><span class="v"><b class="num">${fq(l[1])}</b><small>${esc(l[2]||'')}</small></span></div>`}).join('')}</div>
   ${r.n?`<p class="mute">ملاحظة: ${esc(r.n)}</p>`:''}
   <div class="row end" style="margin-top:12px"><button type="button" class="btn pri" id="rq-price">تسعير الطلب</button></div>`);
  $('#rq-price',m).onclick=()=>{m.close();priceReq({...r,L})}}
async function priceReq(r){const lv=['r','w','j'].includes(r.lv)?r.lv:'j';
  const pn=waNum(r.ph||'');let p=(r.pid&&M.parties[r.pid])||(pn&&M.partyList.find(x=>x.ph&&waNum(x.ph)===pn));
  if(!p&&r.w)p=M.partyList.find(x=>norm(x.n)===norm(r.w));
  const ops=[];if(!p){p={id:uid(),n:r.w||((lv==='r'?'زبون ':'ورشة ')+(r.ph||'')),ty:lv==='r'?'c':'w',lv:'',ph:r.ph||'',addr:'',note:'من طلب مواد',b0:0,del:false,at:Date.now()};ops.push(['ppl',p.id,p])}
  let j=null;if(r.j&&p.ty==='w'){j=M.jobList.find(x=>x.pid===p.id&&norm(x.n)===norm(r.j)&&x.st!=='closed');
    if(!j){j={id:uid(),n:r.j,pid:p.id,kind:'بيت',own:'',ph:'',addr:r.a||'',note:'',st:'open',d:dstr(),del:false,at:Date.now()};ops.push(['jobs',j.id,j])}}
  if(ops.length)putMany(ops);
  const ed=newEd('quote',{pid:p.id,jid:j&&j.id,lv});ed.lv=lv;ed.rq={id:r.id,ph:r.ph||p.ph||'',w:r.w||p.n,j:r.j||''};ed.note=r.n?'ملاحظة الورشة: '+r.n:'';
  const prev=ui.ed;ui.ed=ed;let off=0;
  for(const l of r.L){const it=matchItem(l[0]),q=num(l[1])||1;
    if(it){const ln=mkLine(it);ln.q=q;if(l[2]&&hasU2(it)&&l[2]===it.u2){ln.f=num(it.f2);ln.p=priceOf2(it,lv);ln.u=it.u2;ln.c=r2(costOf(it)*ln.f)}else if(unitOff(it,l[2])){ln.rqu=l[2];off++}ed.L.push(ln)}
    else ed.L.push({i:null,n:String(l[0]),u:l[2]||'',q,p:0,c:0,man:1,svc:1})}
  ui.ed=prev;openEd('quote',{ed});toast(off?`انتبه: ${off===1?'مادة مطلوبة':off+' مواد مطلوبة'} بوحدة غير وحدتها؛ راجع الكميات المعلَّمة`:'راجع الأسعار ثم احفظ، ومن العرض اضغط «إرسال التسعير للورشة»',off?'bad':'')}
async function sendQuote(t){const p=M.parties[t.pid],j=M.jobs[t.jid],ph=(t.rq&&t.rq.ph)||(p&&p.ph)||'';
  const o={v:1,t:'q',id:t.rq&&t.rq.id||t.id,no:t.no,s:M.set.name||DEF.name,sp:shopPhone(),cur:cur(),d:dstr(),j:(t.rq&&t.rq.j)||(j&&j.n)||'',w:(p&&p.n)||'',
    L:(t.L||[]).map(l=>[l.n,r3(num(l.q)),l.u||'',r2(num(l.p))]),disc:r2(num(t.disc)),tot:r2(num(t.tot)),n:t.note||''};
  const viaPt=await ptQuote(t,o);if(viaPt)toast('✓ وصل التسعير إلى رابط حساب الورشة');
  const link=APP_URL+'#in='+await packObj(o);
  const txt=[`*${o.s}*`,`تسعير طلب المواد${o.j?' — '+o.j:''} (عرض رقم ${o.no})`,'—————',...o.L.map(l=>`• ${l[0]}: ${fq(l[1])} ${l[2]} × ${fmt(l[3])} = ${fmt(l[1]*l[3])}`),'—————',o.disc?`الخصم: ${fmt(o.disc)}`:'',`*الإجمالي: ${fmt(o.tot)} ${o.cur}*`,'','للموافقة أو التعديل افتح الرابط:',link].filter(x=>x!=='').join('\n');
  if(!ph)return copy(txt).then(()=>toast('لا رقم للورشة: نُسخ التسعير، ألصقه في المحادثة'));
  window.open(`https://wa.me/${waNum(ph)}?text=${encodeURIComponent(txt)}`,'_blank','noopener')}

/* الورشة: استلام التسعير */
function inQuote(o){olSaw(o);const h=whist().filter(x=>!(x.id===o.id&&x.no===o.no));h.unshift(o);LS.set(WHISTK,h.slice(0,30));ui.reply=o;go('reply')}
V.reply=()=>{const o=cleanIn(ui.reply);if(!o)return V.order();const g=o.L.reduce((s,l)=>s+l[1]*l[3],0);
  return `<div class="head"><h1>تسعير طلبك</h1><a href="#order" class="btn sm">طلباتي</a></div>
  <section class="hero" style="padding-bottom:16px"><div class="hero-top"><div><small>من</small><h1>${esc(o.s)}</h1></div><span class="hero-date">عرض رقم<b class="num">${num(o.no)}</b></span></div>
   <div class="hero-main"><small>${esc(o.j||'طلب مواد')} · ${fdate(o.d)}</small><b class="num">${fmt(o.tot)}</b><span>${esc(o.cur||'')} · ${o.L.length} مادة</span></div></section>
  <section class="sec panel"><table class="tbl"><thead><tr><th>المادة</th><th class="n">الكمية</th><th class="n hm">السعر</th><th class="n">المجموع</th></tr></thead><tbody>
   ${o.L.map(l=>`<tr><td><b>${esc(l[0])}</b><div class="so mute">${fmt(l[3])} / ${esc(l[2]||'وحدة')}</div></td><td class="n num">${fq(l[1])} ${esc(l[2])}</td><td class="n num hm">${fmt(l[3])}</td><td class="n num">${fmt(l[1]*l[3])}</td></tr>`).join('')}</tbody></table>
   ${o.disc?`<div class="row sp"><span>المجموع</span><b class="num">${fmt(g)}</b></div><div class="row sp"><span>الخصم</span><b class="num">${fmt(o.disc)}</b></div>`:''}
   <div class="row sp" style="font-size:20px;margin-top:8px"><b>الإجمالي</b><b class="num">${fmt(o.tot)} ${esc(o.cur||'')}</b></div>
   ${o.n?`<p class="mute">${esc(o.n)}</p>`:''}</section>
  <div class="sell2"><button type="button" class="gold" data-act="rqOk">${QI.cart}<span><b>موافق</b><small>جهّزوا الطلب</small></span></button>
   <button type="button" class="gold alt" data-act="rqEdit">${QI.doc}<span><b>تعديل الطلب</b><small>غيّر الكميات وأعد الإرسال</small></span></button></div>`};

async function openIncoming(z){let o=null;try{o=cleanIn(await unpackObj(z))}catch(e){}
  history.replaceState(null,'',location.pathname+location.search);
  if(!o)return toast('الرابط غير صالح أو ناقص','bad'),go(curRole()==='buyer'?'order':'home');
  if(o.t==='r'){if(curRole()==='buyer')return toast('هذا طلب موجّه لصاحب المحل، يُفتح على جواله','bad'),go('order');if(!curRole())setRole('shop');go('home');setTimeout(()=>inReq(o),60)}else if(o.t==='q')inQuote(o);else go('home')}

const REQ_ACT={
  rqAdd:()=>{let n=$('#rq-n').value.trim(),u=$('#rq-u').value;const q=num($('#rq-q').value)||1;if(!n)return toast('اكتب اسم المادة','bad');
    const L=olList(),x=L&&L.I[L.ix.get(norm(n))];if(x){n=x[0];if(u!==x[1]&&u!==x[4])u=x[1]}   // اسم من قائمة المحل: يُكتب كما في القائمة وبوحدتها
    const d=reqDraft(),i=d.L.findIndex(l=>norm(l[0])===norm(n)&&l[2]===u);if(i>=0)d.L[i][1]=r3(num(d.L[i][1])+q);else d.L.push([n,q,u]);saveReq(d);olF().q='';
    render();const n2=$('#rq-n');n2&&n2.focus()},
  rqDel:a=>{const d=reqDraft();d.L.splice(+a.dataset.i,1);saveReq(d);render()},
  rqClear:async()=>{if(!(await ask('تفريغ قائمة المواد؟','تفريغ',true)))return;const d=reqDraft();d.L=[];d.n='';saveReq(d);render()},
  rqSend:async()=>{const d=reqDraft();if(!d.w.trim()||!d.ph.trim())return toast('اكتب اسمك ورقمك أولاً','bad');if(!d.L.length)return toast('أضف مادة واحدة على الأقل','bad');
    const sh=ordShop(),o={v:1,t:'r',id:uid(),w:d.w.trim(),ph:d.ph.trim(),j:d.j.trim(),a:d.a.trim(),n:d.n.trim(),d:dstr(),L:d.L,...(sh.lv==='r'?{lv:'r'}:{})};
    const link=APP_URL+'#in='+await packObj(o);waShop(sh.sp,sh.sp2,rqText(o,link))},
  rqView:a=>{ui.reply=whist()[+a.dataset.i];go('reply')},
  rqOk:()=>{const o=ui.reply,d=reqDraft();const txt=[`*موافقة على التسعير* — عرض رقم ${o.no}`,o.j?`المشروع: ${o.j}`:'',`الإجمالي: ${fmt(o.tot)} ${o.cur||''}`,`الورشة: ${d.w||o.w||''}`,'الرجاء تجهيز الطلب، وشكراً.'].filter(Boolean).join('\n');
    const sh=ordShop(),sp=o.sp||sh.sp;waShop(sp,waNum(sp)===waNum(sh.sp)?sh.sp2:'',txt)},
  rqEdit:()=>{const o=ui.reply,d=reqDraft();d.L=o.L.map(l=>[l[0],l[1],l[2]]);if(o.j)d.j=o.j;d.n='تعديل على عرض رقم '+o.no;saveReq(d);go('order')},
  sendQ:a=>sendQuote(M.tx[a.dataset.id]),
  shareOrderLink:()=>olShare()};
const REQ_IN={rq:e=>{const d=reqDraft();d[e.dataset.f]=e.value;saveReq(d)},rqq:e=>{const d=reqDraft(),i=+e.dataset.i,l=d.L[i];if(l){l[1]=num(e.value);saveReq(d);rqTotUpd(d,i)}}};

/* من يستعمل هذا الجهاز: صاحب المحل أم ورشة/زبون */
const ROLEK='kh:role',BUYV=['order','reply','acct'];
function curRole(){let r=LS.get(ROLEK,null);if(!r&&(M.itemList.length||(M.all||[]).length)){r='shop';LS.set(ROLEK,r)}return r}
const setRole=r=>LS.set(ROLEK,r);
V.role=()=>`<div class="role-pick"><h1>أهلاً بك في<br><span class="gold-t">${esc(M.set.name||DEF.name)}</span></h1><p class="mute">من يستعمل هذا الجوال؟</p>
 <button type="button" class="gold" data-act="roleBuy">${QI.cart}<span><b>أنا ورشة أو زبون</b><small>أطلب مواد من المحل ويصلني التسعير</small></span></button>
 <button type="button" class="gold alt" data-act="roleShop">${QI.cube}<span><b>أنا صاحب المحل</b><small>البيع والمخزون والحسابات</small></span></button></div>`;
Object.assign(REQ_ACT,{
  roleBuy:()=>{setRole('buyer');go('order')},
  roleShop:async()=>{if(!(await ask('هذا الخيار لصاحب المحل فقط: يفتح شاشات البيع والمخزون والحسابات على هذا الجوال. متابعة؟','نعم، أنا صاحب المحل')))return;setRole('shop');go('home')},
  roleSwitch:async()=>{if(!(await ask('تحويل هذا الجوال إلى جهاز صاحب المحل؟ (للمحل فقط)','تحويل')))return;setRole('shop');go('home')}});
