/*
 * Selected work mosaic: the homepage picks, and every film on /work (work.html).
 *
 * Edit WORK to change what shows on the homepage. Each entry:
 *   title     big label on the tile
 *   client    celebrity or brand name
 *   kind      short tag shown top-right (Celebrity, Brand, Music, Interview...)
 *   role      what Mayur did (Edit, Colour, Sound...)
 *   format    "h" for 16:9, "v" for 9:16
 *   ratio     only for other shapes: width / height of the video, e.g. 4/3
 *   featured  true gives the tile a bigger title
 *   duration  length of the full piece in seconds (shown as timecode)
 *   preview   short, compressed loop (3-6 s, ~1-2 MB max) that plays on hover, with sound
 *   poster    still image shown before the preview loads
 *   full      full video for the lightbox: an .mp4 URL, or a YouTube / Vimeo link
 *
 * scripts/encode-videos.mjs makes the preview, poster and full files from the masters.
 *
 * Layout: every tile has exactly the shape of its video, so nothing is cropped. Rows follow
 * PATTERNS below and are sized to fill the full width. Each pattern takes the next "h" or "v"
 * pieces from the list, so the order here is the rough reading order.
 */
(function(){
 'use strict';
 const WORK=[
  {title:'Shreya Ghoshal live',client:'Shreya Ghoshal',kind:'Concert',role:'Edit',format:'h',featured:true,duration:118.125,preview:'img/work/shreya-ghoshal-preview.mp4',poster:'img/work/shreya-ghoshal.webp',full:'img/work/shreya-ghoshal.mp4'},
  {title:'Badshah live',client:'Badshah',kind:'Concert',role:'Edit',format:'v',duration:54.04,preview:'img/work/badshah-preview.mp4',poster:'img/work/badshah.webp',full:'img/work/badshah.mp4'},
  {title:'Graphixer x Kidlocal',client:'Kidlocal',kind:'Event',role:'Edit',format:'h',duration:53.208,preview:'img/work/kidlocal-preview.mp4',poster:'img/work/kidlocal.webp',full:'img/work/kidlocal.mp4'},
  {title:'B Praak live',client:'B Praak',kind:'Concert',role:'Edit',format:'h',duration:78,preview:'img/work/b-praak-preview.mp4',poster:'img/work/b-praak.webp',full:'img/work/b-praak.mp4'},
  {title:'BMW event',client:'BMW',kind:'Brand',role:'Edit',format:'v',duration:39.083,preview:'img/work/bmw-preview.mp4',poster:'img/work/bmw.webp',full:'img/work/bmw.mp4'},
  {title:'King live',client:'King',kind:'Concert',role:'Edit',format:'h',ratio:4/3,duration:43.958,preview:'img/work/king-preview.mp4',poster:'img/work/king.webp',full:'img/work/king.mp4'},
  {title:'Nykaa reel',client:'Nykaa',kind:'Brand',role:'Edit',format:'v',duration:43,preview:'img/work/nykaa-preview.mp4',poster:'img/work/nykaa.webp',full:'img/work/nykaa.mp4'},
  {title:'Anuv Jain live',client:'Anuv Jain',kind:'Concert',role:'Edit',format:'h',duration:131.039,preview:'img/work/anuv-jain-preview.mp4',poster:'img/work/anuv-jain.webp',full:'img/work/anuv-jain.mp4'},
  {title:'Rishab Sharma live',client:'Rishab Sharma',kind:'Concert',role:'Edit',format:'h',duration:117.167,preview:'img/work/rishabh-sharma-preview.mp4',poster:'img/work/rishabh-sharma.webp',full:'img/work/rishabh-sharma.mp4'},
  {title:'Crocs reel',client:'Crocs',kind:'Brand',role:'Edit',format:'v',duration:34.083,preview:'img/work/crocs-preview.mp4',poster:'img/work/crocs.webp',full:'img/work/crocs.mp4'},
 ];

 // The rest of the films. Only the all-work page (/work) shows these, after the ten above.
 const MORE=[
  {title:'HYROX race day',client:'HYROX',kind:'Event',role:'Edit',format:'v',duration:48.417,preview:'img/work/hyrox-preview.mp4',poster:'img/work/hyrox.webp',full:'img/work/hyrox.mp4'},
  {title:'Imran Khan live',client:'Imran Khan',kind:'Concert',role:'Edit',format:'h',duration:65.875,preview:'img/work/imran-khan-preview.mp4',poster:'img/work/imran-khan.webp',full:'img/work/imran-khan.mp4'},
  {title:'Karan Aujla x Bastian',client:'Karan Aujla',kind:'Concert',role:'Edit',format:'v',duration:81.833,preview:'img/work/karan-aujla-preview.mp4',poster:'img/work/karan-aujla.webp',full:'img/work/karan-aujla.mp4'},
  {title:'Bacardi night',client:'Bacardi',kind:'Brand',role:'Edit',format:'v',duration:46.833,preview:'img/work/bacardi-preview.mp4',poster:'img/work/bacardi.webp',full:'img/work/bacardi.mp4'},
  {title:'Pernod live',client:'Pernod',kind:'Brand',role:'Edit',format:'v',duration:42.875,preview:'img/work/pernod-live-preview.mp4',poster:'img/work/pernod-live.webp',full:'img/work/pernod-live.mp4'},
  {title:'Badshah x Jekin',client:'Badshah',kind:'Concert',role:'Edit',format:'h',duration:51.292,preview:'img/work/badshah-jekin-preview.mp4',poster:'img/work/badshah-jekin.webp',full:'img/work/badshah-jekin.mp4'},
  {title:'Comet reel',client:'Comet',kind:'Brand',role:'Edit',format:'v',duration:24.792,preview:'img/work/comet-preview.mp4',poster:'img/work/comet.webp',full:'img/work/comet.mp4'},
  {title:'Thane live',client:'Thane',kind:'Concert',role:'Edit',format:'v',duration:52.625,preview:'img/work/thane-preview.mp4',poster:'img/work/thane.webp',full:'img/work/thane.mp4'},
  {title:'Zouk',client:'Zouk',kind:'Brand',role:'Edit',format:'v',duration:46.88,preview:'img/work/zouk-preview.mp4',poster:'img/work/zouk.webp',full:'img/work/zouk.mp4'},
  {title:'Disha Patani',client:'Disha Patani',kind:'Celebrity',role:'Edit',format:'h',duration:31.48,preview:'img/work/disha-patani-preview.mp4',poster:'img/work/disha-patani.webp',full:'img/work/disha-patani.mp4'},
  {title:'Claridges',client:'Claridges',kind:'Brand',role:'Edit',format:'v',duration:33.292,preview:'img/work/claridges-preview.mp4',poster:'img/work/claridges.webp',full:'img/work/claridges.mp4'},
  {title:'Bastian, 10 April',client:'Bastian',kind:'Event',role:'Edit',format:'v',duration:44.292,preview:'img/work/bestin-april-preview.mp4',poster:'img/work/bestin-april.webp',full:'img/work/bestin-april.mp4'},
  {title:'Purva aftermovie',client:'Purva',kind:'Event',role:'Edit',format:'h',duration:55.25,preview:'img/work/purva-aftermovie-preview.mp4',poster:'img/work/purva-aftermovie.webp',full:'img/work/purva-aftermovie.mp4'},
  {title:'Beach club, 17 July',client:'Beach club',kind:'Event',role:'Edit',format:'v',duration:35.875,preview:'img/work/beach-club-preview.mp4',poster:'img/work/beach-club.webp',full:'img/work/beach-club.mp4'},
  {title:'Rehearsal',client:'Rehearsal',kind:'Event',role:'Edit',format:'v',duration:39.833,preview:'img/work/rehearsal-preview.mp4',poster:'img/work/rehearsal.webp',full:'img/work/rehearsal.mp4'},
  {title:'Rohit',client:'Rohit',kind:'Reel',role:'Edit',format:'v',duration:28.375,preview:'img/work/rohit-preview.mp4',poster:'img/work/rohit.webp',full:'img/work/rohit.mp4'},
  {title:'TOV',client:'TOV',kind:'Brand',role:'Edit',format:'h',duration:45.417,preview:'img/work/tov-preview.mp4',poster:'img/work/tov.webp',full:'img/work/tov.mp4'},
  {title:'Paul',client:'Paul',kind:'Reel',role:'Edit',format:'v',duration:52.333,preview:'img/work/paul-preview.mp4',poster:'img/work/paul.webp',full:'img/work/paul.mp4'},
  {title:'Purva reel',client:'Purva',kind:'Reel',role:'Edit',format:'v',duration:44.083,preview:'img/work/purva-reel-preview.mp4',poster:'img/work/purva-reel.webp',full:'img/work/purva-reel.mp4'},
  {title:'Phone reel 3',client:'Phone reel',kind:'Reel',role:'Edit',format:'v',duration:32.0,preview:'img/work/phone-reel-3-preview.mp4',poster:'img/work/phone-reel-3.webp',full:'img/work/phone-reel-3.mp4'},
  {title:'Issues boat party',client:'Issues',kind:'Event',role:'Edit',format:'h',ratio:4/3,duration:46.375,preview:'img/work/boat-party-preview.mp4',poster:'img/work/boat-party.webp',full:'img/work/boat-party.mp4'},
  {title:'Phone reel 7',client:'Phone reel',kind:'Reel',role:'Edit',format:'v',duration:24.72,preview:'img/work/phone-reel-7-preview.mp4',poster:'img/work/phone-reel-7.webp',full:'img/work/phone-reel-7.mp4'},
 ];
 const ALL=!!document.querySelector('[data-all-reels]');
 const ITEMS=ALL?WORK.concat(MORE):WORK;

 // Row patterns, used in turn. "|" separates columns; "hh" is two wide tiles stacked, and "q" is
 // four vertical tiles in a 2x2 block, about the size of one.
 const PATTERNS={
  wide:['h|v','hh|v|v','v|hh|v'],
  narrow:['h','v|v','h','v|v','h','v|hh'],
 };
 // /work has many more vertical films. Its rows are written out in full so that the
 // 12 wide and 20 vertical films end together; revisit them when films are added or removed.
 const ALL_WIDE=['h|v','hh|q|v','v|hh|v','h|v|v','v|q|hh','hh|v|v','h|v|v','h|v'];
 // The same for phones: two of the vertical groups hold four films, so only four are left for the end.
 const ALL_NARROW=['h','v|v','h','v|v','v|v','h','v|hh','h','v|v','h','v|v','v|v','h','v|hh','h','v|v','h','v|v','v|v'];
 const NARROW=700;
 const ratioOf=item=>item.ratio||(item.format==='v'?9/16:16/9);

 // Raise after replacing files in img/work, so browsers drop their saved copies.
 const VERSION=4;
 ITEMS.forEach(item=>['preview','poster','full'].forEach(key=>{
  if(item[key]&&!/^https?:/.test(item[key]))item[key]+='?v='+VERSION;
 }));

 // For mj-load.js, which fetches these ahead of time on the homepage.
 window.MJReels={shown:ITEMS,other:ALL?[]:MORE.map(item=>({poster:item.poster+'?v='+VERSION,preview:item.preview+'?v='+VERSION}))};

 const FPS=25,SLATS=6;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const noHover=matchMedia('(hover: none)');
 const pad=n=>String(Math.floor(n)).padStart(2,'0');
 const timecode=s=>{s=Math.max(0,s);return pad(s/3600)+':'+pad(s/60%60)+':'+pad(s%60)+':'+pad((s%1)*FPS);};
 // For text that changes every frame. Editing the text node in place, unlike textContent, does
 // not trigger the page's MutationObservers, some of which rescan the whole document.
 const setText=(el,text)=>{const node=el.firstChild;if(!node)el.textContent=text;else if(node.data!==text)node.data=text;};
 const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

 const icon=(name,paths)=>'<svg class="'+name+'" viewBox="0 0 20 20" aria-hidden="true">'+paths+'</svg>';
 const CONTROLS='<div class="wm-pl__ui">'+
  '<input class="wm-pl__seek" type="range" min="0" max="1" step="any" value="0" aria-label="Position">'+
  '<div class="wm-pl__row">'+
   '<button class="wm-pl__play" type="button">'+icon('is-a','<path class="fill" d="M5 3l12 7-12 7z"/>')+icon('is-b','<path class="fill" d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z"/>')+'</button>'+
   '<span class="wm-pl__tc"><span class="wm-pl__now">00:00:00:00</span><span class="wm-pl__total">00:00:00:00</span></span>'+
   '<button class="wm-pl__mute" type="button">'+icon('is-a','<path d="M3 7.5v5M7 5v10M11 2.5v15M15 6v8"/>')+icon('is-b','<path d="M3 7.5v5M7 5v3M7 12v3M11 2.5v5M11 15.5v2M15 6v8M3 2.5l14 15"/>')+'</button>'+
   '<input class="wm-pl__level" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">'+
   '<button class="wm-pl__full" type="button">'+icon('is-a','<path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5"/>')+icon('is-b','<path d="M7.5 3v4.5H3M17 7.5h-4.5V3M12.5 17v-4.5H17M3 12.5h4.5V17"/>')+'</button>'+
  '</div></div>';
 // Remembered from one piece to the next.
 const sound={level:1,muted:false};

 function build(){
  const root=document.createElement('div');
  root.className='wm';root.dataset.odId='work-mosaic';root.dataset.workMosaic='';
  root.innerHTML='<div class="wm__head"><span>'+(ALL?'All work':'Selected work')+' · '+pad(ITEMS.length)+' pieces</span><span>Hover to play · Click to watch in full</span></div><div class="wm__body"><div class="wm__grid" role="list"></div></div>'+
   (ALL?'':'<a class="wm__all" href="/work">See all work →</a>');
  const grid=root.querySelector('.wm__grid');
  ITEMS.forEach((item,index)=>{
   const tile=document.createElement('div');
   tile.className='wm__tile';tile.setAttribute('role','listitem');tile.tabIndex=0;
   tile.dataset.format=item.format==='v'?'v':'h';
   if(item.featured)tile.dataset.featured='';
   tile.dataset.index=index;
   tile.setAttribute('aria-label',item.title+', '+item.client+'. Press Enter to watch.');
   const slats=Array.from({length:SLATS},(_,i)=>'<i style="--wm-slat:'+(i*55)+'ms"></i>').join('');
   tile.innerHTML=
    '<div class="wm__media"><img src="'+esc(item.poster)+'" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" aria-hidden="true"></video></div>'+
    '<div class="wm__tc"><span class="wm__dot"></span><span class="wm__time">'+timecode(item.duration||0)+'</span></div>'+
    '<div class="wm__kind">'+esc(item.kind)+'</div>'+
    '<div class="wm__info"><span class="wm__title">'+esc(item.title)+'</span></div>'+
    '<div class="wm__shutter" aria-hidden="true">'+slats+'</div>';
   // Alternate the direction slats pull away so neighbouring tiles feel cut, not faded.
   if(index%2)tile.querySelectorAll('.wm__shutter i').forEach(s=>s.style.transformOrigin='left center');
   grid.appendChild(tile);
  });
  return root;
 }

 // Sizes and places every tile so that it keeps the exact shape of its video.
 function layout(root){
  const grid=root.querySelector('.wm__grid'),W=grid.clientWidth;
  if(!W)return;
  const gap=parseFloat(getComputedStyle(grid).getPropertyValue('column-gap'))||0;
  const patterns=W>NARROW?(ALL?ALL_WIDE:PATTERNS.wide):(ALL?ALL_NARROW:PATTERNS.narrow);
  const queue={h:[],v:[]};
  [...grid.children].forEach(tile=>queue[tile.dataset.format].push({tile,ratio:ratioOf(ITEMS[tile.dataset.index])}));
  const count=(p,f)=>p.split(f).length-1;
  const fits=p=>count(p,'h')<=queue.h.length&&count(p,'v')+4*count(p,'q')<=queue.v.length;
  let top=0;
  for(let n=0;queue.h.length+queue.v.length;n++){
   const next=patterns[n%patterns.length];
   const pattern=fits(next)?next:patterns.find(fits);
   // Leftovers that match no pattern share one last row.
   const columns=pattern
    ?pattern.split('|').map(c=>c==='q'?Object.assign(queue.v.splice(0,4),{quad:true}):[...c].map(f=>queue[f].shift()))
    :[...queue.h.splice(0,2),...queue.v.splice(0,W>NARROW?4:2)].map(t=>[t]);
   // A column's width is (row height - inner gaps) / sum(1/ratio); solve for the row height.
   // A 2x2 block is (width - gap) / ratio + gap tall, which fits the same formula.
   const cols=columns.map(tiles=>tiles.quad
    ?{tiles,inner:gap-gap/tiles[0].ratio,k:tiles[0].ratio}
    :{tiles,inner:(tiles.length-1)*gap,k:1/tiles.reduce((s,t)=>s+1/t.ratio,0)});
   let H=(W-(cols.length-1)*gap+cols.reduce((s,c)=>s+c.inner*c.k,0))/cols.reduce((s,c)=>s+c.k,0);
   if(!pattern)H=Math.min(H,W*(W>NARROW?.5:.9));
   let left=0;
   cols.forEach(c=>{
    const width=(H-c.inner)*c.k;let y=top;
    const across=c.tiles.quad?2:1,w=(width-(across-1)*gap)/across;
    c.tiles.forEach(({tile})=>tile.toggleAttribute('data-small',!!c.tiles.quad));
    c.tiles.forEach(({tile,ratio},i)=>{
     const height=w/ratio;
     Object.assign(tile.style,{left:left+(i%across)*(w+gap)+'px',top:y+'px',width:w+'px',height:height+'px'});
     if(i%across===across-1)y+=height+gap;
    });
    left+=width+gap;
   });
   top+=H+gap;
  }
  grid.style.height=Math.max(0,top-gap)+'px';
 }

 function wire(root){
  let width=0;
  new ResizeObserver(([entry])=>{
   if(entry.contentRect.width===width)return;
   width=entry.contentRect.width;layout(root);
  }).observe(root.querySelector('.wm__grid'));
  const tiles=[...root.querySelectorAll('.wm__tile')];
  let current=null,clock=0;

  function tick(){
   clock=0;if(!current)return;
   const video=current.querySelector('video');
   setText(current.querySelector('.wm__time'),timecode(video.currentTime||0));
   clock=requestAnimationFrame(tick);
  }
  // Browsers only allow sound after the visitor has clicked or pressed a key on the page.
  // Until then previews play muted; the first click turns the sound on.
  const VOLUME=.8;
  let hovered=null;
  const canSound=()=>!navigator.userActivation||navigator.userActivation.hasBeenActive;
  const unlock=()=>{if(hovered&&hovered===current){const v=hovered.querySelector('video');v.volume=VOLUME;v.muted=false;}};
  ['pointerup','keydown'].forEach(type=>document.addEventListener(type,unlock));

  const unlockIfAllowed=()=>{if(canSound())unlock();};

  // Sound is for mouse hover only, so scrolling on a phone or tabbing stays silent.
  function play(tile,sound){
   if(current===tile)return;
   if(current)stop(current);
   const item=ITEMS[tile.dataset.index],video=tile.querySelector('video');
   if(!video.getAttribute('src'))video.src=item.preview;
   current=tile;tile.classList.add('is-playing');
   video.volume=VOLUME;video.muted=!(sound&&canSound());
   const attempt=video.play();
   if(attempt)attempt.catch(error=>{
    // AbortError only means the pointer left before loading finished; a newer play() may be running.
    if(current!==tile||error.name==='AbortError')return;
    if(video.muted){stop(tile);return;}
    video.muted=true;
    video.play().catch(()=>{if(current===tile)stop(tile);});
   });
   if(!clock)clock=requestAnimationFrame(tick);
  }
  function stop(tile){
   const video=tile.querySelector('video');
   video.pause();
   // Drop the file as well, so a half-loaded preview does not slow down what comes next.
   video.removeAttribute('src');video.load();
   tile.classList.remove('is-playing');
   setText(tile.querySelector('.wm__time'),timecode(ITEMS[tile.dataset.index].duration||0));
   if(current===tile)current=null;
  }

  tiles.forEach(tile=>{
   // A failed download is forgotten, so the next hover tries again.
   const video=tile.querySelector('video');
   video.addEventListener('error',()=>{video.removeAttribute('src');if(current===tile)stop(tile);});
   tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=tile;play(tile,true);unlockIfAllowed();}});
   tile.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=null;stop(tile);}});
   tile.addEventListener('focus',()=>play(tile));
   tile.addEventListener('blur',()=>stop(tile));
   tile.addEventListener('click',()=>openBox(tile));
   tile.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openBox(tile);}});
  });

  // Touch screens cannot hover, so the tile most in view plays instead.
  const ratios=new Map();
  const autoplay=new IntersectionObserver(entries=>{
   if(!noHover.matches||reduced.matches)return;
   entries.forEach(e=>ratios.set(e.target,e.intersectionRatio));
   let best=null,bestRatio=.6;
   ratios.forEach((r,t)=>{if(r>=bestRatio){best=t;bestRatio=r;}});
   if(best)play(best);else if(current)stop(current);
  },{threshold:[0,.3,.6,.8,1]});
  tiles.forEach(t=>autoplay.observe(t));

  // Entrance: tiles that arrive together are staggered left to right, top to bottom.
  if(!reduced.matches&&'IntersectionObserver' in window){
   root.classList.add('is-armed');
   const reveal=new IntersectionObserver(entries=>{
    const arriving=entries.filter(e=>e.isIntersecting).map(e=>e.target)
     .sort((a,b)=>{const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return (ra.top-rb.top)||(ra.left-rb.left);});
    const gridBox=root.querySelector('.wm__grid').getBoundingClientRect();
    arriving.forEach((tile,order)=>{
     reveal.unobserve(tile);
     const box=tile.getBoundingClientRect();
     const column=Math.round((box.left-gridBox.left)/(gridBox.width/4));
     const delay=order*110+column*40;
     tile.style.setProperty('--wm-delay',delay+'ms');
     requestAnimationFrame(()=>tile.classList.add('is-in'));
     rollTimecode(tile,delay);
    });
   },{threshold:.2,rootMargin:'0px 0px -8% 0px'});
   tiles.forEach(t=>reveal.observe(t));
  }

  function rollTimecode(tile,delay){
   const label=tile.querySelector('.wm__time'),target=ITEMS[tile.dataset.index].duration||0,length=900;
   setText(label,timecode(0));
   setTimeout(()=>{
    const start=performance.now();
    (function step(now){
     if(tile.classList.contains('is-playing'))return;
     const t=Math.min(1,(now-start)/length),eased=1-Math.pow(1-t,3);
     setText(label,timecode(target*eased));
     if(t<1)requestAnimationFrame(step);
    })(start);
   },delay+450);
  }

  // Lightbox with the full piece and sound.
  function openBox(tile){
   const item=ITEMS[tile.dataset.index];
   // Where the tile is and what it shows right now, before anything moves.
   const start=tile.getBoundingClientRect(),still=snapshot(tile);
   if(current)stop(current);
   const box=document.createElement('div');
   box.className='wm-box';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
   box.setAttribute('aria-label',item.title);box.setAttribute('data-lenis-prevent','');
   const source=item.full||item.preview;
   const embed=toEmbed(source);
   const player=embed
    ?'<iframe src="'+esc(embed)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="'+esc(item.title)+'"></iframe>'
    :'<div class="wm-pl"><video style="--wm-ratio:'+ratioOf(item)+'" src="'+esc(source)+'" poster="'+esc(item.poster)+'" preload="auto" playsinline></video>'+CONTROLS+'</div>';
   box.innerHTML='<button class="wm-box__close" type="button">Close ✕</button><div class="wm-box__frame" data-format="'+(item.format==='v'?'v':'h')+'">'+player+'<div class="wm-box__bar"><span>'+esc(item.title)+'</span><span>'+esc(item.role)+'</span></div></div>';
   const previousOverflow=document.documentElement.style.overflow;
   document.documentElement.style.overflow='hidden';
   // Everything else that was playing waits until the film is closed.
   const others=[...document.querySelectorAll('video')].filter(v=>!v.paused&&!box.contains(v));
   others.forEach(v=>v.pause());
   document.body.appendChild(box);
   requestAnimationFrame(()=>box.classList.add('is-open'));
   const controls=embed?null:wirePlayer(box.querySelector('.wm-pl'));
   // Lets add-ons (receipt-credits.js) attach to the open lightbox.
   document.dispatchEvent(new CustomEvent('wm:open',{detail:{item,index:Number(tile.dataset.index),tile,box}}));

   // The player travels from the tile to its place in the lightbox, and back on close.
   const flyer=box.querySelector('.wm-pl, iframe'),video=box.querySelector('video');
   const landed=()=>{
    box.classList.remove('is-flying');
    if(!video)return;
    video.play().catch(()=>{});
    const reveal=()=>{still?.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}).finished.then(()=>still.remove(),()=>{});};
    if(still){video.addEventListener('playing',reveal,{once:true});setTimeout(reveal,1500);}
   };
   let closing=false;
   if(still&&video)video.after(still);
   tile.classList.add('is-away');
   if(reduced.matches)landed();
   else{box.classList.add('is-flying');fly(flyer,start,null,620,landed);}

   const close=()=>{
    if(closing)return;closing=true;
    leaveStep?.();
    document.removeEventListener('keydown',onKey,true);
    controls?.destroy();
    document.documentElement.style.overflow=previousOverflow;
    box.classList.remove('is-open');
    video?.pause();
    const done=()=>{box.remove();tile.classList.remove('is-away');others.forEach(v=>v.play().catch(()=>{}));};
    if(reduced.matches)setTimeout(done,300);
    else{
     box.classList.add('is-flying');
     layout(root);// the scrollbar is back, so the tile may have shifted
     fly(flyer,null,tile.getBoundingClientRect(),460,done);
    }
    tile.focus({preventScroll:true});
   };
   const leaveStep=window.MJBack?.open(close);// Back closes the film (mj-back.js)
   const onKey=e=>{
    if(e.key==='Escape'){if(document.fullscreenElement)return;e.preventDefault();e.stopPropagation();close();return;}
    if(e.key==='Tab'){
     // Keep focus inside the dialog.
     const stops=[...box.querySelectorAll('button,input')].filter(el=>el.offsetParent||el.matches('.wm-box__close'));
     const at=stops.indexOf(document.activeElement);
     e.preventDefault();controls?.wake();
     stops[(at+(e.shiftKey?-1:1)+stops.length)%stops.length].focus();
     return;
    }
    controls?.key(e);
   };
   document.addEventListener('keydown',onKey,true);
   box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.wm-box__close'))close();});
   box.querySelector('.wm-box__close').focus();
  }
  // The frame a tile is showing, as a canvas, so the picture does not change while it travels.
  function snapshot(tile){
   const video=tile.querySelector('video'),img=tile.querySelector('img');
   const live=tile.classList.contains('is-playing')&&video.readyState>1;
   const source=live?video:img,w=live?video.videoWidth:img.naturalWidth,h=live?video.videoHeight:img.naturalHeight;
   if(!w)return null;
   const canvas=document.createElement('canvas');
   canvas.className='wm-pl__still';canvas.width=w;canvas.height=h;
   canvas.getContext('2d').drawImage(source,0,0,w,h);
   return canvas;
  }
  // Moves el between two screen boxes; null means where it is now (from) or its own place (to).
  function fly(el,from,to,duration,done){
   from=from||el.getBoundingClientRect();
   el.getAnimations().forEach(a=>a.cancel());
   const home=el.getBoundingClientRect();
   const at=b=>b?'translate('+(b.left-home.left)+'px,'+(b.top-home.top)+'px) scale('+b.width/home.width+','+b.height/home.height+')':'none';
   const move=el.animate([{transform:at(from),transformOrigin:'0 0'},{transform:at(to),transformOrigin:'0 0'}],
    {duration,easing:'cubic-bezier(.3,.75,.15,1)',fill:'both'});
   move.onfinish=()=>{if(!to)move.cancel();done();};
  }

  // Custom controls for the lightbox player.
  function wirePlayer(root){
   const video=root.querySelector('video'),q=s=>root.querySelector(s);
   const toggle=q('.wm-pl__play'),mute=q('.wm-pl__mute'),full=q('.wm-pl__full');
   const seek=q('.wm-pl__seek'),level=q('.wm-pl__level'),now=q('.wm-pl__now'),total=q('.wm-pl__total');
   let frame=0,idle=0,scrubbing=false,resume=false;
   video.volume=sound.level;video.muted=sound.muted;

   const label=(button,text)=>{button.setAttribute('aria-label',text);button.title=text;};
   const length=()=>Number.isFinite(video.duration)?video.duration:0;
   function paint(){
    const d=length(),t=video.currentTime;
    setText(now,timecode(t));setText(total,timecode(d));
    let loaded=0;
    for(let i=0;i<video.buffered.length;i++)if(video.buffered.start(i)<=t+.1)loaded=Math.max(loaded,video.buffered.end(i));
    if(!scrubbing){seek.max=d||1;seek.value=t;}
    seek.style.setProperty('--at',(d?seek.value/d*100:0)+'%');
    seek.style.setProperty('--loaded',(d?loaded/d*100:0)+'%');
    seek.setAttribute('aria-valuetext',timecode(t)+' of '+timecode(d));
   }
   function loop(){paint();frame=requestAnimationFrame(loop);}
   function state(){
    root.classList.toggle('is-paused',video.paused);
    label(toggle,video.paused?'Play':'Pause');
    const silent=video.muted||!video.volume;
    root.classList.toggle('is-muted',silent);
    label(mute,silent?'Sound on':'Sound off');
    level.value=silent?0:video.volume;level.style.setProperty('--at',level.value*100+'%');
   }
   function wake(){
    root.classList.remove('is-idle');clearTimeout(idle);
    idle=setTimeout(()=>{if(!video.paused&&!scrubbing)root.classList.add('is-idle');},2400);
   }
   const playPause=()=>{if(video.paused)video.play().catch(()=>{});else video.pause();};
   const jump=s=>{video.currentTime=Math.min(length(),Math.max(0,video.currentTime+s));};
   const setLevel=v=>{video.volume=Math.min(1,Math.max(0,v));video.muted=!video.volume;};
   const flipMute=()=>{if(video.muted||!video.volume){video.muted=false;if(!video.volume)video.volume=.8;}else video.muted=true;};
   const fullscreen=()=>{
    if(document.fullscreenElement)document.exitFullscreen();
    else if(root.requestFullscreen)root.requestFullscreen().catch(()=>{});
    else video.webkitEnterFullscreen?.();// iPhone
   };
   const onFull=()=>label(full,root.classList.toggle('is-full',document.fullscreenElement===root)?'Exit full screen':'Full screen');

   toggle.addEventListener('click',playPause);
   mute.addEventListener('click',flipMute);
   full.addEventListener('click',fullscreen);
   // On touch the first tap only brings the controls back.
   let wasIdle=false;
   video.addEventListener('pointerdown',e=>{wasIdle=e.pointerType!=='mouse'&&root.classList.contains('is-idle');});
   video.addEventListener('click',()=>{if(!wasIdle)playPause();wasIdle=false;});
   video.addEventListener('dblclick',fullscreen);
   seek.addEventListener('input',()=>{
    if(!scrubbing){scrubbing=true;resume=!video.paused;video.pause();}
    video.currentTime=seek.value;
   });
   seek.addEventListener('change',()=>{scrubbing=false;if(resume)video.play().catch(()=>{});resume=false;});
   level.addEventListener('input',()=>setLevel(Number(level.value)));
   video.addEventListener('volumechange',()=>{if(video.volume)sound.level=video.volume;sound.muted=video.muted;state();});
   ['play','pause','ended'].forEach(t=>video.addEventListener(t,()=>{state();wake();}));
   ['waiting','seeking'].forEach(t=>video.addEventListener(t,()=>root.classList.add('is-loading')));
   ['playing','canplay','seeked'].forEach(t=>video.addEventListener(t,()=>root.classList.remove('is-loading')));
   ['pointermove','pointerdown'].forEach(t=>root.addEventListener(t,wake));
   document.addEventListener('fullscreenchange',onFull);
   state();onFull();wake();loop();

   return {
    wake,
    key(e){
     if(e.ctrlKey||e.metaKey||e.altKey)return;
     // A focused button keeps its own Space and Enter.
     if((e.key===' '||e.key==='Enter')&&e.target.closest?.('button'))return;
     const act={' ':playPause,k:playPause,ArrowLeft:()=>jump(-5),ArrowRight:()=>jump(5),
      ArrowUp:()=>setLevel(video.volume+.1),ArrowDown:()=>setLevel(video.volume-.1),m:flipMute,f:fullscreen}[e.key.length===1?e.key.toLowerCase():e.key];
     if(!act)return;
     e.preventDefault();wake();act();
    },
    destroy(){
     cancelAnimationFrame(frame);clearTimeout(idle);
     document.removeEventListener('fullscreenchange',onFull);
     if(document.fullscreenElement===root)document.exitFullscreen();
    },
   };
  }
  function toEmbed(url){
   let m=/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(url);
   if(m)return 'https://www.youtube-nocookie.com/embed/'+m[1]+'?autoplay=1&rel=0';
   m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
   if(m)return 'https://player.vimeo.com/video/'+m[1]+'?autoplay=1';
   return null;
  }
 }

 // The page is a hydrated Nuxt build, so mount after hydration and remount if Vue replaces the section.
 let mosaic=null;
 function mount(){
  const anchor=document.querySelector('[data-all-reels], #homeworks .homeworks__showcaseHold');
  if(!anchor||(mosaic&&mosaic.isConnected))return;
  if(!mosaic){mosaic=build();wire(mosaic);}
  anchor.after(mosaic);
  layout(mosaic);
  // Let Lenis and ScrollTrigger re-measure the taller page.
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 }
 function start(){
  mount();
  new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('load',()=>setTimeout(()=>window.dispatchEvent(new Event('resize')),300),{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
