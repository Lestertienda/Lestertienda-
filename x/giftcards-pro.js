/* Gift Cards: portadas de la lista + ofertas de Roblox con el mismo estilo que Google Play */
(function(){
var G='html:not(#x):not(#y):not(#z) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card.gp-t';
var css=[
'html:not(#x):not(#y) .diamonds-grid:not(#contenedor-grid-paquetes):has(.gp-t){display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:10px!important}',
G+'{position:relative!important;display:block!important;min-height:0!important;height:auto!important;width:auto!important;padding:12px 4px 10px!important;margin:0!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:16px!important;text-align:center!important;overflow:hidden!important;filter:none!important;transform:none;background:linear-gradient(180deg,#232b40 0%,#0d111c 55%,#080b13 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -16px 20px -12px rgba(45,123,255,.55),0 6px 14px rgba(0,0,0,.5)!important;clip-path:polygon(0 0,calc(100% - 15px) 0,100% 15px,100% 100%,0 100%)!important}',
G+'::before{content:""!important;display:block!important;position:absolute!important;left:0!important;right:0!important;top:0!important;bottom:auto!important;height:46%!important;width:auto!important;background:linear-gradient(180deg,rgba(255,255,255,.1),transparent)!important;border:0!important;clip-path:none!important;pointer-events:none}',
G+'::after{display:none!important;content:none!important}',
G+'>*:not(.gp-n):not(.gp-u):not(.gp-p){display:none!important}',
G+':active{transform:scale(.96)}',
G+'.gp-n{display:inline-flex!important}',
G+'.gp-u,'+G+'.gp-p{display:block!important}',
G+'.gp-p{display:flex!important}',
G+'.selected,'+G+'.active,'+G+'.sel{background:linear-gradient(180deg,#3b92ff 0%,#1a5cf0 100%)!important;border-color:rgba(255,255,255,.45)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 22px rgba(30,100,255,.5)!important}',
G+'.selected .gp-p,'+G+'.selected .gp-u,'+G+'.active .gp-p,'+G+'.active .gp-u{color:#fff!important}',
G+'.selected::after,'+G+'.active::after{display:block!important;content:""!important;position:absolute!important;top:6px;right:18px;left:auto!important;bottom:auto!important;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.3) url("data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27/%3E%3C/svg%3E") center/11px no-repeat!important;clip-path:none!important;box-shadow:none!important;border:0!important}',
G+'.agotado,'+G+'.off{opacity:.45;filter:grayscale(1)!important}',
'.lg-card .lg-img img{object-position:center 35%!important;object-fit:cover!important;width:100%!important;height:100%!important}',
'html:not(#x):not(#y) .diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k]:not(.gp-t){visibility:hidden!important}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var PORT={roblox:'x/gl-roblox.webp',google:'x/gl-gplay.webp','google play':'x/gl-gplay.webp'};
function portadas(){
 try{document.querySelectorAll('.lg-card .lg-img img').forEach(function(im){
  var k=String(im.getAttribute('alt')||'').trim().toLowerCase();var u=PORT[k];
  if(u&&im.getAttribute('data-ltg')!==u){im.setAttribute('data-ltg',u);im.src=u}
 })}catch(e){}
}
var COIN='<img src="x/coin-lt.webp" alt="" style="width:18px;height:18px;object-fit:contain;flex-shrink:0;display:inline-block">';
function tiles(){
 try{document.querySelectorAll('.diamonds-grid:not(#contenedor-grid-paquetes) .diamond-card[data-k]').forEach(function(c){
  if(c.querySelector('.gp-n')&&!c.querySelector('.dc-qty'))return;
  var q=c.querySelector('.dc-qty'),u=c.querySelector('.dc-unit'),p=c.querySelector('.diamond-price');
  if(!q||!p)return;
  var qt=q.textContent.trim(),ut=u?u.textContent.trim():'',m=(p.textContent.match(/\d+(?:[.,]\d+)?/)||[''])[0];
  if(!qt||!m)return;
  c.classList.add('gp-t');
  var h=document.createElement('div');h.className='gp-n';h.textContent=qt;
  var un=document.createElement('div');un.className='gp-u';un.textContent=ut;
  var pr=document.createElement('div');pr.className='gp-p';pr.innerHTML=COIN+'<span>'+m+' ORO LT</span>';
  c.innerHTML='';c.appendChild(h);c.appendChild(un);c.appendChild(pr);
 })}catch(e){}
}
var t=null;function ag(){tiles();if(t)return;t=setTimeout(function(){t=null;portadas()},120)}
function init(){portadas();tiles();try{new MutationObserver(ag).observe(document.body,{childList:true,subtree:true})}catch(e){setInterval(function(){portadas();tiles()},1500)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
