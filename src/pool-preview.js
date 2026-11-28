'use strict';
// One live preview for all 30 lobby groups. Read the same profiles as the battle engine.
let poolPreviewAnchor=null,poolPreviewTouch=false,poolPreviewTimer=0;
const previewPercent=n=>Math.round(n*100)+'%';
const previewNumber=n=>Number.isFinite(Number(n))?String(Math.round(Number(n)*100)/100):'—';
function previewCC(c){return c?.stun?'스턴 '+previewNumber(c.stun)+'초':c?.slow?'이동속도 '+previewPercent(c.slow[0])+' 감소 · '+previewNumber(c.slow[1])+'초':''}
function groupPreviewData(g){
 const sk=groupSkill(g),ult=ultimateFor(g),cc=controlProfiles[g.id],d=dealerProfiles[g.id],sp=supportProfile(g);
 const role=({치명타:'치명타형',속사:'속사형',저격:'저격형',광역:'광역 딜러',지원:'지원형',감속:'제어형'})[g.role]||g.role;
 const times=previewNumber(sk.every)+'회 공격마다';
 let skillType='',skillText='';
 switch(sk.kind){
 case 'critical':skillType='치명타 강화';skillText='공격 피해 ×'+previewNumber(sk.power)+' · 치명타 연출';break;
 case 'pierce':skillType='집중 공격';skillText='공격 피해 ×'+previewNumber(sk.power);break;
 case 'tempo':skillType=d?.steady?'속사 강화':'연속 공격';skillText='공격 피해 ×'+previewNumber(sk.power)+(d?.steady?'':' · 다음 공격 대기시간 65% 감소');break;
 case 'cheer':skillType='지원';skillText='범위 '+sp.skillRadius+' 내 아군 공격 대기시간 '+sp.cheer+'초 감소'+(sp.charge?' · 다른 그룹 궁극기 '+sp.charge+'초 충전':'')+(sp.skillSlow?' · 적 '+previewCC({slow:sp.skillSlow}):'');break;
 case 'freeze':skillType=cc?.skill?.stun?'광역 스턴':'광역 슬로우';skillText='주변 적 추가 피해 · '+previewCC(cc?.skill||{slow:[.4,3.2]});break;
 case 'blast':skillType=d?.chain?'연쇄 공격':'광역 공격';skillText=d?.chain?'근처 적 최대 5명 추가 타격 · 연쇄마다 피해 감소':'주변 적에게 공격 피해의 '+previewPercent(d?.splash?.[3]??sk.power*.65)+' 추가 피해';break;
 default:skillType='공격';skillText='공격 시 발동';
 }
 if(d?.hits){skillType=d.hits+'연타';skillText='동일 적에게 '+d.hits+'회 타격 · 총 기본 스킬 피해 ×'+previewNumber(d.burst)}
 if(d?.armor)skillText+=' · 장갑 피해 감소 무시';
 if(d?.dot)skillText+=' · 대상에게 3초간 총 공격력 45% 지속 피해';
 let ultType='',ultText='';
 switch(ult.kind){
 case 'boost':ultType='공격력 강화';ultText='해당 그룹 공격력 '+previewPercent(Math.min(.65,ult.power))+' 증가 · '+previewNumber(ult.duration)+'초';break;
 case 'haste':ultType='공격속도 지원';ultText='아군 전체 공격속도 '+previewPercent(Math.min(.65,ult.power))+' 증가 · '+previewNumber(ult.duration)+'초';break;
 case 'freeze':ultType=cc?.ultimate?.stun?'전체 스턴':'전체 슬로우';ultText='모든 적 '+previewCC(cc?.ultimate||(sp.ultimateSlow?{slow:sp.ultimateSlow}:{slow:[.4,ult.duration]}));break;
 case 'burn':ultType='전체 지속 피해';ultText='모든 적에게 '+previewNumber(ult.duration)+'초간 총 공격력 ×'+previewNumber(ult.power)+' 피해';break;
 case 'bomb':ultType='전체 공격';ultText='모든 적에게 공격력 ×'+previewNumber(ult.power)+' 피해';break;
 case 'storm':default:ultType='광역 공격';ultText='선두 적 주변에 공격력 ×'+previewNumber(ult.power)+' 피해';break;
 }
 if(cc?.ultimate&&ult.kind!=='freeze')ultText+=' · '+(cc.ultimate.local?'범위 내 ':'전체 ')+previewCC(cc.ultimate);
 const traits=[];if(cc)traits.push('일반 공격 '+previewCC({slow:cc.basic})+' · 보스 제어 저항 적용');
 if(d)traits.push(d.desc);
 if(g.role==='치명타'&&!d?.crit)traits.push('기본 치명타 25% · 피해 210%');
 if(g.role==='지원')traits.push('범위 '+sp.radius+' 내 아군 공격 간격 '+previewPercent(sp.aura)+' 감소 · 가장 강한 오라 적용');
 if(g.role==='저격')traits.push('장갑 적에 유리한 장거리 공격');
 return {role,skill:sk.name,skillType,skillText,times,ultimate:ult.name,ultType,ultText,charge:previewNumber(ult.charge)+'초 충전',trait:traits.join(' / '),art:g.reveal||g.photo||g.logo||''}
}
function hidePoolPreview(){clearTimeout(poolPreviewTimer);poolPreviewTimer=0;const el=$('poolPreview');if(!el)return;if(typeof el.hidePopover==='function'&&el.matches(':popover-open'))el.hidePopover();el.hidden=true;poolPreviewAnchor?.removeAttribute('aria-describedby');poolPreviewAnchor=null;poolPreviewTouch=false}
function positionPoolPreview(){const el=$('poolPreview'),a=poolPreviewAnchor;if(el.hidden||!a?.isConnected)return;const gap=10,w=el.offsetWidth,h=el.offsetHeight,vw=document.documentElement.clientWidth,vh=window.innerHeight,r=a.getBoundingClientRect();let x,y;
 if(poolPreviewTouch){x=(vw-w)/2;y=(vh-h)/2}
 else {x=r.right+gap;y=r.top;if(x+w>vw-gap)x=r.left-w-gap;if(x<gap){x=r.left+(r.width-w)/2;y=r.bottom+gap;if(y+h>vh-gap)y=r.top-h-gap}}
 el.style.left=Math.round(Math.max(gap,Math.min(vw-w-gap,x)))+'px';el.style.top=Math.round(Math.max(gap,Math.min(vh-h-gap,y)))+'px';
}
function showPoolPreview(tile,touch=false){const g=fullGroups.find(g=>g.id===tile?.dataset.group);if(!g||!$('tourSetup').open)return;hidePoolPreview();const p=groupPreviewData(g),el=$('poolPreview'),body=$('poolPreviewBody');poolPreviewAnchor=tile.querySelector('.pool-card');poolPreviewTouch=touch;
 body.innerHTML='<div class="pool-preview-art"><span>등장 이미지 미등록</span></div><div class="pool-preview-title"><strong>'+esc(g.name)+'</strong><small>'+g.members.length+'인조</small></div><div class="pool-preview-role">'+esc(p.role)+'</div><div class="pool-preview-line"><small>스킬 · '+esc(p.skillType)+' · '+esc(p.times)+'</small><b>'+esc(p.skill)+'</b><p>'+esc(p.skillText)+'</p></div><div class="pool-preview-line"><small>궁극기 · '+esc(p.ultType)+' · '+esc(p.charge)+'</small><b>'+esc(p.ultimate)+'</b><p>'+esc(p.ultText)+'</p></div>'+(p.trait?'<div class="pool-preview-trait">'+esc(p.trait)+'</div>':'');
 if(p.art){const frame=body.querySelector('.pool-preview-art'),img=document.createElement('img');img.alt=g.name+' 등장 이미지';img.onload=()=>{if(img.isConnected){frame.replaceChildren(img);positionPoolPreview()}};img.onerror=()=>{if(img.isConnected)img.remove()};img.style.display='none';frame.append(img);img.addEventListener('load',()=>{img.style.display='block'},{once:true});img.src=p.art}
 el.dataset.touch=String(touch);$('poolPreviewClose').hidden=!touch;el.hidden=false;poolPreviewAnchor?.setAttribute('aria-describedby','poolPreviewBody');if(typeof el.showPopover==='function')el.showPopover();positionPoolPreview();
}
function initPoolPreview(){const grid=$('poolGrid'),dialog=$('tourSetup');if(!grid||!dialog)return;
 grid.addEventListener('pointerover',e=>{if(e.pointerType==='touch'||poolPreviewTouch)return;const tile=e.target.closest('.pool-tile');if(!tile||tile.contains(e.relatedTarget))return;hidePoolPreview();poolPreviewTimer=setTimeout(()=>showPoolPreview(tile),140)});
 grid.addEventListener('pointerout',e=>{const tile=e.target.closest('.pool-tile');if(tile&&!tile.contains(e.relatedTarget)&&!poolPreviewTouch)hidePoolPreview()});
 grid.addEventListener('focusin',e=>{const tile=e.target.closest('.pool-tile');if(tile&&e.target.matches('.pool-card:focus-visible'))showPoolPreview(tile)});
 grid.addEventListener('focusout',e=>{if(!poolPreviewTouch)hidePoolPreview()});
 grid.addEventListener('click',e=>{const btn=e.target.closest('.pool-info');if(!btn)return;e.preventDefault();e.stopPropagation();showPoolPreview(btn.closest('.pool-tile'),true)});
 $('poolPreviewClose').addEventListener('click',hidePoolPreview);
 document.addEventListener('pointerdown',e=>{if(poolPreviewTouch&&!e.target.closest('#poolPreview,.pool-info'))hidePoolPreview()},{capture:true});
 dialog.addEventListener('close',hidePoolPreview);dialog.addEventListener('scroll',()=>{if(!poolPreviewTouch)hidePoolPreview();else positionPoolPreview()},{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('poolPreview').hidden){e.preventDefault();hidePoolPreview()}});
 window.addEventListener('resize',()=>{if(poolPreviewAnchor)positionPoolPreview()},{passive:true});
}
