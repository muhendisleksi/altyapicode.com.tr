/* Döndürülen sahne: her film tam bir turdur. Kendi başına akar; tutulunca film açıya sarılır. */
(function(){
  'use strict';
  var k=document.getElementById('donus');if(!k)return;
  var TUR=360,az=false;try{az=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var film={},etkin='butun',istenen='butun',aci=0,hedef=0,hiz=0,tut=null,dokundu=false,gorunur=false,yuklendi=false;
  [].forEach.call(k.querySelectorAll('video'),function(v){film[v.dataset.kat]=v});
  var mod=function(a){return((a%TUR)+TUR)%TUR};
  // açı -> film anı: karenin ortasına gidilir, iki kare arasında kalınmaz
  function an(v){var n=+v.dataset.kare;return(Math.round(mod(aci)/TUR*n)%n+.5)/+v.dataset.hiz}
  // Film bütün iner ki her açıya beklemeden sarılsın; geçici sunucu hatasında üç kez daha denenir.
  // Gecikirse o arada inerken oynar, inen film sonra aynı karede yerine geçer. Oynayan kopya AYRI sunucudandır (data-akis):
  // aynı adresi hem oynatıcı hem indirme isteyince biri ötekini bekletiyor (canlıda 12 sn ölçüldü, 2026-12-28).
  function indir(v,oldu,olmadi,n){fetch(v.dataset.src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){oldu(URL.createObjectURL(b))}).catch(function(){
    if(n<3)setTimeout(function(){indir(v,oldu,olmadi,n+1)},900*(n+1));else olmadi()})}
  function yukle(ad,bekle){var v=film[ad];if(v._iner)return;v._iner=true;
    var akis=setTimeout(function(){v.src=v.dataset.akis;v.load()},bekle);
    indir(v,function(u){clearTimeout(akis);if(v.readyState>=2)takas(ad,u);else{v.src=u;v.load()}},function(){
      if(v.readyState>=2)return;clearTimeout(akis);v._iner=false;
      [].forEach.call(k.querySelectorAll('[data-sec]'),function(x){x.disabled=false;x.setAttribute('aria-pressed',String(x.dataset.sec===etkin))})},0)}
  function takas(ad,u){var v=film[ad],y=v.cloneNode();y.className='';y.style.transition='none';y.muted=true;y._iner=true;y.src=u;
    var akar=function(){return ad==='butun'&&!dokundu&&!az&&gorunur};
    y.addEventListener('loadeddata',function(){y.addEventListener('seeked',function(){
      film[ad]=y;y.className=v.className;if(akar())y.play().catch(function(){});
      setTimeout(function(){v.pause();v.remove();v.removeAttribute('src');v.load();y.style.transition=''},120)},{once:true});
      var t=ad==='butun'&&!dokundu?v.currentTime:an(y);y.currentTime=Math.abs(t-y.currentTime)<.001?t+.002:t},{once:true});
    v.after(y);y.load()}
  function hazir(v,f){if(v.readyState>=2)f();else v.addEventListener('loadeddata',f,{once:true})}
  function sar(v){if(v.seeking)return false;var t=an(v);if(Math.abs(v.currentTime-t)>.4/+v.dataset.hiz){v.currentTime=t;return false}return true}
  var son=0,once=0;
  // süreye bağlı: 60 Hz ve 240 Hz ekranda aynı hız
  function don(z){
    requestAnimationFrame(don);var dt=Math.min(.05,(z-son)/1000||0);son=z;if(!gorunur||!dokundu)return;
    if(tut===null&&Math.abs(hiz)>1){hedef+=hiz*dt;hiz*=Math.exp(-dt*4.5)}
    aci+=(hedef-aci)*(1-Math.exp(-dt*24));if(Math.abs(hedef-aci)<.05)aci=hedef;sar(film[etkin]);
  }
  function durdur(){if(dokundu)return;dokundu=true;var v=film.butun;v.pause();if(v.duration)aci=hedef=v.currentTime/v.duration*TUR;k.classList.add('tutuldu')}
  k.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;durdur();tut=e.clientX;hiz=0;once=e.timeStamp;try{k.setPointerCapture(e.pointerId)}catch(x){}});
  k.addEventListener('pointermove',function(e){if(tut===null)return;var d=(e.clientX-tut)*-(200/k.clientWidth);tut=e.clientX;hedef+=d;var ms=Math.max(1,e.timeStamp-once);once=e.timeStamp;hiz=hiz*.6+Math.max(-260,Math.min(260,d/ms*1000))*.4});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(o){k.addEventListener(o,function(e){if(tut!==null&&e.timeStamp-once>90)hiz=0;tut=null})});
  k.addEventListener('keydown',function(e){var d={ArrowLeft:8,ArrowRight:-8}[e.key];if(!d||e.target!==k)return;e.preventDefault();durdur();hedef+=d});
  [].forEach.call(k.querySelectorAll('[data-sec]'),function(b){
    b.addEventListener('pointerenter',function(){if(yuklendi)yukle(b.dataset.sec,700)});
    b.addEventListener('click',function(){
      durdur();var yeni=b.dataset.sec;hiz=0;yukle(yeni,700);b.disabled=true;istenen=yeni;
      [].forEach.call(k.querySelectorAll('[data-sec]'),function(x){x.setAttribute('aria-pressed',String(x===b))});
      var v=film[yeni];hazir(v,function(){b.disabled=false;
        var bit=function(){if(istenen!==yeni)return;etkin=yeni;for(var i in film)film[i].classList.toggle('on',i===yeni)};
        var y=film[yeni],t=an(y);if(Math.abs(y.currentTime-t)<.02)bit();else{y.addEventListener('seeked',bit,{once:true});y.currentTime=t}});
    })});
  function basla(){if(yuklendi)return;yuklendi=true;var v=film.butun;
    hazir(v,function(){v.classList.add('on');k.classList.add('hazir');if(!az&&gorunur&&!dokundu)v.play().catch(function(){})});yukle('butun',1500)}
  if('IntersectionObserver' in window){
    var ilk=new IntersectionObserver(function(l){if(l[0].isIntersecting){ilk.disconnect();basla()}},{rootMargin:'500px'});ilk.observe(k);
    new IntersectionObserver(function(l){gorunur=l[0].isIntersecting;var v=film.butun;if(dokundu||az||!v.src)return;if(gorunur)v.play().catch(function(){});else v.pause()}).observe(k);
  }else{gorunur=true;basla()}
  requestAnimationFrame(don);
})();
