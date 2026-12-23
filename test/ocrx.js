// تجربة إعدادات القارئ على صورة واحدة: node ocrx.js file psm [prep]
const {chromium}=require('playwright');const {spawn,execSync}=require('child_process');const {harness,D}=require('./h.js');
(async()=>{harness();const SRV=D+'test/srv-ocrx';execSync(`rm -rf ${SRV} && cp -r ${D}pwa ${SRV} && cp ${D}test/harness.html ${SRV}/h.html && cp ${D}test/inv/*.png ${D}test/inv/*.jpg ${SRV}/`);
const srv=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1','--directory',SRV],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const b=await chromium.launch();const p=await b.newPage();p.on('console',m=>console.log('console:',m.text()));
await p.addInitScript(l=>{if(l)window.__langs=l.split('+')},process.env.LANGS||'');await p.goto('http://127.0.0.1:8766/h.html');await p.waitForFunction(()=>window.__T);
const [file,...cfgs]=process.argv.slice(2);
for(const cfg of cfgs){const [psm,prep]=cfg.split(':');
const out=await p.evaluate(async([file,psm,prep])=>{
  await new Promise((ok,no)=>{if(window.Tesseract)return ok();const s=document.createElement('script');s.src='vendor/tesseract/tesseract.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const base=location.href.replace(/[^/]*$/,'')+'vendor/tesseract';
  const w=await Tesseract.createWorker(window.__langs||['ara','eng'],1,{workerPath:base+'/worker.min.js',corePath:base+'/tesseract-core-lstm.wasm.js',langPath:base,workerBlobURL:false,gzip:true});
  await w.setParameters({tessedit_pageseg_mode:psm,preserve_interword_spaces:'1'});
  const blob=await (await fetch(file)).blob();const bmp=await createImageBitmap(blob);
  const k=Math.min(2,2400/Math.max(bmp.width,bmp.height));const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);
  const cx=cv.getContext('2d');cx.filter=prep==='old'?'grayscale(1) contrast(1.6)':'grayscale(1)';cx.drawImage(bmp,0,0,cv.width,cv.height);
  let tc=Date.now();if(prep!=='old'){const o={};for(const t of (prep||'').split(',')){if(t[0]==='d')o.div=+t.slice(1);if(t==='bin')o.bin=1;if(t[0]==='f')o.f=+t.slice(1)}__T.scClean(cv,o)}tc=Date.now()-tc;if(prep==='save'){const a=document.createElement('a');window.__png=cv.toDataURL('image/png')}
  const t0=Date.now();const r=await w.recognize(cv);await w.terminate();return {ms:Date.now()-t0,tc,text:r.data.text,png:window.__png||''}},[file,psm,prep||'']);
if(out.png)require('fs').writeFileSync(D+'test/clean-'+file.replace(/\.\w+$/,'')+'.png',Buffer.from(out.png.split(',')[1],'base64'));console.log('=== '+file+' psm '+psm+' '+(prep||'')+' '+out.ms+'ms clean '+out.tc+'ms\n'+out.text)}
await b.close();srv.kill();execSync(`rm -rf ${SRV}`)})();
