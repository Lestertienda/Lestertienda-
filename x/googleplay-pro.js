/* Google Play (gift card): tarjeta en Gift Cards + pantalla propia con regiones y ofertas */
(function(){
var BASE='https://tienda.lester-tiendadiamantes.workers.dev';
function U(){try{return usuarioActual}catch(e){return null}}
function cab(){try{return cabecerasApi()}catch(e){return{'Content-Type':'application/json'}}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function av(t){try{aviso(t,'',2800)}catch(e){try{mostrarNotificacion(t)}catch(x){alert(t)}}}
function fm(n){return (Number(n)||0).toFixed(2)}
var css=[
'#gp-pg{position:fixed;inset:0;z-index:99990;background:#05070d;color:#fff;overflow-y:auto;font-family:inherit;padding:0 0 130px;display:none}',
'#gp-pg.on{display:block}',
'#gp-pg .gp-top{display:flex;align-items:center;gap:12px;padding:16px 16px 8px;position:sticky;top:0;background:linear-gradient(#05070d 70%,transparent);z-index:3}',
'#gp-pg .gp-back{width:42px;height:42px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:#0e1424;color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center}',
'#gp-pg h2{margin:0;font-size:20px;font-weight:800}',
'#gp-pg .gp-bal{margin-left:auto;font-weight:800;font-size:14px;background:#0e1424;border:1px solid rgba(80,140,255,.4);border-radius:14px;padding:8px 12px}',
'#gp-pg .gp-cover{margin:6px 16px 14px;border-radius:20px;overflow:hidden;height:130px;box-shadow:0 8px 24px rgba(0,0,0,.5)}',
'#gp-pg .gp-cover img{width:100%;height:100%;object-fit:cover;display:block}',
'#gp-pg .gp-reg{margin:0 16px 14px;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:#0e1424;border:1px solid rgba(255,255,255,.12);font-weight:800;font-size:15px;width:calc(100% - 32px);color:#fff}',
'#gp-pg .gp-reg span:last-child{margin-left:auto;opacity:.6}',
'#gp-pg .gp-lbl{margin:4px 16px 10px;font-size:13px;font-weight:800;letter-spacing:.08em;color:rgba(255,255,255,.55)}',
'#gp-pg .gp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 16px}',
'#gp-pg .gp-t{position:relative;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:16px 4px 11px;text-align:center;color:#fff;overflow:hidden;background:linear-gradient(180deg,#232b40 0%,#0d111c 55%,#080b13 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -16px 20px -12px rgba(45,123,255,.55),0 6px 14px rgba(0,0,0,.5);clip-path:polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,0 100%);transition:transform .15s}',
'#gp-pg .gp-t::before{content:"";position:absolute;left:0;right:0;top:0;height:46%;background:linear-gradient(180deg,rgba(255,255,255,.1),transparent);pointer-events:none}',
'#gp-pg .gp-t:active{transform:scale(.96)}',
'#gp-pg .gp-n{display:inline-flex;align-items:flex-start;justify-content:center;font-weight:900;font-size:34px;line-height:1;letter-spacing:-.01em;background:linear-gradient(180deg,#fff 0%,#e3ebfa 40%,#7d8cab 52%,#dfe8f8 76%,#fff 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 2px rgba(0,0,0,.75)) drop-shadow(0 0 8px rgba(80,150,255,.35))}',
'#gp-pg .gp-n sup{font-size:.48em;margin:.12em .04em 0 0;font-weight:900}',
'#gp-pg .gp-p{margin-top:8px;font-size:13px;font-weight:800;color:rgba(255,255,255,.62);display:flex;align-items:center;justify-content:center;gap:4px}',
'#gp-pg .gp-p i{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7db4ff,#1f57d8);display:inline-block}',
'#gp-pg .gp-t.sel{background:linear-gradient(180deg,#3b92ff 0%,#1a5cf0 100%);border-color:rgba(255,255,255,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 22px rgba(30,100,255,.5)}',
'#gp-pg .gp-t.sel .gp-p{color:#fff}',
'#gp-pg .gp-t.sel::after{content:"";position:absolute;top:7px;right:19px;width:19px;height:19px;border-radius:50%;background:rgba(255,255,255,.3) url("data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27/%3E%3C/svg%3E") center/11px no-repeat}',
'#gp-pg .gp-t.ag{opacity:.45;filter:grayscale(1)}',
'#gp-pg .gp-t.ag .gp-p{font-size:11px}',
'#gp-pg .gp-buy{position:fixed;left:16px;right:16px;bottom:18px;height:54px;border:0;border-radius:18px;font-weight:900;font-size:16px;letter-spacing:.03em;color:#fff;background:linear-gradient(180deg,#3b92ff,#1759e8);box-shadow:0 10px 26px rgba(30,100,255,.5);z-index:4}',
'#gp-pg .gp-buy[disabled]{opacity:.45;box-shadow:none}',
'#gp-sh{position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,.6);display:none;align-items:flex-end}',
'#gp-sh.on{display:flex}',
'#gp-sh .gp-box{width:100%;background:#0b101c;border-radius:24px 24px 0 0;padding:18px 16px 28px;border-top:1px solid rgba(255,255,255,.14)}',
'#gp-sh .gp-box h3{margin:0 0 12px;font-size:17px;color:#fff}',
'#gp-sh .gp-r{display:flex;align-items:center;gap:12px;padding:13px 12px;border-radius:14px;background:#111829;margin-bottom:8px;color:#fff;font-weight:800;border:1px solid transparent;width:100%}',
'#gp-sh .gp-r.on{border-color:#2f86ff;background:#12234a}',
'#gp-sh .gp-r.pr{opacity:.5}',
'#gp-sh .gp-r em{margin-left:auto;font-style:normal;font-size:11px;font-weight:800;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.1)}',
'#gp-sh .gp-r.on em{background:#2f86ff}',
'#gp-res{position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 0%,#12306b 0%,#05070d 60%);display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff}',
'#gp-res.on{display:flex}',
'#gp-res .gp-ring{width:92px;height:92px;border-radius:50%;border:5px solid rgba(80,140,255,.2);border-top-color:#3b92ff;animation:gpsp 1s linear infinite;margin-bottom:22px}',
'#gp-res .gp-ok{width:92px;height:92px;border-radius:50%;background:linear-gradient(180deg,#3fd08a,#14a35e);display:flex;align-items:center;justify-content:center;font-size:48px;margin-bottom:20px;box-shadow:0 0 40px rgba(60,220,140,.5);animation:gppop .5s ease}',
'#gp-res .gp-bad{background:linear-gradient(180deg,#ff6b6b,#d63a3a);box-shadow:0 0 40px rgba(255,90,90,.45)}',
'#gp-res h2{margin:0 0 8px;font-size:23px;font-weight:900}',
'#gp-res p{margin:0 0 18px;opacity:.7;font-size:14px;max-width:300px}',
'#gp-res .gp-code{width:100%;max-width:340px;background:linear-gradient(180deg,#1b2338,#0b0f1a);border:1px solid rgba(110,170,255,.45);border-radius:18px;padding:16px 12px;margin-bottom:10px;font-size:20px;font-weight:900;letter-spacing:.08em;word-break:break-all;box-shadow:0 0 24px rgba(50,120,255,.3)}',
'#gp-res .gp-b{width:100%;max-width:340px;height:50px;border:0;border-radius:16px;font-weight:900;font-size:15px;color:#fff;background:linear-gradient(180deg,#3b92ff,#1759e8);margin-top:8px}',
'#gp-res .gp-b2{background:#111829;border:1px solid rgba(255,255,255,.15)}',
'@keyframes gpsp{to{transform:rotate(360deg)}}@keyframes gppop{0%{transform:scale(.3);opacity:0}70%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var D=null,reg=null,sel=null,pg,sh;
function cargar(){
 return fetch(BASE+'/api/rbx/catalogo?m=google',{headers:cab()}).then(function(r){return r.json()}).then(function(j){D=j.regiones||[];if(!reg){var a=D.filter(function(x){return x.estado!=='proximamente'})[0]||D[0];reg=a&&a.id}}).catch(function(){D=[]});
}
function R(){return (D||[]).filter(function(x){return x.id===reg})[0]}
function pintar(){
 var r=R(),u=U();
 var h='<div class="gp-top"><button class="gp-back" id="gp-x">‹</button><h2>Google Play</h2><div class="gp-bal">'+fm(u&&(u.balanceUSDT!==undefined?u.balanceUSDT:u.balance))+' LT</div></div>';
 h+='<div class="gp-cover"><img src="x/gc-gplay.webp" alt=""></div>';
 h+='<button class="gp-reg" id="gp-reg"><span>'+esc(r?r.bandera:'')+'</span><span>'+esc(r?r.nombre:'Región')+'</span><span>▾</span></button>';
 h+='<div class="gp-lbl">SELECCIONA EL MONTO</div><div class="gp-grid">';
 if(!D)h+='<div style="grid-column:1/4;text-align:center;padding:30px;opacity:.6">Cargando…</div>';
 else if(r)r.items.forEach(function(i){
  var ag=i.estado==='agotado'||r.estado==='agotado';
  var n=String(i.nombre).replace(/^\$/,'');
  h+='<button class="gp-t'+(sel===i.k?' sel':'')+(ag?' ag':'')+'" data-k="'+esc(i.k)+'" data-ag="'+(ag?1:0)+'"><div class="gp-n">'+(/^\$/.test(i.nombre)?'<sup>$</sup>':'')+esc(n)+'</div><div class="gp-p">'+(ag?'Agotado':'<i></i>'+fm(i.precio))+'</div></button>';
 });
 h+='</div><button class="gp-buy" id="gp-buy" disabled>COMPRAR</button>';
 pg.innerHTML=h;
 var it=r&&r.items.filter(function(i){return i.k===sel})[0];
 var b=document.getElementById('gp-buy');
 if(it){b.disabled=false;b.textContent='COMPRAR · '+it.nombre+' · '+fm(it.precio)+' ORO LT'}
 document.getElementById('gp-x').onclick=function(){pg.classList.remove('on')};
 document.getElementById('gp-reg').onclick=abrirReg;
 Array.prototype.forEach.call(pg.querySelectorAll('.gp-t'),function(el){el.onclick=function(){if(el.getAttribute('data-ag')==='1'){av('Agotado por ahora');return}sel=el.getAttribute('data-k');pintar()}});
 b.onclick=comprar;
}
function abrirReg(){
 var h='<div class="gp-box"><h3>Elige la región</h3>';
 (D||[]).forEach(function(x){var pr=x.estado==='proximamente';h+='<button class="gp-r'+(pr?' pr':'')+(x.id===reg?' on':'')+'" data-id="'+esc(x.id)+'" data-pr="'+(pr?1:0)+'"><span>'+esc(x.bandera)+'</span><span>'+esc(x.nombre)+'</span><em>'+(pr?'Próximamente':(x.id===reg?'Seleccionada':'Disponible'))+'</em></button>'});
 sh.innerHTML=h+'</div>';sh.classList.add('on');
 Array.prototype.forEach.call(sh.querySelectorAll('.gp-r'),function(el){el.onclick=function(){if(el.getAttribute('data-pr')==='1'){av('Esta región llega pronto');return}reg=el.getAttribute('data-id');sel=null;sh.classList.remove('on');pintar()}});
}
var res,poll=null;
function cods(o){return (o.codigos||[]).map(function(c){return typeof c==='string'?c:(c.codigo||c.code||c.pin||c.serial||JSON.stringify(c))})}
function cerrarRes(){if(poll){clearInterval(poll);poll=null}res.classList.remove('on')}
function verRes(o,nom){
 var c=cods(o),h='';
 if(c.length){
  if(poll){clearInterval(poll);poll=null}
  h='<div class="gp-ok">✓</div><h2>¡Tu Google Play está listo!</h2><p>'+esc(nom||o.nombre||'')+'. Canjéalo en Google Play → Canjear código.</p>';
  c.forEach(function(x,i){h+='<div class="gp-code" id="gpc'+i+'">'+esc(x)+'</div><button class="gp-b gp-cp" data-i="'+i+'">COPIAR CÓDIGO</button>'});
  h+='<button class="gp-b gp-b2" id="gp-cl">Listo</button>';
 }else if(o.estado==='fallida'){
  if(poll){clearInterval(poll);poll=null}
  h='<div class="gp-ok gp-bad">✕</div><h2>No se pudo completar</h2><p>'+esc(o.mensaje||'Tu ORO LT fue devuelto.')+'</p><button class="gp-b" id="gp-cl">Cerrar</button>';
 }else{
  h='<div class="gp-ring"></div><h2>Tu código está en camino</h2><p>Estamos pidiéndolo a Google Play. Esta pantalla se actualiza sola, no la cierres.</p><button class="gp-b gp-b2" id="gp-cl">Seguir en segundo plano</button>';
 }
 res.innerHTML=h;res.classList.add('on');
 var cl=document.getElementById('gp-cl');if(cl)cl.onclick=cerrarRes;
 Array.prototype.forEach.call(res.querySelectorAll('.gp-cp'),function(b){b.onclick=function(){var t=document.getElementById('gpc'+b.getAttribute('data-i')).textContent;try{navigator.clipboard.writeText(t)}catch(e){}b.textContent='¡COPIADO!';setTimeout(function(){b.textContent='COPIAR CÓDIGO'},1600)}});
}
function seguir(id,nom){
 var n=0;if(poll)clearInterval(poll);
 poll=setInterval(function(){n++;if(n>45){clearInterval(poll);poll=null;return}
  var u=U();if(!u)return;
  fetch(BASE+'/api/rbx/mis',{method:'POST',headers:cab(),body:JSON.stringify({correo:u.correo,pass:u.pass})}).then(function(a){return a.json()}).then(function(j){
   var o=(j.ordenes||[]).filter(function(x){return x.id===id})[0];if(o&&(cods(o).length||o.estado==='fallida'))verRes(o,nom)}).catch(function(){})},4000);
}
function comprar(){
 var u=U(),b=document.getElementById('gp-buy');if(!u||!sel){av('Inicia sesión');return}
 var r=R(),it=r.items.filter(function(i){return i.k===sel})[0];
 if(!it||!window.confirm('¿Comprar Google Play '+it.nombre+' ('+r.nombre+') por '+fm(it.precio)+' ORO LT?'))return;
 b.disabled=true;b.textContent='Procesando…';
 fetch(BASE+'/api/rbx/comprar',{method:'POST',headers:cab(),body:JSON.stringify({correo:u.correo,pass:u.pass,k:sel})}).then(function(a){return a.json().catch(function(){return{}})}).then(function(j){
  var o=j.orden;
  if(j.ok&&o){
   verRes(o,'Google Play '+it.nombre);if(!cods(o).length&&o.estado!=='fallida')seguir(o.id,'Google Play '+it.nombre);
   try{if(typeof traerEstadoFresco==='function')traerEstadoFresco()}catch(e){}
   sel=null;cargar().then(pintar);
  }else{av(j.mensaje||(o&&o.mensaje)||'No se pudo completar. Se te devolvió el ORO LT.');pintar()}
 }).catch(function(){av('Sin conexión. Intenta de nuevo.');pintar()});
}
function abrir(){
 if(!U()){av('Inicia sesión primero');return}
 pg.classList.add('on');pintar();cargar().then(pintar);
}
function tarjeta(){
 try{var g=document.getElementById('gift-grid');if(!g||g.querySelector('[data-gp]'))return;
  var rb=g.querySelector('.lg-card');if(!rb)return;
  var c=rb.cloneNode(true);c.setAttribute('data-gp','1');c.removeAttribute('onclick');c.onclick=abrir;
  var im=c.querySelector('img');if(im){im.setAttribute('alt','Google Play');im.removeAttribute('data-ltg');im.src='x/gc-gplay.webp'}
  Array.prototype.forEach.call(c.querySelectorAll('*'),function(e){if(e.children.length===0&&/roblox/i.test(e.textContent))e.textContent='Google Play'});
  g.appendChild(c)}catch(e){}
}
function init(){
 pg=document.createElement('div');pg.id='gp-pg';document.body.appendChild(pg);
 res=document.createElement('div');res.id='gp-res';document.body.appendChild(res);
 sh=document.createElement('div');sh.id='gp-sh';document.body.appendChild(sh);
 sh.addEventListener('click',function(e){if(e.target===sh)sh.classList.remove('on')});
 tarjeta();try{new MutationObserver(function(){tarjeta()}).observe(document.body,{childList:true,subtree:true})}catch(e){setInterval(tarjeta,1500)}
 window.abrirGooglePlay=abrir;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
