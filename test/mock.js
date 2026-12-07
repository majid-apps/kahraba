// in-page mock of claude.use('db') persisted in localStorage 'mockdb'
(()=>{const K='mockdb';const load=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return {}}};let store=load();
const save=()=>localStorage.setItem(K,JSON.stringify(store));const subs=[];window.__offline=false;window.__writes=0;
const merge=(a,b)=>{const o={...a};for(const k in b){const v=b[k];o[k]=(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))?merge(o[k],v):v}return o};
const snapOf=(id,data,fc)=>({id,exists:!!data,data:()=>data?Object.freeze(JSON.parse(JSON.stringify(data))):undefined,metadata:{fromCache:!!fc,hasPendingWrites:false}});
const notify=(path,type)=>{const [c,id]=path.split('/');for(const s of subs)if(s.c===c)setTimeout(()=>s.next({docs:[],size:0,empty:false,metadata:{fromCache:false},docChanges:()=>[{type,doc:snapOf(id,store[path])}]}),5)};
const chk=()=>{if(window.__offline)return Promise.reject({code:'unavailable',message:'off'});window.__writes++;return null};
const doc=path=>({path,id:path.split('/')[1],
 get:async()=>{const e=chk();if(e)return e;return snapOf(path.split('/')[1],store[path])},
 set:async d=>{const e=chk();if(e)return e;const isNew=!store[path];store[path]=JSON.parse(JSON.stringify(d));save();notify(path,isNew?'added':'modified')},
 update:async d=>{const e=chk();if(e)return e;if(!store[path])throw {code:'invalid_argument',message:'missing'};store[path]=merge(store[path],JSON.parse(JSON.stringify(d)));save();notify(path,'modified')},
 delete:async()=>{delete store[path];save();notify(path,'removed')}});
const db={doc,collection:c=>({path:c,doc:id=>doc(c+'/'+id),onSnapshot(next,err){const s={c,next};subs.push(s);
  setTimeout(()=>{const ch=Object.keys(store).filter(p=>p.startsWith(c+'/')).map(p=>({type:'added',doc:snapOf(p.split('/')[1],store[p])}));next({docs:[],size:ch.length,empty:!ch.length,metadata:{fromCache:false},docChanges:()=>ch})},30);return ()=>{}}})};
window.__store=()=>store;window.__ext=(path,pay)=>{store[path]=merge(store[path]||{},pay);save();notify(path,'modified')};
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save:async o=>{window.__saved=o;return {status:'saved'}}}:null};})();
