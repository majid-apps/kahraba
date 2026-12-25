/* ---------- بوابة الورشة: رابط خاص لكل ورشة أو زبون ----------
   غرفة على سيرفر المزامنة برمز عشوائي (M.set.ptk[معرّف الحساب]) يحمله رابط الطلب الخاص بالحساب وحده (حقل pt في رابط #order=).
   المحل يرفع إليها كشف الحساب والمشاريع (pt/v1) والتسعير (pq/<طلب>) مشفّرة وموقّعة بمفتاح قائمة المواد (olk)، فالورشة لا تزوّرها،
   وحالة كل طلب (ps/<طلب>). الورشة ترسل طلبها إليها (po/<طلب>) مشفّراً، فيصل جوالات المحل كلها دون واتساب.
   السيرفر لا يقرأ شيئاً؛ ومن عنده الرمز (الورشة) يقرأ ما في غرفته فقط. */
const PT_REC=['pt/v1','s','v'],PTINK='kh:ptin',PTREVK='kh:ptrev',PTHK='kh:pth',PTACCK='kh:ptacc',PTSENTK='kh:ptsent';
const PTS={busy:0,poll:0,fetching:0,err:'',at:0,mem:null};
const lday=ms=>{const t=new Date(ms);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
const ptAd=s=>TE.encode('pt\n'+s);
const ptTok=pid=>{const o=M.set.ptk;return o&&typeof o==='object'&&typeof o[pid]==='string'?o[pid]:''};
const ptPids=()=>{const o=M.set.ptk;return o&&typeof o==='object'?Object.keys(o).filter(id=>typeof o[id]==='string'&&M.parties[id]&&!M.parties[id].del):[]};
const ptLv=p=>p&&p.ty==='w'?'j':'r';
async function ptEnc(o,key,ad){const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:ptAd(ad)},key,TE.encode(JSON.stringify(o))));
  const a=new Uint8Array(12+ct.length);a.set(iv);a.set(ct,12);return b64u(a)}
async function ptDec(v,key,ad){const a=ub64u(v);return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12),additionalData:ptAd(ad)},key,a.slice(12))))}
/* كل ما في الغرفة (صغيرة: كشف واحد وطلبات الحساب) */
async function ptPull(d,since){let all=[],s=since||0,top=s;
  for(let i=0;i<20;i++){const r=await syCall('kh_pull',{p_key:d.auth,p_since:s});all=all.concat(r.r||[]);top=Math.max(top,num(r.rev));if(!r.more)break;s=r.rev}
  return {r:all,rev:top}}
async function ptPut(d,ops){let t=Date.now(),r;const push=()=>syCall('kh_push',{p_key:d.auth,p_ops:ops.map(o=>[...o,t])});
  try{r=await push()}catch(e){if(!e||e.code!=='none')throw e;await syCall('kh_open',{p_key:d.auth,p_create:true});r=await push()}
  if(r.lost&&r.lost.length){t=Math.max(...r.lost.map(x=>+x[4]||0))+1;r=await push()}   // نسخة بوقت أحدث على السيرفر (ساعة متأخرة أو كتابة من الرابط): تُكتب بعدها
  if(r.bad&&r.bad.length)throw {code:'bad'};return r}

/* ---------- المحل: كشف الحساب في الغرفة ---------- */
function ptData(pid){const p=M.parties[pid],rows=stmt(pid),b0=b0Of(pid);
  const R=rows.slice(-150).map(r=>[r.t.d.slice(0,10),stmtLabel(r.t),r2(r.dr),r2(r.cr),r2(r.bal)]);
  const J=p.ty==='w'?M.jobList.filter(j=>j.pid===pid&&!j.del).map(j=>{const a=M.ja[j.id]||{};return [String(j.n).slice(0,80),j.st==='closed'?1:0,r2(num(a.iss)),r2(num(a.ret)),r2(num(a.paid)),r2(num(a.disc)),r2(jobRem(j.id)),String(a.last||'').slice(0,10)]}):[];
  return {v:1,t:'s',s:M.set.name||DEF.name,sp:shopPhone(),cur:cur(),n:p.n,bal:r2(M.bal[pid]||0),
    b0:rows.length>150?r2(rows[rows.length-151].bal):r2(b0),b0t:M.yr&&num(M.yr.db[pid])?'الرصيد حتى '+fdate(M.yr.to):'رصيد سابق',R,J}}
async function ptPush(pid,force){const tok=ptTok(pid),o=M.set.olk;if(!tok||!syCan()||!o||!o.sk||!o.pk)return false;
  const data=ptData(pid),hs=b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode(JSON.stringify([data,o.pk,tok]))))).slice(0,22);
  if(!force&&LS.get(PTHK,{})[pid]===hs)return true;
  const [d,sk]=await Promise.all([syDerive(tok),olSk(o)]);
  await ptPut(d,[[...PT_REC,await olSeal({...data,d:Date.now()},d.key,sk,ub64u(o.pk),ptAd('s'))]]);
  const m=LS.get(PTHK,{});m[pid]=hs;LS.set(PTHK,m);return true}
let ptT=0;
const ptOn=()=>S.mode==='local'&&LS.get(ROLEK,null)==='shop'&&syCan()&&ptPids().length>0;
function ptKick(ms){clearTimeout(ptT);if(!ptOn())return;ptT=setTimeout(ptAuto,ms??15000)}
async function ptAuto(){if(PTS.busy)return ptKick();PTS.busy=1;let bad=0;
  try{for(const pid of ptPids())try{await ptPush(pid)}catch(e){bad=1}}finally{PTS.busy=0}
  if(bad)ptKick(300000);return !bad}

/* ---------- المحل: الطلبات الواصلة ---------- */
const ptIn=()=>{const o=LS.get(PTINK,{});return o&&typeof o==='object'?o:{}};
const ptNew=()=>Object.values(ptIn()).filter(x=>x&&x.r&&!x.st&&M.parties[x.pid]).sort((a,b)=>b.at-a.at);
async function ptPoll(){if(PTS.poll||!ptOn())return;PTS.poll=1;let got=0;
  try{const revs=LS.get(PTREVK,{}),inb=ptIn();
    for(const pid of ptPids()){try{const d=await syDerive(ptTok(pid)),r=await ptPull(d,num(revs[pid]));
        for(const x of r.r){const [path,,,v]=x,m=/^(po|ps)\/([A-Za-z0-9_.-]{1,40})$/.exec(path);if(!m)continue;const id=m[2];
          try{if(m[1]==='po'){if(inb[id])continue;const o=cleanIn(await ptDec(v,d.key,'po'));if(!o||o.t!=='r')continue;inb[id]={pid,at:Date.now(),r:{...o,id},st:''};got++}
            else{const s=await ptDec(v,d.key,'ps');if(inb[id]&&s&&(s.st==='done'||s.st==='priced'))inb[id].st=s.st}}catch(e){}}
        revs[pid]=r.rev}catch(e){if(e&&e.code==='none')revs[pid]=0}}
    for(const id in inb)if(inb[id].st&&Date.now()-num(inb[id].at)>30*864e5)delete inb[id];
    LS.set(PTINK,inb);LS.set(PTREVK,revs)}finally{PTS.poll=0}
  if(got){toast(got===1?'📥 وصل طلب مواد جديد من ورشة':`📥 وصلت ${got} طلبات مواد جديدة`);if(ui.view==='home')render()}}
async function ptMark(id,st,extra){const x=ptIn()[id];if(!x)return;const inb=ptIn();if(st!=='seen')inb[id].st=st;LS.set(PTINK,inb);
  const tok=ptTok(x.pid);if(!tok)return;try{const d=await syDerive(tok);await ptPut(d,[['ps/'+id,'s','v',await ptEnc({st,at:Date.now(),...(extra||{})},d.key,'ps')]])}catch(e){}}
const ptBanner=()=>{if(LS.get(ROLEK,null)!=='shop'||S.mode!=='local')return '';const n=ptNew().length;
  return n?`<div class="banner">📥 ${n===1?'طلب مواد جديد من ورشة':cntTxt(n,'طلب مواد جديد','طلبا مواد جديدان','طلبات مواد جديدة','طلب مواد جديداً')} وصل مباشرة. <button type="button" class="lnk" data-act="ptInbox">عرض</button></div>`:''};
function ptInbox(){const L=ptNew();if(!L.length)return toast('لا طلبات جديدة');
  const m=modal('طلبات واصلة من الورشات',`<div class="list">${L.map(x=>`<div class="li"><button type="button" class="t lirow" data-go="${esc(x.r.id)}"><b>${esc(M.parties[x.pid].n)}</b><small>${esc(x.r.j||'طلب مواد')} · ${x.r.L.length} مادة · ${fdate(x.r.d)}</small></button><button type="button" class="btn sm" data-x="${esc(x.r.id)}">حذف</button></div>`).join('')}</div>`);
  m.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const x=ptIn()[b.dataset.go];m.close();if(!x)return;ptMark(x.r.id,'seen');inReq({...x.r,pid:x.pid,pt:1})});
  m.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{if(!(await ask('حذف هذا الطلب من القائمة؟','حذف',true)))return;await ptMark(b.dataset.x,'done');m.close();render();if(ptNew().length)ptInbox()})}
/* التسعير المرسل: يصل الورشة في بوابتها أيضاً (موقّعاً) */
async function ptQuote(t,o){const id=t.rq&&t.rq.id,pid=t.pid,tok=ptTok(pid),k=M.set.olk;if(!id||!tok||!k||!k.sk)return false;
  try{const [d,sk]=await Promise.all([syDerive(tok),olSk(k)]);
    await ptPut(d,[['pq/'+id,'q','v',await olSeal(o,d.key,sk,ub64u(k.pk),ptAd('q'))],['ps/'+id,'s','v',await ptEnc({st:'priced',no:t.no,at:Date.now()},d.key,'ps')]]);
    const inb=ptIn();if(inb[id]){inb[id].st='priced';LS.set(PTINK,inb);if(ui.view!=='sell')render()}return true}catch(e){return false}}

/* ---------- المحل: إرسال رابط البوابة ---------- */
async function ptShare(pid){const p=M.parties[pid];if(!p)return;if(!syCan())return toast('البوابة تحتاج متصفحاً حديثاً','bad');
  const has=!!ptTok(pid);
  const m=modal('رابط الحساب للورشة',`<p style="margin-top:0">رابط خاص بـ<b>${esc(p.n)}</b>: يرى فيه ${p.ty==='w'?'رصيده ومشاريعه':'رصيده'} وكشف حسابه ويتحدّث وحده، ويختار المواد من قائمتك فيصل طلبه إليك هنا مباشرة، ويصله تسعيرك في الرابط نفسه.</p>
   <p class="mute ol-st" id="pt-st">جارٍ التجهيز…</p>
   <div class="row end"><a class="btn pri" id="pt-wa" target="_blank" rel="noopener">إرسال على واتساب</a><button type="button" class="btn" id="pt-cp">نسخ الرسالة</button></div>
   ${has?`<details style="margin-top:14px"><summary class="mute">إيقاف هذا الرابط</summary><p class="mute" style="font-size:14px">يتوقف الرابط المرسل عن عرض الحساب واستقبال الطلبات، ويُعطى رابط جديد عند الإرسال من جديد.</p><button type="button" class="btn dark" id="pt-stop">إيقاف الرابط</button></details>`:''}`);
  let txt='';const wa=$('#pt-wa',m),st=t=>{const e=$('#pt-st',m);if(e)e.textContent=t};
  try{const lv=ptLv(p),k=await olKeysQ(lv);let tok=ptTok(pid);
    if(!tok){tok=b64u(crypto.getRandomValues(new Uint8Array(32)));put('meta','ptk',{...(M.set.ptk&&typeof M.set.ptk==='object'?M.set.ptk:{}),[pid]:tok})}
    const o={v:1,t:'o',s:M.set.name||DEF.name,sp:shopPhone(),...olSp2(),cur:cur(),k:k[lv],h:await olH(k),lv,pt:tok};
    const url=APP_URL+'#order='+await packObj(o);
    txt=`رابط حسابك عند *${o.s}*:\n${url}\nترى فيه رصيدك${p.ty==='w'?' ومشاريعك':''} وكشف حسابك، وتطلب المواد فيصلنا طلبك مباشرة ويصلك التسعير فيه.`;
    const ph=waNum(p.ph||'');wa.href=`https://wa.me/${ph||''}?text=`+encodeURIComponent(txt);
    st('جارٍ رفع كشف الحساب وقائمة المواد…');
    await Promise.all([ptPush(pid,true),olPush(lv,true)]);st('✓ الرابط جاهز، والكشف يتحدّث عنده وحده بعد كل حركة.');ptKick(60000)}
  catch(e){st(txt?`تعذّر الرفع الآن (${syErrTxt(e&&e.code)})؛ يُرفع وحده عند الاتصال، والرابط يعمل.`:'تعذّر تجهيز الرابط على هذا الجوال');ptKick(60000)}
  wa.onclick=e=>{if(!txt){e.preventDefault();return}setTimeout(()=>m.close(),300)};
  $('#pt-cp',m).onclick=()=>{if(txt)copy(txt)};
  const sb=$('#pt-stop',m);if(sb)sb.onclick=async()=>{if(!(await ask('إيقاف رابط الحساب المرسل لهذا الحساب؟','إيقاف',true)))return;m.close();await ptStop(pid)}}
async function ptStop(pid){const tok=ptTok(pid);if(!tok)return;
  try{const d=await syDerive(tok);await syCall('kh_drop',{p_key:d.auth})}catch(e){return toast('تعذّر الإيقاف الآن ('+syErrTxt(e&&e.code)+')؛ أعد المحاولة عند الاتصال','bad')}
  const o={...M.set.ptk};delete o[pid];put('meta','ptk',o);const h=LS.get(PTHK,{});delete h[pid];LS.set(PTHK,h);toast('أُوقف رابط الحساب')}

/* ---------- الورشة: حسابي وطلباتي ---------- */
const ptMine=()=>{const sh=ordShop();return !sh.own&&sh.pt?sh:null};
const ptAcc=()=>{const sh=ptMine(),c=sh&&(PTS.mem&&PTS.mem.pt===sh.pt?PTS.mem:LS.get(PTACCK,null));return c&&c.pt===sh.pt?c:null};
const ptSent=()=>{const a=LS.get(PTSENTK,[]);return Array.isArray(a)?a:[]};
function cleanStmt(o){if(!o||typeof o!=='object'||o.v!==1||o.t!=='s'||!Array.isArray(o.R))return null;const s=(v,n)=>String(v??'').slice(0,n);
  return {s:s(o.s,120),sp:olTel(o.sp),cur:s(o.cur,12),n:s(o.n,120),bal:num(o.bal),b0:num(o.b0),b0t:s(o.b0t,60),d:num(o.d),
    R:o.R.filter(Array.isArray).slice(-300).map(r=>[s(r[0],10),s(r[1],200),num(r[2]),num(r[3]),num(r[4])]),
    J:(Array.isArray(o.J)?o.J:[]).filter(Array.isArray).slice(0,300).map(j=>[s(j[0],80),j[1]?1:0,num(j[2]),num(j[3]),num(j[4]),num(j[5]),num(j[6]),s(j[7],10)])}}
async function ptFetch(force){const sh=ptMine();if(!sh||!syCan()||PTS.fetching)return;if(!force&&Date.now()-PTS.at<6e4)return;
  PTS.fetching=1;PTS.at=Date.now();PTS.err='';ptRefresh();
  try{const d=await syDerive(sh.pt),r=await ptPull(d,0),c={pt:sh.pt,at:Date.now(),S:null,st:{},q:{}};
    for(const x of r.r){const [path,,,v]=x;
      try{if(path===PT_REC[0])c.S=cleanStmt(await olOpen(v,d.key,sh.h,ptAd('s')));
        else if(/^ps\//.test(path)){const s=await ptDec(v,d.key,'ps');if(s&&typeof s.st==='string')c.st[path.slice(3)]={st:String(s.st).slice(0,10),no:num(s.no)}}
        else if(/^pq\//.test(path)){const q=cleanIn(await olOpen(v,d.key,sh.h,ptAd('q')));if(q&&q.t==='q')c.q[path.slice(3)]=q}}catch(e){}}
    if(!c.S)throw {code:'none'};PTS.mem=LS.set(PTACCK,c)?null:c;
    const o=cleanShop(LS.get(SHOPK,null));if(o&&o.pt===sh.pt)LS.set(SHOPK,{...o,s:c.S.s||o.s,sp:c.S.sp||o.sp,cur:c.S.cur||o.cur})}
  catch(e){PTS.err=(e&&e.code)||'bad'}finally{PTS.fetching=0}
  ptRefresh()}
function ptRefresh(){if(ui.view==='acct'||ui.view==='order')render()}
const yourBal=(b,cu)=>Math.abs(b)<0.005?'لا شيء عليك':b>0?`عليك ${fmt(b)} ${esc(cu||'')}`:`لك ${fmt(-b)} ${esc(cu||'')}`;
V.acct=()=>{const sh=ptMine();if(!sh)return V.order();ui.after=()=>ptFetch();const c=ptAcc(),S2=c&&c.S;
  const top=`<div class="head"><h1>حسابي عند ${esc(sh.s)}</h1><a href="#order" class="btn sm">طلب مواد</a></div>`;
  if(!S2)return top+`<div class="empty">${PTS.fetching?'جارٍ تحميل حسابك…':PTS.err?`تعذّر تحميل الحساب (${esc(syErrTxt(PTS.err))}). <button type="button" class="lnk" data-act="ptReload">إعادة المحاولة</button>`:'جارٍ تحميل حسابك…'}</div>`;
  return top+`<section class="hero" style="padding-bottom:16px"><div class="hero-top"><div><small>${esc(S2.n)}</small><h1>${esc(S2.s)}</h1></div><span class="hero-date">آخر تحديث<b class="num">${fdate(lday(S2.d||c.at))}</b></span></div>
   <div class="hero-main"><small>رصيدك الآن</small><b class="num">${yourBal(S2.bal,S2.cur)}</b></div></section>
  ${S2.J.length?`<section class="sec"><h2>مشاريعك</h2><div class="list">${S2.J.map(j=>`<div class="li"><span class="t"><b>${esc(j[0])}</b><small>${j[1]?'مغلق':'مفتوح'} · صُرف ${fmt(j[2])}${j[3]?' · أُرجع '+fmt(j[3]):''} · دُفع ${fmt(j[4]+j[5])}${j[7]?' · آخر حركة '+fdate(j[7]):''}</small></span><span class="v"><b class="num">${fmt(j[6])}</b><small>الباقي</small></span></div>`).join('')}</div></section>`:''}
  <section class="sec"><h2>كشف الحساب</h2>${S2.R.length?`<div class="scroll"><table><thead><tr><th class="hm">التاريخ</th><th>البيان</th><th class="n">عليك</th><th class="n">لك</th><th class="n">الرصيد</th></tr></thead><tbody>${S2.R.slice().reverse().map(r=>`<tr><td class="num hm">${fdate(r[0])}</td><td>${esc(r[1])}<span class="so num">${fdate(r[0])}</span></td><td class="n">${r[2]?fmt(r[2]):''}</td><td class="n">${r[3]?fmt(r[3]):''}</td><td class="n num">${sgn(r[4])}</td></tr>`).join('')}
   <tr><td class="hm"></td><td>${esc(S2.b0t)}</td><td class="n"></td><td class="n"></td><td class="n num">${sgn(S2.b0)}</td></tr></tbody></table></div>`:'<div class="empty">لا حركات بعد</div>'}</section>
  <p class="mute c-foot">${PTS.fetching?'جارٍ التحديث…':`<button type="button" class="lnk" data-act="ptReload">تحديث الآن</button>`}</p>`};
/* «طلباتي» في صفحة الطلب: حالة كل طلب أُرسل مباشرة */
function ptSentBox(){const sh=ptMine();if(!sh)return '';const L=ptSent().filter(x=>x.pt===sh.pt).slice(0,15);if(!L.length)return '';const c=ptAcc()||{st:{},q:{}};
  return `<section class="sec"><h2>طلباتي المرسلة</h2><div class="list">${L.map(x=>{const q=c.q[x.id],s=c.st[x.id];
    const t=q?`<b class="up">سُعّر · عرض رقم ${num(q.no)}</b>`:s&&s.st==='done'?'أُغلق':s?'وصل المحل وقيد التسعير':'أُرسل';
    return `<button type="button" class="li" ${q?`data-act="ptQ" data-id="${esc(x.id)}"`:'disabled'}><span class="t"><b>${esc(x.j||'طلب مواد')}</b><small>${fdate(x.d)} · ${num(x.n)} مادة · ${t}</small></span>${q?`<span class="v"><b class="num">${fmt(q.tot)}</b><small>${esc(q.cur||'')}</small></span>`:''}</button>`}).join('')}</div></section>`}
async function ptSend(){const sh=ptMine(),d=reqDraft();if(!sh)return;if(!d.w.trim()||!d.ph.trim())return toast('اكتب اسمك ورقمك أولاً','bad');if(!d.L.length)return toast('أضف مادة واحدة على الأقل','bad');
  const o={v:1,t:'r',id:uid(),w:d.w.trim(),ph:d.ph.trim(),j:d.j.trim(),a:d.a.trim(),n:d.n.trim(),d:dstr(),L:d.L};
  const b=$('[data-act=ptSend]');if(b)b.disabled=true;
  try{const k=await syDerive(sh.pt);await ptPut(k,[['po/'+o.id,'o','v',await ptEnc(o,k.key,'po')]])}
  catch(e){if(b)b.disabled=false;return toast(`لم يُرسل الطلب (${syErrTxt(e&&e.code)}). أعد المحاولة أو أرسله على واتساب`,'bad')}
  LS.set(PTSENTK,[{id:o.id,pt:sh.pt,j:o.j,d:o.d,n:o.L.length},...ptSent()].slice(0,40));d.L=[];d.n='';saveReq(d);toast('✓ وصل طلبك إلى المحل، ويصلك التسعير هنا');render()}
Object.assign(REQ_ACT,{ptShare:a=>ptShare(a.dataset.id),ptInbox:()=>ptInbox(),ptSend:()=>ptSend(),ptReload:()=>ptFetch(true),
  ptQ:a=>{const c=ptAcc(),q=c&&c.q[a.dataset.id];if(!q)return;const h=whist().filter(x=>!(x.id===q.id&&x.no===q.no));h.unshift(q);LS.set(WHISTK,h.slice(0,30));ui.reply=q;go('reply')}});
/* المحل يسأل الغرف كل دقيقتين ما دام البرنامج ظاهراً */
setInterval(()=>{if(!document.hidden)ptPoll()},120000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){ptPoll();if(ui.view==='acct')ptFetch()}});
addEventListener('online',()=>{ptPoll();ptKick(3000)});
setTimeout(()=>ptPoll(),4000);
