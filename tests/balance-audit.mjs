// Deterministic source-engine balance audit. Run: node tests/balance-audit.mjs --runs=1000
// Optional baseline: node tests/balance-audit.mjs --runs=1000 --ref=14b2ed6454230f8e566d49e9bf9c6bfef20486a1
// No DOM/audio/asset I/O; uses real simulation functions with a scripted player, not human clear rates.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const opt=(name,fallback)=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1]??fallback;
const runs=Math.max(1,Number(opt('runs',1000))||1000),ref=opt('ref',''),offset=Math.max(0,Number(opt('offset',0))||0);
const paths=['src/data.js','src/balance.js','src/expansion-shared.js','src/game.js','src/tour.js','src/encore.js','src/ultimate.js','src/meta-game.js','src/board-economy.js'];
const read=p=>ref?execFileSync('git',['show',ref+':'+p],{encoding:'utf8',maxBuffer:5e6}):readFileSync(new URL('../'+p,import.meta.url),'utf8');
export function makeAudit(f){
 const game=f['src/game.js'].split("const canvas=$('board')")[0].replace("$('selectConfirm').onclick=()=>{if(choiceName){cast('choose',choiceName);closeChoice();}};","");
 const src=[f['src/data.js'],f['src/expansion-shared.js'],f['src/balance.js'],f['src/tour.js'],f['src/encore.js'],f['src/ultimate.js'],f['src/meta-game.js'],game,f['src/board-economy.js'].split('\n').find(s=>s.startsWith('function canRecruit('))].join('\n');
 const stubs=['resetRoster','closeBattleDrawer','hideUnitMenu','hideUnitHover','stopReveal','clearDrag','clearSkillFX','syncPracticePanel','playRankImpact','playCombatSFX','emitSkillFX','battleBanner','refreshUnitMenu','render','log','toast','soundEffect','saveRun','showPendingAugment','dismissGuide'];
 const stubcode=stubs.map(n=>new RegExp('\\bfunction '+n+'\\(').test(src)?n+'=noop;':'const '+n+'=noop;').join('\n');
 const pre="const noop=()=>{};const localStorage={getItem:()=>null,setItem:noop};const fakeEl={classList:{remove:noop,add:noop,toggle:noop},replaceChildren:noop};const document={documentElement:fakeEl,getElementById:()=>fakeEl};let touchMoveId=null,autoCastClock=0,wheelId=null,bannerSerial=0;const unitHue=()=>'#fff',confirm=()=>true;";
 return new Function(pre+src+stubcode+`
safeUI=()=>{};const showGroupReveal=g=>state.revealed.add(g.id);let outcome;finish=(win,reason)=>{outcome=win?'clear':reason;state.done=true};fullGroups=releaseRoster;
function reset(mode,seed,chosen){runConfig={mode,seed,qa:true,rules:{hidden:[],synergies:[]}};preparePool(chosen,fullGroups);restart()}
function simulate(seed,policy,challenge=true){const rng=hashSeed('audit:'+seed),chosen=selectReleasePool(fullGroups,[],rng).map(g=>g.id);reset('normal',rng,chosen);outcome='limit';let first=[null,null,null,null],peak=0,attempts=0;const marks=[];let lastWave=0;
 function act(){
  for(const g of groups){if(materials(g).every(Boolean)&&state.gold>=combineCost(g)){combine(g.id);return}if(canInstantCombine(g)){instantCombine(g.id);return}}
  for(const u of [...state.units])if(mergePartner(u)&&state.gold>=evolutionCost(u)&&mergeGroup(u.id))return;
  const gs=state.units.filter(u=>u.type==='group'),sorted=[...groups].sort((a,b)=>a.members.length-b.members.length),goal=policy==='diverse'?[...sorted].sort((a,b)=>Number(gs.some(u=>u.gid===a.id))-Number(gs.some(u=>u.gid===b.id))||a.members.length-b.members.length)[0]:sorted[0];
  if(challenge&&challengeOffer()&&state.enemies.length<20&&startChallenge())attempts++;
  if(state.wave>=20&&policy!=='gamble'){const u=gs.filter(v=>mythicCost(v)).sort((a,b)=>stats(b).damage-stats(a).damage)[0];if(u&&state.dia>=mythicCost(u).dia){if(state.gold>=mythicCost(u).gold){selected=u.id;ascendSelected()}return}}
  if(state.wave>=24){const u=gs.find(v=>masteryCost(v)&&state.gold>=masteryCost(v));if(u&&policy==='focus'){selected=u.id;masterSelected();return}}
  setFocus(goal.id);
  if(gs.length>=2&&policy!=='gamble'&&state.training<Math.min(5,Math.floor(state.wave/5))&&state.gold>=trainingCost()){trainTeam();return}
  if(gs.length&&policy!=='gamble'){const u=[...gs].sort((a,b)=>stats(b).damage-stats(a).damage)[0],p=progressFor(u.gid);if(p.level<Math.min(7,Math.floor(state.wave/3)+1)&&state.gold>=groupCost[p.level]){selected=u.id;upgrade();return}}
  if(canRecruit()&&state.dia>=3){const n=goal.members.find(n=>!state.units.some(u=>u.type==='member'&&u.name===n));if(n){cast('choose',n);return}}
  if(canRecruit()&&state.gold>=100){cast(policy==='gamble'&&state.gold>=400?'gamble':'normal');return}
  if(!canRecruit()&&state.gold>=(stageCosts[state.stageLevel-1]??Infinity)&&capacity()<18){expandStage();return}
  if(!canRecruit()&&state.gold>=100){const u=state.units.find(u=>u.type==='member'&&!goal.members.includes(u.name))||state.units.find(u=>u.type==='member'&&state.units.some(v=>v!==u&&v.name===u.name));if(u){recastMember(u.id);return}}
  if(gs.length&&state.gold>=200){const u=gs.filter(u=>progressFor(u.gid).level<7).sort((a,b)=>stats(b).damage-stats(a).damage)[0];if(u){selected=u.id;upgrade();return}}
  if(gs.length&&trainingCost()&&state.gold>=trainingCost())trainTeam()
 }
 for(let i=0;i<modeLimit()*1100+2500&&!state.done;i++){
  if(i%10===0){act();const gs=state.units.filter(u=>u.type==='group');for(let k=0;k<4;k++)if(first[k]===null&&gs.some(u=>k===3?u.mythic:u.level>=k+1))first[k]=state.wave}
  tick(.05);
  while(state.augmentQueue.length){const a=state.augmentQueue.shift(),id=a.picks.find(x=>['grant','world','fanclub','agency','audition','casting'].includes(x))||a.picks[0];if(id){state.perks[id]=(state.perks[id]||0)+1;applyPerk(id)}}
  for(const id of new Set(state.units.filter(u=>u.type==='group').map(u=>u.gid)))if(ultimateEntry(id).charge>=ultimateFor(groupAny(id)).charge)fireUltimate(id);
  peak=Math.max(peak,state.enemies.length);
  if(i%20===0){const used=state.units.map(u=>u.slot);if(!Number.isFinite(state.gold)||state.gold<0||!Number.isFinite(state.dia)||state.dia<0||new Set(used).size!==used.length||used.some(s=>!isSlotOpen(s))||state.enemies.some(e=>!Number.isFinite(e.hp)||!Number.isFinite(e.d))||state.batches.some(b=>b.pending!==state.enemies.filter(e=>e.wave===b.wave&&!e.challenge).length||b.spawned>b.total))throw Error('state invariant: seed '+seed+' R'+state.wave)}
  if(state.wave!==lastWave){lastWave=state.wave;if([5,10,15,20,25,29,30].includes(lastWave))marks.push([lastWave,state.gold,state.dia,state.units.filter(u=>u.type==='group').length,state.training,state.enemies.length])}
 }
 return {seed,policy,challenge,outcome,wave:state.wave,cleared:state.cleared,first,attempts,wins:state.challengeWins||0,diaEarned:state.challengeDiamondTotal||0,peak,marks,spent:runMetrics().spent,pool:chosen}
}
function scenario(g,n,boss=false){state={wave:10,mode:'normal',rng:77,units:[],enemies:[],perks:{},groupProgress:{},training:0,elapsed:0,metrics:newRunMetrics()};groups.splice(0,groups.length,...fullGroups);const u=makeUnit('group',g.id);u.slot=0;state.units=[u];state.enemies=Array.from({length:n},(_,i)=>({d:300+i*10,hp:1e9,max:1e9,kind:'basic',wave:10,boss,challenge:boss}));const e=state.enemies[0];for(let i=0;i<2400;i++){state.elapsed+=.05;updateUltimates(.05);tickDealerDots(.05);u.cd=Math.max(0,u.cd-.05);if(u.cd<=0){const st=stats(u);u.cd=st.interval*ultimateInterval();combatHit(u,e,st,slots[0],[u])}if(ultimateEntry(g.id).charge>=ultimateFor(g).charge)fireUltimate(g.id)}return Math.round(u.damageDone/120)}
function specs(){reset('normal',1,fullGroups.slice(0,8).map(g=>g.id));return {training:trainingCosts,stage:stageCosts,waves:[25,26,27,28,29,30].map(w=>[w,waveData(w).hp,waveData(w).count]),challenges:[6,11,16,21,26].map(w=>[w,challengeSpec(w)]),groups:fullGroups.map(g=>({id:g.id,n:g.members.length,role:g.role,single:scenario(g,1),cluster:scenario(g,5),boss:scenario(g,1,true)}))}}
return {simulate,specs};
`)()
}
const engine=makeAudit(Object.fromEntries(paths.map(p=>[p,read(p)])));
const rows=[];for(let i=0;i<runs;i++){const k=i+offset,seed=Math.floor(k/3)+1,policy=['focus','diverse','gamble'][k%3];const row=engine.simulate(seed,policy,true);rows.push(row);console.log(JSON.stringify(row))}
console.log(JSON.stringify({runs:rows.length,clears:rows.filter(r=>r.outcome==='clear').length,challengeAttempts:rows.reduce((s,r)=>s+r.attempts,0),challengeWins:rows.reduce((s,r)=>s+r.wins,0),byPolicy:['focus','diverse','gamble'].map(policy=>{const v=rows.filter(r=>r.policy===policy);return {policy,runs:v.length,clears:v.filter(r=>r.outcome==='clear').length,meanWave:v.reduce((s,r)=>s+r.wave,0)/Math.max(1,v.length)}})}));
