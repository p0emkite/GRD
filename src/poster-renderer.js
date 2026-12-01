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
function posterSupport(c,row,im,x,y,w,h,angle){
 c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);c.globalAlpha=.78;c.fillStyle='#171925';c.shadowColor='#02040d99';c.shadowBlur=20;c.fillRect(-w/2,-h/2,w,h);c.shadowBlur=0;c.strokeStyle='#bfa478a0';c.lineWidth=1.5;c.strokeRect(-w/2,-h/2,w,h);posterArt(c,row,im,-w/2+8,-h/2+8,w-16,h-16);c.restore()
}
async function loadPerformancePoster(r,lookup){
 const {lead,isMvp,support}=producerPosterGroups(r),rows=lead?[lead,...support]:support;
 const [images,brand]=await Promise.all([Promise.all(rows.map(row=>producerPosterArt(row,lookup))),producerPosterImage('assets/premium/grd-logo.svg?v=0188')]);
 return {lead,isMvp,support,images,brand};
}
function renderPerformancePoster(r,variant,assets){
 if(!['performance','editorial','hybrid'].includes(variant))variant='performance';
 const {lead,isMvp,support,images,brand}=assets;
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1250;const c=canvas.getContext('2d');if(!c)return;
 const base=c.createLinearGradient(0,0,900,1250);base.addColorStop(0,'#0e1222');base.addColorStop(.48,'#292238');base.addColorStop(1,'#10111e');c.fillStyle=base;c.fillRect(0,0,1000,1250);
 const halo=c.createRadialGradient(500,570,30,500,570,670);halo.addColorStop(0,'#b9977755');halo.addColorStop(.6,'#70528a22');halo.addColorStop(1,'#12122200');c.fillStyle=halo;c.fillRect(0,0,1000,1250);
 c.strokeStyle='#d4b58065';c.lineWidth=1;c.strokeRect(28,28,944,1194);
 const mode=String(r.board).replace(/^v\d+-/i,'').toUpperCase(),stat=Math.round(Number(r.kills)||0).toLocaleString('en-US')+' KILLS  ·  CHALLENGE BOSS '+(r.summary?.challengeWins||0),name=lead?.name||'GRD',rank=posterRank(lead);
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
 return canvas
}
async function downloadPerformancePoster(canvas,filename){
 if(!canvas)throw Error('포스터 생성 실패');
 const blob=await new Promise((resolve,reject)=>{try{canvas.toBlob(b=>b?resolve(b):reject(Error('PNG 생성 실패')),'image/png')}catch(e){reject(e)}});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
}

function producerPosterImage(url){return new Promise(resolve=>{if(!url)return resolve(null);const im=new Image();im.crossOrigin='anonymous';let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v)},timer=setTimeout(()=>finish(null),1800);im.onload=()=>finish(im);im.onerror=()=>finish(null);im.src=url})}
