/* ---------- قفل البرنامج برمز (على هذا الجوال وحده) ----------
   الرمز لا يُحفظ: تُحفظ بصمته (PBKDF2 بملح عشوائي) في هذا الجوال، ومعها بصمة رمز استرجاع من 8 أرقام يُعطى عند وضع القفل.
   يُطلب الرمز عند فتح البرنامج، وبعد العودة إليه إن طال الغياب (5 دقائق افتراضياً). جوال الورشة لا يُقفل. */
const PINK='kh:pin',LK={on:false,hid:0,bad:0,wait:0};
const pinCfg=()=>{const c=LS.get(PINK,null);return c&&typeof c.s==='string'&&typeof c.h==='string'?c:null};
const pinCan=()=>!!(window.crypto&&crypto.subtle);
const pinDig=v=>toLat(v).replace(/\D/g,'');
async function pinHash(pin,salt){const k=await crypto.subtle.importKey('raw',TE.encode(String(pin)),'PBKDF2',false,['deriveBits']);
  return b64u(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:ub64u(salt),iterations:120000,hash:'SHA-256'},k,256)))}
const pinSalt=()=>b64u(crypto.getRandomValues(new Uint8Array(16)));
function lockNow(){if(LK.on||!lkNeeded()||LS.get(ROLEK,null)!=='shop')return false;LK.on=true;$$('#modals .mback').forEach(m=>{m.old=1});
  const w=document.createElement('div');w.id='lock';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','البرنامج مقفل');
  w.innerHTML=`<div class="lock-box"><div class="lock-ic" aria-hidden="true">🔒</div><h1>${esc(M.set.name||DEF.name)}</h1><p class="mute" id="lk-m">أدخل رمز القفل</p>
   <form id="lk-f">${stfIds().length?`<select id="lk-u" aria-label="المستخدم" style="width:100%;margin-bottom:8px"><option value="">المالك</option>${stfIds().filter(k=>!stfAll()[k].off).map(k=>`<option value="${esc(k)}">${esc(stfName(k))}</option>`).join('')}</select>`:''}<input id="lk-p" type="password" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="الرمز"><button class="btn pri" style="width:100%">فتح</button></form>
   <p class="neg" id="lk-e" aria-live="polite"></p><button type="button" class="lnk" id="lk-r">نسيت الرمز؟</button></div>`;
  document.body.appendChild(w);const ae=document.activeElement;if(ae&&ae.blur)ae.blur();
  const p=$('#lk-p',w),e=$('#lk-e',w);let rec=false;setTimeout(()=>p.focus(),60);
  $('#lk-f',w).onsubmit=async ev=>{ev.preventDefault();const v=pinDig(p.value);if(!v)return;const u=$('#lk-u',w),who=u?u.value:'';if(!lkNeeded())return unlock();
    if(Date.now()<LK.wait)return e.textContent=`محاولات كثيرة؛ انتظر ${Math.ceil((LK.wait-Date.now())/1000)} ثانية`;
    const ok=await lkVerify(who,v,rec);
    if(ok){if(rec){LS.del(PINK);const st=M.set.staff;if(st&&st.o)put('meta','staff',{...st,o:null});toast('فُتح البرنامج وأُلغي القفل؛ ضع رمزاً جديداً من الإعدادات')}lkLogin(who);return unlock()}
    p.value='';e.textContent=rec?'رمز الاسترجاع غير صحيح':'الرمز غير صحيح';if(++LK.bad>=5){LK.bad=0;LK.wait=Date.now()+30000;e.textContent='محاولات كثيرة؛ انتظر 30 ثانية'}};
  $('#lk-r',w).onclick=()=>{rec=!rec;$('#lk-m',w).textContent=rec?'أدخل رمز الاسترجاع (8 أرقام) الذي حفظته عند وضع القفل':'أدخل رمز القفل';$('#lk-r',w).textContent=rec?'رجوع إلى رمز القفل':'نسيت الرمز؟';p.maxLength=rec?8:12;p.value='';e.textContent='';p.focus()};
  return true}
function unlock(){LK.on=false;LK.bad=0;const w=$('#lock');if(w)w.remove();render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){LK.hid=Date.now();return}
  const c=pinCfg();if(c&&LK.hid&&Date.now()-LK.hid>=num(c.t)*60000)lockNow();LK.hid=0});
const rcCode=()=>{const a=crypto.getRandomValues(new Uint32Array(2));return String(a[0]%1e4).padStart(4,'0')+String(a[1]%1e4).padStart(4,'0')};
function pinPanelHtml(){if(!pinCan()||curRole()!=='shop')return '';const c=pinCfg();
  if(!c)return `<h2>قفل البرنامج برمز</h2><p class="mute" style="margin-top:0">يمنع غيرك من فتح الحسابات والفواتير على هذا الجوال: يُطلب رمز من أرقام عند فتح البرنامج.</p><div class="row"><button type="button" class="btn pri" data-act="pinSet">وضع رمز القفل</button></div>`;
  return `<h2>قفل البرنامج <small class="pos" style="font-size:14px">● مفعّل</small></h2><p class="mute" style="margin-top:0">يُطلب الرمز عند فتح البرنامج على هذا الجوال، وعند العودة إليه بعد الغياب.</p>
   <div class="fld"><label>يُقفل بعد الخروج من البرنامج بـ</label><select data-in="lkt">${[[0,'فوراً'],[1,'دقيقة'],[5,'5 دقائق'],[30,'30 دقيقة']].map(([v,t])=>`<option value="${v}"${num(c.t)===v?' selected':''}>${t}</option>`).join('')}</select></div>
   <div class="row"><button type="button" class="btn" data-act="pinLock">قفل الآن</button><button type="button" class="btn" data-act="pinSet">تغيير الرمز</button><button type="button" class="btn" data-act="pinOff">إلغاء القفل</button></div>`}
function pinPanel(){const el=$('#lk');if(!el)return;const h=pinPanelHtml();el.hidden=!h;el.innerHTML=h}
function pinSet(){const c=pinCfg();
  const m=modal(c?'تغيير رمز القفل':'وضع رمز القفل',`<form>${c?'<div class="fld"><label>الرمز الحالي</label><input name="old" type="password" inputmode="numeric" autocomplete="off"></div>':''}
   <div class="g2"><div class="fld"><label>الرمز الجديد (4 أرقام أو أكثر)</label><input name="p1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></div><div class="fld"><label>أعد كتابته</label><input name="p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></div></div>
   <p class="mute" style="font-size:14px;margin-top:0">الرمز لهذا الجوال وحده، ولا يُرسل إلى أي مكان.</p><div class="row end"><button class="btn pri">حفظ</button></div></form>`);
  $('form',m).onsubmit=async e=>{e.preventDefault();const E=e.target.elements;
    if(c&&await pinHash(pinDig(E.old.value),c.s)!==c.h)return toast('الرمز الحالي غير صحيح','bad');
    const p1=pinDig(E.p1.value);if(p1.length<4||p1.length>12)return toast('الرمز من 4 إلى 12 رقماً','bad');if(p1!==pinDig(E.p2.value))return toast('الرمزان غير متطابقين','bad');
    const s=pinSalt(),cfg={s,h:await pinHash(p1,s),t:c?num(c.t):5,r:c&&c.r};let rc='';
    if(!cfg.r){rc=rcCode();const rs=pinSalt();cfg.r={s:rs,h:await pinHash(rc,rs)}}
    LS.set(PINK,cfg);staffOwner(cfg);done(m);pinPanel();if(rc)pinRecShow(rc);else toast('تم تغيير الرمز')}}
function pinRecShow(rc){const t=`رمز استرجاع قفل برنامج ${M.set.name||DEF.name}: ${rc}`;
  const m=modal('احفظ رمز الاسترجاع',`<p style="margin-top:0">القفل يعمل الآن. إن نسيت رمز القفل تفتح البرنامج بهذا الرمز، فاحفظه في مكان آمن (رسالة لنفسك مثلاً):</p>
   <p class="num" id="lk-rc" style="font-size:30px;text-align:center;letter-spacing:4px;margin:10px 0" dir="ltr">${rc.slice(0,4)} ${rc.slice(4)}</p>
   <div class="row"><a class="btn pri" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">إرسال لنفسي على واتساب</a><button type="button" class="btn" data-c>نسخ</button></div>`);
  m.querySelector('[data-c]').onclick=()=>copy(rc)}
function pinOff(){const c=pinCfg();if(!c)return;if(stfOn())return toast('احذف الموظفين أولاً: رمزك يحمي صلاحياتهم','bad');
  const m=modal('إلغاء القفل',`<form><div class="fld"><label>الرمز الحالي</label><input name="old" type="password" inputmode="numeric" autocomplete="off"></div><div class="row end"><button class="btn pri">إلغاء القفل</button></div></form>`);
  $('form',m).onsubmit=async e=>{e.preventDefault();if(await pinHash(pinDig(e.target.elements.old.value),c.s)!==c.h)return toast('الرمز غير صحيح','bad');
    LS.del(PINK);done(m);pinPanel();toast('أُلغي القفل')}}

/* ---------- ما الجديد: يظهر مرة بعد التحديث (لا يظهر لجوال جديد) ---------- */
const NEWSK='kh:news';
const NEWS=[
  [1,'رابط طلب المواد يحمل قائمة موادك بأسعارها: تختار الورشة منها وترى المجموع، والأسعار تتحدّث عندها وحدها (المزيد ← إرسال رابط الطلب).'],
  [2,'رصيد المحفظة بجانب الصندوق: ما يُدفع أو يُقبض «تحويل / محفظة» له رصيده، ومعه إيداع وسحب وتحويل بينهما (الصندوق).'],
  [3,'فروق الجرد (العجز والزيادة بسعر الكلفة) تظهر في تقرير الربح وتدخل صافي الربح.'],
  [4,'قفل البرنامج برمز على جوالك (الإعدادات ← قفل البرنامج).'],
  [5,'إرسال الفاتورة وكشف الحساب صورةً على واتساب (زر «إرسال كصورة»)، والطباعة على طابعة إيصالات بلوتوث (زر «طباعة بلوتوث»، وعرض الورق من الإعدادات).'],
  [6,'تقارير أعمق (التقارير): المواد الأربح وما بيع بأقل من كلفته والراكدة، والزبائن والورشات بمشترياتهم ومدة سدادهم، واقتراح الطلبية لكل مورد حسب سرعة البيع، ومقارنة الملخص بالفترة السابقة.'],
  [7,'إقفال السنة (الإعدادات ← إقفال السنة والأرشيف): تُحفظ أرصدة آخر السنة وتنتقل حركاتها إلى أرشيف يُفتح للقراءة متى شئت، فيبقى البرنامج سريعاً بعد سنوات من العمل.'],
  [8,'رابط حساب لكل ورشة أو زبون (صفحة الحساب ← «🔗 رابط حسابه»): يرى فيه رصيده ومشاريعه وكشف حسابه، ويختار المواد فيصل طلبه إليك مباشرة (تنبيه «طلب مواد جديد» في الرئيسية)، ويصله تسعيرك فيه.'],
  [9,'الموظفون (الإعدادات ← الموظفون): لكل موظف اسم ورمز، يبيع ويقبض ويصرف للورشات فقط: لا يرى الأرباح ولا الصندوق ولا التقارير، ولا يلغي ولا يعدّل، وتعرف من سجّل كل حركة.'],
  [10,'إصلاحات: تعديل المادة التي عليها حركات يعمل من جديد، والمزامنة تعود وحدها بعد انقطاع الإنترنت، والموظف لا يرى الكلفة ولا المشتريات ولا الموردين ولا يغيّر الأسعار، ولكل مستخدم فاتورته غير المحفوظة. و«دليل الاستعمال» أسفل الإعدادات.']];
const newsTop=NEWS.reduce((m,x)=>Math.max(m,x[0]),0);
/* الجديد الذي لم يره صاحب المحل؛ وجوال جديد (بلا بيانات عند أول عرض للرئيسية) لا جديد عليه */
function newsNew(){if(LS.get(ROLEK,null)!=='shop')return [];const seen=LS.get(NEWSK,null);
  if(seen===null&&!M.itemList.length&&!(M.all||[]).length){LS.set(NEWSK,newsTop);return []}
  return NEWS.filter(x=>x[0]>num(seen))}
const newsBox=()=>{const a=newsNew();return a.length?`<div class="banner news-b"><div class="row sp"><b>جديد في البرنامج</b><button type="button" class="btn sm" data-act="newsOk">حسناً</button></div><ul class="news">${a.map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul></div>`:''};
Object.assign(REQ_ACT,{pinSet:()=>pinSet(),pinOff:()=>pinOff(),pinLock:()=>lockNow(),newsOk:()=>{LS.set(NEWSK,newsTop);render()},
  newsAll:()=>modal('ما الجديد في البرنامج',`<ul class="news">${NEWS.slice().reverse().map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul><div class="row end"><button type="button" class="btn pri" data-x>حسناً</button></div>`)});
Object.assign(REQ_IN,{lkt:e=>{const c=pinCfg();if(c){c.t=num(e.value);LS.set(PINK,c);toast('تم الحفظ')}}});
