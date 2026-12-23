/* ---------- الشاشات ---------- */
const V={};
function txRow(t,mode){const K=KINDS[t.k]||{t:t.k};const rest=num(t.tot)-num(t.paid);
  const sub=[fdate(t.d)+' '+ftime(t.d),pname(t.pid),jname(t.jid),t.k==='exp'?t.ec:'',t.k==='cash'?MV[mvOf(t)][0]:'',t.pm==='disc'?'خصم':t.pm==='bank'?'تحويل':'',t.void?'ملغاة':'',t.note].filter(Boolean).join(' · ');
  let v;if(mode==='cash'||mode==='bank'){const c=mode==='bank'?bankOf(t):cashOf(t);v=`<b class="num ${c<0?'neg':'pos'}">${c>0?'+':''}${fmt(c)}</b>`}
  else v=`<b class="num">${fmt(txAmount(t))}</b>${K.pay&&rest>0.009&&!t.void?`<small class="owe">${['sale','issue','buy'].includes(t.k)?'آجل':'على الحساب'} ${fmt(rest)}</small>`:''}`;
  return `<button type="button" class="li${t.void?' void':''}" data-act="tx" data-id="${esc(t.id)}"><span class="t"><b>${esc(K.t)} <span class="num">#${t.no||''}</span></b><small>${esc(sub)}</small></span><span class="v">${v}</span></button>`}
const txList=(a,empty='لا توجد حركات بعد',mode)=>a.length?`<div class="list">${a.map(t=>txRow(t,mode)).join('')}</div>`:`<div class="empty">${esc(empty)}</div>`;
function barsHtml(from,to,days){const n=Math.round((pdate(to)-pdate(from))/864e5)+1;if(n<1||n>62)return '';let mx=0;const ds=[];
  for(let i=0;i<n;i++){const d=addDays(from,i);const v=Math.max(0,days[d]||0);ds.push([d,v]);if(v>mx)mx=v}
  const td=dstr();return `<div class="bars" role="img" aria-label="المبيعات اليومية">${ds.map(([d,v])=>`<div class="${d===td?'td':''}" title="${fdate(d)}: ${fmt(v)}"><i>${v&&n<=16?short(v):''}</i><span style="height:${mx?Math.max(1,v/mx*100):0}%"></span><em>${n<=16||+d.slice(8)%5===1?+d.slice(8):''}</em></div>`).join('')}</div>`}
const hbars=(rows,fmtv=fmt)=>{const mx=Math.max(1,...rows.map(r=>Math.abs(r[1])));return rows.map(([l,v])=>`<div class="hbar"><span>${esc(l)}</span><span class="b"><i style="width:${Math.max(0,v)/mx*100}%"></i></span><b class="num">${fmtv(v)}</b></div>`).join('')};
const navIcon=v=>{const s=$(`#nav a[data-v="${v}"] svg`);return s?s.outerHTML:''};
function banner(){if(S.mode==='view')return '';
  const un=ui.ed&&ui.ed.L.length&&ui.view!=='sell'?`<div class="banner">لديك ${esc(KINDS[ui.ed.k].t)} غير محفوظة (${ui.ed.L.length} مادة). <a href="#sell">متابعتها</a></div>`:'';
  if(isEmp())return (ui.view==='home'?`<div class="banner">أنت: <b>${esc(stfName(S.who))}</b>. <button type="button" class="lnk" data-act="pinLock">تبديل المستخدم</button></div>`:'')+un;
  let h=(ui.view==='home'?newsBox():'')+ptBanner();
  if(S.mode==='local'&&!SY.on)h+=SY.ok?`<div class="banner">البيانات محفوظة على هذا الجهاز فقط. <a href="#settings">شغّل المزامنة</a> لتُحفظ على السيرفر مشفّرة وتعمل من أكثر من جوال.</div>`:`<div class="banner">البيانات محفوظة على هذا الجهاز فقط. أرسل نسخة احتياطية من «الإعدادات» بين حين وآخر.</div>`;
  if(SY.on&&SY.err&&SY.err!=='net'&&SY.err!=='rate')h+=`<div class="banner bad">المزامنة متوقفة: ${esc(syErrTxt(SY.err))}.</div>`;
  if(S.mode==='cloud'&&S.slow&&S.loaded.size<COLS.length)h+=`<div class="banner bad">لم تصل البيانات من السحابة بعد (الاتصال ضعيف). ما تحفظه الآن يُرسل تلقائياً عند عودة الاتصال.</div>`;
  if(S.dead.length)h+=`<div class="banner bad">${S.dead.length} عملية لم تُحفظ في السحابة. افتح <a href="#settings">الإعدادات</a> لإعادة المحاولة.</div>`;
  if(ui.view==='home'&&M.all.length>=20){const lb=M.set.lastBk,dd=lb?Math.round((pdate(dstr())-pdate(lb))/864e5):999;if(dd>14)h+=`<div class="banner">${lb?`آخر نسخة احتياطية قبل ${dd} يوماً`:'لم تحفظ نسخة احتياطية بعد'}. <button type="button" class="lnk" data-act="backupShare">أرسلها الآن إلى واتساب أو Drive</button></div>`}
  if(!rate()&&Object.values(M.items).some(it=>it.usd&&!it.del))h+=`<div class="banner bad">بعض المواد مسعّرة بالدولار وسعر الصرف غير محدد، فتُحسب أسعارها كأن الدولار = 1. <a href="#settings">حدّد سعر الصرف</a></div>`;
  return h+un}

const QI={cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2"/></svg>',box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',coin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>',bill:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',cube:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16v13H4zM2 4h20v3H2zM10 11h4"/></svg>'};
V.home=()=>{const td=dstr(),a=agg(td,td);
  const debt=M.partyList.filter(p=>p.ty!=='s').reduce((s,p)=>s+Math.max(0,M.bal[p.id]||0),0);
  const low=lowItems(),open=M.jobList.filter(j=>j.st!=='closed').sort((x,y)=>jobRem(y.id)-jobRem(x.id));
  const fresh=!M.itemList.length&&!M.list.length&&!isEmp(),late=lateDebts();
  return `${banner()}${late.length&&S.mode!=='view'&&!isEmp()?`<div class="banner">${late.length===1?'حساب واحد عليه':late.length+' حسابات عليها'} دين أقدم من ${LATE} يوماً (المجموع ${fmt(late.reduce((s,x)=>s+x.b,0))}). <button type="button" class="lnk" data-act="lateList">عرض وتذكير</button></div>`:''}
  <section class="hero">
   <div class="hero-top"><div><small>${new Date().getHours()<12?'صباح الخير':'مساء الخير'}</small><h1>${esc(M.set.name||DEF.name)}</h1></div><span class="hero-date">${DAYS[new Date().getDay()]}<b class="num">${fdate(td)}</b></span></div>
   <div class="hero-main"><small>مبيعات اليوم · ${esc(cur())}</small><b class="num">${fmt(a.rev)}</b><span>${a.cnt} فاتورة${a.ret?` · مرتجع ${fmt(a.ret)}`:''}</span></div>
   <div class="hero-stats">
    ${isEmp()?'':`<a href="#reports"><small>ربح اليوم</small><b class="num">${fmt(a.gp)}</b></a><a href="#cash"><small>الصندوق</small><b class="num">${fmt(M.cash)}</b></a>`}
    <a href="#people"><small>ديون لنا</small><b class="num">${fmt(debt)}</b></a></div></section>
  <div class="sell2">
   <button type="button" class="gold" data-act="new" data-k="sale" data-lv="r">${QI.cart}<span><b>بيع مفرق</b><small>بالقطعة للزبون</small></span></button>
   <button type="button" class="gold alt" data-act="new" data-k="sale" data-lv="w">${QI.box}<span><b>بيع جملة</b><small>بأسعار الجملة</small></span></button></div>
  <div class="acts">
   <button type="button" data-act="new" data-k="issue">${QI.out}<span>صرف لورشة</span></button>
   <button type="button" data-act="new" data-k="wret">${QI.back}<span>زوائد ورشة</span></button>
   <button type="button" data-act="new" data-k="sret">${QI.undo}<span>مرتجع بيع</span></button>
   <button type="button" data-act="new" data-k="buy">${QI.truck}<span>شراء بضاعة</span></button>
   <button type="button" data-act="vch" data-k="rcpt">${QI.coin}<span>قبض دفعة</span></button>
   <button type="button" data-act="vch" data-k="exp">${QI.bill}<span>مصروف</span></button>
   <button type="button" data-act="new" data-k="quote">${QI.doc}<span>عرض سعر</span></button>
   <a href="#items">${QI.cube}<span>المواد</span></a></div>
  ${fresh?`<div class="panel start sec"><h2>أهلاً بك — ابدأ بثلاث خطوات</h2><ol style="margin:8px 0 0;padding-inline-start:22px;line-height:2">
   <li>اكتب اسم المحل وهاتفه من <a href="#settings">الإعدادات</a> (يظهران على الفاتورة).</li>
   <li>أضف المواد: <button type="button" class="btn sm pri" data-act="starter">قائمة مواد كهربائية جاهزة</button> ثم عدّل أسعارها، أو <button type="button" class="btn sm" data-act="importItems">الصقها من إكسل</button></li>
   <li>أضف الورشات والزبائن من <a href="#people">الحسابات</a>، وافتح لكل بيت أو محل «مشروعاً» تصرف له المواد وتستلم زوائده.</li></ol></div>`:''}
  <section class="sec panel"><div class="row sp" style="margin-bottom:6px"><h2>مبيعات آخر 14 يوماً</h2><small class="num">${(()=>{const f=addDays(td,-13);return fmt(agg(f,td).rev)})()}</small></div>${(()=>{const f=addDays(td,-13),g=agg(f,td);return g.rev?barsHtml(f,td,g.days):'<div class="empty">لا مبيعات بعد — ستظهر هنا أول فاتورة</div>'})()}</section>
  <div class="two sec">
   <section><div class="row sp" style="margin-bottom:10px"><h2>مشاريع مفتوحة (${open.length})</h2><a href="#jobs" class="btn sm">الكل</a></div>
    ${open.length?`<div class="list">${open.slice(0,6).map(jobLi).join('')}</div>`:'<div class="empty">لا مشاريع مفتوحة</div>'}</section>
   <section><div class="row sp" style="margin-bottom:10px"><h2>مواد ناقصة (${low.length})</h2>${isEmp()?'':'<a href="#orders" class="btn sm">الطلبية</a>'}</div>
    ${low.length?`<div class="list">${low.slice(0,6).map(it=>`<button type="button" class="li" data-act="item" data-id="${esc(it.id)}"><span class="t"><b>${esc(it.n)}</b><small>${esc(it.c||'')}</small></span><span class="v"><b class="num ${(M.stock[it.id]||0)<=0?'neg':'owe'}">${fq(M.stock[it.id]||0)}</b><small>الحد ${fq(it.min)}</small></span></button>`).join('')}</div>`:'<div class="empty">لا نواقص</div>'}</section></div>
  <section class="sec"><div class="row sp" style="margin-bottom:10px"><h2>آخر الحركات</h2><a href="#docs" class="btn sm">السجل</a></div>${txList(M.list.filter(stfSees).slice(0,10))}</section>`};

function jobLi(j){const a=M.ja[j.id]||{iss:0,ret:0};const rem=jobRem(j.id);
  return `<button type="button" class="li" data-act="job" data-id="${esc(j.id)}"><span class="t"><b>${esc(j.n)}</b><small>${esc(pname(j.pid)||'—')} · ${esc(j.kind||'')} · ${fdate(j.d)}${j.st==='closed'?' · منتهٍ':''}</small></span><span class="v"><b class="num">${fmt(a.iss-a.ret)}</b><small class="${rem>0.009?'owe':''}">${rem>0.009?'باقي '+fmt(rem):rem<-0.009?'له '+fmt(-rem):'مسدّد'}</small></span></button>`}
V.jobs=()=>{if(ui.job&&M.jobs[ui.job])return jobView(ui.job);
  const f=ui.f.jobs||(ui.f.jobs={st:'open',q:''});ui.live=()=>{$('#jl').innerHTML=jobCards()};
  return `${banner()}<div class="head"><h1>مشاريع الورشات</h1><button type="button" class="btn pri" data-act="jobNew">+ مشروع جديد</button></div>
  <p class="mute" style="margin-top:-6px">لكل بيت أو محل أو متجر مشروع: تصرف له المواد على دفعات، وفي النهاية تُرجِع الورشة الزوائد فتُخصم من الحساب تلقائياً.</p>
  <div class="row" style="margin-bottom:12px"><div class="seg">${seg('jst',[['open','مفتوحة'],['closed','منتهية'],['all','الكل']],f.st)}</div><input class="grow" data-in="jq" placeholder="ابحث باسم المشروع أو الورشة أو صاحبه" value="${esc(f.q)}" autocomplete="off"></div>
  <div id="jl">${jobCards()}</div>`};
function jobCards(){const f=ui.f.jobs,q=norm(f.q);
  const a=M.jobList.filter(j=>(f.st==='all'||(f.st==='closed'?j.st==='closed':j.st!=='closed'))&&(!q||norm(j.n+' '+pname(j.pid)+' '+(j.own||'')+' '+(j.addr||'')).includes(q)));
  if(!a.length)return `<div class="empty">${M.jobList.length?'لا نتائج':'لا مشاريع بعد. أنشئ مشروعاً لكل بيت أو محل تعمل فيه ورشة.'}</div>`;
  return `<div class="list">${a.map(jobLi).join('')}</div>`}
function jobView(id){const j=M.jobs[id],a=M.ja[id],rem=jobRem(id);const {rows,txs}=jobMat(id);const w=M.parties[j.pid];
  const info=[w?`الورشة: <a href="#people" data-act="party" data-id="${esc(w.id)}">${esc(w.n)}</a>`:'',esc(j.kind||''),j.own?'صاحب المشروع: '+esc(j.own):'',j.ph?`<span class="num">${esc(j.ph)}</span>`:'',esc(j.addr||''),'بدأ '+fdate(j.d),esc(j.note||'')].filter(Boolean).join(' · ');
  return `<div class="ed-head"><button type="button" class="btn" data-act="jobBack">→ المشاريع</button><h1>${esc(j.n)}</h1><span class="tag ${j.st==='closed'?'':'y'}">${j.st==='closed'?'منتهٍ':'مفتوح'}</span></div>
  <p class="mute" style="margin-top:0">${info}</p>
  <div class="kpis"><div class="kpi"><small>المصروف</small><b class="num">${fmt(a.iss)}</b></div><div class="kpi"><small>الزوائد المرتجعة</small><b class="num">${fmt(a.ret)}</b></div>
   <div class="kpi hi"><small>صافي المواد</small><b class="num">${fmt(a.iss-a.ret)}</b></div><div class="kpi"><small>المدفوع${a.disc?' والخصم':''}</small><b class="num">${fmt(a.paid+a.disc)}</b></div>
   <div class="kpi"><small>${rem>=0?'الباقي':'له'}</small><b class="num ${rem>0.009?'owe':''}">${fmt(Math.abs(rem))}</b></div></div>
  <div class="quick">
   <button type="button" class="btn pri" data-act="new" data-k="issue" data-job="${esc(id)}">صرف مواد</button>
   <button type="button" class="btn pri" data-act="new" data-k="wret" data-job="${esc(id)}">إرجاع زوائد</button>
   <button type="button" class="btn" data-act="vch" data-k="rcpt" data-job="${esc(id)}">قبض دفعة</button>
   <button type="button" class="btn" data-act="vch" data-k="rcpt" data-pm="disc" data-job="${esc(id)}">خصم على المشروع</button>
   <button type="button" class="btn" data-act="jobShare" data-id="${esc(id)}">كشف المشروع</button>
   <button type="button" class="btn" data-act="jobEdit" data-id="${esc(id)}">تعديل</button>
   <button type="button" class="btn" data-act="jobClose" data-id="${esc(id)}">${j.st==='closed'?'إعادة فتح':'إنهاء المشروع'}</button></div>
  <section class="sec"><h2>المواد: مصروف − مرتجع = صافي</h2>${rows.length?`<div class="scroll"><table><thead><tr><th>المادة</th><th class="n">مصروف</th><th class="n">مرتجع</th><th class="n">صافي</th><th class="n hm">السعر</th><th class="n">القيمة</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.n)}</td><td class="n">${fq(r.iq)}</td><td class="n">${r.rq?fq(r.rq):'—'}</td><td class="n"><b>${fq(r.nq)}</b> <small class="hm">${esc(r.u||'')}</small></td><td class="n hm">${fmt(r.p)}</td><td class="n">${fmt(r.nv)}</td></tr>`).join('')}</tbody><tfoot><tr><td>المجموع</td><td></td><td></td><td></td><td class="hm"></td><td class="n">${fmt(a.iss-a.ret)}</td></tr></tfoot></table></div>`:'<div class="empty">لم يُصرف شيء بعد</div>'}</section>
  ${rows.length&&!isEmp()?`<p class="mute" style="font-size:14px">ربح المحل من هذا المشروع: <b class="num">${fmt(a.iss-a.ret-a.disc-rows.reduce((s,r)=>s+(r.i?r.nq*r.c:0),0))}</b></p>`:''}
  <section class="sec"><h2>الحركات</h2>${txList(txs.slice().reverse(),'لا حركات بعد')}</section>`}

V.items=()=>{const f=ui.f.items||(ui.f.items={q:'',cat:'',flt:'all',lim:150});ui.live=()=>{$('#il').innerHTML=itemRows()};
  const val=M.itemList.reduce((s,it)=>s+Math.max(0,M.stock[it.id]||0)*costOf(it),0);
  return `${banner()}<div class="head"><h1>المواد <small class="num">(${M.itemList.length})</small></h1>${isEmp()?'<button type="button" class="btn" data-act="priceList">قائمة أسعار</button>':'<button type="button" class="btn pri" data-act="itemNew">+ مادة</button><button type="button" class="btn" data-act="itemsMenu">أدوات…</button>'}</div>
  <div class="row" style="margin-bottom:8px"><input class="grow" data-in="iq" placeholder="ابحث بالاسم أو الكود" value="${esc(f.q)}" autocomplete="off"><div class="seg">${seg('iflt',[['all','الكل'],['low','ناقص'],['out','نفد']],f.flt)}</div></div>
  <div class="chips" style="margin-bottom:10px">${['',...cats()].map(c=>`<button type="button" class="chip${f.cat===c?' on':''}" data-act="icat" data-v="${esc(c)}">${c?esc(c):'كل التصنيفات'}</button>`).join('')}</div>
  ${isEmp()?'':`<p class="mute" style="margin:0 0 8px;font-size:14px">قيمة المخزون بسعر الكلفة: <b class="num">${fmt(val)}</b> ${esc(cur())}${rate()?` · الدولار = ${fmt(rate())}`:''}</p>`}
  <div id="il">${itemRows()}</div>`};
function itemRows(){const f=ui.f.items,qs=norm(f.q).split(' ').filter(Boolean),own=!isEmp();
  if(!M.itemList.length)return !own?'<div class="empty">لا مواد بعد</div>':`<div class="empty"><p style="margin-top:0">لا مواد بعد.</p><div class="row" style="justify-content:center"><button type="button" class="btn pri" data-act="starter">أضف قائمة مواد كهربائية جاهزة</button><button type="button" class="btn" data-act="scanItems">📷 من صورة فاتورة أو بالصوت</button><button type="button" class="btn" data-act="importItems">لصق من إكسل</button></div></div>`;
  let a=M.itemList.filter(it=>(!f.cat||it.c===f.cat)&&qs.every(w=>M.sx[it.id].includes(w)));
  if(f.flt==='low')a=a.filter(it=>num(it.min)>0&&(M.stock[it.id]||0)<=num(it.min));
  if(f.flt==='out')a=a.filter(it=>(M.stock[it.id]||0)<=0);
  if(!a.length)return '<div class="empty">لا نتائج</div>';const n=a.length;a=a.slice(0,f.lim);
  return `<div class="scroll"><table class="stack"><thead><tr><th>المادة</th><th class="n">المخزون</th><th class="n">مفرق</th><th class="n hm">جملة</th><th class="n hm">ورشات</th>${own?'<th class="n hm">الكلفة</th>':''}</tr></thead><tbody>${a.map(it=>{const s=M.stock[it.id]||0,low=num(it.min)>0&&s<=num(it.min);
    return `<tr class="click" data-act="item" data-id="${esc(it.id)}"><td><b>${esc(it.n)}</b>${it.usd?' <span class="tag">$</span>':''}<br><small class="mute">${esc(it.c||'')}${it.k?' · '+esc(it.k):''}${hasU2(it)?` · ${esc(it.u2)} = ${fq(it.f2)} ${esc(it.u||'')}`:''}</small><span class="so">جملة ${fmt(priceOf(it,'w'))} · ورشات ${fmt(priceOf(it,'j'))}${own?` · كلفة ${fmt(costOf(it))}`:''}</span></td><td class="n ${s<=0?'neg':low?'owe':''}">${fq(s)} <small>${esc(it.u||'')}</small></td><td class="n">${fmt(priceOf(it,'r'))}</td><td class="n hm">${fmt(priceOf(it,'w'))}</td><td class="n hm">${fmt(priceOf(it,'j'))}</td>${own?`<td class="n hm">${fmt(costOf(it))}</td>`:''}</tr>`}).join('')}</tbody></table></div>
  ${n>f.lim?`<div class="row" style="justify-content:center;margin-top:10px"><button type="button" class="btn" data-act="imore">عرض المزيد (${n-f.lim})</button></div>`:''}`}

V.people=()=>{if(ui.party&&M.parties[ui.party])return partyView(ui.party);
  const f=ui.f.people||(ui.f.people={ty:'c',q:''});ui.live=()=>{$('#pl').innerHTML=partyRows()};
  const sum=(ty,sg)=>M.partyList.filter(p=>p.ty===ty).reduce((s,p)=>s+Math.max(0,sg*(M.bal[p.id]||0)),0);
  return `${banner()}<div class="head"><h1>الحسابات</h1><button type="button" class="btn pri" data-act="partyNew">+ حساب</button></div>
  <div class="kpis" style="margin-bottom:12px"><div class="kpi"><small>على الزبائن</small><b class="num owe">${fmt(sum('c',1))}</b></div><div class="kpi"><small>على الورشات</small><b class="num owe">${fmt(sum('w',1))}</b></div>${isEmp()?'':`<div class="kpi"><small>علينا للموردين</small><b class="num">${fmt(sum('s',-1))}</b></div>`}</div>
  <div class="row" style="margin-bottom:12px"><div class="seg">${seg('pty',[['c','الزبائن'],['w','الورشات'],...(isEmp()?[]:[['s','الموردون']]),['late',`متأخرة${lateDebts().length?' ('+lateDebts().length+')':''}`]],f.ty)}</div><input class="grow" data-in="pq" placeholder="ابحث بالاسم أو الهاتف" value="${esc(f.q)}" autocomplete="off"></div>
  <div id="pl">${partyRows()}</div>`};
function partyRows(){const f=ui.f.people,q=norm(f.q);
  if(f.ty==='late'){const a=lateDebts().filter(x=>!q||norm(M.parties[x.id].n+' '+(M.parties[x.id].ph||'')).includes(q));
    if(!a.length)return `<div class="empty">${q?'لا نتائج':`لا ديون أقدم من ${LATE} يوماً`}</div>`;
    return `<p class="mute" style="margin:0 0 8px">من عليه دين لم يُسدَّد منذ أكثر من ${LATE} يوماً. «تذكير» يرسل له كشف حسابه على واتساب.</p><div class="list">${a.map(x=>{const p=M.parties[x.id];
      return `<div class="li"><button type="button" class="t lirow" data-act="party" data-id="${esc(p.id)}"><b>${esc(p.n)}</b><small><span class="owe">${ageTxt(x.d)}</span>${p.ph?` · <span class="num">${esc(p.ph)}</span>`:''}</small></button><span class="v">${balTag(p.id)}</span><button type="button" class="btn sm" data-act="stmtShare" data-id="${esc(p.id)}">تذكير</button></div>`}).join('')}</div>`}
  const a=M.partyList.filter(p=>p.ty===f.ty&&(!q||norm(p.n+' '+(p.ph||'')).includes(q))).sort((x,y)=>Math.abs(M.bal[y.id]||0)-Math.abs(M.bal[x.id]||0)||String(x.n).localeCompare(String(y.n),'ar'));
  if(!a.length)return `<div class="empty">${q?'لا نتائج':'لا '+({c:'زبائن',w:'ورشات',s:'موردين'})[f.ty]+' بعد'}</div>`;
  return `<div class="list">${a.slice(0,400).map(p=>{const oj=p.ty==='w'?M.jobList.filter(j=>j.pid===p.id&&j.st!=='closed').length:0;
    return `<button type="button" class="li" data-act="party" data-id="${esc(p.id)}"><span class="t"><b>${esc(p.n)}</b><small>${p.ph?`<span class="num">${esc(p.ph)}</span>`:'—'}${oj?` · ${oj} مشروع مفتوح`:''}</small></span><span class="v">${balTag(p.id)}</span></button>`}).join('')}</div>`}
const stmtLabel=t=>`${KINDS[t.k].t} #${t.no}${t.jid?' — '+jname(t.jid):''}${t.pm==='disc'?' (خصم)':''}${t.note?' — '+t.note:''}`;
function stmtTable(id){const rows=stmt(id),b0=b0Of(id),b0t=M.yr&&num(M.yr.db[id])?'الرصيد حتى '+fdate(M.yr.to):'رصيد سابق';
  if(!rows.length&&!b0)return '<div class="empty">لا حركات بعد</div>';
  return `<div class="scroll"><table><thead><tr><th class="hm">التاريخ</th><th>البيان</th><th class="n">عليه</th><th class="n">له</th><th class="n">الرصيد</th></tr></thead><tbody>${rows.slice(-300).reverse().map(r=>`<tr class="click" data-act="tx" data-id="${esc(r.t.id)}"><td class="num hm">${fdate(r.t.d)}</td><td>${esc(stmtLabel(r.t))}<span class="so num">${fdate(r.t.d)}</span></td><td class="n">${r.dr?fmt(r.dr):''}</td><td class="n">${r.cr?fmt(r.cr):''}</td><td class="n">${balTxt(r.bal)}</td></tr>`).join('')}${b0?`<tr><td class="hm"></td><td>${b0t}</td><td class="n">${b0>0?fmt(b0):''}</td><td class="n">${b0<0?fmt(-b0):''}</td><td class="n">${balTxt(b0)}</td></tr>`:''}</tbody></table></div>`}
function partyView(id){const p=M.parties[id],b=r2(M.bal[id]||0),jobs=p.ty==='w'?M.jobList.filter(j=>j.pid===id):[];const sid=esc(id);
  return `<div class="ed-head"><button type="button" class="btn" data-act="partyBack">→ الحسابات</button><h1>${esc(p.n)}</h1><span class="tag">${PT[p.ty]}</span></div>
  <p class="mute" style="margin-top:0">${[p.ph?`<span class="num">${esc(p.ph)}</span>`:'',esc(p.addr||''),p.ty!=='s'?'السعر: '+LV[p.lv||(p.ty==='w'?'j':'r')]:'',esc(p.note||'')].filter(Boolean).join(' · ')}</p>
  <div class="kpis"><div class="kpi hi"><small>الرصيد الآن</small><b class="num">${balTxt(b)}</b></div></div>
  <div class="quick">
   ${p.ty!=='s'?`<button type="button" class="btn pri" data-act="vch" data-k="rcpt" data-pid="${sid}">قبض دفعة</button>`:`<button type="button" class="btn pri" data-act="vch" data-k="pay" data-pid="${sid}">دفع للمورد</button>`}
   ${p.ty==='c'?`<button type="button" class="btn" data-act="new" data-k="sale" data-pid="${sid}">فاتورة بيع</button>`:''}
   ${p.ty==='w'?`<button type="button" class="btn" data-act="jobNew" data-pid="${sid}">مشروع جديد</button><button type="button" class="btn" data-act="new" data-k="sale" data-pid="${sid}">بيع مباشر</button>`:''}
   ${p.ty==='s'?`<button type="button" class="btn" data-act="new" data-k="buy" data-pid="${sid}">فاتورة شراء</button><button type="button" class="btn" data-act="new" data-k="po" data-pid="${sid}">طلبية</button>`:''}
   ${p.ty!=='s'?`<button type="button" class="btn" data-act="vch" data-k="pay" data-pid="${sid}">إرجاع مبلغ له</button>`:`<button type="button" class="btn" data-act="vch" data-k="rcpt" data-pid="${sid}">قبض منه</button>`}
   <button type="button" class="btn" data-act="stmtShare" data-id="${sid}">كشف حساب / تذكير</button>
   ${p.ty!=='s'&&S.mode==='local'?`<button type="button" class="btn" data-act="ptShare" data-id="${sid}">🔗 رابط حسابه${ptTok(id)?' ✓':''}</button>`:''}
   <button type="button" class="btn" data-act="partyEdit" data-id="${sid}">تعديل</button></div>
  ${jobs.length?`<section class="sec"><h2>مشاريع الورشة</h2><div class="list">${jobs.map(jobLi).join('')}</div></section>`:''}
  <section class="sec"><h2>كشف الحساب</h2>${stmtTable(id)}</section>`}

V.docs=()=>{const f=ui.f.docs||(ui.f.docs={k:'',from:addDays(dstr(),-30),to:dstr(),q:''});ui.live=()=>{$('#dl').innerHTML=docRows()};
  return `${banner()}<div class="head"><h1>الفواتير والسندات</h1></div>
  <div class="row" style="margin-bottom:10px"><select data-in="dk" style="max-width:230px" aria-label="النوع"><option value="">كل الأنواع</option>${Object.entries(KINDS).filter(([k])=>!isEmp()||!STAFF_HIDE.includes(k)).map(([k,v])=>`<option value="${k}" ${f.k===k?'selected':''}>${v.t}</option>`).join('')}</select>
  <input type="date" data-in="dfrom" value="${f.from}" style="max-width:170px" aria-label="من"><input type="date" data-in="dto" value="${f.to}" style="max-width:170px" aria-label="إلى"><input class="grow" data-in="dq" placeholder="رقم أو اسم أو ملاحظة" value="${esc(f.q)}" autocomplete="off"></div>
  <div id="dl">${docRows()}</div>`};
function docRows(){const f=ui.f.docs,q=norm(f.q),qn=num(f.q),from=f.from||'0',to=f.to||'9';
  const a=M.all.filter(t=>{const d=t.d.slice(0,10);return stfSees(t)&&(!f.k||t.k===f.k)&&d>=from&&d<=to&&(!q||(qn&&t.no===qn)||norm(pname(t.pid)+' '+jname(t.jid)+' '+(t.note||'')+' '+(t.ec||'')).includes(q))});
  const sum=a.filter(t=>!t.void).reduce((s,t)=>s+txAmount(t),0);
  return `<p class="mute" style="margin-top:0">${a.length} حركة${f.k?` · المجموع <b class="num">${fmt(sum)}</b>`:''}</p>${txList(a.slice(0,300),'لا حركات في هذه الفترة')}`}

V.buy=()=>`${banner()}<div class="head"><h1>المشتريات</h1></div>
  <div class="quick"><button type="button" class="btn pri" data-act="new" data-k="buy">فاتورة شراء</button><button type="button" class="btn" data-act="new" data-k="bret">مرتجع شراء</button><button type="button" class="btn" data-act="new" data-k="po">طلبية لمورد</button><a class="btn" href="#orders">المواد الناقصة</a><button type="button" class="btn" data-act="partyNew" data-ty="s">+ مورد</button></div>
  <section class="sec"><h2>آخر المشتريات والطلبيات</h2>${txList(M.all.filter(t=>['buy','bret','po'].includes(t.k)).slice(0,100),'لا مشتريات بعد')}</section>`;

V.cash=()=>{const f=ui.f.cash||(ui.f.cash={d:dstr()});const d=f.d;
  const txs=M.list.filter(t=>t.d.slice(0,10)===d&&cashOf(t)!==0);let inn=0,out=0;const by={};
  for(const t of txs){const c=cashOf(t);if(c>0)inn+=c;else out-=c;const k=t.k==='exp'?'مصروف: '+(t.ec||'أخرى'):t.k==='cash'?MV[mvOf(t)][0]:KINDS[t.k].t;by[k]=(by[k]||0)+c}
  const btx=M.list.filter(t=>t.d.slice(0,10)===d&&bankOf(t)!==0);let bin=0,bout=0;for(const t of btx){const c=bankOf(t);if(c>0)bin+=c;else bout-=c}
  const end=cash0Of()+M.list.filter(t=>t.d.slice(0,10)<=d).reduce((s,t)=>s+cashOf(t),0),open=end-inn+out;
  return `${banner()}<div class="head"><h1>الصندوق</h1><input type="date" data-in="cd" value="${d}" style="max-width:180px" aria-label="اليوم"></div>
  <div class="kpis"><div class="kpi hi"><small>في الصندوق الآن</small><b class="num">${fmt(M.cash)}</b></div>${M.bankUsed?`<div class="kpi hi"><small>في المحفظة الآن</small><b class="num">${fmt(M.bank)}</b></div>`:''}<div class="kpi"><small>رصيد بداية اليوم</small><b class="num">${fmt(open)}</b></div><div class="kpi"><small>داخل</small><b class="num pos">${fmt(inn)}</b></div><div class="kpi"><small>خارج</small><b class="num neg">${fmt(out)}</b></div><div class="kpi"><small>رصيد نهاية اليوم</small><b class="num">${fmt(end)}</b></div></div>
  <div class="quick"><button type="button" class="btn pri" data-act="vch" data-k="exp">مصروف</button><button type="button" class="btn" data-act="vch" data-k="rcpt">قبض من حساب</button><button type="button" class="btn" data-act="vch" data-k="pay">دفع لحساب</button><button type="button" class="btn" data-act="vch" data-k="cash" data-dir="in">إيداع في الصندوق</button><button type="button" class="btn" data-act="vch" data-k="cash" data-dir="out">سحب من الصندوق</button><button type="button" class="btn" data-act="vch" data-k="cash" data-mv="bin">حركة المحفظة</button><button type="button" class="btn" data-act="vch" data-k="cash" data-mv="c2b">تحويل صندوق ⇄ محفظة</button><button type="button" class="btn" data-act="dayShare" data-d="${d}">تقرير إقفال اليوم</button></div>
  ${Object.keys(by).length?`<section class="sec"><h2>حسب النوع</h2><table><tbody>${Object.entries(by).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="n ${v<0?'neg':'pos'}">${v>0?'+':''}${fmt(v)}</td></tr>`).join('')}</tbody></table></section>`:''}
  <section class="sec"><h2>حركات الصندوق</h2>${txList(txs,'لا حركة نقدية في هذا اليوم','cash')}</section>
  ${M.bankUsed?`<section class="sec"><div class="row sp" style="margin-bottom:6px"><h2>المحفظة (تحويل / محفظة)</h2><button type="button" class="btn sm" data-act="bankSet">ضبط الرصيد</button></div>
   <p class="mute" style="margin:0 0 8px">في هذا اليوم: داخل <b class="num pos">${fmt(bin)}</b> · خارج <b class="num neg">${fmt(bout)}</b></p>${txList(btx,'لا حركة في المحفظة في هذا اليوم','bank')}</section>`:''}
  <p class="mute" style="font-size:14px">ما يُدفع أو يُقبض «تحويل / محفظة» يدخل رصيد المحفظة لا الصندوق. الرصيدان الافتتاحيان من الإعدادات.</p>`};

V.orders=()=>{const low=lowItems();
  return `${banner()}<div class="head"><h1>الطلبيات</h1></div>
  <section><div class="row sp" style="margin-bottom:8px"><h2>مواد ناقصة (${low.length})</h2><div class="row">${low.length?'<button type="button" class="btn pri" data-act="poLow">طلبية بالنواقص</button>':''}<button type="button" class="btn" data-act="reoGo">اقتراح حسب سرعة البيع</button></div></div>
  <p class="mute" style="margin-top:0">المواد التي وصل مخزونها إلى «الحد الأدنى» أو أقل. الكمية المقترحة تعيدها إلى ضعف الحد الأدنى.</p>
  ${low.length?`<div class="scroll"><table><thead><tr><th>المادة</th><th class="n">المخزون</th><th class="n">الحد الأدنى</th><th class="n">المقترح</th></tr></thead><tbody>${low.map(it=>`<tr class="click" data-act="item" data-id="${esc(it.id)}"><td>${esc(it.n)}<br><small class="mute">${esc(it.c||'')}</small></td><td class="n ${(M.stock[it.id]||0)<=0?'neg':'owe'}">${fq(M.stock[it.id]||0)}</td><td class="n">${fq(it.min)}</td><td class="n"><b>${fq(sugg(it))}</b> ${esc(it.u||'')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لا نواقص. حدّد «الحد الأدنى» للمواد المهمة من شاشة المواد.</div>'}</section>
  <section class="sec"><div class="row sp" style="margin-bottom:8px"><h2>طلبيات الموردين</h2><button type="button" class="btn" data-act="new" data-k="po">+ طلبية</button></div>${txList(M.all.filter(t=>t.k==='po'&&!t.void).slice(0,40),'لا طلبيات بعد')}</section>
  <section class="sec"><div class="row sp" style="margin-bottom:8px"><h2>عروض الأسعار وطلبات الزبائن</h2><button type="button" class="btn" data-act="new" data-k="quote">+ عرض سعر</button></div>${txList(M.all.filter(t=>t.k==='quote'&&!t.void).slice(0,40),'لا عروض أسعار بعد')}</section>`};

function range(f){const t=dstr();switch(f.p){case 'today':return [t,t];case 'yday':{const y=addDays(t,-1);return [y,y]}case 'week':return [addDays(t,-6),t];
  case 'month':return [t.slice(0,8)+'01',t];case 'lmonth':{const d=pdate(t);return [dstr(new Date(d.getFullYear(),d.getMonth()-1,1)),dstr(new Date(d.getFullYear(),d.getMonth(),0))]}
  case 'year':return [t.slice(0,5)+'01-01',t];default:return [f.from||t,f.to||t]}}
V.reports=()=>{const f=ui.f.rep||(ui.f.rep={p:'month',from:dstr(),to:dstr()});const tab=REP_TABS.some(x=>x[0]===f.tab)?f.tab:'sum';const [from,to]=range(f);
  const per=tab==='reo'?'':`<div class="row" style="margin-bottom:8px"><div class="seg">${seg('rp',[['today','اليوم'],['yday','أمس'],['week','7 أيام'],['month','هذا الشهر'],['lmonth','الشهر الماضي'],['year','هذه السنة'],['custom','مخصص']],f.p)}</div>
  ${f.p==='custom'?`<input type="date" data-in="rfrom" value="${f.from}" style="max-width:170px" aria-label="من"><input type="date" data-in="rto" value="${f.to}" style="max-width:170px" aria-label="إلى">`:''}</div>`;
  return `<div class="head"><h1>التقارير</h1>${tab==='sum'?'<button type="button" class="btn" data-act="repShare">مشاركة الملخص</button>':''}</div>
  <div class="seg rtabs" style="margin-bottom:10px">${seg('rpt',REP_TABS,tab)}</div>${per}
  ${M.yr&&tab!=='reo'&&from<=M.yr.to?`<div class="banner">حركات ${esc(fdate(M.yr.to))} وما قبله في أرشيف ${esc(yrName(M.yr.to))}${S.mode==='local'?': افتحه من «الإعدادات» لتقارير تلك الفترة':''}.</div>`:''}
  ${tab==='items'?repItems(from,to,f):tab==='acc'?repAcc(from,to,f):tab==='reo'?repReo(f):repSum(from,to,f)}`};
/* الملخص: الأرقام الرئيسية مع المقارنة بالفترة السابقة (prevRange في js4b-rep.js) */
function repSum(from,to,f){const a=agg(from,to),[pf,pt]=prevRange(f.p,from,to),pa=!!(M.yr&&pf<=M.yr.to),b=pa?agg('9','9'):agg(pf,pt);   // الفترة السابقة في الأرشيف: بلا مقارنة
  const cs=Object.entries(a.cat).sort((x,y)=>y[1].v-x[1].v),its=Object.values(a.item).sort((x,y)=>y.v-x.v).slice(0,20),ex=Object.entries(a.expc).sort((x,y)=>y[1]-x[1]);
  const debt=M.partyList.filter(p=>(M.bal[p.id]||0)>0.009).sort((x,y)=>M.bal[y.id]-M.bal[x.id]).slice(0,10);
  const cred=M.partyList.filter(p=>(M.bal[p.id]||0)<-0.009).sort((x,y)=>M.bal[x.id]-M.bal[y.id]).slice(0,10);
  let sv=0,sr=0;for(const it of M.itemList){const s=Math.max(0,M.stock[it.id]||0);sv+=s*costOf(it);sr+=s*priceOf(it,'r')}
  const pli=p=>`<button type="button" class="li" data-act="party" data-id="${esc(p.id)}"><span class="t"><b>${esc(p.n)}</b><small>${PT[p.ty]}</small></span><span class="v">${balTag(p.id)}</span></button>`;
  return `<p class="mute" style="margin-top:0">من ${fdate(from)} إلى ${fdate(to)}${pa?'':` · المقارنة مع ${fdate(pf)}${pf!==pt?' – '+fdate(pt):''}`}</p>
  <div class="kpis"><div class="kpi hi"><small>صافي المبيعات</small><b class="num">${sgn(a.rev)}</b><small>${a.cnt} فاتورة وصرف${cmpTag(a.rev,b.rev)}</small></div>
   <div class="kpi"><small>كلفة البضاعة المباعة</small><b class="num">${fmt(a.cogs)}</b></div>
   <div class="kpi"><small>الربح الإجمالي</small><b class="num ${a.gp<0?'neg':'pos'}">${sgn(a.gp)}</b><small>هامش ${a.rev?Math.round(a.gp/a.rev*100):0}%${cmpTag(a.gp,b.gp)}</small></div>
   <div class="kpi"><small>المصاريف</small><b class="num neg">${fmt(a.exp)}</b></div>
   ${a.adj?`<div class="kpi"><small>فروق الجرد</small><b class="num ${a.adj<0?'neg':'pos'}">${sgn(a.adj,(a.adj>0?'+':'')+fmt(a.adj))}</b><small>${a.adj<0?'عجز':'زيادة'} بسعر الكلفة · ${a.adjn===1?'جرد واحد':a.adjn===2?'جردان':a.adjn+' جرد'}</small></div>`:''}
   <div class="kpi"><small>صافي الربح</small><b class="num ${a.net<0?'neg':''}">${sgn(a.net)}</b>${(x=>x?`<small>${x}</small>`:'')(cmpTag(a.net,b.net,''))}</div>
   <div class="kpi"><small>المرتجعات</small><b class="num">${fmt(a.ret)}</b>${a.disc?`<small>خصومات ${fmt(a.disc)}</small>`:''}</div></div>
  <div class="two sec"><section><h2>حسب نوع البيع</h2>${hbars([['مفرق',a.ch.r||0],['جملة',a.ch.w||0],['ورشات',a.ch.j||0]])}</section>
   <section><h2>المصاريف</h2>${ex.length?hbars(ex):'<div class="empty">لا مصاريف</div>'}</section></div>
  ${(()=>{const b=barsHtml(from,to,a.days);return b?`<section class="sec"><h2>المبيعات اليومية</h2>${b}</section>`:''})()}
  <section class="sec"><h2>حسب التصنيف</h2>${cs.length?`<div class="scroll"><table><thead><tr><th>التصنيف</th><th class="n">المبيعات</th><th class="n">الربح</th><th class="n">النسبة</th></tr></thead><tbody>${cs.map(([c,v])=>`<tr><td>${esc(c)}</td><td class="n">${sgn(v.v)}</td><td class="n">${sgn(v.p)}</td><td class="n">${a.rev?Math.round(v.v/a.rev*100):0}%</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لا مبيعات في هذه الفترة</div>'}</section>
  <section class="sec"><h2>أكثر المواد مبيعاً</h2>${its.length?`<div class="scroll"><table><thead><tr><th>المادة</th><th class="n">الكمية</th><th class="n">المبيعات</th><th class="n">الربح</th></tr></thead><tbody>${its.map(r=>`<tr><td>${esc(r.n)}</td><td class="n">${fq(r.q)} <small>${esc(r.u||'')}</small></td><td class="n">${sgn(r.v)}</td><td class="n">${sgn(r.p)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لا مبيعات في هذه الفترة</div>'}</section>
  <div class="kpis sec"><div class="kpi"><small>قيمة المخزون بالكلفة</small><b class="num">${fmt(sv)}</b></div><div class="kpi"><small>قيمة المخزون بسعر المفرق</small><b class="num">${fmt(sr)}</b></div><div class="kpi"><small>في الصندوق</small><b class="num">${fmt(M.cash)}</b></div>${M.bankUsed?`<div class="kpi"><small>في المحفظة</small><b class="num">${fmt(M.bank)}</b></div>`:''}</div>
  <div class="two sec"><section><h2>أكبر الديون لنا</h2>${debt.length?`<div class="list">${debt.map(pli).join('')}</div>`:'<div class="empty">لا ديون</div>'}</section>
   <section><h2>ما علينا للآخرين</h2>${cred.length?`<div class="list">${cred.map(pli).join('')}</div>`:'<div class="empty">لا شيء</div>'}</section></div>`}

V.more=()=>`${banner()}<div class="head"><h1>المزيد</h1></div><div class="tiles">${[['people','الحسابات','الزبائن والورشات والموردون'],['buy','المشتريات','فواتير الشراء والمرتجعات'],['docs','الفواتير','سجل كل الفواتير والسندات'],['cash','الصندوق','المصاريف والقبض وإقفال اليوم'],['orders','الطلبيات','النواقص وعروض الأسعار'],['reports','التقارير','الأرباح والمبيعات والديون'],['settings','الإعدادات','بيانات المحل والنسخ الاحتياطي']].map(([v,t,d])=>`<a class="tile" href="#${v}">${navIcon(v)}<b>${t}</b><small class="mute">${d}</small></a>`).join('')}</div>
  <section class="sec panel"><h2>طلبات المواد من الورشات</h2><p class="mute" style="margin:6px 0 10px">أرسل للورشة أو الزبون رابط الطلب: يختار المواد من قائمة موادك بأسعارها ويرى المجموع، ثم يرسلها لك على واتساب، فتفتح الرابط هنا ويتحول إلى عرض سعر تراجعه وتعيده له مسعّراً.</p>
   <div class="row"><button type="button" class="btn pri" data-act="shareOrderLink">إرسال رابط الطلب لورشة</button><a class="btn" href="#order">تجربة صفحة الطلب</a></div></section>`;
