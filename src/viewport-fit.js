'use strict';
// Fixed reference geometry. Combat-driven DOM changes must never rescale the page.
const desktopFitQuery=matchMedia('(min-width: 1000px) and (pointer: fine)');
const desktopDesignWidth=1920,desktopDesignHeight=1180;
function desktopFitScale(width,height){
 return Math.max(.1,Math.floor(Math.min(width/desktopDesignWidth,height/desktopDesignHeight)*10000)/10000);
}
function initViewportFit(){
 const root=document.documentElement,main=document.querySelector('main.integrated-main'),header=document.querySelector('body > header');
 if(!main||!header||!CSS.supports('zoom','1'))return;
 let raf=0,lastScale=0,lastWidth=0,lastHeight=0,lastDesktop=null;
 const apply=()=>{
  raf=0;const desktop=desktopFitQuery.matches,width=innerWidth,height=innerHeight;
  if(desktop===lastDesktop&&width===lastWidth&&height===lastHeight)return;
  lastDesktop=desktop;lastWidth=width;lastHeight=height;
  root.classList.toggle('desktop-fit',desktop);
  if(!desktop){root.style.removeProperty('--game-scale');root.style.removeProperty('--desktop-game-width');lastScale=0;return}
  const scale=desktopFitScale(width,height);
  if(scale!==lastScale){lastScale=scale;root.style.setProperty('--game-scale',String(scale))}
  // The unzoomed body width excludes the reserved scrollbar gutter.
  root.style.setProperty('--desktop-game-width',Math.floor(document.body.clientWidth/scale)+'px');
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(apply)};
 apply();
 window.addEventListener('resize',schedule,{passive:true});
 desktopFitQuery.addEventListener('change',schedule);
 // No ResizeObserver: boss, challenge, roster, mission, and skill updates are not resize events.
}
initViewportFit();
