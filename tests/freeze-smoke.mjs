import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1648,height:800}});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#poolGrid .pool-tile[data-group="fromis9"] .pool-card').click();await page.locator('#launchTour').click();await page.waitForFunction(()=>!state.setup);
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
 console.log('Wave transitions at 1/2/3x and fromis_9 reveal fault recovery passed');
}finally{await browser.close()}
