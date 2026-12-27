/* Lester Tienda: Referidos con estilo nuevo (tarjeta con hexágonos, estadísticas, código, QR). Solo cambia cómo se ve. */
(function(){
function $(i){return document.getElementById(i)}
function E(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var HEX="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cg fill='none' stroke='%COL%' stroke-opacity='.32' stroke-width='1'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16'/%3E%3C/g%3E%3C/svg%3E\")";
var A=':not(#a):not(#b):not(#c):not(#d)';
var c=document.createElement('style');c.id='lt-rf2';
c.textContent=
'#seccion-referidos.rf2-on>.rf-card:not(.rf2-keep){display:none!important}'+
'#seccion-referidos.rf2-on>.page-title{display:none}'+
'#rf2{display:flex;flex-direction:column;gap:14px;margin:0 0 14px}'+
'.rf2-hero,.rf2-prem,.rf2-code{position:relative;overflow:hidden;isolation:isolate;border-radius:28px;color:#eef3ff;background:linear-gradient(180deg,#1b2540,#131b30);border:1px solid rgba(110,160,255,.26);box-shadow:0 14px 30px -14px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.07)}'+
'.rf2-hero::before{content:"";position:absolute;right:-10px;top:0;width:75%;height:70%;opacity:.7;z-index:-1;pointer-events:none;background:'+HEX.replace('%COL%','%23ffc21a')+';-webkit-mask-image:radial-gradient(circle at 85% 20%,#000,transparent 70%);mask-image:radial-gradient(circle at 85% 20%,#000,transparent 70%)}'+
'.rf2-hero::after{content:"";position:absolute;left:-10px;bottom:0;width:70%;height:50%;opacity:.5;z-index:-1;pointer-events:none;background:'+HEX.replace('%COL%','%2362a0ff')+';-webkit-mask-image:linear-gradient(90deg,#000,transparent 80%);mask-image:linear-gradient(90deg,#000,transparent 80%)}'+
'.rf2-hero{padding:20px 18px 18px}'+
'.rf2-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}'+
'.rf2-top small{display:block;font-size:.78rem;letter-spacing:3px;font-weight:800;color:#9aa8c4}'+
'.rf2-big{display:flex;align-items:baseline;gap:10px;margin-top:2px}.rf2-big b{font-size:3.1rem;line-height:1.05;font-weight:900;background:linear-gradient(180deg,#fff,#ffe9a8);-webkit-background-clip:text;background-clip:text;color:transparent}.rf2-big span{font-size:1.05rem;font-weight:900;color:#ffe08a}'+
'.rf2-gift{flex:0 0 74px;width:74px;height:74px;border-radius:24px;display:grid;place-items:center;transform:rotate(6deg);background:radial-gradient(circle at 50% 30%,rgba(255,194,26,.22),rgba(255,194,26,.05));border:1.5px solid rgba(255,200,40,.5);box-shadow:0 0 24px rgba(255,194,26,.28),inset 0 0 14px rgba(255,194,26,.12);animation:rf2Fl 3s ease-in-out infinite}'+
'.rf2-gift svg{width:38px;height:38px;fill:none;stroke:#ffd23a;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'@keyframes rf2Fl{0%,100%{transform:translateY(3px) rotate(6deg)}50%{transform:translateY(-6px) rotate(-3deg)}}'+
'.rf2-note{display:flex;gap:10px;align-items:flex-start;margin:12px 0 16px;font-size:.95rem;line-height:1.4;color:#d6deef}.rf2-note svg{flex:0 0 22px;width:22px;height:22px;fill:none;stroke:#ffd23a;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;margin-top:2px}'+
'.rf2-st{display:grid;grid-template-columns:repeat(3,1fr);border-radius:22px;background:rgba(10,16,32,.55);border:1px solid rgba(140,170,230,.22);overflow:hidden}'+
'.rf2-st>div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 4px 11px;border-left:1px solid rgba(140,170,230,.18)}.rf2-st>div:first-child{border-left:0}'+
'.rf2-st svg{width:22px;height:22px;fill:none;stroke:#3fb6ff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.rf2-st b{font-size:1.7rem;line-height:1.1;font-weight:900;color:#fff}.rf2-st small{font-size:.8rem;color:#a5b2cc;font-weight:700}'+
'.rf2-prem{padding:14px 16px;background:linear-gradient(180deg,rgba(60,48,24,.9),rgba(24,22,22,.95));border-color:rgba(214,158,40,.5)}'+
'.rf2-ph{display:flex;align-items:center;gap:14px}.rf2-tr{flex:0 0 52px;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:linear-gradient(180deg,#ffd23a,#f29a0b);box-shadow:0 6px 16px rgba(242,154,11,.4)}.rf2-tr svg{width:28px;height:28px;fill:none;stroke:#2a1a00;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
'.rf2-ph b{display:block;font-size:1.05rem;font-weight:900;color:#fff}.rf2-ph small{display:block;font-size:.84rem;color:#b9bfce;margin-top:2px;line-height:1.35}'+
'.rf2-bar{height:8px;border-radius:9px;background:rgba(255,255,255,.1);margin:12px 0 0;overflow:hidden}.rf2-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ff9d0a,#ffd23a);transition:width .4s}'+
'.rf2-prem #badge-premio-disponible{margin:12px 0 0!important}'+'.rf2-prem #badge-premio-disponible:not(:has(button)){display:none!important}'+
'.rf2-code{padding:18px 16px 16px}.rf2-code h4{margin:0 0 12px;font-size:.8rem;letter-spacing:3px;font-weight:900;color:#9aa8c4}'+
'.rf2-cd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 12px 14px 16px;border-radius:20px;border:1.5px dashed rgba(90,150,255,.6);background:rgba(20,40,100,.35)}.rf2-cd b{font-size:1.7rem;letter-spacing:3px;font-weight:900;color:#6fa8ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}'+
'.rf2-cp{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:11px 16px;border:0;border-radius:999px;color:#fff;font:800 .95rem system-ui,sans-serif;background:linear-gradient(180deg,#2f86ff,#0a5cff);box-shadow:0 8px 18px -6px rgba(10,92,255,.7),inset 0 1px 0 rgba(255,255,255,.35);cursor:pointer}.rf2-cp svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.rf2-lk{display:flex;align-items:center;gap:10px;margin:14px 0;padding:13px 14px;border-radius:16px;background:rgba(6,10,20,.6)}.rf2-lk span{flex:1;min-width:0;font-size:.82rem;color:#c4d0e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rf2-lk button{flex:0 0 auto;border:0;background:none;color:#9fb4dc;padding:2px}.rf2-lk svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
'.rf2-sh{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rf2-sh button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;background:none;color:#fff;font:800 .86rem system-ui,sans-serif;padding:0}.rf2-sh i{width:68px;height:68px;border-radius:20px;display:grid;place-items:center;box-shadow:0 8px 18px -8px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.35)}.rf2-sh i svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
'.rf2-sh .wa i{background:linear-gradient(180deg,#34d96b,#16a64a)}.rf2-sh .tg i{background:linear-gradient(180deg,#3db6ff,#1a86d8)}.rf2-sh .qr i{background:linear-gradient(180deg,#a56bff,#6a3fe0)}.rf2-sh .mas i{background:linear-gradient(180deg,#4d8dff,#2459e0)}'+
'#rf2-qr{position:fixed;inset:0;z-index:100000001;display:none;align-items:center;justify-content:center;background:rgba(3,6,14,.72);padding:20px}#rf2-qr.on{display:flex}'+
'#rf2-qr .bx{width:100%;max-width:340px;border-radius:26px;padding:20px;text-align:center;background:linear-gradient(180deg,#1b2540,#101729);border:1px solid rgba(110,160,255,.3);color:#fff}#rf2-qr canvas{width:240px;height:240px;border-radius:18px;background:#fff;display:block;margin:12px auto}#rf2-qr small{display:block;font-size:.74rem;color:#a5b2cc;word-break:break-all}#rf2-qr button{margin-top:14px;width:100%;padding:13px;border:0;border-radius:14px;background:linear-gradient(180deg,#2f86ff,#0a5cff);color:#fff;font:800 .95rem system-ui,sans-serif}'+
/* más chiquitas y finas */
'#rf2{gap:10px}'+
'.rf2-hero{padding:14px 14px 12px;border-radius:22px}.rf2-prem,.rf2-code{border-radius:22px}'+
'.rf2-top small{font-size:.68rem;letter-spacing:2.5px}.rf2-big b{font-size:2.2rem}.rf2-big span{font-size:.9rem}'+
'.rf2-gift{flex:0 0 54px;width:54px;height:54px;border-radius:18px}.rf2-gift svg{width:28px;height:28px}'+
'.rf2-note{margin:8px 0 11px;font-size:.8rem;gap:8px}.rf2-note svg{flex-basis:18px;width:18px;height:18px}'+
'.rf2-st{border-radius:16px}.rf2-st>div{padding:8px 4px 7px}.rf2-st svg{width:18px;height:18px}.rf2-st b{font-size:1.25rem}.rf2-st small{font-size:.7rem}'+
'.rf2-prem{padding:10px 13px}.rf2-ph{gap:11px}.rf2-tr{flex-basis:40px;width:40px;height:40px;border-radius:13px}.rf2-tr svg{width:22px;height:22px}.rf2-ph b{font-size:.92rem}.rf2-ph small{font-size:.74rem}.rf2-bar{height:6px;margin-top:9px}'+
'.rf2-code{padding:12px 13px 12px}.rf2-code h4{font-size:.68rem;margin-bottom:9px}.rf2-cd{padding:9px 9px 9px 13px;border-radius:15px}.rf2-cd b{font-size:1.25rem;letter-spacing:2px}.rf2-cp{padding:8px 13px;font-size:.82rem}.rf2-cp svg{width:15px;height:15px}'+
'.rf2-lk{margin:10px 0;padding:9px 12px;border-radius:13px}.rf2-lk span{font-size:.72rem}.rf2-lk svg{width:18px;height:18px}'+
'.rf2-sh button{font-size:.72rem;gap:6px}.rf2-sh i{width:50px;height:50px;border-radius:16px}.rf2-sh i svg{width:23px;height:23px}'+
/* lista de invitados con el mismo estilo */
'#seccion-referidos.rf2-on>.rf-card.rf2-keep{border-radius:24px}'+
/* modo claro */
':root[data-theme="light"] .rf2-hero,:root[data-theme="light"] .rf2-code{background:linear-gradient(180deg,#fff,#eef3ff);color:#0b1a3a;border-color:#cfdcf3}:root[data-theme="light"] .rf2-big b{background:linear-gradient(180deg,#e59500,#ffb703);-webkit-background-clip:text;background-clip:text}:root[data-theme="light"] .rf2-big span{color:#c27a00}:root[data-theme="light"] .rf2-note,:root[data-theme="light"] .rf2-top small,:root[data-theme="light"] .rf2-st small,:root[data-theme="light"] .rf2-code h4{color:#53638a}:root[data-theme="light"] .rf2-st{background:#f4f7ff;border-color:#d5def5}:root[data-theme="light"] .rf2-st b,:root[data-theme="light"] .rf2-sh button{color:#0b1a3a}:root[data-theme="light"] .rf2-lk{background:#f4f7ff}:root[data-theme="light"] .rf2-lk span{color:#27365e}:root[data-theme="light"] .rf2-prem{background:linear-gradient(180deg,#fff8e6,#fff);border-color:#ecc56a}:root[data-theme="light"] .rf2-ph b{color:#0b1a3a}:root[data-theme="light"] .rf2-ph small{color:#5b6684}:root[data-theme="light"] .rf2-cd{background:#eaf1ff}';
document.head.appendChild(c);
var IC={
 gift:'<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
 spark:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
 users:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.8c1.8.7 3 2.4 3 5.2"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 ok:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/></svg>',
 cup:'<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/></svg>',
 copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
 wa:'<svg viewBox="0 0 24 24"><path d="M4 20l1.2-4A8 8 0 1 1 8 18.8z"/></svg>',
 tg:'<svg viewBox="0 0 24 24"><path d="M21 3L3 10.5l6 2.2L11.5 20l3.2-4.5L19 19zM9 12.7L21 3"/></svg>',
 qr:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/></svg>',
 mas:'<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>'};
function usuario(){return typeof usuarioActual!=='undefined'&&usuarioActual&&!usuarioActual.invitado?usuarioActual:null}
function enlace(){try{return enlaceRef()}catch(e){return location.origin+location.pathname+'?ref='+encodeURIComponent((usuario()||{}).nombre||'')}}
function datos(){var u=usuario();if(!u)return null;var L=[];try{L=listaUsuariosGlobales.filter(function(l){return l.referidoPor&&l.referidoPor.toLowerCase().trim()===u.nombre.toLowerCase().trim()})}catch(e){}
 var S=typeof solicitudesGlobales!=='undefined'?solicitudesGlobales:{recargas:[],depositos:[]},D=S.depositos||[],R=S.recargas||[];
 function mine(x,l){return (x.correo||'').toLowerCase()===(l.correo||'').toLowerCase()}
 var val=0,cam=0;L.forEach(function(l){var v=D.some(function(d){return mine(d,l)&&d.estado==='Aprobado'})||R.some(function(d){return mine(d,l)&&(d.estado==='Completado'||d.estado==='Aprobada')})||l.recargasCount>0;
  if(v)val++;else if(D.some(function(d){return mine(d,l)&&/pend|esper|creada/i.test(String(d.estado||''))}))cam++});
 return{inv:L.length,cam:cam,val:val,oro:Number(u.refOro||u.gananciaRefOro||0)}}
function fm(n){return n.toFixed(2).replace('.',',')}
function build(){var s=$('seccion-referidos');if(!s||$('rf2'))return;var cards=s.querySelectorAll(':scope>.rf-card');if(cards.length<3)return;
 var w=document.createElement('div');w.id='rf2';
 w.innerHTML='<div class="rf2-hero"><div class="rf2-top"><div><small>HAS GANADO</small><div class="rf2-big"><b id="rf2-oro">0</b><span id="rf2-un">recargas</span></div></div><div class="rf2-gift">'+IC.gift+'</div></div>'+
 '<p class="rf2-note">'+IC.spark+'<span>Al llegar a 5 referidos válidos obtienes la primera oferta del juego que elijas.</span></p>'+
 '<div class="rf2-st"><div>'+IC.users+'<b id="rf2-inv">0</b><small>Invitados</small></div><div>'+IC.clock+'<b id="rf2-cam">0</b><small>En camino</small></div><div>'+IC.ok+'<b id="rf2-val">0</b><small>Válidos</small></div></div></div>'+
 '<div class="rf2-prem"><div class="rf2-ph"><span class="rf2-tr">'+IC.cup+'</span><span><b>Premios por invitar</b><small id="rf2-pt">Te faltan 5 amigos válidos para tu próximo premio</small></span></div><div class="rf2-bar"><i id="rf2-pb" style="width:0%"></i></div></div>'+
 '<div class="rf2-code"><h4>TU CÓDIGO</h4><div class="rf2-cd"><b id="rf2-cod"></b><button type="button" class="rf2-cp" data-r="cod">'+IC.copy+'Copiar</button></div>'+
 '<div class="rf2-lk"><span id="rf2-lk"></span><button type="button" data-r="lnk" aria-label="Copiar enlace">'+IC.copy+'</button></div>'+
 '<div class="rf2-sh"><button type="button" class="wa" data-r="wa"><i>'+IC.wa+'</i>WhatsApp</button><button type="button" class="tg" data-r="tg"><i>'+IC.tg+'</i>Telegram</button><button type="button" class="qr" data-r="qr"><i>'+IC.qr+'</i>QR</button><button type="button" class="mas" data-r="mas"><i>'+IC.mas+'</i>Más</button></div></div>';
 cards[0].parentNode.insertBefore(w,cards[0]);
 var pr=$('badge-premio-disponible');if(pr)w.querySelector('.rf2-prem').appendChild(pr);
 cards[1].classList.add('rf2-keep');s.classList.add('rf2-on')}
function pinta(){try{build();var d=datos();if(!d||!$('rf2'))return;var u=usuario();
 function t(i,v){var e=$(i);if(e&&e.textContent!==String(v))e.textContent=v}
 var gan=Math.floor(d.val/5);t('rf2-oro',gan);t('rf2-un',gan===1?'recarga':'recargas');t('rf2-inv',d.inv);t('rf2-cam',d.cam);t('rf2-val',d.val);
 var rp=u.premioRef5?Math.max(0,d.val-5):d.val,f=Math.max(0,5-rp);
 t('rf2-pt',f>0?'Te faltan '+f+' '+(f===1?'amigo válido':'amigos válidos')+' para tu próximo premio':'¡Ya puedes reclamar tu premio!');
 var b=$('rf2-pb');if(b)b.style.width=Math.min(100,rp/5*100)+'%';
 t('rf2-cod',String(u.nombre||'').toUpperCase());var l=enlace();t('rf2-lk',l)}catch(e){}}
function qr(){var l=enlace(),o=$('rf2-qr');if(!o){o=document.createElement('div');o.id='rf2-qr';o.innerHTML='<div class="bx"><b>Tu QR de referido</b><canvas width="240" height="240"></canvas><small></small><button type="button">Cerrar</button></div>';document.body.appendChild(o);
  o.addEventListener('click',function(e){if(e.target===o||e.target.tagName==='BUTTON')o.classList.remove('on')})}
 o.querySelector('small').textContent=l;var cv=o.querySelector('canvas'),M=null;try{M=ltQR.encode(l)}catch(e){}
 if(M){var n=M.length,qz=2,s=Math.floor(240/(n+qz*2)),W=s*(n+qz*2);cv.width=cv.height=W;var c2=cv.getContext('2d');c2.fillStyle='#fff';c2.fillRect(0,0,W,W);c2.fillStyle='#0b1a3a';
  for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(M[y][x])c2.fillRect((x+qz)*s,(y+qz)*s,s,s)}
 o.classList.add('on')}
function copia(t){try{navigator.clipboard.writeText(t);return}catch(e){}try{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#rf2 [data-r]');if(!b)return;var r=b.getAttribute('data-r'),l=enlace(),u=usuario(),m='Recarga tus juegos en Lester Tienda con mi enlace: '+l;
 if(r==='cod')copia(String((u||{}).nombre||''));else if(r==='lnk')copia(l);
 else if(r==='wa')window.open('https://wa.me/?text='+encodeURIComponent(m),'_blank');
 else if(r==='tg')window.open('https://t.me/share/url?url='+encodeURIComponent(l)+'&text='+encodeURIComponent('Recarga tus juegos en Lester Tienda'),'_blank');
 else if(r==='qr')qr();else if(r==='mas'){try{compartirEnlaceRef()}catch(x){}}});
var a=window.actualizarPerfilUI;if(typeof a==='function')window.actualizarPerfilUI=function(){var r=a.apply(this,arguments);pinta();return r};
setInterval(function(){var s=$('seccion-referidos');if(s&&s.offsetParent)pinta()},1500);
setTimeout(pinta,800);
})();
