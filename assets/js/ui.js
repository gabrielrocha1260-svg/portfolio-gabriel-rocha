/* Ciclo 3: galerias horizontais acessíveis por teclado e com indicação de que há mais telas. */
(function(){
  var sel='.phones,.cc-fig,.dec';
  var n=0;
  function heading(el){
    var s=el.closest('section'); if(!s) return null;
    return s.querySelector('h2:not(.sr-only)')||s.querySelector('h3')||s.querySelector('.eyebrow');
  }
  function update(el){
    var scrollable=el.scrollWidth>el.clientWidth+4;
    el.classList.toggle('is-scroll',scrollable);
    if(scrollable){
      if(!el.hasAttribute('tabindex')){var h=heading(el);el.setAttribute('tabindex','0');el.setAttribute('role','region');if(h){if(!h.id)h.id='gal-h-'+(++n);el.setAttribute('aria-labelledby',h.id);}else{el.setAttribute('aria-label','Galeria de telas');}el.dataset.uiA11y='1';}
      el.classList.toggle('at-end',el.scrollLeft+el.clientWidth>=el.scrollWidth-4);
    }else if(el.dataset.uiA11y){
      el.removeAttribute('tabindex');el.removeAttribute('role');el.removeAttribute('aria-label');el.removeAttribute('aria-labelledby');delete el.dataset.uiA11y;el.classList.remove('at-end');
    }
  }
  function init(){
    var els=[].slice.call(document.querySelectorAll(sel));
    els.forEach(function(el){update(el);el.addEventListener('scroll',function(){update(el)},{passive:true});});
    var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){els.forEach(update)},150)});
    window.addEventListener('load',function(){els.forEach(update)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* Fotos da abertura: cada clique manda a foto da frente para trás da pilha. */
(function(){
  var b=document.querySelector('.hello__stack'); if(!b) return;
  var pics=[].slice.call(b.querySelectorAll('.hello__pic'));
  b.addEventListener('click',function(){pics.forEach(function(p){p.dataset.pos=(+p.dataset.pos+pics.length-1)%pics.length;});});
})();
