// تحليل نص الفاتورة والصوت إلى مواد (بلا شبكة): أعداد بالكلمات، علامات السعر والعدد، الفاتورة المطبوعة، المطابقة مع المواد
const {chromium}=require('playwright');const {harness}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));
await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
// مواد: القائمة الجاهزة + مادة بكلفة معروفة + مادة بوحدة أكبر
await p.evaluate(()=>{const ops=[];let n=0;const at=Date.now();
  for(const [c,u,names,u2,f2] of __T.STARTER)for(const nm of names.split(';')){const id='s'+(n++);ops.push(['cat',id,{id,n:nm,c,u,u2:u2||'',f2:f2||0,k:'',usd:false,cost:0,pr:0,pw:0,pj:0,q0:0,min:0,del:false,at}])}
  ops.push(['cat','kc1',{id:'kc1',n:'كونتاكتور 40 أمبير',c:'لوحات وعدادات',u:'قطعة',k:'',usd:false,cost:90000,pr:110000,pw:100000,pj:105000,q0:0,min:0,del:false,at}]);
  __T.putMany(ops,true)});
const grp=s=>p.evaluate(s=>__T.scGroup(__T.scAtoms(s)).filter(a=>a.k==='N').map(a=>a.v),s);
for(const [s,v] of [['خمسة وعشرين ألف',[25000]],['مية وخمسين ألف',[150000]],['ألف وخمسمية',[1500]],['مليون وميتين ألف',[1200000]],['تلت تلاف',[3000]],
  ['عشرين ونص',[20.5]],['خمسطعش',[15]],['ستة عشر',[16]],['25 ألف',[25000]],['1000 و 500',[1500]],['5 وعشرة',[5,10]],['اتنين ونص',[2.5]],['ألف ونص',[1500]],
  ['تسعمية وخمسين',[950]],['ميتين وخمسين ألف',[250000]],['خمس مية',[500]],['أحد عشر',[11]],['25.000',[25000]],['1,250,000',[1250000]],['2,5',[2.5]],['25 000',[25000]],['٣٥٠٠',[3500]]])
  chk('num '+s,await grp(s),v);
// النص كاملاً → صفوف المراجعة (n,q,u,p,mid)
const rows=(t,mode)=>p.evaluate(([t,mode])=>__T.scParseText(t,mode).map(L=>{const r=__T.scRow(L,mode);return [r.n,r.q,r.u,r.p,r.mid?__T.M.items[r.mid].n:'',r.on]}),[t,mode]);
const one=async(name,t,mode,exp)=>{const a=await rows(t,mode);chk(name,a,exp)};
await one('v1 marker words','قاطع 16 أمبير عدد 10 بسعر 25000','voice',[['قاطع 16 أمبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true]]);
await one('v2 all words','عشر قطع قاطع ستة عشر أمبير سعر القطعة خمسة وعشرين ألف','voice',[['قاطع 16 أمبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true]]);
await one('v3 two items with و','خمس قواطع وعشر بريزات','voice',[['قواطع',5,'قطعة',0,'',true],['بريزات',10,'قطعة',0,'',true]]);
await one('v4 dual + spec from list','مترين شريط اتنين ونص','voice',[['شريط 2.5',2,'متر',0,'شريط 2.5 مم',true]]);
await one('v5 per-piece price','لمبة ليد 12 واط 20 حبة الحبة بـ 3500','voice',[['لمبة ليد 12 واط',20,'قطعة',3500,'لمبة ليد 12 واط',true]]);
await one('v6 cable spec + meters','كبل 3×2.5 50 متر بسعر 4000','text',[['كبل 3×2.5',50,'متر',4000,'كبل 3×2.5',true]]);
await one('v7 q×p (two 32A breakers: no guess)','5 × 25000 قاطع 32 أمبير','text',[['قاطع 32 أمبير',5,'قطعة',25000,'',true]]);
chk('v7 candidates offered',await p.evaluate(()=>__T.scMatch('قاطع 32 أمبير').cands.map(c=>__T.M.items[c.id].n).slice(0,2).sort()),['قاطع 1 فاز 32 أمبير','قاطع 3 فاز 32 أمبير']);
await one('v8 two items no numbers between','بريزة 5 و مفتاح 3','voice',[['بريزة',5,'قطعة',0,'',true],['مفتاح',3,'قطعة',0,'',true]]);
await one('v9 price in words','فيش عادي بألف وخمسمية','voice',[['فيش عادي',1,'قطعة',1500,'فيش عادي',true]]);
await one('v10 unit word in name','علبة توزيع صغيرة 10 قطع ب 2000','text',[['علبة توزيع صغيرة',10,'قطعة',2000,'علبة توزيع (جنكشن) صغيرة',true]]);
await one('v11 roll of cable','لفة شريط 1.5 بسعر 150000','voice',[['شريط 1.5',1,'لفة',150000,'شريط 1.5 مم',true]]);
await one('v12 per meter','ميتين متر كبل 2×1.5 بخمسمية للمتر','voice',[['كبل 2×1.5',200,'متر',500,'كبل مرن 2×1.5',true]]);
await one('v13 arabic digits','قاطع ثلاث فاز ٦٣ أمبير ٢ قطعة بـ ٨٥٠٠٠','text',[['قاطع 3 فاز 63 أمبير',2,'قطعة',85000,'قاطع 3 فاز 63 أمبير',true]]);
await one('v14 بعدها splits','قاطع 16 خمس قطع بعدها بريزة شوكو عشرة','voice',[['قاطع 16',5,'قطعة',0,'قاطع 1 فاز 16 أمبير',true],['بريزة شوكو',10,'قطعة',0,'بريزة أرضي (شوكو)',true]]);
await one('v15 known cost decides','كونتاكتور 40 أمبير 3 95000','voice',[['كونتاكتور 40 أمبير',3,'قطعة',95000,'كونتاكتور 40 أمبير',true]]);
await one('v16 single small number = qty','كونتاكتور 40 أمبير 4','voice',[['كونتاكتور 40 أمبير',4,'قطعة',0,'كونتاكتور 40 أمبير',true]]);
await one('v17 single number near cost = price','كونتاكتور 40 أمبير 92000','voice',[['كونتاكتور 40 أمبير',1,'قطعة',92000,'كونتاكتور 40 أمبير',true]]);
await one('v18 meter and a half','شريط 2.5 مم متر ونص','voice',[['شريط 2.5 مم',1.5,'متر',0,'شريط 2.5 مم',true]]);
await one('v19 filler + total','أضف بريزة مزدوجة عدد 4 المجموع 12000','voice',[['بريزة مزدوجة',4,'قطعة',3000,'بريزة مزدوجة',true]]);
await one('v20 new item, name kept','محوّل ستلايت هيونداي 3 بسعر 12000','voice',[['محوّل ستلايت هيونداي',3,'قطعة',12000,'',true]]);
await one('v21 وصلة name not cut','وصلة تمديد 5 م 2 بسعر 20000','text',[['وصلة تمديد 5 م',2,'قطعة',20000,'وصلة تمديد 5 م',true]]);
await one('v22 18 آذار untouched? no: just a name','مفتاح مفرد 12','voice',[['مفتاح مفرد',12,'قطعة',0,'مفتاح مفرد',true]]);
await one('v23 asr style','قاطع 16 امبير 10 قطع بسعر 25 الف','voice',[['قاطع 16 امبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true]]);
await one('v24 currency = price','بريزة شوكو 25000 ليرة','voice',[['بريزة شوكو',1,'قطعة',25000,'بريزة أرضي (شوكو)',true]]);
await one('v25 hundred meters in words','كبل 3×2.5 مية متر','voice',[['كبل 3×2.5',100,'متر',0,'كبل 3×2.5',true]]);
await one('v26 unit at the end','لمبة ليد 20 واط كرتونة','voice',[['لمبة ليد 20 واط',1,'قطعة',0,'لمبة ليد 20 واط',true]]);
await one('v27 rolls first','5 لفات شريط 2.5','voice',[['شريط 2.5',5,'لفة',0,'شريط 2.5 مم',true]]);
await one('v28 new small price','قاطع 16 ب25','voice',[['قاطع 16',1,'قطعة',25,'قاطع 1 فاز 16 أمبير',true]]);
await one('v29 several lines typed','بريزة مزدوجة 10 2500\nمفتاح مزدوج 6 3000\n\nديمر 2 15000','text',[['بريزة مزدوجة',10,'قطعة',2500,'بريزة مزدوجة',true],['مفتاح مزدوج',6,'قطعة',3000,'مفتاح مزدوج',true],['ديمر',2,'قطعة',15000,'ديمر (منظم إضاءة)',true]]);
// فاتورة مطبوعة (نص القارئ)
const ocr=`مؤسسة النور للأدوات الكهربائية
حماة - شارع 15 آذار - هاتف 0933123456
فاتورة مبيع رقم 125    التاريخ 12/12/2026
م البيان الوحدة الكمية السعر المجموع
1 قاطع 16 أمبير قطعة 10 25,000 250,000
250,000 25,000 10 قطعة قاطع 20 أمبير 2
3 بريزة شوكو 20 3.500 70.000
4 كبل 3×2.5 متر 100 4,000 400,000
5 لمبة ليد 9 واط
50 1,500 75,000
6 شاسيه مفرد 30 1.000 30.000
المجموع 1,075,000
الحساب السابق 500,000 المدفوع 1,000,000 الباقي 575,000
شكراً لتعاملكم`;
await one('ocr invoice',ocr,'ocr',[['قاطع 16 أمبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true],['قاطع 20 أمبير',10,'قطعة',25000,'قاطع 1 فاز 20 أمبير',true],
  ['بريزة شوكو',20,'قطعة',3500,'بريزة أرضي (شوكو)',true],['كبل 3×2.5',100,'متر',4000,'كبل 3×2.5',true],['لمبة ليد 9 واط',50,'قطعة',1500,'لمبة ليد 9 واط',true],['شاسيه مفرد',30,'قطعة',1000,'شاسيه مفرد',true]]);
await one('ocr address line dimmed or skipped','حماة شارع العلمين 15','ocr',[]);
// الكلمات بأخطاء قراءة بسيطة تُطابق (فاطع ← قاطع)
await one('ocr typo match','1 فاطع 25 أمبير قطعة 4 26,000 104,000','ocr',[['فاطع 25 أمبير',4,'قطعة',26000,'قاطع 1 فاز 25 أمبير',true]]);
// السعر والمجموع ملتصقان بلا فواصل (يُفصلان بالعدد في السطر)
await one('ocr glued without separators','1 قاطع 16 أمبير قطعة 10 25000250000\n2 بريزة مزدوجة قطعة 20 350070000','ocr',[['قاطع 16 أمبير',10,'قطعة',25000,'قاطع 1 فاز 16 أمبير',true],['بريزة مزدوجة',20,'قطعة',3500,'بريزة مزدوجة',true]]);
chk('ocr zeros are not a total',await p.evaluate(()=>__T.scParseText('0. 0... 1 و قاطم','ocr').map(L=>L.tri)),[false]);
await one('ocr phones still dropped','مفتاح مزدوج 6 3000 963933123456','ocr',[['مفتاح مزدوج',6,'قطعة',3000,'مفتاح مزدوج',true]]);
// ثقة القارئ: سطر غير واضح بلا مادة مطابقة لا يُحدَّد، والمطابق يبقى محدداً
const weakOf=(t,c)=>p.evaluate(([t,c])=>__T.scParseText(t,'ocr',[c]).map(L=>{const r=__T.scRow(L,'ocr');return [r.n,r.p,!!r.weak,r.on]}),[t,c]);
chk('low confidence new item: weak, unchecked',await weakOf('محوّل ستلايت هيونداي 3 12000 36000',55),[['محوّل ستلايت هيونداي',12000,true,false]]);
chk('high confidence new item: checked',await weakOf('محوّل ستلايت هيونداي 3 12000 36000',91),[['محوّل ستلايت هيونداي',12000,false,true]]);
chk('low confidence but matched item: checked',await weakOf('بريزة مزدوجة 20 3500 70000',60),[['بريزة مزدوجة',3500,false,true]]);
chk('absurd price: weak',await weakOf('محوّل ستلايت 3 900000000',95).then(a=>a.map(x=>[x[2],x[3]])),[[true,false]]);
chk('no conf (typed text): never weak',await p.evaluate(()=>__T.scParseText('محوّل ستلايت 3 12000','text').map(L=>!!__T.scRow(L,'text').weak)),[false]);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close()})();
