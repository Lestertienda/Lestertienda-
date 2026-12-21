/* Carga con forma del contenido al entrar a una sección. Solo visual. */
(function(){
var st=document.createElement('style');st.textContent=`
.lt-cargando{opacity:0!important;transition:none!important;animation:none!important;pointer-events:none}
#lt-sk{position:absolute;left:0;top:0;width:100%;height:0;z-index:40;pointer-events:none}
#lt-sk i{position:absolute;display:block;overflow:hidden;box-sizing:border-box;background:linear-gradient(100deg,#14285a 30%,#2f7bff 44%,#7ee7ff 50%,#7b5cff 57%,#14285a 70%) 0 0/100vw 100% fixed;animation:ltSk 1s linear infinite;box-shadow:0 0 14px rgba(60,140,255,.45)}
#lt-sk i.m{background:linear-gradient(180deg,#101c3d,#0a1126) padding-box,linear-gradient(100deg,#2458d8 30%,#8ff0ff 50%,#2458d8 70%) border-box;background-size:auto,100vw 100%;background-attachment:scroll,fixed;border:2px solid transparent;box-shadow:0 0 22px rgba(50,130,255,.4),inset 0 0 24px rgba(60,130,255,.18);animation:ltSkM 1s linear infinite}
@keyframes ltSk{from{background-position:-100vw 0}to{background-position:100vw 0}}
@keyframes ltSkM{from{background-position:0 0,-100vw 0}to{background-position:0 0,100vw 0}}
.lt-entra{animation:ltEntra .3s ease-out}@keyframes ltEntra{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;document.head.appendChild(st);
var MIN=550,MAX=3000,actual=null,sk=null,t0=0,timers=[];
function visible(e){return e.getClientRects().length>0}
function pon(x,y,w,h,rad,marco){var x2=Math.min(x+w,innerWidth-4);x=Math.max(x,4);w=x2-x;if(w<10||h<6)return;var i=document.createElement('i');if(marco)i.className='m';i.style.cssText='left:'+x+'px;top:'+(y+scrollY)+'px;width:'+w+'px;height:'+h+'px;border-radius:'+rad;sk.appendChild(i)}
function radio(cs){return parseFloat(cs.borderTopLeftRadius)?cs.borderTopLeftRadius:'10px'}
function tieneMarco(cs){return parseFloat(cs.borderTopWidth)>0||cs.backgroundImage!=='none'||!/rgba\(.*, 0\)|^transparent$/.test(cs.backgroundColor)}
/* texto: una barra del ancho real de cada línea */
function lineas(n){var g=document.createRange();g.selectNodeContents(n);[].forEach.call(g.getClientRects(),function(r){if(r.top<innerHeight&&r.bottom>0){var h=Math.min(r.height*.7,22);pon(r.left,r.top+(r.height-h)/2,r.width,h,'99px')}})}
function recorre(el,d){[].forEach.call(el.childNodes,function(c){if(sk.children.length>=80)return;
 if(c.nodeType===3){if(c.textContent.trim())lineas(c);return}if(c.nodeType!==1)return;
 var cs=getComputedStyle(c);if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed')return;
 var r=c.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0||r.left>innerWidth||r.right<0)return;
 /* los adornos flotantes (anillos, brillos) no se dibujan */
 if(cs.position==='absolute'&&!/^(IMG|BUTTON|I)$/.test(c.tagName)&&!c.textContent.trim())return;
 var icono=/^(IMG|svg|INPUT|SELECT|TEXTAREA|CANVAS)$/i.test(c.tagName)||(!c.children.length&&!c.textContent.trim()&&r.width>=14&&r.height>=8);
 if(icono){pon(r.left,r.top,r.width,r.height,radio(cs));return}
 var m=r.width>=14&&tieneMarco(cs);
 /* botón o ficha pequeña: una sola pieza */
 if(m&&r.height<=66){pon(r.left,r.top,r.width,r.height,radio(cs));return}
 if(m&&d<8)pon(r.left,r.top,r.width,r.height,radio(cs),true);
 recorre(c,d+1)})}
function dibuja(){if(!actual)return;if(!sk){sk=document.createElement('div');sk.id='lt-sk';document.body.appendChild(sk)}sk.textContent='';recorre(actual,0)}
function fin(){timers.forEach(clearTimeout);timers=[];if(sk){sk.remove();sk=null}if(actual){var a=actual;actual=null;a.classList.remove('lt-cargando');a.classList.add('lt-entra');setTimeout(function(){a.classList.remove('lt-entra')},300)}}
function listo(){if(!actual)return;var pend=[].some.call(actual.querySelectorAll('img'),function(i){var r=i.getBoundingClientRect();return !i.complete&&r.width&&r.top<innerHeight&&r.bottom>0});
 if(pend&&Date.now()-t0<MAX){timers.push(setTimeout(listo,120));return}fin()}
function empieza(sec){fin();actual=sec;t0=Date.now();sec.classList.add('lt-cargando');dibuja();timers.push(setTimeout(dibuja,60),setTimeout(dibuja,240),setTimeout(listo,MIN),setTimeout(fin,MAX+200))}
var antes=new WeakMap();
function revisa(){var nueva=null;[].forEach.call(document.querySelectorAll('.vista-sec'),function(s){var v=visible(s);if(v&&!antes.get(s)&&!/ceo/i.test(s.id))nueva=s;antes.set(s,v)});
 if(nueva)empieza(nueva);else if(actual&&!visible(actual))fin()}
function inicia(){var o=new MutationObserver(revisa);[].forEach.call(document.querySelectorAll('.vista-sec,#app-screen'),function(e){o.observe(e,{attributes:true,attributeFilter:['style','class']})});revisa()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inicia);else inicia();
/* la pantalla "Comprar" vive dentro de Wallet */
var w=null;document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#wx-main [data-a=buy],#seccion-wallet .lw-top2 button'))setTimeout(function(){var s=document.getElementById('seccion-wallet');if(s&&visible(s))empieza(s)},0)},true);
})();
