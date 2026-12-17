(function(){
 'use strict';
 const script=document.currentScript;
 const directory=new URL('../',script.src);
 const route=script.dataset.page||'';
 const base=directory.pathname;
 const initial=base+route+location.search+location.hash;
 // File previews must keep a resolvable filename when opened again or full screen.
 const filePreview=/\/api\/projects\/[^/]+\/(?:raw|preview\/[^/]+)\/$/.test(base);
 if(!filePreview&&location.protocol!=='file:'&&location.pathname.endsWith('.html'))history.replaceState(history.state,'',initial);
 const baseTag=document.createElement('base');baseTag.href=directory.href;document.head.appendChild(baseTag);
 const files={'':'index.html',about:'pxpush-about.html',journal:'pxpush-journal.html',start:'pxpush-start.html',terms:'pxpush-terms.html',privacy:'pxpush-privacy.html'};
 if(filePreview){
  // Nuxt writes pretty URLs after startup; static previews only serve actual files.
  for(const method of ['pushState','replaceState']){
   const nativeHistory=history[method].bind(history);
   history[method]=function(state,title,url){
    if(url!=null){
     const target=new URL(url,location.href);
     const page=target.pathname.startsWith(base)?target.pathname.slice(base.length):null;
     if(target.origin===location.origin&&Object.hasOwn(files,page)){
      target.pathname=base+files[page];url=target.href;
     }
    }
    return nativeHistory(state,title,url);
   };
  }
 }

 const nativeFetch=window.fetch.bind(window);
 window.fetch=function(input,options){
  const address=typeof input==='string'?input:input instanceof URL?input.href:input.url;
  if(address&&address.startsWith('/__nuxt_content/'))return nativeFetch(new URL(address.slice(1),directory),options);
  return nativeFetch(input,options);
 };
 function mountForm(){
  const slot=document.querySelector('.static__embed--content');if(!slot||slot.querySelector('form'))return;
  slot.removeAttribute('data-tf-live');
  slot.innerHTML='<form class="local-enquiry" data-od-id="start-enquiry-form"><p class="monospace">YOUR NEXT VIDEO STARTS HERE</p><h1>Tell me about your video.</h1><p>What are you making, who is it for and when do you need it? A few useful details will help shape the edit.</p><label>Your name<input name="name" autocomplete="name" required data-od-id="enquiry-name"></label><label>Email address<input name="email" type="email" autocomplete="email" required data-od-id="enquiry-email"></label><label>Editing support<select name="membership" data-od-id="enquiry-plan"><option>Regular edits</option><option>More to make</option><option>Film package</option></select></label><label>About your video<textarea name="brief" rows="4" placeholder="The idea, footage, finished length and delivery date" required data-od-id="enquiry-brief"></textarea></label><p class="monospace">This preview saves your brief in this browser session. It does not send it.</p><button type="submit" class="button" data-od-id="enquiry-submit"><span>Save my brief</span><span aria-hidden="true">↗</span></button><p class="local-status" role="status" aria-live="polite"></p></form>';
  const selected=new URLSearchParams(location.search).get('plan');if(selected&&['Regular edits','More to make','Film package'].includes(selected))slot.querySelector('select').value=selected;
  slot.querySelector('form').addEventListener('submit',function(event){event.preventDefault();if(!this.reportValidity())return;const data=Object.fromEntries(new FormData(this));try{sessionStorage.setItem('pxpush-local-enquiry',JSON.stringify(data));this.querySelector('.local-status').textContent='Your brief is saved in this browser session. Nothing has been sent and no booking has been made.';}catch{this.querySelector('.local-status').textContent='Your brief is complete, but this browser could not save it. Nothing has been sent.';}});
 }
 function inspect(){
  document.querySelectorAll('section,header,main,h1,h2,h3,h4,a,button,input,select,textarea,.pricing__box,.benefits__items--item').forEach((node,i)=>{if(!node.dataset.odId)node.dataset.odId='pxpush-'+node.tagName.toLowerCase()+'-'+i;});
  document.querySelectorAll('a[href^="/cdn-cgi/l/email-protection#"]').forEach(a=>{const hex=a.hash.slice(1),key=parseInt(hex.slice(0,2),16);a.href='mailto:'+Array.from({length:(hex.length-2)/2},(_,i)=>String.fromCharCode(parseInt(hex.slice(i*2+2,i*2+4),16)^key)).join('');});
  if(route==='start')mountForm();
 }
 function ensureReadable(){
  document.documentElement.classList.add('px-readable');
  if(route==='')return; // the homepage has no hero logo
  const hero=document.querySelector('.logo3d--hero .logo3d__canvas');
  if(hero&&!hero.querySelector('canvas')&&!hero.querySelector('img')){
   const image=document.createElement('img');const isHome=route==='';image.src=new URL(isHome?'assets/mj-monogram.svg':'assets/mayur-joshi-wordmark.svg',directory).href;image.alt=isHome?'GX chrome monogram':'Mayur Joshi';image.width=isHome?107:410;image.height=isHome?56:60;image.className='px-hero-wordmark';hero.appendChild(image);
  }
  if(route===''&&hero&&!hero.querySelector('canvas')){
   import(new URL('assets/mj-3d.js',directory).href).then(module=>module.mountMJLogo(hero)).catch(error=>console.warn('MJ 3D logo initialization:',error));
  }
 }
 window.PXLocal={base,mountForm};
 addEventListener('DOMContentLoaded',()=>{inspect();new MutationObserver(inspect).observe(document.body,{childList:true,subtree:true});setTimeout(ensureReadable,2200);});
 // Full document navigation uses local screen files; this also survives a refresh.
 document.addEventListener('click',function(event){
  const a=event.target.closest('a');if(!a||!a.hasAttribute('href')||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||a.target==='_blank')return;
  if(a.classList.contains('start')||/^(get started|choose |discuss your film)/i.test(a.textContent.trim())){
   event.preventDefault();event.stopImmediatePropagation();const label=a.textContent.toLowerCase(),target=new URL('pxpush-start.html',directory);
   if(label.includes('regular'))target.searchParams.set('plan','Regular edits');else if(label.includes('film'))target.searchParams.set('plan','Film package');else if(label.includes('more to make'))target.searchParams.set('plan','More to make');location.assign(target);return;
  }
  const url=new URL(a.href,location.href);if(url.origin!==location.origin||url.hash)return;
  const local=url.pathname.startsWith(base)?url.pathname.slice(base.length):url.pathname.slice(1);
  const screen=Object.hasOwn(files,local)?files[local]:Object.values(files).includes(local)?local:null;if(screen){event.preventDefault();event.stopImmediatePropagation();location.assign(new URL(screen,directory));}
 },true);
})();
