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
 // The site's router knows this page as /start, so /lets-talk is put back once it has started.
 const talk=!filePreview&&location.protocol!=='file:'?base+'lets-talk':'';
 if(talk&&route==='start'&&location.pathname.replace(/\/$/,'')===talk)document.addEventListener('readystatechange',()=>history.replaceState(history.state,'',initial),{once:true}); // just before the router starts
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
 // The page itself is built by mj-start.js. Nuxt calls this once it has taken over (hydrated).
 function mountForm(hydrated){
  const slot=document.querySelector('.static__embed--content');if(!slot||!window.MJStart)return;
  slot.removeAttribute('data-tf-live');window.MJStart(slot,hydrated);
 }
 let logoAsked=false;
 function inspect(){
  document.querySelectorAll('section,header,main,h1,h2,h3,h4,a,button,input,select,textarea,.pricing__box,.benefits__items--item').forEach((node,i)=>{if(!node.dataset.odId)node.dataset.odId='pxpush-'+node.tagName.toLowerCase()+'-'+i;});
  document.querySelectorAll('a[href^="/cdn-cgi/l/email-protection#"]').forEach(a=>{const hex=a.hash.slice(1),key=parseInt(hex.slice(0,2),16);a.href='mailto:'+Array.from({length:(hex.length-2)/2},(_,i)=>String.fromCharCode(parseInt(hex.slice(i*2+2,i*2+4),16)^key)).join('');});
  if(talk)document.querySelectorAll('a[href$="pxpush-start.html"],a[href$="/start"]').forEach(a=>{a.href=talk;});
  if(route==='start')mountForm();
 }
 function ensureReadable(){
  document.documentElement.classList.add('px-readable');
  if(route==='')return; // the homepage has no hero logo
  const hero=document.querySelector('.logo3d--hero .logo3d__canvas');
  if(hero&&!hero.querySelector('canvas')&&!hero.querySelector('img')){
   const image=document.createElement('img');const isHome=route==='';image.src=new URL(isHome?'assets/mj-monogram.svg':'assets/mayur-joshi-wordmark.svg',directory).href;image.alt=isHome?'GX chrome monogram':'Mayur Joshi';image.width=isHome?107:410;image.height=isHome?56:60;image.className='px-hero-wordmark';hero.appendChild(image);
  }
  if(route===''&&hero&&!hero.querySelector('canvas')&&!logoAsked){
   logoAsked=true; // after the opening animation, if one is playing (mj-intro.js)
   Promise.resolve(window.MJIntro&&window.MJIntro.done).then(()=>import(new URL('assets/mj-3d.js',directory).href).then(module=>module.mountMJLogo(hero))).catch(error=>console.warn('MJ 3D logo initialization:',error));
  }
 }
 window.PXLocal={base,mountForm(){window.PXLocal.hydrated=true;if(talk)history.replaceState(history.state,'',talk+location.search+location.hash);mountForm(true);}};
 addEventListener('DOMContentLoaded',()=>{inspect();new MutationObserver(inspect).observe(document.body,{childList:true,subtree:true});setTimeout(ensureReadable,2200);});
 // Full document navigation uses local screen files; this also survives a refresh.
 document.addEventListener('click',function(event){
  const a=event.target.closest('a');if(!a||!a.hasAttribute('href')||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||a.target==='_blank')return;
  // Menu links: note where this one should lead and leave the click to mj-nav.js, which
  // closes the menu and plays the change of page first.
  const move=url=>{if(a.closest('.mjn')){a.dataset.mjTo=String(url);return;}event.preventDefault();event.stopImmediatePropagation();if(window.MJCurtain)window.MJCurtain.go(url);else location.assign(url);};
  if(a.classList.contains('start')||/^get started/i.test(a.textContent.trim())){
   move(new URL(talk||'pxpush-start.html',directory));return;
  }
  const url=new URL(a.href,location.href);if(url.origin!==location.origin||url.hash)return;
  if(talk&&url.pathname===talk){move(url);return;}
  const local=url.pathname.startsWith(base)?url.pathname.slice(base.length):url.pathname.slice(1);
  const screen=Object.hasOwn(files,local)?files[local]:Object.values(files).includes(local)?local:null;if(screen)move(new URL(screen,directory));
 },true);
})();
