import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1920,height:1080},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');
 await page.locator('#launchTour').waitFor({state:'visible'});
 assert.equal(await page.locator('#setupStudio').isVisible(),false);
 assert.equal(await page.locator('#producerAdmin').isVisible(),false);
 await page.locator('#modeSelect').selectOption('random');
 assert.equal(await page.locator('.pool-card:not(:disabled)').count(),0);
 await page.locator('#launchTour').click();await page.locator('#tourSetup').waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>new Set(runConfig.pool).size),8);
 assert.equal(await page.evaluate(()=>runConfig.mode),'random');
 assert.equal(await page.evaluate(()=>!!stageRule()),true);
 await page.locator('#targetMode').selectOption('boss');
 assert.equal(await page.evaluate(()=>state.targetMode),'boss');
 const before=await page.locator('#board').boundingBox();
 await page.evaluate(()=>{const b=document.getElementById('stageEventBar');b.hidden=false;b.textContent='테스트';});
 await page.waitForTimeout(150);const after=await page.locator('#board').boundingBox();
 for(const k of ['x','y','width','height'])assert.ok(Math.abs(before[k]-after[k])<1,'stable board '+k);
 await page.evaluate(()=>{state.done=true;openNewTour()});
 await page.getByRole('button',{name:'설정',exact:true}).last().click();
 await page.locator('#qualitySelect').selectOption('low');await page.locator('#batchLimit').fill('3');
 await page.locator('#settingsDialog').getByRole('button',{name:'저장',exact:true}).click();
 assert.equal(await page.evaluate(()=>qualityMode()),'low');
 await page.getByRole('button',{name:'체험 튜토리얼'}).click();
 for(let i=0;i<12;i++){
  const step=await page.evaluate(()=>state.tutorialStep);
  if(step>=6)break;
  if(await page.locator('#revealSkip').isVisible())await page.locator('#revealSkip').click();
  await page.locator('#guideAction').click();await page.waitForTimeout(100);
 }
 assert.ok(await page.evaluate(()=>state.tutorialStep>=6),'tutorial proceeds');
 await page.evaluate(()=>{state.done=false;finish(false,'QA')});
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'공연 포스터 저장'}).click();assert.match((await download).suggestedFilename(),/\.png$/);
 assert.deepEqual(errors,[]);
 await page.setViewportSize({width:390,height:844});await page.reload();await page.locator('#launchTour').waitFor({state:'visible'});assert.equal(await page.locator('#setupStudio').isVisible(),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile width');
 console.log('Producer browser QA passed');
} finally {await browser.close()}
