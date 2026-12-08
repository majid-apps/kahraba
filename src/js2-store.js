/* ---------- التخزين: سحابة Claude (db) أو هذا الجهاز ---------- */
const BK={cat:16,ppl:8,jobs:4};
const FLD={cat:'i',ppl:'p',jobs:'j',days:'t',meta:'s'};
const COLS=['meta','cat','ppl','jobs','days'];
const OUTK='kh:out',DEADK='kh:dead',DRAFTK='kh:draft',LOCALK='kh:local';
const S={mode:'loading',db:null,remote:{},merged:{},out:[],dead:[],busy:false,retry:0,err:'',loaded:new Set(),fresh:new Set(),unsub:{},slow:false};
const pathOf=(col,key,docId)=>col==='days'?'days/'+docId:col==='meta'?'meta/settings':`${col}/b${h32(String(key))%BK[col]}`;
function applyOp(docs,op){const d={...(docs[op.path]||{})};d[op.f]={...(d[op.f]||{}),[op.k]:op.v};docs[op.path]=d}
/* مثل applyOp لعمليات كثيرة: يُنسخ كل مستند وكل حقل مرة واحدة (إقفال السنة والمزامنة يكتبان آلاف السجلات في المستند نفسه) */
function applyOps(docs,ops){if(ops.length<64){for(const op of ops)applyOp(docs,op);return}const seen=new Map();
  for(const op of ops){let s=seen.get(op.path);if(!s){s={d:{...(docs[op.path]||{})},f:new Set()};seen.set(op.path,s);docs[op.path]=s.d}
    if(!s.f.has(op.f)){s.d[op.f]={...(s.d[op.f]||{})};s.f.add(op.f)}s.d[op.f][op.k]=op.v}}

const IDB={p:null,open(){return this.p||(this.p=new Promise((res,rej)=>{const r=indexedDB.open('daftar-kahraba',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async get(k){const db=await this.open();return new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  async set(k,v){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})},
  async setMany(o){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('kv','readwrite'),s=t.objectStore('kv');for(const k in o)s.put(o[k],k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}};
let slBusy=false,slDirty=false;
async function saveLocal(){if(slBusy){slDirty=true;return}slBusy=true;
  try{do{slDirty=false;const st=syState();try{await IDB.setMany({remote:S.remote,[SYK]:st})}catch(e){LS.set('kh:sync',st);if(!LS.set(LOCALK,S.remote)){toast('تعذّر الحفظ على هذا الجهاز','bad');break}}}while(slDirty)}finally{slBusy=false}}

/* كل كتابة = مفتاح داخل مستند مجمّع؛ الدمج بالمفتاح يمنع ضياع كتابات جهازين معاً */
const opOf=(col,key,val,docId)=>({path:pathOf(col,key,docId),f:FLD[col],k:String(key),v:val});
function putMany(list,sort){return putOps(list.map(x=>opOf(...x)),sort)}
/* الكتابة الفعلية: سجلات [المستند، الحقل، المفتاح، القيمة]؛ القيمة null تحذف السجل. الأرشيف المفتوح للقراءة فقط */
function putOps(ops,sort){if(S.mode==='view'){toast('هذا أرشيف للقراءة فقط: اخرج منه لتسجّل','bad');return false}
  if(sort)ops.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  if(S.mode==='cloud'){S.out.push(...ops);LS.set(OUTK,S.out);flush()}
  else{const t=Date.now();applyOps(S.remote,ops);if(SY.on)for(const op of ops)SY.out.push([op.path,op.f,op.k,op.v,t]);saveLocal();syKick()}
  rebuild(true);return true
}
const put=(col,key,val,docId)=>putMany([[col,key,val,docId]]);

async function writeDoc(path,pay){const ref=S.db.doc(path);
  try{await ref.update(pay)}
  catch(e){if(e&&e.code==='invalid_argument'){let g;try{g=await ref.get()}catch(_){throw e}if(!g.exists){await ref.set(pay);return}}throw e}}
async function flush(){
  if(S.busy||!S.db)return;
  if(!S.out.length){syncBadge();return}
  S.busy=true;syncBadge();
  try{
    while(S.out.length){
      const path=S.out[0].path;let n=0,size=0;const pay={};
      while(n<S.out.length&&S.out[n].path===path&&size<120000){const o=S.out[n];(pay[o.f]||(pay[o.f]={}))[o.k]=o.v;size+=JSON.stringify(o.v).length+40;n++}
      try{await writeDoc(path,pay)}
      catch(e){const c=e&&e.code;
        if(c==='invalid_argument'||c==='transform_error'){S.dead.push(...S.out.slice(0,n));LS.set(DEADK,S.dead);toast('تعذّر حفظ عملية في السحابة؛ نسختها محفوظة في الإعدادات','bad')}
        else throw e}
      S.out.splice(0,n);LS.set(OUTK,S.out);S.retry=0;S.err='';
    }
  }catch(e){S.err=(e&&e.code)||'error';S.retry=Math.min(S.retry+1,6);
    if(S.err==='quota_exceeded')toast('امتلأت مساحة التخزين السحابية','bad');
    setTimeout(flush,[2,4,8,15,30,60][S.retry-1]*1000)}
  finally{S.busy=false;syncBadge()}
}
function sub(c){
  try{S.unsub[c]&&S.unsub[c]()}catch(e){}
  S.unsub[c]=S.db.collection(c).onSnapshot(snap=>{
    for(const ch of snap.docChanges()){const p=c+'/'+ch.doc.id;if(ch.type==='removed')delete S.remote[p];else S.remote[p]=ch.doc.data()}
    const first=S.loaded.size<COLS.length;S.loaded.add(c);if(!snap.metadata.fromCache)S.fresh.add(c);
    rebuild(first&&S.loaded.size===COLS.length);
  },e=>{S.err=(e&&e.code)||'error';syncBadge();if(!e||e.code==='unavailable')setTimeout(()=>sub(c),5000)});
}
function syncBadge(){const el=$('#sync');if(!el)return;let c='',t='';
  if(S.mode==='loading'){c='wait';t='جارٍ التحميل…'}
  else if(S.mode==='view'){c='wait';t='أرشيف للقراءة فقط'}
  else if(S.mode==='local'&&SY.on){const n=SY.out.length;c=SY.err?'err':SY.busy||n?'wait':'ok';t=SY.err?(n?`غير متصل · ${n} بانتظار الإرسال`:'غير متصل'):SY.busy?(SY.prog||'جارٍ المزامنة…'):n?'جارٍ المزامنة…':'متزامن'}
  else if(S.mode==='local'){c='wait';t='على هذا الجهاز'}
  else if(S.out.length){c=S.err?'err':'wait';t=S.err?`غير متصل · ${S.out.length} بانتظار الحفظ`:'جارٍ الحفظ…'}
  else if(S.loaded.size<COLS.length){c=S.slow?'err':'wait';t=S.slow?'تعذّر الوصول للبيانات':'جارٍ التحميل…'}
  else{c='ok';t='محفوظ'}
  el.className='sync '+c;el.lastElementChild.textContent=t}

/* ---------- بناء النموذج والحسابات ---------- */
let rbT=0;
function rebuild(now){clearTimeout(rbT);if(now)doRebuild();else rbT=setTimeout(doRebuild,40)}
function doRebuild(){
  const docs={...S.remote};if(S.mode==='cloud')for(const op of S.out)applyOp(docs,op);
  S.merged=docs;
  const m={items:{},parties:{},jobs:{},tx:{},set:{...DEF}};
  for(const p in docs){const d=docs[p];if(!d)continue;const c=p.slice(0,p.indexOf('/'));
    if(c==='cat')Object.assign(m.items,d.i);else if(c==='ppl')Object.assign(m.parties,d.p);
    else if(c==='jobs')Object.assign(m.jobs,d.j);else if(c==='days')Object.assign(m.tx,d.t);
    else if(p==='meta/settings')for(const k in d.s||{})if(d.s[k]!=null)m.set[k]=d.s[k]}
  m.yr=yrFrom(docs);
  if(!String(m.set.name||'').trim()||m.set.name==='محل الكهرباء')m.set.name=DEF.name;
  if(!String(m.set.phone||'').trim())m.set.phone=DEF.phone;
  M=m;calc();afterData();olKick();ptKick();staffSync();
}
/* إقفال السنة (js7d-year.js): الرأس meta/yr {to: آخر يوم مُقفل، pto: الإقفال قبله، p: خانة الأرصدة yr/a أو yr/b، at، start: أول يوم في الدفتر،
   n: عدد المؤرشف، dc وdbk: الصندوق والمحفظة، bu، hist، prev}. الخانة فيها أثر الحركات المؤرشفة على كل رصيد، سجلاً لكل مادة وحساب ومشروع،
   فلا يُكتب فوق «الكمية الافتتاحية» ولا «الرصيد السابق» نفسيهما (تعديل مادة من جوال لم يتزامن بعد لا يفسد الإقفال):
   q المخزون · b الأرصدة · bq الديون غير المسددة يوم الإقفال بتواريخها · pa [مجموع المبلغ×الأيام، المبلغ] لمدة السداد · j المشاريع · no آخر رقم لكل نوع
   · ls آخر بيع · sp آخر مورد · x معرّفات حركات آخر إقفال (أجزاء مفصولة بفواصل) */
let YC={h:null,d:null,v:null};
function yrFrom(docs){const hd=docs['meta/yr'],h=hd&&hd.h&&hd.h.v;if(!h||typeof h!=='object'||!/^\d{4}-\d\d-\d\d$/.test(String(h.to)))return null;
  const d=(/^yr\/[ab]$/.test(String(h.p))&&docs[h.p])||{};if(YC.h===h&&YC.d===d)return YC.v;
  const g=k=>(d[k]&&typeof d[k]==='object')?d[k]:{},xs=new Set(),x=g('x');
  for(const k in x)if(typeof x[k]==='string')for(const id of x[k].split(','))if(id)xs.add(id);
  const v={...h,pto:/^\d{4}-\d\d-\d\d$/.test(String(h.pto))?h.pto:'',dq:g('q'),db:g('b'),bq:g('bq'),pa:g('pa'),j:g('j'),no:g('no'),ls:g('ls'),sup:g('sp'),xs};
  YC={h,d,v};return v}
/* حركة مؤرشفة: من حركات آخر إقفال (ولو عادت من جوال لم يتزامن، بتاريخها أو بتاريخ غيّره)، أو قبل الإقفال السابق. المتأخرة من جوال آخر تُحسب */
const yrSkip=(Y,id,d)=>Y.xs.has(id)||d.slice(0,10)<=Y.pto;
const q0Of=id=>num((M.items[id]||{}).q0)+(M.yr?num(M.yr.dq[id]):0);
const b0Of=id=>num((M.parties[id]||{}).b0)+(M.yr?num(M.yr.db[id]):0);
const cash0Of=()=>num(M.set.cash0)+(M.yr?num(M.yr.dc):0);
const bank0Of=()=>num(M.set.bank0)+(M.yr?num(M.yr.dbk):0);
const yrDate=d=>!!(M.yr&&String(d||'').slice(0,10)<=M.yr.to);
/* الديون غير المسددة في أول الدفتر: الرصيد السابق بلا تاريخ، وبعد الإقفال ما بقي من كل دين بتاريخه */
function openQ(id){const b=b0Of(id),y=M.yr&&M.yr.bq[id];let q=b>0.009?[{d:'',v:b}]:[];
  if(b>0.009&&Array.isArray(y)&&y.length&&Math.abs(y.reduce((a,x)=>a+num(x&&x[1]),0)-b)<1)q=y.map(x=>({d:String(x[0]||''),v:num(x[1])}));
  return {q,cr:b<-0.009?-b:0}}
function eff(t){const tot=num(t.tot),paid=num(t.paid),amt=num(t.amt);
  switch(t.k){case 'sale':case 'issue':return {dr:tot,cr:paid};
    case 'sret':case 'wret':return {dr:paid,cr:tot};
    case 'buy':return {dr:paid,cr:tot};case 'bret':return {dr:tot,cr:paid};
    case 'rcpt':return {dr:0,cr:amt};case 'pay':return {dr:amt,cr:0};
    default:return {dr:0,cr:0}}}
function cashOf(t){if(t.void)return 0;const cashy=(t.pm||'cash')==='cash';const paid=cashy?num(t.paid):0,amt=num(t.amt);
  switch(t.k){case 'sale':case 'issue':case 'bret':return paid;case 'sret':case 'wret':case 'buy':return -paid;
    case 'rcpt':return cashy?amt:0;case 'pay':return cashy?-amt:0;case 'exp':return t.pm==='bank'?0:-amt;case 'cash':{const sg=t.dir==='out'?-1:1;return (t.acc==='bank'?(t.tr?-sg:0):sg)*amt}default:return 0}}
/* المحفظة (تحويل، محفظة إلكترونية، حساب بنكي): ما دُفع أو قُبض «تحويل / محفظة»، وحركاتها وتحويلاتها مع الصندوق */
function bankOf(t){if(t.void)return 0;const amt=num(t.amt);
  if(t.k==='cash'){const sg=t.dir==='out'?-1:1;return (t.acc==='bank'?sg:(t.tr?-sg:0))*amt}
  if(t.pm!=='bank')return 0;const paid=num(t.paid);
  switch(t.k){case 'sale':case 'issue':case 'bret':return paid;case 'sret':case 'wret':case 'buy':return -paid;case 'rcpt':return amt;case 'pay':case 'exp':return -amt;default:return 0}}
/* أنواع حركة الصندوق/المحفظة: [الاسم، الحساب، الاتجاه، تحويل بينهما؟] */
const MV={in:['إيداع في الصندوق','cash','in',0],out:['سحب من الصندوق','cash','out',0],bin:['إيداع في المحفظة','bank','in',0],bout:['سحب من المحفظة','bank','out',0],c2b:['تحويل من الصندوق إلى المحفظة','cash','out',1],b2c:['تحويل من المحفظة إلى الصندوق','bank','out',1]};
const mvOf=t=>t.tr?(t.acc==='bank'?'b2c':'c2b'):t.acc==='bank'?(t.dir==='out'?'bout':'bin'):(t.dir==='out'?'out':'in');
const txAmount=t=>['rcpt','pay','exp','cash'].includes(t.k)?num(t.amt):num(t.tot);
const byDate=(a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.at||0)-(b.at||0);
function calc(){
  const Y=M.yr,st={},bal={},max={},ja={},list=[],all=[];let cash=cash0Of(),bank=bank0Of(),bu=!!bank||!!(Y&&Y.bu);
  for(const id in M.items)st[id]=num(M.items[id].q0);
  for(const id in M.parties)bal[id]=num(M.parties[id].b0);
  if(Y){for(const id in Y.dq)if(Y.dq[id]!=null)st[id]=(st[id]||0)+num(Y.dq[id]);for(const id in Y.db)if(Y.db[id]!=null)bal[id]=(bal[id]||0)+num(Y.db[id]);for(const k in Y.no)max[k]=num(Y.no[k])}
  for(const id in M.jobs){const y=Y&&Y.j[id];ja[id]=y?{iss:num(y.iss),ret:num(y.ret),paid:num(y.paid),disc:num(y.disc),n:num(y.n),last:String(y.last||'')}:{iss:0,ret:0,paid:0,disc:0,n:0,last:''}}
  for(const id in M.tx){const t=M.tx[id];if(!t||!KINDS[t.k]||typeof t.d!=='string'||!t.d)continue;
    if(Y&&yrSkip(Y,id,t.d))continue;   // في الأرشيف: أثرها في خانة الإقفال
    if((t.no||0)>(max[t.k]||0))max[t.k]=t.no;all.push(t);
    if(t.void)continue;list.push(t);const K=KINDS[t.k];if(!K)continue;
    if(K.s&&t.L)for(const l of t.L)if(l.i)st[l.i]=(st[l.i]||0)+K.s*bq(l);
    if(t.pid){const e=eff(t);bal[t.pid]=(bal[t.pid]||0)+e.dr-e.cr}
    cash+=cashOf(t);const bk=bankOf(t);if(bk){bank+=bk;bu=true}
    const a=t.jid&&ja[t.jid];
    if(a){a.n++;if(t.d>a.last)a.last=t.d;
      if(t.k==='issue'){a.iss+=num(t.tot);a.paid+=num(t.paid)}
      else if(t.k==='wret'){a.ret+=num(t.tot);a.paid-=num(t.paid)}
      else if(t.k==='rcpt'){if(t.pm==='disc')a.disc+=num(t.amt);else a.paid+=num(t.amt)}
      else if(t.k==='pay')a.paid-=num(t.amt)}
  }
  const desc=(a,b)=>-byDate(a,b);list.sort(desc);all.sort(desc);
  M.stock=st;M.bal=bal;M.cash=r2(cash);M.bank=r2(bank);M.bankUsed=bu;M.max=max;M.ja=ja;M.list=list;M.all=all;
  M.itemList=Object.values(M.items).filter(x=>x&&x.id&&!x.del).sort((a,b)=>String(a.n).localeCompare(String(b.n),'ar'));
  M.sx={};for(const it of M.itemList)M.sx[it.id]=norm(`${it.n} ${it.k||''} ${it.c||''}`);
  M.partyList=Object.values(M.parties).filter(x=>x&&x.id&&!x.del).sort((a,b)=>String(a.n).localeCompare(String(b.n),'ar'));
  M.jobList=Object.values(M.jobs).filter(x=>x&&x.id&&!x.del).sort((a,b)=>(b.d||'').localeCompare(a.d||'')||String(a.n).localeCompare(String(b.n),'ar'));
}
const jobRem=id=>{const a=M.ja[id]||{iss:0,ret:0,paid:0,disc:0};return r2(a.iss-a.ret-a.paid-a.disc)};
function pickDoc(){const base=dstr();for(let i=1;i<60;i++){const id=i===1?base:base+'.'+i;const d=S.merged['days/'+id];if(!d||JSON.stringify(d).length<180000)return id}return base+'.'+Date.now()}
function jobMat(jid){const m={};const txs=M.list.filter(t=>t.jid===jid).sort(byDate),y=M.yr&&M.yr.j[jid];
  for(const r of (y&&Array.isArray(y.mat)?y.mat:[]))if(r&&r.k){const it=r.i&&M.items[r.i];m[r.k]={i:r.i||null,n:it?it.n:r.n,u:it?it.u:r.u,iq:num(r.iq),iv:num(r.iv),rq:num(r.rq),rv:num(r.rv),cq:num(r.cq)}}
  for(const t of txs){if(t.k!=='issue'&&t.k!=='wret')continue;const out=t.k==='issue';
    for(const l of t.L||[]){const key=l.i||('~'+l.n);const it=l.i&&M.items[l.i];const r=m[key]||(m[key]={i:l.i,n:it?it.n:l.n,u:it?it.u:l.u,iq:0,iv:0,rq:0,rv:0,cq:0});
      if(out){r.iq+=bq(l);r.iv+=num(l.q)*num(l.p);r.cq+=num(l.q)*num(l.c)}else{r.rq+=bq(l);r.rv+=num(l.q)*num(l.p)}}}
  const rows=Object.values(m);for(const r of rows){r.nq=r3(r.iq-r.rq);r.p=r.iq?r.iv/r.iq:0;r.c=r.iq?r.cq/r.iq:0;r.nv=r2(r.iv-r.rv)}
  return {rows,txs}}
function jobOver(jid,L,sg,excl){const rows=jobMat(jid).rows,d={};
  if(excl)for(const l of excl.L||[]){const k=l.i||('~'+l.n);d[k]=(d[k]||0)-bq(l)}
  for(const l of L||[]){const k=l.i||('~'+l.n);d[k]=(d[k]||0)+sg*bq(l)}
  return rows.filter(r=>r.nq+(d[r.i||('~'+r.n)]||0)<-1e-9).map(r=>`${r.n}: ${fq(r.rq)} مرتجع`)}
const LATE=30;let LD={M:null,v:[]};
function lateDebts(){if(LD.M===M)return LD.v;const Q={},CR={},lim=addDays(dstr(),-LATE);
  for(const p of M.partyList){if(p.ty==='s')continue;const o=openQ(p.id);Q[p.id]=o.q;CR[p.id]=o.cr}
  for(const t of M.list.slice().reverse()){const q=Q[t.pid];if(!q)continue;const e=eff(t);if(e.dr>0)q.push({d:t.d.slice(0,10),v:e.dr});let c=CR[t.pid]+e.cr;
    while(c>0.009&&q.length){const x=q[0],u=Math.min(x.v,c);x.v-=u;c-=u;if(x.v<=0.009)q.shift()}CR[t.pid]=c}
  const out=[];for(const id in Q){const b=r2(M.bal[id]||0);if(b<=0.009||!Q[id].length)continue;const d=Q[id][0].d;if(!d||d<=lim)out.push({id,d,b})}
  out.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:y.b-x.b);LD={M,v:out};return out}
const ageTxt=d=>d?`أقدم دين منذ ${Math.round((pdate(dstr())-pdate(d))/864e5)} يوماً`:'رصيد سابق';
function stmt(id){let bal=b0Of(id);const out=[];
  for(const t of M.list.filter(t=>t.pid===id).sort(byDate)){const e=eff(t);if(!e.dr&&!e.cr&&!KINDS[t.k].pay)continue;bal+=e.dr-e.cr;out.push({t,dr:e.dr,cr:e.cr,bal})}
  return out}
function agg(from,to){
  const r={rev:0,cogs:0,gp:0,exp:0,adj:0,adjn:0,cnt:0,ret:0,disc:0,other:0,ch:{r:0,w:0,j:0},cat:{},item:{},expc:{},cin:0,cout:0,days:{}};
  for(const t of M.list){const d=t.d.slice(0,10);if(d<from||d>to)continue;const k=t.k;
    if(k==='sale'||k==='issue'||k==='sret'||k==='wret'){
      const sg=(k==='sale'||k==='issue')?1:-1,tot=num(t.tot);
      r.rev+=sg*tot;if(sg>0)r.cnt++;else r.ret+=tot;
      const ch=(k==='issue'||k==='wret')?'j':(t.lv||'r');r.ch[ch]=(r.ch[ch]||0)+sg*tot;
      r.days[d]=(r.days[d]||0)+sg*tot;
      const gross=(t.L||[]).reduce((s,l)=>s+num(l.q)*num(l.p),0),f=gross?tot/gross:1;
      for(const l of t.L||[]){const lv=num(l.q)*num(l.p)*f,lc=l.i?num(l.q)*num(l.c):0;r.cogs+=sg*lc;
        const it=l.i&&M.items[l.i];const c=it?(it.c||'أخرى'):(l.i?'أخرى':'خدمات وأجور');
        const cc=r.cat[c]||(r.cat[c]={v:0,p:0});cc.v+=sg*lv;cc.p+=sg*(lv-lc);
        const key=l.i||('~'+l.n);const ii=r.item[key]||(r.item[key]={n:it?it.n:l.n,u:it?it.u:l.u,q:0,v:0,p:0});ii.q+=sg*bq(l);ii.v+=sg*lv;ii.p+=sg*(lv-lc)}
    }else if(k==='rcpt'&&t.pm==='disc'){r.disc+=num(t.amt);r.rev-=num(t.amt);r.days[d]=(r.days[d]||0)-num(t.amt)}
    else if(k==='pay'&&t.pm==='disc')r.other+=num(t.amt);
    else if(k==='adj'){for(const l of t.L||[])if(l.i)r.adj+=bq(l)*num(l.c);r.adjn++}   // فروق الجرد بسعر الكلفة: العجز خسارة والزيادة ربح
    else if(k==='exp'){r.exp+=num(t.amt);const c=t.ec||'أخرى';r.expc[c]=(r.expc[c]||0)+num(t.amt)}
    const c=cashOf(t);if(c>0)r.cin+=c;else r.cout-=c}
  r.adj=r2(r.adj);r.gp=r.rev-r.cogs+r.other;r.net=r.gp-r.exp+r.adj;return r}
const lowItems=()=>M.itemList.filter(it=>num(it.min)>0&&(M.stock[it.id]||0)<=num(it.min));
const sugg=it=>Math.max(1,Math.ceil(num(it.min)*2-(M.stock[it.id]||0)));
