/* Lester Tienda: estilo nuevo de opiniones. Solo cambia cómo se ven. */
(function(){
function $(i){return document.getElementById(i)}
function E(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lista(){try{return(tiendaConfig.opiniones||[]).filter(function(o){return o.aprobada!==false}).slice().reverse()}catch(e){return[]}}
function est(o){return Math.max(1,Math.min(5,Number(o.estrellas)||5))}
function stars(n){var h='';for(var i=1;i<=5;i++)h+=i<=n?'★':'<s>★</s>';return'<span class="op2-st">'+h+'</span>'}
function img(u){return typeof u==='string'&&/^(data:image\/|https:\/\/|x\/)/.test(u)}
function av(o){return'<span class="op2-av">'+E(String(o.nombre||'?').trim().charAt(0).toUpperCase())+(img(o.avatar)?'<img src="'+E(o.avatar)+'" alt="" onerror="this.remove()">':'')+'</span>'}
function hace(o){var t=new Date(o.fecha||o.id).getTime();if(!t||t<1e12)return'';var m=Math.max(1,Math.round((Date.now()-t)/60000));if(m<60)return'hace '+m+' min';if(m<1440)return'hace '+Math.round(m/60)+' h';var d=Math.round(m/1440);return d<31?'hace '+d+(d===1?' día':' días'):new Date(t).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'})}
function resumen(L){var n=L.length,c=[0,0,0,0,0,0],s=0;L.forEach(function(o){c[est(o)]++;s+=est(o)});var m=n?s/n:0;
 return'<div class="op2-res"><div class="op2-big"><b>'+m.toFixed(1).replace('.',',')+'</b>'+stars(Math.round(m))+'<small>'+n+(n===1?' opinión':' opiniones')+'</small></div><div class="op2-bars">'+[5,4,3,2,1].map(function(k){var p=n?Math.round(c[k]*100/n):0;return'<div><em>'+k+' ★</em><i><u style="width:'+p+'%"></u></i><small>'+p+'%</small></div>'}).join('')+'</div></div>'}
function boton(){return'<button type="button" class="op2-btn" data-op="dejar"><svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span>Dejar mi opinión</span></button>'}
function mini(o){return'<article class="op2-card op2-mini" data-op="todas">'+stars(est(o))+'<p>'+E(o.texto)+'</p><footer>'+av(o)+'<span><b>'+E(o.nombre)+'</b><small>'+hace(o)+'</small></span></footer></article>'}
function larga(o){return'<article class="op2-card"><header>'+av(o)+'<span><b>'+E(o.nombre)+'</b><small>'+hace(o)+'</small></span>'+stars(est(o))+'</header><p>'+E(o.texto)+'</p>'+(img(o.foto)?'<img class="op2-foto" src="'+E(o.foto)+'" alt="">':'')+'</article>'}
var toco=0;
function inicio(){
 var mq=$('op-marquee');if(!mq)return;mq.style.display='none';
 var h=$('op2-home');if(!h){h=document.createElement('div');h.id='op2-home';mq.parentNode.insertBefore(h,mq);
  var cab=h.previousElementSibling,t=cab&&cab.querySelector('.section-title');if(t){t.textContent='Opiniones de clientes';cab.classList.add('op2-cab')}}
 var L=lista();
 h.innerHTML=L.length?'<div data-op="todas">'+resumen(L)+'</div><div class="op2-fila">'+L.slice(0,12).map(mini).join('')+'</div><div class="op2-ver" data-op="todas">Ver las '+L.length+' opiniones ›</div>'+boton():'<div class="op2-card"><p>Todavía no hay opiniones. ¡Sé el primero!</p></div>'+boton();
 var f=h.querySelector('.op2-fila');if(f)['touchstart','pointerdown','wheel'].forEach(function(ev){f.addEventListener(ev,function(){toco=Date.now()},{passive:true})})}
setInterval(function(){var f=document.querySelector('#op2-home .op2-fila');if(!f||!f.offsetParent||document.hidden||document.documentElement.classList.contains('lt-quieto')||Date.now()-toco<6000)return;var c=f.firstElementChild;if(!c)return;var fin=f.scrollLeft+f.clientWidth>=f.scrollWidth-8;f.scrollTo({left:fin?0:f.scrollLeft+c.offsetWidth+10,behavior:'smooth'})},3500);
var filtro=0;
function todas(){
 var sec=$('seccion-opiniones'),vieja=$('lista-opiniones-todas');if(!sec||!vieja)return;
 sec.classList.add('op2-on');var h=$('op2-all');if(!h){h=document.createElement('div');h.id='op2-all';vieja.parentNode.insertBefore(h,vieja)}
 var L=lista(),F=filtro?L.filter(function(o){return est(o)===filtro}):L;
 h.innerHTML=resumen(L)+boton()+'<div class="op2-fil">'+[0,5,4,3,2,1].map(function(k){var n=k?L.filter(function(o){return est(o)===k}).length:L.length;return'<button type="button" data-f="'+k+'" class="'+(k===filtro?'on':'')+'">'+(k?k+' <i>★</i> <small>'+n+'</small>':'Todas')+'</button>'}).join('')+'</div>'+(F.length?F.slice(0,60).map(larga).join(''):'<div class="op2-card"><p>No hay opiniones con ese filtro.</p></div>')}
document.addEventListener('click',function(e){
 var f=e.target.closest&&e.target.closest('#op2-all [data-f]');if(f){filtro=+f.getAttribute('data-f');todas();return}
 var x=e.target.closest&&e.target.closest('[data-op]');if(!x)return;
 if(x.getAttribute('data-op')==='dejar'){if(typeof window.ltOpinar==='function')window.ltOpinar();else window.abrirNuevaOpinion()}
 else{filtro=0;window.abrirTodasOpiniones()}});
var ri=window.renderOpinionesInicio;window.renderOpinionesInicio=function(){var r=ri&&ri.apply(this,arguments);try{inicio()}catch(e){console.warn(e)}return r};
var at=window.abrirTodasOpiniones;window.abrirTodasOpiniones=function(){var r=at&&at.apply(this,arguments);try{todas()}catch(e){console.warn(e)}return r};
var c=document.createElement('style');c.textContent=
'.op2-cab .ver-mas{border:1px solid rgba(90,150,255,.55);background:rgba(47,107,255,.16);color:#9cc2ff;border-radius:999px;padding:8px 14px;font-weight:800;white-space:nowrap}'+
'.op2-cab .section-title{text-transform:none;font-size:1.05rem}'+
'#op2-home,#op2-all{display:flex;flex-direction:column;gap:12px;margin:6px 0 14px;min-width:0}'+
'.op2-res,.op2-card{background:linear-gradient(180deg,#1a1f2c,#12161f);border:1px solid rgba(255,255,255,.09);border-radius:20px;padding:15px;color:#eef3ff}'+
'.op2-res{display:flex;align-items:center;gap:14px}.op2-big{display:flex;flex-direction:column;align-items:center;gap:3px;padding-right:14px;border-right:1px solid rgba(255,255,255,.1)}'+
'.op2-big>b{font-size:2.6rem;line-height:1;font-weight:900}.op2-big small{font-size:.68rem;color:#97a3ba;white-space:nowrap}'+
'.op2-bars{flex:1;display:flex;flex-direction:column;gap:5px}.op2-bars div{display:flex;align-items:center;gap:7px}.op2-bars em{font-style:normal;font-size:.68rem;width:24px;color:#cfd8ea}'+
'.op2-bars i{flex:1;height:7px;border-radius:9px;background:rgba(255,255,255,.09);overflow:hidden}.op2-bars u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ff9d0a,#ffcb3d)}.op2-bars small{width:32px;text-align:right;font-size:.66rem;color:#97a3ba}'+
'.op2-st{color:#ffc21a;font-size:.86rem;letter-spacing:1px;white-space:nowrap}.op2-st s{text-decoration:none;opacity:.22}'+
'.op2-fila{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.op2-fila::-webkit-scrollbar{display:none}'+
'.op2-mini{flex:0 0 80%;scroll-snap-align:start;display:flex;flex-direction:column;gap:9px;min-height:172px;box-sizing:border-box;cursor:pointer}'+
'.op2-mini p{flex:1;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'+
'.op2-card p{margin:0;font-size:.86rem;line-height:1.45;white-space:pre-line;overflow-wrap:anywhere}'+
'.op2-card footer,.op2-card header{display:flex;align-items:center;gap:10px;min-width:0}.op2-mini footer{border-top:1px solid rgba(255,255,255,.08);padding-top:10px}'+
'.op2-card header{padding-bottom:11px;margin-bottom:11px;border-bottom:1px solid rgba(255,255,255,.08)}'+
'.op2-card header>span:nth-child(2),.op2-card footer>span:nth-child(2){flex:1;min-width:0}.op2-card b{display:block;font-size:.84rem}.op2-card small{display:block;font-size:.68rem;color:#97a3ba}'+
'.op2-av{position:relative;width:42px;height:42px;flex:0 0 42px;border-radius:50%;display:grid;place-items:center;overflow:hidden;font-weight:900;font-size:1.05rem;color:#fff;background:linear-gradient(145deg,#4d8dff,#1f4fd0)}'+
'.op2-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.op2-foto{display:block;width:100%;max-height:230px;object-fit:cover;border-radius:14px;margin-top:11px}'+
'.op2-ver{text-align:center;font-weight:800;font-size:.76rem;color:#7fb0ff;cursor:pointer}'+
'.op2-btn{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:17px;border:0;border-radius:18px;cursor:pointer;color:#fff;font:900 1rem system-ui,sans-serif;background:linear-gradient(180deg,#4f9bff,#2467ea);box-shadow:0 5px 0 #153f9e,0 12px 26px rgba(36,103,234,.45),inset 0 1px 0 rgba(255,255,255,.4);margin-bottom:5px}'+
'.op2-btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'+
'.op2-btn::after{content:"";position:absolute;top:-80%;bottom:-80%;width:34px;left:-70px;transform:rotate(25deg);background:rgba(255,255,255,.28);animation:op2Luz 3.6s ease-in-out infinite}'+
'@keyframes op2Luz{0%,55%{left:-70px}100%{left:115%}}.op2-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #153f9e}'+
'.op2-fil{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}.op2-fil button{flex:0 0 auto;padding:10px 15px;border-radius:13px;border:1px solid rgba(255,255,255,.1);background:#161b26;color:#eef3ff;font-weight:800;font-size:.82rem}'+
'.op2-fil button.on{background:#2f7bff;border-color:transparent}.op2-fil i{font-style:normal;color:#ffc21a}.op2-fil small{color:#97a3ba}'+
'#seccion-opiniones.op2-on>.rv-head,#seccion-opiniones.op2-on>.rv-cta,#seccion-opiniones.op2-on>#lista-opiniones-todas{display:none!important}'+
':root[data-theme="light"] .op2-res,:root[data-theme="light"] .op2-card,:root[data-theme="light"] .op2-fil button{background:#fff;color:#0b1a3a;border-color:#cfdcf3}'+
':root[data-theme="light"] .op2-bars i{background:#e3e9f5}:root[data-theme="light"] .op2-bars em{color:#0b1a3a}:root[data-theme="light"] .op2-fil button.on{background:#2f7bff;color:#fff}:root[data-theme="light"] .op2-cab .ver-mas{color:#1d4fb8}';
document.head.appendChild(c);
try{inicio()}catch(e){console.warn(e)}
})();
