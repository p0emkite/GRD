import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true}),origin='http://127.0.0.1:8765';
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);
 await page.locator('#launchTour').waitFor({state:'visible'});
 await page.locator('#launchTour').tap();
 await page.locator('#tourSetup').waitFor({state:'hidden'});
 await page.waitForFunction(()=>portraitBattle()&&$('board').height>$('board').width);
 await page.evaluate(()=>{state.nextIn=999;state.guideDismissed=true;render()});
 const poolCheck=await page.evaluate(()=>{clearCombatEffects();emitHitFX(1,2,3,4,'#ff0000','속사');const first=effects[0];advanceCombatEffects(1);emitAreaFX(5,6,7,'#00ff00');const second=effects[0];const result={reused:first===second,reset:second.kind==='area'&&second.radius===7&&second.tx===undefined&&second.style===undefined,active:effects.length};clearCombatEffects();return result});assert.deepEqual(poolCheck,{reused:true,reset:true,active:1},'combat effect records reused and reset');
 const projection=await page.evaluate(()=>{const v=spriteViewport();return {portrait:v.portrait,w:v.w,h:v.h}});assert.deepEqual(projection,{portrait:true,w:420,h:720},'GPU viewport follows portrait coordinates');
 async function fit(w,h){
  await page.setViewportSize({width:w,height:h});
  await page.waitForFunction(()=>portraitBattle());
  await page.waitForTimeout(180);
  const r=await page.evaluate(()=>{
   const box=id=>{const e=$(id),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right,visible:!!e.getClientRects().length}};
   return {view:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.body.scrollWidth,document.body.scrollHeight,scrollX,scrollY],board:box('board'),shell:(()=>{const r=document.querySelector('.board-shell').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}})(),rail:box('rosterRail'),actions:box('portraitActions'),btns:['portraitNormal','portraitBatch','portraitGamble','portraitTrain','portraitUltimate','portraitNext','portraitSort','portraitExpand','portraitQuickTarget'].map(box)}
  });
  console.log('portrait layout',w,h,JSON.stringify(r));
  assert.ok(r.scroll[0]<=w+2&&r.scroll[1]<=h+2&&r.scroll[2]<=w+2&&r.scroll[3]<=h+2,'no page scroll');
  assert.equal(r.scroll[4],0);assert.equal(r.scroll[5],0);
  assert.ok(r.board.h>=h*.40&&r.board.w>=120,'large portrait field');
  assert.ok(Math.abs(r.board.x-r.shell.x)<=2&&Math.abs(r.board.right-r.shell.right)<=2,'full field width');
  assert.ok(Math.abs(r.board.y-r.shell.y)<=2&&Math.abs(r.board.bottom-r.shell.bottom)<=2,'full field height');
  assert.ok(r.board.x-r.rail.right<=5,'no unused lateral gap');
  const mapping=await page.evaluate(()=>{const r=canvas.getBoundingClientRect(),g=portraitGlyphScale(r);return {all:slots.every((s,i)=>{const p=boardScreenPoint(s,r);return slotAt(pointer({clientX:p.x,clientY:p.y}))===i}),circle:Math.abs(g.x*r.width/PORTRAIT_W-g.y*r.height/PORTRAIT_H)<.001}});
  assert.ok(mapping.all&&mapping.circle,'all 18 touch positions and proportional portraits');
  for(const b of r.btns)assert.ok(b.visible&&b.y>=0&&b.bottom<=h+1&&b.right<=w+1,'all controls visible');
 }
 for(const [w,h] of [[390,844],[390,640],[360,640],[320,568],[430,932],[768,1024]])await fit(w,h);
 await fit(390,844);
 const limits=await page.evaluate(()=>{
  const ids=groups.filter(g=>allowedGroup(g.id)).map(g=>g.id);
  const prev={focusId:state.focusId,focusIds:state.focusIds,avoidIds:state.avoidIds};
  try{
   setFocus('');for(const id of ids)setFocus(id,true);
   const allFocus=focusIds().length;setFocus('');
   for(const id of ids)if(!avoidIds().includes(id))toggleAvoid(id);
   const allAvoid=avoidIds().length;
   setFocus(ids[0],true);
   const exclusive=focusIds().includes(ids[0])&&!avoidIds().includes(ids[0])&&avoidIds().length===ids.length-1;
   setFocus(ids[0],true);
   return {total:ids.length,allFocus,allAvoid,exclusive};
  }finally{Object.assign(state,prev);render();saveRun(false)}
 });assert.ok(limits.total>3&&limits.allFocus===limits.total&&limits.allAvoid===limits.total&&limits.exclusive,'unlimited focus/avoid selection, mutual exclusion');
 const spawn=await page.evaluate(()=>{const p=portraitPoint(point(0));return {x:p.x,y:p.y,w:PORTRAIT_W,h:PORTRAIT_H}});
 assert.ok(spawn.x<spawn.w/2&&spawn.y<spawn.h/2,'enemy spawn at upper left');
 await page.locator('#portraitQuickTarget').selectOption('weak');assert.equal(await page.evaluate(()=>state.targetMode),'weak');
 assert.match(await page.locator('#portraitGamble small').textContent(),/1\s*◇/);
 const rect=()=>page.locator('#board').boundingBox();
 const before=await rect();
 // No empty HUD reserve, and active events must not push the field down.
 const compact=await page.evaluate(()=>{const f=$('portraitStatusToggle'),p=document.querySelector('.stage-forecast-wrap');return {hidden:f.hidden,wrap:getComputedStyle(p).display,row:getComputedStyle($('stageStatusRow')).display}});
 assert.ok(compact.hidden&&compact.wrap==='none'&&compact.row==='none','empty status reserve removed');
 const originalWave=await page.evaluate(()=>{const w=state.wave;state.wave=6;state.nextIn=999;render();portraitStatusHUD();return w});
 assert.equal(await page.locator('#challengeStart').isVisible(),true);assert.equal(await page.locator('#challengeStart').isEnabled(),true);
 assert.deepEqual(await rect(),before,'challenge offer does not resize the field');
 await page.locator('#challengeStart').tap();assert.equal(await page.evaluate(()=>!!challengeEnemy()),true);
 assert.equal(await page.locator('#challengeHP').isVisible(),true);
 await page.evaluate(w=>{state.enemies=state.enemies.filter(e=>!e.challenge);state.challengeAttempt=null;state.wave=w;render();portraitStatusHUD()},originalWave);
 assert.deepEqual(await rect(),before,'closing events preserves field position');
 await page.locator('#portraitRosterToggle').tap();assert.equal(await page.locator('#portraitRosterToggle').getAttribute('aria-expanded'),'true');assert.deepEqual(await rect(),before,'expanded rail does not move field');
 await page.locator('#portraitRosterToggle').tap();
 assert.equal(await page.locator('#portraitRosterToggle').getAttribute('aria-expanded'),'false');
 assert.deepEqual(await rect(),before);
 await page.locator('#portraitNormal').tap();assert.equal(await page.evaluate(()=>state.units.length),1);
 const reroll=await page.evaluate(()=>{
  const g=groups.find(g=>g.members.some(n=>groups.filter(x=>x.members.includes(n)).length===1));
  if(!g)throw Error('No unique member fixture');
  const name=g.members.find(n=>groups.filter(x=>x.members.includes(n)).length===1);
  const kept=state.units.slice(),gold=state.gold,oldFocus=state.focusId,oldFocusIds=state.focusIds,oldAvoid=state.avoidIds,oldRng=state.rng;
  const u=state.units[0];u.name=name;state.focusId='';state.focusIds=[];state.avoidIds=[g.id];state.gold=0;autoRerollTick(1);
  const waits=state.units[0]===u;state.gold=100;const slot=u.slot;autoRerollTick(1);const replaced=state.units[0]!==u&&state.units[0].slot===slot&&state.gold===0;
  state.units=kept;state.gold=gold;state.focusId=oldFocus;state.focusIds=oldFocusIds;state.avoidIds=oldAvoid;state.rng=oldRng;render();return {waits,replaced}
 });
 assert.deepEqual(reroll,{waits:true,replaced:true},'existing excluded member is rerolled when gold becomes available');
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
 const br=await rect(),cr=await combo.boundingBox();assert.ok(cr.x>=br.x+br.width*.45&&cr.y>br.y+br.height*.50,'combine overlay bottom right avoids boss HUD');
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
