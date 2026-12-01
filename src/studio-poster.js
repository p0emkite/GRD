'use strict';
(()=>{
 const el=id=>document.getElementById(id),dialog=el('posterStudioDialog'),variants=[['performance','1. 공연형'],['editorial','2. 잡지형'],['hybrid','3. 하이브리드형']];
 let catalog=[],selected=new Set(),serial=0;
 function showStatus(text){el('posterStudioStatus').textContent=text}
 function renderSupports(){const mvp=el('posterMvp').value;selected.delete(mvp);el('posterSupportCount').textContent=selected.size+'/7';const root=el('posterSupports');root.replaceChildren();for(const g of catalog.filter(g=>g.id!==mvp)){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=selected.has(g.id);input.disabled=!input.checked&&selected.size>=7;input.onchange=()=>{if(input.checked&&selected.size<7)selected.add(g.id);else selected.delete(g.id);renderSupports();invalidate()};label.append(input,document.createTextNode(g.name));root.append(label)}}
 function invalidate(){serial++;el('posterGenerate').disabled=false;el('posterPreviews').replaceChildren();showStatus('설정 변경됨 · 미리보기 생성 필요')}
 function randomize(){const list=[...catalog];for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}if(list.length)el('posterMvp').value=list[0].id;selected=new Set(list.slice(1,4).map(g=>g.id));renderSupports();invalidate()}
 function number(id,min,max){const n=Number(el(id).value);return Math.max(min,Math.min(max,Number.isFinite(n)?Math.floor(n):min))}
 async function generate(){if(!admin||!dialog.open)return;const generation=++serial,g=catalog.find(g=>g.id===el('posterMvp').value);if(!g){showStatus('MVP 그룹을 선택하세요');return}
  const level=number('posterRank',1,4),row={id:g.id,name:g.name,level:Math.min(3,level),mythic:level===4,mastery:level===4?number('posterMastery',0,8):0,damage:100000};
  const support=catalog.filter(g=>selected.has(g.id)&&g.id!==row.id).slice(0,7).map(g=>({id:g.id,name:g.name,level:2,damage:1000}));
  const r={board:el('posterMode').value.toLowerCase(),round:number('posterRound',1,99999),kills:number('posterKills',0,999999999),clear:el('posterClear').value==='yes',summary:{challengeWins:number('posterBosses',0,99999)},lineup:[row,...support],finalGroups:[row,...support]};
  el('posterGenerate').disabled=true;showStatus('이미지 불러오는 중…');el('posterPreviews').replaceChildren();
  try{if(document.fonts)await document.fonts.ready;const assets=await loadPerformancePoster(r,id=>catalog.find(g=>g.id===id));if(generation!==serial||!dialog.open||!admin)return;
   for(const [kind,title] of variants){const canvas=renderPerformancePoster(r,kind,assets);if(!canvas)throw Error('포스터 생성 실패');const card=document.createElement('article'),heading=document.createElement('h3'),btn=document.createElement('button');card.className='poster-preview-card';heading.textContent=title;canvas.setAttribute('aria-label',title+' 포스터');btn.type='button';btn.textContent='PNG 저장';btn.onclick=async()=>{try{await downloadPerformancePoster(canvas,'GRD-PREVIEW-'+r.board+'-R'+r.round+'-'+kind+'.png')}catch(e){showStatus(e.message||'저장 실패')}};card.append(heading,canvas,btn);el('posterPreviews').append(card)}
   const missing=assets.images.filter(im=>!im).length;showStatus('3종 생성 완료 · 1000 × 1250 PNG'+(missing?' · 사진 '+missing+'개 누락 (이름으로 대체)':''));
  }catch(e){if(generation===serial)showStatus(e.message||'미리보기 실패')}finally{if(generation===serial)el('posterGenerate').disabled=false}
 }
 el('openPosterStudio').onclick=()=>{if(!admin||!draft?.groups?.length)return;sync();catalog=draft.groups.filter(g=>g.id&&g.name).map(g=>({id:g.id,name:g.name,reveal:g.reveal,photo:g.photo,logo:g.logo}));if(!catalog.length)return;
  const select=el('posterMvp');select.replaceChildren(...catalog.map(g=>new Option(g.name,g.id)));select.value=current()?.id||catalog[0].id;if(!select.value)select.value=catalog[0].id;selected=new Set(catalog.filter(g=>g.id!==select.value).slice(0,2).map(g=>g.id));renderSupports();dialog.showModal();void generate()
 };
 el('posterStudioClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{serial++;el('posterPreviews').replaceChildren();el('posterGenerate').disabled=false});
 el('posterMvp').onchange=()=>{renderSupports();invalidate()};el('posterRank').onchange=()=>{el('posterMasteryField').hidden=el('posterRank').value!=='4';invalidate()};
 for(const id of ['posterMode','posterRound','posterKills','posterBosses','posterClear','posterMastery'])el(id).addEventListener('change',invalidate);
 el('posterRandom').onclick=()=>{randomize();void generate()};el('posterGenerate').onclick=()=>void generate();
})();
