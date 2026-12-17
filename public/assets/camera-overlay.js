/*
 * Camera overlay for the work mosaic (work-mosaic.js).
 *
 * While a tile's preview plays, viewfinder corner brackets and a centre cross are drawn
 * on top of the clip. Nothing shows while the tile is idle.
 *
 * It only adds an element to each tile (.wm-cam) and reads the tile's existing
 * "is-playing" class, so the mosaic keeps working the same with this file removed.
 *
 * CLIPS optionally names each clip by its position in the mosaic (0 = first tile) for the
 * lightbox receipt; tiles without a name get A001C001, A001C002...
 */
(function(){
 'use strict';
 const CLIPS=[];

 const pad=(n,w)=>String(n).padStart(w,'0');
 const clipName=index=>CLIPS[index]||'A001C'+pad(index+1,3);

 function overlay(){
  const cam=document.createElement('div');
  cam.className='wm-cam';cam.setAttribute('aria-hidden','true');
  cam.innerHTML=
   '<div class="wm-cam__frame"><i></i><i></i><i></i><i></i></div>'+
   '<div class="wm-cam__cross"></div>';
  return cam;
 }

 function attach(){
  document.querySelectorAll('.wm__tile:not([data-cam])').forEach(tile=>{
   tile.dataset.cam='';
   // Shared with receipt-credits.js so both show the same clip name.
   tile.dataset.clip=clipName(Number(tile.dataset.index)||0);
   // Before the shutter, so the entrance slats still cover it.
   tile.insertBefore(overlay(),tile.querySelector('.wm__shutter'));
  });
 }

 function start(){
  attach();
  // The mosaic mounts after Nuxt hydration, so wait for its tiles to appear.
  new MutationObserver(attach).observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
