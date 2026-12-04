'use strict';
// Recruitment / combat tuning. All values are per-run and use existing currencies.
const skillProfiles={
 davichi:{name:'8282',kind:'tempo',every:5,power:1.45},
 '2ne1':{name:'I AM THE BEST',kind:'blast',every:5,power:1.15,radius:115},
 bp:{name:'DDU-DU DDU-DU',kind:'pierce',every:4,power:2.5},
 ive:{name:'Looks Can Kill',kind:'critical',every:4,power:2.2},
 snsd:{name:'Into the New World',kind:'freeze',every:5,power:1.1,radius:115},
 izone:{name:'La Vie en Rose',kind:'blast',every:4,power:1.4,radius:145},
 twice:{name:'CHEER UP',kind:'cheer',every:5,power:1.25},
 tts:{name:'Twinkle',kind:'pierce',every:5,power:2.1},
 misamo:{name:'Do not touch',kind:'freeze',every:5,power:1.2,radius:95}
};
function groupSkill(g){if(g.combat?.skill)return g.combat.skill;return Object.hasOwn(skillProfiles,g.id)?skillProfiles[g.id]:({광역:{name:'ENCORE',kind:'blast',every:5,power:1.2,radius:110},감속:{name:'SPOTLIGHT',kind:'freeze',every:5,power:1.1,radius:100},지원:{name:'CHEER',kind:'cheer',every:5,power:1.25},저격:{name:'FINALE',kind:'pierce',every:5,power:2.1}}[g.role]||{name:'SHOWTIME',kind:'critical',every:5,power:2})}
function focusIds(){if(!state)return [];const only=onePick();if(only)return [only];const primary=state.focusId||'';if(!primary)return [];const ids=Array.isArray(state.focusIds)&&state.focusIds.includes(primary)?state.focusIds:[primary];return [...new Set(ids)].filter(id=>groups.some(g=>g.id===id)).slice(0,3)}
function focusGroups(){return focusIds().map(id=>groups.find(g=>g.id===id)).filter(Boolean)}
function isFocusGroup(id){return focusIds().includes(id)}
function focusGroup(){return focusGroups()[0]||null}
function setFocus(id,toggle=false){if(!state||state.done||state.paused||state.setup||(onePick()&&id!==onePick())||(id!==''&&!groups.some(g=>g.id===id)))return false;let ids=focusIds();if(!id)ids=[];else if(ids.includes(id)){if(toggle)ids=ids.filter(x=>x!==id)}else{if(ids.length>=3){toast('목표 그룹 최대 3팀','기존 목표를 해제한 후 선택하세요','bad');render();return false}ids.push(id)}state.focusIds=ids;state.focusId=ids[0]||'';state.avoidIds=avoidIds();render();autoCombineFocus();return true}
function castCost(kind){return kind==='normal'?100:kind==='gamble'?1:0}
function castFunds(kind){return kind==='gamble'?state.dia:state.gold}
function castPriceLabel(kind){return fmt(castCost(kind))+(kind==='gamble'?' ◇':' G')}
function avoidIds(){return [...new Set(Array.isArray(state?.avoidIds)?state.avoidIds:[])].filter(id=>groups.some(g=>g.id===id)&&!isFocusGroup(id)&&allowedGroup(id)).slice(0,3)}
function toggleAvoid(id){if(!state||state.done||state.paused||state.setup||onePick()||!allowedGroup(id)||!groups.some(g=>g.id===id))return;const ids=avoidIds();if(ids.includes(id))state.avoidIds=ids.filter(x=>x!==id);else{if(isFocusGroup(id)){toast('목표 그룹 보호','목표를 먼저 해제하세요','bad');return}if(ids.length>=3){toast('자동 리롤 최대 3팀','기존 그룹을 해제하세요','bad');return}state.avoidIds=[...ids,id]}render();safeUI('save avoid groups',()=>saveRun(false))}
function shouldAutoReroll(u){const ids=avoidIds();if(!ids.length||u?.type!=='member'||u.locked||u.invested>0||isFocusMember(u))return false;const affiliations=groups.filter(g=>g.members.includes(u.name)&&allowedGroup(g.id));return affiliations.length>0&&affiliations.every(g=>ids.includes(g.id))}
function autoRerollRecruit(u){if(!shouldAutoReroll(u)||!canRecast(u))return u;const index=state.units.indexOf(u),name=normalDraw(u.name);if(index<0||!name||name===u.name)return u;const v=makeUnit('member',name);v.slot=u.slot;v.cd=u.cd;spendRunGold(castCost('normal'));state.units[index]=v;if(typeof selected!=='undefined'&&selected===u.id)clearUnitSelection();if(typeof hideUnitHover==='function')hideUnitHover();log('자동 리롤 · '+nameOf(u)+' → '+nameOf(v)+' · 100G','good');return v}
// Continuous automation: one paid reroll per 0.8 real seconds, including existing members.
let autoRerollClock=0,autoRerollRun=null;
function autoRerollTick(dt){
 if(autoRerollRun!==state){autoRerollRun=state;autoRerollClock=0}
 if(!state||state.done||state.paused||state.setup||drag||choiceName||document.hidden||document.querySelector('dialog[open]')||!avoidIds().length||state.gold<castCost('normal')||!stageCastAllowed('normal')){autoRerollClock=0;return false}
 autoRerollClock+=Math.max(0,dt);if(autoRerollClock<.8)return false;autoRerollClock=0;
 const u=state.units.find(v=>shouldAutoReroll(v)&&canRecast(v));if(!u)return false;
 const v=autoRerollRecruit(u);if(v===u)return false;
 render();autoCombineFocus();safeUI('save auto reroll',()=>saveRun(false));return true
}
// Focus is a collection safeguard, never a modifier of recruitment odds.
function isFocusMember(u){return !!(u?.type==='member'&&state&&focusGroups().some(g=>g.members.includes(u.name)))}
function isFocusProtected(u){return isFocusMember(u)&&!state.units.some(v=>v.id!==u.id&&v.type==='member'&&v.name===u.name)}
function normalDraw(exclude=null){const pool=exclude===null?members:members.filter(n=>n!==exclude);if(!pool.length)return null;const favorites=(runConfig.startPicks||[]).map(id=>groups.find(g=>g.id===id)).filter(Boolean).map(g=>g.members.filter(n=>pool.includes(n))).filter(a=>a.length);if(favorites.length&&runRandom()<.05)return pick(pick(favorites));const missing=pool.filter(n=>!state.units.some(u=>u.type==='member'&&u.name===n));return pick(missing.length&&runRandom()<Math.min(.95,.65+.15*perk('talent')+.10*perk('contract'))?missing:pool)}
const gambleTierRates={three:.005,two:.09};
const threeStarUnlockRound=10;
function threeStarUnlocked(){return state.wave>=threeStarUnlockRound}
function gambleWinRate(){const fails=Math.max(0,Math.min(5,Number(state.gambleStreak)||0));return fails>=5?1:Math.min(.80,.2+.05*perk('lucky')+.025*fails)}
function currentGambleTiers(){return {three:threeStarUnlocked()?gambleTierRates.three:0,two:gambleTierRates.two}}
function gambleTier(){const r=runRandom(),rates=currentGambleTiers();return r<rates.three?3:r<rates.three+rates.two?2:1}
function duplicateFactor(u){if(u.slot<0)return 1;const copies=state.units.filter(v=>v.slot>=0&&v.type==='group'&&v.gid===u.gid).sort((a,b)=>b.level-a.level||a.id-b.id);const i=copies.findIndex(v=>v.id===u.id);return [1,.78,.50,.29,.18][i]??.10}
function groupBase(g){return g.combat?.damage??defaultGroupDamage(g)}
// Shared by the game engine and Creator Studio: unmodified base combat rules.
function groupAttackProfile(role){return role==='저격'?{interval:1.05,range:320}:role==='광역'?{interval:1.05,range:205}:role==='감속'?{interval:.85,range:200}:role==='지원'?{interval:.65,range:195}:{interval:.75,range:220}}
function recommendedGroupCombat(g){if(!g.members?.length)throw Error('멤버 이름을 먼저 입력하세요.');const bare={...g,combat:{}},base=groupAttackProfile(g.role);const original=groups.find(x=>x.id===g.id),skill=Object.hasOwn(skillProfiles,g.id)&&original?.role===g.role?groupSkill(bare):g.role==='속사'?{name:'TEMPO UP',kind:'tempo',every:5,power:1.45}:groupSkill({...bare,id:''});return {damage:Math.round(groupBase(bare)*100)/100,...base,skill:{...skill,radius:skill.radius??110}}}
const trainingCosts=[1000,1600,2400,3400,4800,6500,8500,11000];
function trainTeam(){if(!state||state.done||state.paused||state.setup)return false;const cost=trainingCost();if(!cost||state.gold<cost)return false;spendRunGold(cost);state.training++;soundEffect('upgrade');log('전체 강화 +'+state.training+' · 전체 공격력 ×'+teamBoost().toFixed(2),'good');render();safeUI('save team training',()=>saveRun(false));return true}
function teamBoost(){return 1+.12*(state.training||0)}
// Control is independent of damage. Overlapping slows use the strongest live effect, not addition.
const controlProfiles={
 billlie:{basic:[.30,1.3],skill:{stun:1},ultimate:{stun:2}},
 illit:{basic:[.30,1.4],skill:{slow:[.65,2.4]},ultimate:{slow:[.70,4]}},
 kiiikiii:{basic:[.20,1],skill:{stun:1.3},ultimate:{slow:[.45,5]}},
 redvelvet:{basic:[.35,1.5],skill:{slow:[.55,2.8]},ultimate:{slow:[.55,6]}},
 twice:{basic:[.28,1.6],skill:{slow:[.48,3.4]},ultimate:{slow:[.52,4],local:true}}
};
function applySlow(e,strength,duration){if(e.hp<=0)return;strength=Math.min(.8,Math.max(0,strength))*(e.boss?.5:1);duration*=e.boss?.6:1;if(!strength||!duration)return;const key=String(strength),effects=e.slowEffects||(e.slowEffects={});effects[key]=Math.max(effects[key]||0,duration);e.slow=Math.max(e.slow||0,duration)}
function applyStun(e,duration){if(e.hp<=0||(e.stunGuard||0)>0)return false;duration=Math.min(2,duration)*(e.boss?.35:1);e.stun=duration;e.stunGuard=duration+(e.boss?7:2.5);return true}
function applyControl(e,control){if(!control)return;if(control.slow)applySlow(e,control.slow[0],control.slow[1]*(1+.25*perk('chill')));if(control.stun)applyStun(e,control.stun)}
function controlledMovement(e,dt){if(!e.slowEffects&&e.slow>0)e.slowEffects={[String(e.boss?.2:.4)]:e.slow};const live=Object.entries(e.slowEffects||{}),strength=Math.max(0,...live.filter(([,t])=>t>0).map(([s])=>Number(s)));const stopped=Math.min(dt,Math.max(0,e.stun||0));e.stun=Math.max(0,(e.stun||0)-dt);e.stunGuard=Math.max(0,(e.stunGuard||0)-dt);for(const [s,t] of live){if(t<=dt)delete e.slowEffects[s];else e.slowEffects[s]=t-dt}e.slow=Math.max(0,...Object.values(e.slowEffects||{}));return (dt-stopped)*(1-strength)}
function controlDescription(g){const p=controlProfiles[g.id];if(!p)return '';const label=c=>c.stun?'기절 '+c.stun+'초':'감속 '+Math.round(c.slow[0]*100)+'% · '+c.slow[1]+'초';return '스킬 '+label(p.skill)+' / 궁극기 '+label(p.ultimate)+' (보스 저항 적용)'}
// Individual dealer signatures; no group is excluded from balance review.
const dealerProfiles={
 bp:{desc:'보스 피해 +20%',boss:1.2},
 itzy:{desc:'스킬 2연타 · 총 스킬 피해 +10%',hits:2,burst:1.10},
 izna:{desc:'같은 적 연속 타격마다 +6% · 최대 +24%',focus:true},
 aespa:{desc:'집중 광역 · 일반 범위 72 / 스킬 130, 범위 피해 39% / 84%',splash:[72,.39,130,.84]},
 babymonster:{desc:'넓은 폭발 · 일반 85 / 스킬 155 범위',splash:[85,.36,155,.77]},
 nmixx:{desc:'단일 강화와 광역 공격 교대 · 스킬은 광역',mix:true},
 rescene:{desc:'스킬에 3초 잔향 피해 · 총 공격력 45%',dot:true},
 a2olite:{desc:'연쇄 · 일반 3 / 스킬 5 추가 대상 · 연쇄 피해 유지율 78%',chain:true},
 lesserafim:{desc:'연속 공격 시 가속 · 최대 공격 간격 -11%',ramp:true},
 ioi:{desc:'스킬 3연타 · 총 스킬 피해 +5%',hits:3,burst:1.05},
 stayc:{desc:'스킬 후 급가속 대신 상시 공격 간격 -12%',steady:true},
 triplesaaa:{desc:'12회 공격마다 피해 +3% · 최대 +15%',growth:true},
 idle:{desc:'스킬은 장갑 적의 피해 감소 무시',armor:true},
 meovv:{desc:'치명타 확률 40% · 피해 185%',crit:[.40,1.85]},
 kissoflife:{desc:'치명타 확률 20% · 피해 270%',crit:[.20,2.70]}
};
function dealerDescription(g){return dealerProfiles[g.id]?.desc||''}
function dealerInterval(g){return dealerProfiles[g.id]?.steady?.88:1}
function dealerFocus(u,e){if(!Number.isInteger(e.focusToken)){state.enemyToken=(state.enemyToken||0)+1;e.focusToken=state.enemyToken}if(u.focusToken===e.focusToken)u.focusHits=Math.min(4,(u.focusHits||0)+1);else{u.focusToken=e.focusToken;u.focusHits=0}return 1+.06*u.focusHits}
function dealerRamp(u){const now=state.elapsed||0;u.rampHits=(Number.isFinite(u.lastDealerHit)&&now-u.lastDealerHit<=2.5)?Math.min(5,(u.rampHits||0)+1):0;u.lastDealerHit=now;u.cd*=1-.022*u.rampHits}
function dealerDot(u,e,damage){if(e.hp<=0)return;const dots=e.dealerDots||(e.dealerDots={}),old=dots[u.id];dots[u.id]={time:3,dps:Math.max(old?.dps||0,damage*.45/3)}}
function tickDealerDots(dt){for(const e of state.enemies){if(!e.dealerDots)continue;for(const [id,dot] of Object.entries(e.dealerDots)){const u=state.units.find(v=>v.id===Number(id));if(!u||e.hp<=0){delete e.dealerDots[id];continue}const step=Math.min(dt,dot.time);damageEnemy(u,e,dot.dps*step);dot.time-=step;if(dot.time<=0)delete e.dealerDots[id]}}}
function dealerChain(u,e,raw,proc,color){let previous=e;const seen=new Set([e]),limit=proc?5:3;let ratio=proc?.65:.40;for(let i=0;i<limit;i++){const p=point(previous.d);let target=null,nearest=Infinity;for(const v of state.enemies){if(v.hp<=0||seen.has(v))continue;const q=point(v.d),dist=Math.hypot(q.x-p.x,q.y-p.y);if(dist<=110*(rankTrait(u,'광역')?1.10:1)&&dist<nearest){target=v;nearest=dist}}if(!target)break;seen.add(target);const q=point(target.d);damageEnemy(u,target,raw*ratio*(1+.15*perk('splash')));effects.push({kind:'hit',x:p.x,y:p.y,tx:q.x,ty:q.y,t:.15,color,style:'광역'});ratio*=.78;previous=target}}
// Distinct support groups stack with diminishing returns; duplicates never add an aura.
const supportProfiles={
 fromis9:{aura:.20,radius:190,cheer:.22,skillRadius:220},
 qwer:{aura:.22,radius:195,cheer:.22,skillRadius:230},
 bestie:{aura:.20,radius:185,cheer:.28,skillRadius:195},
 candytune:{aura:.25,radius:205,cheer:.23,skillRadius:240},
 cutiestreet:{aura:.22,radius:210,cheer:.22,skillRadius:230,skillSlow:[.40,2.2],slowRadius:110,ultimateSlow:[.55,5]},
 hearts2hearts:{aura:.24,radius:255,cheer:.20,skillRadius:270},
 gfriend:{aura:.22,radius:205,cheer:.34,skillRadius:240},
 isegye:{aura:.21,radius:205,cheer:.18,skillRadius:240,charge:.85},
 ohmygirl:{aura:.22,radius:205,cheer:.24,skillRadius:235,ultimateSlow:[.60,6]},
 // Legacy save compatibility only; not present in the release roster.
 fiftyfifty:{aura:.21,radius:195,cheer:.20,skillRadius:225,ultimateSlow:[.60,6]}
};
const defaultSupportProfile={aura:.20,radius:180,cheer:.18,skillRadius:220};
function supportProfile(g){return supportProfiles[g.id]||defaultSupportProfile}
function supportDescription(g){if(g.role!=='지원')return '';const p=supportProfile(g);return '지원 범위 '+p.radius+' · 공격 간격 '+Math.round(p.aura*100)+'% 감소 · 스킬 대기시간 '+p.cheer+'초 단축'+(p.charge?' · 주변 다른 그룹 궁극기 '+p.charge+'초 충전':'')+(p.skillSlow?' · 스킬 광역 감속 '+Math.round(p.skillSlow[0]*100)+'% / '+p.skillSlow[1]+'초':'')}
function supportAura(rates){return Math.min(.36,[...rates].sort((a,b)=>b-a).slice(0,4).reduce((s,v,i)=>s+v*[1,.35,.15,.05][i],0))}
function supportInterval(u,deployed){const rates=new Map(),s=slots[u.slot];for(const v of deployed){if(v===u||v.type!=='group')continue;const g=groupOf(v);if(g?.role!=='지원'||g.id===u.gid)continue;const p=supportProfile(g);if(Math.hypot(slots[v.slot].x-s.x,slots[v.slot].y-s.y)<p.radius*rankSupport(v))rates.set(g.id,p.aura)}const reduction=supportAura([...rates.values()]);return reduction?Math.max(.60,(1-reduction)*(perk('harmonies')?.92:1)):1}
function rosterGrowth(g,u,level){return 1+Math.max(0,Math.min(5,g.members.length-4))*.030*Math.min(1,(level/7+(u.level-1)*.30+(u.mythic?.2:0))/.95)}
function cheerSkill(u,g,e,source,deployed){const p=supportProfile(g),nearby=deployed.filter(v=>v!==u&&Math.hypot(slots[v.slot].x-source.x,slots[v.slot].y-source.y)<p.skillRadius*rankSupport(u));for(const v of nearby)v.cd=Math.max(0,v.cd-p.cheer*rankSkill(u));if(p.charge&&state.wave){for(const id of new Set(nearby.filter(v=>v.type==='group'&&v.gid!==g.id).map(v=>v.gid))){const q=ultimateEntry(id),sk=ultimateFor(groupAny(id));q.charge=Math.min(sk.charge,q.charge+p.charge)}}if(p.skillSlow){const target=point(e.d);for(const other of state.enemies){const q=point(other.d);if(other.hp>0&&Math.hypot(q.x-target.x,q.y-target.y)<=p.slowRadius)applyControl(other,{slow:p.skillSlow})}}return nearby}
function combatHit(u,e,st,source,deployed){const g=u.type==='group'?groupOf(u):null,d=g?dealerProfiles[g.id]:null;const critConfig=d?.crit||[.25,2.1];let damage=st.damage,crit=st.role==='치명타'&&runRandom()<Math.min(1,critConfig[0]+.12*perk('critical')+(rankTrait(u,'치명타')?.03:0));if(crit)damage*=critConfig[1];
 const p=point(e.d),skill=g?groupSkill(g):null;u.attacks=(u.attacks||0)+1;const proc=skill&&u.attacks%Math.max(2,skill.every-perk('encore')-perk('rehearsal')-synergyBoost(u).skill)===0;
 safeUI('combat sound',()=>{if(proc)playCombatSFX('skill',resolveSkillFX(g,skill).id,g.id);else playCombatSFX('attack',st.role,u.type==='group'?u.gid:u.name)});
 if(proc)damage*=rankSkill(u);if(rankTrait(u,'저격')&&e.boss)damage*=1.06;
 if(proc&&(skill.kind==='pierce'||skill.kind==='critical'||skill.kind==='tempo')){damage*=skill.power;crit=crit||skill.kind==='critical'}
 if(proc&&skill.kind==='tempo'&&!d?.steady)u.cd*=.35;
 if(d?.boss&&e.boss)damage*=d.boss;if(d?.focus)damage*=dealerFocus(u,e);if(d?.ramp)dealerRamp(u);if(d?.growth)damage*=1+.03*Math.min(5,Math.floor(u.attacks/12));if(d?.mix&&!proc&&u.attacks%2===1)damage*=1.35;
 const cheered=proc&&skill.kind==='cheer'?cheerSkill(u,g,e,source,deployed):[];
 if(proc&&d?.burst)damage*=d.burst;const rawDamage=damage;const color=g?g.color:unitHue(u);if(proc&&d?.hits){let total=0;for(let i=0;i<d.hits&&e.hp>0;i++){total+=damageEnemy(u,e,rawDamage/d.hits);effects.push({kind:'hit',x:source.x+(i-(d.hits-1)/2)*5,y:source.y,tx:p.x+(i-(d.hits-1)/2)*4,ty:p.y,t:.15,color,style:st.role})}damage=total}else damage=damageEnemy(u,e,damage,{ignoreArmor:!!(proc&&d?.armor)});if(proc&&d?.dot)dealerDot(u,e,st.damage);if(!proc)effects.push({kind:'hit',x:source.x,y:source.y,tx:p.x,ty:p.y,t:.15,color,style:st.role});
 effects.push({kind:'number',x:p.x,y:p.y,t:.55,color:crit?'#ffe18c':'#fff1ff',text:(crit?'CRIT ':'')+Math.round(damage),crit});
 const control=g?controlProfiles[g.id]:null;if(st.role==='감속'){const b=control?.basic||[.4,1.6];applyControl(e,rankControl(u,{slow:b}))}
 if(d?.chain)dealerChain(u,e,rawDamage,proc,color);
 else if((st.role==='광역'&&(!d?.mix||proc||u.attacks%2===0))||proc&&['blast','freeze'].includes(skill.kind)){const radius=(d?.splash?(proc?d.splash[2]:d.splash[0]):proc&&skill.radius?skill.radius:65)*(rankTrait(u,'광역')?1.10:1),ratio=d?.splash?(proc?d.splash[3]:d.splash[1]):proc&&skill.kind==='blast'?skill.power*.65:.45;effects.push({kind:'area',x:p.x,y:p.y,t:.35,color,radius});for(const other of state.enemies){if(other===e||other.hp<=0)continue;const q=point(other.d);if(Math.hypot(q.x-p.x,q.y-p.y)<radius){damageEnemy(u,other,rawDamage*ratio*(1+.15*perk('splash')));if(proc&&skill.kind==='freeze')applyControl(other,rankControl(u,control?.skill||{slow:[.4,3.2]}))}}if(proc&&skill.kind==='freeze')applyControl(e,rankControl(u,control?.skill||{slow:[.4,3.2]}))}
 if(proc)safeUI('skill presentation',()=>emitSkillFX(g,skill,source,p,cheered.map(v=>slots[v.slot])));
 if(effects.length>180)effects.splice(0,effects.length-180);
}
