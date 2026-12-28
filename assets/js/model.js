/* Döndürülen model: kitaplıksız WebGL2.
   Dosya ATA CAD'in glTF çıktısından küçültüldü: konum (int16 x3) + palet sırası + üçgen dizini. */
(function(){
  'use strict';
  var mk=document.getElementById('model');if(!mk)return;
  var az=false;try{az=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var cv=mk.querySelector('canvas'),durum=document.getElementById('model-durum');
  var KAT={butun:7,ust:2.67,zemin:-.53,bodrum:-3.5};           // kesit yüksekliği (m, model ortasına göre)
  var don=.72,egim=.46,uzak=72,hx=0,hy=-1,hz=0,hYon=.72,hEgim=.46,hUzak=72;
  var kes=7,hKes=7,tut=null,dokundu=false,gorunur=true,kirli=true,gl,pr,gpr,parca=[],bas,fb,gdoku,GB=2048,son=0;

  var VS='#version 300 es\nprecision highp float;in vec3 a;in float c;uniform mat4 M;uniform float o;uniform vec4 pal[64];out vec3 p;flat out vec4 r;void main(){p=a*o;r=pal[int(c+.5)];gl_Position=M*vec4(p,1.);}';
  var FS='#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 p;flat in vec4 r;uniform vec3 g,e;uniform float k,ust;uniform mat4 S;uniform sampler2DShadow d;out vec4 f;'+
    'void main(){if(p.y>k)discard;vec3 n=normalize(cross(dFdx(p),dFdy(p)));vec3 v=normalize(e-p);if(dot(n,v)<0.)n=-n;'+
    'if(!gl_FrontFacing&&k<ust&&r.a>.9){f=vec4(r.g>r.r*1.08&&r.g>r.b*1.08?r.rgb*.62:vec3(.235,.10,.085),1.);return;}'+
    'float nl=max(dot(n,g),0.);vec4 q=S*vec4(p+n*.06,1.);vec3 s=q.xyz*.5+.5;float l=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)l+=texture(d,vec3(s.xy+vec2(i,j)/2048.,s.z-.0012));l/=9.;'+
    'vec3 b=pow(r.rgb,vec3(2.2));vec3 gok=mix(vec3(.20,.17,.15),vec3(.40,.47,.58),n.y*.5+.5);vec3 c=b*(gok*.78+vec3(1.32,1.18,1.0)*nl*l);'+
    'float al=1.;if(r.a<.9){float fr=pow(1.-max(dot(n,v),0.),3.);c=mix(c*.6+vec3(.05,.07,.09),vec3(.75,.85,.95),fr*.6);al=.42+.4*fr;}'+
    'c=c/(c*.32+.80);f=vec4(pow(c,vec3(1./2.2)),al);}';
  var GF='#version 300 es\nprecision highp float;in vec3 p;flat in vec4 r;uniform float k;void main(){if(p.y>k||r.a<.9)discard;}';

  function prog(v,f){var x=gl.createProgram();[[35633,v],[35632,f]].forEach(function(t){var s=gl.createShader(t[0]);gl.shaderSource(s,t[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,35713))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(x,s)});
    gl.bindAttribLocation(x,0,'a');gl.bindAttribLocation(x,1,'c');gl.linkProgram(x);if(!gl.getProgramParameter(x,35714))throw new Error(gl.getProgramInfoLog(x));
    var u={};for(var i=0,n=gl.getProgramParameter(x,35718);i<n;i++){var ad=gl.getActiveUniform(x,i).name.replace('[0]','');u[ad]=gl.getUniformLocation(x,ad)}return {p:x,u:u}}
  function carp(a,b){var r=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var t=0;for(var k=0;k<4;k++)t+=a[k*4+j]*b[i*4+k];r[i*4+j]=t}return r}
  function birim(v){var l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l]}
  function vek(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
  function bak(e,h){var z=birim([e[0]-h[0],e[1]-h[1],e[2]-h[2]]),x=birim(vek([0,1,0],z)),y=vek(z,x),d=function(a){return -(a[0]*e[0]+a[1]*e[1]+a[2]*e[2])};
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1])}
  function pers(a,en,n,f){var t=1/Math.tan(a/2);return new Float32Array([t/en,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
  function orto(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
  var G=birim([.55,.78,.42]),SM;

  function yukle(ab){
    var dv=new DataView(ab),n=dv.getUint32(0,true);bas=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,n)));var t=4+n;
    gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)throw new Error('webgl2 yok');
    pr=prog(VS,FS);gpr=prog(VS,GF);
    bas.bolum.forEach(function(b){var va=gl.createVertexArray();gl.bindVertexArray(va);
      gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Uint8Array(ab,t+b.v,b.nv*8),35044);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,5122,false,8,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,5123,false,8,6);
      gl.bindBuffer(34963,gl.createBuffer());gl.bufferData(34963,new Uint8Array(ab,t+b.i,b.ni*4),35044);parca.push({va:va,n:b.ni})});
    gl.bindVertexArray(null);
    var pal=new Float32Array(256);bas.palet.forEach(function(r,i){for(var j=0;j<4;j++)pal[i*4+j]=r[j]/255});
    [pr,gpr].forEach(function(x){gl.useProgram(x.p);gl.uniform4fv(x.u.pal,pal);gl.uniform1f(x.u.o,bas.olcek)});
    gdoku=gl.createTexture();gl.bindTexture(3553,gdoku);gl.texStorage2D(3553,1,33190,GB,GB);
    [[10241,9729],[10240,9729],[10242,33071],[10243,33071],[34892,34894],[34893,515]].forEach(function(x){gl.texParameteri(3553,x[0],x[1])});
    fb=gl.createFramebuffer();gl.bindFramebuffer(36160,fb);gl.framebufferTexture2D(36160,36096,3553,gdoku,0);gl.drawBuffers([0]);gl.readBuffer(0);gl.bindFramebuffer(36160,null);
    SM=carp(orto(44,34,1,160),bak([G[0]*80,G[1]*80,G[2]*80],[0,0,0]));
    ciz();requestAnimationFrame(dongu);requestAnimationFrame(function(){requestAnimationFrame(function(){mk.classList.add('hazir')})});
  }
  var gKes=null;
  function golge(){if(gKes===kes)return;gKes=kes;gl.bindFramebuffer(36160,fb);gl.viewport(0,0,GB,GB);gl.clearDepth(1);gl.clear(256);gl.enable(2929);gl.disable(2884);gl.enable(32823);gl.polygonOffset(1.5,2);
    gl.useProgram(gpr.p);gl.uniformMatrix4fv(gpr.u.M,false,SM);gl.uniform1f(gpr.u.k,kes);gl.bindVertexArray(parca[0].va);gl.drawElements(4,parca[0].n,5125,0);gl.disable(32823);gl.bindFramebuffer(36160,null)}
  function ciz(){
    var w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(!W||!H)return;
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    golge();
    var en=W/H,u=uzak*Math.max(1,1.5/en),ce=Math.cos(egim),e=[hx+Math.sin(don)*ce*u,hy+Math.sin(egim)*u,hz+Math.cos(don)*ce*u];
    var M=carp(pers(.62,en,2,400),bak(e,[hx,hy,hz]));
    gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(16640);gl.enable(2929);gl.useProgram(pr.p);
    gl.uniformMatrix4fv(pr.u.M,false,M);gl.uniformMatrix4fv(pr.u.S,false,SM);gl.uniform3fv(pr.u.g,G);gl.uniform3fv(pr.u.e,e);gl.uniform1f(pr.u.k,kes);gl.uniform1f(pr.u.ust,6.9);gl.uniform1i(pr.u.d,0);
    gl.activeTexture(33984);gl.bindTexture(3553,gdoku);
    gl.bindVertexArray(parca[0].va);gl.disable(3042);gl.drawElements(4,parca[0].n,5125,0);
    gl.enable(3042);gl.blendFuncSeparate(770,771,1,771);gl.depthMask(false);gl.bindVertexArray(parca[1].va);gl.drawElements(4,parca[1].n,5125,0);gl.depthMask(true);
  }
  // Ekran hızından bağımsız: yaklaşma süreye bağlı, en çok ~60 çizim/sn; ekranda değilken durur.
  function dongu(t){
    requestAnimationFrame(dongu);if(!gorunur)return;var dt=Math.min(.1,(t-son)/1000);if(dt<.0155)return;son=t;
    if(!dokundu&&!az)hYon+=dt*.16;
    var k=1-Math.exp(-dt*9),fark=Math.abs(hYon-don)+Math.abs(hEgim-egim)+Math.abs(hUzak-uzak)*.02+Math.abs(hKes-kes)*.05;
    if(fark<1e-4&&!kirli)return;kirli=false;
    don+=(hYon-don)*k;egim+=(hEgim-egim)*k;uzak+=(hUzak-uzak)*k;kes+=(hKes-kes)*(1-Math.exp(-dt*5));if(Math.abs(hKes-kes)<.004)kes=hKes;ciz();
  }
  var kis=function(x,a,b){return Math.max(a,Math.min(b,x))},parmak={};
  cv.addEventListener('pointerdown',function(e){parmak[e.pointerId]=[e.clientX,e.clientY];dokundu=true;try{cv.setPointerCapture(e.pointerId)}catch(x){}mk.classList.add('tutuldu')});
  cv.addEventListener('pointermove',function(e){var p=parmak[e.pointerId];if(!p)return;var ids=Object.keys(parmak);
    if(ids.length===2){var o=parmak[ids[0]==e.pointerId?ids[1]:ids[0]],a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(b>0)hUzak=kis(hUzak*a/b,22,110)}
    else{hYon-=(e.clientX-p[0])*.0065;hEgim=kis(hEgim+(e.clientY-p[1])*.005,.08,1.45)}
    parmak[e.pointerId]=[e.clientX,e.clientY]});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(o){cv.addEventListener(o,function(e){delete parmak[e.pointerId]})});
  cv.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();dokundu=true;hUzak=kis(hUzak*Math.exp(e.deltaY*.01),22,110)},{passive:false});
  cv.addEventListener('keydown',function(e){var t={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!t)return;e.preventDefault();dokundu=true;hYon+=t[0];hEgim=kis(hEgim+t[1],.08,1.45)});
  [].forEach.call(mk.querySelectorAll('[data-kat]'),function(b){b.addEventListener('click',function(){
    hKes=KAT[b.dataset.kat];[].forEach.call(mk.querySelectorAll('[data-kat]'),function(x){x.setAttribute('aria-pressed',String(x===b))});
    var ic=b.dataset.kat!=='butun';hEgim=ic?.98:.46;hUzak=ic?46:72})});
  [].forEach.call(mk.querySelectorAll('[data-yakin]'),function(b){b.addEventListener('click',function(){dokundu=true;hUzak=kis(hUzak*(+b.dataset.yakin),22,110)})});
  addEventListener('resize',function(){kirli=true});

  function baslat(){
    fetch(mk.getAttribute('data-model')).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(yukle).catch(function(h){
      durum.textContent=mk.getAttribute('data-hata');mk.classList.add('dustu');if(window.console)console.error('model: '+h)});
  }
  if('IntersectionObserver' in window){
    var ilk=new IntersectionObserver(function(l){if(l[0].isIntersecting){ilk.disconnect();baslat()}},{rootMargin:'600px'});ilk.observe(mk);
    new IntersectionObserver(function(l){gorunur=l[0].isIntersecting;kirli=true}).observe(mk);
  }else baslat();
  window.__model={kat:function(a){mk.querySelector('[data-kat='+a+']').click()},yon:function(y,e,u){dokundu=true;hYon=don=y;if(e!=null)hEgim=egim=e;if(u)hUzak=uzak=u;kirli=true}};
})();
