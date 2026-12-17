/*
 * Receipt credits for the work lightbox (work-mosaic.js).
 *
 * When a piece opens full screen, a small receipt prints once beside the player:
 * title, client, each role as a line item, runtime, format and a barcode with the
 * clip name. It never covers the video and never moves again after printing. On phones
 * it sits under the player, shortened to a small slip for vertical films.
 *
 * Data comes from the WORK entry the lightbox opened (via the "wm:open" event), so
 * there is nothing to fill in here. The clip name matches camera-overlay.js.
 */
(function(){
 'use strict';
 const HEADER='Mayur Joshi · Edit suite';
 const FOOTER='Thank you for watching';
 const FPS=25;

 const pad=(n,w=2)=>String(Math.floor(n)).padStart(w,'0');
 const timecode=s=>{s=Math.max(0,s||0);return pad(s/3600)+':'+pad(s/60%60)+':'+pad(s%60)+':'+pad((s%1)*FPS);};
 const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const row=(left,right)=>'<div class="wm-rc__row"><span>'+esc(left)+'</span><span>'+esc(right)+'</span></div>';
 const rule='<hr class="wm-rc__rule">';

 // A fixed bar pattern per clip name, so the same piece always prints the same code.
 function barcode(text){
  let seed=0;for(const c of text)seed=(seed*31+c.charCodeAt(0))>>>0;
  let bars='';
  for(let i=0;i<34;i++){
   seed=(seed*1103515245+12345)>>>0;
   const w=1+(seed>>>16)%3,gap=1+(seed>>>20)%2;
   bars+='<i style="width:'+w+'px;margin-right:'+gap+'px"></i>';
  }
  return bars;
 }

 function receipt(item,index,clip){
  const roles=String(item.role||'').split('·').map(r=>r.trim()).filter(Boolean);
  const el=document.createElement('aside');
  el.className='wm-rc';
  el.setAttribute('aria-label','Credits');
  el.innerHTML=
   '<div class="wm-rc__paper">'+
    '<p class="wm-rc__head">'+esc(HEADER)+'</p>'+
    row('Job','No. '+pad(index+1,3))+
    rule+
    '<p class="wm-rc__title">'+esc(item.title)+'</p>'+
    row('Client',item.client)+
    row('Type',item.kind)+
    rule+
    roles.map(r=>row(r,'×1')).join('')+
    rule+
    row('Runtime',timecode(item.duration))+
    row('Format',item.format==='v'?'9:16':item.ratio?'4:3':'16:9')+
    rule+
    '<div class="wm-rc__code" aria-hidden="true">'+barcode(clip)+'</div>'+
    '<p class="wm-rc__clip">'+esc(clip)+'</p>'+
    '<p class="wm-rc__foot">'+esc(FOOTER)+'</p>'+
   '</div>';
  return el;
 }

 document.addEventListener('wm:open',e=>{
  const {item,index,tile,box}=e.detail||{};
  if(!item||!box)return;
  const clip=tile?.dataset.clip||'A001C'+pad((index||0)+1,3);
  box.classList.add('has-receipt');
  const small=()=>box.classList.toggle('is-tall',item.format==='v'||innerHeight<640);
  small();
  new ResizeObserver(small).observe(box);
  box.appendChild(receipt(item,index||0,clip));
 });
})();
