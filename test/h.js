// أداة اختبار: نسخة من البرنامج تكشف دواله الداخلية في window.__T
const fs=require('fs');
const D='/tmp/claude-0/s/456348499498/scratchpad/kahraba/';
// مفتاح البرنامج المدمج (AI_DEF) لا يُرسل في الاختبارات أبداً: يُفرَّغ في كل نسخة يفتحها المتصفح (والاختبار يضع مفتاحاً وهمياً إن احتاجه)
const KEYRE=/AI_DEF=\{k:'[^']*'\}/;
const noKey=s=>{if(!KEYRE.test(s))throw new Error('built-in key (AI_DEF) not found');return s.replace(KEYRE,"AI_DEF={k:''}")};
function blankKey(f){fs.writeFileSync(f,noKey(fs.readFileSync(f,'utf8')))}
function harness(){
  const h=noKey(fs.readFileSync(D+'out/index.html','utf8'));
  const end='\n})();\n</script>';const i=h.lastIndexOf(end);if(i<0)throw new Error('bundle end not found');
  const exp=`\nwindow.__T={get M(){return M},staffSync,staffGuard,stfAll,stfIds,stfName,lkVerify,lkLogin,stfSave,stfLog,staffPanel,isEmp,STAFF_VIEWS,lockNow,ptShare,ptPush,ptAuto,ptKick,ptPoll,ptIn,ptNew,ptInbox,ptMark,ptQuote,ptStop,ptTok,ptData,ptFetch,ptAcc,ptSent,ptSend,ptMine,get PTS(){return PTS},sendQuote,S,ui,LS,calc,agg,jobMat,jobRem,num,fmt,putMany,put,openEd,retEd,edFromTx,voucher,ACT,showTx,inReq,priceReq,packObj,unpackObj,openIncoming,dstr,tstr,curRole,go,render,doRebuild,backupData,restore,inQuote,matchItem,priceOf2,printHere,jobOver,lateDebts,lastPx,SY,sySync,syOff,syCall,syRecs,syDec,IDB,scParseText,scRow,scMatch,scKey,scScore,scGroup,scAtoms,scResolve,scanSheet,get SC(){return SC},STARTER,scClean,scPrep,scAiRow,aiKey,aiOrder,aiRows,aiShop,aiSet,AIP,AI_DEF,aiOwn,aiBad,aiDef,aiPick,SC_AIPROMPT,scProse,olData,olKeys,olKeysQ,olPush,olAuto,olKick,olFetch,olList,olSeal,olOpen,olH,olStop,cleanShop,cleanList,ordShop,openShopLink,OL,reqDraft,syDerive,olMine,lockNow,unlock,pinCfg,pinHash,LK,newsNew,NEWS,bankOf,mvOf,imgCanvas,imgFonts,IMG,imgBlob,shareImg,stmtShare,jobShare,btPrint,btBits,btEsc,btCanvas,btCfg,BT,btTest,prevRange,cmpTag,reoRows,payDays,itemStats,ndays,cntTxt,REPSEG,putOps,applyOps,yrCalc,yrOps,yrClose,yrUndo,yrCompact,yrFrom,yrSkip,yrHead,yrBk,yrTarget,yrArc,yrPanel,yrDate,docsFrom,archList,archGet,archSave,archOpen,archShare,viewExit,stmt,b0Of,q0Of,cash0Of,bank0Of,openQ,SS,saveLocal,edSave,itemMoves,repReo,repAcc,repItems,repSum};`;
  fs.writeFileSync(D+'test/harness.html',h.slice(0,i)+exp+h.slice(i));
  return 'file://'+D+'test/harness.html';
}
module.exports={harness,D,blankKey,KEYRE};
