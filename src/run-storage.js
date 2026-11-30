'use strict';
// Versioned snapshots and durable deletion markers, compatible with existing v2 saves.
let runCache=new Map(),runDBPromise=null,runLastStamp=0;
const runWrites=new Map(),runReadReady=new Set();
function runDB(){
 if(runDBPromise)return runDBPromise;
 let pending;
 pending=new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(Error('IndexedDB unavailable'));return}
  let settled=false;const fail=error=>{if(settled)return;settled=true;reject(error||Error('저장소 연결 실패'))};
  const req=indexedDB.open('grd-runs-v3',1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('runs'))req.result.createObjectStore('runs')};
  req.onsuccess=()=>{const db=req.result;if(settled){db.close();return}settled=true;
   const reset=()=>{if(runDBPromise===pending)runDBPromise=null};db.onversionchange=()=>{db.close();reset()};db.onclose=reset;resolve(db)};
  req.onerror=()=>fail(req.error);req.onblocked=()=>fail(Error('저장소 잠김'));
 });
 runDBPromise=pending;void pending.catch(()=>{if(runDBPromise===pending)runDBPromise=null});return pending;
}
async function runDisk(key,action,value){
 const connection=runDB(),db=await connection;
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('runs',action==='get'?'readonly':'readwrite'),s=tx.objectStore('runs'),req=action==='get'?s.get(key):s.put(value,key);tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error||req.error||Error('저장 처리 실패'))})}
 catch(e){if(e?.name==='InvalidStateError'||e?.name==='NotFoundError'){if(runDBPromise===connection)runDBPromise=null;try{db.close()}catch{}}throw e}
}
function runStamp(value){return Number.isSafeInteger(value?._grdSaveStamp)&&value._grdSaveStamp>0?value._grdSaveStamp:0}
function latestRun(disk,local){if(!disk)return local||null;if(!local)return disk;return runStamp(local)>=runStamp(disk)?local:disk}
function nextRunStamp(key){runLastStamp=Math.max(Date.now(),runLastStamp+1,runStamp(runCache.get(key))+1,runStamp(storeRead(key,null))+1);return runLastStamp}
function playableRun(value){return value&&!value._grdDeleted&&value.version===2&&value.state&&!value.state.done&&!value.state.recorded&&Array.isArray(value.pool)?value:null}
function readRun(key=saveKey()){return playableRun(runCache.has(key)?runCache.get(key):runReadReady.has(key)?storeRead(key,null):null)}
function clearLocalThrough(key,entry){const local=storeRead(key,null);if(local&&runStamp(local)<=runStamp(entry))try{localStorage.removeItem(key)}catch{}}
function persistRunEntry(key,entry,manual=false){
 const prior=runWrites.get(key)||Promise.resolve();
 const job=prior.catch(()=>{}).then(async()=>{
  if(runCache.get(key)!==entry)return;
  try{await runDisk(key,'put',entry);if(runCache.get(key)===entry){clearLocalThrough(key,entry);if(manual)toast('진행 저장 완료','이 브라우저에서 이어하기','good')}}
  catch(e){if(runCache.get(key)!==entry)return;const ok=storeWrite(key,entry);if(manual||!ok)toast(ok?'진행 저장 완료':'저장 실패',ok?'대체 저장소 사용':'저장 공간 확인',ok?'good':'bad')}
 });
 runWrites.set(key,job);void job.finally(()=>{if(runWrites.get(key)===job)runWrites.delete(key)}).catch(()=>{});return job;
}
async function loadRunCache(key=saveKey()){
 try{const disk=await runDisk(key,'get');if(!runCache.has(key)){
   const local=storeRead(key,null),entry=latestRun(disk,local);
   runLastStamp=Math.max(runLastStamp,runStamp(entry));runCache.set(key,entry);
   if(entry&&entry===local){const upgraded=runStamp(entry)?entry:{...entry,_grdSaveStamp:nextRunStamp(key)};runCache.set(key,upgraded);await persistRunEntry(key,upgraded)}
  }}catch{} // Allow later retries rather than caching an unsuccessful disk read as empty.
 runReadReady.add(key);if(key===saveKey()&&$('tourSetup').open)renderSetup();
}
function writeRun(key,value,manual=false){
 if(!playableRun(value))return false;
 const entry={...JSON.parse(JSON.stringify(value)),_grdSaveStamp:nextRunStamp(key)};delete entry._grdDeleted;
 runCache.set(key,entry);void persistRunEntry(key,entry,manual);return true;
}
function removeRun(key){
 const entry={_grdDeleted:true,_grdSaveStamp:nextRunStamp(key)};runCache.set(key,entry);
 const localOK=storeWrite(key,entry);void persistRunEntry(key,entry);
 if(!localOK)console.warn('GRD: local deletion marker unavailable; IndexedDB deletion marker pending');
}
function cloudPayload(saved){const data=JSON.parse(JSON.stringify(saved));for(const g of [...data.pool,...(data.hidden||[])])for(const k of ['photo','logo','reveal','audio'])if(String(g[k]||'').startsWith('data:'))g[k]='';for(const k of Object.keys(data.photos||{}))if(String(data.photos[k]).startsWith('data:'))delete data.photos[k];return data}
async function cloudRunTransfer(upload){const btn=$('settingsDialog').open?$('cloudRunSettingsStatus'):$('cloudRunStatus');if(!profileUser){btn.textContent='GRD 계정 로그인 필요';return}const key=saveKey(),owner=profileUser.id;try{btn.textContent='연결 중…';const c=await cloudClient();if(upload){if(runConfig.practice&&!state.setup)throw Error('연습 모드는 저장하지 않습니다.');if(!state.setup&&!state.done)saveRun(false);const saved=readRun(key);if(!saved)throw Error('저장된 진행 없음');if(!confirm('클라우드 저장을 현재 진행으로 덮어쓸까요?')){btn.textContent='취소';return}const {error}=await c.from('grd_run_saves').upsert({user_id:owner,payload:cloudPayload(saved),updated_at:new Date().toISOString()});if(error)throw error;btn.textContent='클라우드 저장 완료'}else{if(!state.setup&&!state.done)throw Error('공연 준비 화면에서만 불러올 수 있습니다.');const {data,error}=await c.from('grd_run_saves').select('payload,updated_at').eq('user_id',owner).maybeSingle();if(error)throw error;if(!data)throw Error('클라우드 진행 없음');if(!confirm('클라우드 저장 ('+new Date(data.updated_at).toLocaleString()+')을 이 기기에 복원할까요?')){btn.textContent='취소';return}if(profileUser?.id!==owner||!state.setup&&!state.done)throw Error('계정 또는 게임 상태 변경');const saved=data.payload;if(!playableRun(saved))throw Error('종료되었거나 유효하지 않은 저장입니다.');writeRun(key,saved);renderSetup();btn.textContent='복원 완료 · 이어하기 선택'}}catch(e){btn.textContent=e.message||'클라우드 연결 실패'}}
