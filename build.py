import glob,pathlib,shutil,hashlib,json
src=pathlib.Path('src')
js="(()=>{'use strict';\n"+"\n".join(open(f).read() for f in sorted(glob.glob('src/js*.js')))+"\n})();"
css=(src/'app.css').read_text()
html=(src/'shell.html').read_text().replace('/*CSS*/',css).replace('/*JS*/',js)
assert '</script' not in js.lower(), 'script close in js'
pathlib.Path('out/index.html').write_text(html)
pathlib.Path('out/app.js').write_text(js)
OLD='البيانات محفوظة على هذا الجهاز فقط. افتح البرنامج من حسابك في Claude لتُحفظ في السحابة وتظهر على كل أجهزتك، ونزّل نسخة احتياطية من «الإعدادات» بين حين وآخر.'
assert OLD in html
STAND=html.replace(OLD,'البيانات محفوظة في متصفح هذا الجهاز فقط ولا تظهر على جهاز آخر. نزّل نسخة احتياطية من «الإعدادات» بين حين وآخر، ويمكنك استيرادها على أي جهاز.')
pathlib.Path('send/daftar-kahraba.html').write_text(STAND)
# installable (PWA) build
P=pathlib.Path('pwa');P.mkdir(exist_ok=True)
head='<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#16171a">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="دفتر الكهرباء">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n'
ph=STAND.replace('<title>',head+'<title>',1)
(P/'index.html').write_text(ph)
(P/'manifest.webmanifest').write_text(json.dumps({"name":"دفتر محل الكهرباء","short_name":"دفتر الكهرباء","lang":"ar","dir":"rtl","start_url":"./","scope":"./","display":"standalone","background_color":"#16171a","theme_color":"#16171a",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=1))
v=hashlib.sha1(ph.encode()).hexdigest()[:8]
(P/'sw.js').write_text(f"""const V='kh-{v}',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){{e.respondWith(fetch(r).then(x=>{{if(x.ok){{const c=x.clone();caches.open(V).then(z=>z.put(r,c))}}return x}}).catch(()=>caches.match(r,{{ignoreSearch:true}}).then(x=>x||caches.match('index.html'))));return}}
  if(/fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{{const c=y.clone();caches.open(V).then(z=>z.put(r,c));return y}})))}});
""")
from PIL import Image,ImageDraw
for n in (192,512):
  im=Image.new('RGB',(n,n),'#16171a');d=ImageDraw.Draw(im);s=n/32
  m=n*0.18;d.rounded_rectangle([m,m,n-m,n-m],radius=n*0.14,fill='#ffcc00')
  c=lambda x,y:(n/2+(x-16)*s*0.62,n/2+(y-16)*s*0.62)
  d.polygon([c(*p) for p in [(18,5),(9,18),(15,18),(13,27),(23,13),(17,13)]],fill='#16171a')
  im.save(P/f'icon-{n}.png')
print(len(html),'bytes; pwa',v)
