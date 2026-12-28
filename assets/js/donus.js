/* Döndürülen sahne: her film tam bir turdur. Kendi başına akar; tutulunca film açıya sarılır. */
(function(){
  'use strict';
  var k=document.getElementById('donus');if(!k)return;
  var TUR=360,az=false;try{az=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var film={},etkin='butun',aci=0,hedef=0,hiz=0,tut=null,dokundu=false,gorunur=false,yuklendi=false;
  [].forEach.call(k.querySelectorAll('video'),function(v){film[v.dataset.kat]=v});
  var mod=function(a){return((a%TUR)+TUR)%TUR};
  // açı -> film anı: karenin ortasına gidilir, iki kare arasında kalınmaz
  function an(v){var n=+v.dataset.kare;return(Math.round(mod(aci)/TUR*n)%n+.5)/+v.dataset.hiz}
  // inerken oynar; sunucu geçici hata verirse (503) üç kez daha denenir, olmazsa durağan görsel kalır
  function yukle(v){if(v._iner)return;v._iner=true;var n=0;v.preload='auto';
    v.onerror=function(){
      if(n++<3){setTimeout(function(){v.src=v.dataset.src;v.load()},900*n);return}
      v._iner=false;if(v===film.butun)k.classList.remove('hazir');
      [].forEach.call(k.querySelectorAll('[data-sec]'),function(x){x.disabled=false;x.setAttribute('aria-pressed',String(x.dataset.sec===etkin))})};
    v.src=v.dataset.src;v.load()}
  function hazir(v,f){if(v.readyState>=2)f();else v.addEventListener('loadeddata',f,{once:true})}
  function sar(v){if(v.seeking)return false;var t=an(v);if(Math.abs(v.currentTime-t)>.4/+v.dataset.hiz){v.currentTime=t;return false}return true}
  var son=0,once=0;
  // süreye bağlı: 60 Hz ve 240 Hz ekranda aynı hız
  function don(z){
    requestAnimationFrame(don);var dt=Math.min(.05,(z-son)/1000||0);son=z;if(!gorunur||!dokundu)return;
    if(tut===null&&Math.abs(hiz)>1){hedef+=hiz*dt;hiz*=Math.exp(-dt*4.5)}
    aci+=(hedef-aci)*(1-Math.exp(-dt*24));if(Math.abs(hedef-aci)<.05)aci=hedef;sar(film[etkin]);
  }
  function durdur(){if(dokundu)return;dokundu=true;var v=film.butun;v.pause();if(v.duration)aci=hedef=v.currentTime/v.duration*TUR;k.classList.add('tutuldu');yukle(film.ust);yukle(film.zemin)}
  k.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;durdur();tut=e.clientX;hiz=0;once=e.timeStamp;try{k.setPointerCapture(e.pointerId)}catch(x){}});
  k.addEventListener('pointermove',function(e){if(tut===null)return;var d=(e.clientX-tut)*-(200/k.clientWidth);tut=e.clientX;hedef+=d;var ms=Math.max(1,e.timeStamp-once);once=e.timeStamp;hiz=hiz*.6+Math.max(-260,Math.min(260,d/ms*1000))*.4});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(o){k.addEventListener(o,function(e){if(tut!==null&&e.timeStamp-once>90)hiz=0;tut=null})});
  k.addEventListener('keydown',function(e){var d={ArrowLeft:8,ArrowRight:-8}[e.key];if(!d||e.target!==k)return;e.preventDefault();durdur();hedef+=d});
  [].forEach.call(k.querySelectorAll('[data-sec]'),function(b){b.addEventListener('click',function(){
    durdur();var yeni=b.dataset.sec,v=film[yeni];hiz=0;yukle(v);b.disabled=true;
    [].forEach.call(k.querySelectorAll('[data-sec]'),function(x){x.setAttribute('aria-pressed',String(x===b))});
    hazir(v,function(){b.disabled=false;var bit=function(){etkin=yeni;for(var i in film)film[i].classList.toggle('on',i===yeni)};
      var t=an(v);if(Math.abs(v.currentTime-t)<.02)bit();else{v.addEventListener('seeked',bit,{once:true});v.currentTime=t}});
  })});
  function basla(){if(yuklendi)return;yuklendi=true;var v=film.butun;yukle(v);hazir(v,function(){v.classList.add('on');k.classList.add('hazir');if(!az&&gorunur&&!dokundu)v.play().catch(function(){})})}
  if('IntersectionObserver' in window){
    var ilk=new IntersectionObserver(function(l){if(l[0].isIntersecting){ilk.disconnect();basla()}},{rootMargin:'500px'});ilk.observe(k);
    new IntersectionObserver(function(l){gorunur=l[0].isIntersecting;var v=film.butun;if(dokundu||az||!v.src)return;if(gorunur)v.play().catch(function(){});else v.pause()}).observe(k);
  }else{gorunur=true;basla()}
  requestAnimationFrame(don);
})();
