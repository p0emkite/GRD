import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true}),origin='http://127.0.0.1:8765';
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');
 await page.locator('#launchTour').waitFor({state:'visible'});
 await page.locator('#launchTour').tap();
 await page.locator('#tourSetup').waitFor({state:'hidden'});
 await page.waitForFunction(()=>portraitBattle()&&$('board').height>$('board').width);
 await page.evaluate(()=>{state.nextIn=999;state.guideDismissed=true;render()});
 async function fit(w,h){
  await page.setViewportSize({width:w,height:h});
  await page.waitForFunction(()=>portraitBattle());
  await page.waitForTimeout(180);
  const r=await page.evaluate(()=>{
   const box=id=>{const e=$(id),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right,visible:!!e.getClientRects().length}};
   return {view:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.body.scrollWidth,document.body.scrollHeight,scrollX,scrollY],board:box('board'),rail:box('rosterRail'),actions:box('portraitActions'),btns:['portraitNormal','portraitBatch','portraitGamble','portraitTrain','portraitUltimate','portraitNext','portraitSort','portraitExpand','portraitChoose'].map(box)}
  });
  console.log('portrait layout',w,h,JSON.stringify(r));
  assert.ok(r.scroll[0]<=w+2&&r.scroll[1]<=h+2&&r.scroll[2]<=w+2&&r.scroll[3]<=h+2,'no page scroll');
  assert.equal(r.scroll[4],0);assert.equal(r.scroll[5],0);
  assert.ok(r.board.h>r.board.w&&r.board.h>=h*.40&&r.board.w>=120,'large portrait field');
  for(const b of r.btns)assert.ok(b.visible&&b.y>=0&&b.bottom<=h+1&&b.right<=w+1,'all controls visible');
 }
 for(const [w,h] of [[390,844],[360,640],[320,568],[430,932],[768,1024]])await fit(w,h);
 await fit(390,844);
 const rect=()=>page.locator('#board').boundingBox();
 const before=await rect();await page.locator('#portraitRosterToggle').tap();assert.equal(await page.locator('#portraitRosterToggle').getAttribute('aria-expanded'),'true');assert.deepEqual(await rect(),before,'expanded rail does not move field');
 await page.locator('#portraitRosterToggle').tap();
 assert.equal(await page.locator('#portraitRosterToggle').getAttribute('aria-expanded'),'false');
 assert.deepEqual(await rect(),before);
 await page.locator('#portraitNormal').tap();assert.equal(await page.evaluate(()=>state.units.length),1);
 await page.locator('#portraitSpeed3').tap();assert.equal(await page.evaluate(()=>state.speed),3);
 await page.locator('#portraitSpeed1').tap();
 await page.locator('#portraitExpand').tap();assert.equal(await page.evaluate(()=>state.stageLevel),2);
 const a=await page.evaluate(()=>{const u=state.units[0];return {id:u.id,slot:u.slot,p:boardScreenPoint(slots[u.slot]),dest:unlockOrder.find(i=>i!==u.slot&&isSlotOpen(i))}});
 await page.touchscreen.tap(a.p.x,a.p.y);
 assert.equal(await page.evaluate(()=>selected),a.id,'touch maps to logical slot');
 await page.evaluate(()=>{hideUnitMenu();mobileMoveMode()});
 const b=await page.evaluate(i=>boardScreenPoint(slots[i]),a.dest);
 await page.touchscreen.tap(b.x,b.y);
 assert.equal(await page.evaluate(id=>state.units.find(u=>u.id===id).slot,a.id),a.dest,'touch move');
 await page.evaluate(()=>{hideUnitMenu();state.gold=10000;state.dia=3;state.stageLevel=stageCaps.length;state.units=[];const g=groups[0];state.revealed.add(g.id);for(const n of g.members.slice(0,-1))addUnit('member',n);render()});
 const combo=page.locator('#combineReady .ready-group:not(:disabled)').first();await combo.waitFor({state:'visible'});
 const br=await rect(),cr=await combo.boundingBox();assert.ok(cr.x>=br.x+br.width*.45&&cr.y<br.y+br.height*.25,'combine overlay top right');
 await combo.tap();assert.equal(await page.evaluate(()=>state.units.filter(u=>u.type==='group').length),1);assert.equal(await page.evaluate(()=>state.dia),0);
 await page.evaluate(()=>{stopReveal();state.guideDismissed=true;state.nextIn=999;render()});
 await page.locator('#portraitAutoUlt').check();assert.equal(await page.evaluate(()=>state.autoUltimate),true);
 await page.locator('#portraitAutoUlt').uncheck();
 await page.locator('#portraitUltimate').tap();await page.locator('#portraitUltDialog').waitFor({state:'visible'});await page.locator('#portraitUltDialog button').last().tap();
 await page.locator('#portraitActions').getByRole('button',{name:'메뉴 ☰'}).tap();await page.locator('#portraitMenu').waitFor({state:'visible'});
 await page.locator('#portraitTarget').selectOption('boss');assert.equal(await page.evaluate(()=>state.targetMode),'boss');
 await page.locator('#portraitMenu').getByRole('button',{name:'닫기',exact:true}).tap();
 const snapshot=await page.evaluate(()=>({gold:state.gold,units:state.units.map(u=>[u.id,u.slot]),wave:state.wave,seed:runConfig.seed}));
 await page.setViewportSize({width:844,height:390});await page.waitForFunction(()=>!portraitBattle()&&$('board').width>$('board').height);
 await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>portraitBattle()&&$('board').height>$('board').width);
 assert.deepEqual(await page.evaluate(()=>({gold:state.gold,units:state.units.map(u=>[u.id,u.slot]),wave:state.wave,seed:runConfig.seed})),snapshot,'orientation keeps simulation state');
 await page.locator('#portraitNext').tap();await page.waitForFunction(()=>state.wave>=1);
 await page.waitForTimeout(1500);
 const issues=await page.evaluate(()=>runtimeIssues.filter(e=>/portrait|draw|simulation|automation/.test(e.phase)));assert.deepEqual(issues,[],'no swallowed render errors');
 assert.deepEqual(errors,[]);
 console.log('Portrait mobile battle QA passed');
}finally{await browser.close()}
