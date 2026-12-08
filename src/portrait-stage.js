'use strict';
// Portrait is a projection of the original battlefield, not a different simulation.
const PORTRAIT_W=420,PORTRAIT_H=720;
function portraitBattle(){return document.documentElement.classList.contains('portrait-battle')}
function portraitPoint(p){return {x:p.y,y:p.x-90}}
function portraitInverse(p){return {x:p.y+90,y:p.x}}
function boardScreenPoint(p,r=canvas.getBoundingClientRect()){const v=portraitBattle()?portraitPoint(p):p;return {x:r.left+v.x*r.width/(portraitBattle()?PORTRAIT_W:BOARD_W),y:r.top+v.y*r.height/(portraitBattle()?PORTRAIT_H:BOARD_H)}}
// Keep circular portraits and labels proportional while the field fills its viewport.
function portraitGlyphScale(rect){const x=rect.width/PORTRAIT_W,y=rect.height/PORTRAIT_H,m=Math.min(x,y);return {x:x>0?m/x:1,y:y>0?m/y:1}}
let portraitBackdrop=null,portraitScale=0,portraitTheme='';
const portraitUnitCache=new Map(),portraitTileCache=new Map();
const portraitPerf={unitPaints:0,tilePaints:0,frames:0};
let portraitCacheRun=null,portraitCacheScale=0,portraitCacheGlyph='';
function portraitBitmap(w,h,scale,paint){const layer=document.createElement('canvas');layer.width=Math.ceil(w*scale);layer.height=Math.ceil(h*scale);const c=layer.getContext('2d');c.scale(scale,scale);paint(c);return layer}
function portraitCachedTile(c,p,open,occupied,glyph,ratio){
 const key=(open?1:0)+':'+(occupied?1:0);let layer=portraitTileCache.get(key);
 if(!layer){portraitPerf.tilePaints++;layer=portraitBitmap(84,84,ratio,b=>{const x=2,y=2;vRound(b,x,y,80,80,8,open?stageGradient(b,x,y,0,80,[[0,occupied?'#254d5d':'#274c52'],[1,'#14273c']]):'#1b2234',open?'#81bfc2':'#5e647d',1.5);
 if(!open||!occupied){b.save();b.translate(42,42);b.scale(glyph.x,glyph.y);if(!open){b.strokeStyle='#a5b1c7';b.lineWidth=2;b.beginPath();b.arc(0,-6,8,Math.PI,0);b.stroke();vRound(b,-12,-6,24,18,4,'#35445d','#a5b1c7');b.font='bold 11px Freesentation,sans-serif';b.fillStyle='#a5b1c7';b.textAlign='center';b.fillText('LOCKED',0,27)}else{b.fillStyle='#91d6cf';b.font='bold 29px Freesentation,sans-serif';b.textAlign='center';b.textBaseline='middle';b.fillText('+',0,0)}b.restore()}});portraitTileCache.set(key,layer)}
 c.drawImage(layer,p.x-42,p.y-42,84,84)
}
function portraitCachedIdol(c,u,p,glyph,ratio){
 const url=portraitURL(u),art=cachedPortrait(url),key=JSON.stringify([u.type,u.name,u.gid,u.level,u.mythic,u.mastery,focusIds(),url,!!art,!!spriteFrames]);
 let item=portraitUnitCache.get(u.id);
 if(!item||item.key!==key){portraitPerf.unitPaints++;const layer=portraitBitmap(96,100,ratio,b=>{b.translate(48,43);b.scale(.89*glyph.x,.89*glyph.y);drawIdol(b,u,0,-6,1,true)});item={key,layer};portraitUnitCache.set(u.id,item)}
 c.drawImage(item.layer,p.x-48,p.y-43,96,100);
 // Cooldown is visual only. Use the actual cooldown assigned by combat.
 const f=Math.max(0,Math.min(1,1-u.cd/(u.portraitInterval||1)));if(f>0){c.fillStyle='#a6f4d1';c.fillRect(p.x-20.5*glyph.x,p.y+35.6*glyph.y,41*glyph.x*f,1.8*glyph.y)}
}

function portraitStageBackground(scale){
 const layer=document.createElement('canvas');layer.width=Math.round(PORTRAIT_W*scale);layer.height=Math.round(PORTRAIT_H*scale);const c=layer.getContext('2d');c.scale(scale,scale);
 const tint=venueLight(),venue=venueKey(),bg=venueBackground();
 c.fillStyle=stageGradient(c,0,0,PORTRAIT_W,PORTRAIT_H,[[0,venue==='awards'?'#3e302e':venue==='broadcast'?'#172b48':'#292346'],[.5,bg==='night'?'#080f22':'#101a2c'],[1,bg==='warm'?'#382a31':'#171c39']]);c.fillRect(0,0,PORTRAIT_W,PORTRAIT_H);
 for(let i=0;i<7;i++){const x=24+i*62;vPoly(c,[[x-6,0],[x+6,0],[x+90,340],[x-75,340]],stageGradient(c,x,0,0,340,[[0,tint+'35'],[1,'#ffffff00']]));vRound(c,x-10,5,20,8,3,'#10172c',tint,1)}
 for(let j=0;j<2;j++)for(let i=0;i<19;i++){const x=12+i*22,y=j?704:16;vOval(c,x,y,3,2,['#dfbaf6','#9ce7ef','#eed4a2'][i%3]+'80')}
 vRound(c,73,90,274,540,16,'#0c1427','#526a86',2);vRound(c,80,96,260,528,12,stageGradient(c,80,96,260,528,[[0,'#243b52'],[1,'#142339']]),'#81a9b2',1);
 const track=path.map(portraitPoint);for(const [color,width] of [['#050b16',64],['#8a7892',60],['#253850',55],['#a99e8a',49],['#18263e',43]]){c.beginPath();track.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 for(let i=0;i<4;i++){const a=track[i],b=track[i+1],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);for(let d=35;d<len-20;d+=75){c.save();c.translate(a.x+dx*d/len,a.y+dy*d/len);c.rotate(Math.atan2(dy,dx));vPoly(c,[[-8,-6],[0,0],[-8,6],[-2,6],[6,0],[-2,-6]],'#f0d6a080');c.restore()}}
 for(const p of track.slice(0,4)){vOval(c,p.x,p.y,17,17,null,tint+'70',2)}
 const start=track[0];vOval(c,start.x,start.y,14,14,'#1d414e','#b0ffe9',2);vStar(c,start.x,start.y,7,'#e3fff5');
 return layer
}
function drawPortraitArena(){
 const rect=canvas.getBoundingClientRect(),quality=qualityMode(),ratio=Math.max(.75,Math.min(quality==='high'?1.75:quality==='normal'?1.25:1,Math.ceil(Math.max(rect.width/PORTRAIT_W,rect.height/PORTRAIT_H)*(devicePixelRatio||1)*4)/4)),theme=venueKey()+':'+venueLight()+':'+venueBackground();
 if(!portraitBackdrop||ratio!==portraitScale||theme!==portraitTheme||canvas.width!==Math.round(PORTRAIT_W*ratio)||canvas.height!==Math.round(PORTRAIT_H*ratio)){portraitScale=ratio;portraitTheme=theme;canvas.width=Math.round(PORTRAIT_W*ratio);canvas.height=Math.round(PORTRAIT_H*ratio);portraitBackdrop=portraitStageBackground(ratio);stageBackdrop=null}
 const c=ctx,t=performance.now()/1000,glyph=portraitGlyphScale(rect),gkey=glyph.x.toFixed(3)+':'+glyph.y.toFixed(3);portraitPerf.frames++;if(portraitCacheRun!==state||portraitCacheScale!==ratio||portraitCacheGlyph!==gkey){portraitUnitCache.clear();portraitTileCache.clear();portraitCacheRun=state;portraitCacheScale=ratio;portraitCacheGlyph=gkey}if(portraitUnitCache.size>state.units.length){const ids=new Set(state.units.map(u=>u.id));for(const id of portraitUnitCache.keys())if(!ids.has(id))portraitUnitCache.delete(id)}c.setTransform(ratio,0,0,ratio,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality=quality==='high'?'high':'low';c.drawImage(portraitBackdrop,0,0,PORTRAIT_W,PORTRAIT_H);
 const chosen=state.units.find(u=>u.id===(drag?.moved?drag.id:selected)&&u.slot>=0),hover=drag?.moved?slotAt(drag):-1;
 if(chosen){const p=portraitPoint(slots[hover>=0&&isSlotOpen(hover)?hover:chosen.slot]),r=stats(chosen).range;vOval(c,p.x,p.y,r,r,'#d5b2ff12','#e4bcff77',1.5);if(chosen.type==='group'&&groupOf(chosen).role==='지원'){const radius=supportProfile(groupOf(chosen)).radius*rankSupport(chosen);vOval(c,p.x,p.y,radius,radius,'#64edd018','#64edd099',1.5)}}
 if(quality==='high'&&!stageReduced)for(let d=0;d<length;d+=78){const p=portraitPoint(point(d+t*35));vOval(c,p.x,p.y,1.8,1.8,'#b6fff1b0')}
 const moving=drag?.moved?state.units.find(u=>u.id===drag.id):null;
 const occupants=Array(slots.length);for(const u of state.units)if(u.slot>=0)occupants[u.slot]=u;
 for(let i=0;i<slots.length;i++){const p=portraitPoint(slots[i]),u=occupants[i],open=isSlotOpen(i),x=p.x-40,y=p.y-40;
  portraitCachedTile(c,p,open,!!u,glyph,ratio);
  if(isFocusMember(u))vRound(c,x,y,80,80,8,null,'#e1c28a',2.5);if(u?.id===selected)vRound(c,x+2,y+2,76,76,7,null,'#f4d79c',2);
  if(moving&&hover===i)vRound(c,x+1,y+1,78,78,7,open?'#9ce8d025':'#ff789925',open?'#b6f9e5':'#ff7899',3);
  if(open&&u&&u.id!==moving?.id){portraitCachedIdol(c,u,p,glyph,ratio);if(isDuplicateUnit(u))drawDuplicateBorder(c,p.x,p.y,80,80)}
 }
 for(const e of state.enemies){const p=portraitPoint(point(e.d)),r=e.boss?19:10,col=e.challenge?'#a9e7ff':e.boss?'#ffce79':enemyKind(e)[1];c.save();c.translate(p.x,p.y);c.scale(glyph.x,glyph.y);c.translate(-p.x,-p.y);vOval(c,p.x,p.y+r*.8,r*1.1,r*.45,'#0706169c');if(!spriteReady&&!drawEnemyArt(c,e,p.x,p.y,r)){vOval(c,p.x,p.y,r,r,'#1b2435',col,2);vStar(c,p.x,p.y,r*.6,col)}if(e.stun>0||e.slow>0)vOval(c,p.x,p.y,r*1.35,r*1.35,null,e.stun>0?'#ffd577':'#9deeff',2);vRound(c,p.x-r,p.y-r-11,r*2,4,2,'#090716');const hp=Math.max(0,Math.min(1,e.hp/e.max));if(hp>0)vRound(c,p.x-r,p.y-r-11,r*2*hp,4,2,hp>.5?'#a5f2bc':hp>.2?'#ffd47e':'#ff7c99');if(e.maxShield>0&&e.shield>0)vRound(c,p.x-r,p.y-r-16,r*2*e.shield/e.maxShield,3,1,'#8dbbff');if(e.boss){c.fillStyle=col;c.font='bold 11px Freesentation,sans-serif';c.textAlign='center';c.fillText(e.challenge?'도전 BOSS':'BOSS',p.x,p.y+r+14)}c.restore()}
 const effectLimit=quality==='high'?80:quality==='normal'?24:10;for(let i=Math.max(0,effects.length-effectLimit);i<effects.length;i++){const e=effects[i];const p=portraitPoint(e),q=portraitPoint({x:e.tx??e.x,y:e.ty??e.y});c.save();c.globalAlpha=Math.min(1,e.t*5);if(e.kind==='number'||e.kind==='skill'){c.translate(p.x,p.y);c.scale(glyph.x,glyph.y);c.translate(-p.x,-p.y);c.font=(e.crit?'900 16px':'bold 12px')+' Freesentation,sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#100c22';if(quality==='high')c.strokeText(e.text,p.x,p.y-14);c.fillStyle=e.color;c.fillText(e.text,p.x,p.y-14)}else if(e.kind==='area'){vOval(c,p.x,p.y,e.radius,e.radius,e.color+'18',e.color,2)}else{fxLine(c,p.x,p.y,q.x,q.y,e.color,2.4);if(!spriteReady||e.kind!=='hit')vStar(c,q.x,q.y,7,'#fff0cb')}c.restore()}
 const skillLimit=quality==='high'?8:quality==='normal'?3:1;for(let i=Math.max(0,activeSkillFX.length-skillLimit);i<activeSkillFX.length;i++){const e=activeSkillFX[i];const p=portraitPoint(e),q=portraitPoint({x:e.tx,y:e.ty});paintSkillFX(c,{...e,x:p.x,y:p.y,tx:q.x,ty:q.y,allies:e.allies.map(portraitPoint)},quality!=='high'||stageReduced)}
 if(state.elapsed<(state.stageEvents?.feverUntil||0)){c.strokeStyle=venueLight();c.lineWidth=4;c.strokeRect(2,2,PORTRAIT_W-4,PORTRAIT_H-4)}
}
function portraitRosterOpen(open){const rail=$('rosterRail');rail.classList.toggle('portrait-expanded',!!open);$('portraitRosterToggle').setAttribute('aria-expanded',String(!!open));$('portraitRosterToggle').textContent=open?'그룹 접기 ‹':'그룹 ›';if(!open){rosterOpenId='';renderLiveRoster()}}
function portraitToggleRoster(){portraitRosterOpen(!$('rosterRail').classList.contains('portrait-expanded'))}
function portraitProxy(id){const el=$(id);if(el&&!el.disabled)el.click();portraitHUD()}
function portraitMenuAction(action){$('portraitMenu').close();if(action==='choose'){portraitRosterOpen(true);showRoster(state.focusId)}else if(action==='settings')openSettings();else if(action==='profile')openProfile();else if(action==='auto')autoSettings();else if(action==='unit')openMobileDetail();else if(action==='stats'){renderDamage();openLegacyDrawer('log')}else if(action==='ult')portraitOpenUltimates();else if(action==='lobby')openNewTour()}
function portraitOpenUltimates(){portraitHUD();$('portraitUltDialog').showModal()}
function portraitFireUltimate(){const b=$('ultimateBar').querySelector('button:not(:disabled)');if(b)b.click();else portraitOpenUltimates();portraitHUD()}
function portraitToggleStatus(force){
 const row=$('stageStatusRow'),button=$('portraitStatusToggle');
 if(!row||!button)return;
 const open=typeof force==='boolean'?force:row.dataset.open!=='true';
 row.dataset.open=String(open&&!button.hidden);button.setAttribute('aria-expanded',row.dataset.open);
}
function portraitStatusHUD(){
 const button=$('portraitStatusToggle'),row=$('stageStatusRow');if(!button||!row)return;
 const active=[...row.children].filter(el=>!el.hidden);
 const event=$('stageEventBar');
 const contract=!event.hidden&&!!event.querySelector('button');
 const names=[];
 if(contract)names.push('계약 선택');else if(!event.hidden)names.push('미션·효과');
 if(!$('rookieGuide').hidden)names.push('가이드');
 if(!$('practicePanel').hidden)names.push('연습');
 button.hidden=active.length===0;
 if(button.hidden){if(row.dataset.open==='true')portraitToggleStatus(false);return}
 const text=(names.join(' · ')||'공연 안내')+(row.dataset.open==='true'?' ▴':' ▾');
 if(button.textContent!==text)button.textContent=text;
 button.dataset.urgent=String(contract);
}
function portraitHUD(){
 if(!portraitBattle()||!state)return;
 portraitStatusHUD();
 const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value},setProp=(el,k,value)=>{if(el[k]!==value)el[k]=value};
 const pairs={portraitNormal:'normal',portraitBatch:'normal5',portraitGamble:'gamble',portraitTrain:'trainTeam',portraitExpand:'expandStage',portraitSort:'sortBoard',portraitNext:'nextWave'};
 for(const [id,src] of Object.entries(pairs)){const b=$(id),a=$(src);if(!b||!a)continue;setProp(b,'disabled',a.disabled);const sub=b.querySelector('small'),label=b.querySelector('span');if(sub){const price=a.querySelector('b')?.textContent||'';setText(sub,id==='portraitExpand'?a.textContent.replace('확장 ',''):price)}if(label&&id==='portraitBatch')setText(label,a.querySelector('span').textContent);if(label&&id==='portraitTrain')setText(label,a.querySelector('span').textContent)}
 for(const n of [1,2,3])$('portraitSpeed'+n).classList.toggle('active',state.speed===n);
 $('portraitAutoUlt').checked=!!state.autoUltimate;$('portraitAutoUlt').disabled=state.done||state.setup;
 setText($('portraitAutoCast'),state.autoCast?'자동 영입 ON':'자동 영입 OFF');$('portraitAutoCast').disabled=state.done||state.setup;
 if(document.activeElement!==$('portraitTarget'))$('portraitTarget').value=state.targetMode||'front';$('portraitTarget').disabled=$('targetMode').disabled;const quick=$('portraitQuickTarget');if(quick){if(document.activeElement!==quick)quick.value=state.targetMode||'front';quick.disabled=$('targetMode').disabled;}
 const ready=$('ultimateBar').querySelectorAll('button:not(:disabled)').length,ult=$('portraitUltimate');ult.classList.toggle('ready',ready>0);ult.disabled=state.done||state.setup||state.paused;setText(ult.querySelector('small'),ready?ready+'팀 준비':'충전 중');
 setText($('portraitCapacity'),deployedCount()+'/'+capacity());$('portraitMove').disabled=$('mobile-move').disabled;setText($('portraitMove'),touchMoveId!==null?'이동 취소':'이동');
 const ids=[...new Set(state.units.filter(u=>u.type==='group'&&u.slot>=0).map(u=>u.gid))],list=$('portraitUltList');if($('portraitUltDialog').open){const signature=JSON.stringify([ids.map(id=>[id,Math.floor(ultimateEntry(id).charge)]),state.paused,state.done,state.enemies.length>0]);if(list.dataset.sig!==signature){list.dataset.sig=signature;list.replaceChildren();for(const id of ids){const g=groupAny(id),sk=ultimateFor(g),q=ultimateEntry(id),b=document.createElement('button');b.textContent=g.name+' · '+Math.min(100,Math.floor(q.charge/sk.charge*100))+'%';b.disabled=state.done||state.paused||!state.enemies.length||q.charge<sk.charge;b.onclick=()=>{fireUltimate(id);portraitHUD()};list.append(b)}if(!ids.length)list.textContent='완성된 그룹이 없습니다.'}}
}
function portraitSyncMode(active){
 const root=document.documentElement,changed=portraitBattle()!==active;root.classList.toggle('portrait-battle',active);if(!changed)return;
 portraitBackdrop=null;portraitUnitCache.clear();portraitTileCache.clear();stageBackdrop=null;stageScale=0;portraitToggleStatus(false);hideUnitMenu();portraitRosterOpen(false);for(const id of ['portraitMenu','portraitUltDialog'])if($(id)?.open)$(id).close();
 if(!active){canvas.width=BOARD_W;canvas.height=BOARD_H;if(typeof initSpriteLayer==='function'&&!spriteReady)void initSpriteLayer()}else{canvas.width=PORTRAIT_W;canvas.height=PORTRAIT_H}
}
