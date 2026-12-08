// أداة اختبار: نسخة من البرنامج تكشف دواله الداخلية في window.__T
const fs=require('fs');
const D='/tmp/claude-0/s/456348499498/scratchpad/kahraba/';
function harness(){
  const h=fs.readFileSync(D+'out/index.html','utf8');
  const end='\n})();\n</script>';const i=h.lastIndexOf(end);if(i<0)throw new Error('bundle end not found');
  const exp=`\nwindow.__T={get M(){return M},S,ui,LS,calc,agg,jobMat,jobRem,num,fmt,putMany,put,openEd,retEd,edFromTx,voucher,ACT,showTx,inReq,priceReq,packObj,unpackObj,openIncoming,dstr,tstr,curRole,go,render,doRebuild,backupData,restore,inQuote,matchItem,priceOf2,printHere,jobOver,lateDebts,lastPx,SY,sySync,syOff,syCall,syRecs,syDec,IDB,scParseText,scRow,scMatch,scKey,scScore,scGroup,scAtoms,scResolve,scanSheet,get SC(){return SC},STARTER,scClean,scPrep,scAiRow,aiKey,aiOrder,aiRows,aiShop,aiSet,AIP};`;
  fs.writeFileSync(D+'test/harness.html',h.slice(0,i)+exp+h.slice(i));
  return 'file://'+D+'test/harness.html';
}
module.exports={harness,D};
