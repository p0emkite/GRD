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
function focusGroup(){return groups.find(g=>g.id===state.focusId)||null}
function setFocus(id){if(!state||state.done||state.paused||(id!==''&&!groups.some(g=>g.id===id)))return;state.focusId=id;render()}
function castCost(kind){return kind==='normal'?100:kind==='gamble'?400:0}
function normalDraw(exclude=null){const pool=exclude===null?members:members.filter(n=>n!==exclude);if(!pool.length)return null;const missing=pool.filter(n=>!state.units.some(u=>u.type==='member'&&u.name===n));return pick(missing.length&&runRandom()<Math.min(.95,.65+.15*perk('talent')+.10*perk('contract'))?missing:pool)}
function gambleTier(){const r=runRandom();return r<.01?3:r<.1?2:1}
function duplicateFactor(u){if(u.slot<0)return 1;const copies=state.units.filter(v=>v.slot>=0&&v.type==='group'&&v.gid===u.gid).sort((a,b)=>b.level-a.level||a.id-b.id);const i=copies.findIndex(v=>v.id===u.id);return [1,.65,.38,.23,.16][i]??.10}
function groupBase(g){return g.combat?.damage??defaultGroupDamage(g)}
// Shared by the game engine and Creator Studio: unmodified base combat rules.
function groupAttackProfile(role){return role==='저격'?{interval:1.05,range:320}:role==='광역'?{interval:1.05,range:205}:role==='감속'?{interval:.85,range:200}:role==='지원'?{interval:.65,range:195}:{interval:.75,range:220}}
function recommendedGroupCombat(g){if(!g.members?.length)throw Error('멤버 이름을 먼저 입력하세요.');const bare={...g,combat:{}},base=groupAttackProfile(g.role);const original=groups.find(x=>x.id===g.id),skill=Object.hasOwn(skillProfiles,g.id)&&original?.role===g.role?groupSkill(bare):g.role==='속사'?{name:'TEMPO UP',kind:'tempo',every:5,power:1.45}:groupSkill({...bare,id:''});return {damage:Math.round(groupBase(bare)*100)/100,...base,skill:{...skill,radius:skill.radius??110}}}
const trainingCosts=[1500,2500,3500,5000,6500,8500,11000,14000];
function trainTeam(){if(!state||state.done||state.paused)return false;const cost=trainingCost();if(!cost||state.gold<cost)return false;state.gold-=cost;state.training++;soundEffect('upgrade');log('TEAM TRAINING +'+state.training,'good');render();return true}
function teamBoost(){return 1+.12*(state.training||0)}
// Control is independent of damage. Overlapping slows use the strongest live effect, not addition.
const controlProfiles={
 billlie:{basic:[.25,1.1],skill:{stun:.7},ultimate:{stun:1.6}},
 illit:{basic:[.30,1.4],skill:{slow:[.65,2.4]},ultimate:{slow:[.70,4]}},
 kiiikiii:{basic:[.20,1],skill:{stun:1},ultimate:{slow:[.45,5]}},
 redvelvet:{basic:[.35,1.5],skill:{slow:[.55,2.8]},ultimate:{slow:[.55,6]}},
 twice:{basic:[.25,1.6],skill:{slow:[.45,3.2]},ultimate:{slow:[.50,3.5],local:true}}
};
function applySlow(e,strength,duration){if(e.hp<=0)return;strength=Math.min(.8,Math.max(0,strength))*(e.boss?.5:1);duration*=e.boss?.6:1;if(!strength||!duration)return;const key=String(strength),effects=e.slowEffects||(e.slowEffects={});effects[key]=Math.max(effects[key]||0,duration);e.slow=Math.max(e.slow||0,duration)}
function applyStun(e,duration){if(e.hp<=0||(e.stunGuard||0)>0)return false;duration=Math.min(2,duration)*(e.boss?.35:1);e.stun=duration;e.stunGuard=duration+(e.boss?7:2.5);return true}
function applyControl(e,control){if(!control)return;if(control.slow)applySlow(e,control.slow[0],control.slow[1]*(1+.25*perk('chill')));if(control.stun)applyStun(e,control.stun)}
function controlledMovement(e,dt){if(!e.slowEffects&&e.slow>0)e.slowEffects={[String(e.boss?.2:.4)]:e.slow};const live=Object.entries(e.slowEffects||{}),strength=Math.max(0,...live.filter(([,t])=>t>0).map(([s])=>Number(s)));const stopped=Math.min(dt,Math.max(0,e.stun||0));e.stun=Math.max(0,(e.stun||0)-dt);e.stunGuard=Math.max(0,(e.stunGuard||0)-dt);for(const [s,t] of live){if(t<=dt)delete e.slowEffects[s];else e.slowEffects[s]=t-dt}e.slow=Math.max(0,...Object.values(e.slowEffects||{}));return (dt-stopped)*(1-strength)}
function controlDescription(g){const p=controlProfiles[g.id];if(!p)return '';const label=c=>c.stun?'기절 '+c.stun+'초':'감속 '+Math.round(c.slow[0]*100)+'% · '+c.slow[1]+'초';return '스킬 '+label(p.skill)+' / 궁극기 '+label(p.ultimate)+' (보스 저항 적용)'}
function combatHit(u,e,st,source,deployed){let damage=st.damage,crit=st.role==='치명타'&&runRandom()<.25+.12*perk('critical');if(crit)damage*=2.1;
 const p=point(e.d),g=u.type==='group'?groupOf(u):null,skill=g?groupSkill(g):null;u.attacks=(u.attacks||0)+1;const proc=skill&&u.attacks%Math.max(2,skill.every-perk('encore')-perk('rehearsal')-synergyBoost(u).skill)===0;
 if(proc)playCombatSFX('skill',resolveSkillFX(g,skill).id,g.id);else playCombatSFX('attack',st.role,u.type==='group'?u.gid:u.name);
 if(proc&&(skill.kind==='pierce'||skill.kind==='critical'||skill.kind==='tempo')){damage*=skill.power;crit=crit||skill.kind==='critical'}
 if(proc&&skill.kind==='tempo')u.cd*=.35;
 if(proc&&skill.kind==='cheer')for(const v of deployed)if(v!==u&&Math.hypot(slots[v.slot].x-source.x,slots[v.slot].y-source.y)<220)v.cd=Math.max(0,v.cd-.18);
 const rawDamage=damage;damage=damageEnemy(u,e,damage);const color=g?g.color:unitHue(u);if(!proc)effects.push({kind:'hit',x:source.x,y:source.y,tx:p.x,ty:p.y,t:.15,color,style:st.role});
 effects.push({kind:'number',x:p.x,y:p.y,t:.55,color:crit?'#ffe18c':'#fff1ff',text:(crit?'CRIT ':'')+Math.round(damage),crit});
 const control=g?controlProfiles[g.id]:null;if(st.role==='감속'){const b=control?.basic||[.4,1.6];applyControl(e,{slow:b})}
 if(st.role==='광역'||proc&&['blast','freeze'].includes(skill.kind)){const radius=proc&&skill.radius?skill.radius:65,ratio=proc&&skill.kind==='blast'?skill.power*.65:.45;effects.push({kind:'area',x:p.x,y:p.y,t:.35,color,radius});for(const other of state.enemies){if(other===e||other.hp<=0)continue;const q=point(other.d);if(Math.hypot(q.x-p.x,q.y-p.y)<radius){damageEnemy(u,other,rawDamage*ratio*(1+.15*perk('splash')));if(proc&&skill.kind==='freeze')applyControl(other,control?.skill||{slow:[.4,3.2]})}}if(proc&&skill.kind==='freeze')applyControl(e,control?.skill||{slow:[.4,3.2]})}
 if(proc)emitSkillFX(g,skill,source,p,skill.kind==='cheer'?deployed.filter(v=>v!==u&&Math.hypot(slots[v.slot].x-source.x,slots[v.slot].y-source.y)<220).map(v=>slots[v.slot]):[]);
 if(effects.length>180)effects.splice(0,effects.length-180);
}
