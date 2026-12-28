/* Giriş sahnesi: ATA CAD'in karelerinden kuruluş filmi, bitince bir tam tur; tutulunca tur filmi açıya sarılır.
   Süreler (data-bas, data-sure), etiketlerin ve Ata'nın yerleri şablondadır; yer = kare içinde 0–1 oranı (kamera kuruluşta sabittir).
   #an-45 çapası filmi 4,5. saniyede durdurur (kare denetimi). */
(function(){
  'use strict';
  var kap=document.getElementById('sahne');if(!kap)return;
  var kur=document.getElementById('sahne-kur'),tur=document.getElementById('sahne-tur'),svg=kap.querySelector('.ata'),dug=[].slice.call(document.querySelectorAll('.adimlar button'));
  var az=false;try{az=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var FPS=30,BAS=kap.dataset.bas.split(',').map(Number),SURE=+kap.dataset.sure,KARE=+kap.dataset.kare,SAYI=new Intl.NumberFormat((document.documentElement.lang||'').slice(0,2)==='en'?'en-US':'tr-TR');
  var ATA=kap.dataset.ataYer.split(' ').map(function(s){return s.split(',').map(Number)});
  var ET=[].map.call(kap.querySelectorAll('.et'),function(e){var d=e.dataset;return{e:e,b:e.querySelector('b'),a:+d.a,p:+d.p,x:+d.x,y:+d.y,say:+d.say||0}});
  var kis=function(v,a,b){return v<a?a:v>b?b:v},mod=function(a){return((a%360)+360)%360};
  var kip='kur',aci=0,tut=null,turda=false,bekleyen=false,hazir=false,istendi=false,yedek=false,gor=true,son=0,ax=null,ay=0,durum='',istek=false,capa=/^#an-(\d+)$/.exec(location.hash);
  function goster(k){kip=k;kap.dataset.kip=k}
  function an(){return(Math.round(mod(aci)/360*KARE)%KARE+.5)/FPS}
  // Tur filmi bütün iner ki her açıya beklemeden sarılsın; kuruluş filmi akıcı oynayana kadar istenmez.
  function iste(){
    if(istendi)return;istendi=true;
    fetch(tur.dataset.src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){tur.src=URL.createObjectURL(b);tur.load()}).catch(dogrudan);
  }
  function dogrudan(){if(yedek)return;yedek=true;tur.src=tur.dataset.src;tur.preload='auto';tur.load()}
  tur.addEventListener('error',function(){if(tur.getAttribute('src'))dogrudan()});
  tur.addEventListener('loadeddata',function(){hazir=true;tur.currentTime=an();if(bekleyen)don()});
  function don(){
    if(!hazir){bekleyen=true;iste();return}
    bekleyen=false;if(kip==='tur')return;aci=0;tur.currentTime=.5/FPS;goster('tur');
    if(!az){turda=true;tur.play().catch(function(){turda=false})}
  }
  tur.addEventListener('ended',function(){turda=false;aci=0;tur.currentTime=.5/FPS});
  kur.addEventListener('canplaythrough',function(){setTimeout(iste,600)},{once:true});
  // Yavaş bağlantıda 'canplaythrough' gelmeyebiliyor (canlıda 8 Mbit'te ölçüldü, 2026-12-28): kuruluş filmi bütün inince de istenir.
  ['progress','timeupdate'].forEach(function(o){kur.addEventListener(o,function(){var b=kur.buffered;if(!istendi&&b.length&&b.end(b.length-1)>=kur.duration-.2)iste()})});
  kur.addEventListener('ended',don);
  function oynat(){var s=kur.play();if(s)s.catch(function(){if(kur.paused&&kip==='kur'&&!kur.ended&&kur.currentTime<.1)kur.currentTime=SURE-.05})}   // kendiliğinden oynatma kapalıysa bitmiş hâl görünür
  function basla(i){bekleyen=false;turda=false;tur.pause();goster('kur');kur.currentTime=az?(BAS[i+1]||SURE)-.1:BAS[i]+.02;if(!az)oynat()}
  dug.forEach(function(d,i){d.addEventListener('click',function(){basla(i)})});
  function elle(){                                   // kuruluş ya da tur durur, açı ziyaretçinindir
    if(kip==='kur'){kur.pause();aci=0;goster('tur')}else if(turda)aci=(tur.currentTime*FPS-.5)/KARE*360;
    bekleyen=false;turda=false;tur.pause();
  }
  function sar(){if(tur.seeking){istek=true;return}istek=false;tur.currentTime=an()}
  tur.addEventListener('seeked',function(){if(istek)sar()});
  kap.addEventListener('pointerdown',function(e){if(e.button)return;if(!hazir){iste();return}elle();sar();tut={x:e.clientX,a:aci};try{kap.setPointerCapture(e.pointerId)}catch(h){}kap.classList.add('tutuldu')});
  kap.addEventListener('pointermove',function(e){if(!tut)return;aci=tut.a-(e.clientX-tut.x)*360/Math.max(700,kap.clientWidth*1.4);sar()});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(o){kap.addEventListener(o,function(){tut=null;kap.classList.remove('tutuldu')})});
  kap.addEventListener('keydown',function(e){var y={ArrowLeft:10,ArrowRight:-10}[e.key];if(!y||!hazir)return;e.preventDefault();elle();aci+=y;sar()});
  function ciz(){
    var t=kip==='kur'?kur.currentTime:SURE,no=5,G=kap.clientWidth,dar=G<560,W=kur.clientWidth,H=kur.clientHeight,ust=(kap.clientHeight-H)/2;
    if(kip==='kur')for(no=4;no>0&&t<BAS[no];)no--;
    var pay=function(i){return kis((t-BAS[i])/((BAS[i+1]||SURE)-BAS[i]),0,1)};
    dug.forEach(function(d,i){d.style.setProperty('--p',pay(i).toFixed(3));var c=i===Math.min(no,4)?'step':'false';if(d.getAttribute('aria-current')!==c)d.setAttribute('aria-current',c)});
    ET.forEach(function(o){
      var p=pay(o.a),ac=no===o.a&&p>o.p;o.e.classList.toggle('acik',ac);if(!ac)return;
      if(o.say){var u=Math.min(1,p*1.12),m=(u<1?Math.round(o.say*u/10)*10:o.say);o.b.textContent=SAYI.format(m)+' m³'}
      var x=o.x*W,y=o.y*H+ust,w=o.e.offsetWidth,sx=kis(x-14,6,G-w-6);
      o.e.style.transform='translate('+sx.toFixed(1)+'px,'+(y-(dar?66:86)).toFixed(1)+'px)';o.e.style.setProperty('--u',(x-sx).toFixed(1)+'px')});
    var Y=ATA[no],q=no<5?pay(no):0,xa=(Y.length>2?Y[0]+(Y[2]-Y[0])*q:Y[0])*W,ya=(Y.length>2?Y[1]+(Y[3]-Y[1])*q:Y[1])*H+ust,b=svg.clientWidth/2;
    if(G<700&&(no===2||no===3))ya-=dar?58:40;        // dar sahnede boru ve yol etiketinin üstünde kalır
    if(ax===null||az||capa){ax=xa;ay=ya}else{ax+=(xa-ax)*.08;ay+=(ya-ay)*.08}
    svg.style.transform='translate('+kis(ax-b,4,G-2*b-4).toFixed(1)+'px,'+Math.max(2,ay-b).toFixed(1)+'px)';
    var d=no===5?'gecti':'calisiyor',A=svg.ataTutamak;if(A&&d!==durum){durum=d;if(d==='gecti')A.durum('gecti',2.4,'bakiyor');else A.durum('calisiyor')}
  }
  function dongu(z){requestAnimationFrame(dongu);if(!gor||document.hidden||z-son<15)return;son=z;ciz()}
  if('IntersectionObserver' in window)new IntersectionObserver(function(l){
    gor=l[0].isIntersecting;if(az||capa)return;
    if(kip==='kur'){if(gor){if(kur.paused&&!kur.ended&&!bekleyen)oynat()}else kur.pause()}else if(turda){if(gor)tur.play().catch(function(){});else tur.pause()}
  }).observe(kap);
  if(az||capa){
    kur.autoplay=false;var git=function(){kur.pause();kur.currentTime=capa?+capa[1]/10:SURE-.05};
    if(kur.readyState)git();else kur.addEventListener('loadedmetadata',git);
    if(az)iste();
  }
  window.girisOlc=function(){return{kip:kip,t:+kur.currentTime.toFixed(2),tur:+tur.currentTime.toFixed(2),aci:Math.round(mod(aci)),turda:turda,hazir:hazir,yedek:yedek}};
  requestAnimationFrame(dongu);
})();
