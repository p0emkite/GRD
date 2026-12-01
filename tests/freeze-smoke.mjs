import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1648,height:800}});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);await page.locator('#poolGrid .pool-tile[data-group="fromis9"] .pool-card').click();await page.locator('#launchTour').click();await page.waitForFunction(()=>!state.setup);
 // Inject a one-shot rendering error on the exact wave transition. Do not alter game logic.
 for(const speed of [1,2,3]){
 await page.evaluate(speed=>{state.wave=3;state.cleared=3;state.batches=[];state.enemies=[];state.nextIn=.1;state.speed=speed;state.units=[];const orig=renderExtras;renderExtras=function(){renderExtras=orig;throw Error('injected wave render failure')};},speed);
 await page.waitForFunction(()=>state.wave===4&&state.enemies.length>0&&state.nextIn<49.8);
 assert.match(await page.locator('#wave').textContent(),/ROUND 4/);
 }
 // Assemble fromis_9 and inject a failure in optional focus and the UI render.
 await page.evaluate(()=>{state.enemies=[];state.batches=[];state.nextIn=30;state.units=[];state.gold=3000;const g=groups.find(g=>g.id==='fromis9');for(const n of g.members)addUnit('member',n);state.revealed.delete(g.id);const orig=renderExtras;renderExtras=function(){renderExtras=orig;throw Error('injected combo render failure')};const b=$('revealSkip'),focus=b.focus;b.focus=function(){b.focus=focus;throw Error('injected focus failure')};combine(g.id);});
 await page.waitForFunction(()=>state.paused&&!$('groupCinematic').hidden);
 assert.equal(await page.evaluate(()=>state.units.filter(u=>u.gid==='fromis9').length),1);
 await page.evaluate(()=>{clearTimeout(revealTimer);revealDeadline=Date.now()-1});
 await page.waitForFunction(()=>!state.paused&&$('groupCinematic').hidden&&state.nextIn<29.9);
 assert.equal(await page.evaluate(()=>state.units.filter(u=>u.gid==='fromis9').length),1);
 // Missing reveal DOM must not leave the simulation paused.
 await page.evaluate(()=>{state.revealed.delete('fromis9');const el=$('groupCinematic'),img=el.querySelector('img');img.remove();try{showGroupReveal(groups.find(g=>g.id==='fromis9'))}finally{el.querySelector('.cinematic-art').prepend(img)}});
 assert.equal(await page.evaluate(()=>state.paused),false);
 assert.ok(await page.evaluate(()=>runtimeIssues.some(x=>x.phase==='group reveal')));
 // One-shot engine failure must recover silently, then repeated errors must expose the manual button.
 await page.evaluate(()=>{resetRuntimeRecovery();state.nextIn=30;window.realTickForRecovery=tick;let once=true;tick=function(dt){if(once){once=false;throw Error('transient engine test')}return window.realTickForRecovery(dt)}});
 await page.waitForFunction(()=>runtimeRecovery?.attempts===1&&!runtimeFault&&!state.paused&&state.nextIn<29.9);
 assert.equal(await page.locator('#runtimeRetry').isVisible(),false);
 assert.ok(!(await page.locator('#liveTicker').textContent()).includes('자동 복구 실패'));
 await page.evaluate(()=>{resetRuntimeRecovery();tick=function(){throw Error('persistent engine test')}});
 await page.waitForFunction(()=>runtimeFault&&!runtimeFault.automatic&&state.paused&&runtimeRecovery?.attempts===2);
 assert.equal(await page.locator('#runtimeRetry').isVisible(),true);
 await page.evaluate(()=>{tick=window.realTickForRecovery});
 await page.locator('#runtimeRetry').click();
 await page.waitForFunction(()=>!runtimeFault&&!state.paused);
 assert.equal(await page.locator('#runtimeRetry').isVisible(),false);
 await page.evaluate(()=>advanceRuntimeRecovery(5));
 assert.equal(await page.evaluate(()=>runtimeRecovery===null),true);
 const settlement=await page.evaluate(()=>{const prior=state;try{state={...prior,wave:5,gold:0,dia:0,kills:0,combo:0,comboTime:0,killCredit:0,augmentQueue:[],enemies:[{hp:0,boss:true,wave:5,kind:'boss'}],batches:[{wave:5,pending:1}]};const orig=queueAugment;queueAugment=function(w){queueAugment=orig;orig(w);throw Error('injected after queue')};try{settleDefeated()}catch{}settleDefeated();settleDefeated();return {kills:state.kills,dia:state.dia,queue:state.augmentQueue.length,pending:state.batches[0].pending,enemies:state.enemies.length}}finally{state=prior}});assert.deepEqual(settlement,{kills:1,dia:1,queue:1,pending:0,enemies:0});
 console.log('Wave transitions, reveal recovery, silent retry, manual fallback and reward settlement passed');
}finally{await browser.close()}
