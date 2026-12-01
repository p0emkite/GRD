'use strict';
// Original synthesized future-house loops and short game cues. No sampled or downloaded tracks.
let musicTimer=0,musicBus=null,musicNext=0,musicStep=0,musicMode='',musicNodes=[],lastHitAudio=-10;
function audioOn(k){return prefs.masterOn!==false&&prefs[k+'On']!==false&&Number(prefs[k])>0}
function ctxAudio(){try{if(!audioContext||audioContext.state==='closed'){audioContext=new (window.AudioContext||window.webkitAudioContext)();lastHitAudio=-10;if(typeof combatBus!=='undefined'){combatBus=null;combatNoise=null;combatLast.clear()}}return audioContext}catch(e){return null}}
function tone(ctx,bus,frequency,at,duration,amp,type='sine',end=frequency){if(!ctx||amp<=0)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(frequency,at);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),at+duration);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(bus);o.start(at);o.stop(at+duration+.02);return o}
function playSynthSFX(kind){if(mobileLayout()&&kind!=='click')return;if(!audioOn('sfx')||document.hidden)return;const ctx=ctxAudio();if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime,v=.11*prefs.sfx;if(kind==='hit'){if(t-lastHitAudio<.085)return;lastHitAudio=t;tone(ctx,ctx.destination,560,t,.055,v*.18,'triangle',185);return}
if(kind==='dangerSiren'){tone(ctx,ctx.destination,420,t,.28,v*.85,'triangle',880);tone(ctx,ctx.destination,880,t+.30,.30,v*.85,'triangle',420);return}
const cues={cast:[523,784,1047],sell:[880,660,440],upgrade:[392,523,659,784],rare:[392,494,587,784,988],boss:[165,220,330,440],wave:[330,440,660],warning:[196,196,147],fail:[330,220,110],clear:[523,659,784,1047,1319],ultimate:[220,440,880,1320],skill:[659,988]};(cues[kind]||[440,660]).forEach((f,i)=>tone(ctx,ctx.destination,f,t+i*.075,kind==='clear'||kind==='rare'?.28:.14,v,kind==='warning'?'triangle':'sine',f*.96))}

let audioActivated=false,audioResumeTask=null,observedAudio=null,mediaMode='',mediaRequest=null,mediaEpoch=0;
const mediaLast=new Map(),activeCueMedia=new Set();
function currentMusicMode(){return !state||state.setup||state.done?'lobby':state.enemies?.some(e=>e.boss)?'boss':'battle'}
function pauseOriginalMusic(){if(bgmPlayer)bgmPlayer.pause();musicTimer=0;musicBus=null}
function musicVolume(){return Math.max(0,Math.min(1,Number(prefs.bgm)*((revealAudio&&!revealAudio.paused||typeof hallAudio!=='undefined'&&hallAudio&&!hallAudio.paused)?.20:1)))}
function syncGameMusic(force=false){
 if(!audioOn('bgm')||document.hidden){pauseOriginalMusic();return Promise.resolve(false)}
 if(!audioActivated&&!force)return Promise.resolve(false);
 const mode=currentMusicMode();
 try{
  if(!bgmPlayer){bgmPlayer=new Audio();bgmPlayer.preload='auto';bgmPlayer.loop=true;bgmPlayer.addEventListener('error',()=>{musicTimer=0;console.warn('BGM media error',bgmPlayer.error?.code)})}
  if(mediaMode!==mode){mediaMode=mode;mediaEpoch++;mediaRequest=null;bgmPlayer.src='assets/audio/grd-'+mode+'.wav?v=0137';bgmPlayer.load()}
  bgmPlayer.volume=musicVolume();if(!bgmPlayer.paused&&!bgmPlayer.ended){musicTimer=1;return Promise.resolve(true)}
  if(mediaRequest)return mediaRequest;
  const epoch=mediaEpoch,job=Promise.resolve(bgmPlayer.play()).then(()=>{if(epoch!==mediaEpoch)return false;musicTimer=bgmPlayer.paused?0:1;return !!musicTimer}).catch(e=>{if(epoch===mediaEpoch)musicTimer=0;console.warn('BGM play blocked',e);return false});
  mediaRequest=job;job.finally(()=>{if(mediaRequest===job)mediaRequest=null});return job
 }catch(e){musicTimer=0;return Promise.resolve(false)}
}
function startOriginalMusic(){return syncGameMusic()}
function configureGameAudio(){if(revealAudio){revealAudio.volume=audioOn('bgm')?Number(prefs.bgm):0;if(!audioOn('bgm'))revealAudio.pause()}return syncGameMusic()}
function resumeEffects(){
 if(!audioOn('sfx')||document.hidden)return Promise.resolve(false);
 const ctx=ctxAudio();if(!ctx)return Promise.resolve(false);
 if(observedAudio!==ctx){observedAudio=ctx;ctx.addEventListener('statechange',()=>{if(ctx===audioContext&&ctx.state==='running')audioActivated=true})}
 if(ctx.state==='running')return Promise.resolve(true);
 if(audioResumeTask)return audioResumeTask;
 try{const job=Promise.resolve(ctx.resume()).then(()=>ctx===audioContext&&ctx.state==='running').catch(()=>false);audioResumeTask=job;job.finally(()=>{if(audioResumeTask===job)audioResumeTask=null});return job}catch{return Promise.resolve(false)}
}
function unlockGameAudio(){if(document.hidden)return Promise.resolve(false);audioActivated=true;const music=syncGameMusic(true),effects=resumeEffects();return music.then(ok=>ok||audioContext?.state==='running'||false)}
function recoverGameAudio(){if(audioActivated&&!document.hidden){void syncGameMusic();void resumeEffects()}}
function playFallbackCue(kind){if(mobileLayout())return false;
 if(!audioOn('sfx')||document.hidden)return false;
 const now=performance.now(),key=fallbackCueMedia[kind]?kind:'hit',last=mediaLast.get(key)??-10000;
 if(now-last<(key==='hit'?125:90)||activeCueMedia.size>=8)return false;mediaLast.set(key,now);
 try{const a=new Audio(fallbackCueMedia[key]);a.volume=Math.min(1,Number(prefs.sfx)*.65);activeCueMedia.add(a);const release=()=>activeCueMedia.delete(a);a.addEventListener('ended',release,{once:true});a.addEventListener('error',release,{once:true});void a.play().catch(release);setTimeout(release,1800);return true}catch{return false}
}
function playGameSFX(kind){if(mobileLayout())return;if(!audioOn('sfx')||document.hidden)return;try{if(ctxAudio()?.state==='running'){playSynthSFX(kind);return}}catch(e){console.warn('SFX fallback',e)}playFallbackCue(kind==='dangerSiren'?'warning':kind)}
for(const event of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(event,e=>{if(e.isTrusted)void unlockGameAudio()},{capture:true,passive:true});
window.addEventListener('pageshow',recoverGameAudio);window.addEventListener('focus',recoverGameAudio);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseOriginalMusic();for(const a of activeCueMedia)a.pause();activeCueMedia.clear()}else recoverGameAudio()});
setInterval(()=>{if(audioActivated&&!document.hidden){void syncGameMusic();if(audioOn('sfx')&&audioContext?.state!=='running'&&!audioResumeTask)void resumeEffects()}},500);
async function testGameAudio(){const btn=$('audioTest'),msg=$('settingsMessage');btn.disabled=true;try{for(const k of ['master','bgm','sfx']){prefs[k+'On']=true;$('audio-'+k).checked=true}for(const [k,def] of [['bgm',.35],['sfx',.5]]){const val=Number($('volume-'+k).value);prefs[k]=val>0?val:def;$('volume-'+k).value=prefs[k]}storeWrite('grd-prefs-v09',prefs);const music=unlockGameAudio();if(mobileLayout())playMobileClick();else playFallbackCue('cast');const ok=await music;msg.textContent=ok?'음원 재생 시작 · 소리가 들리지 않으면 브라우저 탭 음소거를 확인하세요.':'브라우저가 재생을 차단했습니다. 탭의 소리 권한을 확인하세요.'}catch(e){msg.textContent='재생 실패: '+e.message}finally{btn.disabled=false}}

// Mobile: only trusted button clicks produce a short, bounded UI cue.
let mobileClickAt=-Infinity;
function playMobileClick(){if(!mobileLayout()||!audioOn('sfx')||document.hidden)return;const now=performance.now();if(now-mobileClickAt<120)return;const ctx=ctxAudio();if(!ctx||ctx.state!=='running')return;mobileClickAt=now;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='sine';o.frequency.setValueAtTime(660,t);g.gain.setValueAtTime(.045*Number(prefs.sfx),t);g.gain.exponentialRampToValueAtTime(.0001,t+.045);o.connect(g);g.connect(ctx.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+.05)}
document.addEventListener('click',e=>{if(e.isTrusted&&e.target instanceof Element&&e.target.closest('button:not(:disabled),[role="button"]:not([aria-disabled="true"])'))playMobileClick()},{capture:true,passive:true});
