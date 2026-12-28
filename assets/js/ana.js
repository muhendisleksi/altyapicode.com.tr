/* Ana sayfa ve iç sayfa parçaları: film, Ata'ya sor, bulgu klipleri, sürgü. */
(function(){
  'use strict';
  var az=false;try{az=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var $=function(s,k){return (k||document).querySelector(s)},$$=function(s,k){return [].slice.call((k||document).querySelectorAll(s))};
  var oyna=function(v){var p=v.play();if(p&&p.catch)p.catch(function(){})};

  /* ── görünürken oynayan sessiz klipler ── */
  var gozcu='IntersectionObserver' in window?new IntersectionObserver(function(l){
    l.forEach(function(k){var v=k.target;if(k.isIntersecting&&!az&&!v.hasAttribute('data-dur'))oyna(v);else v.pause()});
  },{threshold:.35}):null;
  $$('video[data-oto]').forEach(function(v){v.muted=true;if(gozcu)gozcu.observe(v)});

  /* ── film ── */
  var film=$('#film-sahne');
  if(film){
    var ac=function(e){
      if(e)e.preventDefault();
      if(film.classList.contains('acik'))return;
      film.classList.add('acik');
      var d=$('video[data-oto]',film);if(d){d.setAttribute('data-dur','');d.pause()}
      var v=document.createElement('video');
      v.controls=true;v.playsInline=true;v.src=film.getAttribute('data-film');v.poster=film.getAttribute('data-kapak');v.className='film-asil';
      film.appendChild(v);film.scrollIntoView({block:'center',behavior:az?'auto':'smooth'});oyna(v);v.focus();
    };
    $$('[data-film-ac]').forEach(function(b){b.addEventListener('click',ac)});
  }

  /* ── Ata'ya sor ── */
  var sor=$('#sor-sahne');
  if(sor){
    var v=$('video',sor),liste=$$('#sor-liste button'),cvp=$('#sor-cevap'),acik=$('#sor-aciklama'),dokundu=false,simdi=-1;
    var sec=function(i,kullanici){
      if(kullanici)dokundu=true;
      var b=liste[i];if(!b)return;simdi=i;
      liste.forEach(function(x,j){x.setAttribute('aria-pressed',String(j===i));x.style.setProperty('--dolu','0')});
      v.poster=b.dataset.poster;v.src=b.dataset.video;v.muted=true;
      cvp.textContent=b.dataset.c;acik.textContent=b.dataset.a;
      if(kullanici||gorunur)oyna(v);
      var kap=b.parentNode;if(kap.scrollWidth>kap.clientWidth+4)kap.scrollTo({left:b.offsetLeft-kap.offsetLeft-16,behavior:az?'auto':'smooth'});
    };
    var gorunur=false;
    if('IntersectionObserver' in window)new IntersectionObserver(function(l){
      gorunur=l[0].isIntersecting;if(gorunur&&!az)oyna(v);else v.pause();
    },{threshold:.3}).observe(sor);
    v.addEventListener('timeupdate',function(){if(simdi>=0&&v.duration)liste[simdi].style.setProperty('--dolu',(v.currentTime/v.duration).toFixed(3))});
    v.addEventListener('ended',function(){if(!dokundu&&!az&&gorunur)sec((simdi+1)%liste.length);else{v.currentTime=0;oyna(v)}});
    liste.forEach(function(b,i){b.addEventListener('click',function(){sec(i,true)})});
    sec(0);
  }

  /* ── bulgu şeridi okları ── */
  $$('[data-serit]').forEach(function(b){b.addEventListener('click',function(){
    var s=$('#bulgular'),en=s.firstElementChild.getBoundingClientRect().width+20;
    s.scrollBy({left:+b.dataset.serit*en,behavior:az?'auto':'smooth'});
  })});

  /* ── modelden görsele sürgüsü ── */
  var ks=$('#kiyas');
  if(ks){var sg=$('input',ks),kur=function(){ks.style.setProperty('--x',sg.value+'%')};sg.addEventListener('input',kur);kur()}
})();
