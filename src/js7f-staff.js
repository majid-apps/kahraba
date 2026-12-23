/* ---------- الموظفون: اسم ورمز لكل موظف، وصلاحيات محدودة، وسجل بمن سجّل ماذا ----------
   القائمة في إعدادات المحل (M.set.staff: {معرّف: {n الاسم، s وh بصمة الرمز، off موقوف}, o: بصمة رمز المالك}) فتصل أجهزة المحل بالمزامنة،
   ونسخة منها على كل جهاز (kh:staff) يقرؤها شاشة القفل قبل تحميل البيانات. شاشة القفل تختار المستخدم (المالك أو موظف) وتطلب رمزه.
   الموظف يبيع ويقبض ويصرف للورشات ويسجّل المرتجعات، ولا يرى الربح ولا الكلفة ولا الصندوق ولا التقارير ولا الإعدادات، ولا يلغي ولا يعدّل ولا يحذف.
   كل حركة يسجّلها تحمل wo (معرّفه) فيظهر في سجله ونافذة الحركة. هذه حماية داخل البرنامج لا تمنع من يعبث بالجهاز نفسه. */
const STAFFC='kh:staff',WHOK='kh:who';
const STAFF_VIEWS=['home','sell','jobs','items','people','docs','order','reply','acct'];
const STAFF_NEW=['sale','sret','issue','wret','quote'];
const STAFF_DENY=new Set(['voidTx','unvoid','item','itemNew','itemsMenu','starter','importItems','bulkPrice','quickItem','partyEdit','jobNew','jobEdit','jobClose','editTx','editV','bankSet','backup','backupCopy','backupShare','exportItems','scanItems','syStart','syStop','syDrop','retryDead','copyDead','poLow','lateList','repShare','dayShare','ptShare','ptInbox','shareOrderLink','yrClose','yrUndo']);
/* ما لا يراه الموظف من الحركات: المشتريات والجرد (بالكلفة) وحركات الصندوق والمصاريف، وكل ما يخص مورداً */
const STAFF_HIDE=['buy','bret','po','adj','exp','cash'];
const isSup=id=>!!id&&(M.parties[id]||{}).ty==='s';
const stfSees=t=>!isEmp()||!(STAFF_HIDE.includes(t.k)||isSup(t.pid));
const stfAll=()=>{const c=LS.get(STAFFC,null);return c&&typeof c==='object'?c:{}};
const stfIds=()=>Object.keys(stfAll()).filter(k=>k!=='o'&&stfAll()[k]&&typeof stfAll()[k].n==='string');
const stfOn=()=>stfIds().length>0;
const stfName=id=>{const e=stfAll()[id];return e&&e.n?e.n:'موظف سابق'};
const isEmp=()=>!!S.who;
/* لجوال هذا المحل: نسخة قائمة الموظفين وتحقق من أن الموظف المسجَّل ما زال صالحاً */
function staffSync(){if(S.mode!=='local'||LS.get(ROLEK,null)!=='shop')return;
  const s=M.set.staff&&typeof M.set.staff==='object'?M.set.staff:null,old=stfAll();
  if(JSON.stringify(s||{})!==JSON.stringify(old)){if(s)LS.set(STAFFC,s);else LS.del(STAFFC)}
  if(S.who){const e=s&&s[S.who];if(!e||e.off){
    if(!stfOn()&&!pinCfg()&&old.o&&old.o.s)LS.set(PINK,{s:old.o.s,h:old.o.h,t:0,r:null});   // حُذف آخر موظف: جواله يبقى مقفلاً برمز المالك
    const lk=lockNow();stfUser('');if(!lk)render()}}
  document.body.classList.toggle('staff',isEmp())}
const lkNeeded=()=>!!pinCfg()||stfOn();
/* تحقق من رمز مستخدم: who '' = المالك. المالك بصمة هذا الجوال أو بصمة المزامنة؛ ولا رمز للمالك أصلاً = يُفتح له */
async function lkVerify(who,v,rec){const c=pinCfg(),st=stfAll();
  if(!who){const oc=c||(st.o&&typeof st.o.s==='string'?st.o:null);if(!oc)return true;
    return rec?!!(c&&c.r&&await pinHash(v,c.r.s)===c.r.h):await pinHash(v,oc.s)===oc.h}
  const e=st[who];return !rec&&!!e&&!e.off&&typeof e.s==='string'&&await pinHash(v,e.s)===e.h}
/* مستخدم آخر على الجوال نفسه: تُغلق نوافذ من قبله (المفتوحة قبل القفل، لا رابط طلب فُتح أثناءه) ويُنسى ما كان يتصفحه، ولكلٍّ فاتورته غير المحفوظة (draftK) */
function stfUser(who){const ch=who!==S.who;S.who=who;if(who)LS.set(WHOK,who);else LS.del(WHOK);document.body.classList.toggle('staff',isEmp());
  if(ch){$$('#modals .mback').forEach(m=>{if(m.old)m.close()});clearTimeout(dT);ui.f={};ui.back=null;ui.ed=null;loadDraft()}}
function lkLogin(who){stfUser(who||'');ui.job=null;ui.party=null;
  if(isEmp()&&!STAFF_VIEWS.includes(ui.view)){ui.view='home';history.replaceState(null,'','#home')}}
/* المالك: بصمته تصل الأجهزة الأخرى مع القائمة (لتبديل المستخدم عليها) */
function staffOwner(cfg){const st=M.set.staff;if(!st||typeof st!=='object'||!stfIds().length)return;put('meta','staff',{...st,o:{s:cfg.s,h:cfg.h}})}
function staffGuard(a){if(!isEmp())return true;const k=a.dataset.act;
  if(STAFF_DENY.has(k)||(k==='tx'&&M.tx[a.dataset.id]&&!stfSees(M.tx[a.dataset.id]))||(k==='party'&&isSup(a.dataset.id))){toast('هذا الإجراء لصاحب المحل','bad');return false}
  if(k==='new'&&a.dataset.k&&!STAFF_NEW.includes(a.dataset.k)){toast('هذا الإجراء لصاحب المحل','bad');return false}
  if(k==='vch'&&a.dataset.k!=='rcpt'){toast('هذا الإجراء لصاحب المحل','bad');return false}
  return true}
const stfWho=()=>isEmp()?{wo:S.who}:{};

/* ---------- لوحة الإعدادات (المالك) ---------- */
const stfDay=id=>{const d=dstr();let n=0,s=0;for(const t of M.list)if(t.wo===id&&t.d.slice(0,10)===d){n++;if(t.k==='sale'||t.k==='issue')s+=num(t.tot)}return {n,s}};
function staffPanelHtml(){if(curRole()!=='shop'||S.mode!=='local'||isEmp()||!pinCan())return '';const st=M.set.staff&&typeof M.set.staff==='object'?M.set.staff:{},ids=Object.keys(st).filter(k=>k!=='o'&&st[k]&&st[k].n);
  const rows=ids.map(id=>{const e=st[id],d=stfDay(id);return `<div style="border-top:1px solid var(--line);padding-top:10px;margin-top:10px"><b>${esc(e.n)}</b>${e.off?' <span class="tag">موقوف</span>':''} <small class="mute">اليوم: ${fmt(d.n)} حركة${d.s?' · '+fmt(d.s)+' '+esc(cur()):''}</small>
    <div class="row" style="margin-top:6px"><button type="button" class="btn" data-act="stfLog" data-id="${esc(id)}">السجل</button><button type="button" class="btn" data-act="stfPin" data-id="${esc(id)}">تغيير الرمز</button><button type="button" class="btn" data-act="stfOff" data-id="${esc(id)}">${e.off?'تفعيل':'إيقاف'}</button><button type="button" class="btn bad" data-act="stfDel" data-id="${esc(id)}">حذف</button></div></div>`}).join('');
  return `<h2>الموظفون</h2><p class="mute" style="margin-top:0">لكل موظف اسم ورمز: يبيع ويقبض ويصرف للورشات ويسجّل المرتجعات، ولا يرى الأرباح ولا الكلفة ولا الصندوق ولا التقارير، ولا يلغي ولا يعدّل ولا يحذف. وتعرف من سجّل كل حركة. يُسأل عن الرمز عند فتح البرنامج. الحماية داخل البرنامج لا تمنع من يعبث بالجوال نفسه.</p>
   ${rows}<div class="row" style="margin-top:10px"><button type="button" class="btn pri" data-act="stfAdd">+ إضافة موظف</button></div>`}
function staffPanel(){const el=$('#stf');if(!el)return;const h=staffPanelHtml();el.hidden=!h;el.innerHTML=h}
const stfSave=o=>{put('meta','staff',o);staffSync();staffPanel()};
function stfForm(id){const st=M.set.staff&&typeof M.set.staff==='object'?M.set.staff:{},e=id&&st[id];
  const m=modal(e?'تغيير رمز '+e.n:'إضافة موظف',`<form>${e?'':'<div class="fld"><label>اسم الموظف</label><input name="n" maxlength="40" autocomplete="off"></div>'}
   <div class="g2"><div class="fld"><label>رمز الموظف (4 أرقام أو أكثر)</label><input name="p1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></div><div class="fld"><label>أعد كتابته</label><input name="p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></div></div>
   <p class="mute" style="font-size:14px;margin-top:0">يختار الموظف اسمه ويكتب رمزه عند فتح البرنامج. أعطه رمزه بنفسك.</p><div class="row end"><button class="btn pri">حفظ</button></div></form>`);
  $('form',m).onsubmit=async ev=>{ev.preventDefault();const E=ev.target.elements,n=e?e.n:String(E.n.value||'').trim().slice(0,40);
    if(!n)return toast('اكتب اسم الموظف','bad');if(!e&&Object.values(st).some(x=>x&&x.n===n))return toast('يوجد موظف بهذا الاسم','bad');
    const p1=pinDig(E.p1.value);if(p1.length<4||p1.length>12)return toast('الرمز من 4 إلى 12 رقماً','bad');if(p1!==pinDig(E.p2.value))return toast('الرمزان غير متطابقين','bad');
    const c=pinCfg(),s=pinSalt(),h=await pinHash(p1,s),k=e?id:uid();
    stfSave({...st,[k]:{...(e||{}),n,s,h,at:Date.now()},...(c?{o:{s:c.s,h:c.h}}:{})});done(m);toast(e?'تم تغيير الرمز':'أُضيف الموظف: أعطه رمزه')}}
function stfLog(id){const L=M.all.filter(t=>t.wo===id).slice(0,80);
  modal('سجل '+stfName(id),L.length?`<div class="list">${L.map(t=>`<button type="button" class="li" data-act="tx" data-id="${esc(t.id)}"><span class="t"><b>${esc(KINDS[t.k].t)} #${t.no}${t.void?' (ملغاة)':''}</b><small>${esc(pname(t.pid)||'بلا حساب')} · ${fdate(t.d)} ${esc(t.d.slice(11,16))}</small></span><span class="v"><b class="num">${fmt(txAmount(t))}</b></span></button>`).join('')}</div>`:'<div class="empty">لم يسجّل حركات بعد</div>')}
Object.assign(REQ_ACT,{
  stfAdd:()=>{if(!pinCfg())return toast('ضع رمز قفل للبرنامج أولاً (قفل البرنامج): رمزك هو ما يحمي صلاحياتك','bad');stfForm(null)},
  stfPin:a=>stfForm(a.dataset.id),stfLog:a=>stfLog(a.dataset.id),
  stfOff:a=>{const st=M.set.staff||{},e=st[a.dataset.id];if(!e)return;stfSave({...st,[a.dataset.id]:{...e,off:e.off?0:1}})},
  stfDel:async a=>{const st={...(M.set.staff||{})},e=st[a.dataset.id];if(!e||!(await ask(`حذف الموظف «${e.n}»؟ تبقى حركاته المسجّلة.`,'حذف',true)))return;delete st[a.dataset.id];LS.del(DRAFTK+':'+a.dataset.id);
    if(!Object.keys(st).some(k=>k!=='o'))stfSave(null);else stfSave(st)}});
