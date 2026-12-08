const V='kh-ace44f71',OCR='kh-ocr-1',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png','fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2','fonts/ibm-plex-sans-arabic-latin-400-normal.woff2','fonts/ibm-plex-sans-arabic-latin-600-normal.woff2','fonts/ibm-plex-sans-arabic-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==OCR).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.includes('/vendor/')){e.respondWith(caches.open(OCR).then(c=>c.match(r).then(x=>x||fetch(r).then(y=>{if(y.ok)c.put(r,y.clone());return y}))));return}
  if(u.origin===location.origin){e.respondWith(caches.open(V).then(async c=>{const nav=r.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname);
    const net=(nav?fetch(r.url,{cache:'no-cache'}).then(x=>x.redirected?fetch(r):x):fetch(r)).then(x=>{if(x.ok&&!x.redirected)c.put(nav?'./':r,x.clone());return x});
    const old=nav?await c.match('./')||await c.match('index.html'):await c.match(r,{ignoreSearch:true});
    if(!old)return net.catch(()=>c.match('index.html'));
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),3000))])}));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{const c=y.clone();caches.open(V).then(z=>z.put(r,c));return y})))});
