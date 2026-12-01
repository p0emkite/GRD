import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:930}});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.addInitScript(()=>{localStorage.setItem('grd-prefs-v09',JSON.stringify({masterOn:false,bgmOn:false,sfxOn:false,bgm:0,sfx:0}));window.audioOscillators=0;const p=AudioContext.prototype,original=p.createOscillator;p.createOscillator=function(){window.audioOscillators++;return original.call(this)}});
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);
 await page.locator('#launchTour').waitFor({state:'visible'});await page.locator('#launchTour').click();
 await page.waitForFunction(()=>!state.setup&&bgmPlayer&&!bgmPlayer.paused&&bgmPlayer.currentTime>.1&&audioContext?.state==='running',null,{timeout:12000});
 const before=await page.evaluate(()=>({t:bgmPlayer.currentTime,osc:window.audioOscillators,src:bgmPlayer.src,vol:bgmPlayer.volume}));assert.ok(before.src.includes('grd-battle.wav')&&before.vol>.1);
 await page.locator('#normal').click();await page.waitForFunction(n=>window.audioOscillators>n,before.osc);
 const signal=await page.evaluate(async()=>{const response=await fetch('assets/audio/grd-battle.wav');const b=await audioContext.decodeAudioData(await response.arrayBuffer());let peak=0,sum=0;for(const x of b.getChannelData(0)){peak=Math.max(peak,Math.abs(x));sum+=x*x}return {peak,rms:Math.sqrt(sum/b.length),duration:b.duration}});
 assert.ok(signal.peak>.1&&signal.rms>.02&&signal.duration>7,JSON.stringify(signal));
 await page.evaluate(()=>{prefs.bgmOn=false;configureGameAudio()});assert.equal(await page.evaluate(()=>bgmPlayer.paused),true);
 await page.evaluate(()=>{prefs.bgmOn=true;configureGameAudio()});await page.waitForFunction(()=>!bgmPlayer.paused);
 await page.evaluate(()=>{playFallbackCue('cast')});await page.waitForFunction(()=>[...activeCueMedia].some(a=>!a.paused&&a.currentTime>0));
 console.log('Audio media decode, playback clock, real WebAudio effects, mute/resume and media cue fallback passed',signal);
}finally{await browser.close()}
