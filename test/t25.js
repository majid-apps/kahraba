// عامل الخدمة والتحديث: خادم يحفظ الملفات 10 دقائق كما GitHub Pages (max-age=600 مع ETag).
// فتح البرنامج يجلب أحدث صفحة فوراً، ودون إنترنت تظهر آخر صفحة وصلت، وفتح أيقونة لا يحل محل الصفحة، وعامل الخدمة الجديد لا يحفظ صفحة قديمة.
const {chromium}=require('playwright');const {D,blankKey}=require('./h.js');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {execSync}=require('child_process');
(async()=>{const ROOT=D+'test/srv-sw',APP=ROOT+'/kahraba';execSync(`rm -rf ${ROOT} && mkdir -p ${ROOT} && cp -r ${D}pwa ${APP}`);blankKey(APP+'/index.html');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const hits=[];
const srv=http.createServer((q,s)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end('nf')}
  const b=fs.readFileSync(f),et='"'+crypto.createHash('sha1').update(b).digest('hex').slice(0,16)+'"';hits.push(p);
  const h={'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'max-age=600','ETag':et};
  if(q.headers['if-none-match']===et){s.writeHead(304,h);return s.end()}s.writeHead(200,h);s.end(b)});
await new Promise(r=>srv.listen(8766,r));if(process.env.OLDSW)fs.copyFileSync(process.env.OLDSW,APP+'/sw.js');
const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const setBuild=v=>{const f=APP+'/index.html';fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/const BUILD="[^"]*"/,`const BUILD="${v}"`))};
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('kh:role','"shop"'));
const U='http://localhost:8766/kahraba/';
const build=async()=>{await p.waitForFunction(()=>window.__B!==undefined||document.querySelector('#main'));await p.evaluate(()=>{location.hash='#settings'});await p.waitForTimeout(400);
  return p.evaluate(()=>{const m=document.querySelector('#main').textContent.match(/الإصدار (\S+(?: [^\s·]+)?)/);return m?m[1]:null})};
const open=async u=>{await p.goto(u);await p.waitForSelector('#main');await p.waitForTimeout(300)};
setBuild('A-1');await open(U);
await p.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:15000});
chk('first open: version A-1, service worker in control',await build(),'A-1');
// تحديث على الخادم (الصفحة وحدها): أول فتح بعده يُظهره رغم max-age=600
setBuild('B-2');await open(U);chk('update shows on the first open (no 10-minute wait)',await build(),'B-2');
// رابط بـ?… يجلب الأحدث أيضاً، ويُحفظ للعمل دون إنترنت
setBuild('C-3');await open(U+'?n=2');chk('link with ?n=2 shows the newest',await build(),'C-3');
await ctx.setOffline(true);await open(U);chk('offline: the last page that arrived (C-3)',await build(),'C-3');
await ctx.setOffline(false);
// فتح الأيقونة مباشرة لا يحل محل الصفحة المحفوظة
await p.goto(U+'icon-192.png');await p.waitForTimeout(300);await ctx.setOffline(true);await open(U);chk('offline after opening the icon: still the app',await build(),'C-3');await ctx.setOffline(false);
// إصدار جديد بعامل خدمة جديد: يحفظ الصفحة الجديدة لا القديمة المحفوظة في المتصفح
// (الصفحة القديمة محفوظة في ذاكرة المتصفح بـmax-age=600 من التثبيت الأول؛ عامل الخدمة الجديد يجب ألا يأخذها منها)
setBuild('D-4');fs.appendFileSync(APP+'/sw.js','\n// v2\n');
await p.evaluate(()=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('no new service worker')),15000);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(t);res()},{once:true});navigator.serviceWorker.getRegistration().then(r=>r.update())}));
await p.waitForTimeout(800);
chk('new service worker stores the new page (not a stale copy)',await p.evaluate(async()=>{const k=(await caches.keys()).filter(x=>/^kh-/.test(x)&&x!=='kh-ocr-1');const out=[];
  for(const n of k){const c=await caches.open(n);for(const f of ['index.html','./']){const r=await c.match(f);out.push(r?(await r.text()).match(/const BUILD="([^"]*)"/)[1]:'-')}}return out}),['D-4','D-4']);
await ctx.setOffline(true);await open(U);chk('offline after the new service worker: D-4',await build(),'D-4');await ctx.setOffline(false);
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close();srv.close();execSync(`rm -rf ${ROOT}`)})();
