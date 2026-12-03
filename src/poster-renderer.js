'use strict';
// Shared by actual game results and Creator Studio. No game state, account or ranking writes.
function producerPosterGroups(r){
 const unique=new Map(),rank=g=>(g.mythic?4:Number(g.level)||0)*1000+(Number(g.mastery)||0);
 for(const g of r.finalGroups||[]){const prev=unique.get(g.id);if(!prev||rank(g)>rank(prev))unique.set(g.id,g)}
 const order=new Map((r.lineup||[]).map((g,i)=>[g.id,i]));
 const others=[...unique.values()].sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity)||rank(b)-rank(a));
 const mvp=(r.lineup||[]).find(g=>Number(g.damage)>0);
 const lead=mvp?{...mvp,...unique.get(mvp.id)}:others[0]||null;
 return {lead,isMvp:!!mvp,support:others.filter(g=>g.id!==lead?.id).slice(0,7)}
}
async function producerPosterArt(row,lookup){
 const g=lookup(row.id);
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
// Reveal artwork is 1920 × 1080. Size the image aperture first, then add the frame.
const posterPhotoRatio=16/9,posterFramePad=5;
function posterPhotoBox(im,x,y,w,h){
 if(!im||!(im.naturalWidth>0&&im.naturalHeight>0))return {x,y,w,h};
 const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
 return {x:x+(w-dw)/2,y:y+(h-dh)/2,w:dw,h:dh}
}
// Fallback art of other aspect ratios also gets a snug frame, not letterboxing.
function posterLayout(n){
 n=Math.max(0,Math.min(7,Math.floor(n)||0));
 const supports=[],pad=posterFramePad;
 const row=(count,y,w,start)=>{if(!count)return;const h=(w-2*pad)/posterPhotoRatio+2*pad,gap=14,total=count*w+(count-1)*gap,x=(1000-total)/2;for(let i=0;i<count;i++)supports.push({i:start+i,x:x+i*(w+gap),y,w,h})};
 const hero=(w,y)=>({x:(1000-w)/2,y,w,h:w/posterPhotoRatio});
 if(!n)return {hero:hero(916,291),supports,mvpY:854,nameY:914,rankY:968};
 if(n<=2){row(n,253,268,0);if(n===2){supports[0].angle=-5;supports[1].angle=5}return {hero:hero(844,426),supports,mvpY:923,nameY:969,rankY:1020}}
 const top=n===7?3:Math.ceil(n/2),bottom=n-top;
 row(top,248,top===3?280:270,0);
 row(bottom,923,bottom===4?218:bottom===3?250:240,top);
 return {hero:hero(736,421),supports,mvpY:850,nameY:880,rankY:908}
}
function posterSupport(c,row,im,box){
 const {x,y,w,h,angle=0}=box,p=posterFramePad,photo=posterPhotoBox(im,x+p,y+p,w-2*p,h-2*p);
 const l=photo.x-p,t=photo.y-p,fw=photo.w+2*p,fh=photo.h+2*p;
 c.save();if(angle){c.translate(x+w/2,y+h/2);c.rotate(angle*Math.PI/180);c.translate(-x-w/2,-y-h/2)}c.fillStyle='#141725';c.shadowColor='#03051055';c.shadowBlur=12;c.shadowOffsetY=3;c.fillRect(l,t,fw,fh);c.shadowBlur=0;c.shadowOffsetY=0;
 c.strokeStyle='#c2a679b8';c.lineWidth=1.3;c.strokeRect(l+.65,t+.65,fw-1.3,fh-1.3);
 posterArt(c,row,im,photo.x,photo.y,photo.w,photo.h);c.restore()
}
const posterModeColors={EASY:'#a8e5b6',NORMAL:'#a6c9ff',HARD:'#ffc48a',HELL:'#ff8c99',ENDLESS:'#c9a8ff',DAILY:'#85e1d8',ONEPICK:'#f4b4d7',SPECIAL:'#f4d18a',RANDOM:'#b8b6f4'};
function posterModeLine(c,mode,round){
 c.save();c.font='26px Georgia, "Times New Roman", Freesentation, serif';c.textBaseline='middle';c.textAlign='left';
 const rest='  ·  ROUND '+round,w=c.measureText(mode).width+c.measureText(rest).width,x=500-w/2;
 c.fillStyle=posterModeColors[mode]||'#e2d4ca';c.fillText(mode,x,219);c.fillStyle='#e2d4ca';c.fillText(rest,x+c.measureText(mode).width,219);c.restore()
}
function posterWordmark(c){
 c.save();c.font='900 29px Freesentation, sans-serif';c.textAlign='left';c.textBaseline='middle';
 const pieces=[['걸',true],['그룹 ',false],['랜',true],['덤 ',false],['디',true],['펜스',false]];
 const widths=pieces.map(([s])=>c.measureText(s).width),total=widths.reduce((a,b)=>a+b,0);let x=500-total/2;
 pieces.forEach(([s,gold],i)=>{c.fillStyle=gold?'#f0d7ae':'#f5f0ff';c.fillText(s,x,1174);x+=widths[i]});c.restore()
}
function posterSoftBackdrop(c,im){
 if(!im)return;const layer=document.createElement('canvas');layer.width=1000;layer.height=1250;const b=layer.getContext('2d');if(!b)return;
 const scale=Math.max(1060/im.naturalWidth,850/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;
 b.filter='blur(38px)';b.drawImage(im,500-w/2,590-h/2,w,h);b.filter='none';
 b.globalCompositeOperation='destination-in';const mask=b.createRadialGradient(500,590,100,500,590,595);mask.addColorStop(0,'#000');mask.addColorStop(.55,'#000b');mask.addColorStop(1,'#0000');b.fillStyle=mask;b.fillRect(0,0,1000,1250);
 c.save();c.globalAlpha=.20;c.drawImage(layer,0,0);c.restore()
}
function posterHero(c,row,im,box,framed){
 const {x,y,w,h}=posterPhotoBox(im,box.x,box.y,box.w,box.h),p=posterFramePad;
 if(framed){c.save();c.fillStyle='#151726';c.shadowColor='#e9c78a50';c.shadowBlur=23;c.fillRect(x-p,y-p,w+2*p,h+2*p);c.shadowBlur=0;c.strokeStyle=posterGold(c,y,h);c.lineWidth=2;c.strokeRect(x-p,y-p,w+2*p,h+2*p);c.restore()}
 posterArt(c,row,im,x,y,w,h)
}
async function loadPerformancePoster(r,lookup){
 const {lead,isMvp,support}=producerPosterGroups(r),rows=lead?[lead,...support]:support;
 const [images,brand]=await Promise.all([Promise.all(rows.map(row=>producerPosterArt(row,lookup))),producerPosterImage('assets/premium/grd-logo.svg?v=crown1')]);
 return {lead,isMvp,support,images,brand};
}
function renderPerformancePoster(r,variant,assets){
 const {lead,isMvp,support,images,brand}=assets,layout=posterLayout(support.length);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1250;const c=canvas.getContext('2d');if(!c)return;
 const base=c.createLinearGradient(0,0,900,1250);base.addColorStop(0,'#0e1222');base.addColorStop(.48,'#292238');base.addColorStop(1,'#10111e');c.fillStyle=base;c.fillRect(0,0,1000,1250);
 const halo=c.createRadialGradient(500,570,30,500,570,670);halo.addColorStop(0,'#b9977755');halo.addColorStop(.6,'#70528a22');halo.addColorStop(1,'#12122200');c.fillStyle=halo;c.fillRect(0,0,1000,1250);
 posterSoftBackdrop(c,images[0]);
 c.strokeStyle='#d4b58065';c.lineWidth=1;c.strokeRect(28,28,944,1194);
 const mode=String(r.board).replace(/^v\d+-/i,'').toUpperCase(),stat=Math.round(Number(r.kills)||0).toLocaleString('en-US')+' KILLS  ·  CHALLENGE BOSS '+(r.summary?.challengeWins||0),name=lead?.name||'GRD',rank=posterRank(lead);
 if(brand)producerPosterFit(c,brand,440,43,120,56);else posterText(c,'GRD',500,73,32,{bold:true});
 posterLine(c,245,73,414);posterLine(c,586,73,755);
 posterText(c,r.clear?'STAGE CLEAR':'FINAL STAGE',500,151,88,{serif:true,italic:true,color:posterGold(c,90,110),max:900});
 posterModeLine(c,mode,r.round);
 for(const box of layout.supports)posterSupport(c,support[box.i],images[box.i+1],box);
 posterHero(c,lead,images[0],layout.hero,support.length>0);
 const {mvpY,nameY,rankY}=layout,dense=support.length>=3,korean=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(name);
 posterLine(c,270,mvpY,430);posterLine(c,570,mvpY,730);posterText(c,isMvp?'M V P':'F E A T U R E D',500,mvpY,dense?17:23,{serif:true,color:'#e9c78a'});
 posterText(c,name,500,nameY,dense?38:62,{serif:!korean,italic:!korean,bold:korean,color:posterGold(c,nameY-25,50),max:880});
 posterText(c,rank,500,rankY,dense?18:27,{color:'#e9c78a'});
 posterText(c,stat,500,1091,23,{serif:true,color:'#e7dacd'});posterLine(c,270,1135,470);posterLine(c,530,1135,730);posterText(c,'✦',500,1135,20,{color:'#e9c78a'});posterWordmark(c);
 return canvas
}
async function performancePosterBlob(canvas){if(!canvas)throw Error('포스터 생성 실패');return new Promise((resolve,reject)=>{try{canvas.toBlob(b=>b?resolve(b):reject(Error('PNG 생성 실패')),'image/png')}catch(e){reject(e)}})}
async function downloadPerformancePoster(canvas,filename){return downloadPosterBlob(await performancePosterBlob(canvas),filename)}
async function shareOrDownloadPoster(blob,filename){if(mobileLayout()&&typeof File==='function'&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'){const files=[new File([blob],filename,{type:'image/png'})];if(navigator.canShare({files})){try{await navigator.share({files});return}catch(e){if(e?.name==='AbortError')return;toast('사진 공유 불가','파일 다운로드로 저장합니다.','bad')}}}downloadPosterBlob(blob,filename)}
function downloadPosterBlob(blob,filename){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
}

function producerPosterImage(url){return new Promise(resolve=>{if(!url)return resolve(null);const im=new Image();im.crossOrigin='anonymous';let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v)},timer=setTimeout(()=>finish(null),1800);im.onload=()=>finish(im);im.onerror=()=>finish(null);im.src=url})}
