/* Lester Tienda: extras de IA LT y carga. Solo añade, no cambia la lógica. */
(function(){
function $(i){return document.getElementById(i)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,]/g,' ').replace(/\s+/g,' ').trim()}
function user(){return typeof usuarioActual!=='undefined'&&usuarioActual?usuarioActual:null}

/* ---------- 1. Carga: un brillo de esquina a esquina, solo de vez en cuando ---------- */
var css=document.createElement('style');
css.textContent=
'.lt-esq{position:fixed;inset:0;z-index:99999995;overflow:hidden;background:#0b0d11;padding:14px 16px;box-sizing:border-box;transition:opacity .22s ease;--b:#15171c;--l:#23262e}'+
'.lt-esq.fuera{opacity:0;pointer-events:none}'+
'.lt-esq i{display:block;border-radius:12px;background:linear-gradient(100deg,var(--b) 30%,var(--l) 50%,var(--b) 70%) 0 0/300% 100%;background-attachment:fixed;animation:ltOla 1.25s linear infinite}'+
'@keyframes ltOla{from{background-position:100% 0}to{background-position:-50% 0}}'+
'.lt-esq .f{display:flex;align-items:center;gap:10px}.lt-esq .c{width:36px;height:36px;border-radius:50%;flex:0 0 auto}'+
'.lt-esq .lista{margin-top:12px;border-radius:18px;border:1px solid rgba(255,255,255,.05);padding:0 14px}.lt-esq .lista .f{padding:15px 0;border-bottom:1px solid rgba(255,255,255,.04)}'+
'.lt-esq .nav{position:absolute;left:14px;right:14px;bottom:14px;height:66px;border-radius:22px;border:1px solid rgba(255,255,255,.05);background:#0f1115;display:flex;justify-content:space-around;align-items:center}'+
':root[data-theme="light"] .lt-esq{background:#f2f5fb;--b:#e3e8f2;--l:#f8faff}:root[data-theme="light"] .lt-esq .nav{background:#fff;border-color:#e3e8f2}:root[data-theme="light"] .lt-esq .lista,:root[data-theme="light"] .lt-esq .lista .f{border-color:#e3e8f2}'+
'#lt-todas{display:block;margin:0 12px 6px;padding:9px;border-radius:12px;border:1px solid rgba(110,170,255,.5);background:rgba(30,80,200,.2);color:#bcd6ff;font:800 .78rem system-ui,sans-serif}'+
':root[data-theme="light"] #lt-todas{background:#fff;color:#1d4fb8}'+
'.lt-lista h5{margin:10px 0 6px;font-size:.72rem;opacity:.7;text-transform:uppercase}'+
'.lt-lista button{display:block;width:100%;text-align:left;margin:0 0 6px;padding:11px 12px;border-radius:12px;border:1px solid rgba(110,170,255,.4);background:rgba(20,40,90,.55);color:#fff;font:700 .8rem system-ui,sans-serif}'+
':root[data-theme="light"] .lt-lista button{background:#fff;color:#0b1a3a}'+
'#lt-confirm,#notification-toast{z-index:100000000!important}'+
'html body #lt-confirm.on:not(#a):not(#b):not(#c):not(#d):not(#e),html body #lt-confirm.on:not(#a):not(#b):not(#c):not(#d):not(#e) *,html body #notification-toast.show:not(#a):not(#b):not(#c):not(#d):not(#e){visibility:visible!important;pointer-events:auto!important}'+
'.lt-emb #seccion-roblox>.back-row,.lt-emb #seccion-roblox>.gm-banner{display:none!important}'+
'html body #rb-regov{z-index:100000000!important}html body #rb-regov:not(#a):not(#b):not(#c):not(#d):not(#e),html body #rb-regov:not(#a):not(#b):not(#c):not(#d):not(#e) *{visibility:visible!important;pointer-events:auto!important}'+
'.lt-emb>.vista-sec{flex-direction:column;width:100%;box-sizing:border-box;padding:10px;border-radius:16px;border:1px solid rgba(110,170,255,.4);background:var(--bg-main,#070d1c)}';
css.textContent+='.lt-esq.lt-suave{background:transparent!important;padding:0!important;pointer-events:none!important}.lt-esq.lt-suave::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(110,165,255,.20) 50%,transparent 70%);background-size:260% 100%;animation:ltBarr .5s ease-out forwards}.lt-esq.lt-suave::after{content:"";position:absolute;left:0;top:0;height:3px;width:100%;background:linear-gradient(90deg,#2f7bff,#7db6ff);transform-origin:left;animation:ltLin .5s ease-out forwards}@keyframes ltBarr{from{background-position:120% 0}to{background-position:-20% 0}}@keyframes ltLin{from{transform:scaleX(0)}to{transform:scaleX(1)}}';
document.head.appendChild(css);
var ultima=0;
function lenta(){var c=navigator.connection||{},t=c.effectiveType||'';return navigator.onLine===false||/2g|3g/.test(t)||c.rtt>600}
function duracion(){var c=navigator.connection||{},t=c.effectiveType||'';if(navigator.onLine===false||/2g/.test(t))return 3000;if(t==='3g'||c.rtt>800)return 1900;if(c.rtt>400||(c.downlink&&c.downlink<1.5))return 1400;return 900}
function I(st){return'<i style="'+st+'"></i>'}
function brillo(){var n=Date.now();if(document.documentElement.classList.contains('lt-quieto')||n-ultima<1500||document.querySelector('.lt-esq,#lt-ia.open')||!user())return;ultima=n;
 var d=document.createElement('div');d.className='lt-esq';var fila='<div class="f">'+'<i class="c"></i><div style="flex:1">'+I('height:11px;width:55%;margin-bottom:8px')+I('height:9px;width:32%')+'</div>'+I('height:11px;width:44px')+'</div>';
 d.innerHTML='<div class="f" style="height:48px">'+I('height:26px;width:112px;margin-right:auto')+'<i class="c"></i><i class="c"></i><i class="c"></i></div>'+
 '<div class="f" style="margin-top:20px"><div style="flex:1">'+I('height:18px;width:46%;margin-bottom:12px')+I('height:10px;width:66%')+'</div>'+I('height:70px;width:82px')+'</div>'+
 I('height:128px;margin-top:18px;border-radius:18px')+
 '<div class="f" style="margin-top:14px">'+I('height:62px;flex:1')+I('height:62px;flex:1')+I('height:62px;flex:1')+I('height:62px;flex:1')+'</div>'+
 I('height:12px;width:38%;margin-top:22px')+'<div class="lista">'+fila+fila+fila+fila+fila+'</div>'+
 '<div class="nav"><i class="c"></i><i class="c"></i><i class="c"></i><i class="c"></i></div>';
 document.body.appendChild(d);setTimeout(function(){d.classList.add('fuera');setTimeout(function(){d.remove()},240)},duracion())}
function suave(){var n=Date.now();if(document.documentElement.classList.contains('lt-quieto')||n-ultima<2500||document.querySelector('.lt-esq,#lt-ia.open')||!user())return;ultima=n;var d=document.createElement('div');d.className='lt-esq lt-suave';document.body.appendChild(d);setTimeout(function(){d.classList.add('fuera');setTimeout(function(){d.remove()},200)},lenta()?650:380)}
new MutationObserver(function(L){L.forEach(function(m){var e=m.target;if(e.classList&&e.classList.contains('lt-sk'))e.classList.remove('lt-sk')})}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
/* sale al cambiar de sección */
var seccion='';
var mvC=window.mostrarVista;
window.mostrarVista=function(id){var r=mvC.apply(this,arguments);try{if(id!==seccion&&!/comprobante|detalle/.test(id)){var primera=!seccion;seccion=id;if(!(primera&&id==='seccion-inicio')&&(lenta()||Math.random()<.2))suave()}}catch(x){}return r};

/* ---------- utilidades del chat ---------- */
function hh(){var d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}
function abajo(b){b.scrollTop=b.scrollHeight}
function bot(b,html,ancho){var m=document.createElement('div');m.className='lt-msg bot'+(ancho?' lt-wide':'');m.setAttribute('data-ltg','1');m.innerHTML='<div>'+html+'</div><time>'+hh()+'</time>';b.appendChild(m);abajo(b);return m}
function puntos(b){var d=document.createElement('div');d.className='lt-msg bot lt-typing';d.setAttribute('data-ltg','1');d.innerHTML='<i></i><i></i><i></i>';b.appendChild(d);abajo(b);return d}
function luego(b,fn){var d=puntos(b);setTimeout(function(){d.remove();fn()},600)}
function esc2(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- 2. Las pantallas reales de compra dentro del chat ---------- */
var IDS=['seccion-wallet','seccion-wallet-usdt','seccion-wallet-saldo'],emb=null,volver='seccion-inicio';
function visible(){var s=[].filter.call(document.querySelectorAll('.vista-sec'),function(e){return e.style.display!=='none'&&IDS.indexOf(e.id)<0});return s[0]?s[0].id:'seccion-inicio'}
function soltar(){if(!emb)return;var e=emb;emb=null;e.nodos.forEach(function(n){n.el.style.display='none';n.marca.parentNode.insertBefore(n.el,n.marca);n.marca.remove()});e.msg.remove();var ia=$('lt-ia');ia&&ia.classList.remove('lt-rw-low')}
function meter(b,ids,abrir){
 ids=ids||['seccion-wallet','seccion-wallet-usdt','seccion-wallet-saldo'];
 soltar();IDS=ids;volver=visible();
 var msg=bot(b,'<div class="lt-emb"></div>',true),host=msg.querySelector('.lt-emb'),nodos=[];
 IDS.forEach(function(id){var el=$(id);if(!el)return;var marca=document.createComment(id);el.parentNode.insertBefore(marca,el);host.appendChild(el);nodos.push({el:el,marca:marca})});
 emb={msg:msg,nodos:nodos};
 if(abrir)abrir();else window.mostrarVista('seccion-wallet');
 setTimeout(function(){msg.scrollIntoView({block:'start',behavior:'smooth'})},150);
}
var mv=window.mostrarVista;
window.mostrarVista=function(id){
 var y=window.scrollY,r=mv.apply(this,arguments);
 if(emb){if(IDS.indexOf(id)>=0){window.scrollTo(0,y)}else{soltar();var t=$(id);if(t)t.style.display='flex';var ia=$('lt-ia');if(ia&&ia.classList.contains('open')&&typeof cerrarIA==='function')cerrarIA()}}
 return r};
var ci=window.cerrarIA;
if(ci)window.cerrarIA=function(){var habia=!!emb;soltar();var r=ci.apply(this,arguments);if(habia)window.mostrarVista(volver);return r};

function comprarOro(b){
 if(!user()){luego(b,function(){bot(b,'Para comprar ORO LT primero inicia sesión en tu cuenta 🙂')});return}
 luego(b,function(){bot(b,'Así se compra <b>ORO LT</b>, y puedes hacerlo aquí mismo 👇<br><b>1.</b> Elige cuánto quieres comprar.<br><b>2.</b> Elige cómo pagar: <b>USDT</b> o <b>Saldo Móvil</b>.<br><b>3.</b> Toca el botón de abajo y sigue los datos de pago.<br><b>4.</b> Cuando se acredite, ya puedes recargar.');meter(b)})}

/* ---------- 3. Número de depósito ---------- */
function depNum(a,b){
 var m=a.match(/(?:lt[-\s]?)?20\d\d[-\s]?(\d{9,13})/)||a.match(/(?:^| )(\d{12,13})(?: |$|…)/);
 if(!m||!user())return false;
 var L=solicitudesGlobales.depositos||[],c=String(user().correo||'').toLowerCase(),i=-1;
 L.forEach(function(x,k){if(String(x.correo||'').toLowerCase()===c&&String(x.id).indexOf(m[1])===0)i=k});
 if(i<0)return false;
 luego(b,function(){tarjetaDep(i,b)});return true}
function tarjetaDep(i,b){
 var antes=visible(),enChat=!!emb;soltar();var html='';
 try{window.verDetalleDeposito(i);var box=$('up-dep-box'),up=box&&box.querySelector('.up');if(up){var k=up.cloneNode(true);k.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});html=k.outerHTML}}catch(e){}
 window.mostrarVista(enChat?volver:antes);
 var x=solicitudesGlobales.depositos[i];
 if(!html)html='<b>Depósito de '+esc2(x.monto)+' '+(x.moneda==='usdt'?'USDT':'saldo')+'</b><br>Estado: '+esc2(estadoInfo(x.estado).txt);
 bot(b,html+'<div class="btns" style="margin-top:8px"><button type="button" data-a="dep" data-i="'+i+'">Ver comprobante</button></div>',true)}

/* ---------- Por qué está pendiente / falló / se completó (datos reales del pedido) ---------- */
function porque(a,v,b,orig){
 var dep=/deposito/.test(a),ped=/pedido|\borden|recarga|compra/.test(a);
 if(!(dep||ped)||!/por ?que|que paso|estado|como va|pendiente|fall|cancel|complet|entreg|no (me )?(ha )?llego|demora|tarda/.test(a)||/como (recargo|recargar|compro|comprar|deposito)/.test(a)||/lt[-\s]?\d/i.test(v))return false;
 if(!user()){luego(b,function(){bot(b,'Para revisar tus pedidos primero inicia sesión 🙂')});return true}
 var c=String(user().correo||'').toLowerCase(),L=(dep?solicitudesGlobales.depositos:solicitudesGlobales.recargas)||[];
 var mios=[];L.forEach(function(x,i){if(String(x.correo||'').toLowerCase()===c)mios.push(i)});
 var que=dep?'depósito':'pedido';
 if(!mios.length){luego(b,function(){bot(b,'No veo ningún '+que+' en tu cuenta todavía.')});return true}
 var quiere=/pendiente|demora|tarda|llego/.test(a)?'pendiente':/fall|cancel/.test(a)?'fallido':/complet|entreg/.test(a)?'completado':null;
 var i=null,k;for(k=mios.length-1;k>=0;k--){if(!quiere||grupoEstado(L[mios[k]].estado)===quiere){i=mios[k];break}}
 var aviso='';if(i===null){i=mios[mios.length-1];aviso='No tienes ningún '+que+' '+(quiere==='fallido'?'fallido':quiere)+'. Este es el último que hiciste:<br><br>'}
 var x=L[i],g=grupoEstado(x.estado),motivo=String(x.g2Motivo||x.motivo||'').trim();
 var t=aviso+'Tu último '+que+(quiere&&!aviso?' '+quiere:'')+' está <b>'+(g==='completado'?'COMPLETADO ✅':g==='fallido'?'CANCELADO ❌':'PENDIENTE ⏳')+'</b>.<br>';
 if(motivo)t+='<b>Motivo registrado:</b> '+esc2(motivo);
 else if(g==='completado')t+=dep?'El pago se confirmó y se acreditó.':'La recarga se entregó.';
 else if(g==='fallido')t+='No tiene un motivo registrado. Si quieres saber qué pasó, pregúntale a soporte.';
 else t+=(dep?'El pago todavía no se ha confirmado.':'Todavía no se ha confirmado la entrega.')+' No tiene ningún error registrado. Si tarda demasiado, escríbele a soporte.';
 luego(b,function(){bot(b,t);if(dep)tarjetaDep(i,b);else if(orig)orig('lt-'+String(x.id||0).slice(-8),b)});
 return true}

/* ---------- 4. Gift cards ---------- */
function gift(b){
 if(!user()){luego(b,function(){bot(b,'Para comprar una Gift Card primero inicia sesión en tu cuenta 🙂')});return}
 luego(b,function(){bot(b,'Así se compra una <b>Gift Card de Roblox</b>, y puedes hacerlo aquí mismo 👇<br><b>1.</b> Elige la <b>región</b> de la tarjeta.<br><b>2.</b> Elige el <b>paquete</b>.<br><b>3.</b> Toca el botón de comprar: se paga con tu ORO LT.<br><b>4.</b> Copia tu código y canjéalo en roblox.com/redeem. Queda guardado en «Mis tarjetas».');
  if(typeof window.abrirRoblox==='function')meter(b,['seccion-roblox'],function(){window.abrirRoblox()})})}

/* ---------- 5. Todas las preguntas ---------- */
var Q=[['Comprar y pagar',['¿Cómo comprar ORO LT?','¿Qué es ORO LT?','¿Cómo deposito con USDT?','¿Cómo deposito con Saldo Móvil?','Pagué y no llegó']],
['Recargar',['¿Cómo recargar un juego?','¿Cómo recargar Free Fire?','¿Cómo recargar Blood Strike?','¿Cómo recargar Roblox?','¿Cómo recargar Call of Duty?','¿Cómo comprar una gift card?']],
['Mis cosas',['¿Dónde está mi pedido?','¿Cómo funcionan los referidos?','¿Cómo cambio mi contraseña?','¿Cómo pongo el modo claro?','Hablar con soporte']]];
function todas(){var b=$('lt-ia-body');if(!b)return;var v=b.querySelector('.lt-lista');if(v)v.closest('.lt-msg').remove();
 var m=bot(b,'<div class="lt-lista">'+Q.map(function(g){return'<h5>'+g[0]+'</h5>'+g[1].map(function(q){return'<button type="button" data-lt="q">'+q+'</button>'}).join('')}).join('')+'</div>',true);m.scrollIntoView({block:'start'})}
function enviar(t){var i=$('lt-ia-text'),s=$('lt-ia-send');if(!i||!s)return;i.value=t;s.click()}
function ponerBoton(){var i=$('lt-ia-text');if(!i||$('lt-todas'))return;var c=i.parentNode,x=document.createElement('button');x.type='button';x.id='lt-todas';x.textContent='📋 TODAS LAS PREGUNTAS';x.onclick=todas;c.parentNode.insertBefore(x,c)}
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-lt]');if(!x)return;var t=x.getAttribute('data-lt');if(t==='q')enviar(x.textContent);else if(t==='oro')comprarOro($('lt-ia-body'))});

/* ---------- 6. Responder de todo ---------- */
var TIENDA=/recarg|\boro\b|oro lt|deposit|saldo|usdt|wallet|billetera|pedido|\borden|referid|juego|free ?fire|diamante|roblox|robux|blood|call of duty|codm|arena break|mobile legends|gift|tarjeta|lester|soporte|contrasena|perfil|mi cuenta|precio|paquete|mi id\b|player|pase elite|mision|transferir|descuento|modo (claro|oscuro)|agotado|comprobante|whatsapp|\bpag(o|ar|ue)\b|lt[-\s]?\d/;
var SALUDO=/^(hola|buenas|buenos dias|buenas (tardes|noches)|hey|saludos|gracias|adios|chao|bye)( ia| lt)?$/;
var hist=[],cola=Promise.resolve();
function libre(v,b){
 cola=cola.then(function(){var d=puntos(b),ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},25000),n=user()?String(user().nombre||''):'';
  var previo=hist.slice(-10);hist.push({r:'user',t:v});
  return fetch(WORKER_URL+'/api/ia/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,body:JSON.stringify({mensaje:v,nombre:n,historial:previo})})
  .then(function(r){return r.json()}).then(function(j){if(!j||!j.ok||!j.texto)throw 0;hist.push({r:'assistant',t:String(j.texto).slice(0,400)});bot(b,esc2(j.texto).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>'))})
  .catch(function(){bot(b,'Ahora mismo no pude conectar para responderte 😅 Inténtalo otra vez en un momento.')})
  .then(function(){clearTimeout(to);d.remove();abajo(b)})})}

var antes=window.ltIaExtra;
window.ltIaExtra=function(v,b){
 var a=norm(v);
 try{
  if(depNum(String(v).toLowerCase(),b))return true;
  if(porque(a,v,b,antes))return true;
  if(/\bg(i|ui)(f|ft|e|et) ?-?(car|kar)d?s?\b|tarjetas? (de )?(regalo|roblox)/.test(a)){gift(b);return true}
  if(!/no (me )?(llego|acredit)|estado|pendiente|mis? deposito|recargar con/.test(a)&&(/(compr|adquir|consig|recarg|cargar|meter|obten)\w*.*(\boro\b|saldo|wallet|billetera)/.test(a)||/como (compro|comprar) oro|^(comprar )?oro lt$|como (deposito|depositar|hago un deposito)|^depositar( usdt| saldo( movil)?)?$/.test(a))){comprarOro(b);return true}
  if(antes&&antes(v,b))return true;
  if(!TIENDA.test(a)&&!SALUDO.test(a)){libre(v,b);return true}
 }catch(e){console.warn(e)}
 return false};
ponerBoton();
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('.lt-qc[data-q="comprar_oro"],.lt-sug [data-q="comprar_oro"]');if(!x)return;e.preventDefault();e.stopImmediatePropagation();enviar('Comprar ORO LT')},true);
})();
