import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:930},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);await page.locator('#launchTour').waitFor({state:'visible'});
 const audit=await page.evaluate(()=>{
  const saved={render,log,toast,soundEffect,playCombatSFX,battleBanner,showGroupReveal,saveRun,showPendingAugment,playRankImpact},noop=()=>{};
  render=log=toast=soundEffect=playCombatSFX=battleBanner=showGroupReveal=saveRun=showPendingAugment=playRankImpact=noop;
  const rows=[],kinds=['basic','armor','shield','regen','elite','boss'];
  try{
   for(const g of fullGroups){
    const ally=fullGroups.find(v=>v.id!==g.id&&v.role==='속사');
    runConfig={economyVersion:3,balanceRevision:1,qa:true,mode:'hard',seed:hashSeed(g.id),day:'',rules:{hidden:[],synergies:[]},pool:[g.id,ally.id]};preparePool(runConfig.pool,fullGroups);
    for(const level of [1,2,3])for(const kind of kinds){
     restart();state.wave=25;state.stageLevel=stageCaps.length;state.gold=100000;state.dia=20;state.training=2;
     const u=addUnit('group',g.id,0,0,level),v=addUnit('group',ally.id,1,0,1);
     progressFor(g.id).level=3;const st=stats(u),hp=1e12;
     state.enemies=Array.from({length:8},(_,i)=>({hp,max:hp,shield:kind==='shield'?hp*.01:0,d:160+i*10,boss:kind==='boss',kind,wave:25,age:8,phase:1,speed:80,slow:0}));
     const e=state.enemies[0],source=slots[u.slot];let duration=0;
     for(let i=0;i<18;i++){u.cd=st.interval;v.cd=st.interval;combatHit(u,e,stats(u),source,state.units);duration+=Math.max(.05,u.cd);tickDealerDots(.05)}
     const q=ultimateEntry(g.id);q.charge=ultimateFor(g).charge;const fired=fireUltimate(g.id);for(let i=0;i<100;i++)updateUltimates(.1);
     if(!fired||!Number.isFinite(u.damageDone)||u.damageDone<=0||state.enemies.some(e=>!Number.isFinite(e.hp))||!Number.isFinite(st.damage/st.interval))throw Error('group audit '+g.id+' '+level+' '+kind);
     rows.push({id:g.id,role:g.role,members:g.members.length,level,kind,baseDps:Math.round(st.damage/st.interval),hitAndUltDamage:Math.round(u.damageDone),duration,supportInterval:supportInterval(v,state.units)});
    }
   }
   // Exercise actual wave generation, boss reward, settlement, compaction and accounting.
   runConfig={economyVersion:3,balanceRevision:1,qa:true,mode:'endless',seed:123,day:'',rules:{hidden:[],synergies:[]},pool:fullGroups.slice(0,8).map(g=>g.id)};preparePool(runConfig.pool,fullGroups);restart();
   let maxBatches=0;const start=performance.now();
   for(let w=1;w<=200;w++){
    startWave();const b=state.batches.at(-1);while(b.spawned<b.total)spawn(b);for(const e of state.enemies)e.hp=0;tick(.05);state.augmentQueue=[];
    if(state.done||state.cleared!==w||state.enemies.length||!Number.isFinite(state.gold)||!Number.isFinite(state.dia))throw Error('settlement stress '+w);
    maxBatches=Math.max(maxBatches,state.batches.length);
   }
   const stress={waves:state.cleared,kills:state.kills,maxBatches,ms:Math.round(performance.now()-start)};
   if(maxBatches>2)throw Error('completed history unbounded');
   // Pending prior batches are never pruned; already-cleared history is safe to drop.
   state.batches=[{wave:198,done:true,pending:0,total:1,spawned:1},{wave:199,done:false,pending:1,total:1,spawned:1},{wave:200,done:true,pending:0,total:1,spawned:1}];compactCompletedBatches();
   if(state.batches.length!==2||state.batches[0].wave!==199)throw Error('pruned live batch');
   return {rows,stress};
  }finally{Object.assign(globalThis,saved)}
 });
 assert.equal(audit.rows.length,540);assert.equal(new Set(audit.rows.map(r=>r.id)).size,30);assert.equal(audit.stress.waves,200);
 for(const id of new Set(audit.rows.map(r=>r.id))){const a=audit.rows.filter(r=>r.id===id&&r.level===1);console.log('GROUP',JSON.stringify({id,role:a[0].role,members:a[0].members,baseDps:a[0].baseDps,perMemberDps:Math.round(a[0].baseDps/a[0].members),basic:a.find(x=>x.kind==='basic').hitAndUltDamage,boss:a.find(x=>x.kind==='boss').hitAndUltDamage,supportInterval:a[0].supportInterval}))}
 console.log('PASS 540 group combat cases; forced endurance settlement',JSON.stringify(audit.stress));
 await page.reload();await page.locator('#launchTour').waitFor({state:'visible'});
 for(const [width,height] of [[1920,1080],[2560,1440],[3840,2160],[1366,768],[390,844]]){
  await page.setViewportSize({width,height});await page.getByRole('button',{name:'연습 모드',exact:true}).click();
  const layout=await page.locator('#practiceDialog').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:innerWidth,h:innerHeight,overflow:el.scrollWidth-el.clientWidth}});
  assert.ok(layout.x>=-1&&layout.y>=-1&&layout.right<=width+1&&layout.bottom<=height+1&&layout.overflow<=2,JSON.stringify(layout));
  await page.locator('#practiceDialog').getByRole('button',{name:'닫기',exact:true}).click();
 }
 assert.deepEqual(errors,[]);console.log('PASS five responsive practice dialog viewports and reduced-motion mode');
 await page.setViewportSize({width:1920,height:1080});await page.locator('#launchTour').click();await page.waitForFunction(()=>!state.setup);
 const frames=await page.evaluate(async()=>{
  runConfig.qa=true;state.stageLevel=stageCaps.length;state.wave=25;state.cleared=24;state.speed=3;state.nextIn=600;state.units=[];state.enemies=[];state.batches=[{wave:25,total:50,spawned:50,pending:50,timer:0}];
  for(let i=0;i<18;i++)addUnit('group',groups[i%groups.length].id,-1,0,3);
  for(let i=0;i<50;i++)state.enemies.push({d:i*length/50,hp:1e9,max:1e9,shield:0,boss:false,kind:'basic',speed:80,slow:0,wave:25,timeLeft:Infinity,age:0,phase:0});
  state.autoUltimate=true;for(const g of groups)ultimateEntry(g.id).charge=ultimateFor(g).charge;render();
  const issues=runtimeIssues.length,begin=state.elapsed,samples=[];let prev=performance.now(),maxEffects=0,maxFX=0;
  for(let i=0;i<120;i++){const now=await new Promise(requestAnimationFrame);samples.push(Math.max(0,now-prev));prev=now;maxEffects=Math.max(maxEffects,effects.length);maxFX=Math.max(maxFX,activeSkillFX.length)}
  samples.sort((a,b)=>a-b);return {units:state.units.length,enemies:state.enemies.length,speed:state.speed,elapsed:state.elapsed-begin,medianMs:samples[60],p95Ms:samples[114],maxEffects,maxFX,fault:!!runtimeFault,issues:runtimeIssues.slice(issues)};
 });
 assert.equal(frames.units,18);assert.equal(frames.enemies,50);assert.equal(frames.speed,3);assert.ok(frames.elapsed>0);assert.equal(frames.fault,false);assert.deepEqual(frames.issues,[]);assert.ok(frames.maxEffects<=180&&frames.maxFX<=24);assert.deepEqual(errors,[]);
 console.log('PASS 3x crowded battle headless frame sample',JSON.stringify(frames));
}finally{await browser.close()}
