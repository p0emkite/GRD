'use strict';
// Preserve the original debut visuals and duration; pause ownership is scoped to one run.
let revealTimer=0,revealAudio=null,revealEpoch=0,revealOwnsPause=false,revealRun=null,revealDeadline=0;
const repeatRevealMs=1500,repeatAudioMs=6500;let repeatFlashTimer=0;
function stopReveal(){
 revealEpoch++;clearTimeout(revealTimer);clearTimeout(repeatFlashTimer);repeatFlashTimer=0;revealTimer=0;revealDeadline=0;
 const owner=revealRun,owned=revealOwnsPause;revealRun=null;revealOwnsPause=false;
 if(owned&&state===owner&&!state.done&&!state.setup)state.paused=false;
 const audio=revealAudio;revealAudio=null;if(audio)safeUI('stop reveal audio',()=>audio.pause());
 for(const id of ['groupCinematic','groupFlash'])safeUI('hide '+id,()=>{const el=$(id);if(!el)return;el.hidden=true;el.classList.remove('playing');const img=el.querySelector('img');if(img){img.onerror=null;img.removeAttribute('src')}});
}
function finishGroupReveal(epoch){if(epoch!==revealEpoch)return;stopReveal();render()}
function checkRevealDeadline(){if(revealDeadline&&Date.now()>=revealDeadline)finishGroupReveal(revealEpoch)}
function showGroupReveal(g){
 if(!g||!state)return;
 const first=!state.revealed.has(g.id);stopReveal();const epoch=revealEpoch,ms=first?6500:repeatAudioMs;
 revealRun=state;revealDeadline=Date.now()+ms;revealTimer=setTimeout(()=>finishGroupReveal(epoch),ms);
 try{
 const layer=$(first?'groupCinematic':'groupFlash'),img=layer.querySelector('img'),name=layer.querySelector('.reveal-name'),art=first?((mobileLayout()&&g.revealPortrait)||g.reveal||g.photo||g.logo):(g.logo||'');
 if(first)layer.classList.toggle('portrait-fallback',mobileLayout()&&!g.revealPortrait);
 name.textContent=g.name;name.hidden=!first&&!!art;img.hidden=!art;if(art){img.onerror=()=>{if(epoch===revealEpoch){if(first&&mobileLayout()&&g.revealPortrait&&g.reveal&&art!==g.reveal){img.onerror=()=>{img.hidden=true;name.hidden=false};layer.classList.add('portrait-fallback');img.src=g.reveal}else{img.hidden=true;name.hidden=false}}};img.src=art}layer.style.setProperty('--group-accent',g.color);
 layer.hidden=false;void layer.offsetWidth;layer.classList.add('playing');
 if(first){revealOwnsPause=!state.paused;state.paused=true;safeUI('reveal drag',clearDrag);safeUI('reveal choice',closeChoice);safeUI('reveal focus',()=>$('revealSkip').focus({preventScroll:true}))}
 if(!first)repeatFlashTimer=setTimeout(()=>{if(epoch!==revealEpoch)return;layer.hidden=true;layer.classList.remove('playing')},repeatRevealMs);
 state.revealed.add(g.id);
 if(g.audio&&prefs.masterOn!==false&&prefs.bgmOn!==false){safeUI('reveal audio',()=>{const a=new Audio(g.audio);a.volume=Math.max(0,Math.min(1,Number(prefs.bgm)||0));revealAudio=a;void a.play().catch(()=>{})})}
 }catch(e){recordRuntimeIssue('group reveal',e);finishGroupReveal(epoch)}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state?.paused&&!$('groupCinematic').hidden){e.preventDefault();stopReveal();render()}});
