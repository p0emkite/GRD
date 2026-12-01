import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}}),pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);await page.locator('#launchTour').waitFor({state:'visible'});
 assert.deepEqual(pageErrors,[],'initialization');assert.equal(await page.evaluate(()=>bossName(5)),'악성 댓글러');
 const catalog=await page.evaluate(()=>{const raw=normalizeCatalog({groups:releaseRoster});const g=raw.groups.find(g=>g.id==='aespa');g.combat.damage=999;g.reveal='assets/qa.png';const legacy=releaseCatalog(raw).groups.find(g=>g.id==='aespa');raw.balanceRevision=1;const edited=releaseCatalog(raw).groups.find(g=>g.id==='aespa');return {legacy:legacy.combat.damage,edited:edited.combat.damage,media:edited.reveal}});
 assert.deepEqual(catalog,{legacy:225,edited:999,media:'assets/qa.png'});
 const replacement=await page.evaluate(()=>{
  const raw=normalizeCatalog({groups:releaseRoster.map(g=>g.id==='ohmygirl'?{...g,id:'fiftyfifty',name:'FIFTY FIFTY',members:['키나','문샤넬','예원','하나','아테나'],photo:'assets/old-group.png',audio:'assets/old-group.mp3'}:g),memberPhotos:{'키나':'assets/old-member.png'}});
  raw.balanceRevision=1;
  const cat=releaseCatalog(raw),g=cat.groups.find(g=>g.id==='ohmygirl'),p=supportProfile(g);
  const pool=selectReleasePool(cat.groups,['ohmygirl'],42);
  return {count:cat.groups.length,old:cat.groups.some(g=>g.id==='fiftyfifty'),members:g.members,damage:groupBase(g),skill:groupSkill(g).name,ultimate:ultimateFor(g).name,charge:ultimateFor(g).charge,slow:p.ultimateSlow,aura:p.aura,media:[g.photo,g.audio],oldPhoto:!!cat.memberPhotos['키나'],randomCount:pool.length,oldRandom:pool.some(g=>g.id==='fiftyfifty')};
 });
 assert.deepEqual(replacement,{count:30,old:false,members:['효정','미미','유아','승희','유빈','아린'],damage:251,skill:'Dolphin',ultimate:'비밀정원',charge:45,slow:[.60,6],aura:.22,media:['',''],oldPhoto:false,randomCount:7,oldRandom:false});
 const modes=['easy','normal','hard','hell','endless','daily'],policies=['early','late','gamble','balanced','upgrade','random'],seeds=Math.max(1,Math.min(1000,Number(process.env.GRD_QA_SEEDS)||1)),rows=[];
 const cases=process.env.GRD_QA_TOTAL?Array.from({length:Number(process.env.GRD_QA_TOTAL)},(_,i)=>({mode:modes[Math.floor(i/policies.length)%modes.length],policy:policies[i%policies.length],seed:Math.floor(i/36)+1})).filter((_,i)=>i%Number(process.env.GRD_QA_SHARDS||1)===Number(process.env.GRD_QA_SHARD||0)):modes.flatMap(mode=>policies.flatMap(policy=>Array.from({length:seeds},(_,i)=>({mode,policy,seed:i+1}))));
 for(const {mode,policy,seed} of cases){
 const out=await page.evaluate(({mode,policy,seed})=>{
  const stubs={render,log,toast,soundEffect,playCombatSFX,battleBanner,showGroupReveal,saveRun,showPendingAugment,finish,playRankImpact};
  const noop=()=>{};render=log=toast=soundEffect=playCombatSFX=battleBanner=saveRun=showPendingAugment=playRankImpact=noop;
  showGroupReveal=g=>state.revealed.add(g.id);
  let outcome='limit';finish=(win,reason)=>{outcome=win?'clear':reason||'loss';state.done=true;state.active=false;state.autoCast=false};
  try{
   const rng=hashSeed('QA:'+seed+':'+mode+':'+policy),source=fullGroups,chosen=selectReleasePool(source,[],rng).map(g=>g.id);
   runConfig={economyVersion:3,balanceRevision:1,qa:true,mode,seed:rng,day:'',rules:activeCatalog.rules,pool:chosen};preparePool(chosen,source);restart();state.guideDismissed=true;state.autoCast=false;
   let challengeAttempts=0,actions=0,firstGroup=null,firstTwo=null,firstThree=null,firstMythic=null;const started=performance.now(),targetCap=mode==='endless'?60:modeLimit();
   function act(){
    if(mode==='normal'&&challengeOffer()&&state.enemies.length<20&&startChallenge())challengeAttempts++;
    for(const g of groups){if(materials(g).every(Boolean)&&state.gold>=combineCost(g)){combine(g.id);actions++}else if(canInstantCombine(g)){instantCombine(g.id);actions++}}
    for(const u of [...state.units])if(mergePartner(u)&&state.gold>=evolutionCost(u)&&mergeGroup(u.id))actions++;
    if(['balanced','late','upgrade'].includes(policy)&&Number.isFinite(pendingEvolutionCost())&&state.gold<pendingEvolutionCost())return;
    const gs=state.units.filter(u=>u.type==='group'),goal=[...groups].sort((a,b)=>policy==='late'?b.members.length-a.members.length:policy==='balanced'?Number(gs.some(u=>groupOf(u).role===a.role))-Number(gs.some(u=>groupOf(u).role===b.role))||a.members.length-b.members.length:a.members.length-b.members.length)[0];
    // Three policies deliberately reserve ascension/training funds instead of spending every 100G on draws.
    const reserveGrowth=['balanced','late','upgrade'].includes(policy);
    if(reserveGrowth&&state.wave>=18&&gs.some(u=>u.level===3)){
      const candidates=gs.filter(u=>mythicCost(u)).sort((a,b)=>stats(b).damage-stats(a).damage),u=candidates[0],cost=u&&mythicCost(u);
      if(cost&&state.dia>=cost.dia){if(state.gold>=cost.gold){selected=u.id;if(ascendSelected()){actions++;return}}else return}
      if(state.wave>=24){const ranked=gs.filter(v=>masteryCost(v)).sort((a,b)=>stats(b).damage-stats(a).damage),v=ranked[0];if(v&&state.gold>=masteryCost(v)){selected=v.id;if(masterSelected()){actions++;return}}}
      if(state.training<4&&trainingCost()&&state.gold>=trainingCost()){trainTeam();actions++;return}
    }
    if(goal)setFocus(goal.id);
    if(state.dia>=3&&canRecruit()&&goal&&!(reserveGrowth&&state.wave>=15&&state.dia<=5&&gs.some(u=>u.level===3))){const missing=goal.members.find(n=>!state.units.some(u=>u.type==='member'&&u.name===n));if(missing){cast('choose',missing);actions++}}
    if(state.gold>=castCost('normal')&&canRecruit()){cast(policy==='gamble'&&state.gold>=400?'gamble':'normal');actions++;return}
    if(!canRecruit()&&state.gold>=(stageCosts[state.stageLevel-1]??Infinity)&&capacity()<18){if(expandStage()){actions++;return}}
    if(gs.length&&state.gold>=200){const u=gs.sort((a,b)=>policy==='upgrade'?stats(b).damage-stats(a).damage:progressFor(a.gid).level-progressFor(b.gid).level)[0];selected=u.id;const before=state.gold;upgrade();if(state.gold<before){actions++;return}}
    if(state.gold>=100&&!canRecruit()){const duplicates=state.units.filter(u=>u.type==='member'&&!u.locked&&state.units.some(v=>v.id!==u.id&&v.type==='member'&&v.name===u.name));const u=duplicates[0]||state.units.find(u=>u.type==='member'&&!goal?.members.includes(u.name));if(u){if(policy==='random'&&runRandom()<.5)sell(u.id);else recastMember(u.id);actions++;return}}
    if(gs.some(u=>mythicCost(u))){const u=gs.find(u=>mythicCost(u));selected=u.id;if(ascendSelected()){actions++;return}}if(gs.some(u=>masteryCost(u)&&state.gold>=masteryCost(u))){selected=gs.find(u=>masteryCost(u)&&state.gold>=masteryCost(u)).id;if(masterSelected()){actions++;return}}if(state.gold>=trainingCost()&&trainingCost()){trainTeam();actions++}
    if(policy==='early'&&!gs.length&&state.gold>=100){const u=state.units.find(u=>u.type==='member'&&u.level<3);if(u){selected=u.id;upgrade();actions++}}
   }
   const maxTicks=targetCap*1100+2000;
   for(let i=0;i<maxTicks&&!state.done&&state.wave<=targetCap;i++){
    if(i%10===0){act();const formed=state.units.filter(u=>u.type==='group');if(firstGroup===null&&formed.length)firstGroup=state.wave;if(firstTwo===null&&formed.some(u=>u.level>=2))firstTwo=state.wave;if(firstThree===null&&formed.some(u=>u.level>=3))firstThree=state.wave;if(firstMythic===null&&formed.some(u=>u.mythic))firstMythic=state.wave}
    tick(.05);
    while(state.augmentQueue.length){const a=state.augmentQueue.shift(),id=a.picks.find(x=>['grant','world','fanclub','agency','audition','casting'].includes(x))||a.picks[0];if(id){state.perks[id]=(state.perks[id]||0)+1;applyPerk(id)}}
    for(const id of new Set(state.units.filter(u=>u.type==='group').map(u=>u.gid)))if(ultimateEntry(id).charge>=ultimateFor(groupAny(id)).charge)fireUltimate(id);
    if(i%20===0){const slotsUsed=state.units.map(u=>u.slot);if(!Number.isFinite(state.gold)||state.gold<0||!Number.isFinite(state.dia)||state.dia<0||new Set(slotsUsed).size!==slotsUsed.length||slotsUsed.some(s=>!isSlotOpen(s))||state.enemies.some(e=>!Number.isFinite(e.hp)||!Number.isFinite(e.d))||state.batches.some(b=>b.pending!==state.enemies.filter(e=>e.wave===b.wave&&!e.challenge).length||b.spawned>b.total))throw Error('state invariant at round '+state.wave)}
    if(mode==='endless'&&state.cleared>=targetCap){outcome='round cap';break}
   }
   if(firstThree!==null&&firstThree<10)throw Error('Early 3-star regression: '+firstThree);
   return {mode,policy,seed,pool:chosen,round:state.wave,cleared:state.cleared,kills:state.kills,gold:state.gold,outcome,actions,firstGroup,firstTwo,firstThree,firstMythic,mastery:Math.max(0,...state.units.map(u=>u.mastery||0)),policyVersion:5,challengeAttempts,challengeWins:state.challengeWins||0,challengeDiamonds:state.challengeDiamondTotal||0,formed:Object.keys(state.discoveries),metrics:runMetrics(),ms:Math.round(performance.now()-started)};
  }finally{Object.assign(globalThis,stubs)}
 },{mode,policy,seed});rows.push(out);console.log(JSON.stringify(out))}
 console.log('FULL RUN QA',JSON.stringify({runs:rows.length,clear:rows.filter(x=>x.outcome==='clear').length,byMode:modes.map(mode=>({mode,runs:rows.filter(x=>x.mode===mode).length,meanRound:rows.filter(x=>x.mode===mode).reduce((s,x)=>s+x.round,0)/rows.filter(x=>x.mode===mode).length}))}));
}finally{await browser.close()}
