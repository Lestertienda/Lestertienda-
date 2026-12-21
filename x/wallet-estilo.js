/* Estilo de Wallet Lester Tienda. Solo diseño: usa las funciones que ya existen. */
(function(){
var F="'Space Grotesk',system-ui,sans-serif";
var HEX="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='49'%3E%3Cpath d='M14 0l14 8v16l-14 8L0 24V8zM14 32v17' fill='none' stroke='%235b9bff' stroke-opacity='.16'/%3E%3C/svg%3E\")";
var CUT='polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,20px 100%,0 calc(100% - 20px))';
var css=`
#seccion-wallet #lw-top,#seccion-wallet #lw-mov,#seccion-wallet #lw-buyh,#seccion-wallet>.page-title,#seccion-wallet>.page-title+p{display:none!important}
#seccion-wallet:not(.wx-buy)>.lw-top2,#seccion-wallet:not(.wx-buy)>#lt-wallet,#seccion-wallet:not(.wx-buy)>#wallet-cards-container,#seccion-wallet:not(.wx-buy)>.lt-ad,#seccion-wallet.wx-buy>#wx-main{display:none!important}
#wx-main,#wx-main button,#sub-transferir,#sub-transferir input,#sub-transferir button,#lw-dep{font-family:${F}!important}
.wx-card{position:relative;overflow:hidden;border-radius:30px;padding:16px 14px 14px;border:1.5px solid rgba(90,150,255,.55);background:radial-gradient(circle at 88% 12%,rgba(50,120,255,.55),transparent 52%),linear-gradient(160deg,#1b2b52,#0b1122 55%,#080c18);box-shadow:0 14px 34px rgba(20,80,220,.32),inset 0 1px 0 rgba(255,255,255,.12);color:#fff}
.wx-card:before{content:"";position:absolute;right:0;top:0;width:65%;height:65%;background:${HEX};-webkit-mask:linear-gradient(225deg,#000 25%,transparent 75%);mask:linear-gradient(225deg,#000 25%,transparent 75%)}
.wx-pill{position:relative;display:inline-flex;align-items:center;gap:8px;padding:6px 16px 6px 8px;border-radius:99px;background:rgba(35,70,140,.4);border:1px solid rgba(90,150,255,.45);font-weight:700;font-size:.82rem;color:#dbe6ff}
.wx-pill i.lt-coin{width:22px;height:22px;margin:0}
.wx-stage{position:absolute;right:8px;top:8px;width:142px;height:132px;pointer-events:none}
.wx-stage i.lt-coin{position:absolute;left:31px;top:8px;width:80px;height:80px;margin:0;filter:drop-shadow(0 0 18px rgba(60,140,255,.9));animation:wxFloat 3.2s ease-in-out infinite;z-index:2}
.wx-stage b{position:absolute;left:14px;right:14px;bottom:14px;height:28px;border-radius:50%;background:radial-gradient(ellipse,rgba(80,160,255,.75),rgba(20,60,150,.35) 60%,transparent 72%);border:1px solid rgba(120,180,255,.7);animation:wxGlow 3.2s ease-in-out infinite}
.wx-stage s{position:absolute;left:0;right:0;bottom:8px;height:52px;border-radius:50%;border:1px solid rgba(110,170,255,.35);animation:wxRing 3.2s ease-out infinite}
.wx-stage s+s{animation-delay:1.6s}
@keyframes wxFloat{50%{transform:translateY(-9px) rotate(4deg)}}@keyframes wxGlow{50%{opacity:.55}}@keyframes wxRing{from{transform:scale(.7);opacity:1}to{transform:scale(1.15);opacity:0}}
.wx-lbl{position:relative;margin:28px 6px 0;font-size:.86rem;color:#b4bfd4;font-weight:500}
.wx-n{position:relative;margin:0 6px;font-size:3.5rem;font-weight:700;line-height:1.05;letter-spacing:-1px;background:linear-gradient(180deg,#fff 40%,#9dc0ff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;display:inline-block}
.wx-n span{font-size:2.3rem}.wx-u{position:relative;font-weight:700;font-size:1.1rem;color:#7fb0ff;margin-left:2px}
.wx-rate{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;margin:8px 6px 16px;font-size:.78rem;color:#a9b4c9}
.wx-rate i{width:9px;height:9px;border-radius:50%;background:#3d8bff;box-shadow:0 0 10px #3d8bff;animation:wxGlow 2s infinite}
.wx-acts{position:relative;display:grid;grid-template-columns:repeat(4,1fr);padding:14px 4px 10px;border-radius:24px;border:1px solid rgba(100,155,255,.28);background:rgba(5,9,20,.6)}
.wx-a{position:relative;border:0;background:none;color:#eef3ff;padding:0;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:.72rem;font-weight:600;line-height:1.2;cursor:pointer}
.wx-a span{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(24,48,100,.45);border:1px solid rgba(90,150,255,.45);transition:transform .15s}
.wx-a svg{width:24px;height:24px;fill:none;stroke:#8dbbff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wx-a.p span{background:linear-gradient(180deg,#3f8cff,#155cf0);border-color:#6aa8ff;animation:wxPulse 2s ease-out infinite}.wx-a.p svg{stroke:#fff;stroke-width:2.6}
.wx-a:active span{transform:scale(.92)}
.wx-a.soon span{opacity:.6}.wx-a.soon{color:#93a3c4}
@keyframes wxPulse{0%{box-shadow:0 0 0 0 rgba(55,135,255,.75)}100%{box-shadow:0 0 0 16px rgba(55,135,255,0)}}
.wx-st{display:grid;grid-template-columns:repeat(3,1fr);margin:16px 0 4px;border-radius:24px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,#1b1f2b,#12151e)}
.wx-st div{padding:16px 6px;text-align:center}.wx-st div+div{border-left:1px solid rgba(255,255,255,.1)}
.wx-st b{display:block;font-size:1.25rem;font-weight:700;color:#eef2fa}.wx-st b.g{color:#2fdca0}.wx-st small{font-size:.68rem;color:#98a2b6}
.wx-h{display:flex;align-items:center;gap:10px;margin:22px 0 4px;font-size:1.12rem;font-weight:700;color:#fff}
.wx-h:before,#sub-transferir .wx-t:before{content:"";width:5px;height:22px;border-radius:3px;background:linear-gradient(180deg,#5cc8ff,#2a6bff);box-shadow:0 0 12px #2a7bff}
#wx-main .lw-d,#lw-dep .lw-d{font-size:.72rem;letter-spacing:2px;color:#8e97ab;margin:16px 8px 8px}
#wx-main .lw-m,#lw-dep .lw-m{padding:16px 14px;border-radius:22px;background:linear-gradient(180deg,#1c202c,#141721);border:1px solid rgba(255,255,255,.11);margin-bottom:10px;gap:14px}
#wx-main .lw-m .ic,#lw-dep .lw-m .ic{width:48px;height:48px;border-radius:15px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12)}
#wx-main .lw-m .ic svg,#lw-dep .lw-m .ic svg{width:22px;height:22px;stroke:#dbe3f3}
#wx-main .lw-m .t b,#lw-dep .lw-m .t b{font-size:.9rem;white-space:normal;color:#f2f5fb}
#wx-main .lw-m .v.up,#lw-dep .lw-m .v.up{color:#2fdca0}
#lw-dep{background:#101218!important}
#lw-dep .top{padding:12px;border-radius:28px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,#252c3a,#181c26);box-shadow:inset 0 1px 0 rgba(140,190,255,.35)}
#lw-dep .top button{width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:#1a1f2b;font-size:1.6rem}
#lw-dep h2{font-size:1.25rem;color:#fff}
#sub-transferir .lt-saldo-card{justify-content:flex-start;gap:18px;padding:18px 20px;border:1.5px solid #2f6fc4;border-radius:24px;background:radial-gradient(circle at 0 0,rgba(45,110,230,.3),transparent 60%),#181b24;clip-path:${CUT};box-shadow:none}
#sub-transferir .lt-saldo-card i.lt-coin{order:-1;width:58px;height:58px}
#sub-transferir .lt-saldo-card small{display:block;text-transform:none;letter-spacing:0;font-size:.85rem;color:#9ea8bb;font-weight:500}
#sub-transferir .lt-saldo-card b{font-size:2rem}#sub-transferir .lt-saldo-card b:after{content:" Oro LT"}
#sub-transferir .sub-card{background:none!important;border:0!important;box-shadow:none!important;padding:4px 0!important}
#sub-transferir .sub-card:before,#sub-transferir .sub-card:after{display:none!important}
#sub-transferir .wx-t{display:flex!important;align-items:center;gap:10px;font-size:1.12rem!important;font-weight:700!important;color:#fff!important;margin:10px 0 10px!important;text-transform:none!important;letter-spacing:0!important}
#sub-transferir input.form-control{height:60px;border-radius:20px!important;font-size:1rem;padding-left:18px!important;background:linear-gradient(180deg,#22262f,#1a1d25)!important;border:1.5px solid rgba(60,120,230,.3)!important;color:#fff!important;box-shadow:0 0 16px rgba(40,100,255,.14)}
#sub-transferir input.form-control:focus{border-color:#3f8cff!important}
#sub-transferir .wx-at{position:relative}#sub-transferir .wx-at:after{content:"@";position:absolute;left:18px;bottom:15px;font-size:1.35rem;color:#4b93ff;pointer-events:none}
#sub-transferir .wx-at input{padding-left:50px!important}
#sub-transferir #lw-sb{gap:12px;margin:0 0 14px}
#sub-transferir #lw-sb button{padding:14px 0 12px;border:0;border-radius:18px;clip-path:${CUT.replace(/20px/g,'14px')};background:#1c1f28;color:#eef2fa;font-size:1.5rem;font-weight:700;line-height:1}
#sub-transferir #lw-sb button small{display:block;margin-top:5px;font-size:.66rem;letter-spacing:1.5px;color:#a3abbc}
#sub-transferir #lw-sb button.on{background:linear-gradient(180deg,#3d8cff,#0f5cf5)}#sub-transferir #lw-sb button.on small{color:#dbe8ff}
#sub-transferir .wx-o{font-size:.8rem;color:#9ea8bb;text-transform:none;letter-spacing:0}
#sub-transferir #lw-sum{border-radius:22px;padding:16px 18px;background:#1b1e27;border:0;font-size:.9rem}
#sub-transferir #lw-sum.vacio{display:none}
#sub-transferir #lw-sum div:nth-child(3) b{font-size:1.3rem;color:#7fb4ff}
#wx-err{color:#ff6b7a;font-weight:700;font-size:.85rem;margin:-4px 0 12px}#wx-err:empty{display:none}
#sub-transferir .btn-main{height:64px;border:0;border-radius:20px;clip-path:${CUT};background:linear-gradient(180deg,#2f7cf6,#0d46b8)!important;font-size:1.05rem;text-transform:none;box-shadow:none}
`;
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap';document.head.appendChild(fl);

var ic={buy:'<path d="M12 5v14M5 12h14"/>',send:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',can:'<path d="M20 12v8H4v-8"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/>',dep:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',dn:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',up:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',gm:'<rect x="3" y="7" width="18" height="11" rx="3"/><path d="M8 11v3M6.5 12.5h3M16 12h.01M18 14h.01"/>'};
function I(k){return '<svg viewBox="0 0 24 24">'+ic[k]+'</svg>'}
function $(i){return document.getElementById(i)}
function U(){try{return usuarioActual}catch(e){return null}}
function S(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
function n2(n){return (Math.round(n*100)/100).toFixed(2).replace('.',',')}
function oro(x){try{if(x.moneda==='saldo')return ltOroDeSaldo(x.monto!=null?x.monto:x.precio)}catch(e){return 0}return parseFloat(x.monto!=null?x.monto:x.precio)||0}
function movs(){var u=U(),L=[];if(!u)return L;var c=String(u.correo||'').toLowerCase();
 function mine(k){try{return (solicitudesGlobales[k]||[]).filter(function(x){return String(x.correo||'').toLowerCase()===c})}catch(e){return[]}}
 mine('depositos').forEach(function(x){var ok=/^(Aprobad|Completado)/.test(x.estado);L.push({t:x.id||x.fecha,k:'dn',n:'Depósito',s:x.estado||'',v:oro(x),sg:1,ok:ok,dep:1})});
 mine('recargas').forEach(function(x){var ok=x.estado==='Completado'||x.estado==='Aprobada',j='';try{j=nombreJuegoDe(x)}catch(e){}L.push({t:x.id||x.fecha,k:'gm',n:'Recarga '+j,s:x.estado||'',v:oro(x),sg:-1,ok:ok})});
 (u.transferencias||[]).forEach(function(x){var e=x.tipo==='env';L.push({t:x.id||x.fecha,k:e?'up':'dn',n:(e?'Enviado a ':'Recibido de ')+x.con,s:x.msg||'',v:parseFloat(x.monto)||0,sg:e?-1:1,ok:1})});
 return L.filter(function(x){return x.t}).sort(function(a,b){return new Date(b.t)-new Date(a.t)})}
function lista(L){var h='',last='';L.forEach(function(m){var d=new Date(m.t),g=d.toLocaleDateString('es',{day:'numeric',month:'long'}),mal=/Cancel|Rechaz/.test(m.s);if(g!==last){h+='<div class="lw-d">'+g.toUpperCase()+'</div>';last=g}
 h+='<div class="lw-m"><div class="ic">'+I(m.k)+'</div><div class="t"><b>'+S(m.n)+'</b><small>'+S(m.s)+(m.s?' · ':'')+d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})+'</small></div><div class="v '+(m.sg>0&&m.ok?'up':'dn')+'">'+(mal?'—':(m.sg>0?'+':'−')+n2(m.v))+'<small>Oro LT</small></div></div>'});
 return h||'<div class="lw-vacio">Aún no tienes movimientos.</div>'}

/* precio del ORO LT: el mismo que se cambia en el panel CEO */
var precio=null,ultimo=0;
function leerPrecio(){if(Date.now()-ultimo<10000)return;ultimo=Date.now();
 try{fetch(WORKER_URL+'/api/precios',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){var p=j&&j.precios;if(p&&window.ltPrPro)p=window.ltPrPro(p);if(p&&Number(p.saldo)>0){precio=p;pinta()}}).catch(function(){})}catch(e){}}

function comprar(on){var s=$('seccion-wallet');if(s){s.classList.toggle('wx-buy',on);window.scrollTo(0,0)}}
var sig='';
function pinta(){var sec=$('seccion-wallet'),u=U();if(!sec||!u)return;var box=$('wx-main');
 if(!box){box=document.createElement('div');box.id='wx-main';sec.appendChild(box);sig=''}
 var P=precio||window._ltP||{},sp=Number(P.saldo)>0?String(Number(P.saldo)):'…',us=Number(P.usdt)>0?String(Number(P.usdt)).replace('.',','):'1';
 var L=movs(),bal=n2(parseFloat(u.balanceUSDT)||0).split(','),h=new Date();
 var mes=L.filter(function(m){var d=new Date(m.t);return m.ok&&d.getMonth()===h.getMonth()&&d.getFullYear()===h.getFullYear()});
 function sum(s){return mes.filter(function(m){return m.sg===s}).reduce(function(a,m){return a+m.v},0)}
 var html='<div class="wx-card"><div class="wx-pill"><i class="lt-coin"></i>Oro LT</div><div class="wx-stage"><s></s><s></s><b></b><i class="lt-coin"></i></div>'+
 '<div class="wx-lbl">Saldo disponible</div><div class="wx-n">'+bal[0]+'<span>,'+bal[1]+'</span></div> <span class="wx-u">Oro LT</span>'+
 '<div class="wx-rate"><i></i>1 Oro LT = '+sp+' saldo <span>•</span> 1 Oro LT = '+us+' USDT</div>'+
 '<div class="wx-acts"><button type="button" class="wx-a p" data-a="buy"><span>'+I('buy')+'</span>Comprar Oro LT</button><button type="button" class="wx-a" data-a="send"><span>'+I('send')+'</span>Enviar</button><button type="button" class="wx-a soon" data-a="soon"><span>'+I('can')+'</span>Próximamente</button><button type="button" class="wx-a" data-a="dep"><span>'+I('dep')+'</span>Depósitos</button></div></div>'+
 '<div class="wx-st"><div><b class="g">+'+n2(sum(1))+'</b><small>Entró en '+h.toLocaleDateString('es',{month:'long'})+'</small></div><div><b>−'+n2(sum(-1))+'</b><small>Gastado</small></div><div><b>'+mes.length+'</b><small>Movimientos</small></div></div>'+
 '<div class="wx-h">Últimos movimientos</div>'+lista(L.slice(0,8));
 if(html!==sig){sig=html;box.innerHTML=html}}

document.addEventListener('click',function(e){
 var a=e.target.closest&&e.target.closest('#wx-main .wx-a');
 if(a){var k=a.getAttribute('data-a');
  if(k==='buy')comprar(true);
  else if(k==='send'){abrirSub('sub-transferir');window.scrollTo(0,0)}
  else if(k==='soon')mostrarNotificacion('Canjear: Próximamente');
  else{var o=$('lw-b4');if(o&&o.onclick)o.onclick();var d=$('lw-dep');if(d){var x=$('lw-x');d.innerHTML='';var t=document.createElement('div');t.className='top';t.appendChild(x);x.insertAdjacentHTML('afterend','<h2>Historial de depósitos</h2>');d.appendChild(t);d.insertAdjacentHTML('beforeend',lista(movs().filter(function(m){return m.dep})).replace('movimientos','depósitos'))}}
  return}
 /* flecha Volver de "Comprar": regresa a la wallet, no al inicio */
 if(e.target.closest&&e.target.closest('#seccion-wallet .lw-top2 button')){e.preventDefault();e.stopPropagation();comprar(false)}
},true);

var irAComprar=false;
function envolver(){
 var c=window.cambiarSeccion;if(typeof c==='function'&&!c.__wx){var w=function(s){var r=c.apply(this,arguments);if(s==='wallet'){comprar(irAComprar);irAComprar=false;ultimo=0;leerPrecio();pinta()}return r};w.__wx=1;window.cambiarSeccion=w}
 var m=window.mostrarNotificacion;if(typeof m==='function'&&!m.__wx){var z=function(t){if(/comprar m[aá]s/i.test(String(t)))irAComprar=true;return m.apply(this,arguments)};z.__wx=1;window.mostrarNotificacion=z}}

/* pantalla Enviar */
function resumen(){var mo=$('trans-monto'),sm=$('lw-sum'),u=U();if(!mo||!sm||!u)return;var t=parseFloat(mo.value)||0;
 sm.classList.toggle('vacio',!(t>0));
 var er=$('wx-err'),txt=t>(parseFloat(u.balanceUSDT)||0)?'No tienes ese saldo disponible.':'';if(er&&er.textContent!==txt)er.textContent=txt;
 [].forEach.call(document.querySelectorAll('#lw-sb button'),function(b){b.classList.toggle('on',parseFloat(b.getAttribute('data-v'))===t)});}
function envio(){var v=$('sub-transferir'),ch=$('lw-sb'),mo=$('trans-monto'),d=$('trans-destino');if(!v||!ch||!mo||!d)return;
 if(!v.getAttribute('data-wx')){v.setAttribute('data-wx','1');
  var t=v.querySelector('.page-title');if(t)t.textContent='Enviar Oro LT';
  var g=mo.parentNode,l=g.querySelector('label'),ld=d.parentNode.querySelector('label'),lm=$('trans-msg').parentNode.querySelector('label');
  ld.textContent='Correo o nombre de usuario';ld.className='wx-t';d.parentNode.classList.add('wx-at');d.placeholder='amigo@correo.com';
  var tm=document.createElement('label');tm.className='wx-t';tm.textContent='Monto';g.parentNode.insertBefore(tm,g);g.parentNode.insertBefore(ch,g);
  l.textContent='O escribe otro monto';l.className='wx-o';mo.placeholder='Ej.: 15';
  ch.innerHTML='';[5,10,25,50].forEach(function(n){var b=document.createElement('button');b.type='button';b.setAttribute('data-v',n);b.innerHTML=n+'<small>ORO LT</small>';b.onclick=function(){mo.value=n;mo.dispatchEvent(new Event('input',{bubbles:true}));resumen()};ch.appendChild(b)});
  var er=document.createElement('div');er.id='wx-err';g.parentNode.insertBefore(er,g.nextSibling);
  lm.className='wx-t';$('trans-msg').placeholder='Feliz cumple 🎉';mo.addEventListener('input',resumen)}
 resumen()}
setInterval(function(){envolver();if(document.hidden)return;var s=$('seccion-wallet');if(s&&s.offsetParent){leerPrecio();pinta()}var t=$('sub-transferir');if(t&&t.offsetParent)envio()},500);
envolver();
})();
