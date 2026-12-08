const V='kh-37f21cf0',OCR='kh-ocr-1',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png','fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2','fonts/ibm-plex-sans-arabic-latin-400-normal.woff2','fonts/ibm-plex-sans-arabic-latin-600-normal.woff2','fonts/ibm-plex-sans-arabic-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==OCR).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.includes('/vendor/')){e.respondWith(caches.open(OCR).then(c=>c.match(r).then(x=>x||fetch(r).then(y=>{if(y.ok)c.put(r,y.clone());return y}))));return}
  if(u.origin===location.origin){e.respondWith(caches.open(V).then(async c=>{
    const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});
    const old=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):null);
    if(!old)return net.catch(()=>c.match('index.html'));
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),3000))])}));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{const c=y.clone();caches.open(V).then(z=>z.put(r,c));return y})))});
