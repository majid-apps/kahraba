/* ---------- أدوات عامة ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>ESC[c]);
const toLat=s=>String(s??'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);
const num=v=>{if(typeof v==='number')return isFinite(v)?v:0;let s=toLat(v).replace(/[٬\s]/g,'').replace(/٫/g,'.').replace(/،/g,',');
  if((s.match(/\./g)||[]).length>1)s=s.replace(/\./g,'');
  if(s.includes(','))s=/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)||s.includes('.')||!/^-?\d+,\d{1,2}$/.test(s)?s.replace(/,/g,''):s.replace(',','.');
  const n=parseFloat(s);return isFinite(n)?n:0};
const r2=n=>Math.round((+n||0)*100)/100;
const r3=n=>Math.round((+n||0)*1000)/1000;
const NF=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const QF=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const fmt=n=>NF.format(r2(n));
const fq=n=>QF.format(r3(n));
const plain=n=>String(r3(n));
const bq=l=>num(l.q)*(num(l.f)||1);
const pad=n=>String(n).padStart(2,'0');
const dstr=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const tstr=(d=new Date())=>`${dstr(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const pdate=s=>{const [y,m,d]=String(s).slice(0,10).split('-').map(Number);return new Date(y||2000,(m||1)-1,d||1)};
const addDays=(s,n)=>{const x=pdate(s);x.setDate(x.getDate()+n);return dstr(x)};
const fdate=s=>{s=String(s??'');if(!s||s.length<10||s[0]==='0'||s[0]==='9')return '';const [y,m,d]=s.slice(0,10).split('-');return `${+d}/${+m}/${y}`};
const ftime=s=>s&&s.length>10?s.slice(11,16):'';
const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const h32=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const norm=s=>toLat(s).toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}};
const short=v=>{const a=Math.abs(v);return a>=1e6?(v/1e6).toFixed(a>=1e7?0:1)+'م':a>=1e3?Math.round(v/1e3)+'أ':String(Math.round(v))};
// رسائل الواتساب الموجهة إلى رقم المحل القديم تذهب إلى رقمه الثاني (طلب 26/12)، ولو كان القديم محفوظاً في رابط أو جهاز
const WA_MOVED={'963966650956':'963933096032'};
const waNum=ph=>{let d=toLat(ph).replace(/\D/g,'');if(!d)return '';if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0'))d='963'+d.slice(1);else if(d.length===9&&d[0]==='9')d='963'+d;return WA_MOVED[d]||d};

/* ---------- الثوابت ---------- */
const KINDS={
  sale:{t:'فاتورة بيع',s:-1,pt:'c',pay:1,lines:1},
  sret:{t:'مرتجع بيع',s:1,pt:'c',pay:1,lines:1},
  issue:{t:'صرف مواد لورشة',s:-1,pt:'w',pay:1,lines:1,job:1},
  wret:{t:'إرجاع زوائد من ورشة',s:1,pt:'w',pay:1,lines:1,job:1},
  buy:{t:'فاتورة شراء',s:1,pt:'s',pay:1,lines:1},
  bret:{t:'مرتجع شراء',s:-1,pt:'s',pay:1,lines:1},
  quote:{t:'عرض سعر',s:0,pt:'c',lines:1},
  po:{t:'طلبية من مورد',s:0,pt:'s',lines:1},
  adj:{t:'جرد وتسوية مخزون',s:1,lines:1},
  rcpt:{t:'سند قبض',s:0},
  pay:{t:'سند دفع',s:0},
  exp:{t:'مصروف',s:0},
  cash:{t:'حركة صندوق',s:0}
};
const LV={r:'مفرق',w:'جملة',j:'ورشات'};
const LVF={r:'pr',w:'pw',j:'pj'};
const PT={c:'زبون',w:'ورشة',s:'مورد'};
const PM={cash:'نقداً',bank:'تحويل / محفظة',disc:'خصم'};
const JOBK=['بيت','شقة','محل','متجر','مكتب','بناء كامل','أخرى'];
const DEF={name:'الياسين للمشاريع والصيانة الكهربائية المنزلية',tag:'تمديدات كهربائية · صيانة · أدوات كهربائية منزلية',phone:'0966650956',addr:'',foot:'شكراً لتعاملكم معنا',cur:'ل.س',rate:0,round:0,paper:'80',cash0:0,bank0:0,upcost:true,lastBk:'',mr:30,mw:15,mj:20,
  cats:['قواطع','برايز ومفاتيح','شاسيهات وعلب','أسلاك وكابلات (شريط)','بواري وتمديدات','إنارة وليدات','لمبات طاقة','فيش ووصلات','لوحات وعدادات','طاقة شمسية وبطاريات','لوازم وعدد','أخرى'],
  units:['قطعة','متر','لفة','علبة','كرتونة','طقم','دزينة','كغ'],
  expc:['إيجار','كهرباء وماء','رواتب وأجور','نقل وتحميل','صيانة','ضيافة','أخرى']};
const STARTER=[
['قواطع','قطعة','قاطع 1 فاز 6 أمبير;قاطع 1 فاز 10 أمبير;قاطع 1 فاز 16 أمبير;قاطع 1 فاز 20 أمبير;قاطع 1 فاز 25 أمبير;قاطع 1 فاز 32 أمبير;قاطع 1 فاز 40 أمبير;قاطع 1 فاز 63 أمبير;قاطع 2 فاز 40 أمبير;قاطع 2 فاز 63 أمبير;قاطع 3 فاز 32 أمبير;قاطع 3 فاز 63 أمبير;قاطع 3 فاز 100 أمبير;قاطع تفاضلي 40 أمبير;قاطع تفاضلي 63 أمبير;حامي جهد (حماية فولت)'],
['برايز ومفاتيح','قطعة','بريزة عادية;بريزة أرضي (شوكو);بريزة مزدوجة;بريزة مع مفتاح;بريزة 20 أمبير للسخان;مفتاح مفرد;مفتاح مزدوج;مفتاح ثلاثي;مفتاح درج (ذهاب وإياب);مفتاح جرس;مفتاح سخان مع لمبة;ديمر (منظم إضاءة);بريزة تلفون;بريزة إنترنت;بريزة ستلايت;بريزة USB;غطاء أعمى'],
['شاسيهات وعلب','قطعة','شاسيه مفرد;شاسيه مزدوج;شاسيه ثلاثي;علبة توزيع (جنكشن) صغيرة;علبة توزيع (جنكشن) كبيرة;علبة قواطع 4 خط;علبة قواطع 8 خط;علبة قواطع 12 خط;علبة قواطع 24 خط;علبة خارجية مقاومة للماء'],
['أسلاك وكابلات (شريط)','متر','شريط 1 مم;شريط 1.5 مم;شريط 2.5 مم;شريط 4 مم;شريط 6 مم;شريط 10 مم;شريط 16 مم;كبل مرن 2×1.5;كبل مرن 2×2.5;كبل 3×2.5;كبل 4×6;كبل ستلايت;كبل إنترنت Cat6;كبل تلفون;شريط مجدول للتأريض','لفة',100],
['بواري وتمديدات','قطعة','بوري 16 مم (قضيب);بوري 20 مم (قضيب);بوري 25 مم (قضيب);كوع بوري 16;كوع بوري 20;وصلة بوري 16;وصلة بوري 20;كلبس بوري 16;كلبس بوري 20'],
['بواري وتمديدات','متر','خرطوم فليكس 16 مم;خرطوم فليكس 20 مم;مجرى بلاستيك (ترانك) صغير;مجرى بلاستيك (ترانك) كبير'],
['إنارة وليدات','قطعة','لمبة ليد 9 واط;لمبة ليد 12 واط;لمبة ليد 15 واط;لمبة ليد 20 واط;لمبة ليد 30 واط;لمبة ليد 50 واط;سبوت ليد 7 واط;سبوت ليد 12 واط;بانل ليد 60×60;نيون ليد 120 سم;نيون ليد 60 سم;بروجكتور ليد 50 واط;بروجكتور ليد 100 واط;بروجكتور ليد 200 واط;لمبة ليد 12 فولت (للبطارية);لمبة شحن;قاعدة لمبة (دواية);ثريا / نجفة'],
['إنارة وليدات','متر','شريط ليد 12 فولت;شريط ليد 220 فولت'],
['لمبات طاقة','قطعة','لمبة طاقة 20 واط;لمبة طاقة 25 واط;لمبة طاقة 45 واط;لمبة طاقة 65 واط;لمبة طاقة 85 واط'],
['فيش ووصلات','قطعة','فيش عادي;فيش أرضي (شوكو);فيش 3 رجل;مشترك (موزع) 3 مخارج;مشترك (موزع) 4 مخارج;مشترك (موزع) 6 مخارج;وصلة تمديد 3 م;وصلة تمديد 5 م;وصلة تمديد 10 م;محوّل فيش (تحويلة);فيش T'],
['لوحات وعدادات','قطعة','عداد كهرباء 1 فاز;عداد كهرباء 3 فاز;كونتاكتور 25 أمبير;مؤقت (تايمر);سكة قواطع (DIN);بار نحاس للأرضي;مبدّل أوتوماتيك (أمبيرات / دولة);مبدّل يدوي'],
['طاقة شمسية وبطاريات','قطعة','لوح شمسي 450 واط;لوح شمسي 550 واط;بطارية جل 100 أمبير;بطارية جل 200 أمبير;بطارية ليثيوم 100 أمبير;بطارية ليثيوم 200 أمبير;إنفرتر 1 كيلو;إنفرتر 3 كيلو;إنفرتر 5 كيلو;منظم شحن 30 أمبير;منظم شحن 60 أمبير;قاطع DC;فيش MC4;شاحن بطارية;حامل ألواح'],
['طاقة شمسية وبطاريات','متر','كبل طاقة شمسية 4 مم;كبل طاقة شمسية 6 مم;كبل بطارية 16 مم;كبل بطارية 25 مم'],
['لوازم وعدد','قطعة','لاصق كهرباء (تيب);كلمنت (ترمينال) 12 خط;كلبس كبل (كيس);رباط بلاستيك (كيس);فيشر وبراغي (كيس);جاكيت شريط;مفك فحص;براغي شاسيه (كيس)']
];

/* ---------- الحالة ---------- */
let M={items:{},parties:{},jobs:{},tx:{},set:{...DEF}};
const ui={view:'home',ed:null,f:{},job:null,party:null,live:null,after:null,back:null,share:null,keep:false};
const CAP={dl:Promise.resolve(null),desk:Promise.resolve(null)};
const arrOf=v=>Array.isArray(v)?v:typeof v==='string'?v.split('\n').map(x=>x.trim()).filter(Boolean):[];
const cur=()=>M.set.cur||'ل.س';
const cats=()=>{const s=new Set(arrOf(M.set.cats));for(const it of M.itemList||[])if(it.c)s.add(it.c);return [...s]};
const units=()=>arrOf(M.set.units);
const expc=()=>arrOf(M.set.expc);
const rate=()=>num(M.set.rate);
function conv(it,v){v=num(v);if(!it||!it.usd)return v;const x=v*(rate()||1);const st=num(M.set.round);return st>0?Math.round(x/st)*st:r2(x)}
const priceOf=(it,lv)=>conv(it,num(it[LVF[lv]||'pr'])||num(it.pr));
const priceOf2=(it,lv)=>{const v=num(it[(LVF[lv]||'pr')+'2']);return v?conv(it,v):r2(priceOf(it,lv)*(num(it.f2)||1))};
const hasU2=it=>!!(it&&it.u2&&num(it.f2)>1);
const costOf=it=>it&&it.usd?r2(num(it.cost)*(rate()||1)):num(it&&it.cost);
const roundTo=(v,st)=>st>0?Math.round(v/st)*st:r2(v);
