/* Gift Cards: portada nueva + ofertas con estilo de tarjeta (monto grande y precio abajo) */
(function(){
var css=[
'html:not(#x):not(#y) .diamonds-grid:not(#contenedor-grid-paquetes){display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:10px!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k]{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;min-height:92px!important;padding:12px 6px 10px!important;border:1px solid rgba(255,255,255,.1)!important;border-radius:16px!important;filter:none!important;overflow:hidden;background:linear-gradient(180deg,#1b2030 0%,#0b0e17 100%)!important;box-shadow:inset 0 -14px 18px -12px rgba(45,123,255,.35),0 4px 12px rgba(0,0,0,.4)!important;clip-path:polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,0 100%);transition:transform .15s ease,background .2s}',
'html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k]::before,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k]::after{display:none!important}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .diamond-img-render,.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-shine{display:none!important}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-info{display:flex!important;flex-direction:column!important;align-items:center!important;gap:1px!important;width:100%;padding:0!important}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-qty{font-size:30px!important;font-weight:800!important;line-height:1.05!important;color:#eef3ff!important;background:linear-gradient(180deg,#fff 0%,#e3ebfa 42%,#7f8eac 52%,#dfe8f8 78%,#fff 100%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.7)) drop-shadow(0 0 8px rgba(80,150,255,.35));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:.01em}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-unit{font-size:12px!important;font-weight:700!important;color:rgba(255,255,255,.6)!important;letter-spacing:.03em}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-unit:empty{display:none!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-unit::before,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-unit::after,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-info::before,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .dc-info::after{display:none!important;content:none!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .diamond-price{background:none!important;clip-path:none!important;padding:0!important;margin-top:6px!important;font-size:13px!important;font-weight:800!important;color:rgba(255,255,255,.58)!important;box-shadow:none!important;min-height:0!important;height:auto!important;width:auto!important;display:flex!important;align-items:center;gap:4px}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .diamond-price .lt-coin{width:13px!important;height:13px!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].selected,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].active,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].sel{background:linear-gradient(180deg,#2f86ff 0%,#1559e6 100%)!important;border-color:rgba(255,255,255,.35)!important;box-shadow:0 8px 22px rgba(30,100,255,.45)!important}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].selected .diamond-price,.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].active .diamond-price,.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].sel .diamond-price{color:rgba(255,255,255,.92)!important}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].selected::before,.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].active::before,.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].sel::before{content:"";display:block!important;position:absolute;top:7px;right:20px;width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.28) url("data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27/%3E%3C/svg%3E") center/12px no-repeat}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].agotado,.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k].off{opacity:.45;filter:grayscale(1)!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .diamond-price span:last-child::after,html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .diamond-price:not(:has(span))::after{content:" ORO LT";margin-left:3px}',
'.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k] .diamond-price{white-space:nowrap!important;font-size:12.5px!important}',
'.lg-card .lg-img img{object-position:center 32%!important;object-fit:cover!important;width:100%!important;height:100%!important}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var PORT={roblox:'x/gc-roblox.webp',google:'x/gc-gplay.webp','google play':'x/gc-gplay.webp'};
function portadas(){
 try{document.querySelectorAll('.lg-card .lg-img img').forEach(function(im){
  var k=String(im.getAttribute('alt')||'').trim().toLowerCase();var u=PORT[k];
  if(u&&im.getAttribute('data-ltg')!==u){im.setAttribute('data-ltg',u);im.src=u}
 })}catch(e){}
}
var t=null;function ag(){if(t)return;t=setTimeout(function(){t=null;portadas()},80)}
function init(){portadas();try{new MutationObserver(ag).observe(document.body,{childList:true,subtree:true})}catch(e){setInterval(portadas,1500)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
