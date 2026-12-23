// شاشة «من صورة فاتورة أو بالصوت»: الكتابة، الصوت (ميكروفون مُحاكى)، المراجعة، الحفظ في المواد، فاتورة شراء، الإضافة من محرر الشراء
const {chromium}=require('playwright');const {harness,D}=require('./h.js');
(async()=>{const U=harness();const b=await chromium.launch();const R=[];const errs=[];
const chk=(name,act,exp)=>{const ok=typeof exp==='number'?Math.abs(act-exp)<0.006:JSON.stringify(act)===JSON.stringify(exp);R.push([ok?'PASS':'FAIL',name,JSON.stringify(act),JSON.stringify(exp)])};
const ctx=await b.newContext({viewport:{width:360,height:780},deviceScaleFactor:2,serviceWorkers:'block'});await ctx.route(/fonts\.g|majid\.cfd/,r=>r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console: '+m.text())});p.on('requestfailed',r=>{if(!/fonts\.g|majid\.cfd/.test(r.url()))errs.push('failed: '+r.url())});
await p.addInitScript(()=>{localStorage.setItem('kh:role','"shop"');
  // ميكروفون مُحاكى: كل start يقول الجملة التالية من __sr.queue
  window.__sr={log:[],queue:[],langs:[],fail:[]};
  class FakeSR{start(){const s=window.__sr;s.log.push('start');s.langs.push(this.lang);
      if(s.fail.length){const f=s.fail.shift();setTimeout(()=>{this.onerror&&this.onerror({error:f});this.onend&&this.onend()},20);return}
      const t=s.queue.shift();
      setTimeout(()=>{if(this._ab)return;if(t==null){this.onerror&&this.onerror({error:'no-speech'});this.onend&&this.onend();return}
        const mk=(x,fin)=>{const a=[{transcript:x}];a.isFinal=fin;return a};
        this.onresult&&this.onresult({resultIndex:0,results:[mk(t.slice(0,5),false)]});
        this.onresult&&this.onresult({resultIndex:0,results:[mk(t,true)]});this.onend&&this.onend()},40)}
    abort(){this._ab=1;window.__sr.log.push('abort');setTimeout(()=>this.onend&&this.onend(),10)}
    stop(){this.abort()}}
  window.webkitSpeechRecognition=window.SpeechRecognition=FakeSR});
await p.goto(U);await p.waitForFunction(()=>window.__T&&__T.S.mode==='local');
const W=ms=>p.waitForTimeout(ms);
// قائمة المواد فارغة: الزر ظاهر
await p.evaluate(()=>{location.hash='#items'});await W(300);
chk('empty items shows the button',await p.$$eval('#main [data-act=scanItems]',a=>a.length),1);
await p.evaluate(()=>{const at=Date.now();const it=(id,n,c,u,cost,x={})=>['cat',id,{id,n,c,u,k:'',usd:false,cost,pr:cost*1.3,pw:cost*1.15,pj:cost*1.2,q0:0,min:0,del:false,at,...x}];
  __T.putMany([it('A','قاطع 1 فاز 16 أمبير','قواطع','قطعة',25000),it('B','شريط 2.5 مم','أسلاك وكابلات (شريط)','متر',1500,{u2:'لفة',f2:100}),
    it('C','بريزة مزدوجة','برايز ومفاتيح','قطعة',2000),it('D','قاطع 1 فاز 32 أمبير','قواطع','قطعة',30000),it('E','قاطع 3 فاز 32 أمبير','قواطع','قطعة',95000),
    ['ppl','S1',{id:'S1',n:'شركة النور',ty:'s',lv:'',ph:'',addr:'',note:'',b0:0,del:false,at}]],true)});
await W(200);
// من «أدوات المواد»
await p.click('[data-act=itemsMenu]');await W(150);
chk('tools menu: first tile is scan',await p.$eval('#modals .tiles .tile',e=>e.dataset.act),'scanItems');
await p.click('#modals .tiles [data-act=scanItems]');await W(200);
chk('one sheet open',await p.$$eval('#modals .mback',a=>a.length),1);
chk('photo button in installed app',!!(await p.$('#sc-img input[type=file][accept="image/*"]')),true);
const rows=()=>p.$$eval('#sc-rows .sc-row',a=>a.map(d=>[d.querySelector('[data-f=n]').value,d.querySelector('[data-f=q]').value,d.querySelector('[data-f=u]').value,d.querySelector('[data-f=p]').value,
  (d.querySelector('[data-f=m]').selectedOptions[0]||{}).textContent,d.querySelector('[data-f=on]').checked]));
// كتابة
await p.fill('#sc-tx','قاطع 16 أمبير عدد 4 بسعر 26000\nلفتين شريط 2.5 بسعر 140000\nمحول ستلايت 3 بسعر 12000\nقاطع 32 أمبير 2 بسعر 31000');await p.click('#sc-add');await W(150);
chk('typed rows',await rows(),[['قاطع 16 أمبير','4','قطعة','26000','✓ قاطع 1 فاز 16 أمبير',true],['شريط 2.5','2','لفة','140000','✓ شريط 2.5 مم',true],
  ['محول ستلايت','3','قطعة','12000','➕ مادة جديدة · فيش ووصلات',true],['قاطع 32 أمبير','2','قطعة','31000','➕ مادة جديدة · قواطع',true]]);
chk('textarea cleared',await p.$eval('#sc-tx',e=>e.value),'');
chk('ambiguous breaker offers both',await p.$$eval('#sc-rows .sc-row:nth-child(4) [data-f=m] option',a=>a.map(o=>o.textContent).slice(1).sort()),['✓ قاطع 1 فاز 32 أمبير','✓ قاطع 3 فاز 32 أمبير']);
const sum=()=>p.$eval('#sc-bar .sc-sum',e=>[...e.children].map(s=>s.textContent.replace(/\s+/g,' ').trim()).join(' | '));
chk('bar summary',await sum(),'4 مواد · منها 2 جديدة | المجموع 482,000');
// اختيار المادة من القائمة، إلغاء سطر، تعديل عدد
await p.selectOption('#sc-rows .sc-row:nth-child(4) [data-f=m]','D');await W(80);
chk('picked existing',await p.$eval('#sc-rows .sc-row:nth-child(4)',d=>[d.classList.contains('has'),(d.querySelector('[data-f=m]').selectedOptions[0]||{}).textContent]),[true,'✓ قاطع 1 فاز 32 أمبير']);
await p.uncheck('#sc-rows .sc-row:nth-child(3) [data-f=on]');await p.fill('#sc-rows .sc-row:nth-child(1) [data-f=q]','5');await W(80);
chk('bar after edits',await sum(),'3 مواد | المجموع 472,000');
// الصوت
await p.evaluate(()=>{__sr.queue.push('بريزة مزدوجة عشرة بألفين وخمسمية','لمبة ليد 30 واط خمس حبات بسعر 9000')});
await p.click('#sc-mic');await W(60);
chk('mic button shows stop',await p.$eval('#sc-mic',e=>[e.textContent,e.classList.contains('rec')]),['⏹ إيقاف التسجيل',true]);
await W(700);
const vr=(await rows()).slice(4);
chk('voice rows',vr,[['بريزة مزدوجة','10','قطعة','2500','✓ بريزة مزدوجة',true],['لمبة ليد 30 واط','5','قطعة','9000','➕ مادة جديدة · إنارة وليدات',true]]);
await p.click('#sc-mic');await W(100);
chk('mic stopped',await p.$eval('#sc-mic',e=>[e.textContent,e.classList.contains('rec')]),['🎤 بالصوت',false]);
chk('recognizer aborted, lang ar-SY',await p.evaluate(()=>[__sr.log.includes('abort'),__sr.langs[0],JSON.parse(localStorage.getItem('kh:srl'))]),[true,'ar-SY','ar-SY']);
chk('raw text kept',await p.$eval('#sc-raw',e=>e.textContent.includes('لمبة ليد 30 واط')),true);
// اللغة غير مدعومة ← اللهجة التالية
await p.evaluate(()=>{__sr.langs=[];__sr.fail=['language-not-supported'];__sr.queue.push('مفتاح مفرد 6 بسعر 3000')});
await p.click('#sc-mic');await W(600);await p.click('#sc-mic');await W(80);
chk('lang fallback',await p.evaluate(()=>[__sr.langs.slice(0,2),JSON.parse(localStorage.getItem('kh:srl'))]),[['ar-SY','ar-JO'],'ar-JO']);
chk('fallback row',(await rows()).slice(-1),[['مفتاح مفرد','6','قطعة','3000','➕ مادة جديدة · برايز ومفاتيح',true]]);
// الإذن مرفوض
await p.evaluate(()=>{__sr.fail=['not-allowed']});await p.click('#sc-mic');await W(150);
chk('permission message',await p.$eval('#sc-st',e=>e.textContent.includes('الميكروفون غير مسموح')),true);
chk('mic idle after refusal',await p.$eval('#sc-mic',e=>e.textContent),'🎤 بالصوت');
await p.screenshot({path:D+'test/t21-sheet.png'});
// لا تجاوز أفقي بعرض 360
chk('no horizontal overflow',await p.evaluate(()=>{const m=document.querySelector('#modals .modal');return [document.documentElement.scrollWidth<=360,m.scrollWidth<=m.clientWidth+1]}),[true,true]);
// حذف سطر
const before=(await rows()).length;await p.click('#sc-rows .sc-row:last-child [data-f=x]');await W(60);
chk('row removed',(await rows()).length,before-1);
// «إضافة إلى المواد فقط»
await p.click('#sc-bar [data-sc=items]');await W(300);
chk('sheet closed',await p.$$eval('#modals .mback',a=>a.length),0);
const items=await p.evaluate(()=>__T.M.itemList.map(i=>[i.n,i.c,i.u,i.cost,i.pr,i.pw,i.pj]).sort());
chk('new item from voice (prices from markups)',items.find(i=>i[0]==='لمبة ليد 30 واط'),['لمبة ليد 30 واط','إنارة وليدات','قطعة',9000,11700,10350,10800]);
chk('unchecked row not added',items.some(i=>i[0]==='محول ستلايت'),false);
chk('existing costs updated',await p.evaluate(()=>['A','B','C','D'].map(id=>__T.M.items[id].cost)),[26000,1400,2500,31000]);
chk('no stock change',await p.evaluate(()=>['A','B','C'].map(id=>__T.M.stock[id])),[0,0,0]);
chk('view is items',await p.evaluate(()=>__T.ui.view),'items');
// «فاتورة شراء بهذه المواد»
await p.click('[data-act=itemsMenu]');await W(120);await p.click('#modals .tiles [data-act=scanItems]');await W(150);
await p.fill('#sc-tx','قاطع 16 أمبير 10 بسعر 27000\nلفة شريط 2.5 بسعر 150000\nديمر 2 بسعر 18000');await p.click('#sc-add');await W(120);
await p.click('#sc-bar [data-sc=buy]');await W(400);
const ed=await p.evaluate(()=>({v:__T.ui.view,k:__T.ui.ed&&__T.ui.ed.k,L:__T.ui.ed.L.map(l=>[l.n,l.u,l.f||1,l.q,l.p,l.c])}));
chk('buy editor opened',[ed.v,ed.k],['sell','buy']);
chk('buy lines',ed.L,[['قاطع 1 فاز 16 أمبير','قطعة',1,10,27000,27000],['شريط 2.5 مم','لفة',100,1,150000,150000],['ديمر','قطعة',1,2,18000,18000]]);
chk('new item created before the invoice',await p.evaluate(()=>{const it=__T.M.itemList.find(i=>i.n==='ديمر');return it&&[it.cost,it.u]}),[18000,'قطعة']);
// من داخل محرر الشراء: الزر ← إضافة إلى الفاتورة نفسها
chk('editor has the scan button',!!(await p.$('.ed-pick [data-act=scanItems]')),true);
await p.click('.ed-pick [data-act=scanItems]');await W(150);
chk('editor-mode action',await p.$eval('#sc-bar',e=>e.textContent.includes('إضافة')),false);
await p.fill('#sc-tx','قاطع 16 أمبير 5 بسعر 27000\nبريزة مزدوجة 20 بسعر 2500');await p.click('#sc-add');await W(120);
chk('editor-mode button text',await p.$eval('#sc-bar [data-sc=ed]',e=>e.textContent),'إضافة إلى فاتورة شراء');
await p.click('#sc-bar [data-sc=ed]');await W(250);
const L2=await p.evaluate(()=>__T.ui.ed.L.map(l=>[l.n,l.q,l.p]));
chk('merged into the open invoice',L2,[['قاطع 1 فاز 16 أمبير',15,27000],['شريط 2.5 مم',1,150000],['ديمر',2,18000],['بريزة مزدوجة',20,2500]]);
chk('lines drawn',await p.$$eval('#ed-lines .ln',a=>a.length),4);
// الحفظ: المخزون والكلفة
await p.click('[data-act=edParty]');await W(100);await p.fill('#pp-q','النور');await W(60);await p.click('#pp-l .li');await W(80);
await p.click('[data-act=edSave]');await W(200);for(let k=0;k<3;k++){const ok=await p.$('#modals [data-ok]');if(!ok)break;await ok.click();await W(150)}
await p.evaluate(()=>document.querySelectorAll('#modals .mback').forEach(m=>m.close?m.close():m.remove()));await W(100);
const buy=await p.evaluate(()=>__T.M.all.filter(t=>t.k==='buy')[0]);
chk('buy saved',buy&&[buy.tot,buy.L.length],[15*27000+150000+36000+50000,4]);
chk('stock after buy',await p.evaluate(()=>[__T.M.stock.A,__T.M.stock.B,__T.M.stock.C]),[15,100,20]);
chk('cost per meter from roll',await p.evaluate(()=>__T.M.items.B.cost),1500);
// الإصدار السحابي (الملف الواحد): لا زر صورة
await p.evaluate(()=>{__T.S.mode='cloud';__T.scanSheet()});await W(120);
chk('no photo button in cloud mode',!!(await p.$('#sc-img')),false);
await p.evaluate(()=>{document.querySelector('#modals .mback').close();__T.S.mode='local'});
// متصفح بلا تعرّف على الصوت
await p.evaluate(()=>{delete window.webkitSpeechRecognition;delete window.SpeechRecognition;__T.scanSheet()});await W(120);await p.click('#sc-mic');await W(80);
chk('no speech api hint',await p.$eval('#sc-st',e=>e.textContent.includes('ميكروفون لوحة المفاتيح')),true);
chk('textarea focused',await p.evaluate(()=>document.activeElement&&document.activeElement.id),'sc-tx');
chk('no page errors',errs,[]);
for(const r of R)console.log(r[0],r[1],r[0]==='FAIL'?'\n   got  '+r[2]+'\n   want '+r[3]:'');
console.log(R.filter(r=>r[0]==='PASS').length+' PASS, '+R.filter(r=>r[0]==='FAIL').length+' FAIL');await b.close()})();
