/* ---------- إقفال السنة والأرشيف ----------
   الإقفال يحفظ أثر حركات السنة على كل رصيد في خانة yr/a أو yr/b بالتناوب (سجلاً لكل مادة وحساب ومشروع، انظر yrFrom)، ثم يحذف حركاتها من الدفتر
   (قيمة null تصل الأجهزة الأخرى بالمزامنة). الرأس meta/yr يشير إلى الخانة، ويُكتب بعدها وتُرسله المزامنة في دفعة مستقلة (sySync)،
   فلا يأخذ جوال آخر أرصدة إقفال ناقصة؛ والخانة الأخرى تبقى بالإقفال السابق فيمكن التراجع عن آخر إقفال.
   x: معرّفات حركات آخر إقفال: ما يعود منها من جوال لم يتزامن يُتجاهل، والحركة المتأخرة من جوال آخر بتاريخ السنة المقفلة تُحسب.
   الأرشيف = نسخة كاملة قبل الإقفال، على هذا الجوال (IDB arch:<to>) وملفاً يُرسل، ويُفتح للقراءة فقط (S.mode='view'). */
const YRP='meta/yr',ARCHK='kh:arch',VIEWK='kh:view',YR_CH=1500;
const yrMsg=()=>`هذا التاريخ ضمن سنة مُقفلة (حتى ${fdate(M.yr.to)}): اختر تاريخاً بعده`;
const yrName=to=>String(to).slice(5)==='12-31'?'سنة '+String(to).slice(0,4):'الحسابات حتى '+fdate(to);
const yrHead=()=>{const d=M.yr&&S.merged[YRP];return d&&d.h&&d.h.v||null};
const SS={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
/* آخر يوم يمكن إقفاله: نهاية السنة الماضية، إن كانت فيها حركات لم تُقفل */
const yrTarget=()=>`${new Date().getFullYear()-1}-12-31`;
const yrArc=to=>M.all.filter(t=>t.d.slice(0,10)<=to);

/* أثر الحركات حتى to على كل رصيد، فوق أثر الإقفال السابق: مثل calc وlateDebts وpayDays وjobMat وitemStats تماماً */
function yrCalc(to){const Y=M.yr,cp=x=>{const o={};if(x&&typeof x==='object')for(const k in x)if(x[k]!=null)o[k]=x[k];return o};
  const dq=cp(Y&&Y.dq),db=cp(Y&&Y.db),no=cp(Y&&Y.no),ls=cp(Y&&Y.ls),sp=cp(Y&&Y.sup),pa={},j={},bqo={},Q={},CR={},mats={};
  if(Y){for(const id in Y.pa){const y=Y.pa[id];if(Array.isArray(y))pa[id]=[num(y[0]),num(y[1])]}
    for(const id in Y.j){const y=Y.j[id];if(y&&typeof y==='object')j[id]={iss:num(y.iss),ret:num(y.ret),paid:num(y.paid),disc:num(y.disc),n:num(y.n),last:String(y.last||''),
      mat:(Array.isArray(y.mat)?y.mat:[]).filter(r=>r&&r.k).map(r=>({k:String(r.k),i:r.i||null,n:r.n,u:r.u,iq:num(r.iq),iv:num(r.iv),rq:num(r.rq),rv:num(r.rv),cq:num(r.cq)}))}}}
  for(const id in M.parties){const p=M.parties[id];if(!p||p.ty==='s')continue;const o=openQ(id);Q[id]=o.q.map(x=>({...x}));CR[id]=o.cr}
  let dc=num(Y&&Y.dc),dbk=num(Y&&Y.dbk),bu=!!(Y&&Y.bu),start=(Y&&Y.start)||'';
  const arc=yrArc(to).sort(byDate);
  for(const t of arc){const d=t.d.slice(0,10);if(!start||d<start)start=d;if((t.no||0)>num(no[t.k]))no[t.k]=t.no;if(t.void)continue;
    const K=KINDS[t.k];if(K.s&&t.L)for(const l of t.L)if(l.i)dq[l.i]=num(dq[l.i])+K.s*bq(l);
    if(t.pid){const e=eff(t);db[t.pid]=num(db[t.pid])+e.dr-e.cr;const q=Q[t.pid];
      if(q){if(e.dr>0)q.push({d,v:e.dr});let c=CR[t.pid]+e.cr;
        while(c>0.009&&q.length){const x=q[0],u=Math.min(x.v,c);if(x.d&&d>x.d){const n=Math.round((pdate(d)-pdate(x.d))/864e5),s=pa[t.pid]||(pa[t.pid]=[0,0]);s[0]+=u*n;s[1]+=u}
          x.v-=u;c-=u;if(x.v<=0.009)q.shift()}CR[t.pid]=c}}
    dc+=cashOf(t);const bk=bankOf(t);if(bk){dbk+=bk;bu=true}
    if(t.jid&&M.jobs[t.jid]){const a=j[t.jid]||(j[t.jid]={iss:0,ret:0,paid:0,disc:0,n:0,last:'',mat:[]});a.n++;if(t.d>a.last)a.last=t.d;
      if(t.k==='issue'){a.iss+=num(t.tot);a.paid+=num(t.paid)}else if(t.k==='wret'){a.ret+=num(t.tot);a.paid-=num(t.paid)}
      else if(t.k==='rcpt'){if(t.pm==='disc')a.disc+=num(t.amt);else a.paid+=num(t.amt)}else if(t.k==='pay')a.paid-=num(t.amt);
      if(t.k==='issue'||t.k==='wret'){const out=t.k==='issue',mm=mats[t.jid]||(mats[t.jid]=new Map(a.mat.map(r=>[r.k,r])));
        for(const l of t.L||[]){const k=l.i||('~'+l.n),it=l.i&&M.items[l.i];let r=mm.get(k);
          if(!r){r={k,i:l.i||null,n:it?it.n:l.n,u:it?it.u:l.u,iq:0,iv:0,rq:0,rv:0,cq:0};mm.set(k,r);a.mat.push(r)}
          if(out){r.iq+=bq(l);r.iv+=num(l.q)*num(l.p);r.cq+=num(l.q)*num(l.c)}else{r.rq+=bq(l);r.rv+=num(l.q)*num(l.p)}}}}
    if(t.L&&(t.k==='sale'||t.k==='issue'))for(const l of t.L)if(l.i&&!(ls[l.i]>=d))ls[l.i]=d;
    if(t.k==='buy'&&t.pid&&t.L)for(const l of t.L)if(l.i)sp[l.i]=t.pid}
  const R=x=>Math.round(x*1e6)/1e6;
  for(const o of [dq,db])for(const id in o)o[id]=R(o[id]);
  for(const id in pa)pa[id]=[R(pa[id][0]),R(pa[id][1])];
  for(const id in j){const a=j[id];for(const k of ['iss','ret','paid','disc'])a[k]=R(a[k]);for(const r of a.mat)for(const k of ['iq','iv','rq','rv','cq'])r[k]=R(r[k])}
  for(const id in Q){const q=Q[id].filter(x=>x.v>0.009);if(q.length)bqo[id]=q.map(x=>[x.d,R(x.v)])}
  return {arc,dq,db,no,ls,sp,pa,j,bq:bqo,dc:R(dc),dbk:R(dbk),bu,start}}

/* العمليات بالترتيب: الخانة كاملة (وnull لما لم يعد فيها)، ثم الرأس، ثم حذف الحركات المؤرشفة من الدفتر */
function yrOps(to){const c=yrCalc(to),old=yrHead(),slot=old&&old.p==='yr/a'?'yr/b':'yr/a',cur=S.merged[slot]||{},ops=[];
  const A=new Set(c.arc),keys=new Set(),days=Object.keys(S.merged).filter(p=>p.startsWith('days/')&&S.merged[p]&&S.merged[p].t);
  for(const p of days){const t=S.merged[p].t;for(const k in t)if(t[k]&&A.has(t[k]))keys.add(k)}
  const ids=[...keys],x={};for(let i=0;i*YR_CH<ids.length;i++)x[i]=ids.slice(i*YR_CH,(i+1)*YR_CH).join(',');
  for(const [f,o] of [['q',c.dq],['b',c.db],['bq',c.bq],['pa',c.pa],['j',c.j],['no',c.no],['ls',c.ls],['sp',c.sp],['x',x]]){
    for(const k in o)ops.push({path:slot,f,k:String(k),v:o[k]});
    for(const k in cur[f]||{})if(!(k in o)&&cur[f][k]!=null)ops.push({path:slot,f,k,v:null})}
  const at=tstr(),n=c.arc.length,prev=old?{...old}:null;if(prev)delete prev.prev;
  const hist=[...(old&&Array.isArray(old.hist)?old.hist:[]),{to,at,n}].slice(-30);
  ops.push({path:YRP,f:'h',k:'v',v:{to,pto:old?String(old.to):'',p:slot,at,start:c.start,n:num(old&&old.n)+n,dc:c.dc,dbk:c.dbk,bu:c.bu,hist,prev}});
  for(const p of days){const t=S.merged[p].t;for(const k in t)if(t[k]!=null&&keys.has(k))ops.push({path:p,f:'t',k,v:null})}
  return {ops,n}}

/* حذف الحركات المحذوفة (null) من نسخة هذا الجوال: لا حاجة لها بعد وصولها، والمزامنة ترسل ما في SY.out */
function yrCompact(){if(S.mode!=='local')return 0;let n=0;
  for(const p in S.remote){if(!p.startsWith('days/'))continue;const d=S.remote[p],t=d&&d.t;if(!t)continue;let hit=false;for(const k in t)if(t[k]==null){hit=true;break}if(!hit)continue;
    const nt={};let left=0;for(const k in t)if(t[k]!=null){nt[k]=t[k];left++}else n++;if(left)S.remote[p]={...d,t:nt};else delete S.remote[p]}
  return n}

/* ---------- الأرشيف: نسخة كاملة على هذا الجوال، ملف يُرسل، ويُفتح للقراءة فقط ---------- */
const archList=()=>LS.get(ARCHK,[]).filter(a=>a&&typeof a.k==='string'&&a.to).sort((a,b)=>a.to<b.to?1:-1);
const archFile=to=>`أرشيف-${fileSafe(M.set.name||DEF.name).slice(0,40)}-${String(to).slice(0,4)}.txt`;
async function archSave(data,meta){const k='arch:'+meta.to;await IDB.set(k,data);LS.set(ARCHK,[...archList().filter(a=>a.k!==k),{k,...meta}]);return k}
async function archGet(k){try{const s=await IDB.get(k);return typeof s==='string'?s:null}catch(e){return null}}
async function archShare(k){const data=await archGet(k),a=archList().find(x=>x.k===k);if(!data)return toast('هذا الأرشيف لم يعد على هذا الجوال','bad');
  const name=archFile(a?a.to:k.slice(5));let f=null;try{f=new File([data],name,{type:'text/plain'})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});toast('أُرسل الأرشيف');return}catch(e){if(e&&e.name==='AbortError')return}}
  await saveFile(name.replace(/\.txt$/,'.json'),data)}
/* الفتح يعيد تحميل البرنامج على الأرشيف وحده؛ «خروج» يعيده إلى بيانات المحل */
function archOpen(k){if(!SS.set(VIEWK,k))return toast('تعذّر فتح الأرشيف على هذا الجهاز','bad');location.hash='home';location.reload()}
async function archOpenData(d,text){const to=d.arch&&/^\d{4}-\d\d-\d\d$/.test(d.arch.to)?d.arch.to:'';if(!to)return toast('ملف الأرشيف غير مكتمل','bad');
  const k='arch:'+to;try{if(!(await archGet(k)))await archSave(text,{to,at:String(d.arch.at||''),n:num(d.arch.n),size:text.length,file:1})}catch(e){return toast('تعذّر فتح الأرشيف على هذا الجهاز','bad')}
  archOpen(k)}
function viewExit(){SS.del(VIEWK);location.hash='settings';location.reload()}
/* مستندات الدفتر من ملف نسخة (للأرشيف المفتوح) */
function docsFrom(d){const docs={},ops=[],A=x=>Array.isArray(x)?x.filter(o=>o&&o.id):[];
  for(const x of A(d.items))ops.push(opOf('cat',x.id,x));for(const x of A(d.parties))ops.push(opOf('ppl',x.id,x));for(const x of A(d.jobs))ops.push(opOf('jobs',x.id,x));
  for(const t of A(d.tx))if(t.k&&typeof t.d==='string'&&t.d)ops.push(opOf('days',t.id,t,t.doc||t.d.slice(0,10)));
  if(d.set&&typeof d.set==='object')for(const k in d.set)ops.push(opOf('meta',k,d.set[k]));
  applyOps(docs,ops);const y=yrBkValid(d.yr);if(y){docs[y.h.p]=y.d;docs[YRP]={h:{v:y.h}}}return docs}
/* الإقفال داخل ملف النسخة: الرأس ومحتوى خانته */
function yrBk(){const h=yrHead();if(!h)return null;const s=S.merged[h.p]||{},d={};for(const f in s){const o={};for(const k in s[f]||{})if(s[f][k]!=null)o[k]=s[f][k];d[f]=o}return {h,d}}
const yrBkValid=y=>y&&y.h&&typeof y.h==='object'&&/^\d{4}-\d\d-\d\d$/.test(String(y.h.to))&&/^yr\/[ab]$/.test(String(y.h.p))&&y.d&&typeof y.d==='object'?y:null;
/* إقفال من ملف نسخة أحدث من إقفال هذا الجوال: يُكتب في الخانة الأخرى ثم الرأس */
function yrImportOps(y){const old=yrHead(),slot=old&&old.p==='yr/a'?'yr/b':'yr/a',cur=S.merged[slot]||{},ops=[],F=['q','b','bq','pa','j','no','ls','sp','x'];
  for(const f of F){const o=y.d[f]&&typeof y.d[f]==='object'?y.d[f]:{};for(const k in o)if(o[k]!=null)ops.push({path:slot,f,k,v:o[k]});
    for(const k in cur[f]||{})if(cur[f][k]!=null&&o[k]==null)ops.push({path:slot,f,k,v:null})}
  const h={...y.h,p:slot};delete h.prev;ops.push({path:YRP,f:'h',k:'v',v:h});return ops}

/* بدء البرنامج على أرشيف (من init): لا مزامنة ولا كتابة */
async function viewInit(k){S.vk=k;const s=await archGet(k);let d=null;try{d=s&&JSON.parse(s)}catch(e){}
  if(!d||d.app!=='daftar-kahraba'){SS.del(VIEWK);S.vk='';toast('تعذّر فتح الأرشيف','bad');return false}
  S.mode='view';S.arch=d.arch||{};S.remote=docsFrom(d);COLS.forEach(c=>S.loaded.add(c));
  const bar=document.createElement('div');bar.className='viewbar';
  bar.innerHTML=`<span>📦 أرشيف ${esc(S.arch.to?yrName(S.arch.to):'')} · للقراءة فقط</span><button type="button" class="btn" data-act="viewExit">خروج من الأرشيف</button>`;
  document.body.insertBefore(bar,document.body.firstChild);document.body.classList.add('viewing');rebuild(true);return true}

/* ---------- الإقفال ---------- */
async function syIdle(ms=90000){const t0=Date.now();while(SY.busy&&Date.now()-t0<ms)await new Promise(r=>setTimeout(r,150))}
async function yrClose(){if(S.mode!=='local')return toast(S.mode==='view'?'هذا أرشيف للقراءة فقط':'إقفال السنة من برنامج الجوال','bad');
  const to=yrTarget();if(M.yr&&M.yr.to>=to)return toast('هذه السنة مُقفلة','bad');let n=yrArc(to).length;if(!n)return toast('لا حركات لإقفالها','bad');
  if(!(await ask(`إقفال ${yrName(to)}: تنتقل ${fmt(n)} حركة إلى أرشيف يُفتح للقراءة متى شئت، وتبقى الأرصدة كما هي: المخزون والحسابات والصندوق والمشاريع. بعد الإقفال لا تُسجَّل حركة بتاريخ ${fdate(to)} أو قبله.${SY.on?' تُزامن الجوالات أولاً.':''}`,'إقفال')))return;
  if(SY.on){toast('جارٍ المزامنة قبل الإقفال…');await syIdle();await sySync();await syIdle();
    if(SY.err)return toast('تعذّرت المزامنة: اتصل بالإنترنت ثم أعد المحاولة، كي تصل حركات الجوالات الأخرى قبل الإقفال','bad')}
  rebuild(true);const r=yrOps(to);n=r.n;if(!n)return toast('لا حركات لإقفالها','bad');   // الأرشيف والإقفال من الحالة نفسها (المزامنة قد تضيف أثناء الحفظ)
  const at=tstr(),data=backupData({arch:{to,at,n}});let k=null;
  try{k=await archSave(data,{to,at,n,size:data.length})}catch(e){}
  if(!k&&!(await saveFile(archFile(to).replace(/\.txt$/,'.json'),data)))return toast('لم يُحفظ الأرشيف؛ لم يُقفل شيء','bad');
  if(!putOps(r.ops))return;if(yrCompact())saveLocal();
  const m=modal('أُقفلت السنة',`<p style="margin-top:0">✅ أُقفلت ${esc(yrName(to))}: نُقلت ${fmt(r.n)} حركة إلى الأرشيف، والأرصدة كما هي.</p>
    ${k?`<p>الأرشيف محفوظ على هذا الجوال. أرسله إلى واتساب أو Drive ليبقى لو ضاع الجوال.</p><div class="row"><button type="button" class="btn pri" data-act="archShare" data-k="${esc(k)}">إرسال الأرشيف</button><button type="button" class="btn" data-act="archOpen" data-k="${esc(k)}">فتح الأرشيف</button></div>`
      :'<p>حُفظ الأرشيف ملفاً في التنزيلات؛ أرسله إلى واتساب أو Drive ليبقى.</p>'}`);
}
/* التراجع عن آخر إقفال: تعود حركاته من أرشيفه (معرّفاتها في x، ومنها المتأخرة بتاريخ أقدم)، ثم الرأس السابق (خانته لم تُمسّ) */
async function yrUndo(k){const h=yrHead();if(S.mode!=='local'||!h)return;if(h.pto&&!h.prev)return toast('لا يمكن التراجع عن هذا الإقفال','bad');const s=await archGet(k);let d=null;try{d=s&&JSON.parse(s)}catch(e){}
  if(!d||!d.arch||d.arch.to!==h.to)return toast('أرشيف هذا الإقفال ليس على هذا الجوال','bad');
  const xs=M.yr.xs,back=(Array.isArray(d.tx)?d.tx:[]).filter(t=>t&&t.id&&t.k&&typeof t.d==='string'&&t.d&&xs.has(String(t.id)));
  if(!(await ask(`التراجع عن إقفال ${yrName(h.to)}؟ تعود ${fmt(back.length)} حركة إلى الدفتر وتبقى الأرصدة كما هي.`,'تراجع',true)))return;
  const ops=back.map(t=>opOf('days',t.id,t,t.doc||t.d.slice(0,10)));ops.push({path:YRP,f:'h',k:'v',v:h.prev||null});
  if(putOps(ops)){toast('أُلغي الإقفال وعادت حركاته');render()}}

function yrPanelHtml(){if(curRole()!=='shop'||S.mode==='view')return '';const to=yrTarget(),Y=M.yr,n=Y&&Y.to>=to?0:yrArc(to).length,L=archList();
  const done=Y?`<p>آخر إقفال: <b>${esc(yrName(Y.to))}</b>${Y.at?` <small class="mute">(${esc(fdate(Y.at))})</small>`:''}. لا تُسجَّل حركة بتاريخ ${esc(fdate(Y.to))} أو قبله.</p>`:'';
  const btn=S.mode!=='local'?'<p class="mute">إقفال السنة من برنامج الجوال.</p>':n?`<div class="row"><button type="button" class="btn pri" data-act="yrClose">إقفال ${esc(yrName(to))} (${fmt(n)} حركة)</button></div>`
    :`<p class="mute" style="margin-bottom:0">${Y&&Y.to>=to?'لا سنة أخرى لإقفالها الآن.':'لا حركات قبل '+esc(fdate(addDays(to,1)))+' لإقفالها.'}</p>`;
  const rows=L.map(a=>`<div style="border-top:1px solid var(--line);padding-top:10px;margin-top:10px"><b>أرشيف ${esc(yrName(a.to))}</b> <small class="mute">${fmt(num(a.n))} حركة${a.at?' · أُقفلت '+esc(fdate(a.at)):''}</small>
    <div class="row" style="margin-top:6px"><button type="button" class="btn" data-act="archOpen" data-k="${esc(a.k)}">فتح للقراءة</button><button type="button" class="btn" data-act="archShare" data-k="${esc(a.k)}">إرسال</button>
    ${Y&&a.to===Y.to&&!a.file&&S.mode==='local'&&(Y.prev||!Y.pto)?`<button type="button" class="btn" data-act="yrUndo" data-k="${esc(a.k)}">تراجع عن الإقفال</button>`:''}</div></div>`).join('');
  return `<h2>إقفال السنة والأرشيف</h2><p class="mute" style="margin-top:0">يحفظ أرصدة آخر السنة (المخزون والحسابات والصندوق والمشاريع) وينقل حركاتها إلى أرشيف تفتحه للقراءة متى شئت، فيبقى البرنامج سريعاً بعد سنوات من العمل.</p>
    ${done}${btn}${rows}
    <div class="row" style="margin-top:10px"><label class="btn" style="margin:0;color:var(--ink);font-size:16px">فتح أرشيف من ملف<input type="file" id="archfile" accept=".json,.txt,application/json,text/plain" hidden></label></div>`}
function yrPanel(){const el=$('#yr');if(!el)return;const h=yrPanelHtml();el.hidden=!h;el.innerHTML=h}
async function archFromFile(file){let text='',d=null;try{text=await file.text();d=JSON.parse(text)}catch(e){}
  if(!d||d.app!=='daftar-kahraba')return toast('هذا ليس ملف أرشيف من البرنامج','bad');if(!d.arch)return toast('هذه نسخة احتياطية لا أرشيف؛ استوردها من «استيراد نسخة»','bad');
  archOpenData(d,text)}
Object.assign(REQ_ACT,{yrClose:()=>yrClose(),yrUndo:a=>yrUndo(a.dataset.k),archShare:a=>archShare(a.dataset.k),archOpen:a=>archOpen(a.dataset.k),viewExit:()=>viewExit()});
