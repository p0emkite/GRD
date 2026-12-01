'use strict';
// v0.17: mechanics are enabled only for new non-daily runs; existing saves preserve their rules.
function producerRules(){return runConfig?.producerRevision===1&&state?.mode!=='daily'&&!runConfig.practice}
const targetModes={front:'선두',boss:'보스',strong:'최대 체력',weak:'최저 체력'};
function targetValue(e,mode){if(mode==='boss')return e.boss?1:0;if(mode==='strong')return e.hp+(e.shield||0);if(mode==='weak')return -(e.hp+(e.shield||0));return e.d}
function preferTarget(e,old,mode='front'){if(!old)return true;const a=enemyTargetPriority(e),b=enemyTargetPriority(old);if(a!==b)return a>b;const x=targetValue(e,mode),y=targetValue(old,mode);return x===y?e.d>old.d:x>y}
function positionKind(slot){if(!Number.isInteger(slot)||slot<0||slot>=18)return '';const row=Math.floor(slot/6),col=slot%6;if(row!==1&&(col===0||col===5))return 'corner';return row===1?'center':'edge'}
function positionMods(u){const k=producerRules()&&u.type==='group'?positionKind(u.slot):'';return {damage:k==='center'?1.04:1,range:k==='edge'?1.04:1,interval:k==='corner'?.97:1}}
function groupAugmentDef(id){if(!String(id).startsWith('group:'))return null;const g=groupAny(id.slice(6));if(!g)return null;const kind=g.role==='지원'||g.role==='감속'?'range':g.role==='속사'?'interval':'damage';return [id,g.name+' 특별 무대',kind==='range'?'해당 그룹 공격 범위 +8%':kind==='interval'?'해당 그룹 공격 간격 -6%':'해당 그룹 공격력 +8%','rare',kind]}
function producerAugmentPicks(picks,w){if(!producerRules()||w<10||!picks.length)return picks;const available=groups.filter(g=>allowedGroup(g.id)&&state.units.some(u=>u.type==='group'&&u.gid===g.id)&&!perk('group:'+g.id));if(!available.length)return picks;const g=available[hashSeed(String(runConfig.seed)+':special-augment:'+w)%available.length];return [...picks.slice(0,-1),'group:'+g.id]}
function groupAugmentMods(g){const a=producerRules()&&perk('group:'+g.id)?groupAugmentDef('group:'+g.id):null;return {damage:a?.[4]==='damage'?1.08:1,range:a?.[4]==='range'?1.08:1,interval:a?.[4]==='interval'?.94:1}}
function producerStats(u,g){const p=positionMods(u),a=groupAugmentMods(g);return {damage:p.damage*a.damage,range:p.range*a.range,interval:p.interval*a.interval}}
function crisisTick(){if(!producerRules()||state.done||state.wave<5)return;const a=state.crisis||(state.crisis={armed:false,last:-1000,count:0});if(!a.armed&&state.enemies.length>=50&&state.elapsed-a.last>=90)a.armed=true;if(a.armed&&state.enemies.length<=20){a.armed=false;a.last=state.elapsed;a.count++;state.gold+=250;safeUI('crisis reward',()=>toast('위기 극복','250 G · 적군 50 → 20 이하','rare'));safeUI('crisis save',()=>saveRun(false))}}
function producerMissionPeriods(now=Date.now()){const d=new Date(now+9*3600000),day=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return {day,week:d.toISOString().slice(0,10)}}
const producerMissionDefs={day:[['combine','그룹 5회 완성',5,100],['boss','도전 보스 3회 처치',3,120],['support','지원형 3성 달성',1,150]],week:[['combine','그룹 25회 완성',25,350],['boss','도전 보스 10회 처치',10,400],['clear','공연 3회 클리어',3,500]]};
function producerMissionState(p,now=Date.now()){const periods=producerMissionPeriods(now);p.missionBook||={};for(const k of ['day','week'])if(p.missionBook[k]?.key!==periods[k])p.missionBook[k]={key:periods[k],counts:{},paid:{}};return p.missionBook}
function producerMissionCredit(p,result,now=Date.now()){if(!result||result.practice)return 0;const id=result.runId;if(id){p.missionRuns=Array.isArray(p.missionRuns)?p.missionRuns:[];if(p.missionRuns.includes(id))return 0;p.missionRuns=[...p.missionRuns.slice(-199),id]}const book=producerMissionState(p,now),s=result.summary||{},values={combine:Math.max(0,s.combinations||0),boss:Math.max(0,s.challengeWins||0),support:s.supportThree?1:0,clear:result.clear?1:0};let xp=0;for(const k of ['day','week'])for(const [id,label,target,reward] of producerMissionDefs[k]){const b=book[k];b.counts[id]=Math.min(target,(b.counts[id]||0)+values[id]);if(b.counts[id]>=target&&!b.paid[id]){b.paid[id]=true;xp+=reward}}p.xp=(p.xp||0)+xp;return xp}
function producerMissionUI(){const el=$('producerMissions');if(!el)return;const b=producerMissionState(profile);el.innerHTML=['day','week'].map(k=>'<section><b>'+(k==='day'?'일간':'주간')+' 미션 · '+b[k].key+'</b>'+producerMissionDefs[k].map(([id,label,target,xp])=>'<div class="producer-mission"><span>'+esc(label)+'</span><b>'+(b[k].counts[id]||0)+'/'+target+'</b><small>'+(b[k].paid[id]?'완료':xp+' XP')+'</small></div>').join('')+'</section>').join('')}
function producerFavoriteUI(){const el=$('favoriteHero');if(!el)return;el.replaceChildren();const g=fullGroups.find(x=>x.id===profile.favorite);el.hidden=!g;if(!g)return;el.style.setProperty('--favorite-color',g.color);const art=g.reveal||g.photo||g.logo;if(art){const im=document.createElement('img');im.src=art;im.alt='';im.onerror=()=>im.remove();el.append(im)}const text=document.createElement('strong');text.textContent=g.name+' · 최애 프로듀서';el.append(text)}
function producerPresetSave(){if(launching)return;if(['daily','random'].includes($('modeSelect').value))return;profile.poolPreset=[...setupPicks].slice(0,3);persistProfile();$('setupNotice').textContent='출전 프리셋 저장 완료'}
function producerPresetLoad(){if(launching)return;if(['daily','random'].includes($('modeSelect').value))return;setupPicks=new Set((profile.poolPreset||[]).filter(id=>fullGroups.some(g=>g.id===id)).slice(0,$('modeSelect').value==='onepick'?1:3));renderSetup()}
function producerBatchLimit(){const n=Number(prefs.batchLimit)||0;return n>0?Math.max(1,Math.min(18,n)):18}
function producerTargetChange(){if(!state||state.done||state.setup||!producerRules())return;const v=$('targetMode').value;state.targetMode=Object.hasOwn(targetModes,v)?v:'front';saveRun(false)}
function producerCombatUI(){const e=$('targetMode');if(e){e.disabled=!producerRules()||state.done||state.setup;e.value=state.targetMode||'front'}const el=$('producerDPS');if(!el)return;const m=runMetrics(),now=state.elapsed;if(!el._sample||el._sample.run!==state||now<el._sample.time){el._sample={run:state,time:now,damage:{...m.damage}};el._dps={}}else if(now-el._sample.time>=2){const dt=now-el._sample.time;el._dps=Object.fromEntries(Object.entries(m.damage).map(([id,v])=>[id,Math.max(0,(v-(el._sample.damage[id]||0))/dt)]));el._sample={run:state,time:now,damage:{...m.damage}}}const rows=Object.entries(el._dps||{}).sort((a,b)=>b[1]-a[1]).slice(0,4);el.textContent=rows.length?'실시간 DPS · '+rows.map(([id,d])=>(groupAny(id)?.name||id)+' '+fmt(Math.round(d))).join(' / '):'실시간 DPS · 대기';}
let producerReadySeen=new Set(),producerReadyRun=null;
function producerReadyAlert(near){if(producerReadyRun!==state){producerReadyRun=state;producerReadySeen=new Set()}const now=new Set(near.filter(x=>!x.missing.length&&state.gold>=combineCost(x.g)).map(x=>x.g.id));if(prefs.combineAlert&&!state.setup&&!state.done&&!state.paused)for(const id of now)if(!producerReadySeen.has(id))safeUI('ready alert',()=>toast('조합 가능',groupAny(id)?.name||id,'good'));producerReadySeen=now}

const producerKeys={normal:'q',batch:'w',gamble:'e',train:'r',sort:'t',skip:'n',speed1:'1',speed2:'2',speed3:'3',expand:'f',combine:'`'};
const producerKeyCodes={Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Space:'Space',Tab:'Tab',Enter:'Enter',NumpadEnter:'NumpadEnter',NumpadAdd:'NumpadAdd',NumpadSubtract:'NumpadSubtract',NumpadMultiply:'NumpadMultiply',NumpadDivide:'NumpadDivide',NumpadDecimal:'NumpadDecimal'};
const producerSpecialKeys=new Set(['Space','Tab','Enter','Backspace','Delete','Insert','Home','End','PageUp','PageDown','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','NumpadEnter','NumpadAdd','NumpadSubtract','NumpadMultiply','NumpadDivide','NumpadDecimal']);
function producerNormalizeKey(v){
 if(typeof v!=='string')return '';if(v===' ')return 'Space';
 if(/^[a-z0-9]$/i.test(v))return v.toLowerCase();
 if(Object.values(producerKeyCodes).includes(v)||producerSpecialKeys.has(v)||/^Numpad[0-9]$/.test(v))return v;
 return ''
}
function producerEventKey(e){
 const code=e.code||'';
 if(/^Key[A-Z]$/.test(code))return code.slice(3).toLowerCase();
 if(/^Digit[0-9]$/.test(code))return code.slice(5);
 if(/^Numpad[0-9]$/.test(code))return code;
 if(Object.hasOwn(producerKeyCodes,code))return producerKeyCodes[code];
 return producerNormalizeKey(e.key)
}
function producerEffectiveKeys(saved=prefs.keys){
 const keys={},used=new Set(),old=saved&&typeof saved==='object'?saved:{};
 // Preserve explicit user preferences first; a new default never steals an existing binding.
 for(const id of Object.keys(producerKeys))if(Object.hasOwn(old,id)){const key=producerNormalizeKey(old[id]);keys[id]=key&&!used.has(key)?key:'';if(keys[id])used.add(key)}
 for(const id of Object.keys(producerKeys))if(!Object.hasOwn(keys,id)){const key=producerKeys[id];keys[id]=used.has(key)?'':key;if(keys[id])used.add(key)}
 return keys
}
function producerKeyLabel(v){return !v?'미지정':v==='Space'?'Space':v==='Tab'?'Tab':v==='Enter'?'Enter':v.startsWith('Numpad')?'Num '+v.slice(6):v.length===1?v.toUpperCase():v}
// The pseudo-element badge survives textContent updates without changing button geometry.
const producerKeycapTargets={normal:['normal','mobile-normal'],batch:['normal5'],gamble:['gamble','mobile-gamble'],train:['trainTeam'],sort:['sortBoard'],skip:['nextWave'],speed1:['s1'],speed2:['s2'],speed3:['s3'],expand:['expandStage']};
function producerKeycapLabel(key){return ({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backspace:'Bksp',Delete:'Del',Insert:'Ins',PageUp:'PgUp',PageDown:'PgDn',NumpadEnter:'Num↵',NumpadAdd:'Num+',NumpadSubtract:'Num−',NumpadMultiply:'Num×',NumpadDivide:'Num÷',NumpadDecimal:'Num.'})[key]||producerKeyLabel(key)}
function producerSetKeycap(btn,key){
 if(!btn)return;
 if(!key){btn.removeAttribute('data-hotkey-label');btn.removeAttribute('aria-keyshortcuts');return}
 const label=producerKeycapLabel(key);if(btn.dataset.hotkeyLabel!==label)btn.dataset.hotkeyLabel=label;
 // aria-keyshortcuts uses the logical key; the visual label keeps keypad distinctions.
 const aria=key==='Space'?'Space':key.startsWith('Numpad')?({NumpadEnter:'Enter',NumpadAdd:'+',NumpadSubtract:'-',NumpadMultiply:'*',NumpadDivide:'/',NumpadDecimal:'.'})[key]||key.slice(6):key.length===1?key.toUpperCase():key;
 if(btn.getAttribute('aria-keyshortcuts')!==aria)btn.setAttribute('aria-keyshortcuts',aria)
}
function producerReadyKeycap(keys=producerEffectiveKeys()){
 const buttons=$('combineReady')?.querySelectorAll('button.ready-group');if(!buttons)return;
 let first=true;for(const btn of buttons){const eligible=first&&!btn.disabled;if(eligible)first=false;producerSetKeycap(btn,eligible?keys.combine:'')}
}
function producerRefreshKeycaps(){
 const keys=producerEffectiveKeys();for(const [action,ids] of Object.entries(producerKeycapTargets))for(const id of ids)producerSetKeycap($(id),keys[action]);producerReadyKeycap(keys)
}
let producerCaptureKey='';
function producerShowKey(id,value){const b=$('key-'+id);b.dataset.key=value;b.textContent=producerKeyLabel(value);b.classList.remove('capturing');b.setAttribute('aria-pressed','false')}
function producerCancelCapture(){if(!producerCaptureKey)return;const id=producerCaptureKey;producerCaptureKey='';const b=$('key-'+id);if(b)producerShowKey(id,b.dataset.key||'')}
function producerStartCapture(id){if(!Object.hasOwn(producerKeys,id)||!$('settingsDialog').open)return;const same=producerCaptureKey===id;producerCancelCapture();if(same)return;producerCaptureKey=id;const b=$('key-'+id);b.focus();b.classList.add('capturing');b.setAttribute('aria-pressed','true');b.textContent='키를 누르세요';$('settingsMessage').textContent='원하는 키를 누르세요. Esc로 취소할 수 있습니다.'}
function producerClearKey(id){if(!Object.hasOwn(producerKeys,id))return;producerCancelCapture();producerShowKey(id,'');$('settingsMessage').textContent=''}
function producerResetKeys(){producerCancelCapture();for(const [id,key] of Object.entries(producerKeys))producerShowKey(id,key);$('settingsMessage').textContent='기본 단축키로 설정했습니다. 저장을 눌러 적용하세요.'}
function producerSettingsOpen(){producerCancelCapture();const keys=producerEffectiveKeys();for(const id of Object.keys(producerKeys))producerShowKey(id,keys[id]);$('qualitySelect').value=prefs.quality||'auto';$('batchLimit').value=prefs.batchLimit||0;$('combineAlert').checked=!!prefs.combineAlert;$('telemetryConsent').checked=!!prefs.telemetry;}
function producerSettingsSave(){producerCancelCapture();const keys={};for(const id of Object.keys(producerKeys))keys[id]=producerNormalizeKey($('key-'+id).dataset.key||'');const used=Object.values(keys).filter(Boolean);if(new Set(used).size!==used.length)throw Error('단축키 중복 · 같은 키를 다른 기능에 지정할 수 없습니다.');prefs.keys=keys;prefs.quality=$('qualitySelect').value;prefs.batchLimit=Math.max(0,Math.min(18,Number($('batchLimit').value)||0));prefs.combineAlert=$('combineAlert').checked;prefs.telemetry=$('telemetryConsent').checked;producerRefreshKeycaps();}
function producerCapture(e){
 if(!producerCaptureKey)return false;
 if(!$('settingsDialog').open||document.activeElement!==$('key-'+producerCaptureKey)){producerCancelCapture();return false}
 e.preventDefault();e.stopImmediatePropagation();
 if(e.key==='Escape'){producerCancelCapture();$('settingsMessage').textContent='단축키 변경 취소';return true}
 if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return true;
 const key=producerEventKey(e);if(!key){$('settingsMessage').textContent='이 키는 지원되지 않습니다. 다른 키를 눌러 주세요.';return true}
 const id=producerCaptureKey,duplicate=Object.keys(producerKeys).find(other=>other!==id&&$('key-'+other).dataset.key===key);
 if(duplicate){$('settingsMessage').textContent='이미 사용 중인 키입니다. 다른 키를 누르거나 기존 지정을 해제하세요.';return true}
 producerCancelCapture();producerShowKey(id,key);$('settingsMessage').textContent='단축키 변경 · 저장을 눌러 적용하세요.';return true
}
function producerKeydown(e){
 if(producerCapture(e))return;
 if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||!state||state.setup||state.paused||state.done||document.querySelector('dialog[open]')||e.target?.closest?.('input,textarea,select,[contenteditable],a[href]')||drag||!$('selectpop').hidden||!$('groupCinematic').hidden)return;
 const key=producerEventKey(e);if(!key)return;
 // R is contextual only while the explicitly opened radial menu is visible.
 if(key==='r'&&wheelId!==null&&selected===wheelId&&!$('unitWheel').hidden){const unit=state.units.find(u=>u.id===wheelId);if(canRecast(unit)){e.preventDefault();if(!e.repeat)recastMember(unit.id);return}}
 const keys=producerEffectiveKeys(),k=Object.keys(producerKeys).find(id=>keys[id]===key);if(!k)return;
 e.preventDefault();if(e.repeat)return;
 ({normal:()=>cast('normal'),batch:()=>castMany('normal'),gamble:()=>cast('gamble'),train:trainTeam,sort:sortBoardUnits,skip:skipWave,speed1:()=>setSpeed(1),speed2:()=>setSpeed(2),speed3:()=>setSpeed(3),expand:expandStage,combine:quickCombineReady})[k]()
}
async function producerPreload(names,photos){const el=$('setupNotice'),urls=[...new Set(names.map(n=>photos[n]).filter(Boolean))];let done=0,active=true;if(!urls.length)return;const show=()=>{if(active&&el)el.textContent='출전 이미지 로딩 '+done+'/'+urls.length};show();let timer;const clean=[];try{await Promise.race([Promise.all(urls.map(url=>new Promise(resolve=>{cachedPortrait(url);const im=portraitCache.get(url);let finished=false;const complete=()=>{if(finished)return;finished=true;done++;show();resolve()};im.addEventListener('load',complete,{once:true});im.addEventListener('error',complete,{once:true});clean.push(()=>{im.removeEventListener('load',complete);im.removeEventListener('error',complete);complete()});if(im.complete)complete()}))),new Promise(resolve=>{timer=setTimeout(resolve,3500)})])}finally{active=false;clearTimeout(timer);for(const fn of clean)fn();if(el)el.textContent=''} }
let producerPosterResult=null;
function producerRememberPoster(result){producerPosterResult=result}
// The result lineup is sorted by actual cumulative group damage, not final star rank.
function producerPosterGroups(r){
 const unique=new Map(),rank=g=>(g.mythic?4:Number(g.level)||0)*1000+(Number(g.mastery)||0);
 for(const g of r.finalGroups||[]){const prev=unique.get(g.id);if(!prev||rank(g)>rank(prev))unique.set(g.id,g)}
 const order=new Map((r.lineup||[]).map((g,i)=>[g.id,i]));
 const others=[...unique.values()].sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity)||rank(b)-rank(a));
 const mvp=(r.lineup||[]).find(g=>Number(g.damage)>0);
 const lead=mvp?{...mvp,...unique.get(mvp.id)}:others[0]||null;
 return {lead,isMvp:!!mvp,support:others.filter(g=>g.id!==lead?.id).slice(0,7)}
}
async function producerPosterArt(row){
 const g=groupAny(row.id)||fullGroups.find(x=>x.id===row.id);
 for(const url of new Set([g?.reveal,g?.photo,g?.logo].filter(Boolean))){
  const im=await producerPosterImage(url);if(im&&im.naturalWidth>0&&im.naturalHeight>0)return im
 }
 return null
}
function producerPosterFit(c,im,x,y,w,h){
 if(!im)return;
 const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
 c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh)
}
function posterText(c,text,x,y,size,opts={}){
 c.save();c.textAlign=opts.align||'center';c.textBaseline='middle';c.font=(opts.italic?'italic ':'')+(opts.bold?'bold ':'')+size+'px '+(opts.serif?'Georgia, "Times New Roman", Freesentation, serif':'Freesentation, sans-serif');c.fillStyle=opts.color||'#f7e8cf';c.fillText(String(text),x,y,opts.max||900);c.restore()
}
function posterLine(c,x1,y,x2,color='#d4b58070'){c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(x1,y);c.lineTo(x2,y);c.stroke()}
function posterGold(c,y,h){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#fff0cf');g.addColorStop(.48,'#e1bb7d');g.addColorStop(1,'#a7804f');return g}
function posterRank(g){return g?.mythic?'초월 +'+(g.mastery||0):'★'.repeat(Math.max(0,Math.min(3,Number(g?.level)||0)))}
function posterArt(c,row,im,x,y,w,h){if(im)producerPosterFit(c,im,x,y,w,h);else posterText(c,row?.name||'GRD',x+w/2,y+h/2,42,{max:w-20})}
function posterSupport(c,row,im,x,y,w,h,angle){
 c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);c.globalAlpha=.78;c.fillStyle='#171925';c.shadowColor='#02040d99';c.shadowBlur=20;c.fillRect(-w/2,-h/2,w,h);c.shadowBlur=0;c.strokeStyle='#bfa478a0';c.lineWidth=1.5;c.strokeRect(-w/2,-h/2,w,h);posterArt(c,row,im,-w/2+8,-h/2+8,w-16,h-16);c.restore()
}
async function savePerformancePoster(variant='performance'){
 const r=producerPosterResult;if(!r)return;
 if(!['performance','editorial','hybrid'].includes(variant))variant='performance';
 const {lead,isMvp,support}=producerPosterGroups(r),rows=lead?[lead,...support]:support;
 const [images,brand]=await Promise.all([Promise.all(rows.map(producerPosterArt)),producerPosterImage('assets/premium/grd-logo.svg?v=0188')]);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1250;const c=canvas.getContext('2d');if(!c)return;
 const base=c.createLinearGradient(0,0,900,1250);base.addColorStop(0,'#0e1222');base.addColorStop(.48,'#292238');base.addColorStop(1,'#10111e');c.fillStyle=base;c.fillRect(0,0,1000,1250);
 const halo=c.createRadialGradient(500,570,30,500,570,670);halo.addColorStop(0,'#b9977755');halo.addColorStop(.6,'#70528a22');halo.addColorStop(1,'#12122200');c.fillStyle=halo;c.fillRect(0,0,1000,1250);
 c.strokeStyle='#d4b58065';c.lineWidth=1;c.strokeRect(28,28,944,1194);
 const mode=String(r.board).replace(/^v\d+-/i,'').toUpperCase(),stat=fmt(r.kills)+' KILLS  ·  CHALLENGE BOSS '+(r.summary?.challengeWins||0),name=lead?.name||'GRD',rank=posterRank(lead);
 const gold=posterGold(c,90,110),title=r.clear?'STAGE CLEAR':'FINAL STAGE';
 if(brand)producerPosterFit(c,brand,440,53,120,40);else posterText(c,'GRD',500,73,32,{bold:true});
 posterLine(c,245,73,414);posterLine(c,586,73,755);
 posterText(c,title,500,151,88,{serif:true,italic:variant!=='performance',color:gold,max:900});
 posterText(c,mode+'  ·  ROUND '+r.round,500,219,26,{serif:true,color:'#e2d4ca'});
 if(variant==='performance'){
  const slots=[{x:218,y:414,a:-12},{x:782,y:414,a:12},{x:170,y:658,a:-8},{x:830,y:658,a:8},{x:237,y:855,a:-10},{x:763,y:855,a:10},{x:500,y:938,a:0}];
  support.forEach((g,i)=>{const s=slots[i];posterSupport(c,g,images[i+1],s.x,s.y,310,215,s.a)});
  c.save();c.shadowColor='#dfb97750';c.shadowBlur=40;c.fillStyle='#141523';c.beginPath();c.roundRect(126,375,748,555,17);c.fill();c.shadowBlur=0;c.strokeStyle=posterGold(c,375,555);c.lineWidth=3;c.stroke();c.restore();
  posterArt(c,lead,images[0],143,420,714,401);
  posterText(c,isMvp?'M V P':'F E A T U R E D',500,398,21,{serif:true,color:'#e9c78a'});
  posterText(c,name,500,858,48,{serif:true,color:'#f5dfbb',max:690});
  posterText(c,rank,500,901,25,{color:'#e9c78a'});
 }else{
  // Editorial: soft photo-derived background, with original uncropped art as the main image.
  if(images[0]){c.save();c.beginPath();c.rect(36,250,928,670);c.clip();c.globalAlpha=.20;c.filter='blur(30px)';const im=images[0],s=Math.max(928/im.naturalWidth,670/im.naturalHeight);c.drawImage(im,500-im.naturalWidth*s/2,585-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s);c.restore()}
  if(variant==='hybrid'){
   const slots=[[177,345,-10],[823,345,10],[130,522,-7],[870,522,7],[164,700,-9],[836,700,9],[500,790,0]];
   support.forEach((g,i)=>posterSupport(c,g,images[i+1],slots[i][0],slots[i][1],230,160,slots[i][2]));
  }
  const x=variant==='hybrid'?85:42,w=1000-x*2,y=variant==='hybrid'?360:265,h=variant==='hybrid'?470:570;
  if(variant==='hybrid'){c.fillStyle='#151726';c.fillRect(x-9,y-9,w+18,h+18);c.strokeStyle=posterGold(c,y,h);c.lineWidth=2;c.strokeRect(x-9,y-9,w+18,h+18)}
  posterArt(c,lead,images[0],x,y,w,h);
  const fade=c.createLinearGradient(0,810,0,1025);fade.addColorStop(0,'#10111e00');fade.addColorStop(1,'#10111edd');c.fillStyle=fade;c.fillRect(32,810,936,215);
  posterLine(c,270,886,430);posterLine(c,570,886,730);posterText(c,isMvp?'M V P':'F E A T U R E D',500,886,23,{serif:true,color:'#e9c78a'});
  posterText(c,name,500,946,variant==='editorial'?76:62,{serif:true,italic:true,color:posterGold(c,910,80),max:900});
  posterText(c,rank,500,1000,27,{color:'#e9c78a'});
 }
 posterText(c,stat,500,1091,23,{serif:true,color:'#e7dacd'});posterLine(c,270,1135,470);posterLine(c,530,1135,730);posterText(c,'✦',500,1135,20,{color:'#e9c78a'});posterText(c,'G R D . A S I A',500,1174,24,{bold:true,color:'#e9c78a'});
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='GRD-'+r.board+'-R'+r.round+'-'+variant+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)},'image/png')
}
function producerPosterImage(url){return new Promise(resolve=>{if(!url)return resolve(null);const im=new Image();im.crossOrigin='anonymous';let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v)},timer=setTimeout(()=>finish(null),1800);im.onload=()=>finish(im);im.onerror=()=>finish(null);im.src=url})}
function producerFinalGroups(){return state.units.filter(u=>u.type==='group').sort((a,b)=>Number(b.mythic)-Number(a.mythic)||b.level-a.level).map(u=>({id:u.gid,name:nameOf(u),level:u.level,mythic:!!u.mythic,mastery:u.mastery||0}))}
function producerInit(){producerRefreshKeycaps();document.addEventListener('keydown',producerKeydown,true);$('settingsDialog').addEventListener('close',producerCancelCapture);$('settingsDialog').addEventListener('focusout',e=>{if(producerCaptureKey&&e.target===$('key-'+producerCaptureKey))producerCancelCapture()});void producerNotice();window.addEventListener('error',()=>producerError('window'));window.addEventListener('unhandledrejection',()=>producerError('promise','unhandled rejection'))}

function startProducerTutorial(){
 const g=fullGroups.find(g=>g.members.length===4)||fullGroups[0];if(!g||launching)return;
 runConfig={economyVersion:3,balanceRevision:1,mode:'easy',seed:hashSeed('tutorial'),day:'',rules:activeCatalog.rules,practice:{round:3,enemy:'auto'},pool:[g.id,...selectReleasePool(fullGroups,[g.id],hashSeed('tutorial')).map(g=>g.id)],tutorial:true};
 activeCatalog.memberPhotos={...fullPhotos};preparePool(runConfig.pool,fullGroups);$('tourSetup').close();restart();state.stageLevel=stageCaps.length;state.gold=10000;state.dia=30;state.focusId=g.id;state.focusIds=[g.id];state.tutorialStep=1;state.guideDismissed=false;preloadMemberThumbs(members,activeCatalog.memberPhotos);render();void unlockGameAudio()
}
function producerTutorialGuide(){
 const el=$('rookieGuide'),g=focusGroup();if(!g||state.done||state.setup){el.hidden=true;return}el.hidden=false;
 const labels=['','① 일반 캐스팅으로 연습생을 영입해 보세요.','② 선택 영입으로 목표 그룹 멤버를 모아 보세요.','③ 모든 멤버를 모았으니 그룹을 완성하세요.','④ 전체 강화로 공격력을 높이세요.','⑤ 첫 라운드를 시작해 보세요.','⑥ 3라운드까지 자유롭게 방어하세요.'];
 const actions=['','일반 영입','필요 멤버 선택 영입','그룹 조합','전체 강화','전투 시작','안내 닫기'];const step=state.tutorialStep;$('guideText').textContent=labels[step];$('guideAction').textContent=actions[step];$('guideAction').onclick=()=>{
  if(state.tutorialStep!==step||state.paused||state.done)return;
  if(step===1){if(!cast('normal'))return;state.tutorialStep=2}
  else if(step===2){const missing=g.members.find((n,i)=>!materials(g)[i]);if(missing&&!cast('choose',missing))return;if(materials(g).every(Boolean))state.tutorialStep=3}
  else if(step===3){if(!combine(g.id))return;state.tutorialStep=4}
  else if(step===4){trainTeam();state.tutorialStep=5}
  else if(step===5){state.tutorialStep=6;state.nextIn=.01;storeWrite('grd-tutorial-complete',true)}
  else{state.tutorialStep=7;state.guideDismissed=true}
  render()
 }
}
function producerOpenFeedback(){if(!state||!state.setup&&!state.done)return;$('feedbackStatus').textContent=profileUser?'개인정보 없이 개선점이나 버그를 알려 주세요.':'로그인 후 제출할 수 있습니다.';$('feedbackText').value='';$('feedbackSend').disabled=!profileUser;$('feedbackDialog').showModal()}
let producerEventQueue=Promise.resolve(),producerVisitOwner='',producerErrorKeys=new Set();
function producerTrack(kind,data={},explicit=false){if(!profileUser||(!prefs.telemetry&&!explicit)||runConfig?.qa&&!explicit||runConfig?.practice&&!explicit&&kind!=='visit')return Promise.resolve(false);const owner=profileUser.id;return producerEventQueue=producerEventQueue.catch(()=>false).then(async()=>{if(profileUser?.id!==owner||(!prefs.telemetry&&!explicit))return false;try{const c=await cloudClient(),{data:ok,error}=await c.rpc('grd_record_event',{p_kind:kind,p_data:data});if(error)throw error;return ok===true}catch(e){console.warn('GRD operational event unavailable');return false}})}
function producerResourceEstimate(){if(typeof performance==='undefined'||!performance.getEntriesByType)return {bytes:0,measured:0};const entries=performance.getEntriesByType('resource').filter(r=>r.name.includes('/storage/v1/object/public/grd-media/'));return {bytes:Math.min(1000000000,entries.reduce((n,r)=>n+(r.transferSize||0),0)),measured:entries.filter(r=>r.transferSize>0).length}}
function producerVisit(){if(!prefs.telemetry||!profileUser)return;const key=profileUser.id+':'+producerMissionPeriods().day;if(producerVisitOwner===key)return;producerVisitOwner=key;void producerTrack('visit',{}).then(ok=>{if(!ok&&producerVisitOwner===key)producerVisitOwner=''})}
function producerError(phase){if(!prefs.telemetry||!profileUser)return;const label=String(phase||'runtime').replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,80)||'runtime';if(producerErrorKeys.has(label)||producerErrorKeys.size>=8)return;producerErrorKeys.add(label);void producerTrack('error',{phase:label,round:Math.min(99999,Math.max(0,state?.wave||0)),version:'0.17.0'})}
async function producerSendFeedback(){const text=$('feedbackText').value.trim();if(!profileUser||!text||text.length>500)return;$('feedbackSend').disabled=true;const ok=await producerTrack('feedback',{category:$('feedbackType').value,text},true);$('feedbackStatus').textContent=ok?'제출 완료':'제출 실패 또는 일일 제출 한도 도달';$('feedbackSend').disabled=false;if(ok)$('feedbackText').value=''}
async function producerNotice(){const el=$('producerNotice');if(!el)return;try{const c=await cloudClient(),{data,error}=await c.from('grd_notice').select('body,updated_at').eq('id',1).maybeSingle();if(error)throw error;el.textContent=data?.body||'';el.hidden=!data?.body}catch{el.hidden=true}}
async function openProducerAdmin(){if(!await cloudAdmin())return;$('producerAdminDialog').showModal();$('producerAdminStatus').textContent='조회 중';try{const c=await cloudClient(),{data,error}=await c.rpc('grd_ops_summary');if(error)throw error;const d=data||{};$('producerAdminSummary').textContent='최근 7일 · 동의 방문 계정 '+(d.visitors||0)+'명 / 시작 '+(d.starts||0)+' / 종료 '+(d.finishes||0)+' / 오류 '+(d.errors||0)+' / 피드백 '+(d.feedback||0)+' · 저장된 미디어 '+Math.round((d.media_bytes||0)/1000000)+' MB';const root=$('producerAdminGroups');root.replaceChildren();for(const row of d.groups||[]){const e=document.createElement('div');e.textContent=(fullGroups.find(g=>g.id===row.id)?.name||row.id)+' · 선택 '+(row.selected||0)+'회 ('+Math.round(100*(row.selected||0)/Math.max(1,d.starts||0))+'%) · 출전 '+(row.starts||0)+'회 · 종료 '+row.runs+' · 클리어 '+row.clears+' ('+Math.round(100*row.clears/Math.max(1,row.runs))+'%)';root.append(e)}const fb=$('producerAdminFeedback');fb.replaceChildren();for(const row of d.reports||[]){const e=document.createElement('p');e.textContent=row.kind+' · '+(row.data.text||row.data.phase||'')+' · '+row.day;fb.append(e)}const {data:notice}=await c.from('grd_notice').select('body').eq('id',1).maybeSingle();$('producerNoticeInput').value=notice?.body||'';$('producerAdminStatus').textContent='조회 완료 · 실제 전송량은 Supabase 사용량 대시보드 확인'}catch(e){$('producerAdminStatus').textContent='운영 정보 조회 실패: '+e.message}}
async function producerSaveNotice(){if(!await cloudAdmin())return;const body=$('producerNoticeInput').value.trim();if(body.length>300)return;try{const c=await cloudClient(),{error}=await c.from('grd_notice').upsert({id:1,body,updated_at:new Date().toISOString()});if(error)throw error;$('producerAdminStatus').textContent='공지 저장 완료';void producerNotice()}catch(e){$('producerAdminStatus').textContent=e.message}}
