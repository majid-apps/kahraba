// الفاتورة صورة: تُرسم بخط البرنامج وتُرسل بالمشاركة (واتساب)، أو تُنزَّل إن لم تتوفر المشاركة
const {chromium}=require('playwright');const {harness,D}=require('./h.js');const http=require('http'),fs=require('fs'),path=require('path');const {execSync}=require('child_process');
(async()=>{harness();const SRV=D+'test/srv30';execSync(`rm -rf ${SRV} && cp -r ${D}pwa ${SRV} && cp ${D}test/harness.html ${SRV}/h.html`);
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,s)=>{const f=path.join(SRV,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(SRV)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
  s.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});s.end(fs.readFileSync(f))});await new Promise(r=>srv.listen(8767,r));
const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
async function dev(o={}){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',acceptDownloads:true});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(share=>{localStorage.setItem('kh:role','"shop"');localStorage.setItem('kh:news','99');
    if(share){navigator.canShare=d=>!!(d&&d.files&&d.files.length);navigator.share=async d=>{window.__shared=d.files.map(f=>({name:f.name,type:f.type,size:f.size}));window.__file=d.files[0]}}
    else{delete Navigator.prototype.share;delete Navigator.prototype.canShare}},!!o.share);
  await p.goto(o.url||'http://127.0.0.1:8767/h.html');await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');return p}
const seed=()=>{const d=__T.dstr(),now=Date.now();const it=(id,n,u,pr)=>['cat',id,{id,n,c:'قواطع',u,k:'',usd:false,cost:pr*0.7,pr,pw:pr,pj:pr,q0:50,min:0,del:false,at:1}];
  __T.putMany([it('A','قاطع ثنائي 16 أمبير شنايدر','قطعة',15000),it('B','كبل نحاسي 2.5 مم','متر',2600),it('C','لمبة ليد 12 واط','قطعة',3000),
    ['ppl','C1',{id:'C1',n:'أبو أحمد للتمديدات',ty:'w',lv:'j',ph:'0933123456',addr:'',note:'',b0:0,del:false,at:1}],
    ['meta','name','الياسين للمشاريع والصيانة الكهربائية المنزلية'],['meta','phone','0966650956'],['meta','addr','حماة — شارع العلمين'],['meta','foot','شكراً لتعاملكم معنا']]);
  const L=[{i:'A',n:'قاطع ثنائي 16 أمبير شنايدر',u:'قطعة',q:2,p:15000,c:10500},{i:'B',n:'كبل نحاسي 2.5 مم',u:'متر',q:35,p:2600,c:1820},{i:'C',n:'لمبة ليد 12 واط',u:'قطعة',q:6,p:3000,c:2100}];
  __T.put('days','S1',{id:'S1',k:'sale',no:17,d:d+' 11:20',doc:d,pid:'C1',jid:null,lv:'j',L,disc:1000,tot:138000,paid:100000,pm:'cash',note:'التسليم غداً صباحاً',void:false,at:now},d)};
const imgInfo=p=>p.evaluate(async()=>{const f=window.__file;if(!f)return null;const u=URL.createObjectURL(f);const im=new Image();im.src=u;await im.decode();
  const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height).data;let dark=0;for(let i=0;i<d.length;i+=4*7)if(d[i]<100&&d[i+1]<100&&d[i+2]<100)dark++;
  const top=x.getImageData(0,0,c.width,4).data;let white=true;for(let i=0;i<top.length;i+=4)if(top[i]<250){white=false;break}
  return {w:im.naturalWidth,h:im.naturalHeight,dark:dark>2000,white}});
const showPng=async(p,file)=>{await p.evaluate(()=>{const u=URL.createObjectURL(window.__file);document.body.innerHTML=`<img id="sh" src="${u}" style="width:390px;display:block">`;document.body.style.background='#ccc'});
  await p.waitForFunction(()=>document.querySelector('#sh').complete);await p.locator('#sh').screenshot({path:file})};

// 1) الفاتورة: زر «إرسال كصورة» يرسل PNG بالمشاركة
const A=await dev({share:true});await A.evaluate(seed);await A.waitForTimeout(200);
await A.evaluate(()=>__T.showTx('S1'));
chk('invoice window has the image button next to WhatsApp',await A.$$eval('#modals .row .btn',a=>a.map(e=>e.textContent.trim()).slice(0,3)),['واتساب','إرسال كصورة','نسخ']);
await A.click('#modals [data-act=shareImg]');await A.waitForFunction(()=>window.__shared,null,{timeout:15000});
chk('shared one PNG named after the invoice',await A.evaluate(()=>window.__shared.map(f=>[f.name,f.type,f.size>20000])),[['فاتورة بيع-17.png','image/png',true]]);
chk('invoice window stays open',await A.$$eval('#modals .mback',a=>a.length),1);
const i1=await imgInfo(A);chk('image is 840 px wide, tall enough, white with dark text',[i1.w,i1.h>900,i1.dark,i1.white],[840,true,true,true]);
chk('app font embedded in the image',await A.evaluate(async()=>{const css=await __T.IMG.ff;return [css.split('@font-face').length-1,/data:font\/woff2;base64,/.test(css),[...document.fonts].filter(f=>f.family==='KhR'&&f.status==='loaded').length]}),[4,true,4]);
// العرض نفسه مرتين = الصورة نفسها (لا خلط في الخط بين أول رسم وثانيه)
chk('same invoice gives the same image size',await A.evaluate(async()=>{const s=__T.ui.share;const c=await __T.imgCanvas(s.inner);return [c.width,c.height]}),[i1.w,i1.h]);
await showPng(A,'test/t30-invoice.png');

// 2) كشف حساب (نافذة المشاركة العامة) فيه الزر نفسه
await A.goto('http://127.0.0.1:8767/h.html');await A.waitForFunction(()=>window.__T&&__T.S.mode==='local');await A.evaluate(()=>{window.__shared=null;window.__file=null;__T.stmtShare('C1')});
chk('statement window has the image button',!!(await A.$('#modals [data-act=shareImg]')),true);
await A.click('#modals [data-act=shareImg]');await A.waitForFunction(()=>window.__shared);
chk('statement image shared',await A.evaluate(()=>window.__shared.map(f=>[f.name,f.type])),[['كشف-حساب-أبو أحمد للتمديدات.png','image/png']]);
chk('statement image is wider (5 columns): 1040 px',(await imgInfo(A)).w,1040);
await showPng(A,'test/t30-statement.png');

// 3) فاتورة طويلة: 120 سطراً تبقى صورة واحدة بعرض مقروء
await A.goto('http://127.0.0.1:8767/h.html');await A.waitForFunction(()=>window.__T&&__T.S.mode==='local');
chk('long invoice: one image, width kept, height capped',await A.evaluate(async()=>{const d=__T.dstr();const L=Array.from({length:120},(_,i)=>({i:'C',n:'لمبة ليد 12 واط نوع '+(i+1),u:'قطعة',q:1,p:3000,c:2100}));
  __T.put('days','S2',{id:'S2',k:'sale',no:18,d:d+' 12:00',doc:d,pid:'C1',jid:null,lv:'j',L,disc:0,tot:360000,paid:0,pm:'cash',note:'',void:false,at:Date.now()},d);
  __T.showTx('S2');const c=await __T.imgCanvas(__T.ui.share.inner);return [c.width<=840,c.height<=16000,c.height>4000]}),[true,true,true]);

// 4) بلا مشاركة (حاسوب): تُنزَّل الصورة
const B=await dev({share:false});await B.evaluate(seed);await B.waitForTimeout(200);await B.evaluate(()=>__T.showTx('S1'));
const [dl]=await Promise.all([B.waitForEvent('download',{timeout:15000}),B.click('#modals [data-act=shareImg]')]);
chk('no share: the image is downloaded',dl.suggestedFilename(),'فاتورة بيع-17.png');

// 5) بلا ملف الخط (نسخة Claude): تُرسم بخط الجهاز ولا خطأ
const C=await dev({share:true,url:'file://'+D+'test/harness.html'});await C.evaluate(seed);await C.waitForTimeout(200);await C.evaluate(()=>__T.showTx('S1'));
await C.click('#modals [data-act=shareImg]');await C.waitForFunction(()=>window.__shared);
chk('without the font file: still an image, system font',[await C.evaluate(async()=>await __T.IMG.ff),(await imgInfo(C)).w],['',840]);

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close();srv.close();execSync(`rm -rf ${SRV}`)})().catch(e=>{console.error('ERROR',e);process.exit(1)});
