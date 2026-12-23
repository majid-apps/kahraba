/* ---------- إضافة مواد من صورة فاتورة أو بالصوت ---------- */
// كل شيء على الجوال نفسه: الصورة بقارئ Tesseract المحلي (vendor/tesseract، يُحمَّل عند أول استعمال ويبقى في الجوال)
// والصوت بالتعرّف المدمج في المتصفح. النتيجة قائمة تُراجع قبل الحفظ: لا شيء يُضاف دون ضغط زر.
const SC_BIDI=/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff]/g;
const scSet=s=>new Set(s.split(' ').map(norm));
// الأعداد بالكلمات (فصحى وعامية شامية). s: 0 كسر، 1 آحاد وعشرات، 2 مئات، 3 ألف، 4 مليون
const SC_NW=(()=>{const m={},add=(v,s,ws)=>{for(const w of ws.split(' '))m[norm(w)]={v,s}};
  add(1,1,'واحد واحده');add(2,1,'اثنين اثنان اثنتين اثنتان اتنين تنين');add(3,1,'ثلاث ثلاثه تلات تلاته تلت');
  add(4,1,'اربع اربعه');add(5,1,'خمس خمسه');add(6,1,'ست سته');add(7,1,'سبع سبعه');
  add(8,1,'ثمان ثماني ثمانيه تمان تماني تمانيه تمن تمنه');add(9,1,'تسع تسعه');add(10,1,'عشر عشره');
  for(const [v,st] of [[11,'احد احدي حدا حد'],[12,'اثنا اثني اثنتا اثنتي اثن اتن اطن اتنا'],[13,'ثلاث ثلاثه تلت تلات'],[14,'اربع اربعه اربعت'],
    [15,'خمس خمسه خمست'],[16,'ست سته سط'],[17,'سبع سبعه سبعت'],[18,'ثماني ثمانيه تمن تمنت تمان'],[19,'تسع تسعه تسعت']])
    for(const a of st.split(' '))for(const b of ['عش','عشر','عشره','طعش','تعش','اعش','تاعش','طاعش'])m[norm(a+b)]={v,s:1};
  add(20,1,'عشرين عشرون');add(30,1,'ثلاثين ثلاثون تلاتين تلاثين');add(40,1,'اربعين اربعون');add(50,1,'خمسين خمسون');
  add(60,1,'ستين ستون');add(70,1,'سبعين سبعون');add(80,1,'ثمانين ثمانون تمانين');add(90,1,'تسعين تسعون');
  add(100,2,'مية ميه مئة مائة ميت');add(200,2,'ميتين ميتان مئتين مئتان مائتين مائتان');
  for(const [v,st] of [[3,'ثلاث تلات تلت ثلث'],[4,'اربع ربع'],[5,'خمس'],[6,'ست'],[7,'سبع'],[8,'ثمان ثمن تمن تمان'],[9,'تسع']])
    for(const a of st.split(' '))for(const b of ['مية','ميه','مئة','مائة','ميت'])m[norm(a+b)]={v:v*100,s:2};
  add(1000,3,'الف ألف آلاف الاف تلاف الوف');add(2000,3,'الفين ألفين الفان ألفان');add(1e6,4,'مليون ملايين');add(2e6,4,'مليونين');
  add(.5,0,'نص نصف');add(.25,0,'ربع');return m})();
// وحدات الكمية (والمثنى = عدد 2)
const SC_U=(()=>{const m={},a=(u,ws,d)=>{for(const w of ws.split(' '))m[norm(w)]=[u,d||0]};
  a('قطعة','قطعة قطع حبة حبات');a('قطعة','قطعتين حبتين',2);a('متر','متر م امتار أمتار');a('متر','مترين',2);
  a('لفة','لفة لفات رول رولات بكرة');a('لفة','لفتين',2);a('علبة','علبة علب');a('علبة','علبتين',2);
  a('كرتونة','كرتونة كراتين كرتون كرتونات');a('كرتونة','كرتونتين',2);a('طقم','طقم أطقم');a('طقم','طقمين',2);
  a('دزينة','دزينة دزينات درزن');a('كيس','كيس أكياس');a('كيس','كيسين',2);a('ربطة','ربطة ربطات');a('زوج','زوج أزواج');
  a('باكيت','باكيت باكيتات باكو');a('طرد','طرد طرود');a('كغ','كغ كيلوغرام كجم كلغ');return m})();
// وحدة «حاوية» تأتي قبل الاسم بلا عدد: «لفة شريط 2.5» تعني لفة واحدة
const SC_BOX=new Set(['لفة','كرتونة','كيس','ربطة','طرد','باكيت','دزينة']);
// وحدات المواصفة: الرقم قبلها جزء من اسم المادة (قاطع 16 أمبير)
const SC_SU=scSet('امبير أمبير امب امبيرات a amp واط وات w فولت v مم ملم mm ملي سم cm انش إنش انج بوصة فاز خط خطوط قطب قطبين كيلو kw kva ah حصان مخارج مخرج رجل كيلوواط هرتز');
const SC_SM=scSet('نمرة رقم مقاس قياس قطر موديل size model no');       // الرقم بعدها من الاسم: شريط نمرة 4
const SC_PM=scSet('سعر السعر بسعر سعرها سعره سعرو أفرادي إفرادي الإفرادي الافرادي الواحدة الواحد الوحدة الحبة بالحبة للحبة القطعة بالقطعة للقطعة المتر للمتر بالمتر اللفة للفة باللفة العلبة للعلبة بالعلبة الكرتونة للكرتونة بالكرتونة price each');
const SC_QM=scSet('عدد العدد عددها عدده عددهم كمية الكمية كميتها qty');
const SC_TM=scSet('المجموع مجموع مجموعها الإجمالي اجمالي إجمالي الاجمال القيمة قيمة قيمتها المبلغ الكل بالكل total');
const SC_CUR=/^(ليره|ليرات|ل\.?س|لس|sp|s\.p|syp|دولار|\$|usd|سوري|سوريه)$/;
const SC_FILL=scSet('أضف اضف ضيف ضيفي ضيفلي اكتب سجل سجلي حط يعني طيب كمان نوع ماركة الماركة');
// كلمات الترويسة والتذييل: سطر فيه منها ولا أرقام كافية = ليس مادة
const SC_HEAD=scSet('البيان الصنف المادة المواد الكمية العدد السعر الإفرادي الافرادي المجموع الإجمالي الوحدة القيمة التسلسل م ت');
// (لا «هاتف» ولا «موبايل»: بريزة هاتف وشاحن موبايل مواد؛ السطر الذي فيه رقم هاتف أو تاريخ يُعدّ من الترويسة)
const SC_META=/(فاتور|تاريخ|السيد|الساده|المحترم|العميل|الزبون|المورد|العنوان|شارع|شركه|مؤسسه|للتجاره|توقيع|المستلم|البايع|البائع|شكرا|ملاحظات|صفحه|الحساب|الرصيد|المطلوب|المدفوع|الباقي|الصافي|الخصم|ضريبه|سابق|invoice|date|page|subtotal|tax|vat)/;
const SC_BP={قواطع:'قاطع',مفاتيح:'مفتاح',اسلاك:'سلك',شرايط:'شريط',كوابل:'كبل',كابل:'كبل',كبلات:'كبل',بواري:'بوري',اكواع:'كوع',براغي:'برغي',
  الواح:'لوح',مقابس:'مقبس',فيوزات:'فيوز',عدادات:'عداد',محولات:'محول',انابيب:'انبوب',ثريات:'ثريا',نجفات:'نجفه',مشتركات:'مشترك',اباريز:'بريزه',برايز:'بريزه'};
const scVal=t=>{t=String(t).replace(/٫/g,'.');
  if(/^\d{1,3}([.,]\d{3})+$/.test(t))return +t.replace(/[.,]/g,'');            // 25.000 أو 25,000
  if(/^\d{1,3}(,\d{3})+\.\d+$/.test(t))return +t.replace(/,/g,'');             // 25,000.50
  if(/^\d{1,3}(\.\d{3})+,\d+$/.test(t))return +t.replace(/\./g,'').replace(',','.');
  if(/^\d+,\d+$/.test(t))return +t.replace(',','.');                          // 2,5
  return parseFloat(t)||0};
const scIsNum=x=>!!(SC_NW[x]||(x.length>1&&x[0]==='ب'&&SC_NW[x.slice(1)]));
const scKnown=x=>scIsNum(x)||SC_PM.has(x)||SC_QM.has(x)||SC_TM.has(x)||SC_U[x]||SC_CUR.test(x);
function scWord(raw,nk,out){
  if(SC_NW[nk]){out.push({k:'n',v:SC_NW[nk].v,s:SC_NW[nk].s,w:1});return}
  if(nk.length>2&&nk[0]==='و'&&scKnown(nk.slice(1))){out.push({k:'and'});return scWord(raw.slice(1),nk.slice(1),out)}
  if(nk.length>1&&nk[0]==='ب'&&scIsNum(nk.slice(1))){out.push({k:'pm'});return scWord(raw.slice(1),nk.slice(1),out)}
  if(nk==='و'){out.push({k:'and'});return}
  if(nk==='ب'||nk==='@'||SC_PM.has(nk)){out.push({k:'pm'});return}
  if(SC_QM.has(nk)){out.push({k:'qm'});return}
  if(SC_TM.has(nk)){out.push({k:'tm'});return}
  if(SC_SM.has(nk)){out.push({k:'sm'});return}
  if(SC_CUR.test(nk)){out.push({k:'cur'});return}
  if(SC_FILL.has(nk))return;
  const u=SC_U[nk];if(u){out.push({k:'u',u:u[0],d:u[1],raw});return}
  if(SC_SU.has(nk)){out.push({k:'su',raw});return}
  if(nk.length<2&&/[؀-ۿ]/.test(nk))return;                     // حرف عربي منفرد: بقايا قراءة
  if(!/[\p{L}\d]/u.test(nk))return;
  out.push({k:'w',raw,nk})}
// تقطيع السطر إلى وحدات: أرقام، كلمات أعداد، علامات (سعر/عدد/مجموع)، وحدات، كلمات اسم
function scAtoms(line){
  let s=toLat(line).replace(SC_BIDI,'').replace(/٫/g,'.').replace(/٬/g,',')
    .replace(/(أحد|احد|إحدى|احدى|اثنا|إثنا|اثني|إثني|اثنتا|اثنتي)\s+(عشر)/g,'$1$2')
    .replace(/(\d)\s+(0\d\d)(?!\d)/g,'$1$2')                                 // 25 000 → 25000
    .replace(/(\d)\s*([x×*])\s*(\d)/gi,'$1$2$3')
    .replace(/(\d)([؀-ۿ])/g,'$1 $2').replace(/([؀-ۿ])(\d)/g,'$1 $2')
    .replace(/[|:=()[\]{}<>«»"“”،؛;!?؟]+/g,' ');
  const out=[];
  for(let raw of s.split(/\s+/)){
    raw=raw.replace(/^[-–—_~.,/\\'`]+|[-–—_~.,/\\'`]+$/g,'');if(!raw)continue;
    const nk=norm(raw);let m;
    if((m=nk.match(/^(\d+(?:[.,]\d+)?)[x×*](\d+(?:[.,]\d+)?)$/))){const a=scVal(m[1]),b=scVal(m[2]);
      if(a<100&&b<100)out.push({k:'spec',raw:m[1]+'×'+m[2],ns:[a,b]});else out.push({k:'n',v:a,d:1},{k:'mul'},{k:'n',v:b,d:1});continue}
    if((m=nk.match(/^(\d{1,3}(?:([.,])\d{3})+)(\d{1,3}(?:\2\d{3})+)$/))){out.push({k:'n',v:scVal(m[1]),d:1},{k:'n',v:scVal(m[3]),d:1});continue}
    if(/^\d+(?:[.,]\d+)*$/.test(nk)){if(/^0\d{6,}$/.test(nk)||/^963\d{8,}$/.test(nk)||nk.replace(/\D/g,'').length>=13)continue;out.push({k:'n',v:scVal(nk),d:1});continue}
    if(/^\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}$/.test(nk))continue;                // تاريخ
    if(/\d/.test(nk)&&/[a-z]/.test(nk)){out.push({k:'spec',raw,ns:(nk.match(/\d+(?:\.\d+)?/g)||[]).map(Number)});continue}  // 16A، MC4
    scWord(raw,nk,out)}
  return out}
const scSlot=a=>a.d?'d':a.s===4?'M':a.s===3?'T':a.s===2?'H':a.s===0?'F':a.v<20?'U':'D';
const SC_NEXT={M:'THUDF',T:'HUDF',H:'UDF',U:'DF',D:'F',F:''};
function scJoin(g,a,and){const l=g.last,sl=scSlot(l),sa=scSlot(a);
  if(!and){
    if(a.w&&a.s>=3)return true;                                              // 25 ألف، خمس تلاف
    if(a.w&&a.v===100&&a.s===2&&g.tot===0&&g.cur>0&&g.cur<10&&(sl==='U'||sl==='d'))return true;   // خمس مية
    if(a.w&&a.v===10&&l.w&&sl==='U'&&l.v<10)return true;                     // ستة عشر
    return !!(a.w&&l.w&&(sl==='T'||sl==='M')&&a.v<g.lm&&a.s<3)}              // ألف خمسمية
  if(sa==='F')return true;                                                   // ونص، وربع
  if(a.d){if(sl==='T'||sl==='M')return a.v<g.lm;                            // ألف و500
    const v=g.tot+g.cur,z=v>0&&Number.isInteger(v)?String(v).match(/0*$/)[0].length:0;return z>0&&a.v<10**z}  // 1000 و 500
  if(sl==='d')return false;                                                  // 5 وعشرة: عددان
  return SC_NEXT[sl].includes(sa)}
function scAdd(g,a){const sa=scSlot(a);
  if(a.w&&a.s>=3){const two=a.v===2000||a.v===2e6,mult=two?a.v/2:a.v;g.tot+=(two?2:(g.cur||1))*mult;g.cur=0;g.lm=mult}
  else if(a.w&&a.v===100&&a.s===2&&g.cur>0&&g.cur<10&&g.tot===0&&g.last&&['U','d'].includes(scSlot(g.last)))g.cur*=100;
  else if(sa==='F'&&g.cur===0&&g.tot>0)g.tot+=a.v*g.lm;
  else g.cur+=a.v;
  g.last=a}
// دمج كلمات العدد المتتالية في عدد واحد: «خمسة وعشرين ألف» = 25000
function scGroup(A){const out=[];let g=null;
  const close=()=>{if(g){out.push({k:'N',v:r3(g.tot+g.cur),w:g.w});g=null}};
  for(let i=0;i<A.length;i++){const a=A[i];
    if(a.k==='and'&&g&&A[i+1]&&A[i+1].k==='n'&&scJoin(g,A[i+1],true)){scAdd(g,A[++i]);continue}
    if(a.k==='n'){if(g&&scJoin(g,a,false)){scAdd(g,a);continue}close();g={tot:0,cur:0,lm:1,last:null,w:!!a.w};scAdd(g,a);continue}
    close();out.push(a)}
  close();return out}
// سطر واحد ← {n الاسم، q العدد، u الوحدة، p السعر، t المجموع} مع الأرقام «اللينة» التي قد تكون من الاسم
function scLine(G,mode){
  const isN=a=>a&&a.k==='N';
  for(let i=0;i<G.length;i++){const a=G[i];if(!isN(a))continue;const p1=G[i-1],n1=G[i+1];a.i=i;
    if(n1&&n1.k==='su'){a.r='s';n1.on=1;continue}                            // 16 أمبير
    if(p1&&p1.k==='sm'){a.r='s';continue}                                    // نمرة 4
    for(let j=i-1;j>=Math.max(0,i-2);j--){const b=G[j];if(isN(b))break;if(b.k==='pm'){a.r='p';a.hard=1;break}if(b.k==='qm'){a.r='q';a.hard=1;break}if(b.k==='tm'){a.r='t';a.hard=1;break}}
    if(n1&&n1.k==='u'&&!n1.d&&!n1.on){if(!a.r){a.r='q';a.ub=1}a.u=n1.u;n1.on=a}  // 5 قطع، 20 متر
    else if(n1&&n1.k==='cur'&&!a.r)a.r='$'}
  for(let i=1;i<G.length-1;i++)if(G[i].k==='mul'&&isN(G[i-1])&&isN(G[i+1])&&!G[i-1].r&&!G[i+1].r){
    const [x,y]=G[i-1].v<=G[i+1].v?[G[i-1],G[i+1]]:[G[i+1],G[i-1]];x.r='q';y.r='p'}            // 5 × 25000
  const extra=[];
  for(let i=0;i<G.length;i++){const a=G[i];
    if(a.k==='u'&&a.d&&!a.on)extra.push({k:'N',v:2,r:'q',u:a.u,i,hard:1});   // مترين، قطعتين
    if(isN(a)&&a.v<1&&G[i-1]&&G[i-1].k==='and'&&G[i-2]&&G[i-2].k==='u'){const u=G[i-2];  // متر ونص
      if(u.on&&u.on.k==='N'){u.on.v=r3(u.on.v+a.v);a.drop=1}else if(!u.d){a.v=r3(a.v+1);a.r='q';a.u=u.u;u.on=a}}}
  const N=G.filter(a=>isN(a)&&!a.drop).concat(extra),C=N.filter(a=>a.r!=='s');
  // ثلاثة أرقام: العدد × السعر = المجموع (فاتورة مطبوعة)
  let tri=null;
  for(const c of C){if(!(c.v>1)||c.r==='q'||c.r==='p')continue;
    for(const a of C)for(const b of C){if(a===b||a===c||b===c||a.i>b.i&&b.i!=null||!(a.v>0&&b.v>0))continue;
      if(Math.abs(a.v*b.v-c.v)<=Math.max(.01,c.v*.006)&&a.r!=='t'&&b.r!=='t'&&(!tri||c.v>tri[2].v))tri=[a,b,c]}}
  if(tri){const [a,b,c]=tri;c.r='t';
    for(const x of C)if(!tri.includes(x)&&x.r==='q'&&x.ub){x.r='';x.ub=0;for(const y of [a,b])if(!y.u)y.u=x.u;x.u='';x.drop=1}
    const isQ=x=>x.r==='q'||x.u,isP=x=>x.r==='p'||x.r==='$';
    const [q,p]=isQ(a)||isP(b)?[a,b]:isQ(b)||isP(a)?[b,a]:a.v<=b.v?[a,b]:[b,a];q.r='q';p.r='p';
    for(const x of C)if(!tri.includes(x)&&!x.hard&&!x.r&&Number.isInteger(x.v)&&x.v<1000&&(x.i===0||x.i===G.length-1))x.drop=1}  // رقم التسلسل
  else if(mode==='ocr'){const f=C.filter(x=>!x.r);if(f.length>=3&&f[0].i===0&&Number.isInteger(f[0].v)&&f[0].v<1000)f[0].drop=1}
  // رقم بين كلمتين من الاسم = مواصفة (قاطع 16 شنايدر)
  const nameAt=j=>G[j]&&(G[j].k==='w'||G[j].k==='spec');
  for(const x of C)if(!x.r&&!x.drop&&x.i!=null&&nameAt(x.i-1)&&nameAt(x.i+1))x.r='s';
  const live=C.filter(x=>!x.drop&&x.r!=='s');
  const one=r=>live.find(x=>x.r===r);
  let q=one('q'),p=one('p'),t=one('t');
  for(const x of live)if(x.r==='$'){if(!p){p=x;x.r='p'}else if(!t){t=x;x.r='t'}else x.r=''}
  const F=live.filter(x=>!x.r);
  // الأرقام الباقية بلا علامة: تُوزَّع لاحقاً (قد تُحسم بكلفة المادة المعروفة)
  const nm=[];const used=new Set();
  for(let i=0;i<G.length;i++){const a=G[i];
    if(a.k==='w'||a.k==='spec')nm.push({i,t:a.raw});
    else if(a.k==='su'&&a.on)nm.push({i,t:a.raw});
    else if(isN(a)&&a.r==='s'&&!a.drop)nm.push({i,t:plain(a.v),n:a});
    else if(a.k==='u'&&!a.on&&!a.d){const adj=[G[i-1],G[i+1]].some(b=>isN(b)&&b.r&&b.r!=='s'&&!b.drop);
      if(adj){if(q&&!q.u)q.u=a.u;used.add(i)}else nm.push({i,t:a.raw,u:a.u})}
    else if(a.k==='and'&&nameAt(i-1)&&nameAt(i+1))nm.push({i,t:'و'})}
  let uh='';if(nm[0]&&nm[0].u&&SC_BOX.has(nm[0].u)&&nm.length>1){uh=nm[0].u;nm.shift()}
  else{const z=nm[nm.length-1];if(z&&z.u&&nm.length>1&&norm(z.t)!=='م'){uh=z.u;nm.pop()}}           // «لمبة ليد 20 واط كرتونة»
  return {nm,q:q?q.v:0,qh:!!(q&&q.hard),u:(q&&q.u)||uh||'',p:p?p.v:0,t:t?t.v:0,F:F.map(x=>({v:x.v,i:x.i})),ub:q&&q.ub?{v:q.v,i:q.i,ur:(G[q.i+1]||{}).raw||''}:null,tri:!!tri}}
const scName=nm=>nm.map(x=>x.t).join(' ').replace(/\s+/g,' ').replace(/^(?:[-–.]+|و(?=\s))\s*|[\s\-–.]+$|\s+و$/g,'').trim();
// توزيع الأرقام الحرة على العدد والسعر؛ ref = كلفة المادة المعروفة إن وُجدت
function scResolve(L,ref){let q=L.q,p=L.p,t=L.t;const F=L.F.map(x=>x.v);
  const near=(a,b)=>b>0&&Math.abs(a-b)/b<.5;
  if(!q&&!p){
    if(F.length>=3){const s=[...F].sort((a,b)=>a-b);q=s[0];p=s[s.length-2];if(!t)t=s[s.length-1]}
    else if(F.length===2){let [a,b]=F[0]<=F[1]?F:[F[1],F[0]];
      if(ref&&near(a,ref)&&!near(b,ref)){p=a;q=b}else if(ref&&near(b,ref)){q=a;p=b}
      else if(L.mode==='ocr'&&a>20&&b/a>=2&&Math.abs(b/a-Math.round(b/a))<.02){p=a;t=b}else{q=a;p=b}}   // صورة بلا عمود العدد: السعر والمجموع
    else if(F.length===1){const v=F[0];if(ref?v>=ref/3:!(Number.isInteger(v)&&v<=20))p=v;else q=v}}
  else if(!p){const r=F.filter(v=>v!==q);
    if(r.length>=2){const a=Math.min(...r),b=Math.max(...r);p=ref?r.reduce((x,y)=>Math.abs(y-ref)<Math.abs(x-ref)?y:x):a;if(!t&&p===a&&Math.abs(q*a-b)<=Math.max(1,b*.006))t=b}
    else if(r.length)p=r[0]}
  else if(!q){const r=F.filter(v=>v!==p);const c=r.find(v=>t&&Math.abs(v*p-t)<=Math.max(1,t*.006))||r.find(v=>Number.isInteger(v)&&v<p);if(c!=null)q=c}
  if(t&&p&&!q){const k=t/p;if(k>0&&Math.abs(k-Math.round(k*100)/100)<.01)q=Math.round(k*100)/100}
  if(t&&q&&!p)p=r2(t/q);
  return {q:q||1,p:p||0}}
// «100 كبل … 4000400000»: السعر والمجموع ملتصقان بلا فواصل؛ يُفصلان حيث يساوي عددٌ في السطر × الأول الثاني
function scUnglue(G){const qs=G.filter(a=>a.k==='N'&&Number.isInteger(a.v)&&a.v>0&&a.v<1e5);
  for(let j=0;j<G.length;j++){const a=G[j];if(a.k!=='N'||!Number.isInteger(a.v)||a.v<1e5)continue;const s=String(a.v);
    for(const q of qs){if(q===a)continue;let hit=null;
      for(let i=2;i<s.length-2&&!hit;i++)if(s[i]!=='0'&&q.v*+s.slice(0,i)===+s.slice(i))hit=[+s.slice(0,i),+s.slice(i)];
      if(hit){G=[...G.slice(0,j),{...a,v:hit[0]},{...a,v:hit[1]},...G.slice(j+1)];break}}}
  return G}
// النص كله ← أسطر مواد. mode: ocr (صورة) | voice (صوت) | text (مكتوب). conf: ثقة القارئ بكل سطر (للصورة)
function scParseLines(text,mode,conf){const out=[];let pend=null,pendC=null;
  let lines=String(text||'').replace(/\r/g,'').split('\n');
  // مواد متتالية في سطر واحد تُفصل بالفاصلة أو «ثم»…؛ وجزء بلا اسم («50 قطعة، 1,500 ل.س للقطعة») يبقى مع المادة قبله
  if(mode!=='ocr')lines=lines.flatMap(l=>{const o=[];
    for(const x of l.split(/[،؛;]|(?<!\d)\.(?=\s|$)|\s(?:بعدها|بعدين|وبعدين|وبعدها|التالي|التالية|ثم|وثم)\s/))
      if(o.length&&!scAtoms(x).some(a=>a.k==='w'||a.k==='spec'))o[o.length-1]+=' '+x;else o.push(x);
    return o});
  for(const [li,raw] of lines.entries()){if(!raw||!raw.trim())continue;
    const A=scAtoms(raw);let lc=conf&&conf[li]!=null?conf[li]:null;const nk=norm(toLat(raw));
    const words=A.filter(a=>a.k==='w');const meta=words.filter(a=>SC_META.test(a.nk)).length+(/(^|\D)0\d{6,}|\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4}/.test(toLat(raw))?1:0),head=words.filter(a=>SC_HEAD.has(a.nk)).length+A.filter(a=>a.k==='tm'||a.k==='qm').length;
    let G=scGroup(A);if(mode==='ocr')G=scUnglue(G);const nums=G.filter(a=>a.k==='N').length,
      free=G.filter((a,j)=>a.k==='N'&&!(G[j+1]&&G[j+1].k==='su')&&!(j===0&&G.length>1&&Number.isInteger(a.v)&&a.v<1000)).length;
    if(meta>=2||meta&&nums<2||head>=2&&nums<2||/^(المجموع|الاجمالي|الصافي|المطلوب|المدفوع|الباقي|الخصم|total)/.test(nk.replace(/^[\d\s.,:|-]+/,'')))continue;
    const hasW=G.some(a=>a.k==='w'||a.k==='spec'||a.k==='u');
    if(mode==='ocr'){
      if(!free){if(hasW&&words.length<=8){pend=G;pendC=lc}continue}
      if(!hasW){if(pend&&nums>=2){G=pend.concat(G);if(pendC!=null)lc=pendC}else{pend=null;continue}}
      pend=null}
    if(!G.some(a=>a.k==='w'||a.k==='spec'||a.k==='u'))continue;
    // «… وعشر بريزات»: عدد بعد واو بعد مادة مكتملة = مادة جديدة (للصوت والكتابة)
    const parts=[];let cur=[];
    for(let i=0;i<G.length;i++){const a=G[i];
      if(mode!=='ocr'&&a.k==='and'&&G[i+1]&&(G[i+1].k==='N'||G[i+1].k==='w')&&cur.some(b=>b.k==='w')&&cur.some((b,j)=>b.k==='N'&&!(cur[j+1]&&cur[j+1].k==='su'))){parts.push(cur);cur=[];continue}
      cur.push(a)}
    parts.push(cur);
    for(const P of parts){const L=scLine(P,mode);const n=scName(L.nm);if(!n||!/\p{L}{2}/u.test(n))continue;L.n=n;L.mode=mode;L.src=raw.trim();if(lc!=null)L.c=lc;out.push(L)}}
  return out}

/* ---------- نص منسوخ من برامج الذكاء الاصطناعي (Gemini، DeepSeek…) ---------- */
// جدول Markdown (|) أو جدول منسوخ (Tab) بعناوين أعمدة أو بلا عناوين، وقوائم مرقّمة وعريض، وكلام قبل المواد وبعدها
const SC_COL=(()=>{const m={},a=(r,ws)=>{for(const w of ws.split(' '))m[norm(w)]=r};
  a('n','المادة المواد الصنف الأصناف البيان الاسم اسم الوصف item items description name product');a('b','الماركة ماركة النوع نوع الموديل موديل brand type model');
  a('q','الكمية كمية العدد عدد qty quantity');a('u','الوحدة وحدة unit');a('p','السعر سعر الإفرادي إفرادي الإفرادية إفرادية الثمن ثمن التكلفة تكلفة الكلفة كلفة price cost');
  a('t','المجموع مجموع الإجمالي إجمالي الإجمالية إجمالية القيمة قيمة المبلغ total amount');a('s','# م ت الرقم رقم التسلسل تسلسل no');return m})();
// عمود السعر: «سعر الوحدة» و«القيمة الإفرادية» سعر القطعة، و«السعر الإجمالي» و«Total Price» المجموع، أياً كان ترتيب الأعمدة
const SC_PU=new Set('الإفرادي إفرادي الإفرادية إفرادية الوحدة وحدة للوحدة القطعة للقطعة unit'.split(' ').map(norm));
const scColRole=c=>{const ws=norm(c).split(/[^\p{L}\d#]+/u),rs=ws.map(w=>SC_COL[w]).filter(Boolean);
  if(rs.includes('p')||rs.includes('t'))return ws.some(w=>SC_PU.has(w))||!rs.includes('t')?'p':'t';return rs[0]||''};
const scCells=l=>{const s=l.trim();if(s.includes('\t'))return s.split('\t').map(x=>x.trim());
  return (s.match(/\|/g)||[]).length>=2?s.replace(/^\|/,'').replace(/\|$/,'').split('|').map(x=>x.trim()):null};
// تنسيق Markdown: عريض، عناوين، علامات القوائم (- • 1. 1))
// رموز LaTeX في الحساب كما يكتبها DeepSeek وGemini: \( 4 \times 40,000 \) و$…$ و\text{ل.س}
const scTex=l=>/\\[a-z]+|\\[()[\]]/i.test(l)?l.replace(/\\(?:times|cdot)(?![a-z])/gi,'×').replace(/\\text(?:bf|rm)?\{([^}]*)\}/gi,'$1')
  .replace(/\\[()[\]]|\\[,;!: ]|\$+/g,' ').replace(/\\[a-z]+/gi,' '):l;
const scMd=l=>scTex(String(l).replace(SC_BIDI,'')).replace(/\*\*|__|`+/g,'').replace(/(^|\s)\*(?=\S)|(?<=\S)\*(?=\s|$)/g,'$1')
  .replace(/^\s*(?:>\s*|#{1,6}\s+)/,'').replace(/^\s*(?:[-*•·▪◦➤✓✔]|\d{1,3}[.)](?!\d)|\(\d{1,3}\))\s*/,'');
// «؟» أو «غير واضح»: السطر يُعرض غير محدد للمراجعة (والطلب المنسوخ يطلب ذلك)
const SC_UNS=/[?؟]|غير\s+(?:واضح|مقروء|مؤكد)/,SC_UNSG=/\(?\s*(?:غير\s+(?:واضح|مقروء|مؤكد)[ةه]?|[?؟]+)\s*\)?/g;
const scCellN=c=>{const G=scGroup(scAtoms(c)).filter(a=>a.k==='N');return G.length?G[0].v:0};
const scCellU=c=>{const a=scAtoms(c).find(x=>x.k==='u');return a?a.u:''};
const scMw=n=>n>=3&&n<=10?'مواد':'مادة';   // «4 مواد»، «12 مادة»
const SC_NUMW=/ل\.?\s?س\.?|ليرة|ليرات|ألف|الف|آلاف|مليون|syp|sp|\$|usd|دولار/gi;
const SC_TOTW=/^(المجموع|مجموع|الاجمالي|اجمالي|الصافي|المطلوب|المدفوع|الباقي|الخصم|total|subtotal)/;
// كلام لا مادة: مقدمة أو ملاحظة أو سؤال (بلا أرقام، أو يبدأ بكلمة كلام)
const SC_PROSE=/^(ملاحظ|لاحظت|اليك|فيما يلي|بالتاكيد|هذه |هذا هو|هل |يمكنك|يمكنني|ارجو|اتمني|حسنا|لقد|اذا كان|note|here|sure)/;
const scProse=l=>{const s=norm(l).replace(/^[^\p{L}\d]+/u,'');if(!s)return true;if(SC_PROSE.test(s))return true;
  return !/\d/.test(toLat(l))&&(/[:：?؟!]\s*$/.test(l.trim())||s.split(' ').length>=6||/(الصوره|المقروءه|الموجوده|التاليه|قائمه|بيانات|الجدول)/.test(s))};
// سطر جدول ← سطر مواد. R أدوار الأعمدة من عناوينها؛ بلا عناوين: الاسم أول خانة فيها كلام، ثم العدد والسعر والمجموع بالترتيب
function scTabRow(c,R,raw){const uns=SC_UNS.test(raw),cl=x=>toLat(x).replace(/٫/g,'.').replace(SC_UNSG,' ').replace(/\s+/g,' ').trim();
  let n='',b='',q=0,u='',p=0,t=0,F=[];
  if(R&&R.includes('n'))c.forEach((x,i)=>{const r=R[i],v=cl(x);if(!v)return;
    if(r==='n')n=n?n+' '+v:v;else if(r==='b')b=b?b+' '+v:v;else if(r==='q'){q=scCellN(v);u=u||scCellU(v)}else if(r==='u')u=scCellU(v)||v;
    else if(r==='p')p=scCellN(v);else if(r==='t')t=scCellN(v)});
  else{let cs=c.map(cl);if(cs.length>1&&/^\d{1,3}[.)]?$/.test(cs[0])&&/\p{L}/u.test(cs[1]))cs=cs.slice(1);   // رقم التسلسل
    // صيغة الطلب المنسوخ (الاسم | العدد | الوحدة | سعر الوحدة | المجموع): بالموضع، ولو كُتب 0 أو - في خانة الوحدة
    const nb=x=>!/\p{L}{2}/u.test(x.replace(SC_NUMW,'')),ub=x=>!x||/^[-–—0]$/.test(x);
    if(cs.length===5&&/\p{L}{2}/u.test(cs[0])&&nb(cs[1])&&nb(cs[3])&&nb(cs[4])&&(ub(cs[2])||!/\d/.test(cs[2]))){
      n=cs[0];q=scCellN(cs[1]);u=ub(cs[2])?'':scCellU(cs[2])||cs[2];p=scCellN(cs[3]);t=scCellN(cs[4])}
    else{cs=cs.filter(Boolean);
    const ni=cs.findIndex(x=>/\p{L}{2}/u.test(x)&&!(scCellU(x)&&!/\d/.test(toLat(x))&&!x.includes(' ')));if(ni<0)return null;n=cs[ni];
    const N=[];for(const x of cs.slice(ni+1)){if(/\d/.test(toLat(x)))N.push(scCellN(x));const w=scCellU(x);if(w&&!u)u=w}
    if(N.length>=3)[q,p,t]=N;else F=N.map((v,i)=>({v,i:i+1}))}}
  if(b)n+=' '+b;
  if(!n||!/\p{L}{2}/u.test(n)||SC_TOTW.test(norm(n)))return null;
  if(!q&&!p&&t&&!F.length){q=1;p=t}                                          // مبلغ بلا عدد ولا سعر
  return {n,nm:[{i:0,t:n}],q,qh:!!q,u,p,t,F,ub:null,tri:!!(q&&p&&t&&Math.abs(q*p-t)<=Math.max(1,t*.006)),mode:'text',src:raw.trim(),unsure:uns}}
function scParseText(text,mode,conf){if(mode!=='text')return scParseLines(text,mode,conf);
  const out=[];let R=null;
  for(const raw of String(text||'').replace(/\r/g,'').split('\n')){if(/^\s*(?:```|~~~)/.test(raw))continue;   // كتلة كود، ولو بلغة: ```plaintext
    const l=scMd(raw);if(!l.trim()){R=null;continue}
    const c=scCells(l);
    if(c){if(c.every(x=>!x||/^:?-{2,}:?$/.test(x)))continue;                // |---|:---:|
      const roles=c.map(scColRole);
      if(!c.some(x=>/\d/.test(toLat(x)))&&roles.filter(r=>r&&r!=='s').length>=2){R=roles;continue}   // عناوين الأعمدة
      const L=scTabRow(c,R,l);if(L)out.push(L);continue}
    R=null;if(scProse(l))continue;
    const uns=SC_UNS.test(l);for(const L of scParseLines(l.replace(SC_UNSG,' '),'text')){if(uns)L.unsure=true;out.push(L)}}
  return out}
// طلب جاهز يُنسخ إلى Gemini أو DeepSeek (يعملان في سوريا بلا كاسر بروكسي) مع صورة الفاتورة، فيكتب المواد بالشكل الذي يُفهم هنا تماماً
const SC_AIPROMPT=`اقرأ فاتورة شراء المواد الكهربائية في الصورة (مطبوعة أو مكتوبة بخط اليد).
اكتب كل مادة في سطر واحد بهذا الشكل بالضبط، بلا جدول وبلا أي شرح:
الاسم | العدد | الوحدة | سعر الوحدة | المجموع
- الأرقام كما في الفاتورة، بالأرقام الإنجليزية وبلا فواصل، مثل 25000.
- إن لم يُكتب العدد أو السعر أو المجموع فاكتب 0، وإن لم تُكتب الوحدة فاتركها فارغة.
- إن كان في السطر كلمة أو رقم غير واضح فاكتب ؟ في آخره.
- لا تكتب عنوان الفاتورة ولا سطر المجموع الكلي.`;

/* ---------- المطابقة مع المواد الموجودة ---------- */
function scStem(w){w=SC_BP[w]||w;if(w.length>4&&/^(ال|لل|بال)/.test(w))w=w.replace(/^(ال|لل|بال)/,'');w=SC_BP[w]||w;
  if(w.length>4&&/(ات|ين|ون)$/.test(w))w=w.slice(0,-2);if(w.length>3&&/[هي]$/.test(w))w=w.slice(0,-1);return w}
// وحدة الرقم في الاسم تدخل المطابقة: «12 واط» غير «12 فولت»
const SC_SUC=(()=>{const m={};for(const [k,ws] of [['A','امبير أمبير امب امبيرات a amp'],['W','واط وات w'],['V','فولت v'],['mm','مم ملم mm ملي'],['cm','سم cm'],['in','انش إنش انج بوصة'],
  ['ph','فاز'],['ln','خط خطوط'],['pl','قطب قطبين'],['kw','كيلو kw كيلوواط'],['kva','kva'],['ah','ah'],['hp','حصان'],['out','مخارج مخرج'],['pin','رجل'],['hz','هرتز']])for(const w of ws.split(' '))m[norm(w)]=k;return m})();
function scKey(s){const w=[],ns=[];const A=scGroup(scAtoms(s));
  for(let i=0;i<A.length;i++){const a=A[i];
    if(a.k==='w')w.push(scStem(a.nk));else if(a.k==='u'&&!(A[i-1]&&A[i-1].k==='N'))w.push(scStem(norm(a.raw)));
    else if(a.k==='N')ns.push({v:r3(a.v),u:A[i+1]&&A[i+1].k==='su'?SC_SUC[norm(A[i+1].raw)]||'':''});
    else if(a.k==='spec'){const m=norm(a.raw).match(/\d([a-z]+)$/);for(const v of a.ns)ns.push({v:r3(v),u:m&&a.ns.length===1?SC_SUC[m[1]]||'':''})}}
  return {w,ns}}
function scKeys(n){const s=String(n),m=s.match(/^(.*?)\(([^)]*)\)(.*)$/);if(!m)return [scKey(s)];
  const pre=m[1].trim(),inn=m[2].trim(),post=m[3].trim(),pw=pre.split(/\s+/);
  const v=[s.replace(/[()]/g,' '),pre+' '+post,pw.slice(0,-1).join(' ')+' '+inn+' '+post];if(inn.split(/\s+/).length>1)v.push(inn+' '+post);
  return v.map(scKey)}
function scLev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){let pv=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,pv+(a[i-1]===b[j-1]?0:1));pv=t}}return d[b.length]}
function scScore(L,I){if(!L.w.length)return 0;
  const left=[...I.ns];for(const n of L.ns){let j=left.findIndex(x=>x.v===n.v&&x.u===n.u);if(j<0)j=left.findIndex(x=>x.v===n.v&&(!x.u||!n.u));if(j<0)return 0;left.splice(j,1)}
  let c=0;const used=new Set();
  for(const a of L.w){let best=0,bi=-1;
    I.w.forEach((b,j)=>{if(used.has(j))return;const s=a===b?1:a.length>=4&&b.length>=4&&scLev(a,b)<=1?.8:0;if(s>best){best=s;bi=j}});
    if(bi>=0){used.add(bi);c+=best}}
  return 2*c/(L.w.length+I.w.length)*Math.pow(.85,left.length)}
let scIX=null;
const scIndex=()=>scIX||(scIX=M.itemList.map(it=>({it,Ks:scKeys(it.n),nn:norm(it.n),k:it.k?norm(it.k):''})));
function scMatch(n){const K=scKey(n),nn=norm(n),toks=new Set(nn.split(' '));const R=[];
  for(const x of scIndex()){const s=x.nn===nn||x.k&&toks.has(x.k)?1:Math.max(...x.Ks.map(k=>scScore(K,k)));if(s>=.34)R.push({id:x.it.id,s})}
  R.sort((a,b)=>b.s-a.s);const b=R[0],sure=b&&b.s>=.6&&(!R[1]||R[1].s<b.s-.05);
  return {cands:R.slice(0,5),mid:sure?b.id:''}}
// تصنيف ووحدة مقترحان لمادة جديدة: من المواد التي تبدأ بالكلمة نفسها، ثم من القائمة الجاهزة
let scST=null;
function scGuess(n){const w0=scKey(n).w[0];if(!w0)return {c:'',u:''};const cc={},cu={};
  for(const x of scIndex())if(x.Ks[0].w[0]===w0){cc[x.it.c]=(cc[x.it.c]||0)+1;cu[x.it.u]=(cu[x.it.u]||0)+1}
  const top=o=>Object.keys(o).filter(Boolean).sort((a,b)=>o[b]-o[a])[0]||'';let c=top(cc),u=top(cu);
  if(!c){scST=scST||STARTER.flatMap(([c,u,ns])=>ns.split(';').map(s=>[scKey(s).w[0],c,u]));const h=scST.find(x=>x[0]===w0);if(h){c=h[1];u=u||h[2]}}
  return {c,u}}
// سطر مقروء ← صف في قائمة المراجعة (مع المطابقة، ونقل رقم المواصفة إلى الاسم إن طابق مادة موجودة)
function scRow(L,mode){let n=L.n,{cands,mid}=scMatch(n),q0=L.q,p0=L.p,t0=L.t,F=L.F,u=L.u,nm=L.nm;
  const soft=[...F];if(L.ub)soft.push(L.ub);
  const take=x=>{nm=[...nm,{i:x.i,t:plain(x.v)+(x.ur?' '+x.ur:'')}].sort((a,b)=>a.i-b.i);n=scName(nm);F=F.filter(y=>y!==x);if(x===L.ub){q0=0;u=''}};
  const inName=(id,x)=>scKey(M.items[id].n).ns.some(y=>y.v===r3(x.v));
  if(mid){for(const x of soft)if(x!==L.ub&&inName(mid,x)&&!scKey(n).ns.some(y=>y.v===r3(x.v))){take(x);break}}   // «لفتين شريط 2.5»: الرقم من اسم المادة
  else for(const x of soft){const n2=scName([...nm,{i:x.i,t:plain(x.v)+(x.ur?' '+x.ur:'')}].sort((a,b)=>a.i-b.i)),m2=scMatch(n2);
    if(m2.mid&&inName(m2.mid,x)){take(x);cands=m2.cands;mid=m2.mid;break}}
  const it=mid&&M.items[mid];
  const ref=it?(u&&hasU2(it)&&norm(u)===norm(it.u2)?costOf(it)*num(it.f2):costOf(it)):0;
  const R=scResolve({q:q0,p:p0,t:t0,F},ref);
  if(it){if(!u||![it.u,it.u2].some(x=>x&&norm(x)===norm(u)))u=it.u||''}
  const g=it?{c:it.c,u:it.u}:scGuess(n);
  const weak=!!L.unsure||mode==='ocr'&&(R.p>1e8||L.c!=null&&L.c<70&&!mid);
  const on=!L.unsure&&(mode!=='ocr'||R.p>0&&n.length<=60&&(n.match(/\p{L}/gu)||[]).length>=3&&!weak);
  return {n,q:R.q,u:u||g.u||'قطعة',us:L.u||'',p:R.p,mid,cands,g,on,weak,src:L.src}}

/* ---------- قراءة الصورة (محلياً) ---------- */
let scTessP=null;
const scBase=()=>new URL('vendor/tesseract/',location.href).href;
const scLoadTess=()=>window.Tesseract?Promise.resolve():scTessP||(scTessP=new Promise((ok,no)=>{const s=document.createElement('script');
  s.src=scBase()+'tesseract.min.js';s.onload=ok;s.onerror=()=>{scTessP=null;s.remove();no(new Error(location.protocol==='file:'?'قراءة الصور تعمل في البرنامج المثبّت من الرابط فقط':'تعذّر تحميل قارئ الصور: تحقق من الإنترنت (يُحمَّل مرة واحدة ثم يعمل بدونه)'))};document.head.append(s)}));
const scLate=(ms,msg,p)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error(msg)),ms))]);
async function scWorker(onStatus){await scLoadTess();const base=scBase().replace(/\/$/,'');
  const w=await scLate(120000,'تعذّر تشغيل قارئ الصور: تحقق من الإنترنت وأعد المحاولة',window.Tesseract.createWorker(['ara','eng'],1,{
    workerPath:base+'/worker.min.js',corePath:base+'/tesseract-core-lstm.wasm.js',langPath:base,workerBlobURL:false,gzip:true,
    logger:m=>onStatus(m.status==='recognizing text'?`قراءة الصورة… ${Math.round((m.progress||0)*100)}%`:'تجهيز قارئ الصور (أول مرة فقط، نحو 9 ميغا)…')}));
  await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});return w}
// تنظيف صورة الفاتورة قبل القراءة: أسود وأبيض بعتبة محلية (يتحمّل الظل والخلفية حول الورقة)،
// ومسح خطوط الجدول الطويلة (حدود الخلايا تُقرأ «ا» أو تُفسد السطر كله). يتحمّل ميلاناً خفيفاً للصورة.
function scClean(cv){const cx=cv.getContext('2d',{willReadFrequently:true}),w=cv.width,h=cv.height,img=cx.getImageData(0,0,w,h),d=img.data,n=w*h;
  const W=w+1,I=new Float64Array(W*(h+1));
  for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=d[(y*w+x)*4];I[(y+1)*W+x+1]=I[y*W+x+1]+s}}
  const r=Math.max(12,Math.round(Math.max(w,h)/8)),dk=new Uint8Array(n);
  for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1);
    const m=(I[y1*W+x1]-I[y0*W+x1]-I[y1*W+x0]+I[y0*W+x0])/((y1-y0)*(x1-x0));dk[y*w+x]=d[(y*w+x)*4]<m*.85?1:0}}
  const R=Math.max(4,Math.round(Math.min(w,h)/200)),sm=new Uint8Array(n),kill=new Uint8Array(n);
  for(let x=0;x<w;x++){let c=0;for(let y=-R;y<h;y++){if(y+R<h)c+=dk[(y+R)*w+x];if(y-R-1>=0)c-=dk[(y-R-1)*w+x];if(y>=0)sm[y*w+x]=c>0?1:0}}
  const minH=Math.round(w*.22);
  for(let y=0;y<h;y++){const o=y*w;let run=0;for(let x=0;x<=w;x++){if(x<w&&sm[o+x])run++;else{if(run>=minH)for(let z=x-run;z<x;z++)kill[o+z]=1;run=0}}}
  for(let y=0;y<h;y++){const o=y*w;let c=0;for(let x=-R;x<w;x++){if(x+R<w)c+=dk[o+x+R];if(x-R-1>=0)c-=dk[o+x-R-1];if(x>=0)sm[o+x]=c>0?1:0}}
  const minV=Math.round(h*.1);
  for(let x=0;x<w;x++){let run=0;for(let y=0;y<=h;y++){if(y<h&&sm[y*w+x])run++;else{if(run>=minV)for(let z=y-run;z<y;z++)kill[z*w+x]=1;run=0}}}
  for(let i=0;i<n;i++){const v=dk[i]&&!kill[i]?0:255;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255}
  cx.putImageData(img,0,0)}
async function scPrep(file){const bmp=await createImageBitmap(file);
  const sm=document.createElement('canvas');sm.width=sm.height=64;const sx=sm.getContext('2d');sx.drawImage(bmp,0,0,64,64);
  const px=sx.getImageData(0,0,64,64).data;let lum=0;for(let i=0;i<px.length;i+=4)lum+=.299*px[i]+.587*px[i+1]+.114*px[i+2];
  const k=Math.min(2,2400/Math.max(bmp.width,bmp.height)),inv=lum/4096<115;
  const draw=(f)=>{const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);
    const cx=cv.getContext('2d',{willReadFrequently:true});cx.filter=f;cx.drawImage(bmp,0,0,cv.width,cv.height);return cv};
  const a=draw(inv?'grayscale(1) invert(1)':'grayscale(1)'),b=draw(inv?'grayscale(1) invert(1) contrast(1.6)':'grayscale(1) contrast(1.6)');bmp.close&&bmp.close();
  try{scClean(a)}catch(e){}
  const blob=cv=>new Promise(ok=>cv.toBlob(ok,'image/png'));return {a:await blob(a),b:await blob(b)}}
// أسطر القارئ وثقته بكلمات كل سطر (الحروف لا الأرقام): خط اليد وغير الواضح يُقرأ بثقة منخفضة
function scOcrLines(d){const T=[],C=[];
  for(const bl of d.blocks||[])for(const pa of bl.paragraphs||[])for(const li of pa.lines||[]){const t=String(li.text||'').trim();if(!t)continue;
    const ws=li.words||[],W=ws.some(w=>/\p{L}/u.test(w.text))?ws.filter(w=>/\p{L}/u.test(w.text)):ws;let s=0,n=0;
    for(const w of W){const k=String(w.text).length;s+=w.confidence*k;n+=k}T.push(t);C.push(n?s/n:li.confidence)}
  return T.length?{text:T.join('\n'),conf:C}:{text:d.text||'',conf:null}}
// جودة قراءة: سطر يتحقق فيه العدد × السعر = المجموع أثقل، ثم المطابقة مع مادة موجودة
const scQual=Ls=>Ls.reduce((s,L)=>s+(L.tri?2:0)+(L.p||L.t?.5:0)+(scMatch(L.n).mid?1:0),0);
async function scImages(files,again){if(!SC||SC.busy||!files.length)return;SC.busy=1;const st=$('#sc-st',SC.m),say=s=>{if(st)st.textContent=s};
  let w=null,tot=0,weak=0,bad=0,aiMsg='',aiErr=false,cur='';const notes=[];
  try{if(!again)scPics(files);say('تجهيز قارئ الصور…');
    for(const [i,f] of [...files].entries()){const pre=files.length>1?`صورة ${i+1} من ${files.length}: `:'';
      // Gemini: يقرأ المطبوعة والمكتوبة بخط اليد (عند وجود المفتاح والإنترنت)
      if(aiKey()&&navigator.onLine!==false){
        try{say(pre+'قراءة الفاتورة بـGemini… (ثوانٍ)');const r=await aiRead(f);if(!SC)return;const R=aiRows(r.items);
          if(R.length){tot+=scPutRows(R);weak+=R.filter(x=>x.weak).length;const sum=R.reduce((s,x)=>s+num(x.q)*num(x.p),0);
            if(r.total&&Math.abs(sum-r.total)>1)notes.push(`${pre}مجموع المواد ${fmt(sum)} ومجموع الفاتورة ${fmt(r.total)}: قارن الأسطر بالصورة`);
            say(pre+'تمت القراءة');continue}
          aiMsg='لم يجد Gemini مواد في الصورة'}
        catch(e){aiMsg=e.message||String(e);if(e.key)aiErr=true}
        say(pre+aiMsg+' — أقرؤها على الجهاز…')}
      if(typeof WebAssembly!=='object')throw new Error('هذا المتصفح قديم لا يقرأ الصور؛ استعمل الصوت أو الكتابة');
      cur=pre;if(!w)w=await scWorker(s=>say(cur+s));
      const read=img=>scLate(150000,'استغرقت القراءة أكثر من دقيقتين؛ جرّب صورة أوضح أو أصغر',w.recognize(img,{},{text:true,blocks:true}).then(r=>scOcrLines(r.data)));
      const img=await scPrep(f);let o=await read(img.a),L=scParseText(o.text,'ocr',o.conf);
      // سطر لا يتحقق فيه العدد × السعر = المجموع: قراءة ثانية للصورة بلا تنظيف، ويُؤخذ الأفضل
      if(!L.length||L.some(x=>!x.tri)){cur=pre+'قراءة ثانية للتأكد: ';const o2=await read(img.b),L2=scParseText(o2.text,'ocr',o2.conf);if(scQual(L2)>scQual(L)){o=o2;L=L2}}
      if(!SC)return;scRaw(o.text);
      // خط اليد: القارئ يخرج أسماء مشوّهة بثقة منخفضة. لا يُضاف شيء إن كانت أكثر الأسطر كذلك،
      // أو لم يكن فيها سطر متين (العدد × السعر = المجموع، أو مادة مطابقة، أو قراءة واضحة فيها سعر أو عدد)
      const R=L.map(x=>scRow(x,'ocr')),wk=R.filter(r=>r.weak).length,
        solid=R.filter((r,j)=>!r.weak&&(L[j].tri||r.mid||(L[j].c==null||L[j].c>=80)&&(r.p>0||r.q>1))).length;
      if(!solid||wk*2>R.length)bad++;else{tot+=scPutRows(R);weak+=wk}
      say(pre+'تمت القراءة')}
    SC.last=tot?null:files;
    if(bad||weak){const d=$('#sc-picd',SC.m);if(d){d.open=true;d.scrollIntoView({block:'nearest'})}}
    const ai=aiMsg?` (Gemini: ${aiMsg}، فقُرئت على الجهاز)`:'';
    if(tot)say(`قُرئت ${tot} ${scMw(tot)}${weak?` (${weak} غير واضحة لم تُحدَّد)`:''}${bad?` · ${bad} صورة لم تُقرأ`:''} — راجعها مع الصورة: الأسماء والأعداد والأسعار، ثم اختر من الأسفل${notes.length?'. ⚠️ '+notes.join('. '):''}${ai}`);
    else{const k=aiKey();say(`لم أستطع قراءة الفاتورة: يبدو أنها بخط اليد أو أن الصورة غير واضحة${aiMsg?` (Gemini: ${aiMsg})`:''}. الصورة أمامك: اضغط 🎤 واقرأ المواد سطراً سطراً، أو اكتبها في المربع.${k||aiErr?'':' ولقراءة خط اليد فعّل Gemini من الأسفل.'} (للمطبوعة: صوّرها قريبة ومستوية في ضوء جيد)`);
      if(!k&&!aiErr)scAiOpen()}
    // رفضت Google المفتاح: تُفتح خانة مفتاح جديد وفيها السبب
    if(aiErr)scAiOpen(aiMsg);
  }catch(e){say(e.message||String(e));toast(e.message||'تعذّرت قراءة الصورة','bad')}
  finally{if(w)w.terminate();if(SC)SC.busy=0}}
// صور الفاتورة في أعلى القائمة (تكبير بالضغط): للمقارنة، ولقراءة المكتوبة بخط اليد بالصوت
function scPics(files){const d=$('#sc-picd',SC.m),box=$('#sc-pics',SC.m);if(!d||!box)return;
  for(const f of files){const u=URL.createObjectURL(f);SC.urls.push(u);box.insertAdjacentHTML('beforeend',`<img src="${u}" alt="صورة الفاتورة">`)}
  d.hidden=false}

/* ---------- قراءة الفاتورة بـGemini (المطبوعة وخط اليد) ---------- */
// مفتاح البرنامج (AI_DEF) مكتوب في الكود بطلب مجيد (8/12) بعد التنبيه مرتين: المستودع عام، فقد توقفه Google لأنه منشور، أو يستهلك غيرُه حدّه المجاني.
// لذلك يغلبه مفتاح المحل أو الجهاز (من الإعدادات أو رابط #ai=)، والمفتاح الذي ترفضه Google يُترك يوماً ويُجرَّب الآخر، وتقول القراءة السبب وتفتح خانة مفتاح جديد.
// لوضعه أو تغييره: عدّل AI_DEF هنا ثم build.py. الاختبارات تفرّغه (test/h.js) فلا يُرسل إلى Google أبداً.
// مفتاح المحل يُحفظ مع بياناته (السجل meta/ai): على الجهاز، ومع المزامنة يصل مشفّراً إلى كل جوالات المحل فيُدخل مرة واحدة،
// ولا يقرؤه السيرفر (مشفّر كبقية البيانات)، ولا يدخل النسخة الاحتياطية.
// صورة الفاتورة وأسماء المواد تُرسل إلى Google. النموذج يُختار من قائمة نماذج المفتاح (أحدث Flash) ويُحفظ أسبوعاً.
const AI_DEF={k:''};   // فارغ: GitHub منع رفع المفتاح (8/12) حتى يسمح به مجيد من رابط GitHub
const AI_API='https://generativelanguage.googleapis.com/v1beta/',AIP='meta/ai';
const aiShop=()=>{const d=S.remote[AIP];return String(d&&d.s&&d.s.gk||'').trim()};
const aiOwn=()=>(S.mode==='local'&&aiShop())||String(LS.get('kh:gk','')||'').trim();
// مفتاح رفضته Google (منشور، أو غير صالح، أو حساب بلا استعمال مجاني): {السبب} يوماً واحداً ثم يُجرَّب من جديد
const aiBad=k=>{if(!k)return null;const d=(LS.get('kh:gbad',null)||{})[k.slice(-6)];return d&&Date.now()-d.t<864e5?d:null};
function aiMark(k,m){const d=LS.get('kh:gbad',null)||{},s=k.slice(-6),now=Date.now();if(!m&&!d[s])return;
  for(const x in d)if(!(now-d[x].t<864e5))delete d[x];if(m)d[s]={t:now,m};else delete d[s];
  if(Object.keys(d).length)LS.set('kh:gbad',d);else localStorage.removeItem('kh:gbad')}
const aiDef=()=>!!AI_DEF.k&&!aiBad(AI_DEF.k);
// المفتاح المستعمل: مفتاح المحل أو الجهاز، وإلا مفتاح البرنامج، ما لم ترفضه Google اليوم
const aiKey=()=>{const o=aiOwn();return o&&!aiBad(o)?o:aiDef()?AI_DEF.k:''};
// حفظ المفتاح أو إزالته (null) لكل جوالات المحل؛ t=0 لا يغلب مفتاحاً أحدث منه في المحل. نسخة Claude تحفظه على الجهاز كما كان
function aiSet(k,t=Date.now()){if(S.mode!=='local'){if(k)LS.set('kh:gk',k);else localStorage.removeItem('kh:gk');return}
  const op={path:AIP,f:'s',k:'gk',v:k||null};applyOp(S.remote,op);if(SY.on)SY.out.push([op.path,op.f,op.k,op.v,t]);
  localStorage.removeItem('kh:gk');saveLocal();syKick()}
// مرة بعد التحميل: مفتاح حُفظ على الجهاز قبل هذا الإصدار يُنقل إلى بيانات المحل فيصل إلى جوالاته
function aiMigrate(){const k=String(LS.get('kh:gk','')||'').trim();if(!k||S.mode!=='local')return;if(aiShop())localStorage.removeItem('kh:gk');else aiSet(k,0)}
// مفتاح ملصوق مع غيره (الرابط كاملاً بـ#ai=، أو نص من محادثة فيه علامات اتجاه خفية أو تنصيص أو كلام): يؤخذ المفتاح نفسه
const aiPick=t=>{let s=String(t||'').replace(/[\s\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'');
  const i=s.lastIndexOf('#ai=');if(i>=0)s=s.slice(i+4);try{s=decodeURIComponent(s)}catch(e){}
  const m=s.match(/AIza[\w-]{30,}|AQ\.[\w.-]{20,}/)||[...s.matchAll(/[\w.-]{20,}/g)].map(x=>x[0]).sort((a,b)=>b.length-a.length);
  return String(m&&m[0]||s).replace(/\.+$/,'')};
const aiWhere=()=>SY.on?' على كل جوالات المحل':'';
async function aiCall(path,body,key,ms=90000){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),ms);
  try{let r;
    try{r=await fetch(AI_API+path,{method:body?'POST':'GET',headers:body?{'x-goog-api-key':key,'Content-Type':'application/json'}:{'x-goog-api-key':key},body:body?JSON.stringify(body):undefined,signal:ctl.signal})}
    catch(e){throw new Error(ctl.signal.aborted?'تأخر رد Gemini أكثر من دقيقة ونصف':'لا اتصال بـGemini: تحقق من الإنترنت')}
    const j=await r.json().catch(()=>({}));if(r.ok){aiMark(key,'');return j}
    const E=j.error||{},m=String(E.message||''),all=m+' '+JSON.stringify(E.details||''),def=key===AI_DEF.k,geo=/location is not supported/i.test(m);
    // أخطاء المفتاح نفسه: يُترك يوماً ويُطلب غيره
    const bad=geo?'':/leaked/i.test(m)?`أوقفت Google ${def?'مفتاح البرنامج':'هذا المفتاح'} لأنه منشور: أدخل مفتاحاً جديداً`:
      /API.key.not.valid|API_KEY_INVALID|API_KEY_EXPIRED/i.test(all)||r.status===401?(def?'مفتاح البرنامج لم يعد صالحاً: أدخل مفتاحاً جديداً':'مفتاح Gemini غير صحيح: انسخه كاملاً من جديد'):
      /free tier is not available/i.test(m)?'Google لا تتيح الاستعمال المجاني لـGemini لهذا الحساب، وتطلب تفعيل الدفع في aistudio.google.com/billing':
      r.status===403?`رفضت Google استعمال ${def?'مفتاح البرنامج':'هذا المفتاح'} (${m.slice(0,140)||403})`:'';
    const err=new Error(geo?'Gemini غير متاح من موقعك الحالي':bad||(
      r.status===429?'انتهى الحد المسموح من Gemini الآن: حاول بعد دقيقة، أو غداً إن انتهى حد اليوم':
      r.status===404?'نموذج Gemini غير موجود':r.status>=500?'Gemini مشغول الآن: حاول بعد قليل':`تعذّرت القراءة بـGemini (${r.status}${m?': '+m.slice(0,90):''})`));
    err.code=r.status;if(bad){err.key=true;aiMark(key,bad)}throw err}
  finally{clearTimeout(tm)}}
// ترتيب نماذج المفتاح: أحدث Flash ثم Flash-Lite رابعاً (حين يزدحم Flash كله يبقى Lite متاحاً غالباً)، ثم الباقي.
// لكل نموذج حدّه المجاني، فإن انتهى حدّ نموذج أو كان مشغولاً أو غير متاح جُرّب التالي
function aiOrder(names){const v=n=>parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/)||[])[1])||0,by=(a,b)=>v(b)-v(a);
  const ok=names.map(n=>String(n).replace(/^models\//,'')).filter(n=>/^gemini-.*flash/.test(n)&&!/image|tts|live|audio|thinking|exp|computer|robotics|8b/.test(n));
  const lite=n=>/lite/.test(n),stable=n=>/^gemini-\d+(?:\.\d+)?-flash(?:-lite)?$/.test(n);
  const full=[...new Set([...ok.filter(n=>n==='gemini-flash-latest'),...ok.filter(n=>!lite(n)&&stable(n)).sort(by),...ok.filter(n=>!lite(n)&&!stable(n)&&n!=='gemini-flash-latest').sort(by)])],
    lt=[...new Set([...ok.filter(n=>n==='gemini-flash-lite-latest'),...ok.filter(n=>lite(n)&&stable(n)).sort(by)])];
  return [...full.slice(0,3),...lt.slice(0,1),...full.slice(3),...lt.slice(1)].slice(0,8)}
async function aiModels(key,fresh){const c=LS.get('kh:gm',null);
  if(!fresh&&c&&c.k===key.slice(-6)&&Array.isArray(c.l)&&c.l.length&&Date.now()-c.at<7*864e5)return c.l;
  const j=await aiCall('models?pageSize=200',null,key,25000);
  const l=aiOrder((j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name));
  if(!l.length)throw new Error('لم أجد نموذج Gemini مناسباً لهذا المفتاح');
  LS.set('kh:gm',{m:l[0],l,k:key.slice(-6),at:Date.now()});return l}
async function aiImage(file){const bmp=await createImageBitmap(file),k=Math.min(1,2000/Math.max(bmp.width,bmp.height));
  const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);bmp.close&&bmp.close();
  const b=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.85));
  const u=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(new Error('تعذّر تجهيز الصورة'));r.readAsDataURL(b)});
  return String(u).split(',')[1]}
const AI_SCHEMA={type:'OBJECT',properties:{items:{type:'ARRAY',items:{type:'OBJECT',properties:{name:{type:'STRING'},qty:{type:'NUMBER'},unit:{type:'STRING'},
  price:{type:'NUMBER'},total:{type:'NUMBER'},item:{type:'STRING'},unclear:{type:'BOOLEAN'}},required:['name','qty','price','total','unclear']}},invoice_total:{type:'NUMBER'}},required:['items']};
function aiPrompt(){const names=M.itemList.map(it=>String(it.n||'').trim()).filter(Boolean).slice(0,800);
  return `اقرأ فاتورة شراء المواد الكهربائية في الصورة (مطبوعة أو مكتوبة بخط اليد، من سوريا). أخرج سطراً لكل مادة بترتيب الفاتورة:
- name: اسم المادة كما هو مكتوب (صحّح الإملاء الواضح فقط).
- qty: العدد أو الكمية. unit: الوحدة إن كُتبت (قطعة، متر، لفة، علبة، كرتونة…) وإلا "".
- price: سعر الوحدة، total: مجموع السطر، و0 لما لم يُكتب. الأرقام كما هي مكتوبة (١٢٣ = 123).
- item: من «مواد المحل» أدناه الاسم المطابق حرفياً إن كنت متأكداً أنه المادة نفسها، وإلا "".
- unclear: true إن كان في السطر كلمة أو رقم غير مقروء أو مشكوك فيه.
لا تُخرج سطور المجموع والمدفوع والباقي والخصم والعنوان والهاتف، ولا تخترع ما ليس مكتوباً. invoice_total: مجموع المواد المكتوب في الفاتورة قبل أي خصم، و0 إن لم يُكتب.${names.length?'\nمواد المحل:\n'+names.join('\n'):''}`}
// طلب إلى نماذج المفتاح بالترتيب: انتهاء حدّ نموذج أو انشغاله ينقل إلى التالي، وغير ذلك (المفتاح، الحساب، الموقع) يوقف
async function aiTry(key,body){let list=await aiModels(key),fresh=false,err=null;const tried=new Set();
  for(let n=0;n<5;n++){const model=list.find(m=>!tried.has(m));if(!model)break;tried.add(model);
    try{return {j:await aiCall(`models/${model}:generateContent`,body,key),model}}
    catch(e){if(e.code!==404||!err)err=e;if(e.code===404){if(!fresh){fresh=true;list=await aiModels(key,true)}}else if(!(e.code===429||e.code>=500))throw e}}
  throw err||new Error('لم أجد نموذج Gemini مناسباً لهذا المفتاح')}
async function aiRead(file){const key=aiKey();
  const body={contents:[{role:'user',parts:[{inline_data:{mime_type:'image/jpeg',data:await aiImage(file)}},{text:aiPrompt()}]}],
    generationConfig:{responseMimeType:'application/json',responseSchema:AI_SCHEMA}};
  // مفتاح رفضته Google: يُقرأ بالآخر فوراً (مفتاح المحل ← مفتاح البرنامج)
  let j;try{({j}=await aiTry(key,body))}catch(e){const k2=e.key&&aiKey();if(!k2||k2===key)throw e;({j}=await aiTry(k2,body))}
  const c=(j.candidates||[])[0],tx=c&&c.content&&(c.content.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');
  if(!tx)throw new Error(j.promptFeedback&&j.promptFeedback.blockReason?'رفض Gemini قراءة الصورة':'لم يُرجع Gemini نتيجة');
  let o;try{o=JSON.parse(tx)}catch(e){throw new Error('ردّ Gemini غير مكتمل: أعد المحاولة')}
  return {items:Array.isArray(o.items)?o.items:[],total:num(o.invoice_total)}}
// سطر من Gemini ← صف المراجعة. «item» اسم مادة من القائمة؛ وغير الواضح أو ما لا يتحقق فيه العدد × السعر = المجموع غير محدد
function scAiRow(x){const n=String(x&&x.name||'').replace(/\s+/g,' ').trim();if(!n||!/\p{L}/u.test(n))return null;
  let q=num(x.qty),p=num(x.price);const t=num(x.total);if(!p&&t&&q)p=r2(t/q);if(!q&&t&&p)q=r3(t/p);if(!q)q=1;
  let {cands,mid}=scMatch(n);const nm=x.item&&M.itemList.find(it=>norm(it.n)===norm(x.item));
  if(nm){mid=nm.id;if(!cands.some(c=>c.id===mid))cands=[{id:mid,s:1},...cands]}
  const it=mid&&M.items[mid],us=String(x.unit||'').trim();let u=us;if(it&&(!u||![it.u,it.u2].some(y=>y&&norm(y)===norm(u))))u=it.u||u;
  const g=it?{c:it.c,u:it.u}:scGuess(n),off=!!(t&&p&&Math.abs(q*p-t)>Math.max(1,t*.01)),weak=!!x.unclear||off;
  return {n,q,u:u||g.u||'قطعة',us,p,mid,cands,g,on:!weak,weak,src:`قُرئ: ${n} · ${fq(q)}${us?' '+us:''} × ${fmt(p)}${t?' = '+fmt(t):''}${off?' (لا يساوي العدد × السعر)':''}`}}
// سطر بلا سعر بين أسطر مسعّرة مشكوك فيه (أسعار منزاحة سطراً في صورة مائلة مثلاً) فلا يُحدَّد
function aiRows(items){const R=items.map(scAiRow).filter(Boolean);
  if(R.some(x=>x.p>0))for(const x of R)if(!(x.p>0)&&!x.weak){x.weak=true;x.on=false;x.src+=' (بلا سعر)'}
  return R}
// نموذج المفتاح (في الإعدادات وفي شاشة إضافة المواد)
const aiKeyForm=()=>{const o=aiOwn(),ob=aiBad(o),def=aiDef(),db=aiBad(AI_DEF.k),del=' <button type="button" class="lnk ai-del">إزالة المفتاح</button>';
  const form=`<ol class="mute ai-steps"><li>افتح <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> وادخل بحساب Google.</li><li>اضغط «Create API key» وانسخ المفتاح.</li><li>الصقه هنا واضغط «حفظ وتجربة».</li></ol>
  <div class="ai-row"><input class="ai-k" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="AIza…" aria-label="مفتاح Gemini"><button type="button" class="btn pri ai-save">حفظ وتجربة</button></div>`;
  const st=o?(ob?`⚠️ ${esc(ob.m)}${def?'. القراءة الآن بمفتاح البرنامج':''}.${del}`:`✓ مفعّلة${aiWhere()}.${del}`):def?'✓ مفعّلة بمفتاح البرنامج: لا حاجة لإدخال مفتاح.':db?`⚠️ ${esc(db.m)}.`:'';
  const note=`<p class="mute ai-note">تُرسل صورة الفاتورة وأسماء موادك إلى Google لقراءتها، بلا تكلفة ضمن الحد اليومي. ${SY.on?'المفتاح يُحفظ مع بيانات المحل مشفّراً، فيصل وحده إلى كل جوال مربوط بالمحل':'المفتاح يُحفظ على هذا الجهاز، ويصل وحده إلى جوالات المحل الأخرى إن شغّلت المزامنة بينها'} (ولا يدخل النسخة الاحتياطية).</p>`;
  // بمفتاح البرنامج وحده: الحالة أولاً، وخانة مفتاح خاص مطويّة
  if(!o&&def)return `<p class="ai-st" role="status">${st}</p><details class="ai-more"><summary>استعمال مفتاحك الخاص (اختياري)</summary><p class="mute">مفتاح البرنامج مشترك بين كل من يستعمل البرنامج، فقد ينتهي حدّه اليومي أو توقفه Google. مفتاحك الخاص لك وحدك، ويُستعمل بدلاً منه.</p>${form}</details>${note}`;
  return `${form}<p class="ai-st" role="status">${st}</p>${note}`};
function aiKeyBind(root,after){
  root.addEventListener('click',async e=>{const inp=$('.ai-k',root),st=$('.ai-st',root);
    if(e.target.closest('.ai-del')){if(SY.on&&S.mode==='local'&&!(await ask(`إزالة مفتاح Gemini من كل جوالات المحل؟ ${aiDef()?'تعود القراءة بمفتاح البرنامج.':'تعود قراءة الفواتير إلى المطبوعة وحدها.'}`,'إزالة')))return;
      aiSet(null);localStorage.removeItem('kh:gm');st.textContent='أُزيل المفتاح'+(SY.on?' من كل جوالات المحل':'')+(aiDef()?'، وتعود القراءة بمفتاح البرنامج':'');after&&after(!!aiKey());return}
    const b=e.target.closest('.ai-save');if(!b)return;const k=aiPick(inp.value);
    if(!/^[\w.-]{20,200}$/.test(k)){st.textContent='الصق المفتاح كاملاً كما نسخته';return}
    b.disabled=true;st.textContent='تجربة المفتاح…';
    try{let m=(await aiModels(k,true))[0],note='';
      try{m=(await aiTry(k,{contents:[{role:'user',parts:[{text:'اكتب كلمة واحدة: نعم'}]}]})).model}catch(e){if(!(e.code===429||e.code>=500))throw e;note=e.code===429?' انتهى حد اليوم الآن، فيعمل لاحقاً.':' Gemini مزدحم الآن، فيعمل بعد قليل.'}
      aiSet(k);inp.value='';st.innerHTML=`✓ يعمل (${esc(m)}): تصوير الفاتورة يقرأ الآن المطبوعة وخط اليد${aiWhere()}.${note} <button type="button" class="lnk ai-del">إزالة المفتاح</button>`;after&&after(true)}
    catch(e){st.textContent=e.message||String(e)}finally{b.disabled=false}})}
// الرابط المباشر …/#ai يفتح الإعدادات عند قسم Gemini، وخانة المفتاح جاهزة للصق إن لم يكن مفعّلاً.
// و…/#ai=المفتاح يحفظه بضغطة (لكل جوال في المحل): يُحذف من العنوان فوراً، ويُسأل قبل الحفظ، ويُجرَّب كالملصوق.
// الجوال الذي يفتحه يصير جوال المحل (route في js8-init.js): جديداً كان أو اختير له «ورشة أو زبون»، وإلا ضاع المفتاح خلف شاشة الدور
function aiGo(){const e=$('#ai');if(!e||e.hidden)return;const t=$('.top'),k=$('.ai-k',e),inK=aiPick(ui.aiIn);ui.aiIn='';
  window.scrollTo(0,e.getBoundingClientRect().top+scrollY-(t?t.offsetHeight:0)-10);
  if(inK&&k){const mo=$('.ai-more',e);if(mo)mo.open=true;ask(`حفظ مفتاح Gemini الذي ينتهي بـ«${inK.slice(-4)}»${SY.on?' لكل جوالات المحل':' على هذا الجهاز'} لقراءة الفواتير بخط اليد؟`,'حفظ وتجربة').then(ok=>{if(ok){k.value=inK;$('.ai-save',e).click()}});return}
  if(!aiKey()&&k)k.focus({preventScroll:true})}
function aiPanel(){const el=$('#ai');if(!el)return;if(S.mode==='cloud'){el.hidden=true;return}el.hidden=false;
  const head=on=>on?'✓ تصوير فاتورة المورد يقرؤها بـGemini: المطبوعة والمكتوبة بخط اليد (ويعود إلى القراءة على الجهاز إن تعذّر).':'تصوير الفاتورة يقرأ المطبوعة على الجهاز. لقراءة المكتوبة بخط اليد فعّل Gemini بمفتاح من Google:';
  el.innerHTML=`<h2>قراءة الفواتير بخط اليد</h2><p class="ai-h" style="margin-top:0">${head(!!aiKey())}</p>${aiKeyForm()}`;
  aiKeyBind(el,on=>{const h=$('.ai-h',el);if(h)h.textContent=head(on)})}

/* ---------- الصوت ---------- */
const SC_LANGS=['ar-SY','ar-JO','ar-LB','ar-SA'];
function scMicUi(){if(!SC)return;const b=$('#sc-mic',SC.m);if(!b)return;b.classList.toggle('rec',!!SC.rec);b.textContent=SC.rec?'⏹ إيقاف التسجيل':'🎤 بالصوت'}
function scStop(){if(!SC)return;SC.recOn=false;const R=SC.rec;SC.rec=null;if(R)try{R.abort()}catch(e){}scMicUi()}
function scMic(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const st=$('#sc-st',SC.m),say=s=>{if(st)st.textContent=s};
  if(SC.rec)return scStop();
  if(!SR){say('التسجيل الصوتي غير متاح في هذا المتصفح: اضغط ميكروفون لوحة المفاتيح داخل مربع الكتابة وتكلّم، ثم «أضف للقائمة»');const t=$('#sc-tx',SC.m);t&&t.focus();return}
  let li=Math.max(0,SC_LANGS.indexOf(LS.get('kh:srl','ar-SY'))),auto=false;
  const R=new SR();R.lang=SC_LANGS[li];R.continuous=false;R.interimResults=true;R.maxAlternatives=1;SC.rec=R;SC.recOn=true;SC.recAt=Date.now();
  R.onresult=e=>{let fin='',tmp='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else tmp+=r[0].transcript}
    if(SC)SC.recAt=Date.now();if(tmp)say('🎤 '+tmp);fin=fin.trim();if(!fin||!SC)return;LS.set('kh:srl',R.lang);scRaw(fin);
    const n=scAddRows(scParseText(fin,'voice'),'voice');say(n?`✓ «${fin}» — قل المادة التالية أو اضغط إيقاف`:`لم أفهم مادة في «${fin}»: قل الاسم ثم العدد ثم السعر`)};
  R.onerror=e=>{const er=e.error;if(!SC||SC.rec!==R)return;
    if(er==='language-not-supported'&&li<SC_LANGS.length-1){R.lang=SC_LANGS[++li];return}
    if(er==='no-speech'||er==='aborted')return;
    SC.recOn=false;
    if(er==='not-allowed'||er==='service-not-allowed'){if(auto)say('اضغط 🎤 للمادة التالية');else{say('الميكروفون غير مسموح: اسمح به لهذا البرنامج من إعدادات المتصفح، أو استعمل ميكروفون لوحة المفاتيح في مربع الكتابة');toast('اسمح باستعمال الميكروفون','bad')}}
    else if(er==='network'){say('التعرّف على الصوت يحتاج إنترنت. بدونه استعمل ميكروفون لوحة المفاتيح في مربع الكتابة');toast('التعرّف على الصوت يحتاج إنترنت','bad')}
    else if(er==='audio-capture')say('لم أجد ميكروفوناً يعمل في الجهاز');
    else if(er==='language-not-supported')say('العربية غير متاحة للتعرّف على الصوت في هذا الجهاز: استعمل ميكروفون لوحة المفاتيح في مربع الكتابة');
    else say('توقف التسجيل ('+er+')')};
  R.onend=()=>{if(SC&&SC.recOn&&SC.rec===R&&Date.now()-SC.recAt>60000){scStop();say('توقف التسجيل بعد دقيقة بلا كلام. اضغط 🎤 للمتابعة');return}
    if(SC&&SC.recOn&&SC.rec===R){auto=true;setTimeout(()=>{if(SC&&SC.recOn&&SC.rec===R)try{R.start()}catch(e){scStop()}},150)}
    else if(SC&&SC.rec===R){SC.rec=null;scMicUi()}};
  try{R.start();say('🎤 تكلّم: اسم المادة ثم العدد ثم السعر، مثل «قاطع 16 أمبير عشر قطع بخمسة وعشرين ألف»، وتوقّف لحظة بين المواد')}
  catch(e){SC.rec=null;SC.recOn=false;say('تعذّر بدء التسجيل: '+(e.message||e))}
  scMicUi()}

/* ---------- شاشة المراجعة ---------- */
let SC=null;
const scEdK=()=>ui.view==='sell'&&ui.ed&&['buy','po','bret'].includes(ui.ed.k)?ui.ed.k:'';
function scRaw(t){if(!SC||!String(t).trim())return;const d=$('#sc-rawd',SC.m),p=$('#sc-raw',SC.m);if(!d||!p)return;d.hidden=false;p.textContent+=(p.textContent?'\n— — —\n':'')+String(t).trim()}
function scRowHtml(r,i){const it=r.mid&&M.items[r.mid];
  const opts=`<option value="">➕ مادة جديدة${r.g&&r.g.c?' · '+esc(r.g.c):''}</option>`+r.cands.map(c=>M.items[c.id]?`<option value="${esc(c.id)}"${r.mid===c.id?' selected':''}>✓ ${esc(M.items[c.id].n)}</option>`:'').join('');
  return `<div class="sc-row${r.on?'':' off'}${it?' has':''}" data-i="${i}">
  <div class="sc-r1"><input type="checkbox" data-f="on"${r.on?' checked':''} aria-label="ضمن القائمة"><input data-f="n" value="${esc(r.n)}" aria-label="اسم المادة" autocomplete="off"><button type="button" class="btn ic sm" data-f="x" aria-label="حذف السطر">✕</button></div>
  <div class="sc-r2"><label><small>العدد</small><input data-f="q" inputmode="decimal" value="${plain(r.q)}"></label><label><small>الوحدة</small><input data-f="u" list="sc-ul" value="${esc(r.u)}" autocomplete="off"></label><label><small>سعر الشراء</small><input data-f="p" inputmode="decimal" value="${r.p?plain(r.p):''}" placeholder="0"></label></div>
  <select data-f="m" aria-label="المادة في البرنامج">${opts}</select>${it&&r.us&&![it.u,it.u2].some(x=>x&&norm(x)===norm(r.us))?`<small class="warn sc-src1">قُرئت بـ«${esc(r.us)}» والمادة بـ«${esc(it.u||'قطعة')}»: اكتب العدد بالـ${esc(it.u||'قطعة')}</small>`:''}${r.weak?'<small class="warn sc-src1">⚠️ قراءة غير واضحة: قارنها بالصورة وصحّح الاسم، أو احذف السطر</small>':''}${r.src?`<small class="mute sc-src1">${esc(r.src)}</small>`:''}</div>`}
function scPutRows(R){if(!SC||!R.length)return 0;const box=$('#sc-rows',SC.m);let h='';
  for(const r of R){SC.rows.push(r);h+=scRowHtml(r,SC.rows.length-1)}
  box.insertAdjacentHTML('beforeend',h);scBar();return R.length}
function scAddRows(list,mode){return scPutRows(list.map(L=>scRow(L,mode)))}
const scSel=()=>SC?SC.rows.filter(r=>!r.del&&r.on&&String(r.n).trim()&&num(r.q)>0):[];
function scBar(){if(!SC)return;const b=$('#sc-bar',SC.m);const R=scSel(),nw=R.filter(r=>!r.mid).length,tot=R.reduce((s,r)=>s+num(r.q)*num(r.p),0),k=scEdK();
  if(!SC.rows.some(r=>!r.del)){b.innerHTML='';return}
  const pct=`مفرق ${fq(num(M.set.mr))}٪، جملة ${fq(num(M.set.mw))}٪، ورشات ${fq(num(M.set.mj))}٪`;
  b.innerHTML=`<div class="sc-sum"><span><b class="num">${R.length}</b> ${scMw(R.length)}${nw?` · منها <b class="num">${nw}</b> جديدة`:''}</span><span>المجموع <b class="num">${fmt(tot)}</b></span></div>
  <div class="row">${k?`<button type="button" class="btn pri" data-sc="ed"${R.length?'':' disabled'}>إضافة إلى ${esc(KINDS[k].t)}</button>`:`<button type="button" class="btn pri" data-sc="buy"${R.length?'':' disabled'}>فاتورة شراء بهذه المواد</button><button type="button" class="btn" data-sc="items"${R.length?'':' disabled'}>إضافة إلى المواد فقط</button>`}</div>
  ${nw?`<p class="mute sc-note">المادة الجديدة تُحفظ بسعر الشراء المقروء كلفةً، وأسعار بيعها منه بنسب الربح في الإعدادات (${pct}).</p>`:''}`}
// إنشاء المواد الجديدة (مرة واحدة لكل اسم) ← [{it,q,p,u}]
function scCommit(){const ops=[],made={},out=[],byN={};for(const it of M.itemList)byN[norm(it.n)]=it;const st=num(M.set.round);
  for(const r of scSel()){let it=r.mid&&M.items[r.mid];const p=num(r.p),q=num(r.q),u=String(r.u||'').trim();
    if(!it){const key=norm(r.n);it=made[key]||byN[key];
      if(!it){const mk=x=>p?roundTo(p*(1+num(x)/100),st):0;
        it={id:uid(),n:String(r.n).trim(),c:(r.g&&r.g.c)||'',u:u||'قطعة',u2:'',f2:0,k:'',usd:false,cost:r2(p),pr:mk(M.set.mr),pw:mk(M.set.mw),pj:mk(M.set.mj),q0:0,min:0,del:false,at:Date.now()};
        if(!it.pw)it.pw=it.pr;if(!it.pj)it.pj=it.pw||it.pr;ops.push(['cat',it.id,it]);made[key]=it}}
    out.push({it,q,p,u})}
  return {ops,out,made:Object.values(made)}}
function scLineFor({it,q,p,u}){const two=u&&hasU2(it)&&norm(u)===norm(it.u2);
  if(two){const pp=p||r2(costOf(it)*num(it.f2));return {i:it.id,n:it.n,u:it.u2,f:num(it.f2),q,p:pp,c:pp}}
  const pp=p||costOf(it);return {i:it.id,n:it.n,u:it.u||'',q,p:pp,c:pp}}
function scDo(how){if(!SC)return;const {ops,out,made}=scCommit();if(!out.length)return toast('اختر مادة واحدة على الأقل','bad');
  if(how==='items'){let upd=0;
    if(M.set.upcost!==false)for(const x of out){const it=x.it;if(made.includes(it)||!x.p)continue;const ln=scLineFor(x),pc=ln.p/(num(ln.f)||1);
      if(Math.abs(costOf(it)-pc)>0.009){ops.push(['cat',it.id,{...it,cost:it.usd?r2(pc/(rate()||1)):r2(pc),at:Date.now()}]);upd++}}
    if(ops.length)putMany(ops,true);SC.m.close();
    toast(made.length||upd?`أُضيفت ${made.length} ${scMw(made.length)} جديدة${upd?` وحُدّثت كلفة ${upd}`:''}`:'كل المواد موجودة من قبل');if(ui.view==='items')render();else go('items');return}
  if(ops.length)putMany(ops,true);
  const lines=out.map(x=>scLineFor({...x,it:M.items[x.it.id]||x.it}));SC.m.close();
  if(how==='ed'&&ui.ed){const ed=ui.ed;for(const ln of lines){const j=ed.L.findIndex(l=>l.i===ln.i&&(num(l.f)||1)===(num(ln.f)||1));
      if(j>=0){ed.L[j].q=r3(num(ed.L[j].q)+ln.q);if(!num(ed.L[j].p))ed.L[j].p=ln.p}else ed.L.push(ln)}
    drawLines();const rs=$('#ed-res');if(rs)rs.innerHTML=resHtml();saveDraft();toast(`أُضيفت ${lines.length} ${scMw(lines.length)} إلى ${KINDS[ed.k].t}`);return}
  openEd('buy',{lines})}
const scAiHtml=()=>`<summary>✍️ قراءة الفواتير المكتوبة بخط اليد (Gemini)</summary>${aiKeyForm()}`;
function scAiOpen(msg){const d=SC&&$('#sc-ai',SC.m);if(!d)return;d.innerHTML=scAiHtml();d.hidden=false;d.open=true;$$('details',d).forEach(x=>x.open=true);
  const s=msg&&$('.ai-st',d);if(s)s.textContent='⚠️ '+msg}
function scanSheet(){
  if(SC&&SC.m&&SC.m.isConnected)return;
  const img=S.mode!=='cloud';scIX=null;
  const m=modal('إضافة مواد من فاتورة أو بالصوت',`<div class="row sc-btns">
    ${img?'<label class="btn" id="sc-img">📷 صورة فاتورة<input type="file" accept="image/*" multiple hidden></label>':''}<button type="button" class="btn" id="sc-mic">🎤 بالصوت</button></div>
   <p class="mute sc-st" id="sc-st">${img?(aiKey()?'صوّر فاتورة المورد (مطبوعة أو بخط اليد) أو اختر صورتها، أو ':'صوّر فاتورة المورد المطبوعة أو اختر صورتها، أو '):''}اضغط 🎤 وقل لكل مادة: الاسم ثم العدد ثم السعر.</p>
   ${img?`<details id="sc-ai" class="sc-ai"${aiKey()?' hidden':aiBad(aiOwn())||aiBad(AI_DEF.k)?' open':''}>${scAiHtml()}</details>`:''}
   <details id="sc-picd" class="sc-picd" hidden><summary>📄 صورة الفاتورة <small class="mute">(اضغطها لتكبيرها)</small></summary><div id="sc-pics" class="sc-pics"></div></details>
   <div class="sc-tx"><button type="button" class="lnk" id="sc-aip">📋 نسخ طلب جاهز لـGemini أو DeepSeek</button>
     <textarea id="sc-tx" rows="2" placeholder="أو الصق هنا نص الفاتورة من Gemini أو DeepSeek، أو اكتب مادة في كل سطر، مثل: قاطع 16 أمبير عدد 10 بسعر 25000" aria-label="نص المواد"></textarea><button type="button" class="btn sm" id="sc-add">أضف للقائمة</button></div>
   <div id="sc-rows" class="sc-rows"></div><datalist id="sc-ul">${units().map(u=>`<option value="${esc(u)}">`).join('')}</datalist>
   <details id="sc-rawd" hidden><summary class="mute">النص الذي قُرئ</summary><pre id="sc-raw" class="sc-raw"></pre></details>
   <div class="sc-bar" id="sc-bar"></div>`,{wide:true,onClose:()=>{scStop();if(SC)for(const u of SC.urls)URL.revokeObjectURL(u);SC=null;scIX=null}});
  SC={m,rows:[],busy:0,rec:null,recOn:false,urls:[]};
  $('#sc-pics',m).onclick=e=>{if(e.target.tagName==='IMG')e.currentTarget.classList.toggle('zoom')};
  const ad=$('#sc-ai',m);if(ad)aiKeyBind(ad,on=>{if(!on||!SC)return;ad.hidden=true;const st=$('#sc-st',m);
    if(SC.last)scImages(SC.last,true);else if(st)st.textContent='✓ فُعّلت قراءة خط اليد: صوّر الفاتورة أو اختر صورتها'});
  const fi=$('#sc-img input',m);if(fi)fi.onchange=()=>{const f=[...fi.files];fi.value='';scImages(f)};
  $('#sc-mic',m).onclick=()=>scMic();
  // النص المكتوب أو الملصوق (من Gemini أو DeepSeek): «أضف للقائمة»، أو وحده عند لصق نص فيه مواد
  const addText=quiet=>{const t=$('#sc-tx',m),R=scParseText(t.value,'text').map(L=>scRow(L,'text')),n=scPutRows(R),w=R.filter(r=>r.weak).length;
    if(n){t.value='';$('#sc-st',m).textContent=`أُضيفت ${arN(n,['مادة واحدة','مادتان','مواد','مادة'])} إلى القائمة${w?` (${w===1?'واحدة':w} منها غير واضحة لم تُحدَّد)`:''}: راجع الأسماء والأعداد والأسعار، ثم اختر من الأسفل`}
    else if(t.value.trim()&&!quiet)toast('لم أفهم مادة في النص: اكتب الاسم ثم العدد ثم السعر','bad');return n};
  $('#sc-add',m).onclick=()=>addText();
  $('#sc-tx',m).addEventListener('paste',()=>setTimeout(()=>{const t=$('#sc-tx',m);if(t&&/\n/.test(t.value.trim()))addText(true)},0));
  $('#sc-aip',m).onclick=async()=>{await copy(SC_AIPROMPT);$('#sc-st',m).textContent='نُسخ الطلب: افتح Gemini أو DeepSeek والصقه مع صورة الفاتورة، ثم انسخ جوابه كله والصقه في المربع هنا.'};
  $('#sc-bar',m).onclick=e=>{const b=e.target.closest('[data-sc]');if(b&&!b.disabled)scDo(b.dataset.sc)};
  const rows=$('#sc-rows',m),rowOf=el=>{const d=el.closest('.sc-row');return d?[d,SC.rows[+d.dataset.i]]:[]};
  rows.addEventListener('click',e=>{const x=e.target.closest('[data-f="x"]');if(!x)return;const [d,r]=rowOf(x);if(!r)return;r.del=1;d.remove();scBar()});
  rows.addEventListener('input',e=>{const f=e.target.dataset.f;const [,r]=rowOf(e.target);if(!r)return;
    if(f==='q'||f==='p')r[f]=num(e.target.value);else if(f==='u'||f==='n')r[f]=e.target.value;scBar()});
  rows.addEventListener('change',e=>{const f=e.target.dataset.f;const [d,r]=rowOf(e.target);if(!r)return;
    if(f==='on'){r.on=e.target.checked;d.classList.toggle('off',!r.on)}
    else if(f==='m'){r.mid=e.target.value;if(r.weak){r.weak=false;r.on=true}const it=r.mid&&M.items[r.mid];if(it&&![it.u,it.u2].some(x=>x&&norm(x)===norm(r.u)))r.u=it.u||r.u;
      if(it&&!num(r.p))r.p=costOf(it);d.outerHTML=scRowHtml(r,+d.dataset.i)}
    else if(f==='n'&&String(r.n).trim()){if(r.weak){r.weak=false;r.on=true}const mt=scMatch(r.n);r.cands=mt.cands;if(!mt.cands.some(c=>c.id===r.mid))r.mid=mt.mid;r.g=r.mid?{c:M.items[r.mid].c,u:M.items[r.mid].u}:scGuess(r.n);d.outerHTML=scRowHtml(r,+d.dataset.i)}
    scBar()});
  return m}
