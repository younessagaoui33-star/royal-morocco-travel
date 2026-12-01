/* Special tours: scroll-linked itinerary, route card and booking form */
(function(){
  var root=document.querySelector('.itn');if(!root)return;
  var hd=document.querySelector('header');
  function hh(){try{document.documentElement.style.setProperty('--hh',(hd?hd.getBoundingClientRect().bottom:0)+'px')}catch(e){}}
  hh();addEventListener('scroll',hh,{passive:true});addEventListener('resize',hh);

  var days=[].slice.call(root.querySelectorAll('.itn-day')),N=days.length,
      nEl=root.querySelector('.itn-n'),pl=root.querySelector('.itn-pl'),bar=root.querySelector('.itn-prog i'),
      stops=[].slice.call(root.querySelectorAll('.itn-stops li')),segs=[].slice.call(root.querySelectorAll('.itn-seg')),
      pts=[].slice.call(root.querySelectorAll('.itn-pt'));
  function set(d){
    days.forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-d')===d)});
    if(nEl)nEl.textContent=d;
    if(pl&&stops[d-1]){var s=stops[d-1].querySelector('span');pl.textContent=s?s.textContent:''}
    if(bar)bar.style.width=(d/N*100)+'%';
    stops.forEach(function(li,i){li.className=i+1<d?'past':(i+1===d?'on':'')});
    segs.forEach(function(s){s.classList.toggle('done',+s.getAttribute('data-s')<=d)});
    pts.forEach(function(p){p.classList.toggle('on',+p.getAttribute('data-p')<=d)});
  }
  set(1);
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(+e.target.getAttribute('data-d'))})},{rootMargin:'-45% 0px -45% 0px'});
    days.forEach(function(d){io.observe(d)});
  }else{days.forEach(function(d){d.classList.add('on')})}

  /* booking form */
  var f=document.getElementById('itn-form');if(!f)return;
  var L=(document.documentElement.lang||'en').slice(0,2);
  var M={en:{need:'Please add your name and a valid email.',send:'Sending...',btn:'Send by email',ok:'Request sent!',okp:'Thank you, we received your request. We will reply by email with the price and availability within 24 hours, usually much sooner. For a faster answer, write to us on WhatsApp.',wa:'Chat on WhatsApp',err:'The request could not be sent. Please try again or write to us on WhatsApp.'},
         it:{need:'Inserisci il tuo nome e un’email valida.',send:'Invio...',btn:'Invia per email',ok:'Richiesta inviata!',okp:'Grazie, abbiamo ricevuto la tua richiesta. Ti risponderemo via email con prezzo e disponibilità entro 24 ore, di solito molto prima. Per una risposta più rapida, scrivici su WhatsApp.',wa:'Scrivici su WhatsApp',err:'Non è stato possibile inviare la richiesta. Riprova o scrivici su WhatsApp.'},
         es:{need:'Añade tu nombre y un email válido.',send:'Enviando...',btn:'Enviar por email',ok:'¡Solicitud enviada!',okp:'Gracias, hemos recibido tu solicitud. Te responderemos por email con el precio y la disponibilidad en menos de 24 horas, normalmente mucho antes. Para una respuesta más rápida, escríbenos por WhatsApp.',wa:'Escríbenos por WhatsApp',err:'No se pudo enviar la solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.'}};
  function m(k){var l=(document.documentElement.lang||'en').slice(0,2);return (M[l]||M.en)[k]}
  var tour=f.getAttribute('data-tour');
  [].slice.call(f.querySelectorAll('.itn-stp')).forEach(function(s){var o=s.querySelector('output'),b=s.querySelectorAll('button'),min=+s.getAttribute('data-min');
    b[0].addEventListener('click',function(){o.textContent=Math.max(min,+o.textContent-1);upd()});
    b[1].addEventListener('click',function(){o.textContent=Math.min(30,+o.textContent+1);upd()})});
  var acc=[].slice.call(f.querySelectorAll('.itn-chips button'));
  acc.forEach(function(x){x.addEventListener('click',function(){acc.forEach(function(y){y.setAttribute('aria-pressed',y===x?'true':'false')});upd()})});
  function v(n){var e=f.elements[n];return e?(e.value||'').trim():''}
  function lvl(){var a=f.querySelector('.itn-chips [aria-pressed=true]');return a?a.getAttribute('data-v'):''}
  function cnt(id){return f.querySelector('#'+id).textContent}
  function upd(){
    var t='Hello Royal Morocco Travel! I would like to book: '+tour+'.\nName: '+v('Name')+'\nEmail: '+v('email')+(v('Country')?'\nCountry: '+v('Country'):'')+(v('Start date')?'\nStart date: '+v('Start date'):'')+(v('Days')?'\nDays: '+v('Days'):'')+'\nAdults: '+cnt('itn-ad')+' · Children: '+cnt('itn-ch')+'\nAccommodation: '+lvl()+(v('Requests')?'\nRequests: '+v('Requests'):'');
    document.getElementById('itn-wa').href='https://wa.me/212714987226?text='+encodeURIComponent(t);
  }
  [].slice.call(f.querySelectorAll('input,textarea')).forEach(function(i){i.addEventListener('input',upd)});upd();
  document.getElementById('itn-wa').addEventListener('click',function(){try{gtag('event','generate_lead',{method:'whatsapp_tour'})}catch(x){}});
  f.addEventListener('submit',function(e){e.preventDefault();
    var msg=document.getElementById('itn-msg'),btn=f.querySelector('.itn-em');
    if(!v('Name')||!/^\S+@\S+\.\S+$/.test(v('email'))){msg.textContent=m('need');msg.hidden=false;return}
    msg.hidden=true;btn.disabled=true;btn.textContent=m('send');
    var d=new FormData(f);d.set('Adults',cnt('itn-ad'));d.set('Children',cnt('itn-ch'));d.set('Accommodation',lvl());d.set('Tour',tour);
    d.set('subject','🐪 Booking request: '+tour+' – '+v('Name')+', '+cnt('itn-ad')+' adults + '+cnt('itn-ch')+' children'+(v('Start date')?' ('+v('Start date')+')':''));
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Accept':'application/json'},body:d})
    .then(function(r){return r.json()}).then(function(r){if(r.success===false||r.success==='false')throw new Error(r.message||'rejected');
      var o=document.createElement('div');o.className='itn-ok';o.setAttribute('role','status');
      o.innerHTML='<div>&#10003;</div><h3></h3><p></p><a class="itn-wa" href="https://wa.me/212714987226" target="_blank" rel="noopener"></a>';
      o.querySelector('h3').textContent=m('ok');o.querySelector('p').textContent=m('okp');o.querySelector('a').textContent=m('wa');
      f.innerHTML='';f.appendChild(o);o.scrollIntoView({behavior:'smooth',block:'center'});
      try{gtag('event','generate_lead',{method:'tour_booking_form'})}catch(x){}})
    .catch(function(){btn.disabled=false;btn.textContent=m('btn');msg.textContent=m('err');msg.hidden=false});
  });
})();

/* Special tours: reveal-on-scroll, counters, parallax */
(function(){
  if(!document.querySelector('.itn-x'))return;
  var R=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(R||!('IntersectionObserver' in window))return;
  document.documentElement.classList.add('itn-js');
  var sel='.itn-sec h2,.itn-sec .xc,.dishes.itn-dish .dish,.itn-why>p,.itn-ov .itn-body,.itn-glance,.itn-hl>div,.itn-why li,.itn-inc>div,.itn-pc,.itn-dc,.itn-route li,.itn-pack>div,.itn-tips li,.itn-note,.itn-know>*,.itn-bwrap>.wrap>*,.itn-alt .wrap>*';
  var els=[].slice.call(document.querySelectorAll(sel));
  var groups=new Map();
  els.forEach(function(e){var p=e.parentNode,i=groups.get(p)||0;groups.set(p,i+1);e.style.setProperty('--d',Math.min(i,8)*0.08+'s');e.classList.add('itn-rv')});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('itn-in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  els.forEach(function(e){io.observe(e)});
  [].slice.call(document.querySelectorAll('.itn-sec,.itn-tband')).forEach(function(s){
    [].slice.call(s.querySelectorAll('.itn-trust li')).forEach(function(l,i){l.style.setProperty('--d',i*0.1+'s')});
    io.observe(s)});
  /* count-up on prices */
  [].slice.call(document.querySelectorAll('.itn-pc .pr')).forEach(function(p){
    var n=p.firstChild;if(!n||n.nodeType!==3)return;var m=n.nodeValue.match(/(\D*)(\d+)(.*)/);if(!m)return;
    var to=+m[2],io2=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io2.disconnect();var t0=performance.now();
      (function f(t){var k=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-k,3);n.nodeValue=m[1]+Math.round(to*e)+m[3];if(k<1)requestAnimationFrame(f)})(t0)});
    io2.observe(p)});
  /* hero parallax */
  var hi=document.querySelector('.itn-hero>img');
  if(hi){var tk=0;addEventListener('scroll',function(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;var y=scrollY;if(y<900){hi.style.translate='0 '+(y*0.3)+'px'}})},{passive:true})}
})();
