/* ---------- التقارير الأعمق: تبويبات شاشة التقارير (V.reports في js4-views.js) ----------
   «المواد»: ربح كل مادة في الفترة وهامشها، وما بيع بأقل من كلفته، والمواد الراكدة (في المخزون ولم يُبع منها شيء منذ مدة).
   «الحسابات»: مشتريات الزبائن والورشات في الفترة وما سدّدوه ورصيدهم الآن، ومتوسط مدة السداد (الأقدم يُسدَّد أولاً) وأقدم دين؛ والمشتريات من الموردين.
   «إعادة الطلب»: ما يُقترح طلبه حسب سرعة البيع ليكفي مدة تختارها، مجمّعاً حسب آخر مورد اشتُريت منه المادة، مع زر طلبية لكل مورد.
   كل شيء محسوب من الحركات غير الملغاة (M.list، الأحدث أولاً)، ويُحفظ الحساب للنسخة نفسها من البيانات. */
const REP_TABS=[['sum','الملخص'],['items','المواد'],['acc','الحسابات'],['reo','إعادة الطلب']];
const REPSEG={rp:'p',rpt:'tab',rpi:'is',rps:'sd',rpa:'as',rpw:'w',rpc:'c'};
/* رقم قد يكون سالباً أو بإشارة: يُعزل باتجاه اليسار فتبقى الإشارة قبله (-400 لا 400-) */
const sgn=(v,s=fmt(v))=>v<0||/^[+-]/.test(s)?`<span dir="ltr">${s}</span>`:s;
const dago=d=>Math.round((pdate(dstr())-pdate(d))/864e5);
const cntTxt=(n,one,two,few,many)=>n===1?one:n===2?two:n%100>=3&&n%100<=10?`${n} ${few}`:`${n} ${many}`;
const ndays=n=>cntTxt(n,'يوم واحد','يومان','أيام','يوماً');
/* الفترة السابقة للمقارنة: الشهر الماضي للأيام نفسها، والسنة الماضية للتاريخ نفسه، وإلا المدة نفسها قبلها مباشرة */
const backM=(s,m)=>{const d=pdate(s),y=d.getFullYear(),mo=d.getMonth()-m,last=new Date(y,mo+1,0).getDate();return dstr(new Date(y,mo,Math.min(d.getDate(),last)))};
function prevRange(p,from,to){if(p==='month')return [backM(from,1),backM(to,1)];
  if(p==='lmonth'){const s=backM(from,1),d=pdate(s);return [s,dstr(new Date(d.getFullYear(),d.getMonth()+1,0))]}
  if(p==='year')return [backM(from,12),backM(to,12)];
  const n=Math.round((pdate(to)-pdate(from))/864e5)+1;return [addDays(from,-n),addDays(from,-1)]}
function cmpTag(c,p,sep=' · '){if(!(Math.abs(p)>=1))return '';const d=Math.round((c-p)/Math.abs(p)*100);
  if(!d)return `${sep}<span title="مقارنة بالفترة السابقة">مثل قبلها</span>`;
  return `${sep}<span class="${d>0?'pos':'neg'}" title="مقارنة بالفترة السابقة">${d>0?'▲':'▼'} ${Math.min(999,Math.abs(d))}%</span>`}
/* لكل مادة: آخر بيع أو صرف، وأول حركة مخزون، وآخر مورد اشتُريت منه؛ وأول يوم فيه حركة (بداية التسجيل) */
let RS={M:null,v:null};
function itemStats(){if(RS.M===M)return RS.v;const last={},first={},sup={},Y=M.yr;let start='';
  for(const t of M.list){const d=t.d.slice(0,10),K=KINDS[t.k];start=d;if(!K||!K.s||!t.L)continue;const out=t.k==='sale'||t.k==='issue';
    for(const l of t.L){if(!l.i)continue;first[l.i]=d;if(out&&!last[l.i])last[l.i]=d;if(t.k==='buy'&&t.pid&&!sup[l.i])sup[l.i]=t.pid}}
  // بعد إقفال السنة: آخر بيع وآخر مورد وأول يوم من الأرشيف، وسرعة البيع من أول يوم بعد الإقفال (live)
  start=start||dstr();let live=start;if(Y){for(const id in Y.ls)if(!last[id]&&Y.ls[id])last[id]=Y.ls[id];for(const id in Y.sup)if(!sup[id]&&Y.sup[id])sup[id]=Y.sup[id];
    const nx=addDays(Y.to,1);if(Y.start&&Y.start<start)start=Y.start;if(live<nx)live=nx;if(start>live)start=live}
  RS={M,v:{last,first,sup,start,live}};return RS.v}

/* ===== المواد ===== */
function repItems(from,to,f){const a=agg(from,to),S=itemStats(),t0=dstr(),srt=['p','m','lm'].includes(f.is)?f.is:'p';
  const all=Object.entries(a.item).map(([k,r])=>({...r,k,c:r.v-r.p}));
  const svc=all.filter(r=>r.k[0]==='~').reduce((s,r)=>s+r.v,0);
  let rows=all.filter(r=>r.k[0]!=='~'&&r.v>0.009);if(srt!=='p')rows=rows.filter(r=>r.c>0.009);
  const mg=r=>r.p/r.v;rows.sort(srt==='m'?(x,y)=>mg(y)-mg(x)||y.p-x.p:srt==='lm'?(x,y)=>mg(x)-mg(y)||y.v-x.v:(x,y)=>y.p-x.p);rows=rows.slice(0,30);
  // بيعت بأقل من كلفتها: سعر السطر بعد حصته من خصم الفاتورة أقل من كلفته
  const L={};for(const t of M.list){const d=t.d.slice(0,10);if(d<from||d>to||(t.k!=='sale'&&t.k!=='issue'))continue;
    const g=(t.L||[]).reduce((s,l)=>s+num(l.q)*num(l.p),0),fc=g?num(t.tot)/g:1;
    for(const l of t.L||[]){if(!l.i||!(num(l.c)>0)||!(num(l.q)>0))continue;const lv=num(l.q)*num(l.p)*fc,lc=num(l.q)*num(l.c);if(lv>=lc-0.009)continue;
      const it=M.items[l.i],r=L[l.i]||(L[l.i]={id:l.i,n:it?it.n:l.n,u:it?it.u:l.u,q:0,v:0,c:0,k:0,dk:0});r.q+=bq(l);r.v+=lv;r.c+=lc;r.k++;if(num(l.q)*num(l.p)>=lc-0.009)r.dk++}}
  const loss=Object.values(L).sort((x,y)=>(y.c-y.v)-(x.c-x.v)).slice(0,20);
  // الراكدة: في المخزون ولم يُبع منها شيء منذ sd يوماً (أو لم تُبع أبداً منذ دخلت)
  const sd=[30,60,90,180].includes(+f.sd)?+f.sd:90,cut=addDays(t0,-sd);let stv=0;const stg=[];
  for(const it of M.itemList){const st=M.stock[it.id]||0;if(st<=0.0001)continue;const ls=S.last[it.id]||'';
    const since=ls||(num(it.q0)>0?S.start:(S.first[it.id]||S.start));if(since>cut)continue;const v=st*costOf(it);stv+=v;stg.push({it,st,v,ls})}
  stg.sort((x,y)=>y.v-x.v);
  const row=r=>`<tr class="click" data-act="item" data-id="${esc(r.k)}"><td>${esc(r.n)}<br><small class="mute">${fq(r.q)} ${esc(r.u||'')}</small></td><td class="n">${fmt(r.v)}</td><td class="n${r.p<0?' neg':''}">${sgn(r.p)}</td><td class="n">${r.c>0.009?sgn(mg(r),Math.round(mg(r)*100)+'%'):'—'}</td></tr>`;
  return `<section><h2>ربح المواد</h2><div class="seg" style="margin-bottom:8px">${seg('rpi',[['p','الأكثر ربحاً'],['m','الأعلى هامشاً'],['lm','الأقل هامشاً']],srt)}</div>
   ${rows.length?`<div class="scroll"><table><thead><tr><th>المادة</th><th class="n">المبيعات</th><th class="n">الربح</th><th class="n">الهامش</th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`:'<div class="empty">لا مبيعات في هذه الفترة</div>'}
   <p class="mute">${srt==='p'?'':'الهامش = الربح ÷ المبيعات، للمواد المعروفة كلفتها. '}${svc>0.009?`الخدمات والأجور ليست في الجدول (${fmt(svc)}).`:''}</p></section>
  ${loss.length?`<section class="sec"><h2 class="neg">بيعت بأقل من كلفتها (${loss.length})</h2><p class="mute" style="margin-top:0">راجع سعر البيع أو الكلفة المسجّلة لهذه المواد.</p>
   <div class="scroll"><table><thead><tr><th>المادة</th><th class="n">الكمية</th><th class="n">الخسارة</th></tr></thead><tbody>${loss.map(r=>`<tr class="click" data-act="item" data-id="${esc(r.id)}"><td>${esc(r.n)}<br><small class="mute">بيعت بـ${fmt(r.v/r.q)} والكلفة ${fmt(r.c/r.q)}${r.dk===r.k?' · بسبب خصم الفاتورة':''}</small></td><td class="n">${fq(r.q)} <small>${esc(r.u||'')}</small></td><td class="n neg">${fmt(r.c-r.v)}</td></tr>`).join('')}</tbody></table></div></section>`:''}
  <section class="sec"><h2>مواد راكدة</h2><div class="seg" style="margin-bottom:8px">${seg('rps',[['30','شهر'],['60','شهران'],['90','3 أشهر'],['180','6 أشهر']],String(sd))}</div>
   ${S.start>cut?`<div class="empty">بدأ التسجيل في ${fdate(S.start)}: تظهر الراكدة بعد أن تمضي المدة.</div>`:`<p class="mute" style="margin-top:0">في المخزون ولم يُبع منها شيء منذ ${ndays(sd)} أو أكثر${stg.length?`: ${cntTxt(stg.length,'مادة واحدة','مادتان','مواد','مادة')} بقيمة <b>${fmt(stv)}</b> بالكلفة`:''}.</p>
   ${stg.length?`<div class="scroll"><table><thead><tr><th>المادة</th><th class="n">المخزون</th><th class="n">القيمة</th><th class="n">آخر بيع</th></tr></thead><tbody>${stg.slice(0,60).map(r=>`<tr class="click" data-act="item" data-id="${esc(r.it.id)}"><td>${esc(r.it.n)}</td><td class="n">${fq(r.st)} <small>${esc(r.it.u||'')}</small></td><td class="n">${fmt(r.v)}</td><td class="n"><small>${r.ls?'منذ '+ndays(dago(r.ls)):'لم تُبع'}</small></td></tr>`).join('')}</tbody></table></div>${stg.length>60?`<p class="mute">و${cntTxt(stg.length-60,'مادة واحدة','مادتان','مواد','مادة')} أخرى أقل قيمة.</p>`:''}`:'<div class="empty">لا مواد راكدة</div>'}`}</section>`}

/* ===== الحسابات ===== */
/* مدة السداد: الدين الأقدم يُسدَّد أولاً، وتُحسب الأيام لما بقي ديناً يوماً أو أكثر (الدفع في يوم الفاتورة لا يدخل المتوسط) */
let PD={M:null,v:null};
function payDays(){if(PD.M===M)return PD.v;const Q={},CR={},S={},Y=M.yr;let A=0,W=0;
  for(const p of M.partyList){if(p.ty==='s')continue;const o=openQ(p.id),y=Y&&Y.pa[p.id];Q[p.id]=o.q;CR[p.id]=o.cr;
    S[p.id]=Array.isArray(y)?{a:num(y[0]),w:num(y[1])}:{a:0,w:0};A+=S[p.id].a;W+=S[p.id].w}
  for(let i=M.list.length-1;i>=0;i--){const t=M.list[i],q=Q[t.pid];if(!q)continue;const e=eff(t),d=t.d.slice(0,10);if(e.dr>0)q.push({d,v:e.dr});let c=CR[t.pid]+e.cr;
    while(c>0.009&&q.length){const x=q[0],u=Math.min(x.v,c);if(x.d&&d>x.d){const n=Math.round((pdate(d)-pdate(x.d))/864e5);S[t.pid].a+=u*n;S[t.pid].w+=u;A+=u*n;W+=u}
      x.v-=u;c-=u;if(x.v<=0.009)q.shift()}CR[t.pid]=c}
  const by={};for(const id in Q){const s=S[id],b=M.bal[id]||0;by[id]={avg:s.w>0?Math.max(1,Math.round(s.a/s.w)):null,old:b>0.009&&Q[id].length?Q[id][0].d:null}}
  PD={M,v:{by,all:W>0?Math.max(1,Math.round(A/W)):null}};return PD.v}
function repAcc(from,to,f){const pd=payDays(),P={},SP={};
  for(const t of M.list){const d=t.d.slice(0,10);if(d<from||d>to||!t.pid)continue;const p=M.parties[t.pid];if(!p)continue;const k=t.k,tot=num(t.tot),paid=num(t.paid),amt=t.pm==='disc'?0:num(t.amt);
    if(p.ty==='s'){const r=SP[t.pid]||(SP[t.pid]={b:0,pd:0});if(k==='buy'){r.b+=tot;r.pd+=paid}else if(k==='bret'){r.b-=tot;r.pd-=paid}else if(k==='pay')r.pd+=amt;else if(k==='rcpt')r.pd-=amt;continue}
    const r=P[t.pid]||(P[t.pid]={b:0,pd:0,n:0});
    if(k==='sale'||k==='issue'){r.b+=tot;r.pd+=paid;r.n++}else if(k==='sret'||k==='wret'){r.b-=tot;r.pd-=paid}else if(k==='rcpt')r.pd+=amt;else if(k==='pay')r.pd-=amt}
  const rows=M.partyList.filter(p=>p.ty!=='s').map(p=>({p,b:0,pd:0,n:0,...P[p.id],bal:M.bal[p.id]||0,...(pd.by[p.id]||{avg:null,old:null})}));
  const as=['buy','bal','slow'].includes(f.as)?f.as:'buy';
  const L=(as==='bal'?rows.filter(r=>r.bal>0.009).sort((x,y)=>y.bal-x.bal):as==='slow'?rows.filter(r=>r.avg!=null).sort((x,y)=>y.avg-x.avg||y.bal-x.bal):rows.filter(r=>r.b>0.009).sort((x,y)=>y.b-x.b)).slice(0,40);
  let rec=0,nrec=0;for(const r of rows)if(r.bal>0.009){rec+=r.bal;nrec++}
  const late=lateDebts(),lt=late.reduce((s,x)=>s+x.b,0),coll=Object.values(P).reduce((s,r)=>s+r.pd,0);
  const sp=Object.entries(SP).map(([id,r])=>({p:M.parties[id],...r,bal:M.bal[id]||0})).filter(r=>r.p&&!r.p.del&&r.b>0.009).sort((x,y)=>y.b-x.b).slice(0,20);
  return `<div class="kpis"><div class="kpi hi"><small>ديون لنا الآن</small><b class="num">${fmt(rec)}</b><small>عند ${cntTxt(nrec,'حساب واحد','حسابين','حسابات','حساباً')}</small></div>
   <div class="kpi"><small>متأخرة أكثر من ${LATE} يوماً</small><b class="num ${lt>0.009?'neg':''}">${fmt(lt)}</b><small>${late.length?cntTxt(late.length,'حساب واحد','حسابان','حسابات','حساباً'):'لا متأخرات'}</small></div>
   <div class="kpi"><small>حُصّل في الفترة</small><b class="num pos">${fmt(coll)}</b></div>
   <div class="kpi"><small>متوسط مدة السداد</small><b class="num">${pd.all!=null?ndays(pd.all):'—'}</b><small>للديون التي سُدّدت</small></div></div>
  <section class="sec"><h2>الزبائن والورشات</h2><div class="seg" style="margin-bottom:8px">${seg('rpa',[['buy','الأكثر شراءً'],['bal','الأكبر ديناً'],['slow','الأبطأ سداداً']],as)}</div>
   ${L.length?`<div class="scroll"><table><thead><tr><th>الحساب</th><th class="n">اشترى</th><th class="n">الرصيد</th><th class="n">يسدّد خلال</th></tr></thead><tbody>${L.map(r=>`<tr class="click" data-act="party" data-id="${esc(r.p.id)}"><td>${esc(r.p.n)}<br><small class="mute">${PT[r.p.ty]}${r.n?' · '+cntTxt(r.n,'فاتورة واحدة','فاتورتان','فواتير','فاتورة'):''}</small></td>
    <td class="n">${fmt(r.b)}${r.pd?`<br><small class="mute">سدّد ${fmt(r.pd)}</small>`:''}</td>
    <td class="n">${r.bal>0.009?`<span class="owe">${fmt(r.bal)}</span><br><small class="mute">${r.old?'أقدمه منذ '+ndays(dago(r.old)):'رصيد سابق'}</small>`:r.bal<-0.009?`له ${fmt(-r.bal)}`:'—'}</td>
    <td class="n">${r.avg!=null?ndays(r.avg):'—'}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">${as==='bal'?'لا ديون':as==='slow'?'لا ديون سُدّدت بعد':'لا مبيعات لحسابات في هذه الفترة'}</div>`}
   <p class="mute">${as==='buy'?'المشتريات في الفترة بعد المرتجعات، وما سدّدوه فيها. ':''}«يسدّد خلال» متوسط ما يبقى دينهم قبل أن يُسدَّد (الأقدم أولاً).</p></section>
  <section class="sec"><h2>المشتريات من الموردين</h2>${sp.length?`<div class="scroll"><table><thead><tr><th>المورد</th><th class="n">اشترينا</th><th class="n">دفعنا</th><th class="n">علينا الآن</th></tr></thead><tbody>${sp.map(r=>`<tr class="click" data-act="party" data-id="${esc(r.p.id)}"><td>${esc(r.p.n)}</td><td class="n">${fmt(r.b)}</td><td class="n">${fmt(r.pd)}</td><td class="n${r.bal<-0.009?' neg':''}">${r.bal<-0.009?fmt(-r.bal):'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لا مشتريات في هذه الفترة</div>'}</section>`}

/* ===== إعادة الطلب ===== */
const REO_W=[['30','30 يوماً'],['60','60 يوماً'],['90','90 يوماً']],REO_C=[['7','أسبوع'],['15','أسبوعان'],['30','شهر'],['60','شهران']];
const reoOpt=f=>({w:[30,60,90].includes(+f.w)?+f.w:60,c:[7,15,30,60].includes(+f.c)?+f.c:30});
/* المقترح = متوسط البيع اليومي × المدة + الحد الأدنى − المخزون؛ بالوحدة الكبيرة (لفة، كرتونة) إن بلغ نصفها */
function reoRows(win,cover){const S=itemStats(),t0=dstr(),from=addDays(t0,-(win-1));
  const span=Math.max(1,Math.min(win,dago(S.live)+1)),out={};
  for(const t of M.list){if(t.d.slice(0,10)<from)break;const sg=t.k==='sale'||t.k==='issue'?1:t.k==='sret'||t.k==='wret'?-1:0;if(!sg)continue;
    for(const l of t.L||[])if(l.i)out[l.i]=(out[l.i]||0)+sg*bq(l)}
  const rows=[];for(const it of M.itemList){const avg=Math.max(0,out[it.id]||0)/span,st=M.stock[it.id]||0,mn=num(it.min);
    if(!(avg>0)&&!(mn>0&&st<=mn))continue;const need=avg*cover+mn-Math.max(0,st);if(need<0.01)continue;
    const big=hasU2(it)&&need>=num(it.f2)/2,f=big?num(it.f2):1,sp=S.sup[it.id],p=sp&&M.parties[sp];
    rows.push({it,avg,st,need,left:avg>0?Math.max(0,st)/avg:null,q:Math.max(1,Math.ceil(need/f-1e-9)),f,u:big?it.u2:(it.u||''),c:r2(costOf(it)*f),g:p&&!p.del?sp:''})}
  rows.sort((x,y)=>(x.left??1e9)-(y.left??1e9)||String(x.it.n).localeCompare(String(y.it.n),'ar'));
  const G={};for(const r of rows)(G[r.g]||(G[r.g]=[])).push(r);
  const val=g=>g.reduce((s,r)=>s+r.q*r.c,0);const keys=Object.keys(G).sort((a,b)=>(a?0:1)-(b?0:1)||val(G[b])-val(G[a]));
  return {rows,span,G,keys,val}}
function repReo(f){const o=reoOpt(f),{span,G,keys,val}=reoRows(o.w,o.c),S0=itemStats();
  const left=r=>r.st<=0?'نفد':r.left<1?'يكفي أقل من يوم':'يكفي '+ndays(Math.floor(r.left));
  return `<p class="mute" style="margin-top:0">الكمية المقترحة = ما يُباع في المدة المختارة + الحد الأدنى − المخزون. مجمّعة حسب آخر مورد اشتريت منه المادة.</p>
  <div class="row" style="margin-bottom:6px;align-items:center"><small class="mute" style="min-width:92px">سرعة البيع في آخر</small><div class="seg">${seg('rpw',REO_W,String(o.w))}</div></div>
  <div class="row" style="margin-bottom:10px;align-items:center"><small class="mute" style="min-width:92px">اطلب ما يكفي</small><div class="seg">${seg('rpc',REO_C,String(o.c))}</div></div>
  ${span<o.w?`<p class="mute">${M.yr&&S0.live>S0.start?'بعد إقفال السنة':'بدأ التسجيل'} منذ ${ndays(span)} فقط، فسرعة البيع محسوبة عليها.</p>`:''}
  ${keys.length?keys.map(k=>{const g=G[k],p=k&&M.parties[k];
    return `<section class="sec"><div class="row sp" style="margin-bottom:6px"><h2>${p?esc(p.n):'بلا مورد سابق'} <small class="mute">(${g.length})</small></h2><button type="button" class="btn pri" data-act="poReo" data-id="${esc(k)}">طلبية بها</button></div>
     <div class="scroll"><table><thead><tr><th>المادة</th><th class="n">المخزون</th><th class="n">المقترح</th></tr></thead><tbody>${g.map(r=>`<tr class="click" data-act="item" data-id="${esc(r.it.id)}"><td>${esc(r.it.n)}<br><small class="${r.st<=0?'neg':r.left!=null&&r.left<7?'owe':'mute'}">${r.avg>0?`يُباع ${fq(Math.round(r.avg*300)/10)} ${esc(r.it.u||'')} في الشهر · ${left(r)}`:`تحت الحد الأدنى (${fq(r.it.min)})`}</small></td><td class="n">${fq(r.st)}</td><td class="n"><b>${fq(r.q)}</b> ${esc(r.u)}</td></tr>`).join('')}</tbody></table></div>
     <p class="mute" style="margin:4px 0 0">الكلفة التقريبية ${fmt(val(g))} ${esc(cur())}</p></section>`}).join(''):'<div class="empty">لا شيء يحتاج الطلب الآن حسب سرعة البيع والحد الأدنى.</div>'}`}
function poReo(k){const o=reoOpt(ui.f.rep||{}),{G}=reoRows(o.w,o.c),g=G[k||'']||[];if(!g.length)return toast('لا مواد لهذا المورد');
  openEd('po',{pid:k||null,lines:g.map(r=>({i:r.it.id,n:r.it.n,u:r.u,...(r.f>1?{f:r.f}:{}),q:r.q,p:r.c,c:r.c}))})}
Object.assign(REQ_ACT,{poReo:a=>poReo(a.dataset.id),reoGo:()=>{(ui.f.rep||(ui.f.rep={p:'month',from:dstr(),to:dstr()})).tab='reo';go('reports')}});
