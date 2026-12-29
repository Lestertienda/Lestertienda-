/* Pase de nivel (Free Fire): botón propio junto a Diamantes / Ofertas extras */
(function(){
var PASES=[[111,6,0.30],[112,10,0.47],[113,15,0.47],[114,20,0.47],[115,25,0.47],[116,30,0.79]];
var css='#ff-tabs{display:flex;flex-wrap:nowrap;gap:8px}#ff-tabs button{flex:1 1 auto;min-width:0;white-space:nowrap;padding-left:12px!important;padding-right:12px!important}'+
'#contenedor-grid-paquetes[data-tab=p] .diamond-card:not([data-g=p]){display:none!important}'+
'#contenedor-grid-paquetes[data-tab=d] .diamond-card[data-g=p],#contenedor-grid-paquetes[data-tab=e] .diamond-card[data-g=p]{display:none!important}'+
'#contenedor-grid-paquetes .diamond-card[data-g=p] .diamond-img-render img{transform:scale(1.35);filter:drop-shadow(0 4px 10px rgba(45,123,255,.45))!important}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function addTab(){
 var t=document.getElementById('ff-tabs');if(!t||t.querySelector('[data-t=p]'))return;
 var b=document.createElement('button');b.type='button';b.setAttribute('data-t','p');b.setAttribute('onclick',"ltFFTab('p')");
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg>Pase de nivel';
 t.appendChild(b);
}
function addPases(){
 try{
  if(typeof tiendaConfig==='undefined'||!tiendaConfig)return false;
  var L=tiendaConfig.paquetesDiamantes;if(!Array.isArray(L))return false;
  var cambio=false;
  PASES.forEach(function(p){
   if(L.some(function(x){return Number(x.id)===p[0]}))return;
   L.push({id:p[0],nombre:'Pase de nivel '+p[1],diamantesNum:0,precioUsdt:p[2],precioSaldo:Math.round(p[2]*325),textoDetalle:'Nivel '+p[1],unidad:'Pase de nivel',imagen:'x/pase-n'+p[1]+'.webp',extra:true,pase:true});cambio=true;
  });
  /* las que ya existen sin foto (guardadas por el CEO) reciben su imagen */
  L.forEach(function(x){if(x.pase&&(!x.imagen||!String(x.imagen).trim())){x.imagen='x/pase-n'+String(x.nombre).replace(/\D+/g,'')+'.webp';cambio=true}});
  return cambio;
 }catch(e){return false}
}
function marcar(){
 var g=document.getElementById('contenedor-grid-paquetes');if(!g)return;
 g.querySelectorAll('.diamond-card').forEach(function(c){var im=c.querySelector('img');if(im&&/^Pase de nivel/i.test(im.getAttribute('alt')||'')&&c.getAttribute('data-g')!=='p')c.setAttribute('data-g','p')});
}
function tick(){
 addTab();
 if(addPases()){try{renderizarPaquetesTienda()}catch(e){}}
 marcar();
}
var mo=null;
function obs(){var g=document.getElementById('contenedor-grid-paquetes');if(!g||mo)return;mo=new MutationObserver(function(){marcar()});mo.observe(g,{childList:true})}
function init(){tick();obs();var n=0,iv=setInterval(function(){tick();obs();if(++n>40)clearInterval(iv)},500);setInterval(tick,4000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
