/* Lester Tienda: arreglos finales (animaciones al deslizar, brillos con animaciones apagadas, tarjeta de perfil, fluidez). */
(function(){
var A=':not(#a):not(#b):not(#c):not(#d)';
var c=document.createElement('style');c.id='lt-arreglos';
c.textContent=
/* las animaciones siguen andando mientras se desliza el dedo */
'html'+A+' body.lt-pausa *,html'+A+' body.lt-pausa *::before,html'+A+' body.lt-pausa *::after,html'+A+' body.lt-scroll *,html'+A+' body.lt-scroll *::before,html'+A+' body.lt-scroll *::after,html.lt-sc'+A+' *,html.lt-sc'+A+' *::before,html.lt-sc'+A+' *::after{animation-play-state:running!important}'+
/* animaciones apagadas: los brillos que corrían se quitan, no se quedan a medias */
'html.lt-quieto'+A+' [data-ltp~="before"]::before{display:none!important}html.lt-quieto'+A+' [data-ltp~="after"]::after{display:none!important}'+
'html.lt-quieto'+A+' .nx-panel::after,html.lt-quieto'+A+' .lt-vis::after,html.lt-quieto'+A+' .dc-shine::before,html.lt-quieto'+A+' .op2-btn::after{display:none!important}'+
/* tarjeta de perfil: fondo de hexágonos como la del Wallet */
':root:not([data-theme="light"])'+A+' .nx-card::after{display:block!important;content:"";position:absolute;inset:auto;right:-10px;top:0;width:72%;height:66%;opacity:.6;z-index:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%2362a0ff\' stroke-opacity=\'.3\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 60%);mask-image:linear-gradient(90deg,transparent,#000 60%)}'+
/* comprar ORO LT: una sola barra de volver y tarjeta con hexágonos */
'#seccion-wallet.lw-buy .lw-top2{display:none!important}'+
'#seccion-wallet.lw-buy #lw-back{margin-bottom:12px}'+
':root:not([data-theme="light"])'+A+' #lt-wallet .lw-card{position:relative;overflow:hidden;isolation:isolate}'+
':root:not([data-theme="light"])'+A+' #lt-wallet .lw-card::before{content:"";position:absolute;right:-10px;top:0;width:72%;height:70%;opacity:.6;z-index:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%2362a0ff\' stroke-opacity=\'.3\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 60%);mask-image:linear-gradient(90deg,transparent,#000 60%)}'+
'#lt-wallet .lw-card>*{position:relative;z-index:1}'+
/* historial: hexágonos de fondo en las tarjetas */
':root:not([data-theme="light"])'+A+' .order-card-pro{position:relative;overflow:hidden;isolation:isolate}'+
':root:not([data-theme="light"])'+A+' .order-card-pro::after{content:"";position:absolute;right:-10px;top:0;width:70%;height:100%;opacity:.55;z-index:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%2362a0ff\' stroke-opacity=\'.3\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
':root:not([data-theme="light"])'+A+' .order-card-pro>*{position:relative;z-index:1}'+
/* modo claro: botones Recargas/Depósito, contadores y comprobante */
':root[data-theme="light"]'+A+' .pd-switch{background:#fff!important;border:1px solid #cfdcf3!important;box-shadow:0 4px 12px -6px rgba(36,87,255,.3)!important}'+
':root[data-theme="light"]'+A+' .pd-seg{background:transparent!important;color:#27365e!important;border-color:transparent!important;box-shadow:none!important}'+
':root[data-theme="light"]'+A+' .pd-seg svg{fill:#27365e!important}'+
':root[data-theme="light"]'+A+' .pd-seg.activo{background:linear-gradient(180deg,#3d86ff,#1d5ee0)!important;color:#fff!important;box-shadow:0 6px 14px -6px rgba(29,94,224,.6)!important}'+
':root[data-theme="light"]'+A+' .pd-seg.activo svg{fill:#fff!important}'+
':root[data-theme="light"]'+A+' #stat-total-depositado-saldo,:root[data-theme="light"]'+A+' #panel-ordenes-depositos h3,:root[data-theme="light"]'+A+' #panel-ordenes-compras h3{color:#0b1530!important;-webkit-text-fill-color:#0b1530!important;background:none!important;text-shadow:none!important;filter:none!important}'+
':root[data-theme="light"]'+A+' :has(>#stat-total-depositado-saldo)>:not(#stat-total-depositado-saldo):not(img):not(svg){color:#53638a!important;-webkit-text-fill-color:#53638a!important}'+
':root[data-theme="light"]'+A+' .up-tk .up-usr b,:root[data-theme="light"]'+A+' .up-tk .up-tot b{color:#fff!important;-webkit-text-fill-color:#fff!important}'+
/* tarjeta EN VIVO: hexágonos */
':root:not([data-theme="light"])'+A+' .live-history-card,:root:not([data-theme="light"])'+A+' .invite-banner{isolation:isolate}'+
':root:not([data-theme="light"])'+A+' .live-history-card>.lt-hx,:root:not([data-theme="light"])'+A+' .invite-banner>.lt-hx{position:absolute;right:-10px;top:0;width:75%;height:100%;opacity:.6;z-index:1;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%2362a0ff\' stroke-opacity=\'.32\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 65%);mask-image:linear-gradient(90deg,transparent,#000 65%)}'+
/* modo claro: hexágonos azules suaves en las mismas tarjetas */
':root[data-theme="light"]'+A+':not(#e):not(#f):not(#g):not(#h):not(#i) .nx-card::after{display:block!important;content:"";position:absolute;inset:auto;right:-10px;top:0;width:72%;height:66%;opacity:.8;z-index:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%232f6bff\' stroke-opacity=\'.26\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 60%);mask-image:linear-gradient(90deg,transparent,#000 60%)}'+
':root[data-theme="light"]'+A+' #lt-wallet .lw-card{position:relative;overflow:hidden;isolation:isolate}'+
':root[data-theme="light"]'+A+' #lt-wallet .lw-card::before{content:"";position:absolute;right:-10px;top:0;width:72%;height:70%;opacity:.8;z-index:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%232f6bff\' stroke-opacity=\'.26\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 60%);mask-image:linear-gradient(90deg,transparent,#000 60%)}'+
':root[data-theme="light"]'+A+' .order-card-pro{position:relative;overflow:hidden;isolation:isolate}'+
':root[data-theme="light"]'+A+' .order-card-pro::after{content:"";position:absolute;right:-10px;top:0;width:70%;height:100%;opacity:.7;z-index:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%232f6bff\' stroke-opacity=\'.26\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
':root[data-theme="light"]'+A+' .order-card-pro>*{position:relative;z-index:1}'+
':root[data-theme="light"]'+A+' .live-history-card,:root[data-theme="light"]'+A+'  .invite-banner{isolation:isolate}'+
':root[data-theme="light"]'+A+' .live-history-card>.lt-hx,:root[data-theme="light"]'+A+'  .invite-banner>.lt-hx{position:absolute;right:-10px;top:0;width:75%;height:100%;opacity:.8;z-index:1;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%232f6bff\' stroke-opacity=\'.26\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 65%);mask-image:linear-gradient(90deg,transparent,#000 65%)}'+
/* ID de jugador: claro = letras negras; oscuro = fondo negro y letras blancas */
':root[data-theme="light"]'+A+' .lt-idcard input,:root[data-theme="light"]'+A+'  #player-id-input{color:#0b1530!important;-webkit-text-fill-color:#0b1530!important;background:transparent!important;caret-color:#0b1530}'+
':root[data-theme="light"]'+A+' .lt-idcard input::placeholder{color:#7b8aaa!important;-webkit-text-fill-color:#7b8aaa!important}'+
':root:not([data-theme="light"])'+A+' .lt-idcard,:root:not([data-theme="light"])'+A+' .lt-idcard input,:root:not([data-theme="light"])'+A+' #player-id-input{background:#060a14!important;color:#fff!important;-webkit-text-fill-color:#fff!important;caret-color:#fff}'+
':root:not([data-theme="light"])'+A+' .lt-idcard input::placeholder{color:#7f8db0!important;-webkit-text-fill-color:#7f8db0!important}'+
/* transferir: opción elegida en azul también en oscuro, y @ en el usuario */
'html'+A+':not(#e):not(#f) .lw-chips button.on{background:linear-gradient(160deg,#3f8bff,#1049d8)!important;box-shadow:0 8px 18px -8px rgba(30,100,255,.7)}'+
'html'+A+':not(#e):not(#f) .lw-chips button.on b{color:#fff!important}html'+A+':not(#e):not(#f) .lw-chips button.on small{color:#cfe2ff!important}'+
'#sub-transferir .lt-atw{position:relative}#sub-transferir .lt-atw .lt-at{position:absolute;left:12px;bottom:11px;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font:900 1rem system-ui,sans-serif;color:#fff;background:linear-gradient(180deg,#4d8dff,#2459e0);box-shadow:0 5px 12px -5px rgba(36,89,224,.8),inset 0 1px 0 rgba(255,255,255,.35);pointer-events:none}'+
'#sub-transferir .lt-atw input{padding-left:54px!important}'+
/* fluidez: el fondo fijo en su propia capa */
'html::before{will-change:transform;transform:translateZ(0);backface-visibility:hidden}'+
'.bottom-nav,header.navbar{transform:translateZ(0);backface-visibility:hidden}';
document.head.appendChild(c);
/* marca los brillos de ::before/::after que se mueven, para poder quitarlos al apagar animaciones */
function marca(){try{var R=document.documentElement;if(R.classList.contains('lt-quieto')||!document.getAnimations)return;
 document.getAnimations().forEach(function(a){var e=a.effect,t=e&&e.target,ps=e&&e.pseudoElement;if(!t||!ps||!t.setAttribute)return;var k=ps==='::before'?'before':ps==='::after'?'after':'';if(!k)return;var v=t.getAttribute('data-ltp')||'';if((' '+v+' ').indexOf(' '+k+' ')<0)t.setAttribute('data-ltp',(v+' '+k).trim())})}catch(e){}}
setTimeout(marca,1500);setInterval(marca,3000);
document.addEventListener('click',function(){setTimeout(marca,700)},true);
})();

(function(){function t(){try{var b=document.querySelector('#lw-back .bk-t');if(b&&b.textContent!=='Comprar ORO LT'){b.textContent='Comprar ORO LT';var a=b.closest('button');if(a)a.setAttribute('aria-label','Volver · Comprar ORO LT')}}catch(e){}}setInterval(t,800);t()})();

(function(){function f(){try{document.querySelectorAll('.live-history-card,.invite-banner').forEach(function(c){if(!c.querySelector(':scope>.lt-hx')){var i=document.createElement('i');i.className='lt-hx';c.insertBefore(i,c.firstChild)}})}catch(e){}}f();setInterval(f,1500)})();

(function(){function f(){try{var r=document.getElementById('sub-transferir');if(!r)return;
 function lab(el,t){var l=el&&el.closest('.form-group');l=l&&l.querySelector(':scope>label');if(l&&l.textContent!==t)l.textContent=t}
 lab(document.getElementById('lw-sb'),'Monto a enviar');lab(document.getElementById('trans-msg'),'Mensaje (opcional)');lab(document.getElementById('trans-pass'),'Tu contraseña (confirmación)');
 var d=document.getElementById('trans-destino'),g=d&&d.closest('.form-group');if(g&&!g.classList.contains('lt-atw')){g.classList.add('lt-atw');var a=document.createElement('span');a.className='lt-at';a.textContent='@';g.appendChild(a)}}catch(e){}}
f();setInterval(f,700)})();
