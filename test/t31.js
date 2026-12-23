// الطباعة على طابعة حرارية بالبلوتوث: طابعة BLE وهمية تسجّل ما يصلها، والتحقق من أوامر ESC/POS والدفعات والأعطال
const {chromium}=require('playwright');const {harness,D}=require('./h.js');const http=require('http'),fs=require('fs'),path=require('path');const {execSync}=require('child_process');
// عبر http لا file://: التخزين المحلي لصفحة file:// قد يضيع عند إعادة التحميل في المتصفح الآلي
(async()=>{harness();const SRV=D+'test/srv31';execSync(`rm -rf ${SRV} && cp -r ${D}pwa ${SRV} && cp ${D}test/harness.html ${SRV}/h.html`);
const srv=http.createServer((q,s)=>{const f=path.join(SRV,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(SRV)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
  s.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.woff2')?'font/woff2':'application/octet-stream'});s.end(fs.readFileSync(f))});await new Promise(r=>srv.listen(8768,r));
const U='http://127.0.0.1:8768/h.html';const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
async function dev(o={}){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(o=>{localStorage.setItem('kh:role','"shop"');localStorage.setItem('kh:news','99');if(o.cfg)localStorage.setItem('kh:bt',JSON.stringify(o.cfg));
    if(o.none)return;
    const B=window.__bt={writes:[],req:0,connects:0,q:null,fail180:!!o.fail180,cancel:false,known:!!o.known};
    const rec=v=>{const u=v instanceof Uint8Array?v:new Uint8Array(v.buffer||v);return Array.from(u)};
    const ch={uuid:'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f',properties:o.props||{write:true,writeWithoutResponse:true},
      writeValueWithResponse:async v=>{if(B.fail180&&v.length>20)throw new DOMException('GATT operation failed for unknown reason.','NetworkError');B.writes.push(rec(v))},
      writeValueWithoutResponse:async v=>{B.writes.push(rec(v))}};
    const svc={uuid:o.svc||'e7810a71-73ae-499d-8c15-faa9aef0c3f2',getCharacteristics:async()=>o.nochar?[{uuid:'x',properties:{read:true,notify:true}}]:[{uuid:'y',properties:{read:true}},ch]};
    const d={id:'DEV1',name:'MPT-II',gatt:{connected:false,async connect(){B.connects++;this.connected=true;return {getPrimaryServices:async()=>[{uuid:'0000180a-0000-1000-8000-00805f9b34fb',getCharacteristics:async()=>[]},svc]}},disconnect(){this.connected=false}}};
    Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{requestDevice:async q=>{B.req++;B.q=q;if(B.cancel)throw new DOMException('User cancelled the requestDevice() chooser.','NotFoundError');return d},
      getAvailability:async()=>true,getDevices:async()=>B.known?[d]:[]}})},o);
  await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
  await p.evaluate(()=>{const d=__T.dstr(),now=Date.now();__T.putMany([['cat','A',{id:'A',n:'قاطع ثنائي 16 أمبير',c:'قواطع',u:'قطعة',k:'',usd:false,cost:10000,pr:15000,pw:15000,pj:15000,q0:50,min:0,del:false,at:1}],
    ['ppl','C1',{id:'C1',n:'أبو أحمد',ty:'c',lv:'',ph:'0933123456',addr:'',note:'',b0:0,del:false,at:1}]]);
    __T.put('days','S1',{id:'S1',k:'sale',no:5,d:d+' 10:00',doc:d,pid:'C1',jid:null,lv:'r',L:[{i:'A',n:'قاطع ثنائي 16 أمبير',u:'قطعة',q:2,p:15000,c:10000}],disc:0,tot:30000,paid:30000,pm:'cash',note:'',void:false,at:now},d)});
  await p.waitForTimeout(150);return p}
const W=(p,ms)=>p.waitForTimeout(ms);
const bytes=p=>p.evaluate(()=>__bt.writes.flat());
const toastTxt=p=>p.evaluate(()=>document.querySelector('#toast').textContent);
// قراءة أوامر ESC/POS: التهيئة، شرائح الصورة (عرضها وارتفاعها)، تقديم الورق
function parse(a){const r={init:a[0]===0x1b&&a[1]===0x40,bands:[],feed:false,rest:0};let i=2;
  while(i<a.length){if(a[i]===0x1d&&a[i+1]===0x76&&a[i+2]===0x30&&a[i+3]===0){const bw=a[i+4]|a[i+5]<<8,h=a[i+6]|a[i+7]<<8;r.bands.push([bw,h]);i+=8+bw*h}
    else if(a[i]===0x1b&&a[i+1]===0x64){r.feed=a[i+2]===4;i+=3}else{r.rest++;i++}}
  r.rows=r.bands.reduce((s,x)=>s+x[1],0);r.bw=[...new Set(r.bands.map(x=>x[0]))];r.maxBand=Math.max(...r.bands.map(x=>x[1]));return r}
const openPrint=async p=>{await p.evaluate(()=>{__bt.writes=[];document.querySelectorAll('#modals .mback').forEach(m=>m.close());document.querySelector('#toast').innerHTML='';__T.showTx('S1')});await p.click('#modals [data-act=btPrint]');
  await p.waitForFunction(()=>/أُرسلت إلى الطابعة|الطابعة|البلوتوث/.test(document.querySelector('#toast').textContent),null,{timeout:20000});await W(p,100)};

// 1) الإعدادات وزر الفاتورة
const A=await dev();await A.evaluate(()=>{document.querySelectorAll('#modals .mback').forEach(m=>m.close());location.hash='#settings'});await W(A,300);
chk('settings: printer panel, 58 mm by default',await A.$eval('#bt',e=>[!e.hidden,/طابعة الإيصالات/.test(e.textContent),e.querySelector('select').value]),[true,true,'58']);
await A.evaluate(()=>{location.hash='#home'});await W(A,200);
await A.evaluate(()=>__T.showTx('S1'));chk('invoice window: Bluetooth print button',!!(await A.$('#modals [data-act=btPrint]')),true);
await A.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close()));
// 2) أول طباعة: نافذة اختيار الطابعة، ثم الأوامر كاملة
await openPrint(A);
chk('first print asks for the printer once, any device, known printer services',await A.evaluate(()=>[__bt.req,__bt.q.acceptAllDevices,__bt.q.optionalServices.includes('000018f0-0000-1000-8000-00805f9b34fb')&&__bt.q.optionalServices.includes('e7810a71-73ae-499d-8c15-faa9aef0c3f2')]),[1,true,true]);
chk('printed: toast',await toastTxt(A),'أُرسلت إلى الطابعة');
let a=await bytes(A),r=parse(a);
chk('ESC/POS: init, 58 mm raster (48 bytes a row), bands of at most 128 rows, paper feed, nothing else',[r.init,r.bw,r.maxBand<=128,r.feed,r.rest],[true,[48],true,true,0]);
chk('raster matches the receipt drawn at 384 dots',await A.evaluate(async()=>{const c=await __T.btCanvas(__T.ui.share.inner);const b=__T.btBits(c);return [c.width,b.bw,b.h>200,b.h<=c.height]}),[384,48,true,true]);
chk('every chunk at most 180 bytes',await A.evaluate(()=>Math.max(...__bt.writes.map(w=>w.length))<=180),true);
chk('bytes sent = the whole command',a.length,await A.evaluate(async()=>__T.btEsc(__T.btBits(await __T.btCanvas(__T.ui.share.inner))).length));
chk('printer remembered on this phone',await A.evaluate(()=>{const c=__T.btCfg();return [c.name,c.id,c.w]}),['MPT-II','DEV1',58]);
// صورة ما وصل الطابعة، للمراجعة بالعين
await A.evaluate(a=>{const bw=a[6]===undefined?0:(a[2+4]|a[2+5]<<8);let i=2,rows=[];while(i<a.length&&a[i]===0x1d){const h=a[i+6]|a[i+7]<<8;rows.push(...Array.from({length:h},(_,y)=>a.slice(i+8+y*bw,i+8+(y+1)*bw)));i+=8+bw*h}
  const c=document.createElement('canvas');c.width=bw*8;c.height=rows.length;const x=c.getContext('2d'),im=x.createImageData(c.width,c.height);
  rows.forEach((row,y)=>row.forEach((byte,bx)=>{for(let k=0;k<8;k++){const v=byte&(0x80>>k)?0:255,o=(y*c.width+bx*8+k)*4;im.data[o]=im.data[o+1]=im.data[o+2]=v;im.data[o+3]=255}}));x.putImageData(im,0,0);
  document.body.innerHTML='';c.id='rc';c.style.cssText='display:block;width:384px;border:1px solid #999';document.body.appendChild(c)},a);
await A.locator('#rc').screenshot({path:'test/t31-receipt58.png'});
await W(A,400);await A.reload();await A.waitForFunction(()=>window.__T&&__T.S.mode==='local');
// 3) طباعة ثانية في الجلسة نفسها: لا سؤال عن الطابعة
await A.evaluate(()=>{const d=__T.dstr();__T.put('days','S1',{id:'S1',k:'sale',no:5,d:d+' 10:00',doc:d,pid:null,jid:null,lv:'r',L:[{i:null,n:'أجور تركيب',u:'',q:1,p:5000,c:0}],disc:0,tot:5000,paid:5000,pm:'cash',note:'',void:false,at:Date.now()},d)});
await A.evaluate(()=>{__bt.known=true});   // Chrome يتذكر الطابعة المسموح بها من قبل
await openPrint(A);chk('after reload: remembered printer found without asking (allowed before)',await A.evaluate(()=>[__bt.req,__bt.writes.length>0,__T.btCfg().id]),[0,true,'DEV1']);
await openPrint(A);chk('same session: no new chooser, same connection',await A.evaluate(()=>[__bt.req,__bt.connects]),[0,1]);
// 4) ورق 80 مم
await A.evaluate(()=>{document.querySelectorAll('#modals .mback').forEach(m=>m.close());location.hash='#settings'});await W(A,300);await A.selectOption('#bt select[data-in=btw]','80');await W(A,100);
await openPrint(A);r=parse(await bytes(A));chk('80 mm paper: 72 bytes a row (576 dots)',[r.bw,r.feed],[[72],true]);
// 5) «اختيار طابعة أخرى» يعيد السؤال
await A.evaluate(()=>{document.querySelectorAll('#modals .mback').forEach(m=>m.close());location.hash='#settings'});await W(A,300);await A.click('#bt [data-act=btForget]');await W(A,100);
await openPrint(A);chk('choose another printer: asks again',await A.evaluate(()=>__bt.req),1);
// 6) تجربة الطابعة من الإعدادات
await A.evaluate(()=>{__bt.writes=[];document.querySelectorAll('#modals .mback').forEach(m=>m.close());location.hash='#settings'});await W(A,300);await A.click('#bt [data-act=btTest]');
await A.waitForFunction(()=>/أُرسلت/.test(document.querySelector('#toast').textContent));chk('test print from settings',parse(await bytes(A)).rows>100,true);

// 7) طابعة ترفض الدفعة الكبيرة: تُعاد بدفعات 20 بايت ولا يضيع شيء
const B=await dev({fail180:true});await openPrint(B);a=await bytes(B);
chk('big chunk refused: falls back to 20-byte chunks, all bytes in order',[await toastTxt(B),Math.max(...(await B.evaluate(()=>__bt.writes.map(w=>w.length)))),JSON.stringify(a)===JSON.stringify(await B.evaluate(async()=>Array.from(__T.btEsc(__T.btBits(await __T.btCanvas(__T.ui.share.inner))))))],['أُرسلت إلى الطابعة',20,true]);
// 8) كتابة بلا تأكيد فقط: 20 بايت من البداية
const C=await dev({props:{write:false,writeWithoutResponse:true}});await openPrint(C);
chk('write without response: 20-byte chunks only',await C.evaluate(()=>[Math.max(...__bt.writes.map(w=>w.length)),__bt.writes.length>100]),[20,true]);
// 9) إلغاء نافذة الاختيار: لا رسالة خطأ
const Dv=await dev();await Dv.evaluate(()=>{__bt.cancel=true;__T.showTx('S1')});await Dv.click('#modals [data-act=btPrint]');await W(Dv,600);
chk('chooser cancelled: nothing printed, no error message',[await Dv.evaluate(()=>__bt.writes.length),await toastTxt(Dv)],[0,'']);
// 10) جهاز بلا خاصية كتابة معروفة
const E=await dev({nochar:true});await E.evaluate(()=>__T.showTx('S1'));await E.click('#modals [data-act=btPrint]');await W(E,800);
chk('printer without a writable characteristic: clear message',/لا تقبل الطباعة من البرنامج/.test(await toastTxt(E)),true);
// 11) جوال بلا بلوتوث في المتصفح (آيفون): لا زر ولا قسم
const F=await dev({none:true});await F.evaluate(()=>__T.showTx('S1'));chk('no Web Bluetooth: no button',!!(await F.$('#modals [data-act=btPrint]')),false);
await F.evaluate(()=>{document.querySelectorAll('#modals .mback').forEach(m=>m.close());document.querySelectorAll('#modals .mback').forEach(m=>m.close());location.hash='#settings'});await W(F,300);chk('no Web Bluetooth: no settings panel',await F.$eval('#bt',e=>e.hidden),true);

chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?`got ${r[2]} want ${r[3]}`:'');
console.log(R.filter(r=>r[0]==='PASS').length,'PASS',R.filter(r=>r[0]==='FAIL').length,'FAIL');await b.close();srv.close();execSync(`rm -rf ${SRV}`)})().catch(e=>{console.error('ERROR',e);process.exit(1)});
