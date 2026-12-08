// صور «خط اليد» المحاكاة: hand1 بأرقام عربية مشرقية، hand2 بأرقام غربية، وhand1-photo مائلة مشوّشة كأنها من الكاميرا
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:1});
for(const n of ['hand1','hand2']){await p.goto('file://'+__dirname+'/'+n+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
  await (await p.$('body')).screenshot({path:__dirname+'/'+n+'.png'})}
await p.setContent(`<body style="margin:0;background:#6b5d4f;width:900px;height:1000px;overflow:hidden"><img id=i src="data:image/png;base64,${require('fs').readFileSync(__dirname+'/hand1.png').toString('base64')}" style="position:absolute;left:60px;top:70px;width:780px;transform:rotate(-3deg) skewX(1.5deg);filter:blur(.6px) brightness(.93) contrast(.9);box-shadow:0 8px 30px #000a"></body>`);
await p.waitForTimeout(200);await p.screenshot({path:__dirname+'/hand1-photo.jpg',type:'jpeg',quality:72});await b.close()})();
