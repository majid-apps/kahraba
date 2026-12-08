/* ---------- الطباعة على طابعة إيصالات حرارية بالبلوتوث (Web Bluetooth: Chrome على أندرويد) ----------
   الورقة نفسها تُرسم صورةً بعرض الورق (imgCanvas) ثم أبيض وأسود، وتُرسل أوامر ESC/POS نقطية (GS v 0)،
   فتُطبع العربية كما هي ولو لم تعرفها الطابعة. تعمل مع طابعات BLE (أغلب الطابعات الصغيرة)؛ طابعة «بلوتوث كلاسيكي» وحده
   لا يصل إليها المتصفح: تُرسل لها «صورة» إلى تطبيق الطابعة. الإعداد (عرض الورق واسم آخر طابعة) لهذا الجوال وحده في kh:bt. */
const BTK='kh:bt',BT={dev:null,ch:null,cs:180,busy:false};
const BT_SVC=['000018f0-0000-1000-8000-00805f9b34fb','e7810a71-73ae-499d-8c15-faa9aef0c3f2','49535343-fe7d-4ae5-8fa9-9fafd205e455',
  '0000ff00-0000-1000-8000-00805f9b34fb','0000ffe0-0000-1000-8000-00805f9b34fb','0000fee7-0000-1000-8000-00805f9b34fb','0000ae00-0000-1000-8000-00805f9b34fb'];
const btCan=()=>!!(navigator.bluetooth&&navigator.bluetooth.requestDevice);
const btCfg=()=>({w:58,name:'',id:'',...LS.get(BTK,{})});
const btSet=o=>LS.set(BTK,{...btCfg(),...o});
/* الورقة صورةً بعرض الطابعة: 58 مم = 384 نقطة، 80 مم = 576 نقطة */
async function btCanvas(inner){const w58=btCfg().w!==80;return imgCanvas(inner,{w:w58?256:288,fs:13,pad:4,px:w58?384:576,bw:true,maxH:30000})}
/* أبيض وأسود (نقطة سوداء إن كانت أغمق من الحد)، بلا الأسطر البيضاء في آخرها */
function btBits(c){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,bw=W>>3,out=new Uint8Array(bw*H);let last=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)<<2;if(d[i]*299+d[i+1]*587+d[i+2]*114<165000){out[y*bw+(x>>3)]|=0x80>>(x&7);last=y}}
  return {bw,h:Math.min(H,last+6),rows:out}}
/* أوامر ESC/POS: تهيئة، ثم الصورة شرائح كل منها 128 سطراً (تقبلها الطابعات ذات الذاكرة الصغيرة)، ثم تقديم الورق */
function btEsc(b){const parts=[Uint8Array.of(0x1b,0x40)];
  for(let y=0;y<b.h;y+=128){const h=Math.min(128,b.h-y);parts.push(Uint8Array.of(0x1d,0x76,0x30,0x00,b.bw&255,b.bw>>8,h&255,h>>8),b.rows.subarray(y*b.bw,(y+h)*b.bw))}
  parts.push(Uint8Array.of(0x1b,0x64,4));const n=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
/* الاتصال: الطابعة المختارة في هذه الجلسة، أو التي سُمح بها من قبل (getDevices)، وإلا نافذة اختيار الجهاز */
async function btConnect(pick){if(!pick&&BT.ch&&BT.dev&&BT.dev.gatt.connected)return BT.ch;
  let dev=pick?null:BT.dev;const cfg=btCfg();
  if(!dev&&!pick&&cfg.id&&navigator.bluetooth.getDevices){try{dev=(await navigator.bluetooth.getDevices()).find(d=>d.id===cfg.id)||null}catch(e){}}
  if(!dev)dev=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:BT_SVC});
  const srv=await Promise.race([dev.gatt.connect(),new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error('timeout'),{name:'TimeoutError'})),12000))]);
  let ch=null;for(const s of await srv.getPrimaryServices().catch(()=>[])){if(!BT_SVC.includes(s.uuid))continue;
    for(const c of await s.getCharacteristics().catch(()=>[]))if(c.properties.write||c.properties.writeWithoutResponse){ch=c;break}if(ch)break}
  if(!ch){try{dev.gatt.disconnect()}catch(e){}throw Object.assign(new Error('nochar'),{name:'NoPrintChar'})}
  BT.dev=dev;BT.ch=ch;BT.cs=180;btSet({name:dev.name||'طابعة',id:dev.id});return ch}
/* الإرسال دفعات. الكتابة بتأكيد: 180 بايت، وإن رفضتها الطابعة تُعاد بدفعات 20 بايت (أصغر حجم يقبله البلوتوث دائماً).
   الكتابة بلا تأكيد لا تُبلغ بالرفض: 20 بايت من البداية، مع استراحة قصيرة كل 16 دفعة كي لا يمتلئ مخزن الطابعة */
async function btSend(ch,data,prog){const ack=!!ch.properties.write,wr=v=>ack?ch.writeValueWithResponse(v):ch.writeValueWithoutResponse(v);if(!ack)BT.cs=20;
  for(let i=0,k=0;i<data.length;){const n=Math.min(BT.cs,data.length-i);
    try{await wr(data.slice(i,i+n))}catch(e){if(BT.cs>20){BT.cs=20;continue}throw e}
    i+=n;if(!ack&&++k%16===0)await new Promise(r=>setTimeout(r,25));prog&&prog(i/data.length)}}
const btErr=e=>{const n=e&&e.name;return n==='NotFoundError'?'':n==='NoPrintChar'?'هذه الطابعة لا تقبل الطباعة من البرنامج (قد تكون بلوتوث «كلاسيكي»). أرسل الفاتورة «صورة» إلى تطبيق الطابعة.'
  :n==='SecurityError'||n==='NotAllowedError'?'اسمح للبرنامج باستعمال البلوتوث ثم أعد المحاولة':n==='TimeoutError'?'لم تردّ الطابعة: تأكد أنها مشغّلة وقريبة، ثم أعد المحاولة'
  :'انقطع الاتصال بالطابعة؛ أعد المحاولة'};
async function btPrint(inner,pick){if(!btCan())return toast('الطباعة بالبلوتوث تعمل من Chrome على أندرويد','bad');if(BT.busy)return;BT.busy=true;
  try{if(navigator.bluetooth.getAvailability&&!(await navigator.bluetooth.getAvailability().catch(()=>true)))return toast('شغّل البلوتوث في الجوال ثم أعد المحاولة','bad');
    const ch=await btConnect(pick);toast('جارٍ الطباعة…');const data=btEsc(btBits(await btCanvas(inner)));let shown=0;
    await btSend(ch,data,f=>{const p=Math.floor(f*10)*10;if(p>shown&&p<100){shown=p;toast(`جارٍ الطباعة… ${p}%`)}});toast('أُرسلت إلى الطابعة');return true}
  catch(e){BT.ch=null;const m=btErr(e);if(m)toast(m,'bad');return false}finally{BT.busy=false}}
const btTest=()=>{const n=tstr();return btPrint(`${shopHead()}<div class="c"><b>تجربة الطابعة</b></div><div class="m">${fdate(n)} ${ftime(n)}</div><table><thead><tr><th>المادة</th><th class="n">الكمية</th><th class="n">المجموع</th></tr></thead><tbody><tr><td>قاطع 16 أمبير</td><td class="n">2</td><td class="n">${fmt(30000)}</td></tr><tr><td>كبل 2.5 مم</td><td class="n">10 م</td><td class="n">${fmt(26000)}</td></tr></tbody></table><table class="t"><tr class="big"><td>الصافي</td><td class="n">${fmt(56000)} ${esc(cur())}</td></tr></table><hr><div class="c m">إن ظهرت هذه الورقة كاملة واضحة فالطابعة جاهزة</div>`)};
const btBtn=()=>btCan()?`<button type="button" class="btn" data-act="btPrint">طباعة بلوتوث</button>`:'';
function btPanelHtml(){if(!btCan()||curRole()!=='shop')return '';const c=btCfg();
  return `<h2>طابعة الإيصالات (بلوتوث)</h2><p class="mute" style="margin-top:0">للطابعات الحرارية الصغيرة: تُطبع الفاتورة من زر «طباعة بلوتوث» فيها، والعربية تظهر كما هي. ${c.name?`آخر طابعة: <b>${esc(c.name)}</b>.`:'أول طباعة تسألك عن الطابعة.'}</p>
   <div class="g2"><div class="fld"><label>عرض الورق</label><select data-in="btw"><option value="58"${c.w!==80?' selected':''}>58 مم (الصغيرة)</option><option value="80"${c.w===80?' selected':''}>80 مم</option></select></div></div>
   <div class="row"><button type="button" class="btn pri" data-act="btTest">تجربة الطابعة</button>${c.name?'<button type="button" class="btn" data-act="btForget">اختيار طابعة أخرى</button>':''}</div>`}
function btPanel(){const el=$('#bt');if(!el)return;const h=btPanelHtml();el.hidden=!h;el.innerHTML=h}
Object.assign(REQ_ACT,{btPrint:()=>ui.share&&btPrint(ui.share.inner),btTest:()=>btTest(),
  btForget:()=>{try{BT.dev&&BT.dev.gatt.disconnect()}catch(e){}BT.dev=BT.ch=null;btSet({name:'',id:''});btPanel();toast('ستُسأل عن الطابعة في الطباعة القادمة')}});
Object.assign(REQ_IN,{btw:e=>{btSet({w:+e.value===80?80:58});toast('تم الحفظ')}});
