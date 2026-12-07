const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/456348499498/scratchpad/kahraba/test/';
(async()=>{
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const p=await ctx.newPage();await p.addInitScript(()=>{if(!localStorage.getItem('kh:role'))localStorage.setItem('kh:role','"shop"')});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.route('**/fonts.gstatic.com/**',r=>r.abort());
await p.goto('file://'+OUT+'../out/index.html');await p.waitForTimeout(500);
const ok=async()=>{await p.click('#modals [data-ok]');await p.waitForTimeout(100)};
await p.screenshot({path:OUT+'01-home-empty.png'});
// settings
await p.goto('file://'+OUT+'../out/index.html#settings');await p.waitForTimeout(200);
await p.fill('#sf [name=name]','كهربائيات النور');await p.fill('#sf [name=phone]','0933123456');await p.fill('#sf [name=cash0]','100000');
await p.click('#sf button.pri');await p.waitForTimeout(200);
console.log('shop:',await p.textContent('#shop'));
// starter items
await p.click('a[href="#items"]');await p.waitForTimeout(200);
await p.click('[data-act=starter]');await ok();await p.waitForTimeout(200);
console.log('items count:',await p.evaluate(()=>document.querySelectorAll('#il tbody tr').length));
// set prices for 3 items via edit
async function setItem(name,cost,pr,pw,pj,q0,min){
  await p.fill('[data-in=iq]',name);await p.waitForTimeout(100);
  await p.click('#il tbody tr >> nth=0');await p.waitForTimeout(100);
  const m='#modals .mback:last-child ';
  await p.fill(m+'[name=cost]',String(cost));await p.fill(m+'[name=pr]',String(pr));await p.fill(m+'[name=pw]',String(pw));await p.fill(m+'[name=pj]',String(pj));
  await p.fill(m+'[name=q0]',String(q0));await p.fill(m+'[name=min]',String(min));await p.click(m+'form button.pri');await p.waitForTimeout(100);
}
await setItem('قاطع 1 فاز 16',10000,15000,13000,14000,50,10);
await setItem('بريزة أرضي',5000,8000,7000,7500,100,20);
await setItem('شريط 2.5',1000,1500,1300,1400,500,100);
await setItem('لمبة ليد 12',4000,6000,5200,5500,8,10);
await p.fill('[data-in=iq]','');await p.waitForTimeout(100);
await p.screenshot({path:OUT+'02-items.png'});
// workshop + job
await p.click('a[href="#jobs"]');await p.waitForTimeout(150);
await p.click('[data-act=jobNew]');await p.waitForTimeout(100);
await p.fill('#modals [name=n]','بيت أبو خالد — حي الأربعين');
await p.click('#jw');await p.waitForTimeout(100);
await p.fill('#pp-q','ورشة أبو سمير');await p.click('#pp-new');await p.waitForTimeout(100);
await p.fill('#modals .mback:last-child [name=ph]','0944555666');await p.click('#modals .mback:last-child form button.pri');await p.waitForTimeout(100);
await p.fill('#modals [name=own]','أبو خالد');await p.click('#modals form button.pri');await p.waitForTimeout(200);
console.log('job view h1:',await p.textContent('main h1'));
// issue
await p.click('[data-act=new][data-k=issue]');await p.waitForTimeout(200);
await p.fill('#ed-q','قاطع 16');await p.waitForTimeout(100);await p.press('#ed-q','Enter');
await p.fill('#ed-q','بريزة ارضي');await p.waitForTimeout(100);await p.press('#ed-q','Enter');
await p.fill('#ed-q','شريط 2.5');await p.waitForTimeout(100);await p.press('#ed-q','Enter');
await p.fill('input[data-in=q][data-i="0"]','10');await p.fill('input[data-in=q][data-i="1"]','20');await p.fill('input[data-in=q][data-i="2"]','200');
await p.click('[data-act=addSvc]');await p.fill('input[data-in=p][data-i="3"]','50000');
await p.screenshot({path:OUT+'03-issue.png',fullPage:true});
await p.click('[data-act=edSave]');await p.waitForTimeout(300);
await p.screenshot({path:OUT+'04-issue-saved.png'});
await p.click('#modals [data-x]');await p.waitForTimeout(100);
console.log('after issue view:',await p.textContent('main h1'));
// return leftovers
await p.click('[data-act=new][data-k=wret]');await p.waitForTimeout(200);
console.log('wret lines:',await p.evaluate(()=>document.querySelectorAll('#ed-lines .ln').length));
await p.fill('input[data-in=q][data-i="1"]','3');await p.fill('input[data-in=q][data-i="2"]','45');
await p.screenshot({path:OUT+'05-wret.png',fullPage:true});
await p.click('[data-act=edSave]');await p.waitForTimeout(300);await p.click('#modals [data-x]');await p.waitForTimeout(100);
await p.screenshot({path:OUT+'06-job.png',fullPage:true});
const kp=await p.evaluate(()=>[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\n/g,' ')));console.log('job kpis:',kp);
// receipt partial payment
await p.click('[data-act=vch][data-k=rcpt]');await p.waitForTimeout(100);await p.fill('#modals [name=amt]','200000');await p.click('#modals form button.pri');await p.waitForTimeout(200);await p.click('#modals [data-x]');
console.log('job kpis2:',await p.evaluate(()=>[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\n/g,' '))));
// retail sale cash
await p.click('a[href="#sell"]');await p.waitForTimeout(200);
await p.fill('#ed-q','لمبة ليد 12');await p.press('#ed-q','Enter');await p.click('[data-act=qp][data-i="0"]');
await p.fill('#ed-paid','20000');await p.waitForTimeout(100);
console.log('rem:',await p.textContent('#t-rem'));
await p.screenshot({path:OUT+'07-sale.png',fullPage:true});
await p.click('[data-act=edSave]');await p.waitForTimeout(300);
await p.screenshot({path:OUT+'08-receipt.png'});
await p.click('#modals [data-x]');
// credit sale, wholesale, needs customer
await p.click('[data-act=seg][data-n=lv][data-v=w]');await p.fill('#ed-q','قاطع 16');await p.press('#ed-q','Enter');
await p.click('[data-act=pnone]');await p.click('[data-act=edSave]');await p.waitForTimeout(200);
console.log('toast:',await p.textContent('#toast'));
await p.click('[data-act=edParty]');await p.fill('#pp-q','محل الأمل');await p.click('#pp-new');await p.click('#modals .mback:last-child form button.pri');await p.waitForTimeout(200);
await p.click('[data-act=edSave]');await p.waitForTimeout(300);await p.click('#modals [data-x]');
// expense
await p.goto('file://'+OUT+'../out/index.html#cash');await p.waitForTimeout(200);
await p.click('[data-act=vch][data-k=exp]');await p.fill('#modals [name=amt]','15000');await p.click('#modals form button.pri');await p.waitForTimeout(200);await p.click('#modals [data-x]');
await p.screenshot({path:OUT+'09-cash.png',fullPage:true});
console.log('cash kpis:',await p.evaluate(()=>[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\n/g,' '))));
for(const v of ['home','reports','people','docs','orders','more','buy']){await p.goto('file://'+OUT+'../out/index.html#'+v);await p.waitForTimeout(250);await p.screenshot({path:OUT+`10-${v}.png`,fullPage:true});}
console.log('home kpis:',await p.evaluate(()=>{location.hash='home';return 1}));await p.waitForTimeout(200);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\n/g,' '))));
// reload persistence
await p.reload();await p.waitForTimeout(600);console.log('after reload home kpis:',await p.evaluate(()=>[...document.querySelectorAll('.hero-main,.hero-stats a')].map(k=>k.innerText.replace(/\n/g,' '))));
console.log('ERRORS:',errs);
await b.close();})();
