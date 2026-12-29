/* Pedidos: animación de la imagen según el estado */
(function(){
var css=['.order-card-pro.st-ok .order-thumb{animation:ltpBob 2.2s ease-in-out infinite;filter:drop-shadow(0 4px 8px rgba(45,123,255,.4))}',
'.order-card-pro.st-bad .order-thumb{filter:grayscale(1) brightness(.75)!important;opacity:.75;animation:none!important}',
'.ltp-w{position:relative;display:inline-flex;flex:none;line-height:0}',
'.ltp-w>.order-thumb:first-child{filter:grayscale(1) brightness(.8)}',
'.ltp-w>.ltp-c{position:absolute!important;left:0;top:0;animation:ltpWipe 2.2s ease-in-out infinite alternate}',
'@keyframes ltpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
'@keyframes ltpWipe{0%{clip-path:inset(0 100% 0 0)}100%{clip-path:inset(0 0 0 0)}}',
'@media (prefers-reduced-motion:reduce){.order-card-pro.st-ok .order-thumb,.ltp-w>.ltp-c{animation:none!important}}'].join('');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function fix(){
 try{
  document.querySelectorAll('.order-card-pro.st-pend .order-thumb:not([data-ltp])').forEach(function(img){
   if(img.parentNode&&img.parentNode.classList&&img.parentNode.classList.contains('ltp-w'))return;
   img.setAttribute('data-ltp','1');var w=document.createElement('span');w.className='ltp-w';
   img.parentNode.insertBefore(w,img);w.appendChild(img);
   var c=img.cloneNode(true);c.className='order-thumb ltp-c';c.removeAttribute('data-ltp');w.appendChild(c);
  });
  /* si una orden pasó de pendiente a otro estado, se quita el envoltorio */
  document.querySelectorAll('.order-card-pro:not(.st-pend) .ltp-w').forEach(function(w){var i=w.querySelector('.order-thumb:not(.ltp-c)');if(i){i.removeAttribute('data-ltp');w.parentNode.insertBefore(i,w)}w.remove()});
 }catch(e){}
}
var t=null;
function agenda(){if(t)return;t=setTimeout(function(){t=null;fix()},60)}
function init(){fix();try{new MutationObserver(agenda).observe(document.body,{childList:true,subtree:true})}catch(e){setInterval(fix,1500)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
