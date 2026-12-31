/* Google Play (gift card): pantalla propia dentro de la app, igual de funcional que Roblox */
(function(){
var BASE='https://tienda.lester-tiendadiamantes.workers.dev';
function U(){try{return usuarioActual}catch(e){return null}}
function cab(){try{return cabecerasApi()}catch(e){return{'Content-Type':'application/json'}}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function av(t){try{aviso(t,'',2800)}catch(e){try{mostrarNotificacion(t)}catch(x){alert(t)}}}
function fm(n){return (Number(n)||0).toFixed(2)}
function saldo(){var u=U();return u?(u.balanceUSDT!==undefined?u.balanceUSDT:(u.balance||0)):0}
var COIN='<img src="x/coin-lt.webp" alt="" style="width:18px;height:18px;object-fit:contain;flex-shrink:0;display:inline-block">';
var css=[
'#seccion-googleplay,#seccion-googleplay *,#gp-res,#gp-res *,#gp-sh,#gp-sh *,.gp-t,.gp-t *{font-family:inherit!important}',
'#seccion-googleplay{padding-bottom:30px}',
'#seccion-googleplay .gp-tabs{display:flex;gap:8px;margin:12px 0}',
'#seccion-googleplay .gp-tabs button{flex:1;height:44px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:#0c111d;color:#fff;font-weight:800;font-size:15px}',
'#seccion-googleplay .gp-tabs button.on{background:linear-gradient(180deg,#3b92ff,#1759e8);border-color:rgba(255,255,255,.3);box-shadow:0 6px 18px rgba(30,100,255,.4)}',
'#seccion-googleplay .gp-reg{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:#0c111d;border:1px solid rgba(255,255,255,.12);font-weight:800;font-size:15px;width:100%;color:#fff;margin-bottom:6px}',
'#seccion-googleplay .gp-reg span:last-child{margin-left:auto;opacity:.6}',
'#seccion-googleplay .gp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
'.gp-t{position:relative;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:12px 4px 10px;text-align:center;color:#fff;overflow:hidden;background:linear-gradient(180deg,#232b40 0%,#0d111c 55%,#080b13 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -16px 20px -12px rgba(45,123,255,.55),0 6px 14px rgba(0,0,0,.5);clip-path:polygon(0 0,calc(100% - 15px) 0,100% 15px,100% 100%,0 100%);transition:transform .15s}',
'.gp-t::before{content:"";position:absolute;left:0;right:0;top:0;height:46%;background:linear-gradient(180deg,rgba(255,255,255,.1),transparent);pointer-events:none}',
'.gp-t:active{transform:scale(.96)}',
'.gp-n{display:inline-flex;align-items:flex-start;justify-content:center;font-weight:800;font-size:32px;line-height:1.05;background:linear-gradient(180deg,#fff 0%,#e3ebfa 40%,#7d8cab 52%,#dfe8f8 76%,#fff 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 2px rgba(0,0,0,.75)) drop-shadow(0 0 8px rgba(80,150,255,.35))}',
'.gp-n sup{font-size:.46em;margin:.1em .05em 0 0}',
'.gp-u{font-size:13px;font-weight:800;color:rgba(255,255,255,.6);margin-top:1px}',
'.gp-p{margin-top:7px;font-size:11.5px;font-weight:800;color:rgba(255,255,255,.68);display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap}',
'.gp-t.sel{background:linear-gradient(180deg,#3b92ff 0%,#1a5cf0 100%);border-color:rgba(255,255,255,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 22px rgba(30,100,255,.5)}',
'.gp-t.sel .gp-p,.gp-t.sel .gp-u{color:#fff}',
'.gp-t.sel::after{content:"";position:absolute;top:6px;right:18px;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.3) url("data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27/%3E%3C/svg%3E") center/11px no-repeat}',
'.gp-t.ag{opacity:.45;filter:grayscale(1)}',
'.gp-panel{margin-top:16px;padding:16px;border-radius:24px;background:#05070c;border:1px solid rgba(255,255,255,.16)}',
'.gp-pr{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;color:#fff}',
'.gp-pn{font-size:17px;font-weight:800}',
'.gp-ps{font-size:12.5px;font-weight:700;color:rgba(255,255,255,.5);margin-top:3px}',
'.gp-pp{font-size:17px;font-weight:800;white-space:nowrap}',
'.gp-panel .btn-main{width:100%;margin:0}',
'.gp-panel .btn-main[disabled]{opacity:.45}',
/* tarjetas con código */
'.gp-cd{border-radius:20px;overflow:hidden;background:#0a0e18;border:1px solid rgba(110,170,255,.3);margin-bottom:14px;box-shadow:0 8px 22px rgba(0,0,0,.45)}',
'.gp-cd-art{height:120px;background-size:cover;background-position:center}',
'.gp-cd-in{padding:12px 14px 4px;display:flex;justify-content:space-between;align-items:center;color:#fff}',
'.gp-cd-in b{font-size:16px}.gp-cd-in span{font-size:12px;opacity:.6;font-weight:700}',
'.gp-cw{position:relative;margin:8px 14px 14px;height:54px;border-radius:14px;background:linear-gradient(180deg,#1b2338,#0b0f1a);border:1px solid rgba(110,170,255,.45);overflow:hidden;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 14px}',
'.gp-code{font-size:17px;font-weight:800;letter-spacing:.07em;color:#fff;word-break:break-all;user-select:all;-webkit-user-select:all}',
'.gp-cp{border:0;border-radius:10px;background:#1c56e6;color:#fff;font-weight:800;font-size:12.5px;padding:9px 12px;flex-shrink:0;margin-left:8px}',
'.gp-sl{position:absolute;inset:0;display:flex;align-items:center;gap:10px;padding:0 16px;color:#fff;font-weight:800;font-size:13.5px;background:linear-gradient(90deg,#2f86ff,#1559e6);touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;z-index:2}',
'.gp-sl i{font-style:normal;font-size:22px;letter-spacing:-3px;animation:gpar 1.1s ease-in-out infinite}',
'@keyframes gpar{0%,100%{transform:translateX(0);opacity:.6}50%{transform:translateX(7px);opacity:1}}',
'.gp-wait{padding:12px 14px 16px;color:rgba(255,255,255,.75);font-weight:700;font-size:13.5px;display:flex;align-items:center;gap:10px}',
'.gp-wait .gp-ring{width:20px;height:20px;border-width:3px;margin:0}',
'.gp-ring{width:80px;height:80px;border-radius:50%;border:5px solid rgba(80,140,255,.2);border-top-color:#3b92ff;animation:gpsp 1s linear infinite;margin:0 auto 18px}',
'@keyframes gpsp{to{transform:rotate(360deg)}}',
'#gp-res{position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 0%,#12306b 0%,#05070d 60%);display:none;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;color:#fff;overflow-y:auto}',
'#gp-res.on{display:flex}',
'#gp-res h2{margin:0 0 8px;font-size:22px;font-weight:800}',
'#gp-res p{margin:0 0 16px;opacity:.7;font-size:14px;max-width:300px}',
'#gp-res .gp-cd{width:100%;max-width:340px;text-align:left}',
'#gp-res .gp-b{width:100%;max-width:340px;height:50px;border:0;border-radius:16px;font-weight:800;font-size:15px;color:#fff;background:#111829;border:1px solid rgba(255,255,255,.15);margin-top:4px}',
'#gp-res .gp-x{width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:44px;margin:0 auto 16px;background:linear-gradient(180deg,#ff6b6b,#d63a3a)}',
'#gp-sh{position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,.6);display:none;align-items:flex-end}',
'#gp-sh.on{display:flex}',
'#gp-sh .gp-box{width:100%;background:#0b101c;border-radius:24px 24px 0 0;padding:18px 16px 28px;border-top:1px solid rgba(255,255,255,.14);color:#fff}',
'#gp-sh .gp-box h3{margin:0 0 12px;font-size:17px}',
'#gp-sh .gp-box p{margin:0 0 14px;opacity:.75;font-size:14px}',
'#gp-sh .gp-r{display:flex;align-items:center;gap:12px;padding:13px 12px;border-radius:14px;background:#111829;margin-bottom:8px;color:#fff;font-weight:800;border:1px solid transparent;width:100%}',
'#gp-sh .gp-r.on{border-color:#2f86ff;background:#12234a}',
'#gp-sh .gp-r.pr{opacity:.5}',
'#gp-sh .gp-r em{margin-left:auto;font-style:normal;font-size:11px;font-weight:800;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.1)}',
'#gp-sh .gp-r.on em{background:#2f86ff}',
'#gp-sh .gp-go{width:100%;height:50px;border:0;border-radius:16px;background:linear-gradient(180deg,#3b92ff,#1759e8);color:#fff;font-weight:800;font-size:15px}',
'#gp-sh .gp-no{width:100%;height:46px;border:0;background:none;color:rgba(255,255,255,.65);font-weight:800;margin-top:6px}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var D=null,reg=null,sel=null,tab='c',sec,res,sh,poll=null,mis=[];
function R(){return (D||[]).filter(function(x){return x.id===reg})[0]}
function cargar(){return fetch(BASE+'/api/rbx/catalogo?m=google',{headers:cab()}).then(function(r){return r.json()}).then(function(j){D=j.regiones||[];if(!reg){var a=D.filter(function(x){return x.estado!=='proximamente'})[0]||D[0];reg=a&&a.id}}).catch(function(){if(!D)D=[]})}
function cods(o){return (o.codigos||[]).map(function(c){return typeof c==='string'?c:(c.codigo||c.code||c.pin||c.serial||JSON.stringify(c))})}
function fecha(t){try{var d=new Date(Number(t));return d.toLocaleDateString('es',{day:'2-digit',month:'short'})+' '+d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function tarjetaHTML(o,nom){
 var c=cods(o),h='<div class="gp-cd"><div class="gp-cd-art" style="background-image:url(x/gc-gplay.webp)"></div><div class="gp-cd-in"><b>'+esc(nom||String(o.nombre||'Google Play').replace(/^Estados Unidos · /,'Google Play '))+'</b><span>'+esc(o.creado?fecha(o.creado):'')+'</span></div>';
 if(c.length){c.forEach(function(x){h+='<div class="gp-cw"><div class="gp-code">'+esc(x)+'</div><button class="gp-cp">Copiar</button><div class="gp-sl"><i>»»</i><span>Desliza para ver el código</span></div></div>'})}
 else if(o.estado==='fallida')h+='<div class="gp-wait">Compra no completada. Tu ORO LT fue devuelto.</div>';
 else h+='<div class="gp-wait"><div class="gp-ring"></div>Tu código está en camino…</div>';
 return h+'</div>';
}
function enlazar(root){
 Array.prototype.forEach.call(root.querySelectorAll('.gp-cp'),function(b){b.onclick=function(){var t=b.parentNode.querySelector('.gp-code').textContent;try{navigator.clipboard.writeText(t)}catch(e){}b.textContent='¡Copiado!';setTimeout(function(){b.textContent='Copiar'},1500)}});
 Array.prototype.forEach.call(root.querySelectorAll('.gp-sl'),function(s){
  var x0=null,dx=0,w=1;
  s.addEventListener('pointerdown',function(e){x0=e.clientX;dx=0;w=s.offsetWidth;s.style.transition='none';try{s.setPointerCapture(e.pointerId)}catch(z){}});
  s.addEventListener('pointermove',function(e){if(x0===null)return;dx=Math.max(0,e.clientX-x0);s.style.transform='translateX('+dx+'px)'});
  function fin(){if(x0===null)return;x0=null;s.style.transition='transform .25s ease';if(dx>w*.4){s.style.transform='translateX(110%)';setTimeout(function(){s.style.display='none'},260)}else s.style.transform='translateX(0)'}
  s.addEventListener('pointerup',fin);s.addEventListener('pointercancel',fin);
 });
}
function pintar(){
 var r=R(),h='<div class="back-row"><button class="back-btn" id="gp-back"><svg viewBox="0 0 24 24"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/></svg> Volver</button></div>';
 h+='<div class="lt-ads gm-banner"><div class="lt-ads-frame"><div class="lt-ads-in"><img alt="Google Play" src="x/gc-gplay.webp"></div></div></div>';
 h+='<div class="gp-tabs"><button data-t="c" class="'+(tab==='c'?'on':'')+'">Comprar</button><button data-t="m" class="'+(tab==='m'?'on':'')+'">Mis tarjetas</button></div>';
 if(tab==='c'){
  h+='<button class="gp-reg" id="gp-reg"><span>'+esc(r?r.bandera:'')+'</span><span>'+esc(r?r.nombre:'Región')+'</span><span>▾</span></button>';
  h+='<div class="section-title">SELECCIONA EL MONTO</div><div class="gp-grid">';
  if(!D)h+='<div style="grid-column:1/4;text-align:center;padding:26px;opacity:.6">Cargando…</div>';
  else if(r)r.items.forEach(function(i){
   var ag=i.estado==='agotado'||r.estado==='agotado',d=/^\$/.test(i.nombre),n=String(i.nombre).replace(/^\$/,'');
   h+='<button class="gp-t'+(sel===i.k?' sel':'')+(ag?' ag':'')+'" data-k="'+esc(i.k)+'" data-ag="'+(ag?1:0)+'"><div class="gp-n">'+(d?'<sup>$</sup>':'')+esc(n)+'</div><div class="gp-u">USD</div><div class="gp-p">'+(ag?'Agotado':COIN+'<span>'+fm(i.precio)+' ORO LT</span>')+'</div></button>';
  });
  var it=r&&r.items.filter(function(i){return i.k===sel})[0];
  h+='</div><div class="gp-panel"><div class="gp-pr"><div><div class="gp-pn">'+(it?'Google Play '+esc(it.nombre):'Elige un monto')+'</div><div class="gp-ps">'+esc(r?r.nombre:'')+' · Tu saldo: '+fm(saldo())+' ORO LT</div></div><div class="gp-pp">'+(it?fm(it.precio)+' ORO LT':'')+'</div></div><button class="btn-main" id="gp-buy"'+(it?'':' disabled')+'>COMPRAR TARJETA</button></div>';
 }else{
  h+='<div class="section-title">TUS TARJETAS DE GOOGLE PLAY</div>';
  if(!mis.length)h+='<div style="text-align:center;padding:30px 10px;opacity:.6">Aún no has comprado tarjetas.</div>';
  mis.forEach(function(o){h+=tarjetaHTML(o)});
 }
 sec.innerHTML=h;
 document.getElementById('gp-back').onclick=volver;
 Array.prototype.forEach.call(sec.querySelectorAll('.gp-tabs button'),function(b){b.onclick=function(){tab=b.getAttribute('data-t');pintar();if(tab==='m')cargarMis()}});
 if(tab==='c'){
  document.getElementById('gp-reg').onclick=abrirReg;
  Array.prototype.forEach.call(sec.querySelectorAll('.gp-t'),function(el){el.onclick=function(){if(el.getAttribute('data-ag')==='1'){av('Agotado por ahora');return}sel=el.getAttribute('data-k');pintar()}});
  document.getElementById('gp-buy').onclick=confirmar;
 }else enlazar(sec);
}
function cargarMis(){var u=U();if(!u)return;
 fetch(BASE+'/api/rbx/mis',{method:'POST',headers:cab(),body:JSON.stringify({correo:u.correo,pass:u.pass})}).then(function(a){return a.json()}).then(function(j){mis=(j.ordenes||[]).filter(function(o){return /^GP_/.test(o.region||'')});if(tab==='m')pintar()}).catch(function(){})}
function abrirReg(){
 var h='<div class="gp-box"><h3>Elige la región</h3>';
 (D||[]).forEach(function(x){var pr=x.estado==='proximamente';h+='<button class="gp-r'+(pr?' pr':'')+(x.id===reg?' on':'')+'" data-id="'+esc(x.id)+'" data-pr="'+(pr?1:0)+'"><span>'+esc(x.bandera)+'</span><span>'+esc(x.nombre)+'</span><em>'+(pr?'Próximamente':(x.id===reg?'Seleccionada':'Disponible'))+'</em></button>'});
 sh.innerHTML=h+'</div>';sh.classList.add('on');
 Array.prototype.forEach.call(sh.querySelectorAll('.gp-r'),function(el){el.onclick=function(){if(el.getAttribute('data-pr')==='1'){av('Esta región llega pronto');return}reg=el.getAttribute('data-id');sel=null;sh.classList.remove('on');pintar()}});
}
function confirmar(){
 var r=R(),it=r&&r.items.filter(function(i){return i.k===sel})[0];if(!it)return;
 if(saldo()+1e-9<it.precio){av('No tienes suficiente ORO LT');return}
 sh.innerHTML='<div class="gp-box"><h3>Confirmar compra</h3><p>Google Play '+esc(it.nombre)+' · '+esc(r.nombre)+'<br><b>'+fm(it.precio)+' ORO LT</b> · Te quedarán '+fm(saldo()-it.precio)+' ORO LT</p><button class="gp-go" id="gp-go">COMPRAR TARJETA</button><button class="gp-no" id="gp-no">Cancelar</button></div>';
 sh.classList.add('on');
 document.getElementById('gp-no').onclick=function(){sh.classList.remove('on')};
 document.getElementById('gp-go').onclick=function(){sh.classList.remove('on');comprar(it,r)};
}
function cerrarRes(){if(poll){clearInterval(poll);poll=null}res.classList.remove('on')}
function verRes(o,nom){
 var c=cods(o),h='';
 if(c.length){if(poll){clearInterval(poll);poll=null}h='<h2>¡Tu Google Play está listo!</h2><p>Desliza la tarjeta para ver el código y cópialo. Canjéalo en Google Play → Canjear código.</p>'+tarjetaHTML(o,nom)}
 else if(o.estado==='fallida'){if(poll){clearInterval(poll);poll=null}h='<div class="gp-x">✕</div><h2>No se pudo completar</h2><p>'+esc(o.mensaje||'Tu ORO LT fue devuelto.')+'</p>'}
 else h='<div class="gp-ring"></div><h2>Tu código está en camino</h2><p>Esta pantalla se actualiza sola. Si la cierras, lo verás en Mis tarjetas.</p>';
 h+='<button class="gp-b" id="gp-cl">'+(c.length||o.estado==='fallida'?'Listo':'Seguir en segundo plano')+'</button>';
 res.innerHTML=h;res.classList.add('on');enlazar(res);
 document.getElementById('gp-cl').onclick=function(){cerrarRes();cargarMis()};
}
function seguir(id,nom){
 var n=0;if(poll)clearInterval(poll);
 poll=setInterval(function(){n++;if(n>45){clearInterval(poll);poll=null;return}
  var u=U();if(!u)return;
  fetch(BASE+'/api/rbx/mis',{method:'POST',headers:cab(),body:JSON.stringify({correo:u.correo,pass:u.pass})}).then(function(a){return a.json()}).then(function(j){
   var o=(j.ordenes||[]).filter(function(x){return x.id===id})[0];if(o&&(cods(o).length||o.estado==='fallida'))verRes(o,nom)}).catch(function(){})},4000);
}
function comprar(it,r){
 var u=U();if(!u){av('Inicia sesión');return}
 var b=document.getElementById('gp-buy');if(b){b.disabled=true;b.textContent='PROCESANDO…'}
 fetch(BASE+'/api/rbx/comprar',{method:'POST',headers:cab(),body:JSON.stringify({correo:u.correo,pass:u.pass,k:sel})}).then(function(a){return a.json().catch(function(){return{}})}).then(function(j){
  var o=j.orden,nom='Google Play '+it.nombre;
  if(j.ok&&o){verRes(o,nom);if(!cods(o).length&&o.estado!=='fallida')seguir(o.id,nom);try{if(typeof traerEstadoFresco==='function')traerEstadoFresco()}catch(e){}sel=null;cargar().then(pintar)}
  else{av(j.mensaje||(o&&o.mensaje)||'No se pudo completar. Se te devolvió el ORO LT.');pintar()}
 }).catch(function(){av('Sin conexión. Intenta de nuevo.');pintar()});
}
function volver(){
 sec.style.display='none';
 try{cambiarSeccion('inicio',document.getElementById('nav-btn-inicio'))}catch(e){}
 function gift(){try{tabInicio(1)}catch(e){try{document.getElementById('itab-gift').click()}catch(z){}}}
 gift();setTimeout(gift,60);setTimeout(gift,250);
 try{window.scrollTo(0,0)}catch(e){}
}
function abrir(){
 if(!U()){av('Inicia sesión primero');return}
 Array.prototype.forEach.call(document.querySelectorAll('.vista-sec'),function(e){e.style.display='none'});
 sec.style.display='block';tab='c';sel=null;pintar();cargar().then(pintar);cargarMis();
 try{window.scrollTo(0,0);document.documentElement.scrollTop=0}catch(e){}
}
function tarjeta(){
 try{var g=document.getElementById('gift-grid');if(!g||g.querySelector('[data-gp]'))return;
  var rb=g.querySelector('.lg-card');if(!rb)return;
  var c=rb.cloneNode(true);c.setAttribute('data-gp','1');c.removeAttribute('onclick');c.onclick=abrir;
  var im=c.querySelector('img');if(im){im.setAttribute('alt','Google Play');im.removeAttribute('data-ltg');im.src='x/gl-gplay.webp'}
  Array.prototype.forEach.call(c.querySelectorAll('*'),function(e){if(e.children.length===0&&/roblox/i.test(e.textContent))e.textContent='Google Play'});
  g.appendChild(c)}catch(e){}
}
function init(){
 var base=document.getElementById('seccion-inicio');
 sec=document.createElement('div');sec.id='seccion-googleplay';sec.className='vista-sec';sec.style.display='none';
 if(base&&base.parentNode){var ft=base.parentNode.querySelector('.footer-legal-container');if(ft&&ft.parentNode===base.parentNode)base.parentNode.insertBefore(sec,ft);else base.parentNode.appendChild(sec)}else document.body.appendChild(sec);
 res=document.createElement('div');res.id='gp-res';document.body.appendChild(res);
 sh=document.createElement('div');sh.id='gp-sh';document.body.appendChild(sh);
 sh.addEventListener('click',function(e){if(e.target===sh)sh.classList.remove('on')});
 tarjeta();try{new MutationObserver(function(){tarjeta()}).observe(document.body,{childList:true,subtree:true})}catch(e){setInterval(tarjeta,1500)}
 window.abrirGooglePlay=abrir;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
