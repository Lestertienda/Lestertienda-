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
/* brillos quietos: si un brillo diagonal no se está moviendo, se quita para que no quede pegado a medias */
'[data-ltsh~="before"]::before{display:none!important}[data-ltsh~="after"]::after{display:none!important}'+
'html.lt-quieto'+A+' .lw-m::before{display:none!important}'+
/* perfil: Mi cuenta y Seguridad en el mismo gris azul de las demás */
':root:not([data-theme="light"])'+A+':not(#e) #seccion-perfil .menu-list{background:linear-gradient(180deg,#121c38,#0b1329)!important;border:1px solid rgba(110,160,255,.22)!important;box-shadow:0 12px 26px -14px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.07)!important}'+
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

(function(){var SEL='.order-card-pro,.lw-m,.nx-panel,.menu-list,.sub-card,.lw-card,.invite-banner,.live-history-card,.rf2-hero,.up-tk,[class*="-card"],[class*="card-"]';
function f(){try{if(document.hidden)return;var q=document.documentElement.classList.contains('lt-quieto');
 document.querySelectorAll(SEL).forEach(function(e){if(!e.offsetParent)return;['before','after'].forEach(function(k){var c=getComputedStyle(e,'::'+k);if(c.content==='none'||c.position!=='absolute')return;var bg=c.backgroundImage;
  if(!/linear-gradient\((1[0-2][0-9]|[5-9][0-9]|-?[0-9]{1,2})deg/.test(bg)||bg.indexOf('rgba(255, 255, 255')<0||/svg/.test(bg))return;
  var mk=c.webkitMaskImage||c.maskImage;if(mk&&mk!=='none')return;
  var corre=c.animationName!=='none'&&c.animationPlayState==='running'&&!q;if(corre)return;
  var v=e.getAttribute('data-ltsh')||'';if((' '+v+' ').indexOf(' '+k+' ')<0)e.setAttribute('data-ltsh',(v+' '+k).trim())})})}catch(x){}}
function idle(){if(window.requestIdleCallback)requestIdleCallback(f,{timeout:3000});else f()}setInterval(idle,5000);setTimeout(idle,2500)})();
/* Perfil: etiquetas de estado en los botones */
(function(){var c=document.createElement('style');c.id='lt-pill-css';
c.textContent='.lt-pill{flex:0 0 auto;margin-left:auto;margin-right:2px;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;font:800 .64rem system-ui,sans-serif;white-space:nowrap;color:#9db4e8;background:rgba(80,130,255,.12);border:1px solid rgba(110,160,255,.3)}.lt-pill i{width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor}.lt-pill.ok{color:#37e892;background:rgba(47,227,138,.12);border-color:rgba(47,227,138,.4)}.lt-pill.of{color:#ffb74d;background:rgba(255,183,77,.1);border-color:rgba(255,183,77,.35)}.lt-pill.gd{color:#ffd23a;background:rgba(255,194,26,.1);border-color:rgba(255,194,26,.4)}.menu-row .mr-text{min-width:0}'+
':root[data-theme="light"] .lt-pill{color:#1d4fb8;background:#eaf1ff;border-color:#c4d6f7}:root[data-theme="light"] .lt-pill.ok{color:#0c8a4a;background:#e6f8ee;border-color:#9fdcb9}:root[data-theme="light"] .lt-pill.of{color:#a8600a;background:#fff3e0;border-color:#f0cf9c}:root[data-theme="light"] .lt-pill.gd{color:#9a6a00;background:#fff6d9;border-color:#ecc56a}';
document.head.appendChild(c);
function est(t){var u=typeof usuarioActual!=='undefined'?usuarioActual:null;
 if(/^Datos Personales/i.test(t))return u&&(u.verificado||u.emailVerificado)?['ok','Verificado']:null;
 if(/^Activar avisos|^Avisos/i.test(t)){var g=window.Notification&&Notification.permission==='granted';return g?['ok','Activados']:['of','Apagados']}
 if(/^Apariencia/i.test(t))return['',(document.documentElement.getAttribute('data-theme')==='light'?'Claro':'Oscuro')];
 if(/^Transferir/i.test(t))return u?['gd',(Number(u.balanceUSDT||0)).toFixed(2).replace(/\.00$/,'')+' Oro LT']:null;
 return null}
function f(){try{var s=document.getElementById('seccion-perfil');if(!s||!s.offsetParent)return;
 s.querySelectorAll('.menu-row').forEach(function(r){var t=r.querySelector('.mr-text');if(!t)return;var x=est((t.firstChild&&t.firstChild.textContent||t.textContent).trim());var p=r.querySelector(':scope>.lt-pill');
  if(!x){if(p)p.remove();return}
  if(!p){p=document.createElement('span');var a=r.querySelector('.mr-arrow');r.insertBefore(p,a)}
  var h='<i></i>'+x[1],cl='lt-pill '+x[0];if(p.className!==cl)p.className=cl;if(p.innerHTML!==h)p.innerHTML=h})}catch(e){}}
setInterval(f,1500);setTimeout(f,1200)})();

/* v16: Pase Elite hexagonos al lado + Navidad sin franja gris en pedidos */
(function(){var A=':not(#a):not(#b):not(#c):not(#d)';
var hx="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cg fill='none' stroke='%2362a0ff' stroke-opacity='.34' stroke-width='1'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16'/%3E%3C/g%3E%3C/svg%3E\")";
var c=document.createElement('style');c.id='lt-pase-hx';c.textContent=
'#lt-pase'+A+'::before{content:"";position:absolute;z-index:-1;right:0;top:0;width:68%;height:62%;pointer-events:none;background:'+hx+';opacity:.75;-webkit-mask-image:linear-gradient(270deg,#000 15%,transparent 95%),linear-gradient(180deg,#000 55%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(270deg,#000 15%,transparent 95%),linear-gradient(180deg,#000 55%,transparent);mask-composite:intersect}'+
'#lt-pase'+A+' .pz-rail{background-image:linear-gradient(rgba(0,0,0,0) 55%,rgba(60,110,255,.1))!important}'+
'html.lt-xmas'+A+' .order-card-pro::after,html.lt-xmas'+A+' .live-history-card::after{display:none!important;background:none!important}';
document.head.appendChild(c)})();

/* v17: notificaciones simples (pildora) en vez de tarjeta con foto */
(function(){var A=':not(#a):not(#b):not(#c):not(#d)',C='html body #lt-toasts'+A,T=C+' .lt-t';
var c=document.createElement('style');c.id='lt-toast-pill';c.textContent=
C+'{top:auto!important;bottom:calc(104px + env(safe-area-inset-bottom))!important;padding:0 14px!important;flex-direction:column-reverse!important;align-items:center!important}'+
T+'{width:auto!important;max-width:min(92%,420px)!important;min-height:0!important;padding:.62rem 1.15rem .62rem .7rem!important;gap:10px;border-radius:999px!important;background:rgba(14,22,44,.94)!important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(130,170,255,.24)!important;box-shadow:0 10px 30px rgba(0,0,0,.45)!important;filter:none!important;animation:ltPIn .3s cubic-bezier(.2,.9,.3,1.15) both!important}'+
'@keyframes ltPIn{from{transform:translateY(26px) scale(.96);opacity:0}to{transform:none;opacity:1}}'+
T+'.lt-drag{animation:none!important}'+
T+'.lt-pop{transform:translateY(30px) scale(.96)!important;opacity:0!important}'+
T+' b{display:none!important}'+
T+' .lt-tx{flex:1;min-width:0}'+
T+' span{font:600 .9rem/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif!important;color:#fff!important;text-align:left;max-height:4em}'+
T+'::before{content:"i";flex:0 0 22px;height:22px;border-radius:50%;display:grid;place-items:center;font:800 .78rem/1 system-ui,sans-serif;color:#fff;background:#3b82f6}'+
T+'[data-t="ok"]::before{content:"\\2713";background:#16c784}'+T+'[data-t="error"]::before{content:"!";background:#ff4d4d}'+T+'[data-t="warn"]::before{content:"!";background:#ffb300;color:#3a2a00}'+
'html[data-theme=light] body #lt-toasts'+A+' .lt-t,body.light-mode #lt-toasts'+A+' .lt-t{background:rgba(255,255,255,.97)!important;border-color:#c3d4f3!important;box-shadow:0 10px 28px rgba(36,87,255,.18)!important}'+
'html[data-theme=light] body #lt-toasts'+A+' .lt-t span,body.light-mode #lt-toasts'+A+' .lt-t span{color:#0d1830!important}';
document.head.appendChild(c)})();
