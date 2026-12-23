/* Lester Tienda: apariencia (tema, tamaño de letra, animaciones) y color de opiniones. */
(function(){
var R=document.documentElement;
function lee(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function guarda(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var TAM={chica:'90%',normal:'',grande:'112%'},tam=lee('lt_letra','normal'),anim=lee('lt_anim','1')!=='0';
function aplica(){R.style.fontSize=TAM[tam]||'';R.classList.toggle('lt-quieto',!anim)}
aplica();
var c=document.createElement('style');c.textContent=
/* opiniones con el mismo gris azul de las demás tarjetas */
':root:not([data-theme="light"]) .op2-res,:root:not([data-theme="light"]) .op2-card{background:linear-gradient(180deg,#1b2540,#131b30);border-color:rgba(110,160,255,.24)}'+
':root:not([data-theme="light"]) .op2-fil button:not(.on){background:#19223a;border-color:rgba(110,160,255,.24)}'+
/* animaciones apagadas: terminan al instante, así nada queda oculto */
'html.lt-quieto *,html.lt-quieto *::before,html.lt-quieto *::after,:root.lt-quieto:not(#a):not(#b):not(#c):not(#d):not(#e) *,:root.lt-quieto:not(#a):not(#b):not(#c):not(#d):not(#e) *::before,:root.lt-quieto:not(#a):not(#b):not(#c):not(#d):not(#e) *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}'+
'#sub-apariencia.ap-on>.sub-card{display:none!important}'+
'#ap-pro{display:flex;flex-direction:column;gap:14px;width:100%}'+
'.ap-box{background:linear-gradient(180deg,#1b2540,#131b30);border:1px solid rgba(110,160,255,.24);border-radius:20px;padding:15px;color:#eef3ff}'+
'.ap-box h4{margin:0 0 12px;font-size:.72rem;letter-spacing:1.2px;text-transform:uppercase;color:#93a5c8}'+
'.ap-g2,.ap-g3{display:grid;gap:10px}.ap-g2{grid-template-columns:1fr 1fr}.ap-g3{grid-template-columns:1fr 1fr 1fr}'+
'.ap-op{position:relative;border:1.5px solid rgba(140,170,230,.22);border-radius:16px;background:rgba(6,12,28,.45);color:inherit;font-family:inherit;padding:10px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px}'+
'.ap-op.on{border-color:#3f8bff;box-shadow:0 0 0 3px rgba(63,139,255,.22);background:rgba(47,107,255,.16)}'+
'.ap-op b{font-size:12px}.ap-op.on::after{content:"✓";position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;background:#2f7bff;color:#fff;font:900 12px/20px system-ui}'+
'.ap-mini{width:100%;height:74px;border-radius:11px;padding:8px;box-sizing:border-box}.ap-mini i{display:block;height:8px;border-radius:6px;margin-bottom:6px}'+
'.ap-mini.l{background:#eef2fb}.ap-mini.l i{background:#c9d4ea}.ap-mini.l i+i{height:24px;background:#fff}.ap-mini.o{background:#070b16}.ap-mini.o i{background:#26314f}.ap-mini.o i+i{height:24px;background:#141d35}.ap-mini i:last-child{width:55%;background:#2f7bff!important;height:8px!important;margin:0}'+
'.ap-aa{font-weight:900;line-height:1;height:34px;display:flex;align-items:flex-end}'+
'.ap-fila{display:flex;align-items:center;gap:12px}.ap-fila span{flex:1}.ap-fila b{display:block;font-size:.95rem}.ap-fila small{display:block;font-size:.72rem;color:#93a5c8;margin-top:2px}'+
'.ap-sw{flex:0 0 54px;width:54px;height:32px;border-radius:99px;border:0;padding:3px;background:#39435e;cursor:pointer}.ap-sw i{display:block;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:transform .22s}.ap-sw.on{background:#2fc85f}.ap-sw.on i{transform:translateX(22px)}'+
':root[data-theme="light"] .ap-box{background:#fff;color:#0b1a3a;border-color:#cfdcf3}:root[data-theme="light"] .ap-op{background:#f4f7fd;border-color:#d5dff2}:root[data-theme="light"] .ap-op.on{background:#e6efff;border-color:#3f8bff}:root[data-theme="light"] .ap-sw:not(.on){background:#c7d0e2}';
c.textContent+=':root[data-theme="light"]:not(#x):not(#y):not(#z):not(#w) body header.navbar .nav-logo-wide{content:url("x/logo-claro-v2.png?v=1")!important;filter:none!important;opacity:1!important}';
c.textContent+=':root[data-theme="light"]:not(#x):not(#y):not(#z):not(#w) body img.nx-wmk{content:url("x/logo-claro-v2.png?v=1")!important;filter:none!important;opacity:1!important;mix-blend-mode:normal!important}';
/* paneles en modo claro: solo azul y blanco, sin las lucecitas que corrían */
var P=':root[data-theme="light"]:not(#x):not(#y):not(#z):not(#w) body ';
c.textContent+=P+'header.navbar,'+P+'.bottom-nav{background:linear-gradient(180deg,#fff,#f4f8ff) padding-box,conic-gradient(from var(--lt-a,0deg),#c9dbfb 0,#2f6bff 12%,#fff 19%,#c9dbfb 30%,#c9dbfb 50%,#2f6bff 62%,#fff 69%,#c9dbfb 80%,#c9dbfb 100%) border-box!important;box-shadow:0 8px 22px rgba(30,80,180,.18)!important}'+
P+'header.navbar i:not([class]),'+P+'.bottom-nav i:not([class]),'+P+'header.navbar::before,'+P+'header.navbar::after,'+P+'.bottom-nav::after{display:none!important}';
/* fondo del modo claro: normal, o el de Navidad si está activada */
c.textContent+=':root[data-theme="light"]:not(#x):not(#y)::before{background-image:url("x/bg-claro-v2.webp?v=1")!important}html.lt-xmas[data-theme="light"]:not(#x):not(#y):not(#z)::before{background-image:url("x/bg-claro-navidad.webp?v=1")!important}';
document.head.appendChild(c);
function tema(){return R.getAttribute('data-theme')==='light'?'light':'dark'}
function pinta(){
 var s=document.getElementById('sub-apariencia');if(!s)return;s.classList.add('ap-on');
 var h=document.getElementById('ap-pro');if(!h){h=document.createElement('div');h.id='ap-pro';s.appendChild(h)}
 function t(v,cl,n){return'<button type="button" class="ap-op'+(tema()===v?' on':'')+'" data-tema="'+v+'"><span class="ap-mini '+cl+'"><i></i><i></i><i></i></span><b>'+n+'</b></button>'}
 function l(v,px,n){return'<button type="button" class="ap-op'+(tam===v?' on':'')+'" data-tam="'+v+'"><span class="ap-aa" style="font-size:'+px+'px">Aa</span><b>'+n+'</b></button>'}
 h.innerHTML='<div class="ap-box"><h4>Tema</h4><div class="ap-g2">'+t('light','l','Modo claro')+t('dark','o','Modo oscuro')+'</div></div>'+
 '<div class="ap-box"><h4>Tamaño de letra</h4><div class="ap-g3">'+l('chica',18,'Chiquita')+l('normal',24,'Normal')+l('grande',32,'Gigante')+'</div></div>'+
 '<div class="ap-box"><div class="ap-fila"><span><b>Animaciones</b><small>'+(anim?'Activadas':'Desactivadas')+'</small></span><button type="button" class="ap-sw'+(anim?' on':'')+'" data-anim role="switch" aria-checked="'+anim+'" aria-label="Animaciones"><i></i></button></div></div>'}
document.addEventListener('click',function(e){
 var x=e.target.closest&&e.target.closest('#ap-pro button');if(!x)return;
 if(x.dataset.tema){window.cambiarTema(x.dataset.tema)}
 else if(x.dataset.tam){tam=x.dataset.tam;guarda('lt_letra',tam);aplica()}
 else{anim=!anim;guarda('lt_anim',anim?'1':'0');aplica()}
 pinta()});
var a=window.abrirSub;window.abrirSub=function(id){var r=a.apply(this,arguments);if(id==='sub-apariencia')pinta();return r};
pinta();
/* al copiar no sale el aviso verde: queda el del teléfono */
var mn=window.mostrarNotificacion;if(mn)window.mostrarNotificacion=function(t){if(/copiad[oa]( al portapapeles)?\s*[.!✓✔]*\s*$/i.test(String(t||'')))return;return mn.apply(this,arguments)};
})();
