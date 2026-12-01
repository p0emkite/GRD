'use strict';
// Only viewport changes switch desktop layout. Combat never changes page scale.
const desktopFitQuery=matchMedia('(min-width: 1000px) and (pointer: fine)');
function desktopFitScale(){return 1}
function initViewportFit(){
 const root=document.documentElement;
 const apply=()=>{root.classList.toggle('desktop-fit',desktopFitQuery.matches);root.style.removeProperty('--game-scale');root.style.removeProperty('--desktop-game-width')};
 apply();desktopFitQuery.addEventListener('change',apply);
}
initViewportFit();
