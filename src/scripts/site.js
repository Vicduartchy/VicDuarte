(function(){
 var h=document.querySelector('header.site');
 var prog=document.getElementById('prog');
 var pars=[].slice.call(document.querySelectorAll('[data-par]'));
 function onScroll(){
  var y=window.scrollY,max=document.documentElement.scrollHeight-window.innerHeight;
  if(h&&!h.classList.contains('solid'))h.classList.toggle('scrolled',y>40);
  if(prog)prog.style.width=(max>0?y/max*100:0)+'%';
  pars.forEach(function(e){e.style.transform='translateY('+(y*parseFloat(e.dataset.par))+'px)'});
  // o que ficou para trás numa rolagem rápida já aparece
  document.querySelectorAll('[data-r]:not(.v)').forEach(function(e){if(e.getBoundingClientRect().bottom<0)e.classList.add('v')});
 }
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 // aparecer ao rolar, com escalonamento por coluna
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('v');io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.col').forEach(function(c){[].slice.call(c.querySelectorAll('.pi[data-r]')).forEach(function(p,i){p.style.setProperty('--d',(i*0.14)+'s')})});
 document.querySelectorAll('[data-r]').forEach(function(e){io.observe(e)});
 // item ativo do menu conforme a seção
 var links=[].slice.call(document.querySelectorAll('header.site nav a[href^="#"], header.site nav a[href*="#"]'));
 var secs=links.map(function(a){var id=a.getAttribute('href').split('#')[1];return id&&document.getElementById(id)}).filter(Boolean);
 if(secs.length){var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href').split('#')[1]===e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});secs.forEach(function(s){so.observe(s)})}
 // menu no celular
 var b=document.querySelector('.burger'),n=document.querySelector('header.site nav');
 if(b){b.addEventListener('click',function(){var o=n.classList.toggle('open');h.classList.toggle('open-menu',o);b.textContent=o?'Fechar':'Menu'});n.addEventListener('click',function(e){if(e.target.tagName==='A'){n.classList.remove('open');h.classList.remove('open-menu');b.textContent='Menu'}})}
 // livro: inclina com o mouse
 var bk=document.querySelector('[data-tilt]');
 if(bk&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){var bx=bk.parentElement;bx.addEventListener('mousemove',function(e){var r=bx.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;bk.style.transform='rotateY('+(x*22)+'deg) rotateX('+(-y*18)+'deg) translateZ(14px)'});bx.addEventListener('mouseleave',function(){bk.style.transform=''})}
 // contadores
 var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target,t=+el.dataset.count,i=0;co.unobserve(el);var iv=setInterval(function(){i++;el.textContent=i;if(i>=t)clearInterval(iv)},180)})},{threshold:.6});
 document.querySelectorAll('[data-count]').forEach(function(e){co.observe(e)});
})();
