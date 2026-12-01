import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:930}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);await page.locator('#launchTour').waitFor({state:'visible'});
 await page.evaluate(async()=>{await loadRunCache();writeRun(saveKey(),{version:2,state:{gold:1234,done:false},pool:[],config:{mode:'normal'}});await Promise.all([...runWrites.values()])});
 const before=await page.evaluate(()=>JSON.stringify(profile));
 await page.locator('#lobbyMenu summary').click();await page.getByRole('button',{name:'연습 모드',exact:true}).click();await page.locator('#practiceGroup').selectOption('ive');await page.locator('#practiceGroup2').selectOption('qwer');await page.locator('#practiceTier').selectOption('3');await page.locator('#practiceUpgrade').selectOption('4');await page.locator('#practiceMythic').check();await page.locator('#practiceMastery').fill('2');await page.locator('#practiceEnemy').selectOption('boss');await page.locator('#practiceRound').fill('25');await page.getByRole('button',{name:'연습 시작',exact:true}).click();
 const setup=await page.evaluate(()=>({practice:!!runConfig.practice,modeLimit:modeLimit(),units:state.units.map(u=>[u.gid,u.level,u.mythic,u.mastery,progressFor(u.gid).level]),save:saveRun(false),stored:readRun().state.gold}));
 assert.equal(setup.practice,true);assert.equal(setup.modeLimit,25);assert.deepEqual(setup.units,[['ive',3,true,2,4],['qwer',3,true,2,4]]);assert.equal(setup.save,false);assert.equal(setup.stored,1234);
 await page.evaluate(()=>{startWave();const b=state.batches.at(-1);if(b.spawned===0)spawn(b);state.enemies[0].hp=0;tick(.05);if(!state.done)finish(true)});
 assert.ok(await page.locator('#showSummary').textContent().then(x=>x.includes('기록 제외')));
 assert.equal(await page.evaluate(()=>JSON.stringify(profile)),before);assert.equal(await page.evaluate(()=>readRun().state.gold),1234);
 await page.locator('#end').getByRole('button',{name:'새 게임'}).click();
 await page.locator('#modeSelect').selectOption('daily');assert.ok(await page.locator('#dailyInfo').isVisible());await page.locator('#modeSelect').selectOption('normal');assert.ok(!(await page.locator('#dailyInfo').isVisible()));
 await page.locator('#lobbyMenu summary').click();await page.getByRole('button',{name:'도감 · 기록',exact:true}).click();assert.equal(await page.locator('.meta-group').count(),30);assert.equal(await page.locator('#profileAchievements > div').count(),10);await page.locator('#profileDialog').getByRole('button',{name:'닫기',exact:true}).click();
 await page.locator('#launchTour').click();await page.waitForFunction(()=>!state.setup&&!runConfig.practice);
 const result=await page.evaluate(()=>{const g=groups[0],u=addUnit('group',g.id);recordRunDamage(u,100);recordRunDamage(u,200);spendRunGold(100);state.units=state.units.filter(v=>v!==u);const result=makeShowResult(false);return {damage:result.lineup[0].damage,spent:result.summary.spent,collection:collectionLevel(g),board:result.board,aura:supportAura([.25,.20]),growth:rosterGrowth({members:Array(9)},{level:3,mythic:true},7)}});
 assert.equal(result.damage,300);assert.equal(result.spent,100);assert.equal(result.collection,1);assert.equal(result.board,'normal');assert.equal(result.aura,.32);assert.equal(result.growth,1.12);assert.deepEqual(errors,[]);
 console.log('PASS isolated practice, collection, cumulative damage, achievements, daily UI and balance rules');
}finally{await browser.close()}
