/* ---------- الأحداث ---------- */
const ACT={...REQ_ACT,
  new:a=>openEd(a.dataset.k,{lv:a.dataset.lv,pid:a.dataset.pid,jid:a.dataset.job}),
  vch:a=>voucher(a.dataset.k,{pid:a.dataset.pid,jid:a.dataset.job,pm:a.dataset.pm,dir:a.dataset.dir,mv:a.dataset.mv}),
  bankSet:()=>bankSet(),
  tx:a=>showTx(a.dataset.id),
  job:a=>{ui.job=a.dataset.id;go('jobs',true)},
  jobBack:()=>{ui.job=null;render()},
  jobNew:a=>editJob(null,{pid:a.dataset.pid},id=>{ui.job=id;go('jobs',true)}),
  jobEdit:a=>editJob(a.dataset.id),
  jobShare:a=>jobShare(a.dataset.id),
  jobClose:async a=>{const j=M.jobs[a.dataset.id];const closing=j.st!=='closed';const rem=jobRem(j.id);
    if(closing&&!(await ask(`إنهاء المشروع «${j.n}»؟${rem>0.009?` يبقى على الورشة ${fmt(rem)}.`:''}`,'إنهاء')))return;
    put('jobs',j.id,{...j,st:closing?'closed':'open',closedAt:closing?dstr():null});toast(closing?'تم إنهاء المشروع':'أُعيد فتح المشروع')},
  item:a=>editItem(a.dataset.id),
  itemNew:()=>editItem(null,{c:ui.f.items&&ui.f.items.cat||''}),
  itemsMenu,starter,importItems,bulkPrice,priceList,
  imore:()=>{ui.f.items.lim+=300;ui.live&&ui.live()},
  icat:a=>{const f=ui.f.items;f.cat=f.cat===a.dataset.v?'':a.dataset.v;f.lim=150;render()},
  party:a=>{ui.party=a.dataset.id;go('people',true)},
  partyNew:a=>editParty(null,{ty:a.dataset.ty||({c:'c',w:'w',s:'s'})[ui.f.people&&ui.f.people.ty]||'c'},id=>{ui.party=id;go('people',true)}),
  partyBack:()=>{ui.party=null;render()},
  partyEdit:a=>editParty(a.dataset.id,{},()=>render()),
  stmtShare:a=>stmtShare(a.dataset.id),
  seg:a=>{const n=a.dataset.n,v=a.dataset.v;if(n==='lv')return setLv(v);
    if(n==='jst')ui.f.jobs.st=v;else if(n==='iflt'){ui.f.items.flt=v;ui.f.items.lim=150}else if(n==='pty')ui.f.people.ty=v;else if(REPSEG[n])ui.f.rep[REPSEG[n]]=v;render()},
  add:a=>addItem(a.dataset.id),
  edcat:a=>{ui.ed.cat=ui.ed.cat===a.dataset.v?'':a.dataset.v;$('#ed-res').innerHTML=resHtml()},
  addSvc:()=>{ui.ed.L.push({i:null,n:'أجور تمديد',u:'',q:1,p:0,c:0,svc:1,man:1});drawLines();const i=ui.ed.L.length-1;const p=$(`input[data-in=p][data-i="${i}"]`);if(p){p.focus();p.select()}},
  scanItems:()=>scanSheet(),
  quickItem:()=>editItem(null,{n:ui.ed&&ui.view==='sell'?ui.ed.q:''},id=>{if(ui.view==='sell'&&ui.ed)addItem(id)}),
  unit:a=>{const i=+a.dataset.i,l=ui.ed.L[i],it=l&&M.items[l.i];if(!hasU2(it))return;const big=(num(l.f)||1)===1;l.f=big?num(it.f2):1;l.u=big?it.u2:(it.u||'');
    l.c=r2(costOf(it)*l.f);l.p=['buy','bret','po'].includes(ui.ed.k)?l.c:big?priceOf2(it,ui.ed.lv):priceOf(it,ui.ed.lv);l.man=0;drawLines()},
  ldel:a=>{ui.ed.L.splice(+a.dataset.i,1);drawLines()},
  qp:a=>{const i=+a.dataset.i,l=ui.ed.L[i];l.q=r3(num(l.q)+1);const e=$(`input[data-in=q][data-i="${i}"]`);if(e)e.value=plain(l.q);updLine(i);updTots()},
  qm:a=>{const i=+a.dataset.i,l=ui.ed.L[i];l.q=Math.max(0,r3(num(l.q)-1));const e=$(`input[data-in=q][data-i="${i}"]`);if(e)e.value=plain(l.q);updLine(i);updTots()},
  pfull:()=>{ui.ed.paid=null;const e=$('#ed-paid');if(e)e.value='';updTots()},
  pnone:()=>{ui.ed.paid=0;const e=$('#ed-paid');if(e)e.value='0';updTots()},
  edParty:()=>{const K=KINDS[ui.ed.k];pickParty(K.pt,id=>{const ed=ui.ed;if(!ed)return;ed.pid=id;
    if(id&&['sale','quote','sret'].includes(ed.k)){const p=M.parties[id];const lv=p.lv||(p.ty==='w'?'j':ed.lv);if(lv!==ed.lv)return setLv(lv)}render()},{none:K.pt==='s'?'بدون مورد':'زبون نقدي (بدون اسم)'})},
  edJob:()=>pickJob(id=>{const ed=ui.ed;if(!ed||!id)return;ed.jid=id;ed.pid=M.jobs[id].pid;if(ed.k==='wret'&&!ed.id)fillWret(ed);render()}),
  retFrom:()=>{const m=modal('اختر الفاتورة',`<input id="rf-q" placeholder="رقم الفاتورة أو اسم الزبون" autocomplete="off"><div class="list" id="rf-l" style="margin-top:10px"></div>`);
    const draw=()=>{const q=norm($('#rf-q',m).value),qn=num(q);const a=M.list.filter(t=>t.k==='sale'&&(!q||(qn&&t.no===qn)||norm(pname(t.pid)).includes(q))).slice(0,60);
      $('#rf-l',m).innerHTML=a.length?a.map(t=>txRow(t)).join('').replace(/data-act="tx"/g,'data-pick'):'<div class="empty">لا فواتير</div>'};
    draw();$('#rf-q',m).oninput=draw;$('#rf-l',m).onclick=e=>{const b=e.target.closest('[data-id]');if(b){done(m);ui.ed=retEd(b.dataset.id);saveDraft();render()}}},
  edSave:()=>edSave(),
  edClose:async()=>{if(ui.ed&&ui.ed.L.length&&!(await ask('إغلاق دون حفظ؟ ستُحذف المواد المضافة.','إغلاق دون حفظ',true)))return;ui.ed=null;clearDraft();goBack()},
  copyText:()=>ui.share&&copy(ui.share.text),
  printIt:()=>ui.share&&printDoc(ui.share.name,ui.share.title,ui.share.inner),
  editTx:a=>{const t=M.tx[a.dataset.id];if(t)openEd(t.k,{ed:edFromTx(t)})},
  editV:a=>{const t=M.tx[a.dataset.id];if(t)voucher(t.k,{},t.id)},
  retTx:a=>openEd('sret',{ed:retEd(a.dataset.id)}),
  convQ:a=>{const t=M.tx[a.dataset.id],k=a.dataset.k;const lines=(t.L||[]).map(l=>({i:l.i,n:l.n,u:l.u||'',f:num(l.f)||1,q:num(l.q),p:num(l.p),c:l.i&&M.items[l.i]?r2(costOf(M.items[l.i])*(num(l.f)||1)):num(l.c),man:1,svc:l.i?0:1}));
    const j=k==='issue'&&t.jid&&M.jobs[t.jid];openEd(k,{lv:t.lv||'r',pid:k==='issue'?null:t.pid,jid:j&&!j.del&&j.st!=='closed'?j.id:null,lines,note:t.note})},
  voidTx:async a=>{const t=M.tx[a.dataset.id];const rl=M.all.filter(r=>!r.void&&r.ref===t.id&&['sret','bret'].includes(r.k));
    const over=t.k==='issue'&&t.jid?jobOver(t.jid,t.L,-1):[];
    if(!(await ask(`إلغاء ${KINDS[t.k].t} #${t.no}؟ يُلغى أثرها على المخزون والحساب والصندوق، وتبقى ظاهرة في السجل.${rl.length?` ويُلغى معها ${rl.length===1?'المرتجع المرتبط بها':rl.length+' مرتجعات مرتبطة بها'} (${rl.map(r=>'#'+r.no).join('، ')}).`:''}${over.length?` تنبيه: بعد إلغائها تصبح الزوائد التي أعادتها الورشة أكثر من المصروف لهذا المشروع (${over.join('، ')})؛ ألغِ سند إرجاع الزوائد أيضاً أو عدّله.`:''}`,'إلغاء',true)))return;
    const now=Date.now();putMany([t,...rl].map(x=>['days',x.id,{...x,void:true,vby:x===t?null:t.id,ed:now},x.doc]));toast(rl.length?`أُلغيت مع ${rl.length} مرتجع`:'أُلغيت')},
  unvoid:a=>{const t=M.tx[a.dataset.id],o=t.ref&&M.tx[t.ref];if(o&&o.void)return toast(`استعد ${KINDS[o.k].t} #${o.no} أولاً`,'bad');
    const rl=M.all.filter(r=>r.void&&r.vby===t.id),now=Date.now();putMany([t,...rl].map(x=>['days',x.id,{...x,void:false,vby:null,ed:now},x.doc]));toast(rl.length?`تمت الاستعادة مع ${rl.length} مرتجع`:'تمت الاستعادة')},
  poLow:()=>openEd('po',{lines:lowItems().map(it=>({i:it.id,n:it.n,u:it.u||'',q:sugg(it),p:costOf(it),c:costOf(it)}))}),
  dayShare:a=>dayShare(a.dataset.d),
  repShare:()=>repShare(),
  backup:async()=>{if(await saveFile(`نسخة-احتياطية-${dstr()}.json`,backupData()))put('meta','lastBk',dstr())},
  backupCopy:async()=>{await copy(backupData());put('meta','lastBk',dstr())},
  backupShare:async()=>{const data=backupData(),name=`نسخة-احتياطية-الياسين-${dstr()}.txt`;let f=null;try{f=new File([data],name,{type:'text/plain'})}catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});put('meta','lastBk',dstr());toast('أُرسلت النسخة الاحتياطية');return}catch(e){if(e&&e.name==='AbortError')return}}
    if(await saveFile(name.replace(/\.txt$/,'.json'),data))put('meta','lastBk',dstr())},
  lateList:()=>{ui.f.people={ty:'late',q:''};ui.party=null;go('people')},
  useLast:a=>{const i=+a.dataset.i,l=ui.ed&&ui.ed.L[i],x=l&&lastPx(ui.ed.pid,l.i);if(!x)return;l.p=x.p;l.man=1;drawLines()},
  exportItems:()=>saveFile(`المواد-${dstr()}.csv`,itemsCsv()),
  retryDead:()=>{if(S.mode==='local'){if(SY.on){const t=Date.now();SY.out.push(...S.dead.map(o=>[o.path,o.f,o.k,o.v,t]));saveLocal();sySync()}}else{S.out.push(...S.dead);LS.set(OUTK,S.out);flush()}S.dead=[];LS.set(DEADK,[]);render()},
  syStart:()=>syStart(),syLink:()=>syLinkModal(false),syNow:()=>{sySync();toast('جارٍ المزامنة…')},
  syStop:async()=>{if(await ask(`إيقاف المزامنة على هذا الجوال؟ تبقى البيانات عليه، ولا تصله تعديلات الأجهزة الأخرى.${SY.out.length?` لم يُرسل ${SY.out.length} تعديل بعد وسيبقى هنا فقط.`:''}`,'إيقاف'))syOff()},
  syDrop:async()=>{if(!(await ask('حذف بيانات المحل من السيرفر وإيقاف المزامنة على كل الأجهزة؟ تبقى البيانات على كل جوال كما هي، ولا يمكن التراجع.','حذف من السيرفر',true)))return;
    try{await syCall('kh_drop',{p_key:SY.auth})}catch(e){return toast(syErrTxt(e&&e.code),'bad')}syOff();toast('حُذفت بيانات المحل من السيرفر')},
  copyDead:()=>copy(JSON.stringify(S.dead)),
  deskInstall:async()=>{const d=await CAP.desk;try{await d.install.request()}catch(e){toast('تعذّر التثبيت','bad')}}
};
const KEEP=new Set(['rqAdd','copyText','printIt','shareImg','btPrint','qp','qm','ldel','unit','add','edcat','pfull','pnone']);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const f=ACT[a.dataset.act];if(!f)return;e.preventDefault();if(!staffGuard(a))return;
  const mb=a.closest('.mback');if(mb&&!KEEP.has(a.dataset.act))mb.close();f(a,e)});
const IN={...REQ_IN,
  edq:el=>{ui.ed.q=el.value;ui.ed.sel=0;$('#ed-res').innerHTML=resHtml()},
  q:el=>{const i=+el.dataset.i;ui.ed.L[i].q=num(el.value);updLine(i);updTots()},
  p:el=>{const i=+el.dataset.i,l=ui.ed.L[i];l.p=num(el.value);l.man=1;updLine(i);updTots()},
  ln:el=>{ui.ed.L[+el.dataset.i].n=el.value;saveDraft()},
  act:el=>{const i=+el.dataset.i,l=ui.ed.L[i];l.act=num(el.value);l.q=r3(l.act-l.sys);updLine(i);updTots()},
  disc:el=>{ui.ed.disc=num(el.value);updTots()},
  paid:el=>{ui.ed.paid=el.value.trim()===''?null:num(el.value);updTots()},
  pm:el=>{ui.ed.pm=el.value;saveDraft()},
  note:el=>{ui.ed.note=el.value;saveDraft()},
  edd:el=>{if(el.value)ui.ed.d=el.value.replace('T',' ').slice(0,16);saveDraft()},
  jq:el=>{ui.f.jobs.q=el.value;ui.live&&ui.live()},
  iq:el=>{ui.f.items.q=el.value;ui.f.items.lim=150;ui.live&&ui.live()},
  pq:el=>{ui.f.people.q=el.value;ui.live&&ui.live()},
  dk:el=>{ui.f.docs.k=el.value;ui.live&&ui.live()},
  dq:el=>{ui.f.docs.q=el.value;ui.live&&ui.live()},
  dfrom:el=>{ui.f.docs.from=el.value;ui.live&&ui.live()},
  dto:el=>{ui.f.docs.to=el.value;ui.live&&ui.live()},
  cd:el=>{if(el.value){ui.f.cash.d=el.value;render()}},
  rfrom:el=>{if(el.value){ui.f.rep.from=el.value;render()}},
  rto:el=>{if(el.value){ui.f.rep.to=el.value;render()}}
};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.in;if(k&&IN[k]&&(ui.ed||!/^(edq|q|p|ln|act|disc|paid|pm|note|edd)$/.test(k)))IN[k](e.target)});
document.addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(e.target.id==='restore'){restore(f);e.target.value=''}else if(e.target.id==='archfile'){archFromFile(f);e.target.value=''}});
document.addEventListener('submit',e=>{if(e.target.id==='sf'){e.preventDefault();saveSettings(e.target)}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){const ms=$$('#modals .mback');if(ms.length){ms[ms.length-1].close();e.preventDefault()}return}
  if(e.target.id==='ed-q'&&ui.ed){const a=edResults();
    if(e.key==='Enter'){e.preventDefault();if(ui.ed.q&&a[ui.ed.sel])addItem(a[ui.ed.sel].id)}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ui.ed.sel=Math.max(0,Math.min(a.length-1,ui.ed.sel+(e.key==='ArrowDown'?1:-1)));$('#ed-res').innerHTML=resHtml();const s=$('#ed-res .sel');s&&s.scrollIntoView({block:'nearest'})}}
  else if(e.key==='Enter'&&e.target.matches&&e.target.matches('.ln input')){e.preventDefault();const q=$('#ed-q');q&&q.focus()}});

/* ---------- التنقل والعرض ---------- */
const VIEWS=['order','reply','acct','home','sell','jobs','items','people','buy','docs','cash','orders','reports','settings','more'];
const NARROW=['home','sell','jobs','items'];
function go(v,keep){ui.keep=!!keep;if(location.hash.slice(1)===v)route();else location.hash=v}
function route(){let h=location.hash.slice(1)||'home';if(h.startsWith('in=')){openIncoming(h.slice(3));return}if(h.startsWith('order=')){openShopLink(h.slice(6));return}
  if(h.startsWith('sync=')){SY.join=h.slice(5);history.replaceState(null,'',location.pathname+location.search+'#home');h='home';if(S.mode!=='loading')syJoin()}if(h.startsWith('ai=')){if(LS.get(ROLEK,null)!=='shop')setRole('shop');try{ui.aiIn=decodeURIComponent(h.slice(3)).trim()}catch(e){ui.aiIn=''}history.replaceState(null,'',location.pathname+location.search+'#ai');h='ai'}ui.goAi=h==='ai';if(ui.goAi)h='settings';if(!VIEWS.includes(h))h='home';
  if(!ui.keep&&h!==ui.view){ui.job=null;ui.party=null}ui.keep=false;
  if(h==='sell'&&S.vk)h='docs';
  if(isEmp()&&!STAFF_VIEWS.includes(h))h='home';
  if(h==='sell'&&!ui.ed){ui.back={view:ui.view==='sell'?'home':ui.view};ui.ed=newEd('sale')}
  ui.view=h;render();window.scrollTo(0,0)}
function render(){ui.live=null;ui.after=null;const m=$('#main');
  $('#shop').textContent=M.set.name||DEF.name;document.title=M.set.name||DEF.name;const lh=$('#lock h1');if(lh)lh.textContent=M.set.name||DEF.name;
  for(const a of $$('#nav a'))a.classList.toggle('on',a.dataset.v===ui.view||(a.dataset.v==='more'&&!NARROW.includes(ui.view)));
  if(S.mode==='loading'||(S.mode==='cloud'&&S.loaded.size<COLS.length&&!S.slow)){m.innerHTML='<p class="mute" style="padding:40px 0;text-align:center">جارٍ تحميل بيانات المحل…</p>';return}
  let role=curRole();
  if(!role&&BUYV.includes(ui.view)){role='buyer';setRole(role)}
  if(role==='buyer'&&!BUYV.includes(ui.view)){ui.view='order';history.replaceState(null,'','#order')}
  document.body.classList.toggle('solo',role!=='shop');document.body.classList.toggle('buyer',role==='buyer');
  if(!role){m.innerHTML=V.role();return}
  if(ui.view==='sell'&&!ui.ed)ui.ed=newEd('sale');
  m.innerHTML=ui.view==='sell'?edView():(V[ui.view]||V.home)();
  if(ui.view==='sell'&&matchMedia('(min-width:900px)').matches&&!$$('#modals .mback').length){const q=$('#ed-q');q&&q.focus()}
  if(ui.after){const f=ui.after;ui.after=null;f()}}
function afterData(){syncBadge();
  if(S.mode==='loading'||(S.mode==='cloud'&&S.loaded.size<COLS.length&&!S.slow))return;
  if(ui.view==='sell'){if(ui.ed&&$('#ed-res'))$('#ed-res').innerHTML=resHtml();else render();return}
  const ae=document.activeElement;
  if(ui.live&&ae&&ae.matches&&ae.matches('#main input,#main select,#main textarea'))ui.live();else render()}

/* ما ينتظر الإرسال والمسودة: لا يُقرأ في الأرشيف المفتوح (لا يُكتب فيه شيء) */
const loadPend=()=>{S.out=LS.get(OUTK,[]);S.dead=LS.get(DEADK,[]);const d=LS.get(DRAFTK,null);if(d&&KINDS[d.k]&&Array.isArray(d.L)&&d.L.length)ui.ed=d};
async function init(){{const w=LS.get(WHOK,''),e=stfAll()[w];S.who=w&&e&&!e.off?w:'';document.body.classList.toggle('staff',isEmp())}lockNow();S.vk=SS.get(VIEWK)||'';
  if(!S.vk)loadPend();
  calc();addEventListener('hashchange',route);route();
  const has=!!(window.claude&&typeof window.claude.use==='function');
  if(has){CAP.dl=window.claude.use('downloads').catch(()=>null);CAP.desk=window.claude.use('desktop').catch(()=>null)}
  if(S.vk){if(await viewInit(S.vk)){syncBadge();return}loadPend()}   // أرشيف مفتوح للقراءة فقط: لا سحابة ولا مزامنة (وإن تعذّر فتحه يكمل البرنامج عادياً)
  let db=null;if(has){try{db=await window.claude.use('db')}catch(e){db=null}}
  if(db){S.db=db;S.mode='cloud';syncBadge();for(const c of COLS)sub(c);
    setTimeout(()=>{S.slow=true;syncBadge();if(S.loaded.size<COLS.length){rebuild(true)}},10000);
    flush();addEventListener('online',flush);document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
    addEventListener('beforeunload',e=>{if(S.out.length){e.preventDefault();e.returnValue=''}})}
  else{S.mode='local';let r=null,st;try{r=await IDB.get('remote');st=await IDB.get(SYK)}catch(e){}if(!r)r=LS.get(LOCALK,{});if(st===undefined)st=LS.get('kh:sync',null);S.remote=r||{};COLS.forEach(c=>S.loaded.add(c));rebuild(true);
    await syLoad(st);if(yrCompact())saveLocal();   // بعد syLoad: saveLocal يحفظ حالة المزامنة معها
    aiMigrate();if(SY.join)syJoin();else if(!SY.on)syProbe().then(ok=>{if(ok&&ui.view==='home')render()});
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    if(!has&&(location.protocol==='https:'||location.hostname==='localhost')&&'serviceWorker' in navigator&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{})}
  syncBadge()}
init();
