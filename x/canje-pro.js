/* Canjear códigos de ORO LT (cliente) + generador de códigos (panel CEO) */
(function(){
var BASE='https://tienda.lester-tiendadiamantes.workers.dev';
function $(i){return document.getElementById(i)}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function U(){try{return usuarioActual}catch(e){return null}}
function cab(){try{return cabecerasApi()}catch(e){return{'Content-Type':'application/json'}}}
function post(r,x,adm){x=x||{};if(!adm){var u=U();if(!u)return Promise.reject();x.correo=u.correo;x.pass=u.pass}
 return fetch(BASE+r,{method:'POST',headers:cab(),body:JSON.stringify(x)}).then(function(a){return a.json().catch(function(){return{}}).then(function(j){j._st=a.status;return j})})}
function av(t,k){try{aviso(t,k||'',2600)}catch(e){try{mostrarNotificacion(t)}catch(x){}}}
function fm(n){n=Number(n)||0;return n.toFixed(2)}
var HX="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cg fill='none' stroke='%2362a0ff' stroke-opacity='.34' stroke-width='1'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16'/%3E%3C/g%3E%3C/svg%3E\")";
var GIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M7.5 8a2.5 2.5 0 1 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 1 1 0 5"/></svg>';
var BOLT='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
var LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';

var css=document.createElement('style');css.id='lt-canje-css';css.textContent=
'#lt-cj{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;overflow-y:auto;-webkit-overflow-scrolling:touch;background:radial-gradient(ellipse at 50% 0,#173266 0,#0a1226 52%,#060a16 100%);color:#eaf2ff;font-family:inherit}'+
'#lt-cj.on{display:flex}'+
'#lt-cj::before{content:"";position:fixed;z-index:0;right:0;top:0;width:75%;height:55%;pointer-events:none;background:'+HX+';opacity:.7;-webkit-mask-image:linear-gradient(270deg,#000 10%,transparent 95%),linear-gradient(180deg,#000 50%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(270deg,#000 10%,transparent 95%),linear-gradient(180deg,#000 50%,transparent);mask-composite:intersect}'+
'#lt-cj>*{position:relative;z-index:1}'+
'#lt-cj .cj-top{padding:calc(10px + env(safe-area-inset-top)) 14px 6px}'+
'#lt-cj .cj-wrap{padding:6px 18px 28px;max-width:520px;width:100%;margin:0 auto;box-sizing:border-box}'+
'#lt-cj .cj-hero{display:flex;align-items:center;gap:14px;margin:8px 0 4px}'+
'#lt-cj .cj-ic{flex:0 0 66px;height:66px;border-radius:22px;display:grid;place-items:center;color:#fff;background:linear-gradient(180deg,#4f9bff,#2467ea);box-shadow:0 12px 30px rgba(36,103,234,.55),inset 0 1px 0 rgba(255,255,255,.4);animation:cjf 3.2s ease-in-out infinite}'+
'#lt-cj .cj-ic svg{width:34px;height:34px}@keyframes cjf{50%{transform:translateY(-5px)}}'+
'#lt-cj .cj-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border-radius:999px;font-weight:800;font-size:.7rem;letter-spacing:.09em;color:#ffd36b;background:rgba(255,190,60,.12);border:1px solid rgba(255,190,60,.35)}'+
'#lt-cj .cj-pill svg{width:14px;height:14px}'+
'#lt-cj h1{margin:12px 0 6px;font:800 2.5rem/.98 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.01em;color:#fff}'+
'#lt-cj .cj-sub{margin:0 0 18px;font-size:.95rem;line-height:1.45;color:#a9bbdb}#lt-cj .cj-sub b{color:#fff}'+
'#lt-cj .cj-card{position:relative;overflow:hidden;border-radius:24px;padding:18px 16px 16px;background:linear-gradient(180deg,#121c38,#0b1329);border:1px solid rgba(110,160,255,.22);box-shadow:0 14px 34px rgba(0,0,0,.4)}'+
'#lt-cj .cj-card::after{content:"";position:absolute;right:-14px;top:0;width:60%;height:100%;pointer-events:none;background:'+HX+';opacity:.5;-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
'#lt-cj .cj-card>*{position:relative;z-index:1}'+
'#lt-cj .cj-lab{text-align:center;font-size:.86rem;color:#8fa6cf;margin-bottom:8px}'+
'#lt-cj .cj-box{display:flex;align-items:center;gap:8px;border-radius:18px;padding:6px 6px 6px 14px;background:rgba(5,9,22,.6);border:1.5px dashed rgba(110,160,255,.45);transition:border-color .2s,box-shadow .2s}'+
'#lt-cj .cj-box:focus-within{border-color:#5aa0ff;box-shadow:0 0 0 4px rgba(70,130,255,.18)}'+
'#lt-cj .cj-box.err{border-color:#ff6b7a;box-shadow:0 0 0 4px rgba(255,90,110,.15)}'+
'#lt-cj input{flex:1;min-width:0;width:100%;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;color:#fff!important;text-align:center;font:700 1.45rem/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;padding:12px 0!important;text-transform:uppercase}'+
'#lt-cj input::placeholder{color:#6f84ad;opacity:1;letter-spacing:.08em;font-weight:600}'+
'#lt-cj .cj-paste{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;padding:11px 14px;border-radius:14px;font-weight:800;font-size:.82rem;color:#bcd6ff;background:rgba(70,130,255,.18);border:1px solid rgba(110,160,255,.35);cursor:pointer}'+
'#lt-cj .cj-paste svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'#lt-cj .cj-msg{min-height:20px;margin:10px 2px 0;font-size:.84rem;text-align:center;font-weight:700}#lt-cj .cj-msg.e{color:#ff8a98}'+
'#lt-cj .cj-go{width:100%;margin-top:10px;padding:16px;border:0;border-radius:18px;font-weight:900;font-size:1.05rem;color:#fff;cursor:pointer;background:linear-gradient(180deg,#4a93ff,#2159de);box-shadow:0 10px 26px rgba(36,103,234,.5),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .12s,opacity .2s}'+
'#lt-cj .cj-go:active{transform:scale(.98)}#lt-cj .cj-go:disabled{opacity:.45;box-shadow:none}'+
'#lt-cj .cj-info{margin-top:16px;display:flex;flex-direction:column;gap:10px}'+
'#lt-cj .cj-it{display:flex;align-items:center;gap:10px;font-size:.88rem;color:#c5d3ee}#lt-cj .cj-it svg{flex:0 0 18px;width:18px;height:18px}#lt-cj .cj-it.y{color:#ffd36b}#lt-cj .cj-it.y b{color:#ffd36b}#lt-cj .cj-it b{color:#fff}#lt-cj .cj-it.g{color:#8fa6cf}'+
'#lt-cj .cj-sal{margin-top:14px;display:flex;justify-content:space-between;align-items:center;padding:13px 15px;border-radius:16px;background:rgba(70,130,255,.1);border:1px solid rgba(110,160,255,.2);font-size:.86rem;color:#a9bbdb}#lt-cj .cj-sal b{color:#fff;font-size:1.05rem}'+
'#lt-cj .cj-ok{display:none}#lt-cj.done .cj-ok{display:block}#lt-cj.done .cj-form{display:none}'+
'#lt-cj .cj-ok{text-align:center;padding:0}'+
'#lt-cj .cj-stage{position:relative;height:250px;margin:0 -10px}#lt-cj .cj-glow{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,rgba(70,150,255,.55),rgba(70,150,255,0) 65%);animation:cjg 2.4s ease-in-out infinite}@keyframes cjg{50%{transform:scale(1.15);opacity:.75}}'+
'#lt-cj .cj-ring{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid rgba(110,170,255,.7);opacity:0;animation:cjr 2.2s ease-out infinite}#lt-cj .cj-ring.r2{animation-delay:.7s}#lt-cj .cj-ring.r3{animation-delay:1.4s}@keyframes cjr{0%{transform:scale(.7);opacity:.9}100%{transform:scale(2.3);opacity:0}}'+
'#lt-cj .cj-coinw{position:absolute;left:50%;top:50%;width:124px;height:124px;margin:-62px 0 0 -62px;perspective:600px;animation:cjin .9s cubic-bezier(.2,1.3,.4,1) both}@keyframes cjin{from{transform:scale(.2) rotate(-25deg);opacity:0}}'+
'#lt-cj .cj-coin{display:block;width:124px;height:124px;filter:drop-shadow(0 10px 22px rgba(40,110,255,.7));animation:cjs 1.1s cubic-bezier(.3,1.2,.4,1) .1s both}@keyframes cjs{from{transform:rotateY(540deg)}}'+
'#lt-cj .cj-badge{position:absolute;right:-12px;bottom:-8px;width:54px;height:54px;border-radius:50%;background:linear-gradient(180deg,#3fe093,#13a35e);box-shadow:0 8px 20px rgba(19,163,94,.6),0 0 0 4px #0a1226;display:grid;place-items:center;animation:cjb .55s cubic-bezier(.2,1.6,.4,1) .85s both}@keyframes cjb{from{transform:scale(0);opacity:0}}'+
'#lt-cj .cj-badge svg{width:36px;height:36px;fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}#lt-cj .cj-bc{stroke:rgba(255,255,255,.28);stroke-width:2.5}#lt-cj .cj-bp{stroke-dasharray:40;animation:cjd .45s ease-out 1.25s both}@keyframes cjd{from{stroke-dashoffset:40}}'+
'#lt-cj .cj-conf{position:absolute;left:50%;top:50%;width:0;height:0}#lt-cj .cj-conf i{position:absolute;left:0;top:0;width:8px;height:14px;border-radius:2px;opacity:0;animation:cjc 1.5s cubic-bezier(.1,.7,.3,1) 1.2s both}@keyframes cjc{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}'+
'#lt-cj .cj-tt{margin-top:2px;font:800 1.05rem/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#4fe3a0;animation:cju .5s ease .9s both}@keyframes cju{from{opacity:0;transform:translateY(12px)}}'+
'#lt-cj .cj-ok .cj-gan{margin-top:8px;font-size:4rem;animation:cju .5s ease 1s both;text-shadow:0 6px 26px rgba(70,140,255,.55)}#lt-cj .cj-ok .cj-gan small{font-size:1.2rem}'+
'#lt-cj .cj-sb{margin:6px 0 16px;color:#a9bbdb;font-size:.9rem;animation:cju .5s ease 1.1s both}'+
'#lt-cj .cj-rc{position:relative;overflow:hidden;text-align:left;border-radius:22px;padding:6px 16px;background:linear-gradient(180deg,#121c38,#0b1329);border:1px solid rgba(110,160,255,.22);box-shadow:0 12px 30px rgba(0,0,0,.35);animation:cju .55s ease 1.2s both}'+
'#lt-cj .cj-rc::after{content:"";position:absolute;right:-14px;top:0;width:55%;height:100%;pointer-events:none;background:'+HX+';opacity:.45;-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
'#lt-cj .cj-r{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid rgba(110,160,255,.14);font-size:.88rem;color:#9db1d6}#lt-cj .cj-r:last-child{border:0}#lt-cj .cj-r b{color:#fff;font-weight:800;text-align:right}'+
'#lt-cj .cj-r b.mo{font:700 .86rem ui-monospace,Menlo,monospace;letter-spacing:.05em}#lt-cj .cj-r b.gr{color:#4fe3a0}#lt-cj .cj-r b.ok{display:inline-flex;align-items:center;gap:7px;color:#4fe3a0}#lt-cj .cj-r b.ok i{width:8px;height:8px;border-radius:50%;background:#4fe3a0;box-shadow:0 0 10px #4fe3a0}'+
'#lt-cj .cj-r.hl b{font-size:1.15rem;color:#8fc0ff}'+
'#lt-cj .cj-2{width:100%;margin-top:10px;padding:14px;border-radius:16px;font-weight:800;font-size:.95rem;color:#bcd6ff;background:rgba(70,130,255,.14);border:1px solid rgba(110,160,255,.3);cursor:pointer}'+
'html[data-theme=light] #lt-cj .cj-rc,body.light-mode #lt-cj .cj-rc{background:linear-gradient(180deg,#fff,#eaf1fd);border-color:#c3d4f3}html[data-theme=light] #lt-cj .cj-r,body.light-mode #lt-cj .cj-r{color:#52658a;border-color:#d5e1f6}html[data-theme=light] #lt-cj .cj-r b,body.light-mode #lt-cj .cj-r b{color:#0d1830}html[data-theme=light] #lt-cj .cj-r b.gr,html[data-theme=light] #lt-cj .cj-r b.ok,body.light-mode #lt-cj .cj-r b.gr,body.light-mode #lt-cj .cj-r b.ok{color:#0f9a58}html[data-theme=light] #lt-cj .cj-r.hl b,body.light-mode #lt-cj .cj-r.hl b{color:#1d4fb8}html[data-theme=light] #lt-cj .cj-2,body.light-mode #lt-cj .cj-2{color:#1d4fb8;background:#e3edff;border-color:#b8cdf0}'+
/* claro */
'html[data-theme=light] #lt-cj,body.light-mode #lt-cj{background:radial-gradient(ellipse at 50% 0,#dbe8ff 0,#eef3fb 55%,#e6eefb 100%);color:#0d1830}'+
'html[data-theme=light] #lt-cj h1,body.light-mode #lt-cj h1,html[data-theme=light] #lt-cj .cj-sub b,body.light-mode #lt-cj .cj-sub b,html[data-theme=light] #lt-cj .cj-it b,body.light-mode #lt-cj .cj-it b,html[data-theme=light] #lt-cj .cj-sal b,body.light-mode #lt-cj .cj-sal b,html[data-theme=light] #lt-cj .cj-gan,body.light-mode #lt-cj .cj-gan{color:#0d1830}'+
'html[data-theme=light] #lt-cj .cj-sub,body.light-mode #lt-cj .cj-sub,html[data-theme=light] #lt-cj .cj-lab,body.light-mode #lt-cj .cj-lab,html[data-theme=light] #lt-cj .cj-it,body.light-mode #lt-cj .cj-it,html[data-theme=light] #lt-cj .cj-sal,body.light-mode #lt-cj .cj-sal,html[data-theme=light] #lt-cj .cj-ok p,body.light-mode #lt-cj .cj-ok p{color:#46598a}'+
'html[data-theme=light] #lt-cj .cj-card,body.light-mode #lt-cj .cj-card{background:linear-gradient(180deg,#fff,#eaf1fd);border-color:#c3d4f3;box-shadow:0 10px 26px rgba(36,87,255,.12)}'+
'html[data-theme=light] #lt-cj .cj-box,body.light-mode #lt-cj .cj-box{background:#f4f8ff;border-color:#8eb0ea}'+
'html[data-theme=light] #lt-cj input,body.light-mode #lt-cj input{color:#0d1830!important}html[data-theme=light] #lt-cj input::placeholder,body.light-mode #lt-cj input::placeholder{color:#8a9bbd}'+
'html[data-theme=light] #lt-cj .cj-paste,body.light-mode #lt-cj .cj-paste{color:#1d4fb8;background:#e3edff}'+
'html[data-theme=light] #lt-cj .cj-pill,body.light-mode #lt-cj .cj-pill{color:#9a6200;background:#fff2d6;border-color:#f0c878}html[data-theme=light] #lt-cj .cj-it.y,body.light-mode #lt-cj .cj-it.y,html[data-theme=light] #lt-cj .cj-it.y b,body.light-mode #lt-cj .cj-it.y b{color:#9a6200}'+
'html[data-theme=light] #lt-cj .cj-sal,body.light-mode #lt-cj .cj-sal{background:#e8f0ff;border-color:#c3d4f3}'+
/* CEO */
'.cjc-row{display:flex;gap:8px;margin-bottom:8px}.cjc-row>div{flex:1;min-width:0}.cjc-row label{display:block;font-size:.72rem;font-weight:800;margin-bottom:4px;color:var(--text-muted)}'+
'.cjc-card{position:relative;overflow:hidden;margin:10px 0;border-radius:20px;padding:16px;background:linear-gradient(180deg,#121c38,#0b1329);border:1px solid rgba(110,160,255,.25);color:#fff}'+
'.cjc-card::after{content:"";position:absolute;right:-12px;top:0;width:55%;height:100%;pointer-events:none;background:'+HX+';opacity:.5;-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}.cjc-card>*{position:relative;z-index:1}'+
'.cjc-p{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;font-weight:800;font-size:.64rem;letter-spacing:.09em;color:#ffd36b;background:rgba(255,190,60,.12);border:1px solid rgba(255,190,60,.35)}.cjc-p svg{width:13px;height:13px}'+
'.cjc-t{font:800 1.9rem/1 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;margin:10px 0 2px}.cjc-s{font-size:.82rem;color:#a9bbdb;margin-bottom:12px}.cjc-s b{color:#fff}'+
'.cjc-code{border-radius:16px;padding:10px;text-align:center;background:rgba(5,9,22,.6);border:1.5px dashed rgba(110,160,255,.45)}.cjc-code small{display:block;font-size:.74rem;color:#8fa6cf;margin-bottom:2px}.cjc-code b{display:block;font:700 1.25rem/1.3 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.05em;color:#fff;word-break:break-all;user-select:all}'+
'.cjc-n{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:.78rem;color:#ffd36b;font-weight:800}.cjc-n svg{width:15px;height:15px}.cjc-n.g{color:#8fa6cf;font-weight:600}'+
'.cjc-b{display:flex;gap:8px;margin-top:12px}.cjc-b button{flex:1;padding:11px 8px;border-radius:13px;border:1px solid rgba(110,160,255,.35);background:rgba(70,130,255,.18);color:#cfe1ff;font-weight:800;font-size:.8rem;cursor:pointer}.cjc-b button.m{background:linear-gradient(180deg,#4a93ff,#2159de);border:0;color:#fff}'+
'.cjc-h{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-top:1px dashed var(--border-color);font-size:.76rem}.cjc-h code{font:700 .8rem ui-monospace,Menlo,monospace;letter-spacing:.03em;color:var(--text-main)}.cjc-h small{display:block;color:var(--text-muted);font-size:.68rem}.cjc-h .st{font-weight:800;font-size:.68rem;padding:3px 9px;border-radius:999px}.st.a{background:rgba(22,180,90,.16);color:#16b45a}.st.u{background:rgba(150,160,180,.2);color:var(--text-muted)}.st.n{background:rgba(255,80,90,.15);color:#ff6b7a}';
document.head.appendChild(css);

/* ===== Cliente: pantalla Canjear ===== */
function coin(){var i=document.querySelector('#seccion-wallet img[src*="svg"],.lw-card img');return''}
function init(){if($('lt-cj'))return;
 document.body.insertAdjacentHTML('beforeend','<div id="lt-cj"><div class="cj-top"><button class="back-btn bk-bar" id="cj-x" data-bk="1"><span class="bk-ar"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 5l-7 7 7 7"/></svg></span><span class="bk-t">Canjear código</span></button></div>'+
 '<div class="cj-wrap"><div class="cj-form"><div class="cj-hero"><span class="cj-ic">'+GIFT+'</span><div><span class="cj-pill">'+GIFT+'CÓDIGO DE PREMIO</span></div></div>'+
 '<h1>Canjea tu código</h1><p class="cj-sub">Escribe o pega tu código y recibe al instante el <b>ORO LT</b> que trae, directo en tu wallet.</p>'+
 '<div class="cj-card"><div class="cj-lab">Tu código</div><div class="cj-box" id="cj-box"><input id="cj-in" type="text" inputmode="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="24" placeholder="LT-XXXX-XXXX"><button type="button" class="cj-paste" id="cj-pe"><svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="4" rx="1"/><path d="M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/></svg>Pegar</button></div>'+
 '<div class="cj-msg" id="cj-m"></div><button class="cj-go" id="cj-go" disabled>Canjear código</button></div>'+
 '<div class="cj-info"><div class="cj-it y">'+BOLT+'<span><b style="color:inherit">Solo el primero</b> que lo canjee se lo lleva</span></div><div class="cj-it">'+GIFT+'<span>Cada código se usa <b>una sola vez</b></span></div><div class="cj-it g">'+LOCK+'<span>Nunca te pediremos contraseña, códigos ni pagos por mensaje.</span></div></div>'+
 '<div class="cj-sal"><span>Tu saldo actual</span><b id="cj-sal">0.00 ORO LT</b></div></div>'+
 '<div class="cj-ok"><div class="cj-stage" id="cj-st"><i class="cj-glow"></i><i class="cj-ring r1"></i><i class="cj-ring r2"></i><i class="cj-ring r3"></i><div class="cj-conf" id="cj-cf"></div><div class="cj-coinw"><i class="lt-coin cj-coin"></i><span class="cj-badge"><svg viewBox="0 0 52 52"><circle class="cj-bc" cx="26" cy="26" r="23"/><path class="cj-bp" d="M15 27l8 8 15-17"/></svg></span></div></div>'+
 '<div class="cj-tt">¡Código canjeado!</div><div class="cj-gan">+<span id="cj-g">0.00</span><small>ORO LT</small></div><p class="cj-sb">Ya está en tu wallet y listo para usar.</p>'+
 '<div class="cj-rc"><div class="cj-r"><span>Estado</span><b class="ok"><i></i>Acreditado</b></div><div class="cj-r"><span>Código</span><b class="mo" id="cj-rc1">—</b></div><div class="cj-r"><span>Recibido</span><b class="gr" id="cj-rc2">—</b></div><div class="cj-r"><span>Saldo anterior</span><b id="cj-rc3">—</b></div><div class="cj-r hl"><span>Nuevo saldo</span><b id="cj-ns">—</b></div><div class="cj-r"><span>Fecha</span><b id="cj-rc4">—</b></div></div>'+
 '<button class="cj-go" id="cj-fin">Ir a mi wallet</button><button class="cj-2" id="cj-otro">Canjear otro código</button></div></div></div>');
 $('cj-x').onclick=cierra;$('cj-fin').onclick=function(){cierra();try{cambiarSeccion('wallet',document.getElementById('nav-btn-wallet'))}catch(e){}};$('cj-otro').onclick=function(){var el=$('lt-cj');el.classList.remove('done');$('cj-in').value='';$('cj-go').disabled=true;msg('');el.scrollTop=0;setTimeout(function(){$('cj-in').focus()},50)};
 var inp=$('cj-in');
 function norm(){var v=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(inp.value!==v)inp.value=v;$('cj-go').disabled=v.length<8;$('cj-box').classList.remove('err');$('cj-m').textContent='';$('cj-m').className='cj-msg'}
 inp.addEventListener('input',norm);
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!$('cj-go').disabled)canjea()});
 $('cj-pe').onclick=function(){try{navigator.clipboard.readText().then(function(t){inp.value=String(t||'').trim();norm();inp.focus()}).catch(function(){inp.focus();msg('Mantén pulsado en la casilla para pegar.')})}catch(e){inp.focus()}};
 $('cj-go').onclick=canjea}
function msg(t,e){var m=$('cj-m');if(!m)return;m.textContent=t||'';m.className='cj-msg'+(e?' e':'');if(e)$('cj-box').classList.add('err')}
var busy=false;
function saldo(){var u=U();return u?(parseFloat(u.balanceUSDT!==undefined?u.balanceUSDT:u.balance)||0):0}
function canjea(){if(busy)return;var c=$('cj-in').value.replace(/[^A-Z0-9]/gi,'').toUpperCase();if(c.length<8)return;busy=true;var b=$('cj-go');b.disabled=true;b.textContent='Verificando…';
 post('/api/canje/canjear',{codigo:c}).then(function(j){busy=false;b.textContent='Canjear código';
  if(j&&j.ok){var prev=saldo();aplica(j);celebra(j,c,prev)}
  else{b.disabled=false;msg((j&&j.mensaje)||'No se pudo canjear. Intenta de nuevo.',true)}
 }).catch(function(){busy=false;b.disabled=false;b.textContent='Canjear código';msg('Sin conexión. Intenta otra vez.',true)})}
function celebra(j,c,prev){var el=$('lt-cj');el.classList.remove('done');void el.offsetWidth;
 var mk=c.length>8?c.slice(0,4)+'••••••'+c.slice(-3):c;
 $('cj-rc1').textContent=mk;$('cj-rc2').textContent='+'+fm(j.lt)+' ORO LT';$('cj-rc3').textContent=fm(prev)+' ORO LT';$('cj-ns').textContent=fm(j.saldo)+' ORO LT';
 var d=new Date();$('cj-rc4').textContent=d.toLocaleDateString()+' · '+d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
 var cf=$('cj-cf');cf.innerHTML='';var col=['#4f9bff','#ffd36b','#4fe3a0','#ffffff','#8fc0ff','#ff8ad8'];
 for(var i=0;i<34;i++){var a=Math.random()*Math.PI*2,r=90+Math.random()*95,t=document.createElement('i');t.style.background=col[i%col.length];t.style.setProperty('--x',(Math.cos(a)*r).toFixed(0)+'px');t.style.setProperty('--y',(Math.sin(a)*r-20+Math.random()*60).toFixed(0)+'px');t.style.setProperty('--r',(Math.random()*720-360).toFixed(0)+'deg');t.style.animationDelay=(1.2+Math.random()*.15)+'s';cf.appendChild(t)}
 el.classList.add('done');el.scrollTop=0;
 try{navigator.vibrate&&navigator.vibrate([40,60,90])}catch(e){}
 var g=$('cj-g'),t0=null,fin=Number(j.lt)||0,dur=1100;g.textContent='0.00';
 setTimeout(function(){function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-p,3);g.textContent=(fin*e).toFixed(2);if(p<1)requestAnimationFrame(st);else g.textContent=fm(fin)}requestAnimationFrame(st)},900)}
function aplica(j){try{var u=U();u.balanceUSDT=j.saldo;u.balance=j.saldo;var l=listaUsuariosGlobales.find(function(e){return String(e.correo).toLowerCase()===String(u.correo).toLowerCase()});if(l){l.balanceUSDT=j.saldo;l.balance=j.saldo}localStorage.setItem('lester_lista_usuarios',JSON.stringify(listaUsuariosGlobales));localStorage.setItem('lester_usuario',JSON.stringify(u));actualizarPerfilUI()}catch(e){}}
function abre(){var u=U();if(!u){av('Inicia sesión para canjear un código');return}init();var el=$('lt-cj');el.classList.remove('done');$('cj-in').value='';$('cj-go').disabled=true;$('cj-go').textContent='Canjear código';msg('');$('cj-sal').textContent=fm(saldo())+' ORO LT';el.classList.add('on');el.scrollTop=0}
function cierra(){var el=$('lt-cj');if(el)el.classList.remove('on')}
window.ltCanjear=abre;
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#lw-b3');if(!b)return;e.stopImmediatePropagation();e.preventDefault();abre()},true);
window.addEventListener('popstate',cierra);

/* ===== CEO: generar códigos ===== */
function cardHtml(cod,lt){return '<div class="cjc-card" data-c="'+esc(cod)+'" data-l="'+esc(lt)+'"><span class="cjc-p">'+GIFT+'CÓDIGO DE PREMIO</span><div class="cjc-t">Tu premio</div><div class="cjc-s"><b>'+fm(lt)+' ORO LT</b> directo a tu wallet.</div><div class="cjc-code"><small>Tu código</small><b>'+esc(cod)+'</b></div><div class="cjc-n">'+BOLT+'<span>Solo el primero que lo canjee se lo lleva</span></div><div class="cjc-n g">'+LOCK+'<span>Nunca te pediremos contraseña, códigos ni pagos por mensaje.</span></div><div class="cjc-b"><button data-a="cp">Copiar código</button><button class="m" data-a="img">Compartir imagen</button></div></div>'}
function wrap(ctx,t,x,y,w,lh){var p=String(t).split(' '),l='',yy=y;p.forEach(function(s){var q=l?l+' '+s:s;if(ctx.measureText(q).width>w&&l){ctx.fillText(l,x,yy);l=s;yy+=lh}else l=q});ctx.fillText(l,x,yy);return yy}
function hexBg(ctx,W,H){ctx.save();ctx.strokeStyle='rgba(98,160,255,.32)';ctx.lineWidth=2;var r=50,hh=r*Math.sqrt(3);for(var row=-1;row<16;row++)for(var col=0;col<10;col++){var cx=W-col*r*3+(row%2?r*1.5:0)-10,cy=row*hh/2;if(cx<W*.3||cy>H*.5)continue;var a=Math.max(0,Math.min(1,(cx-W*.3)/(W*.6)))*Math.max(0,1-cy/(H*.5));ctx.globalAlpha=a;ctx.beginPath();for(var i=0;i<6;i++){var an=Math.PI/3*i+Math.PI/6;ctx.lineTo(cx+r*Math.cos(an),cy+r*Math.sin(an))}ctx.closePath();ctx.stroke()}ctx.restore()}
function espaciado(x,t,cx,y,sp){var w=0,i;for(i=0;i<t.length;i++)w+=x.measureText(t[i]).width+sp;w-=sp;var px=cx-w/2;x.textAlign='left';for(i=0;i<t.length;i++){x.fillText(t[i],px,y);px+=x.measureText(t[i]).width+sp}return w}
function fitPx(x,t,w,px,fam,max){x.font=w+' '+px+'px '+fam;while(x.measureText(t).width>max&&px>14){px-=2;x.font=w+' '+px+'px '+fam}return px}
function logoImg(){return new Promise(function(ok){try{var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=new URL('x/logo-header.webp?v=1',document.baseURI).href}catch(e){ok(null)}})}
function monedaImg(){return new Promise(function(ok){try{var e=document.createElement('i');e.className='lt-coin';e.style.cssText='position:fixed;left:-300px;top:0;width:200px;height:200px';document.body.appendChild(e);var bg=getComputedStyle(e).backgroundImage;e.remove();var m=/url\(["']?(.*?)["']?\)/.exec(bg);if(!m)return ok(null);var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=m[1]}catch(x){ok(null)}})}
function imagen(cod,lt){var F='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
 var pf=[];try{pf=[document.fonts.load('800 100px "Barlow Condensed"'),document.fonts.load('700 100px "Barlow Condensed"')]}catch(e){}
 return Promise.all([Promise.all(pf).catch(function(){}),monedaImg(),logoImg()]).then(function(r){var coin=r[1],logo=r[2];return new Promise(function(ok){
 var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
 var g=x.createRadialGradient(W*.7,0,0,W*.7,0,H*1.05);g.addColorStop(0,'#1d4290');g.addColorStop(.45,'#0c1636');g.addColorStop(1,'#050813');x.fillStyle=g;x.fillRect(0,0,W,H);
 var g2=x.createRadialGradient(W*.2,H,0,W*.2,H,600);g2.addColorStop(0,'rgba(47,107,255,.28)');g2.addColorStop(1,'rgba(47,107,255,0)');x.fillStyle=g2;x.fillRect(0,0,W,H);
 hexBg(x,W,H);
 /* moneda */
 if(coin){var cx=W-190,cy=215,rd=118;var gl=x.createRadialGradient(cx,cy,10,cx,cy,rd*2);gl.addColorStop(0,'rgba(70,150,255,.6)');gl.addColorStop(1,'rgba(70,150,255,0)');x.fillStyle=gl;x.fillRect(cx-rd*2,cy-rd*2,rd*4,rd*4);x.save();x.shadowColor='rgba(40,110,255,.8)';x.shadowBlur=40;x.drawImage(coin,cx-rd,cy-rd,rd*2,rd*2);x.restore();x.strokeStyle='rgba(110,170,255,.35)';x.lineWidth=3;x.beginPath();x.ellipse(cx,cy+rd+26,rd*1.05,26,0,0,Math.PI*2);x.stroke()}
 /* pastilla */
 x.fillStyle='rgba(255,190,60,.14)';rr(x,72,96,430,70,35);x.fill();x.strokeStyle='rgba(255,190,60,.55)';x.lineWidth=2;x.stroke();
 x.save();x.translate(100,111);x.scale(1.7,1.7);x.strokeStyle='#ffd36b';x.lineWidth=1.7;x.lineCap='round';x.lineJoin='round';x.stroke(new Path2D('M3 8h18v4H3zM12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M7.5 8a2.5 2.5 0 1 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 1 1 0 5'));x.restore();
 x.fillStyle='#ffd36b';x.textBaseline='middle';x.textAlign='left';fitPx(x,'CÓDIGO DE PREMIO',800,34,F,320);x.fillText('CÓDIGO DE PREMIO',160,132);
 /* titulo */
 x.textBaseline='alphabetic';x.fillStyle='#fff';fitPx(x,'TU PREMIO',800,190,F,640);x.fillText('TU PREMIO',68,372);
 var k=1,pr=function(){return[['Recibe ','500 '+Math.round(46*k)+'px Arial,sans-serif','#a9bbdb'],[fm(lt)+' ','800 '+Math.round(72*k)+'px '+F,'#8fc0ff'],['ORO LT ','800 '+Math.round(50*k)+'px '+F,'#8fc0ff'],['directo a tu wallet','500 '+Math.round(46*k)+'px Arial,sans-serif','#a9bbdb']]};
 var tot=function(){var t=0;pr().forEach(function(q){x.font=q[1];t+=x.measureText(q[0]).width});return t};while(tot()>940&&k>.4)k-=.04;
 var px0=72;pr().forEach(function(q){x.font=q[1];x.fillStyle=q[2];x.fillText(q[0],px0,458);px0+=x.measureText(q[0]).width});
 /* tarjeta del codigo */
 var cx0=64,cy0=520,cw=952,ch=370;
 x.save();x.shadowColor='rgba(47,107,255,.45)';x.shadowBlur=50;var gc=x.createLinearGradient(0,cy0,0,cy0+ch);gc.addColorStop(0,'#14204a');gc.addColorStop(1,'#0a1129');x.fillStyle=gc;rr(x,cx0,cy0,cw,ch,44);x.fill();x.restore();
 var gb=x.createLinearGradient(cx0,cy0,cx0+cw,cy0+ch);gb.addColorStop(0,'rgba(120,180,255,.85)');gb.addColorStop(.5,'rgba(70,120,255,.25)');gb.addColorStop(1,'rgba(120,180,255,.7)');x.strokeStyle=gb;x.lineWidth=3;rr(x,cx0,cy0,cw,ch,44);x.stroke();
 x.setLineDash([16,12]);x.strokeStyle='rgba(120,170,255,.38)';x.lineWidth=2.5;rr(x,cx0+26,cy0+26,cw-52,ch-52,30);x.stroke();x.setLineDash([]);
 x.fillStyle='#8fa6cf';x.font='700 38px '+F;espaciado(x,'TU CÓDIGO',W/2,cy0+92,9);
 var fs=170,sp=10;x.font='800 '+fs+'px '+F;var wd=function(){var w=0;for(var i=0;i<cod.length;i++)w+=x.measureText(cod[i]).width+sp;return w-sp};while(wd()>cw-120&&fs>60){fs-=4;sp=Math.max(4,sp-.4);x.font='800 '+fs+'px '+F}
 x.save();x.shadowColor='rgba(90,160,255,.7)';x.shadowBlur=28;x.fillStyle='#fff';espaciado(x,cod,W/2,cy0+245,sp);x.restore();
 x.fillStyle='#6f84ad';x.font='600 32px Arial,sans-serif';x.textAlign='center';x.fillText('Cópialo y pégalo en Canjear',W/2,cy0+322);
 /* info */
 x.textAlign='left';x.fillStyle='#ffd36b';x.beginPath();x.moveTo(88,960);x.lineTo(70,992);x.lineTo(86,992);x.lineTo(78,1024);x.lineTo(104,984);x.lineTo(88,984);x.closePath();x.fill();
 var sp2=fitPx(x,'Solo el primero que lo canjee se lo lleva',800,50,'Arial,sans-serif',860);x.fillText('Solo el primero',122,1006);var w4=x.measureText('Solo el primero ').width;x.fillStyle='#fff';x.fillText('que lo canjee se lo lleva',122+w4,1006);
 x.fillStyle='#c5d3ee';x.font='500 42px Arial,sans-serif';x.fillText('Canjéalo en la app:',72,1092);
 var gbtn=x.createLinearGradient(0,1120,0,1204);gbtn.addColorStop(0,'#4a93ff');gbtn.addColorStop(1,'#2159de');x.fillStyle=gbtn;x.save();x.shadowColor='rgba(47,107,255,.6)';x.shadowBlur=26;rr(x,72,1120,520,88,26);x.fill();x.restore();
 x.fillStyle='#fff';x.font='800 46px Arial,sans-serif';x.fillText('Wallet  ›  Canjear',112,1178);
 /* pie */
 x.fillStyle='#8fa6cf';fitPx(x,'Nunca te pediremos contraseña,',500,30,'Arial,sans-serif',520);x.fillText('Nunca te pediremos contraseña,',72,1288);x.fillText('códigos ni pagos por mensaje.',72,1326);
 if(logo&&logo.naturalWidth){var lwid=430,lh=lwid*logo.naturalHeight/logo.naturalWidth;x.save();x.shadowColor='rgba(60,130,255,.55)';x.shadowBlur=24;x.drawImage(logo,W-68-lwid,1334-lh,lwid,lh);x.restore()}
 else{x.textAlign='right';x.fillStyle='#fff';fitPx(x,'LESTER TIENDA',800,64,F,380);x.fillText('LESTER TIENDA',W-68,1300)}
 cv.toBlob(function(b){ok(b)},'image/png')})})}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function copia(t){try{navigator.clipboard.writeText(t).then(function(){av('Copiado','ok')}).catch(function(){fb(t)})}catch(e){fb(t)}}
function fb(t){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');av('Copiado','ok')}catch(e){}a.remove()}
function comparte(cod,lt){imagen(cod,lt).then(function(b){if(!b){av('No se pudo crear la imagen','error');return}var f;try{f=new File([b],'codigo-'+cod+'.png',{type:'image/png'})}catch(e){f=null}
 if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){})}else{var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='codigo-'+cod+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);av('Imagen descargada','ok')}})}
var ult=[];
function pintaCEO(a){a.innerHTML='<div class="ceo-action-form"><h4>Códigos de canje</h4><p style="font-size:.74rem;color:var(--text-muted);margin:0 0 10px">Crea códigos de <b>ORO LT</b> para regalar o vender. Cada código se canjea una sola vez en Wallet → Canjear.</p>'+
 '<div class="cjc-row"><div><label>Cantidad de ORO LT</label><input id="cjc-lt" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0.01" style="width:100%"></div><div><label>Cuántos códigos</label><input id="cjc-n" type="number" inputmode="numeric" min="1" max="100" value="1" style="width:100%"></div></div>'+
 '<button class="btn-main" id="cjc-go" style="margin-top:0">Crear código</button><div id="cjc-new"></div><div id="cjc-l" style="margin-top:16px;font-size:.8rem">Cargando…</div></div>';
 $('cjc-go').onclick=function(){var lt=parseFloat($('cjc-lt').value),n=parseInt($('cjc-n').value,10)||1;if(!(lt>=0.01)){av('La cantidad mínima es 0.01 ORO LT','warn');return}if(n<1||n>100){av('Puedes crear de 1 a 100 códigos','warn');return}var b=$('cjc-go');b.disabled=true;b.textContent='Creando…';
  post('/api/canje/admin',{accion:'generar',lt:lt,cantidad:n},true).then(function(j){b.disabled=false;b.textContent='Crear código';
   if(!j.ok){av(j.mensaje||(j._st===401?'Sin permiso: entra con el acceso de administrador':'No se pudo crear'),'error');return}
   ult=j.codigos||[];var h=ult.map(function(c){return cardHtml(c,j.lt)}).join('');if(ult.length>1)h='<div class="cjc-b" style="margin:10px 0 0"><button data-a="todos">Copiar los '+ult.length+' códigos</button></div>'+h;$('cjc-new').innerHTML=h;lista()}).catch(function(){b.disabled=false;b.textContent='Crear código';av('Sin conexión','error')})};
 a.onclick=function(ev){var b=ev.target.closest('[data-a]');if(!b)return;var ac=b.getAttribute('data-a'),k=b.closest('[data-c]');
  if(ac==='cp'&&k)copia(k.getAttribute('data-c'));else if(ac==='img'&&k)comparte(k.getAttribute('data-c'),Number(k.getAttribute('data-l')));else if(ac==='todos')copia(ult.join('\n'));
  else if(ac==='cph')copia(b.getAttribute('data-k'));
  else if(ac==='anu'){var c=b.getAttribute('data-k');if(!confirm('¿Anular el código '+c+'? Ya no se podrá canjear.'))return;post('/api/canje/admin',{accion:'anular',codigo:c},true).then(function(j){av(j.mensaje||'Listo');lista()})}};
 lista()}
function lista(){var d=$('cjc-l');if(!d)return;post('/api/canje/admin',{accion:'listar'},true).then(function(j){if(j._st===401){d.innerHTML='<span style="color:#ff453a">Sin permiso: entra con el acceso de administrador.</span>';return}
 var L=j.lista||[];d.innerHTML='<div style="padding:10px;border-radius:12px;background:rgba(37,99,235,.12);margin-bottom:6px"><b>Resumen</b><br>Activos: <b>'+(j.activos||0)+'</b> ('+fm(j.ltActivos)+' ORO LT) · Canjeados: <b>'+(j.usados||0)+'</b> ('+fm(j.ltUsados)+' ORO LT)</div>'+
 (L.length?L.map(function(x){var es=x.estado==='activo'?['a','Activo']:x.estado==='usado'?['u','Canjeado']:['n','Anulado'];
  return '<div class="cjc-h"><div><code>'+esc(x.codigo)+'</code><small>'+fm(x.lt)+' ORO LT · '+new Date(x.creado).toLocaleDateString()+(x.estado==='usado'?' · '+esc(x.usadoPor):'')+'</small></div><div style="display:flex;gap:6px;align-items:center"><span class="st '+es[0]+'">'+es[1]+'</span>'+(x.estado==='activo'?'<button class="btn-icon sec" style="padding:4px 9px" data-a="cph" data-k="'+esc(x.codigo)+'">Copiar</button><button class="btn-icon sec" style="padding:4px 9px" data-a="anu" data-k="'+esc(x.codigo)+'">Anular</button>':'')+'</div></div>'}).join(''):'<span style="color:var(--text-muted)">Aún no has creado códigos.</span>')}).catch(function(){})}
var oc=window.cargarAccionCEO;
window.cargarAccionCEO=function(e){if(e==='canjes'){var ok=false;try{ok=esCEOUsuario()}catch(x){}if(!ok){av('Acceso solo para el CEO');return}
  try{if($('seccion-ceo').style.display==='none'){mostrarVista('seccion-ceo');marcarNav('nav-btn-perfil')}}catch(x){}
  try{$('ceo-pagina-titulo').innerText='Códigos de canje'}catch(x){}pintaCEO($('ceo-resultado'));return}
 return oc.apply(this,arguments)};
function inyecta(){var r=document.querySelector('button.ceo-btn[onclick*="misiones"]')||document.querySelector('button.ceo-btn[onclick*="revendedores"]')||document.querySelector('button.ceo-btn[onclick*="mantenimiento"]');
 if(r&&!document.querySelector('button.ceo-btn[onclick*="canjes"]')){var n=document.createElement('button');n.className='ceo-btn';n.setAttribute('onclick',"cargarAccionCEO('canjes')");n.textContent='Códigos de canje';r.parentNode.insertBefore(n,r.nextSibling)}}
setInterval(inyecta,1500);
try{TITULOS_CEO.canjes='Códigos de canje';CEO_SOLO.push('canjes')}catch(e){}
})();
