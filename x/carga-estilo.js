/* Carga con forma del contenido al entrar a una sección. Solo visual. */
(function(){
var st=document.createElement('style');st.textContent=`
.lt-cargando{opacity:0!important;pointer-events:none}
#lt-sk{position:absolute;left:0;top:0;width:100%;height:0;z-index:40;pointer-events:none}
#lt-sk i{position:absolute;display:block;box-sizing:border-box;background:#1a1e29}
#lt-sk i.m{background:#10131b;border:1px solid #1d222e}
:root[data-theme=light] #lt-sk i{background:#dfe4ee}:root[data-theme=light] #lt-sk i.m{background:#eef1f7;border-color:#e0e5ef}
`;document.head.appendChild(st);
var DURA=380,actual=null,sk=null,timers=[],vistas={};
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
function fin(){timers.forEach(clearTimeout);timers=[];if(sk){sk.remove();sk=null}if(actual){actual.classList.remove('lt-cargando');actual=null}}
/* cada sección carga solo la primera vez: así nunca se puede repetir sin parar */
function empieza(sec){var k=sec.id+(sec.classList.contains('wx-buy')?'-comprar':'');if(vistas[k])return;vistas[k]=1;fin();actual=sec;sec.classList.add('lt-cargando');dibuja();timers.push(setTimeout(dibuja,90),setTimeout(fin,DURA))}
var antes=new WeakMap();
function revisa(){var nueva=null;[].forEach.call(document.querySelectorAll('.vista-sec'),function(s){var v=visible(s);if(v&&!antes.get(s)&&!/ceo/i.test(s.id))nueva=s;antes.set(s,v)});
 if(nueva)empieza(nueva);else if(actual&&!visible(actual))fin()}
function inicia(){var o=new MutationObserver(revisa);[].forEach.call(document.querySelectorAll('.vista-sec,#app-screen'),function(e){o.observe(e,{attributes:true,attributeFilter:['style','class']})});revisa()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inicia);else inicia();
/* la pantalla "Comprar" vive dentro de Wallet */
var w=null;document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#wx-main [data-a=buy],#seccion-wallet .lw-top2 button'))setTimeout(function(){var s=document.getElementById('seccion-wallet');if(s&&visible(s))empieza(s)},0)},true);
})();
