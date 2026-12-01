/* Progressive enhancements for JKCORP. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Reading progress and back-to-top control.
  if (!$('.jk-reading-progress')) {
    const progress = document.createElement('div');
    progress.className = 'jk-reading-progress'; progress.setAttribute('aria-hidden','true'); progress.innerHTML='<span></span>'; document.body.append(progress);
  }
  if (!$('.jk-top-button')) {
    const button=document.createElement('button'); button.type='button'; button.className='jk-top-button'; button.textContent='↑'; button.setAttribute('aria-label','Back to top');
    button.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})); document.body.append(button);
  }
  let scheduled=false;
  const update=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;const percent=max>0?Math.min(100,Math.max(0,window.scrollY/max*100)):0;const bar=$('.jk-reading-progress span');const top=$('.jk-top-button');if(bar)bar.style.width=`${percent}%`;top?.classList.toggle('is-visible',window.scrollY>420);scheduled=false;};
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}}, {passive:true}); update();

  // Mobile call and booking dock.
  if (!$('.jk-mobile-actions')) {
    const dock=document.createElement('nav'); dock.className='jk-mobile-actions'; dock.setAttribute('aria-label','Quick contact');
    dock.innerHTML='<a href="tel:+916354616851">ફોન કરો</a><a href="#booking">મુલાકાત બુક કરો</a>'; document.body.append(dock);
  }

  // Service cards can preselect the matching inquiry type.
  $$('.cards > a').forEach((card,index)=>card.addEventListener('click',()=>{
    const value=['documents','online','digital'][index];
    ['#booking-service','#contact-service'].forEach(selector=>{const select=$(selector);if(select&&[...select.options].some(option=>option.value===value))select.value=value;});
  }));

  // Prevent past dates in the booking form.
  const dateInput=$('#booking-date');
  if(dateInput){const now=new Date();dateInput.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);}
})();
