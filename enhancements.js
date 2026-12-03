/* INTENGRA V5 progressive enhancements: scroll reveal, photo viewer and back-to-top. */
(()=>{'use strict';
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets=document.querySelectorAll('.hero-copy,.hero-visual,.benefits>div,.quick-tile,.service,.fleet-card,.local-intent,.panel,.location-art,.prepare-card,.faq details,.final-cta');
  if(!reduced&&'IntersectionObserver' in window){
    revealTargets.forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--reveal-delay',`${Math.min((i%4)*65,195)}ms`);});
    const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});},{threshold:.12,rootMargin:'0px 0px -36px 0px'});
    revealTargets.forEach(el=>observer.observe(el));
  }
  // Accessible image viewer for the actual fleet photographs.
  const photoButtons=[...document.querySelectorAll('[data-lightbox]')];
  if(photoButtons.length){
    const dialog=document.createElement('dialog');dialog.className='lightbox';dialog.setAttribute('aria-label','Fotografía ampliada de una unidad INTENGRA');
    const head=document.createElement('div');head.className='lightbox-head';
    const label=document.createElement('span');label.textContent='INTENGRA · Fotografía de unidad';
    const close=document.createElement('button');close.type='button';close.className='lightbox-close';close.setAttribute('aria-label','Cerrar fotografía');close.textContent='×';
    const image=document.createElement('img');image.alt='Fotografía ampliada de ambulancia INTENGRA';image.decoding='async';
    head.append(label,close);dialog.append(head,image);document.body.append(dialog);
    const closeDialog=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');image.removeAttribute('src');};
    photoButtons.forEach(button=>button.addEventListener('click',()=>{image.src=button.dataset.lightbox||'';image.alt=button.dataset.lightboxAlt||'Ambulancia INTENGRA';if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');close.focus({preventScroll:true});}));
    close.addEventListener('click',closeDialog);
    dialog.addEventListener('click',event=>{if(event.target===dialog)closeDialog();});
    dialog.addEventListener('close',()=>image.removeAttribute('src'));
  }
  // Compact return-to-top control; it appears only after the visitor scrolls.
  const topButton=document.createElement('button');topButton.type='button';topButton.className='to-top';topButton.setAttribute('aria-label','Volver al inicio');topButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 14 7-7 7 7M12 7v13"/></svg>';
  document.body.append(topButton);
  topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));
  let scheduled=false;
  const updateTop=()=>{scheduled=false;topButton.classList.toggle('visible',(window.scrollY||0)>650);};
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;window.requestAnimationFrame(updateTop);}},{passive:true});
  updateTop();
})();
