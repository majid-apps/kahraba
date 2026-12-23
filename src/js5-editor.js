/* ---------- محرّر الفواتير (بيع، صرف، مرتجع، شراء، جرد...) ---------- */
function newEd(k,o={}){
  const ed={k,id:null,no:null,doc:null,d:tstr(),lv:o.lv||'r',pid:o.pid||null,jid:o.jid||null,L:[],disc:0,paid:null,pm:'cash',note:o.note||'',ref:o.ref||null,rq:null,q:'',sel:0,cat:''};
  if(KINDS[k].job){ed.lv='j';ed.paid=0;if(ed.jid&&M.jobs[ed.jid])ed.pid=M.jobs[ed.jid].pid}
  else if(ed.pid&&['sale','quote','sret'].includes(k)&&!o.lv){const p=M.parties[ed.pid];if(p)ed.lv=p.lv||(p.ty==='w'?'j':ed.lv)}
  if(k==='wret'&&ed.jid)fillWret(ed);
  if(o.lines)ed.L=o.lines;
  return ed}
function fillWret(ed){ed.L=jobMat(ed.jid).rows.filter(r=>r.i&&r.nq>1e-9).map(r=>({i:r.i,n:r.n,u:r.u||'',q:0,p:r2(r.p),c:r2(r.c),max:r3(r.nq),man:1}))}
function retMax(ref,excl){const t=M.tx[ref];const done={};
  for(const r of M.list)if(r.k==='sret'&&r.ref===ref&&r.id!==excl)for(const l of r.L||[])done[l.i||l.n]=(done[l.i||l.n]||0)+bq(l);
  const out={};for(const l of t.L||[]){const k=l.i||l.n;out[k]=(out[k]||0)+bq(l)}for(const k in out)out[k]=r3(out[k]-(done[k]||0));return out}
function retEd(id){const t=M.tx[id];const ed=newEd('sret',{ref:id,pid:t.pid,lv:t.lv||'r'});const mx=retMax(id);
  const gross=(t.L||[]).reduce((s,l)=>s+num(l.q)*num(l.p),0),f=gross?num(t.tot)/gross:1;
  ed.L=(t.L||[]).map(l=>({i:l.i,n:l.n,u:l.u||'',f:num(l.f)||1,q:0,p:r2(num(l.p)*f),c:num(l.c),max:r3(mx[l.i||l.n]/(num(l.f)||1)),man:1,svc:!l.i?1:0})).filter(l=>l.max>0);
  ed.paid=t.pid&&num(t.paid)<num(t.tot)-0.009?0:null;return ed}
function edFromTx(t){const ed=newEd(t.k,{pid:t.pid});
  Object.assign(ed,{id:t.id,no:t.no,doc:t.doc,d:t.d,lv:t.lv||ed.lv,pid:t.pid||null,jid:t.jid||null,disc:num(t.disc),paid:num(t.paid),pm:t.pm||'cash',note:t.note||'',ref:t.ref||null});
  ed.L=(t.L||[]).map(l=>({...l,man:1,svc:l.i?0:1}));
  if(t.k==='adj')for(const l of ed.L){l.sys=r3((M.stock[l.i]||0)-num(l.q));l.act=r3(l.sys+num(l.q))}
  if(t.k==='wret'&&t.jid){const rows=jobMat(t.jid).rows;for(const l of ed.L){const r=rows.find(x=>x.i===l.i);l.max=r?r3(r.nq+bq(l)):null}}
  if(t.k==='sret'&&t.ref&&M.tx[t.ref]){const mx=retMax(t.ref,t.id);for(const l of ed.L)l.max=mx[l.i||l.n]==null?null:r3(mx[l.i||l.n]/(num(l.f)||1))}
  if(KINDS[t.k].pay&&!KINDS[t.k].job&&num(t.paid)>=num(t.tot)-0.009)ed.paid=null;
  return ed}
let dT=0;
/* مسودة الفاتورة: لكل موظف مسودته، وللمالك مسودته */
const draftK=()=>DRAFTK+(S.who?':'+S.who:'');
function loadDraft(){if(S.vk)return;const d=LS.get(draftK(),null);if(d&&KINDS[d.k]&&Array.isArray(d.L)&&d.L.length)ui.ed=d}
function saveDraft(){clearTimeout(dT);if(S.vk)return;dT=setTimeout(()=>{if(ui.ed&&ui.ed.L.length)LS.set(draftK(),ui.ed);else LS.del(draftK())},400)}
function clearDraft(){clearTimeout(dT);if(!S.vk)LS.del(draftK())}
async function openEd(k,o={}){if(S.vk)return toast('هذا أرشيف للقراءة فقط','bad');
  if(ui.ed&&ui.ed.L.length&&!(await ask(`لديك ${KINDS[ui.ed.k].t} غير محفوظة. تجاهلها وفتح جديدة؟`,'فتح جديدة',true)))return;
  ui.back={view:ui.view==='sell'?((ui.back&&ui.back.view)||'home'):ui.view,job:ui.job,party:ui.party};
  ui.ed=o.ed||newEd(k,o);saveDraft();go('sell',true);
  if(KINDS[ui.ed.k].job&&!ui.ed.jid)setTimeout(()=>ACT.edJob(),60)}
function goBack(){const b=ui.back||{view:'home'};ui.back=null;ui.job=b.job||null;ui.party=b.party||null;go(b.view&&b.view!=='sell'?b.view:'home',true)}
const refPrice=it=>['buy','bret','po','adj'].includes(ui.ed.k)?costOf(it):priceOf(it,ui.ed.lv);
function searchItems(q,n=40){const qs=norm(q).split(' ').filter(Boolean);if(!qs.length)return [];
  const code=norm(q);const ex=M.itemList.filter(it=>it.k&&norm(it.k)===code);if(ex.length)return ex;
  const a=M.itemList.filter(it=>qs.every(w=>M.sx[it.id].includes(w)));
  a.sort((x,y)=>(M.sx[y.id].startsWith(qs[0])?1:0)-(M.sx[x.id].startsWith(qs[0])?1:0));return a.slice(0,n)}
function edResults(){const ed=ui.ed;return ed.q?searchItems(ed.q):ed.cat?M.itemList.filter(it=>it.c===ed.cat).slice(0,100):[]}
function resHtml(){const ed=ui.ed,a=edResults();let h='';
  if(!ed.q){const cs=cats().filter(c=>M.itemList.some(it=>it.c===c));if(cs.length)h+=`<div class="chips">${cs.map(c=>`<button type="button" class="chip${ed.cat===c?' on':''}" data-act="edcat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`}
  h+=a.map((it,i)=>`<button type="button" class="ri${ed.q&&i===ed.sel?' sel':''}" data-act="add" data-id="${esc(it.id)}"><span class="t"><b>${esc(it.n)}</b><small class="mute">${it.c?esc(it.c)+' · ':''}المخزون ${fq(M.stock[it.id]||0)} ${esc(it.u||'')}</small></span><span class="p">${fmt(refPrice(it))}</span></button>`).join('');
  if(ed.q&&!a.length)h+=`<div class="empty">لا توجد مادة بهذا الاسم.<br><button type="button" class="btn pri" data-act="quickItem" style="margin-top:8px">+ إضافة «${esc(ed.q)}» مادة جديدة</button></div>`;
  if(!M.itemList.length)h+='<div class="empty">لا مواد بعد. أضفها من شاشة «المواد».</div>';
  return h}
function mkLine(it){const k=ui.ed.k,c=costOf(it),b={i:it.id,n:it.n,u:it.u||''};
  if(['buy','bret','po'].includes(k))return {...b,q:1,p:c,c};
  if(k==='adj'){const s=r3(M.stock[it.id]||0);return {...b,q:0,act:s,sys:s,p:c,c}}
  if(k==='wret'){const r=ui.ed.jid&&jobMat(ui.ed.jid).rows.find(x=>x.i===it.id);if(r)return {...b,q:1,p:r2(r.p),c:r2(r.c),max:r3(r.nq),man:1}}
  return {...b,q:1,p:priceOf(it,ui.ed.lv),c}}
function addItem(id){const ed=ui.ed,it=M.items[id];if(!ed||!it)return;
  let i=ed.L.findIndex(l=>l.i===id&&(num(l.f)||1)===1);
  if(i>=0){const l=ed.L[i];if(ed.k!=='adj')l.q=r3(num(l.q)+1)}else{ed.L.push(mkLine(it));i=ed.L.length-1}
  ed.q='';ed.sel=0;const q=$('#ed-q');if(q)q.value='';drawLines();$('#ed-res').innerHTML=resHtml();saveDraft();
  const ln=$(`.ln[data-i="${i}"]`);if(ln){ln.scrollIntoView({block:'nearest'});if(ed.k==='adj'){const a=ln.querySelector('input');a&&a.select()}}
  if(q&&matchMedia('(min-width:900px)').matches&&ed.k!=='adj')q.focus()}
function warnTxt(l){const k=ui.ed.k;if(l.rqu)return `طلبتها الورشة بـ«${l.rqu}» وهي هنا بـ«${l.u||'قطعة'}»: راجع الكمية`;if(l.max!=null&&num(l.q)>l.max+1e-9)return `أكثر من المسموح (${fq(l.max)})`;
  if(KINDS[k].s<0&&l.i){const st=(M.stock[l.i]||0)+origQty(l.i),need=ui.ed.L.filter(x=>x.i===l.i).reduce((s,x)=>s+bq(x),0);if(need>st+1e-9)return `المخزون ${fq(st)} ${(M.items[l.i]||{}).u||''} فقط`}return ''}
function origQty(i){const t=ui.ed.id&&M.tx[ui.ed.id];if(!t||t.k!==ui.ed.k)return 0;return (t.L||[]).filter(l=>l.i===i).reduce((s,l)=>s+bq(l),0)}
const adjTxt=l=>{const q=num(l.q);return q?`<span class="${q>0?'pos':'neg'}">${q>0?'+':''}${fq(q)}</span>`:'<span class="mute">مطابق</span>'};
/* آخر سعر بيع لهذا الزبون أو الورشة لكل مادة (من فواتير البيع والصرف) */
let LPX={};
function lastPx(pid,i){if(!pid||!i)return null;const ex=ui.ed&&ui.ed.id;
  if(LPX.M!==M||LPX.pid!==pid||LPX.ex!==ex){const map={};for(const t of M.list){if(t.pid!==pid||t.id===ex||(t.k!=='sale'&&t.k!=='issue'))continue;for(const l of t.L||[])if(l.i&&!map[l.i])map[l.i]={p:num(l.p),u:l.u||'',f:num(l.f)||1,d:t.d}}LPX={M,pid,ex,map}}
  return LPX.map[i]||null}
function lastHtml(l,i){if(!['sale','quote','issue'].includes(ui.ed.k)||!l.i||!ui.ed.pid)return '';const x=lastPx(ui.ed.pid,l.i);if(!x)return '';
  const same=x.f===(num(l.f)||1)&&Math.abs(x.p-num(l.p))>0.009;
  return `<div class="lp mute">آخر سعر له: <b class="num">${fmt(x.p)}</b>${x.u?' / '+esc(x.u):''} · ${fdate(x.d)}${same?` <button type="button" class="chip" data-act="useLast" data-i="${i}" style="min-height:26px;padding:0 10px;font-size:13px">استعمله</button>`:''}</div>`}
function lineHtml(l,i){const k=ui.ed.k,st=l.i?(M.stock[l.i]||0):0;
  const it=l.i&&M.items[l.i],bu=it?it.u||'':'';const info=k==='adj'?`في البرنامج ${fq(l.sys)}`:l.max!=null?(k==='wret'?`صافي المصروف ${fq(l.max)}`:`الحد ${fq(l.max)}`):l.i?`المخزون ${fq(st)} ${bu}`:'خدمة / أجور';
  const ut=hasU2(it)&&!['adj','wret'].includes(k)?`<button type="button" class="chip" data-act="unit" data-i="${i}" style="min-height:30px;padding:2px 10px;margin-inline-start:6px">${esc((num(l.f)||1)>1?bu:it.u2)} ⇄</button>`:'';
  const del=`<button type="button" class="btn ic sm" data-act="ldel" data-i="${i}" aria-label="حذف السطر">✕</button>`;
  if(k==='adj')return `<div class="ln" data-i="${i}"><div class="nm"><b>${esc(l.n)}</b><small class="mute">${esc(l.u)} · ${info}</small></div>${del}<div class="ctl"><span>الموجود فعلياً</span><div class="pin"><input data-in="act" data-i="${i}" inputmode="decimal" value="${plain(l.act)}" aria-label="الكمية الفعلية"></div><span class="lt" id="lt${i}">${adjTxt(l)}</span></div></div>`;
  return `<div class="ln" data-i="${i}"><div class="nm">${l.svc?`<input data-in="ln" data-i="${i}" value="${esc(l.n)}" placeholder="وصف الخدمة أو الأجور" aria-label="الوصف">`:`<b>${esc(l.n)}</b>`}<small class="mute">${esc(l.u||'')}${(num(l.f)||1)>1?` (${fq(l.f)} ${esc(bu)})`:''}${l.u?' · ':''}${info}</small>${ut}<div class="warn" id="lw${i}">${esc(warnTxt(l))}</div>${lastHtml(l,i)}</div>${del}
  <div class="ctl"><div class="qty"><button type="button" data-act="qm" data-i="${i}" aria-label="إنقاص">−</button><input data-in="q" data-i="${i}" inputmode="decimal" value="${plain(l.q)}" aria-label="الكمية"><button type="button" data-act="qp" data-i="${i}" aria-label="زيادة">+</button></div>
  <span class="mute x">×</span><div class="pin"><input data-in="p" data-i="${i}" inputmode="decimal" value="${plain(l.p)}" aria-label="السعر"></div><span class="lt num" id="lt${i}">${fmt(num(l.q)*num(l.p))}</span></div></div>`}
function linesHtml(){const L=ui.ed.L;if(!L.length)return `<div class="empty">${ui.ed.k==='wret'&&!ui.ed.jid?'اختر المشروع لتظهر مواده':ui.ed.k==='wret'?'لا مواد مصروفة لهذا المشروع بعد':'ابحث عن مادة واضغطها لإضافتها هنا'}</div>`;
  return L.map(lineHtml).join('')}
function edCalc(){const ed=ui.ed;const g=r2(ed.L.reduce((s,l)=>s+num(l.q)*num(l.p),0));const disc=num(ed.disc),tot=r2(g-disc);const paid=ed.paid==null?tot:num(ed.paid);return {g,disc,tot,paid:r2(paid)}}
function remHtml(c){const k=ui.ed.k;if(!KINDS[k].pay)return '';const ex=r2(c.paid-c.tot);
  if(ex>0.009&&ui.ed.paid!=null)return `<span>الفكة (تُعاد له)</span><b class="num pos">${fmt(ex)}</b>`;
  const rem=r2(c.tot-Math.min(c.paid,c.tot));if(rem<=0.009)return `<span>مدفوع بالكامل</span><b>✓</b>`;
  const lbl={sale:'الباقي ديناً على الزبون',issue:'على حساب الورشة',sret:'يُخصم من حساب الزبون',wret:'يُخصم من حساب الورشة',buy:'الباقي ديناً للمورد',bret:'يُخصم مما علينا للمورد'}[k];
  return `<span>${lbl}${ui.ed.pid?'':' <span class="warn">(اختر الحساب)</span>'}</span><b class="num owe">${fmt(rem)}</b>`}
function adjSum(){let p=0,m=0;for(const l of ui.ed.L){const v=num(l.q)*num(l.c);if(v>0)p+=v;else m-=v}return `زيادة <b class="num pos">${fmt(p)}</b> · نقص <b class="num neg">${fmt(m)}</b> (بسعر الكلفة)`}
function totsHtml(){const ed=ui.ed,K=KINDS[ed.k],c=edCalc();
  if(ed.k==='adj')return `<div class="r"><span id="t-adj">${adjSum()}</span></div>`;
  let h=`<div class="r"><span>المجموع</span><b class="num" id="t-g">${fmt(c.g)}</b></div>`;
  if(!K.job&&ed.k!=='po')h+=`<div class="r"><label for="ed-disc" style="margin:0;color:inherit">خصم</label><input id="ed-disc" data-in="disc" inputmode="decimal" value="${ed.disc?plain(ed.disc):''}" placeholder="0"></div>`;
  h+=`<div class="r"><span>الصافي (${esc(cur())})</span><b class="num big" id="t-tot">${fmt(c.tot)}</b></div>`;
  if(K.pay){const lbl={sret:'المدفوع له نقداً',wret:'المدفوع لها نقداً',bret:'المقبوض من المورد'}[ed.k]||'المدفوع';
    h+=`<div class="r"><label for="ed-paid" style="margin:0;color:inherit">${lbl}</label><div class="row" style="flex-wrap:nowrap;gap:6px"><button type="button" class="btn sm" data-act="pfull">كامل</button><button type="button" class="btn sm" data-act="pnone">لا شيء</button><input id="ed-paid" data-in="paid" inputmode="decimal" value="${ed.paid==null?'':plain(ed.paid)}" placeholder="${fmt(c.tot)}" style="max-width:130px"></div></div>
    <div class="r"><span>طريقة الدفع</span><select data-in="pm" style="max-width:170px" aria-label="طريقة الدفع">${['cash','bank'].map(x=>`<option value="${x}" ${ed.pm===x?'selected':''}>${PM[x]}</option>`).join('')}</select></div>
    <div class="r" id="t-rem">${remHtml(c)}</div>`}
  return h}
function updTots(){const c=edCalc(),s=(id,v)=>{const e=$('#'+id);if(e)e.innerHTML=v};
  if(ui.ed.k==='adj'){s('t-adj',adjSum());s('bar-tot',String(ui.ed.L.filter(l=>Math.abs(num(l.q))>1e-9).length))}
  else{s('t-g',fmt(c.g));s('t-tot',fmt(c.tot));s('t-rem',remHtml(c));s('bar-tot',fmt(c.tot));const p=$('#ed-paid');if(p)p.placeholder=fmt(c.tot)}
  saveDraft()}
function updLine(i){const l=ui.ed.L[i];if(!l)return;const t=$('#lt'+i);if(t)t.innerHTML=ui.ed.k==='adj'?adjTxt(l):fmt(num(l.q)*num(l.p));const w=$('#lw'+i);if(w)w.textContent=warnTxt(l)}
function drawLines(){const e=$('#ed-lines');if(e)e.innerHTML=linesHtml();updTots()}
function edView(){const ed=ui.ed,K=KINDS[ed.k],no=ed.no||((M.max[ed.k]||0)+1),j=ed.jid&&M.jobs[ed.jid];const c=edCalc();let meta='';
  if(['sale','quote','sret'].includes(ed.k))meta+=`<div class="seg" role="group" aria-label="مستوى السعر">${seg('lv',[['r','مفرق'],['w','جملة'],['j','ورشات']],ed.lv)}</div>`;
  if(K.job)meta+=`<button type="button" class="pickbtn${j?'':' need'}" data-act="edJob"><small>المشروع</small><b>${j?esc(j.n):'اختر المشروع'}</b></button>${ed.pid?`<span class="mute">الورشة: ${esc(pname(ed.pid))}</span>`:''}`;
  else if(K.pt)meta+=`<button type="button" class="pickbtn" data-act="edParty"><small>${K.pt==='s'?'المورد':'الزبون'}</small><b>${ed.pid?esc(pname(ed.pid)):(K.pt==='s'?'بدون مورد':'زبون نقدي')}</b></button>`;
  if(ed.k==='sret'&&!ed.id&&!ed.ref)meta+=`<button type="button" class="btn sm" data-act="retFrom">من فاتورة سابقة…</button>`;
  meta+=`<input type="datetime-local" data-in="edd" value="${esc(ed.d.replace(' ','T'))}" style="max-width:220px" aria-label="التاريخ">`;
  const svc=['sale','issue','quote'].includes(ed.k);
  return `<div class="ed-head"><button type="button" class="btn" data-act="edClose">إغلاق</button><h1>${esc(K.t)} <small class="num">#${no}</small>${ed.id?' <span class="tag y">تعديل</span>':''}</h1></div>
  <div class="ed-meta">${meta}</div>
  ${ed.ref&&M.tx[ed.ref]?`<div class="banner">مرتجع من ${esc(KINDS[M.tx[ed.ref].k].t)} #${M.tx[ed.ref].no} · ${fdate(M.tx[ed.ref].d)}. اكتب الكمية المرتجعة لكل مادة.</div>`:''}
  ${ed.k==='wret'&&j?'<div class="banner">اكتب كمية الزوائد التي أعادتها الورشة لكل مادة، والباقي يبقى مصروفاً على المشروع.</div>':''}
  ${ed.k==='adj'?'<div class="banner">أضف المواد التي عددتها واكتب الكمية الموجودة فعلياً؛ يُسجَّل الفرق زيادةً أو نقصاً.</div>':''}
  <div class="ed-body"><div class="ed-pick">
   <input id="ed-q" data-in="edq" placeholder="ابحث عن مادة أو امسح الباركود" autocomplete="off" value="${esc(ed.q)}" enterkeyhint="search" aria-label="بحث عن مادة">
   <div class="row" style="margin-top:8px">${svc?'<button type="button" class="btn sm" data-act="addSvc">+ أجور / خدمة</button>':''}<button type="button" class="btn sm" data-act="quickItem">+ مادة جديدة</button>${['buy','po','bret'].includes(ed.k)?'<button type="button" class="btn sm" data-act="scanItems">📷🎤 من فاتورة أو بالصوت</button>':''}</div>
   <div class="res" id="ed-res">${resHtml()}</div></div>
   <div class="ed-cart"><div class="lines" id="ed-lines">${linesHtml()}</div><div class="tots" id="ed-tots">${totsHtml()}</div>
   <div class="fld" style="margin-top:12px"><label for="ed-note">ملاحظة</label><input id="ed-note" data-in="note" value="${esc(ed.note)}" placeholder="اختياري" autocomplete="off"></div></div></div>
  <div class="ed-bar"><div class="t"><small>${ed.k==='adj'?'مواد فيها فرق':'الصافي'}</small><b id="bar-tot" class="num">${ed.k==='adj'?ed.L.filter(l=>Math.abs(num(l.q))>1e-9).length:fmt(c.tot)}</b></div><button type="button" class="btn pri" data-act="edSave">حفظ</button></div>`}
function setLv(v){const ed=ui.ed;ed.lv=v;for(const l of ed.L)if(l.i&&!l.man&&M.items[l.i])l.p=(num(l.f)||1)>1?priceOf2(M.items[l.i],v):priceOf(M.items[l.i],v);render()}
async function edSave(){const ed=ui.ed,K=KINDS[ed.k];if(yrDate(ed.d||tstr()))return toast(yrMsg(),'bad');
  const L=ed.L.filter(l=>ed.k==='adj'?Math.abs(num(l.q))>1e-9:num(l.q)>0);
  if(!L.length)return toast(ed.k==='adj'?'لا فروقات للحفظ':ed.k==='wret'?'اكتب كمية مرتجعة لمادة واحدة على الأقل':'أضف مادة واحدة على الأقل','bad');
  if(L.some(l=>!l.i&&!String(l.n||'').trim()))return toast('اكتب وصف الخدمة','bad');
  if(K.job&&!ed.jid)return toast('اختر المشروع أولاً','bad');
  const over=L.find(l=>l.max!=null&&num(l.q)>l.max+1e-9);
  if(over&&!(await ask(`كمية «${over.n}» أكثر من ${ed.k==='wret'?'المصروف للمشروع':'المباع'} (${fq(over.max)}). متابعة؟`,'متابعة')))return;
  if(K.s<0&&ed.k!=='adj'){const neg=L.find(l=>l.i&&L.filter(x=>x.i===l.i).reduce((s,x)=>s+bq(x),0)>(M.stock[l.i]||0)+origQty(l.i)+1e-9);if(neg&&!(await ask(`المخزون لا يكفي لـ«${neg.n}» (${fq((M.stock[neg.i]||0)+origQty(neg.i))}). الحفظ على كل حال؟`,'حفظ')))return}
  const c=edCalc();let paid=K.pay?Math.max(0,Math.min(c.paid,c.tot)):0;
  if(K.pay&&c.tot-paid>0.009&&!ed.pid)return toast(ed.k==='sale'?'اختر الزبون ليُسجَّل الباقي ديناً عليه، أو اجعل المدفوع كاملاً':'اختر الحساب ليُسجَّل الباقي عليه','bad');
  if(c.tot<0&&ed.k!=='adj')return toast('الخصم أكبر من المجموع','bad');
  const old=ed.id&&M.tx[ed.id];
  if(old&&old.k==='sale'){const back={},now={};for(const r of M.list)if(r.k==='sret'&&r.ref===old.id)for(const l of r.L||[]){const k=l.i||l.n;back[k]=(back[k]||0)+bq(l)}
    for(const l of L){const k=l.i||l.n;now[k]=(now[k]||0)+bq(l)}const bad=Object.keys(back).find(k=>(now[k]||0)<back[k]-1e-9);
    if(bad)return toast(`أُرجع من «${(M.items[bad]||{}).n||bad}» ${fq(back[bad])} من هذه الفاتورة، فلا تقل كميتها عن ذلك. عدّل المرتجع أو ألغه أولاً.`,'bad')}
  if(old&&old.k==='issue'&&old.jid){const over=jobOver(old.jid,ed.jid===old.jid?L:[],1,old);if(over.length&&!(await ask(`بعد هذا التعديل تصبح الزوائد التي أعادتها الورشة أكثر من المصروف (${over.join('، ')}). الحفظ على كل حال؟`,'حفظ')))return}
  const t={id:ed.id||uid(),k:ed.k,no:old?old.no:(M.max[ed.k]||0)+1,d:(ed.d||tstr()).slice(0,16),doc:old?old.doc:pickDoc(),pid:ed.pid||null,jid:ed.jid||null,lv:ed.lv||null,
    L:L.map(l=>({i:l.i||null,n:String(l.n||'').trim(),u:l.u||'',f:num(l.f)||1,q:r3(num(l.q)),p:r2(num(l.p)),c:r2(num(l.c))})),
    disc:r2(c.disc),tot:c.tot,paid:r2(paid),pm:K.pay?ed.pm:null,note:String(ed.note||'').trim(),ref:ed.ref||null,rq:ed.rq||(old&&old.rq)||null,void:false,at:old?old.at:Date.now(),ed:old?Date.now():null,...(old&&old.wo?{wo:old.wo}:stfWho())};
  const ops=[['days',t.id,t,t.doc]];
  if(t.k==='buy'&&M.set.upcost!==false)for(const l of t.L){const it=l.i&&M.items[l.i];if(it){const pc=l.p/(num(l.f)||1);if(Math.abs(costOf(it)-pc)>0.009)ops.push(['cat',it.id,{...it,cost:it.usd?r2(pc/(rate()||1)):r2(pc),at:Date.now()}])}}
  ui.ed=null;clearDraft();putMany(ops);
  if(t.k==='sale'&&!old){ui.ed=newEd('sale',{lv:t.lv==='w'?'w':'r'});render()}else goBack();
  setTimeout(()=>showTx(t.id),40)}
