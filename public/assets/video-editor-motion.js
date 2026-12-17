(function(){
 'use strict';
 const targetSelector='main h1,main h2,main h3,main h4,main h5,main p,main li,main span.block,header .nav>a,.button>span:first-child,.local-enquiry label,.address';
 const excluded='.about__intro,.static,.mj-talk,.mj-notes,.team__founderHeader,.mj-about-row,.ft-panel,.marqueeText,.logo3d,.homeMiniVideo__text,.homeworks__skimCursor,.local-status,[aria-live],script,style,svg,[data-mj-intro-reveal],[data-mj-benefit-random-reveal],[data-mj-scrub]';
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function initialize(){
  let gsap;
  try{
   const runtime=await import(new URL('../_nuxt/OS4hgONa.js',document.currentScript?.src||new URL('assets/video-editor-motion.js',document.baseURI)).href);
   gsap=runtime.g;if(!gsap?.timeline)return;
   await document.fonts.ready;
   await wait(2400);
  }catch(error){return;}
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const records=new Map();let frame=0,closed=false,sequence=0;
   function resetStyle(element,names){names.forEach(name=>element.style.removeProperty(name));}
   function clear(record){
    observer.unobserve(record.element);record.animation.kill();
    resetStyle(record.element,['--ve-opacity','--ve-x','--ve-y','--ve-clip','--ve-blur','--ve-price-opacity','--ve-price-y']);
    record.element.classList.remove('ve-reveal','ve-money-ready');
    delete record.element.dataset.veMotion;
    record.element.querySelectorAll('.ve-word').forEach(word=>resetStyle(word,['--ve-word-opacity','--ve-word-y','--ve-word-blur']));
    record.element.querySelectorAll('.ve-money-reel').forEach(reel=>resetStyle(reel,['--ve-roll']));
   }
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     const record=records.get(entry.target);if(!record)continue;
     if(entry.isIntersecting){
      if(!record.visible){record.visible=true;record.animation.restart();}
     }else if(entry.boundingClientRect.bottom<=0||entry.boundingClientRect.top>=innerHeight){
      record.visible=false;record.animation.pause(0);
     }
    }
   },{threshold:.05,rootMargin:'0px 0px -5% 0px'});
   function keep(element,animation,refs=[]){
    records.set(element,{element,animation,refs,visible:false});
    observer.observe(element);
   }
   function prepareMoney(element){
    const old=records.get(element);
    if(old&&old.refs.every(node=>element.contains(node)))return;
    if(old){clear(old);records.delete(element);}
    const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode()){
     const node=walker.currentNode;
     if(/\$[\d,]+/.test(node.nodeValue)&&!node.parentElement.closest('s,.ve-money'))nodes.push(node);
    }
    for(const node of nodes){
     const text=node.nodeValue,match=text.match(/\$[\d,]+/);if(!match)continue;
     const fragment=document.createDocumentFragment();
     fragment.appendChild(document.createTextNode(text.slice(0,match.index)));
     const money=document.createElement('span');money.className='ve-money';money.setAttribute('role','img');money.setAttribute('aria-label',match[0]);
     const visual=document.createElement('span');visual.className='ve-money-visual';visual.setAttribute('aria-hidden','true');
     for(const character of match[0]){
      if(!/\d/.test(character)){visual.appendChild(document.createTextNode(character));continue;}
      const digit=document.createElement('span');digit.className='ve-money-digit';
      const sizer=document.createElement('span');sizer.className='ve-money-sizer';sizer.textContent=character;
      const reel=document.createElement('span');reel.className='ve-money-reel';
      for(let step=0;step<6;step++){
       const cell=document.createElement('span');cell.textContent=String((Number(character)+(5-step)*3)%10);reel.appendChild(cell);
      }
      digit.append(sizer,reel);visual.appendChild(digit);
     }
     money.appendChild(visual);fragment.appendChild(money);
     fragment.appendChild(document.createTextNode(text.slice(match.index+match[0].length)));node.replaceWith(fragment);
    }
    const reels=Array.from(element.querySelectorAll('.ve-money-reel'));
    if(!reels.length)return;
    element.classList.add('ve-money-ready');element.dataset.odId||='video-price-'+(++sequence);
    const animation=gsap.timeline({paused:true});
    animation.fromTo(element,{'--ve-price-opacity':.35,'--ve-price-y':'7px'},{'--ve-price-opacity':1,'--ve-price-y':'0px',duration:.6,ease:'power2.out'},0);
    animation.fromTo(reels,{'--ve-roll':'0%'},{'--ve-roll':'-500%',duration:1.25,ease:'power3.inOut',stagger:{each:.07,from:'end'}},0);
    keep(element,animation,reels);
   }
   function prepareText(element){
    if(element.closest(excluded)||element.closest('.pricing__box--price')||element.matches('.pricing__box--price'))return;
    if(element.querySelector('h1,h2,h3,h4,h5,p,li,.ve-money,svg,video,canvas,[data-mj-scrub]'))return;
    const text=element.textContent.trim();if(!text||text.length<3||/^[\s\d●+↗→]+$/.test(text))return;
    if(element.parentElement.closest('.ve-reveal'))return;
    const old=records.get(element);
    if(old&&old.refs.every(node=>element.contains(node)))return;
    if(old){clear(old);records.delete(element);}
    const index=sequence++,headline=/^H[1-5]$/.test(element.tagName);
    const wordReveal=element.matches('p.lead')&&!element.querySelector('a,em,strong,br,input,select,textarea')&&index%2===0;
    const mode=headline?(element.closest('.journal__list')?'drift':'wipe'):wordReveal?'words':element.matches('p.lead')?'focus':'rise';
    element.classList.add('ve-reveal');element.dataset.veMotion=mode;element.dataset.odId||='video-copy-'+index;
    const animation=gsap.timeline({paused:true});let refs=[];
    if(mode==='words'){
     const fragment=document.createDocumentFragment(),words=[];
     const lines=element.querySelectorAll('.line');
     const copy=lines.length?Array.from(lines,line=>line.textContent.trim()).join(' '):element.textContent;
     for(const token of (copy.match(/\S+|\s+/g)||[])){
      if(/^\s+$/.test(token))fragment.appendChild(document.createTextNode(token));
      else{const word=document.createElement('span');word.className='ve-word';word.textContent=token;words.push(word);fragment.appendChild(word);}
     }
     element.removeAttribute('data-splitting');element.replaceChildren(fragment);refs=words;
     animation.fromTo(words,{'--ve-word-opacity':0,'--ve-word-y':'7px','--ve-word-blur':'3px'},{'--ve-word-opacity':1,'--ve-word-y':'0px','--ve-word-blur':'0px',duration:.55,ease:'power2.out',stagger:{amount:Math.min(.75,words.length*.022),from:'start'}},0);
    }else{
     const start={'--ve-opacity':0,'--ve-y':mode==='wipe'?'16px':'8px'},end={'--ve-opacity':1,'--ve-y':'0px',duration:mode==='focus'?.9:.7,ease:'power3.out'};
     if(mode==='wipe'){start['--ve-clip']='88%';end['--ve-clip']='0%';}
     if(mode==='focus'){start['--ve-blur']='4px';end['--ve-blur']='0px';}
     if(mode==='drift'){start['--ve-x']='18px';end['--ve-x']='0px';}
     if(element.matches('li'))end.delay=Array.from(element.parentElement.children).indexOf(element)%5*.045;
     animation.fromTo(element,start,end,0);
    }
    keep(element,animation,refs);
   }
   function scan(){
    frame=0;if(closed)return;
    for(const [element,record]of records)if(!element.isConnected){clear(record);records.delete(element);}
    document.querySelectorAll('.pricing__box--price').forEach(prepareMoney);
    document.querySelectorAll(targetSelector).forEach(prepareText);
   }
   const changes=new MutationObserver(()=>{if(!frame&&!closed)frame=requestAnimationFrame(scan);});
   changes.observe(document.body,{childList:true,subtree:true});scan();
   function finishFocused(event){for(const [element,record]of records)if(element.contains(event.target))record.animation.progress(1).pause();}
   document.addEventListener('focusin',finishFocused);
   return()=>{closed=true;cancelAnimationFrame(frame);changes.disconnect();observer.disconnect();records.forEach(clear);records.clear();document.removeEventListener('focusin',finishFocused);};
  });
  addEventListener('pagehide',()=>media.revert(),{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
