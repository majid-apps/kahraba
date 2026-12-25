/* ---------- الإعدادات والنسخ الاحتياطي وأدوات المواد ---------- */
V.settings=()=>{const s=M.set,v=x=>esc(x??'');
  if(S.mode==='view')return `<div class="head"><h1>الإعدادات</h1></div><section class="card"><h2>أرشيف للقراءة فقط</h2><p style="margin-top:0">تتصفح الآن أرشيف ${esc(S.arch&&S.arch.to?yrName(S.arch.to):'')}: كل الفواتير والكشوف والتقارير كما كانت يوم الإقفال، ولا يُسجَّل فيه شيء.</p><div class="row"><button type="button" class="btn pri" data-act="viewExit">خروج من الأرشيف</button></div></section>`;
  ui.after=async()=>{syPanel();yrPanel();aiPanel();pinPanel();staffPanel();btPanel();if(ui.goAi){ui.goAi=false;setTimeout(aiGo,80)}const d=await CAP.desk;const box=$('#desk');if(!box||!d||!d.install)return;
    try{const st=await d.install.state();if(st==='available'){box.hidden=false;box.innerHTML='<h2>برنامج على الكمبيوتر</h2><p class="mute">ثبّته كبرنامج مستقل بنافذته وأيقونته على كمبيوتر المحل.</p><button type="button" class="btn pri" data-act="deskInstall">تثبيت على الكمبيوتر</button>'}}catch(e){}};
  return `${banner()}<div class="head"><h1>الإعدادات</h1></div>
  <section class="card" style="margin-bottom:16px"><h2>حفظ البيانات</h2><p style="margin-bottom:0">${S.mode==='cloud'?'البيانات محفوظة في السحابة على حسابك في Claude، وتظهر على كل أجهزتك.':SY.on?'البيانات على هذا الجوال، ومتزامنة مع أجهزة المحل الأخرى عبر السيرفر (مشفّرة).':'البيانات محفوظة على هذا الجهاز فقط. أرسل نسخة احتياطية بانتظام.'}${S.out.length?` · ${S.out.length} عملية بانتظار الإرسال.`:''}</p>
   ${S.dead.length?`<p class="neg">${S.dead.length} عملية لم تُقبل في السحابة.</p><div class="row"><button type="button" class="btn" data-act="retryDead">إعادة المحاولة</button><button type="button" class="btn" data-act="copyDead">نسخها</button></div>`:''}</section>
  <section class="card" id="sy" style="margin-bottom:16px" hidden></section>
  <form id="sf"><div class="two">
  <section class="card"><h2>بيانات المحل</h2><p class="mute" style="margin-top:0">تظهر في رأس الفاتورة وفي رسائل واتساب.</p>
   <div class="fld"><label>اسم المحل</label><input name="name" value="${v(s.name)}"></div>
   <div class="fld"><label>تحت الاسم في الفاتورة</label><input name="tag" value="${v(s.tag)}" placeholder="مثال: تمديدات · صيانة · أدوات كهربائية"></div>
   <div class="g2"><div class="fld"><label>الهاتف</label><input name="phone" inputmode="tel" value="${v(s.phone)}"></div><div class="fld"><label>العنوان</label><input name="addr" value="${v(s.addr)}"></div></div>
   <div class="fld"><label>رقم ثانٍ يستقبل الطلبات (واتساب)</label><input name="phone2" inputmode="tel" value="${v(s.phone2||'')}" placeholder="اختياري: رقم الشريك"></div>
   <div class="fld"><label>عبارة أسفل الفاتورة</label><input name="foot" value="${v(s.foot)}"></div>
   <div class="g2"><div class="fld"><label>مقاس الطباعة</label><select name="paper"><option value="80" ${s.paper!=='A4'?'selected':''}>إيصال 80 مم</option><option value="A4" ${s.paper==='A4'?'selected':''}>ورقة A4</option></select></div>
   <div class="fld"><label>رصيد الصندوق الافتتاحي</label><input name="cash0" inputmode="decimal" value="${num(s.cash0)?plain(s.cash0):''}" placeholder="0"></div></div>
   <div class="g2"><div class="fld"><label>رصيد المحفظة الافتتاحي (تحويل / محفظة)</label><input name="bank0" inputmode="decimal" value="${num(s.bank0)?plain(s.bank0):''}" placeholder="0"></div></div></section>
  <section class="card"><h2>العملة والأسعار</h2>
   <div class="g2"><div class="fld"><label>رمز العملة</label><input name="cur" value="${v(s.cur)}"></div><div class="fld"><label>سعر الدولار (للمواد المسعّرة بالدولار)</label><input name="rate" inputmode="decimal" value="${num(s.rate)?plain(s.rate):''}" placeholder="مثال: 11000"></div></div>
   <div class="fld"><label>تقريب الأسعار لأقرب (0 = بلا تقريب)</label><input name="round" inputmode="decimal" value="${plain(num(s.round))}"></div>
   <p class="mute" style="margin:0 0 6px">نسب الربح الافتراضية لزر «احسب الأسعار من الكلفة»:</p>
   <div class="g3"><div class="fld"><label>مفرق %</label><input name="mr" inputmode="decimal" value="${plain(num(s.mr))}"></div><div class="fld"><label>جملة %</label><input name="mw" inputmode="decimal" value="${plain(num(s.mw))}"></div><div class="fld"><label>ورشات %</label><input name="mj" inputmode="decimal" value="${plain(num(s.mj))}"></div></div>
   <label class="chk"><input type="checkbox" name="upcost" ${s.upcost!==false?'checked':''}> تحديث سعر الكلفة تلقائياً من فاتورة الشراء</label></section>
  <section class="card"><h2>القوائم</h2><p class="mute" style="margin-top:0">كل عنصر في سطر.</p>
   <div class="fld"><label>تصنيفات المواد</label><textarea name="cats" rows="6">${v(arrOf(s.cats).join('\n'))}</textarea></div>
   <div class="g2"><div class="fld"><label>الوحدات</label><textarea name="units" rows="5">${v(arrOf(s.units).join('\n'))}</textarea></div><div class="fld"><label>أنواع المصاريف</label><textarea name="expc" rows="5">${v(arrOf(s.expc).join('\n'))}</textarea></div></div></section>
  </div><div class="row end" style="margin-top:12px"><button class="btn pri">حفظ الإعدادات</button></div></form>
  <section class="card sec"><h2>النسخ الاحتياطي والنقل</h2><p class="mute" style="margin-top:0">أرسل نسخة من كل البيانات (المواد والحسابات والمشاريع والفواتير) إلى نفسك على واتساب أو إلى Google Drive، فتبقى لو ضاع الجوال. الاستيراد يدمج النسخة مع الموجود ولا يحذف شيئاً.</p>
   <div class="row"><button type="button" class="btn pri" data-act="backupShare">إرسال نسخة احتياطية (واتساب / Drive)</button><button type="button" class="btn" data-act="backup">تنزيل نسخة احتياطية</button><button type="button" class="btn" data-act="backupCopy">نسخ البيانات</button><label class="btn" style="margin:0;color:var(--ink);font-size:16px">استيراد نسخة<input type="file" id="restore" accept=".json,.txt,application/json,text/plain" hidden></label><button type="button" class="btn" data-act="exportItems">تصدير المواد (CSV)</button></div></section>
  <section class="card sec" id="yr" hidden></section>
  <section class="card sec" id="lk" hidden></section><section class="card sec" id="stf" hidden></section>
  <section class="card sec" id="bt" hidden></section>
  <section class="card sec" id="ai" hidden></section>
  <section class="card sec" id="desk" hidden></section>
  <p class="mute" style="font-size:13px;margin-top:20px">${esc(M.set.name||DEF.name)} · ${M.itemList.length} مادة · ${M.partyList.length} حساب · ${M.jobList.length} مشروع · ${M.all.length} حركة<br>الإصدار ${esc(BUILD)} · <button type="button" class="lnk" data-act="newsAll" style="font-size:13px;padding:0">ما الجديد</button></p>`};
function saveSettings(form){const E=form.elements,ops=[],s=M.set;
  const p2=E.phone2.value.trim(),val={...(p2||s.phone2?{phone2:p2}:{}),name:E.name.value.trim()||DEF.name,phone:E.phone.value.trim(),addr:E.addr.value.trim(),foot:E.foot.value.trim(),tag:E.tag.value.trim(),paper:E.paper.value,cash0:num(E.cash0.value),bank0:num(E.bank0.value),
    cur:E.cur.value.trim()||DEF.cur,rate:num(E.rate.value),round:num(E.round.value),mr:num(E.mr.value),mw:num(E.mw.value),mj:num(E.mj.value),upcost:E.upcost.checked,
    cats:arrOf(E.cats.value),units:arrOf(E.units.value),expc:arrOf(E.expc.value)};
  for(const k in val)if(JSON.stringify(val[k])!==JSON.stringify(s[k]))ops.push(['meta',k,val[k]]);
  if(!ops.length)return toast('لا تغييرات');putMany(ops);toast('تم حفظ الإعدادات')}
/* النسخة: كل ما في الدفتر بلا المحذوف وبلا الحركات المؤرشفة، وإقفال السنة (الرأس وخانته) إن وُجد. extra: {arch} للأرشيف */
function backupData(extra){return JSON.stringify({app:'daftar-kahraba',v:1,at:tstr(),set:M.set,items:Object.values(M.items).filter(Boolean),parties:Object.values(M.parties).filter(Boolean),jobs:Object.values(M.jobs).filter(Boolean),tx:Object.entries(M.tx).filter(([id,t])=>t&&!(M.yr&&typeof t.d==='string'&&yrSkip(M.yr,id,t.d))).map(x=>x[1]),yr:yrBk(),...(extra||{})})}
async function restore(file){let d,text='';try{text=await file.text();d=JSON.parse(text)}catch(e){return toast('الملف غير صالح','bad')}
  if(!d||d.app!=='daftar-kahraba')return toast('هذا ليس ملف نسخة من البرنامج','bad');
  if(d.arch){if(await ask(`هذا أرشيف ${yrName(d.arch.to)} لا نسخة احتياطية. فتحه للقراءة فقط؟`,'فتح الأرشيف'))archOpenData(d,text);return}
  if(S.mode==='view')return toast('هذا أرشيف للقراءة فقط','bad');
  // إقفال السنة في النسخة: يُؤخذ إن كان أحدث من إقفال هذا الجوال؛ وحركات ما قبل آخر إقفال لا تُستورد (أثرها في الأرصدة المحفوظة)
  const y=yrBkValid(d.yr),useY=y&&(!M.yr||y.h.to>M.yr.to)?y:null,cut=useY?useY.h.to:M.yr?M.yr.to:'';
  if((useY||M.yr)&&S.mode!=='local')return toast('هذه النسخة فيها سنة مُقفلة؛ استوردها في برنامج الجوال','bad');
  const A=x=>Array.isArray(x)?x.filter(o=>o&&o.id):[];const it=A(d.items),pa=A(d.parties),jo=A(d.jobs),all=A(d.tx).filter(t=>t.k&&typeof t.d==='string'&&t.d),tx=cut?all.filter(t=>t.d.slice(0,10)>cut):all,skip=all.length-tx.length;
  if(!(await ask(`استيراد ${it.length} مادة، ${pa.length} حساب، ${jo.length} مشروع، ${tx.length} حركة؟ يُدمج مع الموجود.${skip?` وتُترك ${skip} حركة من سنة مُقفلة (أثرها في الأرصدة المحفوظة).`:''}${useY?` ويُؤخذ إقفال ${yrName(useY.h.to)} من النسخة.`:''}`,'استيراد')))return;
  const ops=[];for(const x of it)ops.push(['cat',x.id,x]);for(const x of pa)ops.push(['ppl',x.id,x]);for(const x of jo)ops.push(['jobs',x.id,x]);
  for(const t of tx){if(!t.doc)t.doc=t.d.slice(0,10);ops.push(['days',t.id,t,t.doc])}
  if(d.set&&typeof d.set==='object'){for(const k in d.set)if(k in DEF)ops.push(['meta',k,d.set[k]]);
    const o=d.set.olk;if(!M.set.olk&&o&&typeof o==='object'&&o.sk&&typeof o.pk==='string')ops.push(['meta','olk',o])}   // روابط قائمة المواد المرسلة تبقى تعمل بعد الاستيراد
  const raw=ops.map(x=>opOf(...x)).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  putOps(useY?raw.concat(yrImportOps(useY)):raw);toast('تم الاستيراد')}
function csvCell(v){v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function itemsCsv(){const h=['الاسم','التصنيف','الوحدة','الكلفة','سعر المفرق','سعر الجملة','سعر الورشات','المخزون','الحد الأدنى','الكود','بالدولار'];
  return '﻿'+[h,...M.itemList.map(it=>[it.n,it.c,it.u,num(it.cost),num(it.pr),num(it.pw),num(it.pj),r3(M.stock[it.id]||0),num(it.min),it.k||'',it.usd?'نعم':''])].map(r=>r.map(csvCell).join(',')).join('\r\n')}
function itemsMenu(){modal('أدوات المواد',`<div class="tiles">
  <button type="button" class="tile" data-act="scanItems"><b>📷 من صورة فاتورة أو بالصوت</b><small class="mute">صوّر فاتورة المورد أو قل أسماء المواد وأعدادها وأسعارها</small></button>
  <button type="button" class="tile" data-act="importItems"><b>لصق من إكسل</b><small class="mute">أضف أو حدّث مواد كثيرة دفعة واحدة</small></button>
  <button type="button" class="tile" data-act="starter"><b>قائمة جاهزة</b><small class="mute">${STARTER.reduce((s,r)=>s+r[2].split(';').length,0)} مادة كهربائية شائعة بلا أسعار</small></button>
  <button type="button" class="tile" data-act="bulkPrice"><b>تعديل الأسعار بنسبة</b><small class="mute">رفع أو خفض أسعار تصنيف كامل</small></button>
  <button type="button" class="tile" data-act="new" data-k="adj"><b>جرد المخزون</b><small class="mute">أدخل الكميات الفعلية وتُسوّى الفروقات</small></button>
  <button type="button" class="tile" data-act="priceList"><b>قائمة أسعار</b><small class="mute">لإرسالها لزبون جملة أو ورشة</small></button>
  <button type="button" class="tile" data-act="exportItems"><b>تصدير CSV</b><small class="mute">يفتح في إكسل</small></button></div>`)}
async function starter(){const have=new Set(M.itemList.map(it=>norm(it.n)));const ops=[];
  for(const [c,u,names,u2,f2] of STARTER)for(const n of names.split(';'))if(!have.has(norm(n))){const id=uid();ops.push(['cat',id,{id,n,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at:Date.now()}]);have.add(norm(n))}
  if(!ops.length)return toast('كل مواد القائمة موجودة');
  if(!(await ask(`إضافة ${ops.length} مادة كهربائية شائعة بأسعار فارغة؟ عدّل أسعارها بعد ذلك أو احذف ما لا تبيعه.`,'إضافة')))return;
  putMany(ops,true);toast(`أُضيفت ${ops.length} مادة`);go('items')}
function parseImport(text){const neu=[],upd=[];const by={};for(const it of M.itemList)by[norm(it.n)]=it;
  for(const line of String(text).split(/\r?\n/)){if(!line.trim())continue;const cells=(line.includes('\t')?line.split('\t'):line.split(/[;,|؛]/)).map(x=>x.trim());
    const n=cells[0];if(!n||/^(الاسم|اسم|اسم المادة)$/.test(n))continue;
    const f={c:cells[1],u:cells[2],cost:cells[3],pr:cells[4],pw:cells[5],pj:cells[6],q0:cells[7],min:cells[8],k:cells[9]};
    const ex=by[norm(n)];
    if(ex){const o={...ex};for(const k of ['c','u','k'])if(f[k])o[k]=f[k];for(const k of ['cost','pr','pw','pj','min'])if(f[k]!==undefined&&f[k]!=='')o[k]=num(f[k]);o.at=Date.now();upd.push(o)}
    else{const pr=num(f.pr);const o={id:uid(),n,c:f.c||'',u:f.u||'قطعة',k:f.k||'',usd:false,cost:num(f.cost),pr,pw:num(f.pw)||pr,pj:num(f.pj)||num(f.pw)||pr,q0:num(f.q0),min:num(f.min),del:false,at:Date.now()};neu.push(o);by[norm(n)]=o}}
  return {neu,upd}}
function importItems(){const m=modal('لصق المواد من إكسل',`<p class="mute" style="margin-top:0">انسخ الأعمدة من إكسل والصقها هنا، كل مادة في سطر، بهذا الترتيب (يكفي الاسم):<br><b>الاسم | التصنيف | الوحدة | الكلفة | المفرق | الجملة | الورشات | الكمية | الحد الأدنى | الكود</b><br>المادة الموجودة بالاسم نفسه تُحدَّث أسعارها فقط، ولا تتغير كميتها.</p>
  <textarea id="imp" rows="8" placeholder="قاطع 1 فاز 16 أمبير	قواطع	قطعة	1000	1500	1300	1400	50	10"></textarea><p id="impi" class="mute">الصق البيانات…</p><div class="row end"><button type="button" class="btn pri" id="impgo">استيراد</button></div>`,{wide:true});
  $('#imp',m).oninput=()=>{const r=parseImport($('#imp',m).value);$('#impi',m).textContent=`${r.neu.length} مادة جديدة · ${r.upd.length} تحديث`};
  $('#impgo',m).onclick=()=>{const r=parseImport($('#imp',m).value);if(!r.neu.length&&!r.upd.length)return toast('لا بيانات','bad');
    putMany([...r.neu,...r.upd].map(o=>['cat',o.id,o]),true);done(m);toast(`أُضيفت ${r.neu.length} وحُدّثت ${r.upd.length}`)}}
function bulkPrice(){const m=modal('تعديل الأسعار بنسبة',`<form>
  <div class="fld"><label>التصنيف</label><select name="c"><option value="">كل المواد</option>${cats().map(c=>`<option>${esc(c)}</option>`).join('')}</select></div>
  <div class="g2"><div class="fld"><label>النسبة % (سالب للتخفيض)</label><input name="pct" inputmode="decimal" placeholder="مثال: 10"></div><div class="fld"><label>تقريب لأقرب</label><input name="st" inputmode="decimal" value="${plain(num(M.set.round))}"></div></div>
  <label class="chk"><input type="checkbox" name="pr" checked> سعر المفرق</label><label class="chk"><input type="checkbox" name="pw" checked> سعر الجملة</label><label class="chk"><input type="checkbox" name="pj" checked> سعر الورشات</label><label class="chk"><input type="checkbox" name="cost"> سعر الكلفة</label>
  <div class="row end"><button class="btn pri">تطبيق</button></div></form>`);
  $('form',m).onsubmit=async e=>{e.preventDefault();const E=e.target.elements,pct=num(E.pct.value),st=num(E.st.value),c=E.c.value;if(!pct)return toast('اكتب النسبة','bad');
    const fs=['pr','pw','pj','cost'].filter(f=>E[f].checked);const list=M.itemList.filter(it=>!c||it.c===c);
    if(!(await ask(`${pct>0?'رفع':'خفض'} ${fs.length} سعر لـ${list.length} مادة بنسبة ${Math.abs(pct)}%؟`,'تطبيق')))return;
    putMany(list.map(it=>{const o={...it,at:Date.now()};for(const f of fs)o[f]=roundTo(num(it[f])*(1+pct/100),it.usd?0:st);return ['cat',it.id,o]}),true);done(m);toast('تم تعديل الأسعار')}}
function priceList(){const m=modal('قائمة أسعار',`<div class="g2"><div class="fld"><label>السعر</label><select id="pl-l">${Object.entries(LV).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div class="fld"><label>التصنيف</label><select id="pl-c"><option value="">الكل</option>${cats().map(c=>`<option>${esc(c)}</option>`).join('')}</select></div></div><div class="row end"><button type="button" class="btn pri" id="pl-go">عرض</button></div>`);
  $('#pl-go',m).onclick=()=>{const lv=$('#pl-l',m).value,c=$('#pl-c',m).value;const a=M.itemList.filter(it=>(!c||it.c===c)&&priceOf(it,lv)>0);done(m);
    const o=[`*${M.set.name||DEF.name}*`,`قائمة أسعار ${LV[lv]}${c?' — '+c:''}`,`بتاريخ ${fdate(dstr())}`,'—————',...a.map(it=>`• ${it.n}: ${fmt(priceOf(it,lv))}${it.u?' / '+it.u:''}`),'—————',`الأسعار بـ${cur()}`];
    share('قائمة أسعار','قائمة-أسعار',o.join('\n'),`${shopHead()}<div class="c"><b>قائمة أسعار ${LV[lv]}${c?' — '+esc(c):''}</b></div><table><thead><tr><th>المادة</th><th class="n">السعر</th></tr></thead><tbody>${a.map(it=>`<tr><td>${esc(it.n)}</td><td class="n">${fmt(priceOf(it,lv))} ${esc(it.u?'/ '+it.u:'')}</td></tr>`).join('')}</tbody></table>`)}}
