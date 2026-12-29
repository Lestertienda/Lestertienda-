/* Pantalla de recarga: "Tu recarga está en camino" -> "¡Ya llegó a tu cuenta!" */
(function(){
var css=[
'.ltr-bg{position:fixed;inset:0;z-index:2147482000;background:rgba(2,6,16,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .25s ease}',
'.ltr-bg.on{opacity:1}',
'.ltr{position:relative;width:100%;max-width:400px;max-height:94vh;overflow:auto;border-radius:26px;padding:26px 20px 20px;text-align:center;background:linear-gradient(180deg,#0e1526 0%,#060a14 100%);border:1px solid rgba(90,150,255,.28);box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.07);transform:translateY(16px) scale(.97);transition:transform .3s cubic-bezier(.2,.9,.3,1.1)}',
'.ltr-bg.on .ltr{transform:none}',
'.ltr:before{content:"";position:absolute;left:50%;top:-60px;width:260px;height:200px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(45,123,255,.45),transparent);pointer-events:none;transition:background .4s}',
'.ltr.ok:before{background:radial-gradient(closest-side,rgba(34,197,94,.45),transparent)}',
'.ltr.bad:before{background:radial-gradient(closest-side,rgba(239,68,68,.4),transparent)}',
'.ltr-orb{position:relative;width:120px;height:120px;margin:4px auto 14px;display:flex;align-items:center;justify-content:center}',
'.ltr-ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(45,123,255,0),#4a9bff 40%,#9fd0ff 52%,rgba(45,123,255,0) 70%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));animation:ltrSpin 1.2s linear infinite}',
'.ltr-ring2{position:absolute;inset:-8px;border-radius:50%;border:1px solid rgba(74,155,255,.35);animation:ltrPulse 1.8s ease-out infinite}',
'.ltr.ok .ltr-ring,.ltr.bad .ltr-ring{animation:none;background:none;border:4px solid #22c55e;-webkit-mask:none;mask:none}',
'.ltr.bad .ltr-ring{border-color:#ef4444}',
'.ltr.ok .ltr-ring2{border-color:rgba(34,197,94,.5)}.ltr.bad .ltr-ring2{border-color:rgba(239,68,68,.5);animation:none}',
'.ltr-img{width:78px;height:78px;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(45,123,255,.6));animation:ltrFloat 2.4s ease-in-out infinite}',
'.ltr.ok .ltr-img,.ltr.bad .ltr-img{animation:ltrPop .5s cubic-bezier(.2,1.4,.4,1) both}',
'.ltr-chk{position:absolute;right:-4px;bottom:-2px;width:38px;height:38px;border-radius:50%;background:#22c55e;border:3px solid #060a14;display:none;align-items:center;justify-content:center;animation:ltrPop .5s cubic-bezier(.2,1.6,.4,1) both}',
'.ltr.ok .ltr-chk,.ltr.bad .ltr-chk{display:flex}.ltr.bad .ltr-chk{background:#ef4444}',
'.ltr-chk svg{width:20px;height:20px;stroke:#fff;fill:none;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}',
'.ltr-k{font:800 11px/1 inherit;letter-spacing:.2em;color:#60a5fa;margin-bottom:8px;text-transform:uppercase}',
'.ltr.ok .ltr-k{color:#34d399}.ltr.bad .ltr-k{color:#f87171}',
'.ltr-t{font-size:25px;font-weight:800;line-height:1.15;color:#fff;margin:0 0 6px}',
'.ltr-s{font-size:14px;line-height:1.45;color:rgba(255,255,255,.62);margin:0 4px 14px}',
'.ltr-steps{display:flex;align-items:center;justify-content:space-between;margin:2px 6px 16px;position:relative}',
'.ltr-steps:before{content:"";position:absolute;left:14%;right:14%;top:13px;height:2px;background:rgba(255,255,255,.12)}',
'.ltr-st{position:relative;z-index:1;flex:1;font-size:11px;color:rgba(255,255,255,.45);display:flex;flex-direction:column;align-items:center;gap:6px}',
'.ltr-dot{width:28px;height:28px;border-radius:50%;background:#0b1222;border:2px solid rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;transition:all .3s}',
'.ltr-dot svg{width:14px;height:14px;stroke:#fff;fill:none;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;opacity:0}',
'.ltr-st.d .ltr-dot{background:#2563eb;border-color:#60a5fa}.ltr-st.d .ltr-dot svg{opacity:1}.ltr-st.d{color:#fff}',
'.ltr-st.a .ltr-dot{border-color:#60a5fa;animation:ltrPulse2 1.2s ease-in-out infinite}.ltr-st.a{color:#cfe3ff}',
'.ltr.ok .ltr-st .ltr-dot{background:#16a34a;border-color:#4ade80}.ltr.ok .ltr-st .ltr-dot svg{opacity:1}.ltr.ok .ltr-st{color:#fff}',
'.ltr.bad .ltr-st.x .ltr-dot{background:#dc2626;border-color:#f87171}',
'.ltr-card{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);margin-bottom:10px}',
'.ltr-card b{display:block;font-size:15px;color:#fff}.ltr-card small{display:block;font-size:12px;color:rgba(255,255,255,.5);margin-top:2px;word-break:break-all}',
'.ltr-pr{font-weight:800;font-size:15px;color:#60a5fa;white-space:nowrap}',
'.ltr-no{font-size:12px;color:rgba(255,255,255,.4);margin:2px 0 16px;letter-spacing:.04em}',
'.ltr-b1{display:block;width:100%;border:0;border-radius:16px;padding:15px;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(180deg,#2f86ff,#1559e6);box-shadow:0 8px 22px rgba(30,100,255,.4),inset 0 1px 0 rgba(255,255,255,.3);margin-bottom:6px}',
'.ltr-b2{display:block;width:100%;border:0;background:none;padding:12px;font-size:14px;font-weight:700;color:rgba(255,255,255,.6)}',
'.ltr-sp{position:absolute;left:50%;top:78px;width:7px;height:7px;border-radius:50%;pointer-events:none;opacity:0}',
'@keyframes ltrSpin{to{transform:rotate(360deg)}}',
'@keyframes ltrPulse{0%{transform:scale(.92);opacity:.9}100%{transform:scale(1.25);opacity:0}}',
'@keyframes ltrPulse2{0%,100%{box-shadow:0 0 0 0 rgba(96,165,250,.5)}50%{box-shadow:0 0 0 6px rgba(96,165,250,0)}}',
'@keyframes ltrFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
'@keyframes ltrPop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}',
'@keyframes ltrSp{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}',
'body.light-mode .ltr{background:linear-gradient(180deg,#fff,#eef4ff);border-color:rgba(45,120,255,.3)}body.light-mode .ltr-t{color:#0d1b33}body.light-mode .ltr-s,body.light-mode .ltr-card small{color:#51607a}body.light-mode .ltr-card{background:#fff;border-color:#d8e4fa}body.light-mode .ltr-card b{color:#0d1b33}body.light-mode .ltr-b2{color:#51607a}body.light-mode .ltr-st.d,body.light-mode .ltr.ok .ltr-st{color:#0d1b33}body.light-mode .ltr-dot{background:#fff}',
'@media (prefers-reduced-motion:reduce){.ltr-ring,.ltr-ring2,.ltr-img{animation:none!important}}'
].join('');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var CHK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var cur=null;
function recs(){try{return solicitudesGlobales.recargas||[]}catch(e){return[]}}
function mio(r){try{return String(r.correo||'').toLowerCase()===String(usuarioActual.correo||'').toLowerCase()}catch(e){return false}}
function fase(r){var e=String(r&&r.estado||'');if(/complet|aprob|entreg/i.test(e))return'ok';if(/cancel|rechaz|fall|reembols/i.test(e))return'bad';return'go'}
function cerrar(){if(!cur)return;clearInterval(cur.iv);var b=cur.el;b.classList.remove('on');setTimeout(function(){b.remove()},250);cur=null}
function chispas(el){
 try{var o=el.querySelector('.ltr-orb');for(var i=0;i<14;i++){var s=document.createElement('i');s.className='ltr-sp';var a=Math.PI*2*i/14,d=60+Math.random()*30;
  s.style.cssText='--dx:'+Math.cos(a)*d+'px;--dy:'+Math.sin(a)*d+'px;background:'+(i%2?'#4ade80':'#9fd0ff')+';animation:ltrSp .8s ease-out '+(i*0.02)+'s forwards;top:60px;left:60px';o.appendChild(s);setTimeout((function(n){return function(){n.remove()}})(s),1100)}}catch(e){}
}
function pintar(){
 if(!cur)return;var r=recs()[cur.i];if(!r)return;var f=fase(r),el=cur.el.querySelector('.ltr');
 var antes=cur.f;cur.f=f;
 el.className='ltr'+(f==='ok'?' ok':f==='bad'?' bad':'');
 var k=el.querySelector('.ltr-k'),t=el.querySelector('.ltr-t'),s=el.querySelector('.ltr-s'),stp=el.querySelectorAll('.ltr-st');
 var nom=(r.detalle||'tu recarga');
 if(f==='go'){k.textContent='Pago confirmado';t.textContent='Tu recarga está en camino';s.textContent='La estamos enviando a tu cuenta del juego. Normalmente tarda unos segundos.';
  stp[0].className='ltr-st d';stp[1].className='ltr-st a';stp[2].className='ltr-st'}
 else if(f==='ok'){k.textContent='Entregado';t.textContent='¡Ya llegó a tu cuenta!';s.textContent='Tu recarga de '+nom+' ya está en tu cuenta del juego. ¡A disfrutar!';
  stp.forEach(function(x){x.className='ltr-st d'});if(antes!=='ok'){chispas(el);try{navigator.vibrate&&navigator.vibrate([60,40,90])}catch(e){}}}
 else{k.textContent='No se pudo completar';t.textContent='Tu saldo fue devuelto';s.textContent='No pudimos entregar esta recarga. Tu ORO LT ya volvió a tu cuenta; puedes intentarlo de nuevo.';
  stp[0].className='ltr-st d';stp[1].className='ltr-st d';stp[2].className='ltr-st x'}
 el.querySelector('.ltr-stl').textContent=f==='ok'?'Entregado':f==='bad'?'Cancelado':'Entregando…';
 cur.fin=(f!=='go');
}
function abrir(i){
 var r=recs()[i];if(!r)return;if(cur)cerrar();
 var img='';try{img=imagenPaqueteDe(r)}catch(e){}
 var b=document.createElement('div');b.className='ltr-bg';
 b.innerHTML='<div class="ltr"><div class="ltr-orb"><div class="ltr-ring2"></div><div class="ltr-ring"></div><img class="ltr-img" alt="" src="'+esc(img)+'"><div class="ltr-chk">'+CHK+'</div></div>'+
 '<div class="ltr-k"></div><h2 class="ltr-t"></h2><p class="ltr-s"></p>'+
 '<div class="ltr-steps"><div class="ltr-st"><span class="ltr-dot">'+CHK+'</span>Pago</div><div class="ltr-st"><span class="ltr-dot">'+CHK+'</span><span class="ltr-stl">Entregando…</span></div><div class="ltr-st"><span class="ltr-dot">'+CHK+'</span>En tu cuenta</div></div>'+
 '<div class="ltr-card"><div><b>'+esc(r.detalle||'')+((r.unidad&&String(r.detalle||'').toLowerCase().indexOf(String(r.unidad).toLowerCase())<0&&!/diamant|robux|bonds|cp$|bc$/i.test(String(r.detalle||'')))?' '+esc(r.unidad):'')+'</b><small>ID '+esc(r.idJugador||'')+(r.server?' · Servidor '+esc(r.server):'')+'</small></div><div class="ltr-pr">'+esc(r.precio)+' ORO LT</div></div>'+
 '<div class="ltr-no">PEDIDO #'+esc(String(r.id||'').slice(-8))+'</div>'+
 '<button class="ltr-b1" type="button">Ver mi pedido</button><button class="ltr-b2" type="button">Seguir comprando</button></div>';
 document.body.appendChild(b);requestAnimationFrame(function(){b.classList.add('on')});
 cur={el:b,i:i,f:'',iv:0};
 b.querySelector('.ltr-b1').onclick=function(){var k=cur&&cur.i;cerrar();try{verComprobanteRecarga(k)}catch(e){}};
 b.querySelector('.ltr-b2').onclick=function(){cerrar();try{irASelectorJuegos()}catch(e){}};
 pintar();
 cur.iv=setInterval(function(){if(cur&&cur.fin)return;try{if(typeof traerEstadoFresco==='function')traerEstadoFresco()}catch(e){}},3500);
 var iv2=setInterval(function(){if(!cur){clearInterval(iv2);return}pintar()},800);
}
window.__ltRecargaPantalla=abrir;
/* detectar la compra: al tocar COMPLETAR RECARGA se espera la recarga nueva del usuario */
document.addEventListener('click',function(ev){
 var bt=ev.target.closest&&ev.target.closest('.btn-main');if(!bt||!/completar recarga/i.test(bt.textContent||''))return;
 var antes={};recs().forEach(function(r){antes[String(r.id)]=1});var n=0;
 var w=setInterval(function(){n++;var L=recs();for(var i=L.length-1;i>=0;i--){var r=L[i];if(mio(r)&&!antes[String(r.id)]){clearInterval(w);abrir(i);return}}if(n>40)clearInterval(w)},500);
},true);
})();
