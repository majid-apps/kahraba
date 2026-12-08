/* ---------- الفاتورة صورة: الورقة نفسها (txInner وكشوف الحساب والمشروع والتقارير) تُرسم PNG وتُرسل بالمشاركة إلى واتساب ----------
   تُرسم عبر SVG فيه foreignObject بخط البرنامج مضمّناً، فتطابق الصورة الورقة المطبوعة على كل جوال.
   الخط يُقرأ من fonts/ (نسخة الجوال) ويُضاف بالاسم KhR إلى الصفحة وإلى الصورة معاً، فيُقاس الارتفاع بالخط نفسه الذي يُرسم به؛
   وإن تعذّر (نسخة Claude) تُرسم الصورتان بخط الجهاز. الطابعة الحرارية تستعمل الرسم نفسه بعرض الورق (imgCanvas). */
const IMG={ff:null,busy:null},IMGK='KhR';
const IMG_RANGE={arabic:'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',
  latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'};
/* قواعد @font-face بالخط مضمّناً (data:)، مرة واحدة في الجلسة؛ '' إن لم يوجد الخط */
function imgFonts(){if(IMG.ff)return IMG.ff;
  return IMG.ff=(async()=>{if(!/^https?:$/.test(location.protocol))return '';   // ملف محلي: لا خط بجانبه، وfetch يكتب خطأً في السجل
    try{const out=[];
    for(const w of [400,700])for(const sub of ['arabic','latin']){
      const r=await fetch(`fonts/ibm-plex-sans-arabic-${sub}-${w}-normal.woff2`);if(!r.ok)throw new Error('font');
      const buf=await r.arrayBuffer();const ff=new FontFace(IMGK,buf,{weight:String(w),unicodeRange:IMG_RANGE[sub]});await ff.load();document.fonts.add(ff);
      out.push(`@font-face{font-family:${IMGK};font-weight:${w};unicode-range:${IMG_RANGE[sub]};src:url(data:font/woff2;base64,${b64(new Uint8Array(buf))}) format('woff2')}`)}
    return out.join('')}catch(e){return ''}})()}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
/* نمط الورقة في الصورة: مثل الورقة المطبوعة، بخط أكبر قليلاً للقراءة على الجوال. o.w عرضها، o.fs حجم الخط، o.bw أسود خالص للطابعة الحرارية */
function imgCss(font,o){const fam=(font?IMGK+',':'')+'Tahoma,Arial,sans-serif',g=o.bw?'#000':'#333',l=o.bw?'#000':'#999';
  return `.pg{box-sizing:border-box;width:${o.w}px;padding:${o.pad}px;background:#fff;color:#000;direction:rtl;text-align:right;font:${o.fs}px/1.5 ${fam};-webkit-font-smoothing:antialiased}
.pg *{box-sizing:border-box}.pg h1{font-size:1.3em;margin:0;text-align:center;font-weight:700}.pg .c{text-align:center}.pg .m{color:${g};font-size:.92em}.pg b,.pg th,.pg .big td{font-weight:700}
.pg hr{border:0;border-top:${o.bw?2:1}px dashed ${o.bw?'#000':'#555'};margin:8px 0}.pg p{margin:6px 0}
.pg table{width:100%;border-collapse:collapse;margin:6px 0;font-size:inherit}.pg th,.pg td{padding:${o.bw?'3px 2px':'5px 4px'};border-bottom:1px dashed ${l};text-align:right;vertical-align:top}
.pg td.n,.pg th.n{text-align:left;white-space:nowrap}.pg .t td{border:0;padding:2px 4px}.pg .big td{font-size:1.15em}.pg svg{display:inline-block}`}
/* يرسم الورقة على canvas: o.w العرض بالبكسل CSS، o.px عرض الصورة النهائي بالبكسل */
async function imgCanvas(inner,o={}){o={w:420,fs:15,pad:18,px:840,maxH:16000,...o};const font=await imgFonts(),css=imgCss(font,o);
  const host=document.createElement('div');host.style.cssText=`position:fixed;left:-20000px;top:0;width:${o.w}px;pointer-events:none`;host.setAttribute('aria-hidden','true');
  const sh=host.attachShadow({mode:'open'});sh.innerHTML=`<style>${css}</style><div class="pg">${inner}</div>`;document.body.appendChild(host);
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    const el=sh.querySelector('.pg'),h=Math.max(40,Math.ceil(el.getBoundingClientRect().height)+2);
    const xml=new XMLSerializer().serializeToString(el);
    let s=o.px/o.w;if(h*s>o.maxH)s=o.maxH/h;const W=Math.round(o.w*s),H=Math.round(h*s);
    const st=(font+css).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${o.w} ${h}"><foreignObject x="0" y="0" width="${o.w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${st}</style>${xml}</div></foreignObject></svg>`;
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const draw=()=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H)};draw();
    await new Promise(r=>setTimeout(r,60));draw();   // رسمة ثانية بعد أن يجهز الخط داخل الصورة (بعض المتصفحات ترسم أول مرة بخط الجهاز)
    x.getImageData(0,0,1,1);                           // يرمي خطأً هنا إن منع المتصفح قراءة الصورة (سفاري القديم)، فيُعرض البديل
    return c}finally{host.remove()}}
const imgBlob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('blob')),'image/png'));
const fileSafe=s=>String(s||'ملف').replace(/[\\/:*?"<>|#%\n\r\t]+/g,'-').slice(0,80);
/* الصورة للمشاركة الحالية (ui.share)، تُجهَّز مسبقاً عند فتح الفاتورة فتُرسل فوراً عند الضغط */
/* عرض الصورة: أعرض للكشوف ذات الأعمدة الكثيرة (كشف الحساب 5، كشف المشروع 6) */
const imgW=inner=>Math.max(0,...(inner.match(/<thead><tr>.*?<\/tr>/g)||[]).map(r=>(r.match(/<th[\s>]/g)||[]).length))>=5?520:420;
function imgPrep(){const s=ui.share;if(!s||s.png)return;const w=imgW(s.inner);
  s.png=new Promise(r=>setTimeout(r,250)).then(()=>imgCanvas(s.inner,{w,px:w*2})).then(imgBlob);s.png.catch(()=>{})}
async function shareImg(){const s=ui.share;if(!s)return;imgPrep();let blob;
  try{blob=await s.png}catch(e){s.png=null;return toast('تعذّر تجهيز الصورة على هذا الجهاز؛ استعمل «طباعة / حفظ»','bad')}
  const name=fileSafe(s.name)+'.png',file=new File([blob],name,{type:'image/png'});
  if(navigator.canShare&&navigator.share){let ok=false;try{ok=navigator.canShare({files:[file]})}catch(e){}
    if(ok){try{await navigator.share({files:[file]});return}catch(e){if(e&&e.name==='AbortError')return;
      if(e&&e.name==='NotAllowedError'){const m=modal('الصورة جاهزة',`<p style="margin-top:0">اضغط للإرسال، ثم اختر واتساب والمحادثة.</p><div class="row"><button type="button" class="btn pri" data-go>إرسال الصورة</button></div>`);
        m.querySelector('[data-go]').onclick=async()=>{done(m);try{await navigator.share({files:[file]})}catch(_){}};return}}}}
  await saveBlob(name,blob)}
async function saveBlob(name,blob){const dl=await CAP.dl;
  if(dl){try{await dl.save({filename:name,data:blob});toast('تم حفظ الصورة');return true}catch(e){if(e&&e.code==='declined')return false}}
  try{const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);toast('حُفظت الصورة في التنزيلات؛ أرسلها من واتساب');return true}
  catch(e){toast('تعذّر حفظ الصورة','bad');return false}}
const imgBtn=()=>`<button type="button" class="btn" data-act="shareImg">إرسال كصورة</button>`;
Object.assign(REQ_ACT,{shareImg:()=>shareImg()});
