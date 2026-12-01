import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:930}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);await page.locator('#launchTour').waitFor({state:'visible'});
 await page.locator('#launchTour').click();await page.waitForFunction(()=>!state.setup);
 const result=await page.evaluate(()=>{
  runConfig.qa=true;state.nextIn=900;state.enemies=[];state.batches=[];
  const initial=[state.gold,state.dia],rates=[0,6,11,16].map(focusDrawRate);
  const g=groups[0],pair=(lv,gold)=>{state.units=[];state.gold=gold;state.autoEvolve=false;state.autoCast=false;const a=addUnit('group',g.id,-1,0,lv),b=addUnit('group',g.id,-1,0,lv);selected=a.id;render();return [a,b]};
  const before=runMetrics().spent;let [a,b]=pair(1,299);
  const disabled=$('detail').querySelector('.merge-button').disabled;
  const fail=!moveToSlot(a.id,b.slot)&&state.units.length===2&&state.gold===299;
  state.gold=300;const drag=moveToSlot(a.id,b.slot)&&state.units.length===1&&state.units[0].level===2&&state.gold===0;
  [a,b]=pair(2,999);state.autoEvolve=true;state.autoCast=true;state.autoCastKind='normal';
  autoCastTick(1);evolveAll(true);const reserve=state.gold===999&&state.units.length===2;
  state.gold=1000;evolveAll(true);const auto=state.units.length===1&&state.units[0].level===3&&state.gold===0;
  [a,b]=pair(1,300);b.locked=true;const locked=!mergeGroup(a.id,b.id)&&state.gold===300&&state.units.length===2;
  b.locked=false;const manual=mergeGroup(a.id,b.id)&&state.gold===0&&state.units.length===1;
  const spent=runMetrics().spent-before;state.autoCast=false;state.autoEvolve=false;
  const ratesG=[gambleTierRates.three,gambleTierRates.two];renderCasting();
  const odds=$('gambleOdds').textContent;
  return {initial,rates,disabled,fail,drag,reserve,auto,locked,manual,spent,ratesG,odds};
 });
 assert.deepEqual(result,{initial:[1800,3],rates:[.25,.22,.20,.15],disabled:true,fail:true,drag:true,reserve:true,auto:true,locked:true,manual:true,spent:1600,ratesG:[.005,.09],odds:'★ 18.1% · ★★ 1.8% · ★★★ 0.1%'});
 assert.deepEqual(errors,[]);console.log('PASS evolution economy',result);
}finally{await browser.close()}
