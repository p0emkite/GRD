import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const src=await readFile(new URL('../src/run-storage.js',import.meta.url),'utf8');
const result=await new Function('return async()=>{'+"let disk=new Map(),local=new Map(),blocked=false,opens=0,failPut=false,failGet=false;\nconst fakeDB={close(){},objectStoreNames:{contains:()=>true}};\nconst globalThis={indexedDB:true};\nconst indexedDB={open(){opens++;const req={result:fakeDB};Promise.resolve().then(()=>blocked?req.onblocked():req.onsuccess());return req}};\nconst localStorage={removeItem:k=>local.delete(k)};\nconst storeRead=(k,f)=>local.get(k)??f,storeWrite=(k,v)=>{local.set(k,JSON.parse(JSON.stringify(v)));return true};\nconst saveKey=()=> 'qa',toast=()=>{},$=()=>({open:false}),renderSetup=()=>{};"+'\n'+src+'\n'+"const save=(gold)=>({version:2,state:{gold,done:false,recorded:false},pool:[],config:{mode:'normal'}});\nconst flush=async()=>{await Promise.all([...runWrites.values()])};\nconst reload=async()=>{await flush();runCache=new Map();await loadRunCache()};\nrunDisk=async(k,a,v)=>{if(a==='get'){if(failGet)throw Error('read failure');return disk.get(k)}if(failPut)throw Error('write failure');disk.set(k,JSON.parse(JSON.stringify(v)))};\nblocked=true;let rejected=false;try{await runDB()}catch{rejected=true}blocked=false;const recovered=await runDB()===fakeDB;\nwriteRun('qa',save(1000));await flush();failPut=true;writeRun('qa',save(2200));await flush();await reload();const fallback=readRun().state.gold;\nfailPut=false;await reload();const migrated=readRun().state.gold,localCleared=!local.has('qa');\nfailPut=true;removeRun('qa');await flush();await reload();const noResurrection=readRun()===null;\nfailPut=false;await reload();const tombstoneDisk=disk.get('qa')._grdDeleted===true;\nwriteRun('qa',save(500));await flush();await reload();const newRun=readRun().state.gold;\nlet release;const original=runDisk;runDisk=async(k,a,v)=>{if(a==='put'&&v.state?.gold===700){await new Promise(r=>release=r);throw Error('stale failure')}return original(k,a,v)};\nwriteRun('qa',save(700));while(!release)await Promise.resolve();removeRun('qa');release();await flush();await reload();const staleWriteBlocked=readRun()===null;\nrunDisk=original;runCache=new Map();disk.set('qa',save(300));local.set('qa',save(900));await loadRunCache();const legacy=readRun().state.gold;\nrunCache=new Map();failGet=true;await loadRunCache();failGet=false;await loadRunCache();const retryRead=readRun().state.gold;\nreturn {rejected,recovered,opens,fallback,migrated,localCleared,noResurrection,tombstoneDisk,newRun,staleWriteBlocked,legacy,retryRead,completedRejected:!writeRun('qa',{...save(1),state:{done:true}})};"+'}')()();
assert.deepEqual(result,{"rejected":true,"recovered":true,"opens":2,"fallback":2200,"migrated":2200,"localCleared":true,"noResurrection":true,"tombstoneDisk":true,"newRun":500,"staleWriteBlocked":true,"legacy":900,"retryRead":900,"completedRejected":true});
console.log('PASS storage recovery',result);

 // Exercise actual IndexedDB and localStorage in an isolated browser profile, including reloads.
 const {chromium}=await import('playwright');
 const browser=await chromium.launch({headless:true});
 try{
  const origin='http://127.0.0.1:8765',page=await browser.newPage();
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const boot=async()=>{await page.goto(origin+'/index.html');if(await page.locator('#entryGuest').isVisible())await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);await page.locator('#launchTour').waitFor({state:'visible'})};
  await boot();
  const key='grd-storage-qa-isolated';
  await page.evaluate(async key=>{
   const snap=(gold,stamp)=>({version:2,state:{gold,done:false},pool:[],_grdSaveStamp:stamp});
   await runDisk(key,'put',snap(1000,100));storeWrite(key,snap(2200,200));
   if(readRun(key)!==null)throw Error('unvalidated fallback exposed');
   await loadRunCache(key);
  },key);
  assert.equal(await page.evaluate(key=>readRun(key).state.gold,key),2200);
  await boot();await page.evaluate(key=>loadRunCache(key),key);
  assert.equal(await page.evaluate(key=>readRun(key).state.gold,key),2200);
  await page.evaluate(async key=>{removeRun(key);await Promise.all([...runWrites.values()])},key);
  await boot();await page.evaluate(key=>loadRunCache(key),key);
  assert.equal(await page.evaluate(key=>readRun(key),key),null);
  assert.equal(await page.evaluate(async key=>(await runDisk(key,'get'))._grdDeleted,key),true);
  await page.evaluate(async key=>{writeRun(key,{version:2,state:{gold:500,done:false},pool:[]});await Promise.all([...runWrites.values()])},key);
  await boot();await page.evaluate(key=>loadRunCache(key),key);
  assert.equal(await page.evaluate(key=>readRun(key).state.gold,key),500);
  console.log('PASS actual browser IndexedDB reload, tombstone and replacement run');
 }finally{await browser.close()}
