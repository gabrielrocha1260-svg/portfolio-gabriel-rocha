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

/* Abertura no celular: arrastar a tela da frente para um lado troca de lugar com a que está ali. */
(function(){
  var art=document.querySelector('.hero__art'); if(!art||!window.PointerEvent) return;
  var q=function(s){return art.querySelector(s)};
  var cards=[{el:q('.hero__cc'),glow:q('.glow--orange'),home:-1},{el:q('.hero__mu'),glow:q('.glow--green'),home:1},{el:q('.hero__st'),glow:q('.glow--blue'),home:0}];
  if(cards.some(function(c){return !c.el||!c.glow})) return;
  var mq=matchMedia('(max-width:900px)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
  var on=false,step=88,raf=0,t=0,dir=0,start=null,drag=false,mute=false,touched=false;
  function at(s){return cards.filter(function(c){return c.pos===s})[0]}
  function put(c,x,z){
    var a=Math.min(1,Math.abs(x));
    c.el.style.transform='translate3d('+(x*step).toFixed(2)+'px,'+(32*a).toFixed(2)+'px,0) scale('+(1-a*.17647).toFixed(4)+')';
    c.el.style.zIndex=z; c.el.style.setProperty('--b',(1-.22*a).toFixed(3));
    c.glow.style.transform='translateX('+((x-c.home)*210).toFixed(1)+'px)';
  }
  /* k vai de 0 a 1. No meio do caminho as duas telas se afastam, e a que chega passa para a frente. */
  function draw(){
    var bow=.38*Math.sin(Math.PI*t);
    cards.forEach(function(c){
      if(dir&&c.pos===0) put(c,dir*(t+bow),t<.5?3:2);
      else if(dir&&c.pos===dir) put(c,dir*(1-t-bow),t<.5?2:3);
      else put(c,c.pos,!dir&&c.pos===0?3:1);
    });
  }
  function settle(){if(t>.5&&dir){var f=at(0),s=at(dir);f.pos=dir;s.pos=0;} t=0;dir=0;draw();}
  function go(to,ms,done){
    cancelAnimationFrame(raf);
    if(calm.matches){t=to;(done||settle)();return}
    var a=t,b=performance.now();
    (function f(n){var k=Math.max(0,Math.min(1,(n-b)/ms));t=a+(to-a)*(1-Math.pow(1-k,3));draw();if(k<1)raf=requestAnimationFrame(f);else (done||settle)();})(b);
  }
  function stop(){cancelAnimationFrame(raf);settle()}
  art.addEventListener('pointerdown',function(e){
    if(!on||e.button||!e.isPrimary) return;
    stop();touched=true;mute=false;start={x:e.clientX,y:e.clientY,id:e.pointerId,lx:e.clientX,lt:e.timeStamp,v:0};
  });
  art.addEventListener('pointermove',function(e){
    if(!start||e.pointerId!==start.id) return;
    var dx=e.clientX-start.x;
    if(!drag){
      if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-start.y)) return;
      drag=mute=true;art.classList.add('is-drag');try{art.setPointerCapture(e.pointerId)}catch(_){}
    }
    var ms=e.timeStamp-start.lt; if(ms>0){start.v=(e.clientX-start.lx)/ms;start.lx=e.clientX;start.lt=e.timeStamp}
    dir=dx<0?-1:1;t=Math.min(1,Math.abs(dx)/(step*1.5));draw();
  });
  function up(e){
    if(!start||e.pointerId!==start.id) return;
    var v=start.v*dir,was=drag,idle=e.timeStamp-start.lt>90; start=null;drag=false;art.classList.remove('is-drag');
    if(!was) return;
    var yes=e.type==='pointerup'&&(t>.33||(!idle&&v>.2&&t>.1));
    go(yes?1:0,yes?160+260*(1-t):220);
  }
  art.addEventListener('pointerup',up);art.addEventListener('pointercancel',up);
  art.addEventListener('dragstart',function(e){if(on)e.preventDefault()});
  /* Quem arrastou não quis abrir o case; o toque simples continua abrindo. */
  art.addEventListener('click',function(e){if(mute&&e.detail){e.preventDefault();e.stopPropagation();mute=false}},true);
  function set(){
    cancelAnimationFrame(raf);start=null;drag=false;on=mq.matches;art.classList.toggle('is-deck',on);
    if(on){step=parseFloat(getComputedStyle(art).getPropertyValue('--o'))||88;settle();}
    else cards.forEach(function(c){c.pos=c.home;c.el.removeAttribute('style');c.glow.style.transform='';});
  }
  cards.forEach(function(c){c.pos=c.home});set();
  mq.addEventListener('change',set);
  var w=innerWidth;window.addEventListener('resize',function(){if(innerWidth!==w){w=innerWidth;set()}});
  /* Uma única vez, a tela da frente se mexe um pouco para mostrar que dá para arrastar. */
  if('IntersectionObserver' in window&&!calm.matches){
    var io=new IntersectionObserver(function(en){
      if(!en[0].isIntersecting) return; io.disconnect();
      setTimeout(function(){if(!on||touched) return;dir=1;go(.2,420,function(){if(!touched)go(0,520)})},1100);
    },{threshold:.45});io.observe(art);
  }
})();
