/* ---------- عرض الفاتورة، المشاركة، الطباعة، السندات ---------- */
function docHtml(title,inner){const a4=M.set.paper==='A4';
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>
body{font:${a4?'14px':'13px'}/1.5 Tahoma,Arial,sans-serif;margin:0 auto;padding:${a4?'24px':'6px'};max-width:${a4?'780px':'80mm'};color:#000;background:#fff}
h1{font-size:${a4?'22px':'17px'};margin:0;text-align:center}.c{text-align:center}.m{color:#333;font-size:.92em}hr{border:0;border-top:1px dashed #555;margin:6px 0}
table{width:100%;border-collapse:collapse;margin:6px 0}th,td{padding:4px 3px;border-bottom:1px dashed #999;text-align:right;vertical-align:top}td.n,th.n{text-align:left;white-space:nowrap}
.t td{border:0;padding:2px 3px}.big td{font-size:1.2em;font-weight:bold}.np{margin:12px 0;text-align:center}.np button{font:inherit;padding:8px 22px}
@media print{.np{display:none}@page{${a4?'size:A4;margin:12mm':'size:80mm auto;margin:3mm'}}}</style></head><body><div class="np"><button onclick="print()">طباعة</button></div>${inner}</body></html>`}
async function printDoc(name,title,inner){const html=docHtml(title,inner);
  if(window.claude&&typeof window.claude.use==='function'){if(await saveFile(name+'.html',html))toast('تم حفظ الملف. افتحه واضغط «طباعة».');return}
  const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  let w=null;if(!app)try{w=window.open(URL.createObjectURL(new Blob([html],{type:'text/html'})))}catch(e){}
  if(!w)printHere(inner)}
/* الطباعة داخل الصفحة نفسها: للبرنامج المثبّت على الجوال حيث لا تُفتح نافذة جديدة */
function printHere(inner){const a4=M.set.paper==='A4';$('#print').innerHTML=`<style>@page{${a4?'size:A4;margin:12mm':'size:80mm auto;margin:3mm'}}</style><div class="${a4?'a4':'r80'}">${inner}</div>`;window.print()}
const LOGO='<svg width="34" height="34" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="7" fill="#111"/><path d="M18 5 9 18h6l-2 9 10-14h-6l1-8z" fill="#e3b23c"/></svg>';
const shopHead=()=>`<div class="c">${LOGO}</div><h1>${esc(M.set.name||DEF.name)}</h1>${M.set.tag?`<div class="c m">${esc(M.set.tag)}</div>`:''}<div class="c m">${esc([M.set.phone,M.set.addr].filter(Boolean).join(' · '))}</div><hr>`;
function txInner(t){const K=KINDS[t.k],p=M.parties[t.pid],j=M.jobs[t.jid];
  let h=`${shopHead()}<div class="c"><b>${esc(K.t)} رقم ${t.no}</b>${t.void?' (ملغاة)':''}</div><div class="m">التاريخ: ${fdate(t.d)} ${ftime(t.d)}</div>`;
  if(p)h+=`<div class="m">${t.k==='buy'||t.k==='bret'||t.k==='po'?'المورد':t.k==='issue'||t.k==='wret'?'الورشة':'السيد'}: ${esc(p.n)}</div>`;
  if(j)h+=`<div class="m">المشروع: ${esc(j.n)}${j.addr?' — '+esc(j.addr):''}</div>`;
  if(K.lines){h+=`<table><thead><tr><th>المادة</th><th class="n">الكمية</th><th class="n">السعر</th><th class="n">المجموع</th></tr></thead><tbody>${(t.L||[]).map(l=>`<tr><td>${esc(l.n)}</td><td class="n">${fq(l.q)} ${esc(l.u||'')}</td><td class="n">${fmt(l.p)}</td><td class="n">${fmt(num(l.q)*num(l.p))}</td></tr>`).join('')}</tbody></table><table class="t">`;
    const g=(t.L||[]).reduce((s,l)=>s+num(l.q)*num(l.p),0);
    if(num(t.disc))h+=`<tr><td>المجموع</td><td class="n">${fmt(g)}</td></tr><tr><td>الخصم</td><td class="n">${fmt(t.disc)}</td></tr>`;
    h+=`<tr class="big"><td>الصافي</td><td class="n">${fmt(t.tot)} ${esc(cur())}</td></tr>`;
    if(K.pay){h+=`<tr><td>${t.k==='sret'||t.k==='wret'?'المدفوع لكم':'المدفوع'}</td><td class="n">${fmt(t.paid)}</td></tr>`;const rem=r2(num(t.tot)-num(t.paid));if(rem>0.009)h+=`<tr><td>${t.k==='sale'||t.k==='issue'?'الباقي على الحساب':'يُخصم من الحساب'}</td><td class="n">${fmt(rem)}</td></tr>`}
    h+='</table>'}
  else{const v={rcpt:t.pm==='disc'?'خصم مسموح به لـ':'وصلنا من',pay:t.pm==='disc'?'خصم مكتسب من':'دفعنا إلى',exp:'مصروف',cash:MV[mvOf(t)][0]}[t.k];
    h+=`<p>${v}${p?' السيد: <b>'+esc(p.n)+'</b>':''}${t.k==='exp'?': '+esc(t.ec||''):''}</p><table class="t"><tr class="big"><td>المبلغ</td><td class="n">${fmt(t.amt)} ${esc(cur())}</td></tr>${t.pm&&t.pm!=='cash'&&t.pm!=='disc'?`<tr><td>الطريقة</td><td class="n">${PM[t.pm]}</td></tr>`:''}</table>`}
  if(t.note)h+=`<div class="m">ملاحظة: ${esc(t.note)}</div>`;
  if(p&&p.ty!=='s'&&!t.void)h+=`<div class="m">رصيد الحساب الآن: ${balTxt(M.bal[p.id]||0)}</div>`;
  return h+`<hr><div class="c m">${esc(M.set.foot||'')}</div><div class="c m" style="font-size:.8em;margin-top:4px">${esc(M.set.name||DEF.name)}</div>`}
function txText(t){const K=KINDS[t.k],p=M.parties[t.pid],j=M.jobs[t.jid];const o=[`*${M.set.name||DEF.name}*`,`${K.t} رقم ${t.no}${t.void?' (ملغاة)':''}`,`التاريخ: ${fdate(t.d)} ${ftime(t.d)}`];
  if(p)o.push(`الاسم: ${p.n}`);if(j)o.push(`المشروع: ${j.n}`);
  if(K.lines){o.push('—————');for(const l of t.L||[])o.push(`• ${l.n}\n   ${fq(l.q)}${l.u?' '+l.u:''} × ${fmt(l.p)} = ${fmt(num(l.q)*num(l.p))}`);o.push('—————');
    if(num(t.disc))o.push(`الخصم: ${fmt(t.disc)}`);o.push(`*الصافي: ${fmt(t.tot)} ${cur()}*`);
    if(K.pay){o.push(`المدفوع: ${fmt(t.paid)}`);const rem=r2(num(t.tot)-num(t.paid));if(rem>0.009)o.push(`${t.k==='sale'||t.k==='issue'?'الباقي على الحساب':'يُخصم من الحساب'}: ${fmt(rem)}`)}}
  else o.push(`*المبلغ: ${fmt(t.amt)} ${cur()}*${t.k==='exp'?' — '+(t.ec||''):''}`);
  if(t.note)o.push(`ملاحظة: ${t.note}`);
  if(p&&p.ty!=='s'&&!t.void)o.push(`رصيدكم الآن: ${balTxt(M.bal[p.id]||0)} ${cur()}`);
  if(M.set.foot)o.push(M.set.foot);return o.join('\n')}
function showTx(id){const t=M.tx[id];if(!t)return;const K=KINDS[t.k],p=M.parties[t.pid],j=M.jobs[t.jid],sid=esc(id);
  ui.share={name:`${K.t}-${t.no}`,title:`${K.t} ${t.no}`,text:txText(t),inner:txInner(t)};
  const phones=[];if(p&&p.ph)phones.push(['',p.ph]);if(j&&j.ph&&j.ph!==(p&&p.ph))phones.push([' لصاحب المشروع',j.ph]);
  modal(`${K.t} #${t.no}${t.void?' (ملغاة)':''}`,`<div class="rcpt">${txInner(t).replace(/<div class="c"><svg.*?<\/svg><\/div>/,'').replace(/<h1>.*?<\/h1>/,'').replace(/<div class="c m">.*?<\/div><hr>/,'')}</div>
  ${t.wo?`<p class="mute" style="margin:8px 0 0;font-size:14px">سجّلها: ${esc(stfName(t.wo))}</p>`:''}<div class="row" style="margin-top:12px">${phones.length?phones.map(([l,ph])=>waLink(ph,ui.share.text,'واتساب'+l)).join(''):waLink('',ui.share.text,'واتساب')}${imgBtn()}
   <button type="button" class="btn" data-act="copyText">نسخ</button><button type="button" class="btn" data-act="printIt">طباعة / حفظ</button>${btBtn()}
   ${!t.void?`<button type="button" class="btn" data-act="${K.lines?'editTx':'editV'}" data-id="${sid}">تعديل</button>`:''}
   ${t.k==='sale'&&!t.void?`<button type="button" class="btn" data-act="retTx" data-id="${sid}">مرتجع منها</button>`:''}
   ${t.k==='quote'&&!t.void?`<button type="button" class="btn pri" data-act="sendQ" data-id="${sid}">إرسال التسعير للورشة برابط</button>`:''}${t.k==='quote'&&!t.void?`<button type="button" class="btn" data-act="convQ" data-k="sale" data-id="${sid}">تحويل لفاتورة بيع</button><button type="button" class="btn" data-act="convQ" data-k="issue" data-id="${sid}">صرف لورشة</button>`:''}
   ${t.k==='po'&&!t.void?`<button type="button" class="btn pri" data-act="convQ" data-k="buy" data-id="${sid}">وصلت البضاعة: فاتورة شراء</button>`:''}
   ${t.void?`<button type="button" class="btn" data-act="unvoid" data-id="${sid}">استعادة</button>`:`<button type="button" class="btn bad" data-act="voidTx" data-id="${sid}">إلغاء ${K.lines?'الفاتورة':'السند'}</button>`}</div>
  ${t.ed?`<p class="mute" style="font-size:13px">عُدّلت بعد إنشائها.</p>`:''}`);imgPrep()}
function share(title,name,text,inner,phones=[]){ui.share={name,title,text,inner};
  modal(title,`<pre class="rcpt" style="white-space:pre-wrap;font:inherit;margin:0;max-height:46vh;overflow:auto">${esc(text)}</pre><div class="row" style="margin-top:12px">${phones.filter(x=>x[1]).length?phones.filter(x=>x[1]).map(([l,ph])=>waLink(ph,text,'واتساب '+l)).join(''):waLink('',text,'واتساب')}${imgBtn()}<button type="button" class="btn" data-act="copyText">نسخ</button><button type="button" class="btn" data-act="printIt">طباعة / حفظ</button>${btBtn()}</div>`);imgPrep()}
function jobShare(id){const j=M.jobs[id],a=M.ja[id],w=M.parties[j.pid],rem=jobRem(id),{rows}=jobMat(id);
  const o=[`*${M.set.name||DEF.name}*`,`كشف مواد مشروع: ${j.n}`,`الورشة: ${w?w.n:'—'}`,`التاريخ: ${fdate(dstr())}`,'—————'];
  for(const r of rows)o.push(`• ${r.n}: مصروف ${fq(r.iq)}${r.rq?`، مرتجع ${fq(r.rq)}`:''}، صافي ${fq(r.nq)} × ${fmt(r.p)} = ${fmt(r.nv)}`);
  o.push('—————',`قيمة المواد الصافية: ${fmt(a.iss-a.ret)}`,`المدفوع: ${fmt(a.paid)}`);if(a.disc)o.push(`الخصم: ${fmt(a.disc)}`);o.push(`*${rem>=0?'الباقي':'له'}: ${fmt(Math.abs(rem))} ${cur()}*`);
  const inner=`${shopHead()}<div class="c"><b>كشف مواد مشروع</b></div><div class="m">المشروع: ${esc(j.n)}${j.addr?' — '+esc(j.addr):''}</div><div class="m">الورشة: ${esc(w?w.n:'—')}${j.own?' · صاحب المشروع: '+esc(j.own):''}</div><div class="m">التاريخ: ${fdate(dstr())}</div>
  <table><thead><tr><th>المادة</th><th class="n">مصروف</th><th class="n">مرتجع</th><th class="n">صافي</th><th class="n">السعر</th><th class="n">القيمة</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.n)}</td><td class="n">${fq(r.iq)}</td><td class="n">${r.rq?fq(r.rq):''}</td><td class="n">${fq(r.nq)}</td><td class="n">${fmt(r.p)}</td><td class="n">${fmt(r.nv)}</td></tr>`).join('')}</tbody></table>
  <table class="t"><tr><td>قيمة المواد الصافية</td><td class="n">${fmt(a.iss-a.ret)}</td></tr><tr><td>المدفوع</td><td class="n">${fmt(a.paid)}</td></tr>${a.disc?`<tr><td>الخصم</td><td class="n">${fmt(a.disc)}</td></tr>`:''}<tr class="big"><td>${rem>=0?'الباقي':'له'}</td><td class="n">${fmt(Math.abs(rem))} ${esc(cur())}</td></tr></table><hr><div class="c m">${esc(M.set.foot||'')}</div>`;
  share('كشف المشروع',`كشف-${j.n}`,o.join('\n'),inner,[['للورشة',w&&w.ph],['لصاحب المشروع',j.ph]])}
function stmtShare(id){const p=M.parties[id],rows=stmt(id),b=M.bal[id]||0,b0=b0Of(id),b0t=M.yr&&num(M.yr.db[id])?'الرصيد حتى '+fdate(M.yr.to):'رصيد سابق';
  const o=[`*${M.set.name||DEF.name}*`,`كشف حساب: ${p.n}`,`حتى ${fdate(dstr())}`,'—————'];
  for(const r of rows.slice(-15))o.push(`${fdate(r.t.d)} ${stmtLabel(r.t)}: ${r.dr?'عليه '+fmt(r.dr):''}${r.dr&&r.cr?' / ':''}${r.cr?'له '+fmt(r.cr):''}`);
  o.push('—————',`*الرصيد: ${balTxt(b)} ${cur()}*`);if(b>0.009&&p.ty!=='s')o.push('نرجو التكرم بتسديد المبلغ، مع الشكر.');
  const inner=`${shopHead()}<div class="c"><b>كشف حساب</b></div><div class="m">الاسم: ${esc(p.n)} · حتى ${fdate(dstr())}</div><table><thead><tr><th>التاريخ</th><th>البيان</th><th class="n">عليه</th><th class="n">له</th><th class="n">الرصيد</th></tr></thead><tbody>${b0?`<tr><td></td><td>${b0t}</td><td class="n">${b0>0?fmt(b0):''}</td><td class="n">${b0<0?fmt(-b0):''}</td><td class="n">${balTxt(b0)}</td></tr>`:''}${rows.map(r=>`<tr><td>${fdate(r.t.d)}</td><td>${esc(stmtLabel(r.t))}</td><td class="n">${r.dr?fmt(r.dr):''}</td><td class="n">${r.cr?fmt(r.cr):''}</td><td class="n">${balTxt(r.bal)}</td></tr>`).join('')}</tbody></table><table class="t"><tr class="big"><td>الرصيد</td><td class="n">${balTxt(b)} ${esc(cur())}</td></tr></table>`;
  share('كشف حساب',`كشف-حساب-${p.n}`,o.join('\n'),inner,[['',p.ph]])}
function dayShare(d){const a=agg(d,d);const txs=M.list.filter(t=>t.d.slice(0,10)===d);let inn=0,out=0;for(const t of txs){const c=cashOf(t);if(c>0)inn+=c;else out-=c}
  const end=cash0Of()+M.list.filter(t=>t.d.slice(0,10)<=d).reduce((s,t)=>s+cashOf(t),0);
  const o=[`*${M.set.name||DEF.name}*`,`تقرير إقفال ${DAYS[pdate(d).getDay()]} ${fdate(d)}`,'—————',`المبيعات: ${fmt(a.rev)} (${a.cnt} فاتورة)`,`المرتجعات: ${fmt(a.ret)}`,`الربح الإجمالي: ${fmt(a.gp)}`,`المصاريف: ${fmt(a.exp)}`,'—— الصندوق ——',`رصيد البداية: ${fmt(end-inn+out)}`,`داخل: ${fmt(inn)}`,`خارج: ${fmt(out)}`,`*رصيد النهاية: ${fmt(end)} ${cur()}*`];
  if(M.bankUsed){let bi=0,bo=0;for(const t of txs){const c=bankOf(t);if(c>0)bi+=c;else bo-=c}const be=bank0Of()+M.list.filter(t=>t.d.slice(0,10)<=d).reduce((s,t)=>s+bankOf(t),0);
    o.push('—— المحفظة ——',`داخل: ${fmt(bi)}`,`خارج: ${fmt(bo)}`,`*رصيد المحفظة: ${fmt(be)} ${cur()}*`)}
  share('تقرير إقفال اليوم',`إقفال-${d}`,o.join('\n'),`${shopHead()}<pre style="font:inherit;white-space:pre-wrap">${esc(o.slice(1).join('\n').replace(/\*/g,''))}</pre>`)}
function repShare(){const f=ui.f.rep||{p:'month'};const [from,to]=range(f),a=agg(from,to);
  const o=[`*${M.set.name||DEF.name}*`,`ملخص من ${fdate(from)} إلى ${fdate(to)}`,'—————',`صافي المبيعات: ${fmt(a.rev)}`,`  مفرق ${fmt(a.ch.r||0)} · جملة ${fmt(a.ch.w||0)} · ورشات ${fmt(a.ch.j||0)}`,`كلفة البضاعة: ${fmt(a.cogs)}`,`الربح الإجمالي: ${fmt(a.gp)}`,`المصاريف: ${fmt(a.exp)}`,a.adj?`فروق الجرد: ${a.adj>0?'+':''}${fmt(a.adj)} (${a.adj<0?'عجز':'زيادة'})`:'',`*صافي الربح: ${fmt(a.net)} ${cur()}*`].filter(Boolean);
  share('ملخص التقرير',`تقرير-${from}-${to}`,o.join('\n'),`${shopHead()}<pre style="font:inherit;white-space:pre-wrap">${esc(o.slice(1).join('\n').replace(/\*/g,''))}</pre>`)}

/* سندات: قبض، دفع، مصروف، صندوق */
/* ضبط رصيد المحفظة على المبلغ الحقيقي: تُسجَّل حركة بالفرق */
function bankSet(){const m=modal('ضبط رصيد المحفظة',`<p style="margin-top:0">اكتب المبلغ الموجود فعلاً في المحفظة أو الحساب الآن، فتُسجَّل حركة بالفرق (الرصيد في البرنامج ${fmt(M.bank)}).</p><form><div class="fld"><label>الرصيد الحقيقي الآن (${esc(cur())})</label><input name="amt" inputmode="decimal" style="font-size:22px" value="${esc(plain(M.bank))}" autocomplete="off"></div><div class="row end"><button class="btn pri">حفظ</button></div></form>`);
  $('form',m).onsubmit=e=>{e.preventDefault();const real=r2(num(e.target.elements.amt.value)),diff=r2(real-M.bank);done(m);if(!diff)return toast('الرصيد مطابق');
    const t={id:uid(),k:'cash',no:(M.max.cash||0)+1,d:tstr(),doc:pickDoc(),pid:null,jid:null,amt:Math.abs(diff),pm:'cash',ec:null,dir:diff>0?'in':'out',acc:'bank',tr:null,note:'ضبط رصيد المحفظة',void:false,at:Date.now(),ed:null};
    put('days',t.id,t,t.doc);toast(`سُجّل الفرق ${diff>0?'+':''}${fmt(diff)}؛ رصيد المحفظة الآن ${fmt(real)}`)}}
function voucher(k,o={},editId){const old=editId&&M.tx[editId];const K=KINDS[k];
  const v=old?{...old}:{k,pid:o.pid||null,jid:o.jid||null,amt:0,pm:o.pm||'cash',ec:'',dir:o.dir||'in',note:'',d:tstr()};const mv0=old?mvOf(old):MV[o.mv]?o.mv:v.dir==='out'?'out':'in';
  if(v.jid&&M.jobs[v.jid])v.pid=M.jobs[v.jid].pid;
  const title=old?`تعديل ${K.t} #${old.no}`:k==='cash'?'حركة الصندوق أو المحفظة':k==='rcpt'&&v.pm==='disc'?'خصم مسموح به':K.t;
  const pmOpts=['cash','bank','disc'].map(x=>`<option value="${x}" ${v.pm===x?'selected':''}>${x==='disc'?(k==='rcpt'?'خصم مسموح به (لا يدخل الصندوق)':'خصم مكتسب (لا يخرج من الصندوق)'):PM[x]}</option>`).join('');
  const m=modal(title,`<form>
  ${k==='rcpt'||k==='pay'?`<div class="fld"><label>الحساب *</label><button type="button" class="pickbtn" id="vp" style="width:100%"><small>${k==='rcpt'?'استلمنا من':'دفعنا إلى'}</small><b></b></button></div><div class="fld" id="vjw"><label>المشروع (اختياري)</label><select name="jid" id="vj"></select></div>`:''}
  ${k==='exp'?`<div class="fld"><label>نوع المصروف</label><select name="ec">${expc().map(x=>`<option ${x===v.ec?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`:''}
  ${k==='cash'?`<div class="fld"><label>نوع الحركة</label><select name="mv">${Object.entries(MV).map(([x,m])=>`<option value="${x}" ${x===mv0?'selected':''}>${m[0]}</option>`).join('')}</select></div>`:''}
  ${k==='exp'?`<div class="fld"><label>الدفع من</label><select name="pm"><option value="cash" ${v.pm!=='bank'?'selected':''}>الصندوق (نقداً)</option><option value="bank" ${v.pm==='bank'?'selected':''}>المحفظة (تحويل / محفظة)</option></select></div>`:''}
  <div class="fld"><label>المبلغ (${esc(cur())}) *</label><input name="amt" inputmode="decimal" value="${num(v.amt)?plain(v.amt):''}" style="font-size:22px" autocomplete="off"></div>
  ${k==='rcpt'||k==='pay'?`<div class="fld"><label>الطريقة</label><select name="pm">${pmOpts}</select></div>`:''}
  <div class="g2"><div class="fld"><label>التاريخ</label><input type="datetime-local" name="d" value="${esc(String(v.d).replace(' ','T'))}"></div><div class="fld"><label>ملاحظة</label><input name="note" value="${esc(v.note||'')}" autocomplete="off"></div></div>
  <p class="mute" id="vb" style="margin-top:0"></p>
  <div class="row end"><button class="btn pri">حفظ</button></div></form>`);
  const F=$('form',m),E=F.elements;
  const drawP=()=>{if(!$('#vp',m))return;$('#vp b',m).textContent=v.pid?pname(v.pid):'اختر الحساب';
    const js=v.pid?M.jobList.filter(j=>j.pid===v.pid&&(j.st!=='closed'||j.id===v.jid)):[];$('#vjw',m).hidden=!js.length;
    $('#vj',m).innerHTML=`<option value="">بدون مشروع</option>${js.map(j=>`<option value="${esc(j.id)}" ${j.id===v.jid?'selected':''}>${esc(j.n)} (باقي ${fmt(jobRem(j.id))})</option>`).join('')}`;
    $('#vb',m).textContent=v.pid?`رصيد ${pname(v.pid)} الآن: ${balTxt(M.bal[v.pid]||0)}`:''};
  drawP();if($('#vp',m))$('#vp',m).onclick=()=>pickParty('any',id=>{if(id){v.pid=id;v.jid=null;drawP()}});
  F.onsubmit=e=>{e.preventDefault();const amt=r2(num(E.amt.value));if(amt<=0)return toast('اكتب المبلغ','bad');
    if((k==='rcpt'||k==='pay')&&!v.pid)return toast('اختر الحساب','bad');
    const t={id:old?old.id:uid(),k,no:old?old.no:(M.max[k]||0)+1,d:(E.d.value||tstr()).replace('T',' ').slice(0,16),doc:old?old.doc:pickDoc(),
      pid:v.pid||null,jid:(E.jid&&E.jid.value)||null,amt,pm:E.pm?E.pm.value:'cash',ec:E.ec?E.ec.value:null,dir:E.mv?MV[E.mv.value][2]:null,acc:E.mv&&MV[E.mv.value][1]==='bank'?'bank':null,tr:E.mv&&MV[E.mv.value][3]?1:null,note:E.note.value.trim(),void:false,at:old?old.at:Date.now(),ed:old?Date.now():null};
    if(yrDate(t.d))return toast(yrMsg(),'bad');Object.assign(t,old&&old.wo?{wo:old.wo}:stfWho());
    put('days',t.id,t,t.doc);done(m);toast('تم الحفظ');showTx(t.id)};
}
