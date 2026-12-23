/* ---------- عناصر الواجهة ---------- */
let tT=0;
function toast(msg,cls){const t=$('#toast');t.innerHTML=`<div class="${cls||''}">${esc(msg)}</div>`;clearTimeout(tT);tT=setTimeout(()=>{t.innerHTML=''},3400)}
function modal(title,body,o={}){
  const w=document.createElement('div');w.className='mback';
  w.innerHTML=`<div class="modal${o.wide?' wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mhead"><h2>${esc(title)}</h2><button type="button" class="btn ic" data-x aria-label="إغلاق">✕</button></div><div class="mbody">${body}</div></div>`;
  let done=false;w.close=()=>{if(done)return;done=true;w.remove();o.onClose&&o.onClose()};
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-x]'))w.close()});
  $('#modals').appendChild(w);
  if(matchMedia('(min-width:900px)').matches){const f=w.querySelector('.mbody input:not([type=checkbox]):not([type=file]),.mbody textarea');if(f)setTimeout(()=>f.focus(),30)}
  return w}
const done=m=>{m.remove()};
function ask(msg,ok='نعم',danger=false){return new Promise(res=>{
  const m=modal('تأكيد',`<p style="margin-top:0">${esc(msg)}</p><div class="row end"><button type="button" class="btn" data-x>رجوع</button><button type="button" class="btn ${danger?'dark':'pri'}" data-ok>${esc(ok)}</button></div>`,{onClose:()=>res(false)});
  m.querySelector('[data-ok]').onclick=()=>{res(true);done(m)}})}
const seg=(n,opts,curv)=>opts.map(([v,t])=>`<button type="button" class="${v===curv?'on':''}" data-act="seg" data-n="${n}" data-v="${v}">${t}</button>`).join('');
const balTxt=b=>{b=r2(b);return b>0?`عليه ${fmt(b)}`:b<0?`له ${fmt(-b)}`:'لا رصيد'};
const balTag=id=>{const b=r2(M.bal[id]||0);return b?`<b class="num ${b>0?'owe':'pos'}">${balTxt(b)}</b>`:'<small>لا رصيد</small>'};
const pname=id=>(id&&M.parties[id]&&M.parties[id].n)||'';
const jname=id=>(id&&M.jobs[id]&&M.jobs[id].n)||'';
function waLink(ph,text,label,pri=true){const n=waNum(ph);return `<a class="btn${pri?' pri':''}" href="https://wa.me/${n}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${esc(label)}</a>`}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('تم النسخ')}catch(e){
  const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();
  toast(ok?'تم النسخ':'تعذّر النسخ هنا',ok?'':'bad')}}
async function saveFile(name,data){const dl=await CAP.dl;
  if(dl){try{await dl.save({filename:name,data});toast('تم الحفظ');return true}catch(e){if(e&&e.code==='declined')return false;toast('تعذّر الحفظ هنا ('+((e&&e.code)||'')+'). استعمل «نسخ».','bad');return false}}
  try{const u=URL.createObjectURL(new Blob([data],{type:name.endsWith('.json')?'application/json':name.endsWith('.csv')?'text/csv':'text/html'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);return true}
  catch(e){toast('تعذّر التنزيل','bad');return false}}

/* ---------- اختيار الحساب والمشروع ---------- */
function pickParty(pt,cb,o={}){
  const types=pt==='s'?['s']:pt==='w'?['w']:pt==='any'&&!isEmp()?['c','w','s']:['c','w'];
  const m=modal(pt==='s'?'اختر المورد':pt==='w'?'اختر الورشة':'اختر الحساب',`<div class="row"><input id="pp-q" class="grow" placeholder="ابحث بالاسم أو الهاتف" autocomplete="off"><button type="button" class="btn pri" id="pp-new">+ جديد</button></div>${o.none?`<button type="button" class="btn" id="pp-none" style="margin-top:8px;width:100%">${esc(o.none)}</button>`:''}<div class="list" id="pp-l" style="margin-top:10px"></div>`);
  const draw=()=>{const q=norm($('#pp-q',m).value);const a=M.partyList.filter(p=>types.includes(p.ty)&&(!q||norm(p.n+' '+(p.ph||'')).includes(q))).slice(0,100);
    $('#pp-l',m).innerHTML=a.length?a.map(p=>`<button type="button" class="li" data-id="${esc(p.id)}"><span class="t"><b>${esc(p.n)}</b><small>${PT[p.ty]}${p.ph?' · '+esc(p.ph):''}</small></span><span class="v">${balTag(p.id)}</span></button>`).join(''):'<div class="empty">لا يوجد. اضغط «+ جديد».</div>'};
  draw();$('#pp-q',m).oninput=draw;
  $('#pp-l',m).onclick=e=>{const b=e.target.closest('[data-id]');if(b){done(m);cb(b.dataset.id)}};
  $('#pp-new',m).onclick=()=>{const q=$('#pp-q',m).value.trim();done(m);editParty(null,{n:q,ty:types[0]},cb)};
  if(o.none)$('#pp-none',m).onclick=()=>{done(m);cb(null)};
}
function pickJob(cb,pid){
  const m=modal('اختر المشروع',`<div class="row"><input id="pj-q" class="grow" placeholder="ابحث باسم المشروع أو الورشة" autocomplete="off"><button type="button" class="btn pri" id="pj-new">+ مشروع جديد</button></div><div class="list" id="pj-l" style="margin-top:10px"></div>`);
  const draw=()=>{const q=norm($('#pj-q',m).value);const a=M.jobList.filter(j=>j.st!=='closed'&&(!pid||j.pid===pid)&&(!q||norm(j.n+' '+pname(j.pid)+' '+(j.own||'')).includes(q)));
    $('#pj-l',m).innerHTML=a.length?a.map(j=>`<button type="button" class="li" data-id="${esc(j.id)}"><span class="t"><b>${esc(j.n)}</b><small>${esc(pname(j.pid))} · ${esc(j.kind||'')} · ${fdate(j.d)}</small></span><span class="v"><small>صافي ${fmt((M.ja[j.id]||{}).iss-(M.ja[j.id]||{}).ret||0)}</small></span></button>`).join(''):'<div class="empty">لا مشاريع مفتوحة. أنشئ مشروعاً جديداً لكل بيت أو محل.</div>'};
  draw();$('#pj-q',m).oninput=draw;
  $('#pj-l',m).onclick=e=>{const b=e.target.closest('[data-id]');if(b){done(m);cb(b.dataset.id)}};
  $('#pj-new',m).onclick=()=>{done(m);editJob(null,{pid},cb)};
}

/* ---------- نماذج: حساب، مشروع، مادة ---------- */
function editParty(id,preset={},cb){
  const p=id?{...M.parties[id]}:{id:uid(),n:'',ty:'c',lv:'',ph:'',addr:'',note:'',b0:0,del:false,...preset};
  const b0=num(p.b0);
  const m=modal(id?'تعديل الحساب':'حساب جديد',`<form>
  <div class="fld"><label>الاسم *</label><input name="n" value="${esc(p.n)}" required autocomplete="off"></div>
  <div class="g2"><div class="fld"><label>النوع</label><select name="ty">${Object.entries(PT).map(([k,v])=>`<option value="${k}" ${p.ty===k?'selected':''}>${v}</option>`).join('')}</select></div>
  <div class="fld"><label>السعر الافتراضي</label><select name="lv"><option value="">حسب النوع</option>${Object.entries(LV).map(([k,v])=>`<option value="${k}" ${p.lv===k?'selected':''}>${v}</option>`).join('')}</select></div></div>
  <div class="g2"><div class="fld"><label>الهاتف</label><input name="ph" inputmode="tel" value="${esc(p.ph)}"></div><div class="fld"><label>العنوان</label><input name="addr" value="${esc(p.addr)}"></div></div>
  <div class="g2"><div class="fld"><label>رصيد سابق (قبل البرنامج)</label><input name="b0" inputmode="decimal" value="${b0?plain(Math.abs(b0)):''}" placeholder="0"></div>
  <div class="fld"><label>اتجاه الرصيد</label><select name="bd"><option value="1" ${b0>=0?'selected':''}>عليه لنا</option><option value="-1" ${b0<0?'selected':''}>له علينا</option></select></div></div>
  <div class="fld"><label>ملاحظة</label><input name="note" value="${esc(p.note)}"></div>
  <div class="row end">${id?'<button type="button" class="btn bad" id="pdel">حذف</button>':''}<button class="btn pri">حفظ</button></div></form>`);
  $('form',m).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
    for(const k of ['n','ty','lv','ph','addr','note'])p[k]=String(f.get(k)||'').trim();
    p.b0=r2(num(f.get('b0'))*num(f.get('bd')));
    if(!p.n)return toast('اكتب الاسم','bad');
    if(!id&&M.partyList.some(x=>norm(x.n)===norm(p.n)&&x.ty===p.ty))toast('تنبيه: يوجد حساب بالاسم نفسه');
    p.at=Date.now();put('ppl',p.id,p);done(m);toast('تم الحفظ');cb&&cb(p.id)};
  if(id)$('#pdel',m).onclick=async()=>{if(Math.abs(M.bal[id]||0)>0.009)return toast('لا يمكن حذف حساب عليه رصيد','bad');
    if(!(await ask(`حذف «${p.n}»؟ تبقى فواتيره القديمة في السجل.`,'حذف',true)))return;put('ppl',id,{...p,del:true});done(m);ui.party=null;render()};
}
function editJob(id,preset={},cb){
  const j=id?{...M.jobs[id]}:{id:uid(),n:'',pid:preset.pid||null,kind:'بيت',own:'',ph:'',addr:'',note:'',st:'open',d:dstr(),del:false};
  const m=modal(id?'تعديل المشروع':'مشروع جديد',`<form>
  <div class="fld"><label>اسم المشروع *</label><input name="n" required value="${esc(j.n)}" placeholder="مثال: بيت أبو خالد — حي الأربعين" autocomplete="off"></div>
  <div class="fld"><label>الورشة *</label><button type="button" class="pickbtn" id="jw" style="width:100%"><small>الورشة التي تستلم المواد</small><b>${esc(pname(j.pid)||'اختر الورشة')}</b></button></div>
  <div class="g2"><div class="fld"><label>النوع</label><select name="kind">${JOBK.map(x=>`<option ${x===j.kind?'selected':''}>${x}</option>`).join('')}</select></div><div class="fld"><label>تاريخ البدء</label><input type="date" name="d" value="${esc(j.d)}"></div></div>
  <div class="g2"><div class="fld"><label>صاحب البيت أو المحل</label><input name="own" value="${esc(j.own)}"></div><div class="fld"><label>هاتفه</label><input name="ph" inputmode="tel" value="${esc(j.ph)}"></div></div>
  <div class="fld"><label>العنوان</label><input name="addr" value="${esc(j.addr)}"></div>
  <div class="fld"><label>ملاحظات</label><input name="note" value="${esc(j.note)}"></div>
  <div class="row end">${id?'<button type="button" class="btn bad" id="jdel">حذف</button>':''}<button class="btn pri">حفظ</button></div></form>`);
  if(id)$('#jdel',m).onclick=async()=>{const n=M.list.filter(t=>t.jid===id).length;if(n)return toast(`لا يمكن حذف مشروع عليه ${n} حركة؛ ألغِ حركاته أولاً أو أغلقه`,'bad');
    if(!(await ask(`حذف المشروع «${j.n}»؟`,'حذف',true)))return;put('jobs',id,{...M.jobs[id],del:true,at:Date.now()});done(m);toast('حُذف المشروع');if(ui.job===id){ui.job=null;render()}};
  $('#jw',m).onclick=()=>pickParty('w',pid=>{if(!pid)return;j.pid=pid;$('#jw b',m).textContent=pname(pid)});
  $('form',m).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
    for(const k of ['n','kind','own','ph','addr','note','d'])j[k]=String(f.get(k)||'').trim();
    if(!j.n)return toast('اكتب اسم المشروع','bad');if(!j.pid)return toast('اختر الورشة','bad');if(!j.d)j.d=dstr();
    j.at=Date.now();put('jobs',j.id,j);done(m);toast('تم حفظ المشروع');cb&&cb(j.id)};
}
function editItem(id,preset={},cb){
  const it=id?{...M.items[id]}:{id:uid(),n:'',c:'',u:'قطعة',k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,...preset};
  const v=x=>num(x)?plain(num(x)):'';
  const m=modal(id?'تعديل مادة':'مادة جديدة',`<form>
  <div class="fld"><label>اسم المادة *</label><input name="n" value="${esc(it.n)}" required autocomplete="off"></div>
  <div class="g2"><div class="fld"><label>التصنيف</label><input name="c" list="dl-cat" value="${esc(it.c)}" autocomplete="off"><datalist id="dl-cat">${cats().map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
  <div class="fld"><label>الوحدة</label><input name="u" list="dl-u" value="${esc(it.u)}" autocomplete="off"><datalist id="dl-u">${units().map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div></div>
  <div class="fld"><label>الكود أو الباركود (اختياري)</label><input name="k" value="${esc(it.k)}" autocomplete="off"></div>
  <label class="chk"><input type="checkbox" name="usd" ${it.usd?'checked':''}> الأسعار بالدولار (تُحسب بسعر الصرف من الإعدادات)</label>
  <div class="g2"><div class="fld"><label>سعر الكلفة (الشراء)</label><input name="cost" inputmode="decimal" value="${v(it.cost)}"></div>
  <div class="fld"><label>&nbsp;</label><button type="button" class="btn" id="calcp" style="width:100%">احسب الأسعار من الكلفة</button></div></div>
  <div class="g3"><div class="fld"><label>سعر المفرق</label><input name="pr" inputmode="decimal" value="${v(it.pr)}"></div><div class="fld"><label>سعر الجملة</label><input name="pw" inputmode="decimal" value="${v(it.pw)}"></div><div class="fld"><label>سعر الورشات</label><input name="pj" inputmode="decimal" value="${v(it.pj)}"></div></div>
  <details${hasU2(it)?' open':''}><summary>وحدة أكبر للمادة نفسها (لفة، كرتونة…) — اختياري</summary>
  <div class="g2" style="margin-top:8px"><div class="fld"><label>اسم الوحدة الأكبر</label><input name="u2" list="dl-u" value="${esc(it.u2||'')}" placeholder="لفة" autocomplete="off"></div><div class="fld"><label>كم وحدة صغيرة فيها</label><input name="f2" inputmode="decimal" value="${v(it.f2)}" placeholder="100"></div></div>
  <div class="g3"><div class="fld"><label>سعرها مفرق</label><input name="pr2" inputmode="decimal" value="${v(it.pr2)}"></div><div class="fld"><label>سعرها جملة</label><input name="pw2" inputmode="decimal" value="${v(it.pw2)}"></div><div class="fld"><label>سعرها ورشات</label><input name="pj2" inputmode="decimal" value="${v(it.pj2)}"></div></div>
  <p class="mute" style="margin:0;font-size:14px">تُباع من المخزون نفسه. الأسعار الفارغة = سعر الوحدة × العدد.</p></details>
  <div class="g2"><div class="fld"><label>الكمية الافتتاحية</label><input name="q0" inputmode="decimal" value="${v(it.q0)}"></div><div class="fld"><label>الحد الأدنى للتنبيه</label><input name="min" inputmode="decimal" value="${v(it.min)}"></div></div>
  ${id?`<p class="mute" style="margin-top:0">المخزون الحالي: <b class="num">${fq(M.stock[id]||0)}</b> ${esc(it.u||'')} · لتصحيح الكمية استعمل «جرد المخزون».</p>`:''}
  <div class="row end">${id?'<button type="button" class="btn bad" id="itdel">حذف</button>':''}<button class="btn pri">حفظ</button></div></form>
  ${id?`<section class="sec"><h2>حركة المادة</h2>${itemMoves(id)}</section>`:''}`,{wide:!!id});
  const F=$('form',m).elements;
  $('#calcp',m).onclick=()=>{const c=num(F.cost.value);if(!c)return toast('اكتب سعر الكلفة أولاً','bad');const st=F.usd.checked?0:num(M.set.round);
    F.pr.value=plain(roundTo(c*(1+num(M.set.mr)/100),st));F.pw.value=plain(roundTo(c*(1+num(M.set.mw)/100),st));F.pj.value=plain(roundTo(c*(1+num(M.set.mj)/100),st))};
  $('form',m).onsubmit=e=>{e.preventDefault();
    it.n=F.n.value.trim();it.c=F.c.value.trim();it.u=F.u.value.trim();it.k=F.k.value.trim();it.usd=F.usd.checked;
    for(const k of ['cost','pr','pw','pj','q0','min','f2','pr2','pw2','pj2'])it[k]=num(F[k].value);it.u2=F.u2.value.trim();if(!it.u2||it.f2<=1){it.u2='';it.f2=0}
    if(!it.pw)it.pw=it.pr;if(!it.pj)it.pj=it.pw||it.pr;
    if(!it.n)return toast('اكتب اسم المادة','bad');
    if(it.k){const d=M.itemList.find(x=>x.id!==it.id&&x.k&&norm(x.k)===norm(it.k));if(d)return toast(`الكود مستعمل لـ«${d.n}»`,'bad')}
    if(!id&&M.itemList.some(x=>norm(x.n)===norm(it.n)))toast('تنبيه: توجد مادة بالاسم نفسه');
    it.at=Date.now();put('cat',it.id,it);done(m);toast('تم حفظ المادة');cb&&cb(it.id)};
  if(id)$('#itdel',m).onclick=async()=>{const sq=r3(M.stock[id]||0);if(!(await ask(`حذف «${it.n}» من قائمة المواد؟ تبقى في الفواتير القديمة.${sq?` في المخزون منها ${fq(sq)} ${it.u||''} ستخرج من الجرد والتقارير.`:''}`,'حذف',true)))return;put('cat',id,{...it,del:true});done(m)};
}
function itemMoves(id){const q0=q0Of(id);let bal=q0;const rows=[];
  for(const t of M.list.filter(t=>KINDS[t.k]&&KINDS[t.k].s&&t.L&&t.L.some(l=>l.i===id)).sort(byDate)){
    let q=0;for(const l of t.L)if(l.i===id)q+=KINDS[t.k].s*bq(l);bal+=q;rows.push({t,q,bal})}
  const open=M.yr&&num(M.yr.dq[id])?'الرصيد عند إقفال السنة':'الكمية الافتتاحية';
  if(!rows.length)return `<div class="empty">لا حركة بعد${q0?` · ${open} ${fq(q0)}`:''}</div>`;
  return `<div class="scroll"><table><thead><tr><th class="hm">التاريخ</th><th>الحركة</th><th class="n">الكمية</th><th class="n">الرصيد</th></tr></thead><tbody>${rows.slice(-200).reverse().map(r=>`<tr class="click" data-act="tx" data-id="${esc(r.t.id)}"><td class="num hm">${fdate(r.t.d)}</td><td>${esc(KINDS[r.t.k].t)} #${r.t.no}${r.t.pid?' · '+esc(pname(r.t.pid)):''}${r.t.jid?' · '+esc(jname(r.t.jid)):''}<span class="so num">${fdate(r.t.d)}</span></td><td class="n ${r.q<0?'neg':'pos'}">${r.q>0?'+':''}${fq(r.q)}</td><td class="n">${fq(r.bal)}</td></tr>`).join('')}<tr><td class="hm"></td><td>${open}</td><td class="n">${fq(q0)}</td><td class="n">${fq(q0)}</td></tr></tbody></table></div>`}
