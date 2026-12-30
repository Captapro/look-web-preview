/* Shared motion helpers: cancellable typing and progressive option entrances. */
const LookMotion=(()=>{
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const reduce=()=>media.matches;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  function bottom(scroller,smooth=false){
    scroller.scrollTo({top:scroller.scrollHeight,behavior:smooth&&!reduce()?"smooth":"instant"});
  }
  function stagger(container){Array.from(container.children).forEach((child,i)=>child.style.setProperty("--i",String(i)));}
  function typing(b,text,{active,skip,scroller}){
    if(reduce()||skip()){b.textContent=text;return Promise.resolve(active())}
    // Natural, readable pacing; long answers remain quick, and the skip action is always available.
    const chars=Array.from(text),duration=Math.min(3000,Math.max(640,chars.length*11));
    return new Promise(resolve=>{
      let start=null,last=0,lastScroll=0;
      const tick=now=>{
        if(!active())return resolve(false);
        if(start===null)start=now;
        const elapsed=now-start;
        const n=skip()?chars.length:Math.min(chars.length,Math.max(1,Math.floor(chars.length*elapsed/duration)));
        if(n!==last){b.textContent=chars.slice(0,n).join("");last=n}
        if(scroller&&now-lastScroll>95){bottom(scroller);lastScroll=now}
        if(n>=chars.length){if(scroller)bottom(scroller);resolve(true)}else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  function indicator(make){
    const dots=make("div","bubble typing new-message");
    dots.setAttribute("aria-hidden","true");
    for(let i=0;i<3;i++)dots.append(make("span",""));
    dots.append(make("small","","Escribiendo"));
    return dots;
  }
  function revealChoices(scroller,options){
    stagger(options);
    const top=options.getBoundingClientRect().top-scroller.getBoundingClientRect().top+scroller.scrollTop;
    const end=top+options.offsetHeight;
    const target=Math.min(Math.max(0,end-scroller.clientHeight+14),Math.max(0,top-60));
    scroller.scrollTo({top:Math.max(0,target),behavior:reduce()?"instant":"smooth"});
  }
  return {reduce,wait,bottom,stagger,typing,indicator,revealChoices};
})();
