/* Fotos del salón: avance de cámara con profundidad (lo cercano pasa rápido, el fondo avanza lento).
   Una a la vez: con el mouse encima, o al tocarla en el celular. Al salir vuelve a su posición.
   Sin WebGL2 o con "reducir movimiento" quedan las fotos fijas. */
(function(){
var box=document.querySelector('.salonpics');
if(!box||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var T=11,actual=null;
/* punto hacia donde camina la cámara y cuánto avanza */
var CFG=[[.60,.47,.54],[.40,.40,.57],[.49,.46,.50],[.485,.57,.36]];
var VS='#version 300 es\nin vec2 p;out vec2 o;void main(){o=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var FS='#version 300 es\nprecision highp float;in vec2 o;out vec4 c;uniform sampler2D img,dep;uniform vec2 f,m,crop;uniform vec4 a;'
+'vec2 at(vec2 q,float d,float pan){vec2 F=mix(f,vec2(.5),pan);vec2 s=f+(q-F)*(1.-d);for(int i=0;i<8;i++){float n=texture(dep,clamp(s,0.,1.)).r;vec2 t=f+(q-F)*max(.1,1.-d*(1.+.34*n))+m*(n-.25);s=mix(s,t,.8);}return clamp(s,.002,.998);}'
+'vec3 ph(vec2 s){return texture(img,(s-.5)*crop+.5).rgb;}'
+'vec3 shot(vec4 k){vec3 r=vec3(0.);float w=0.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);int n=k.y>.002?6:1;for(int i=0;i<n;i++){float e=n==1?0.:(float(i)+j)/float(n)-.5;r+=ph(at(o,max(0.,k.x+e*k.y),k.z));w+=1.;}return r/w;}'
+'void main(){vec3 r=shot(a);float v=distance(o,vec2(.5));r*=1.-smoothstep(.35,.8,v)*(.37*a.z+min(.4,a.y*4.));c=vec4(r,1.);}';
function ease(t){ /* de 0 a 1: aceleración fuerte y luego avance lento y sostenido */
  var x=Math.min(1,Math.max(0,t/1.7)),s=x*x*x*(x*(6*x-15)+10);
  return .56*s+.44*Math.min(1,Math.max(0,t-.4)/(T-.4));
}
function inversa(v){var a=0,b=T;for(var k=0;k<24;k++){var m=(a+b)/2;if(ease(m)<v)a=m;else b=m}return a}
function scene(fig,i){
  var im=fig.querySelector('img'),cf=CFG[i];if(!im||!cf)return;
  var cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:false,alpha:false});if(!gl)return;
  cv.setAttribute('aria-hidden','true');
  var dp=new Image(),pr,U={},ready=false,on=false,raf=0,t0=0,e=0,e0=0,ant=0,mx=0,my=0,tx=0,ty=0;
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)}
  function tex(n,el,mip){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,el);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D)}
  function init(){
    pr=gl.createProgram();sh(gl.VERTEX_SHADER,VS);sh(gl.FRAGMENT_SHADER,FS);gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn('salon',gl.getProgramInfoLog(pr));return}
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    ['img','dep','f','m','crop','a'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
    tex(0,im,true);tex(1,dp,false);gl.uniform1i(U.img,0);gl.uniform1i(U.dep,1);gl.uniform2f(U.f,cf[0],cf[1]);
    var r=im.naturalWidth/im.naturalHeight/.75;gl.uniform2f(U.crop,r>1?1/r:1,r<1?r:1);
    ready=true;if(on)arrancar();
  }
  function draw(now){
    raf=0;var t=(now-t0)/1000,dt=Math.max(.004,(now-ant)/1000),x;ant=now;var p=e;
    if(on)e=ease(t);else{x=Math.min(1,Math.max(0,t/1.1));e=e0*(1-x*x*(3-2*x));if(x>=1)e=0}
    var q=Math.min(1.5,window.devicePixelRatio||1),w=Math.round(fig.clientWidth*q),h=Math.round(fig.clientHeight*q);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
    mx+=(tx-mx)*.06;my+=(ty-my)*.06;var k=Math.min(1,e*4);
    gl.uniform2f(U.m,k*(mx*.07+Math.sin(now/1900+i)*.010),k*(my*.05+Math.sin(now/1300+i*2)*.006));
    gl.uniform4f(U.a,e*cf[2],Math.min(.08,Math.abs(e-p)*cf[2]/dt*.068),e*.75,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(!cv.parentNode)fig.appendChild(cv);
    if(on||e>0)raf=requestAnimationFrame(draw);
  }
  function arrancar(){if(!ready)return;t0=performance.now()-inversa(e)*1000;ant=performance.now();if(!raf)raf=requestAnimationFrame(draw)}
  function entrar(){if(on)return;if(actual)actual();actual=salir;on=true;arrancar()}
  function salir(){if(!on)return;on=false;if(actual===salir)actual=null;tx=ty=0;e0=e;t0=ant=performance.now();if(ready&&!raf)raf=requestAnimationFrame(draw)}
  cv.addEventListener('webglcontextlost',function(){ready=false;cancelAnimationFrame(raf);raf=0;if(cv.parentNode)cv.remove()});
  fig.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=fig.getBoundingClientRect();tx=.5-(e.clientX-r.left)/r.width;ty=.5-(e.clientY-r.top)/r.height});
  fig.addEventListener('pointerenter',function(ev){if(ev.pointerType==='mouse')entrar()});
  fig.addEventListener('pointerleave',function(ev){if(ev.pointerType==='mouse')salir()});
  fig.addEventListener('click',function(ev){if(ev.pointerType!=='mouse'){if(on)salir();else entrar()}});
  new IntersectionObserver(function(es){if(!es[es.length-1].isIntersecting)salir()}).observe(fig);
  var once=new IntersectionObserver(function(es){if(!es.some(function(e){return e.isIntersecting}))return;once.disconnect();
    im.loading='eager';dp.src=im.currentSrc.replace?im.src.replace('.jpg','-d.png'):'';
    Promise.all([im.decode(),dp.decode()]).then(init).catch(function(){})},{rootMargin:'500px'});once.observe(fig);
}
[].forEach.call(box.querySelectorAll('.sp'),scene);
})();
