import glob,pathlib,shutil,hashlib,json
src=pathlib.Path('src')
import datetime
# ختم الإصدار بتوقيت دمشق (+3): يظهر أسفل الإعدادات فيُعرف به هل وصل التحديث
BUILD=(datetime.datetime.utcnow()+datetime.timedelta(hours=3)).strftime('%-d/%-m %H:%M')
js="(()=>{'use strict';\nconst BUILD="+json.dumps(BUILD)+";\n"+"\n".join(open(f).read() for f in sorted(glob.glob('src/js*.js')))+"\n})();"
css=(src/'app.css').read_text()
html=(src/'shell.html').read_text().replace('/*CSS*/',css).replace('/*JS*/',js)
assert '</script' not in js.lower(), 'script close in js'
pathlib.Path('out/index.html').write_text(html)
pathlib.Path('out/app.js').write_text(js)
# نص التنبيه واحد في كل النسخ (لا ذكر لـClaude في نسخة الجوال)
STAND=html
pathlib.Path('send/daftar-kahraba.html').write_text(STAND)
# installable (PWA) build
P=pathlib.Path('pwa');P.mkdir(exist_ok=True)
head='<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#101217">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="الياسين">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n'
GF='<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet">\n'
assert GF in STAND
# الخط محلي في النسخة المثبّتة: لا انتظار لخوادم Google ويعمل دون إنترنت من أول مرة
ph=STAND.replace(GF,'').replace('<style>\n','<style>\n'+(src/'fonts.css').read_text(),1).replace('<title>',head+'<title>',1)
shutil.copytree('fonts',P/'fonts',dirs_exist_ok=True)
# قارئ الصور (Tesseract.js 7، رخصة Apache-2.0): يُحمَّل عند أول استعمال فقط ويُحفظ في ذاكرة مستقلة لا تُمسح مع كل إصدار
shutil.copytree('vendor',P/'vendor',dirs_exist_ok=True)
FONTS=sorted('fonts/'+f.name for f in pathlib.Path('fonts').glob('*.woff2'))
(P/'index.html').write_text(ph)
(P/'manifest.webmanifest').write_text(json.dumps({"name":"الياسين — دفتر محل الكهرباء","short_name":"الياسين","lang":"ar","dir":"rtl","start_url":"./","scope":"./","display":"standalone","background_color":"#101217","theme_color":"#101217",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-mask.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=1))
v=hashlib.sha1(ph.encode()+(src/'fonts.css').read_bytes()).hexdigest()[:8]
(P/'sw.js').write_text(f"""const V='kh-{v}',OCR='kh-ocr-1',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png',{','.join(repr(f) for f in FONTS)}];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{{cache:'reload'}})))));self.skipWaiting()}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==OCR).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.includes('/vendor/')){{e.respondWith(caches.open(OCR).then(c=>c.match(r).then(x=>x||fetch(r).then(y=>{{if(y.ok)c.put(r,y.clone());return y}}))));return}}
  if(u.origin===location.origin){{e.respondWith(caches.open(V).then(async c=>{{const nav=r.mode==='navigate'&&/\\/(index\\.html)?$/.test(u.pathname);
    const net=(nav?fetch(r.url,{{cache:'no-cache'}}).then(x=>x.redirected?fetch(r):x):fetch(r)).then(x=>{{if(x.ok&&!x.redirected)c.put(nav?'./':r,x.clone());return x}});
    const old=nav?await c.match('./')||await c.match('index.html'):await c.match(r,{{ignoreSearch:true}});
    if(!old)return net.catch(()=>c.match('index.html'));
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),3000))])}}));return}}
  if(/fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{{const c=y.clone();caches.open(V).then(z=>z.put(r,c));return y}})))}});
""")
from PIL import Image,ImageDraw
for n in (192,512):
  im=Image.new('RGB',(n,n),'#101217');d=ImageDraw.Draw(im);s=n/32
  m=n*0.18;d.rounded_rectangle([m,m,n-m,n-m],radius=n*0.14,fill='#e3b23c')
  c=lambda x,y:(n/2+(x-16)*s*0.62,n/2+(y-16)*s*0.62)
  d.polygon([c(*p) for p in [(18,5),(9,18),(15,18),(13,27),(23,13),(17,13)]],fill='#101217')
  im.save(P/f'icon-{n}.png')
# أيقونة «قابلة للقص» بهامش أكبر: لا تُقطع زواياها في أندرويد
n=512;im=Image.new('RGB',(n,n),'#101217');d=ImageDraw.Draw(im);s=n/32;m=n*0.27
d.rounded_rectangle([m,m,n-m,n-m],radius=n*0.1,fill='#e3b23c')
c=lambda x,y:(n/2+(x-16)*s*0.46,n/2+(y-16)*s*0.46)
d.polygon([c(*p) for p in [(18,5),(9,18),(15,18),(13,27),(23,13),(17,13)]],fill='#101217')
im.save(P/'icon-mask.png')
print(len(html),'bytes; pwa',v)
