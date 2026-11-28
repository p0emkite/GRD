'use strict';
// A single desktop reference layout. CSS zoom scales layout and hit-test geometry together.
// Keep narrow/touch layouts responsive instead of shrinking controls to unreadable sizes.
const desktopFitQuery=matchMedia('(min-width: 1000px) and (pointer: fine)');
function desktopFitScale(width,height,header,main,reserve=0){
 const designHeight=Math.max(1,header+main+reserve+36);
 return Math.max(.1,Math.floor(Math.min(width/1920,height/designHeight)*10000)/10000);
}
function initViewportFit(){
 const root=document.documentElement,main=document.querySelector('main.integrated-main'),header=document.querySelector('body > header');
 if(!main||!header||!CSS.supports('zoom','1'))return;
 let raf=0,lastScale=0;
 const apply=()=>{
  raf=0;const desktop=desktopFitQuery.matches;
  root.classList.toggle('desktop-fit',desktop);
  if(!desktop){root.style.removeProperty('--game-scale');lastScale=0;return}
  // Reserve room for boss timer and ultimate controls so normal combat does not jump in size.
  const rowHeight=id=>document.getElementById(id)?.offsetHeight||0;
  const reserve=Math.max(0,34-rowHeight('bossTimer'))+Math.max(0,42-(main.querySelector('.ultimate-strip')?.offsetHeight||0));
  const scale=desktopFitScale(innerWidth,innerHeight,header.offsetHeight,main.offsetHeight,reserve);
  if(Math.abs(scale-lastScale)>.00009){lastScale=scale;root.style.setProperty('--game-scale',String(scale))}
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(apply)};
 apply();
 window.addEventListener('resize',schedule,{passive:true});
 desktopFitQuery.addEventListener('change',schedule);
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(schedule);observer.observe(main);observer.observe(header)}
 document.fonts?.ready.then(schedule);
}
initViewportFit();
