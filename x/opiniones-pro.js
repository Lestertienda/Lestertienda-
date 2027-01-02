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
function opcCss(){if(document.getElementById('opc-css'))return;var st=document.createElement('style');st.id='opc-css';st.textContent=[
'#op2-home .opc{position:relative;padding:12px 12px 11px;border-radius:20px;background:linear-gradient(180deg,#141b2c,#0b101c);border:1px solid rgba(120,160,230,.22);box-shadow:0 14px 34px rgba(0,0,0,.45),inset 0 1px 0 rgba(150,190,255,.16);overflow:hidden}',
'#op2-home .opc::before{content:"";position:absolute;left:12%;right:12%;top:0;height:2px;background:linear-gradient(90deg,transparent,#5cc8ff,transparent)}',
'#op2-home .opc-top{display:flex;align-items:center;justify-content:space-between}',
'#op2-home .opc-chip{padding:4px 11px;border-radius:99px;background:rgba(30,60,130,.4);border:1px solid rgba(90,140,255,.55);color:#cfe0ff;font-weight:800;letter-spacing:.1em;font-size:10.5px}',
'#op2-home .opc-all{display:flex;align-items:center;gap:6px;border:0;background:none;color:#7fb4ff;font-weight:700;font-size:12.5px;cursor:pointer}',
'#op2-home .opc-sc{display:flex;align-items:center;gap:10px;margin:8px 0 9px}',
'#op2-home .opc-big{font-size:40px;line-height:.95;font-weight:800;background:linear-gradient(180deg,#fff,#9cc2ff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
'#op2-home .opc-st{color:#ffc21f;font-size:14px;letter-spacing:1.5px;text-shadow:0 0 10px rgba(255,194,31,.4)}#op2-home .opc-st s{color:#3a4152;text-decoration:none}',
'#op2-home .opc-n{color:#9aa3b8;font-size:12px;font-weight:600;margin-top:2px}',
'#op2-home .opc-bars{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:9px}',
'#op2-home .opc-b{position:relative;height:78px;border-radius:15px;overflow:hidden;background:linear-gradient(180deg,#262a34,#15181f);border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 2px 6px rgba(255,255,255,.07)}',
'#op2-home .opc-w{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,#4a8dff,#1f4fd6);border-radius:0;transition:height 1.2s cubic-bezier(.2,.8,.2,1)}',
'#op2-home .opc-w::before{content:"";position:absolute;left:-10%;right:-10%;top:-9px;height:18px;background:radial-gradient(ellipse at 50% 100%,#6fb0ff 0 60%,transparent 62%);animation:opcw 3.2s ease-in-out infinite}',
'#op2-home .opc-b.top .opc-w{background:linear-gradient(180deg,#3f86ff,#0d3fd0)}',
'#op2-home .opc-b.top{border-color:rgba(90,150,255,.7);box-shadow:0 0 16px rgba(60,120,255,.45),inset 0 2px 6px rgba(255,255,255,.12)}',
'@keyframes opcw{0%,100%{transform:translateX(-6%)}50%{transform:translateX(6%)}}',
'#op2-home .opc-t{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.55)}',
'#op2-home .opc-t b{font-size:16px;font-weight:800;line-height:1}#op2-home .opc-t b small{font-size:10px}#op2-home .opc-t em{font-style:normal;color:#c8cfde;font-weight:700;font-size:11px}#op2-home .opc-t em i{color:#ffc21f;font-style:normal}',
'#op2-home .opc-b:not(.top) .opc-t{justify-content:flex-start;padding-top:18px}',
'#op2-home .opc-r{flex:0 0 86%;scroll-snap-align:start;padding:9px 11px;border-radius:14px;background:linear-gradient(180deg,#232833,#1c2029);border:1px solid rgba(255,255,255,.09)}',
'#op2-home .opc-rh{display:flex;align-items:center;gap:9px}#op2-home .opc-rh .op2-av{width:34px;height:34px;flex:none;font-size:14px}',
'#op2-home .opc-rn{flex:1;min-width:0}#op2-home .opc-rn b{display:block;font-size:13.5px;font-weight:800;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'#op2-home .opc-v{display:flex;align-items:center;gap:5px;color:#2fd17a;font-weight:700;font-size:10.5px;margin-top:1px;white-space:nowrap}',
'#op2-home .opc-rr{text-align:right;flex:none}#op2-home .opc-rr small{display:block;color:#98a1b5;font-weight:600;font-size:13px;margin-top:3px}',
'#op2-home .opc-rr .opc-st{font-size:15px;letter-spacing:1px}',
'#op2-home .opc-tx{margin:6px 0 0;color:#eef1f8;font-size:13.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
'#op2-home .op2-vt{zoom:.8}#op2-home .opc-rr small{font-size:10.5px!important}#op2-home .opc-rr .opc-st{font-size:11px!important}',
'#op2-home .opc-dots{display:flex;gap:5px;margin-top:9px}#op2-home .opc-dots i{flex:1;height:3px;border-radius:3px;background:#2d313b;overflow:hidden;position:relative}#op2-home .opc-dots i.on{background:#3b82f6}',
'#op2-home .opc .op2-fila{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}#op2-home .opc .op2-fila::-webkit-scrollbar{display:none}'
].join('\n');document.head.appendChild(st)}
function opcResumen(L){var n=L.length,c=[0,0,0,0,0,0],s=0;L.forEach(function(o){c[est(o)]++;s+=est(o)});var m=n?s/n:0,P=[5,4,3,2,1].map(function(k){return n?Math.round(c[k]*100/n):0}),mx=Math.max.apply(null,P);
 return '<div class="opc-sc"><div class="opc-big">'+m.toFixed(1).replace('.',',')+'</div><div>'+stars(Math.round(m)).replace('op2-st','opc-st')+'<div class="opc-n">'+n+(n===1?' opinión':' opiniones')+' de clientes</div></div></div><div class="opc-bars">'+[5,4,3,2,1].map(function(k,i){var p=P[i];return '<div class="opc-b'+(p===mx&&mx>0?' top':'')+'"><div class="opc-w" data-h="'+Math.max(p,6)+'" style="height:0"></div><div class="opc-t"><b>'+p+'<small>%</small></b><em>'+k+' <i>★</i></em></div></div>'}).join('')+'</div>'}
function opcCard(o){return '<article class="opc-r" data-op="todas"><div class="opc-rh">'+av(o)+'<div class="opc-rn"><b>'+E(o.nombre)+'</b><div class="opc-v"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2fd17a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>Cliente verificado</div></div><div class="opc-rr">'+stars(est(o)).replace('op2-st','opc-st')+'<small>'+hace(o)+'</small></div></div><p class="opc-tx">'+E(o.texto)+'</p></article>'}
function inicio(){
 var mq=$('op-marquee');if(!mq)return;mq.style.display='none';opcCss();
 var h=$('op2-home');if(!h){h=document.createElement('div');h.id='op2-home';mq.parentNode.insertBefore(h,mq)}
 var cab=h.previousElementSibling;if(cab&&cab.querySelector&&cab.querySelector('.section-title'))cab.style.display='none';
 var L=lista();
 if(!L.length){h.innerHTML='<div class="op2-card"><p>Todavía no hay opiniones. ¡Sé el primero!</p></div><button type="button" class="op2-btn op2-vt" data-op="dejar"><span>Dejar opinión</span></button>';return}
 var R=L.slice(0,8);
 h.innerHTML='<div class="opc"><div class="opc-top"><span class="opc-chip">OPINIONES</span><button type="button" class="opc-all" data-op="todas">Ver todas <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7fb4ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>'+opcResumen(L)+'<div class="op2-fila">'+R.map(opcCard).join('')+'</div><div class="opc-dots">'+R.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>'}).join('')+'</div></div><button type="button" class="op2-btn op2-vt" data-op="dejar"><span>Dejar opinión</span></button>';
 setTimeout(function(){Array.prototype.forEach.call(h.querySelectorAll('.opc-w'),function(w){w.style.height=w.getAttribute('data-h')+'%'})},60);
 var f=h.querySelector('.op2-fila'),dots=h.querySelectorAll('.opc-dots i');
 if(f){['touchstart','pointerdown','wheel'].forEach(function(ev){f.addEventListener(ev,function(){toco=Date.now()},{passive:true})});
  f.addEventListener('scroll',function(){var c=f.firstElementChild;if(!c)return;var k=Math.round(f.scrollLeft/(c.offsetWidth+10));Array.prototype.forEach.call(dots,function(d,i){d.classList.toggle('on',i<=k)})},{passive:true})}}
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
var SVG_Q='<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8.5 8.5h2.2v2.2c0 1.3-.7 2-2 2.3M13.5 8.5h2.2v2.2c0 1.3-.7 2-2 2.3"/></svg>';
function paso(n,t,tag,cuerpo){return'<div class="op3-card"><i class="lt-hx3"></i><div class="op3-h"><em>'+n+'</em><b>'+t+'</b><span class="'+(tag==='Opcional'?'op':'ob')+'">'+tag+'</span></div>'+cuerpo+'</div>'}
function form(){
 var sec=$('seccion-opinion-nueva');if(!sec||sec.getAttribute('data-op3'))return;
 var ta=$('op-cliente-texto'),pk=$('op-estrellas-pick'),pv=$('op-foto-prev'),fi=$('op-foto-input'),co=$('op-como');if(!ta||!pk||!fi||!co||!pv)return;
 sec.setAttribute('data-op3','1');
 var ttl=sec.querySelector('.page-title'),env=sec.querySelector('.btn-main'),vieja=sec.querySelector('.sub-card');
 var w=document.createElement('div');w.className='op3-wrap';
 w.innerHTML='<div class="op3-hero"><span class="op3-ic">'+SVG_Q+'</span><h2>Deja tu opinión</h2><p>Cuéntanos cómo te fue, <b id="op3-nom"></b>. Tu opinión ayuda a otros clientes.</p></div>'+
 paso(1,'¿Cuántas estrellas nos das?','Obligatorio','<div id="op3-s"></div><div class="op3-sh" id="op3-sh">Toca una estrella</div>')+
 paso(2,'Tu opinión','Obligatorio','<div id="op3-t"></div><div class="op3-cnt"><span id="op3-c">0</span>/1000</div>')+
 paso(3,'Una foto','Opcional','<button type="button" class="op3-drop" id="op3-drop"><span class="op3-di"><svg viewBox="0 0 24 24"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="M21 15l-5-5L5 21M18 2v6M15 5h6"/></svg></span><b>Añadir una foto</b><small>Una captura de tu recarga, por ejemplo</small></button><div id="op3-p"></div>')+
 '<div id="op3-env"></div><p class="op3-nota">Al enviarla aceptas que la publiquemos con tu nombre de usuario. Se muestra cuando la aprobamos.</p>';
 sec.appendChild(w);
 w.querySelector('#op3-s').appendChild(pk);w.querySelector('#op3-t').appendChild(ta);w.querySelector('#op3-p').appendChild(pv);if(env)w.querySelector('#op3-env').appendChild(env);w.appendChild(fi);
 w.querySelector('#op3-nom').appendChild(co);co.style.color='inherit';
 ta.setAttribute('maxlength','1000');ta.placeholder='¿Qué recargaste? ¿Llegó rápido? ¿Qué tal la atención?';
 if(vieja)vieja.style.display='none';if(ttl)ttl.style.display='none';var pp=sec.querySelector(':scope>p');if(pp)pp.style.display='none';
 w.querySelector('#op3-drop').addEventListener('click',function(){fi.click()});
 var tx=['Muy mala','Mala','Normal','Buena','¡Excelente!'];
 function cnt(){var c=$('op3-c');if(c)c.textContent=ta.value.length}
 function sh(){var k=pk.querySelectorAll('.on').length,e=$('op3-sh');if(e)e.textContent=k?tx[k-1]:'Toca una estrella'}
 ta.addEventListener('input',cnt);pk.addEventListener('click',function(){setTimeout(sh,30)});
 w._r=function(){cnt();sh()}}
var an=window.abrirNuevaOpinion;window.abrirNuevaOpinion=function(){var r=an&&an.apply(this,arguments);try{form();var w=document.querySelector('#seccion-opinion-nueva .op3-wrap');if(w&&w._r)setTimeout(w._r,50)}catch(e){console.warn(e)}return r};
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
'.op2-mini p{flex:1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
'.op2-card p{margin:0;font-size:.86rem;line-height:1.45;white-space:pre-line;overflow-wrap:anywhere}'+
'.op2-card footer,.op2-card header{display:flex;align-items:center;gap:10px;min-width:0}.op2-mini footer{border-top:1px solid rgba(255,255,255,.08);padding-top:10px}'+
'.op2-card header{padding-bottom:11px;margin-bottom:11px;border-bottom:1px solid rgba(255,255,255,.08)}'+
'.op2-card header>span:nth-child(2),.op2-card footer>span:nth-child(2){flex:1;min-width:0}.op2-card b{display:block;font-size:.84rem}.op2-card small{display:block;font-size:.68rem;color:#97a3ba}'+
'.op2-av{position:relative;width:42px;height:42px;flex:0 0 42px;border-radius:50%;display:grid;place-items:center;overflow:hidden;font-weight:900;font-size:1.05rem;color:#fff;background:linear-gradient(145deg,#4d8dff,#1f4fd0)}'+
'.op2-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.op2-foto{display:block;width:100%;max-height:230px;object-fit:cover;border-radius:14px;margin-top:11px}'+
'.op2-ver{text-align:center;font-weight:800;font-size:.76rem;color:#7fb0ff;cursor:pointer}'+
'.op2-vt{margin-top:2px}'+
'.op3-wrap{display:flex;flex-direction:column;gap:12px;padding:2px 0 14px}'+
'.op3-hero{text-align:center;padding:4px 6px 6px}.op3-ic{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:20px;background:linear-gradient(180deg,#4f9bff,#2467ea);box-shadow:0 10px 26px rgba(36,103,234,.5),inset 0 1px 0 rgba(255,255,255,.4)}'+
'.op3-ic svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'.op3-hero h2{margin:12px 0 4px;font:800 2rem/1.05 "Barlow Condensed",system-ui,sans-serif;color:#fff}.op3-hero p{margin:0;font-size:.84rem;line-height:1.4;color:#9fb0cf}.op3-hero p b{color:#fff}'+
'.op3-card{position:relative;overflow:hidden;border-radius:22px;padding:15px;background:linear-gradient(180deg,#121c38,#0b1329);border:1px solid rgba(110,160,255,.2);box-shadow:0 8px 22px rgba(0,0,0,.28)}'+
'.op3-card>*{position:relative;z-index:2}.op3-card>.lt-hx3{position:absolute;z-index:1;right:-12px;top:0;width:62%;height:100%;pointer-events:none;opacity:.55;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'100\' viewBox=\'0 0 56 100\'%3E%3Cg fill=\'none\' stroke=\'%2362a0ff\' stroke-opacity=\'.32\' stroke-width=\'1\'%3E%3Cpath d=\'M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16\'/%3E%3C/g%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
'.op3-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}.op3-h em{font-style:normal;flex:0 0 28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.82rem;color:#8fb8ff;background:rgba(60,110,255,.25)}'+
'.op3-h b{flex:1;font-size:.98rem;color:#fff;line-height:1.2}.op3-h span{font-size:.68rem;font-weight:800;padding:5px 10px;border-radius:999px;white-space:nowrap}.op3-h .ob{color:#ff7b8c;background:rgba(255,80,100,.14)}.op3-h .op{color:#9fb0cf;background:rgba(255,255,255,.07)}'+
'.op3-card .estrellas-pick{display:flex;justify-content:space-between;padding:2px 6px;margin:0}.op3-card .estrellas-pick span{font-size:2.3rem;line-height:1}'+
'.op3-sh{text-align:center;font-size:.82rem;color:#9fb0cf;margin-top:8px}.op3-card textarea{width:100%;box-sizing:border-box;min-height:130px;border-radius:16px;padding:13px;background:rgba(5,9,22,.55)!important;border:1px solid rgba(110,160,255,.18)!important;color:#fff!important;resize:none}.op3-cnt{text-align:right;font-size:.72rem;color:#9fb0cf;margin-top:6px}'+
'.op3-drop{width:100%;display:flex;flex-direction:column;align-items:center;gap:5px;padding:20px 12px;border-radius:18px;background:rgba(5,9,22,.35);border:1.5px dashed rgba(110,160,255,.4);color:#fff;cursor:pointer}'+
'.op3-di{display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:rgba(47,107,255,.22);margin-bottom:4px}.op3-di svg{width:26px;height:26px;fill:none;stroke:#6fa6ff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.op3-drop b{font-size:.98rem}.op3-drop small{font-size:.76rem;color:#9fb0cf}'+
'.op3-wrap .btn-main{width:100%;margin-top:2px}.op3-nota{font-size:.68rem;color:#8d9bb8;text-align:center;margin:0 8px}'+
':root[data-theme="light"] .op3-hero h2,:root[data-theme="light"] .op3-hero p b,:root[data-theme="light"] .op3-h b{color:#0b1a3a}:root[data-theme="light"] .op3-hero p,:root[data-theme="light"] .op3-sh,:root[data-theme="light"] .op3-cnt,:root[data-theme="light"] .op3-drop small,:root[data-theme="light"] .op3-nota{color:#52658a}'+
':root[data-theme="light"] .op3-card{background:linear-gradient(180deg,#fff,#eaf1fd);border-color:#c3d4f3;box-shadow:0 6px 18px rgba(36,87,255,.1)}:root[data-theme="light"] .op3-card textarea{background:#fff!important;color:#0b1a3a!important;border-color:#c3d4f3!important}:root[data-theme="light"] .op3-drop{background:#f4f8ff;color:#0b1a3a}:root[data-theme="light"] .op3-h em{color:#1d4fb8}'+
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
