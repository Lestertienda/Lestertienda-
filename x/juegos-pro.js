(function(){
if(window.__ltJuegosPro)return;window.__ltJuegosPro=1;
var css=[
/* ===== Tarjetas de juegos (arte completo) ===== */
'html:not(#x):not(#y):not(#z) .gx-grid .gx-card.gxp{clip-path:none!important;filter:none!important;outline:0!important;margin:0!important;min-height:0!important;backdrop-filter:none!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important;overflow:visible!important;aspect-ratio:2244/1470!important;height:auto!important;animation:none}',
'.gx-grid .gx-card.gxp::before{display:none!important}',
'html:not(#x):not(#y):not(#z) .gx-grid .gx-card.gxp::after{content:""!important;display:block!important;position:absolute;inset:3%;z-index:4;pointer-events:none;clip-path:polygon(5% 0,95% 0,100% 9%,100% 91%,95% 100%,5% 100%,0 91%,0 9%);background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.07) 46%,rgba(190,225,255,.38) 50%,rgba(255,255,255,.07) 54%,transparent 60%) no-repeat;background-size:260% 100%;background-position:130% 0;mix-blend-mode:screen;animation:ltShine 6s ease-in-out infinite}',
'.gx-grid .gx-card.gxp:nth-child(2)::after{animation-delay:1.2s!important}.gx-grid .gx-card.gxp:nth-child(3)::after{animation-delay:2.4s!important}.gx-grid .gx-card.gxp:nth-child(4)::after{animation-delay:3.6s!important}.gx-grid .gx-card.gxp:nth-child(5)::after{animation-delay:4.8s!important}',
'@keyframes ltShine{0%{background-position:130% 0}22%,100%{background-position:-30% 0}}@media (prefers-reduced-motion:reduce){.gx-grid .gx-card.gxp::after{animation:none!important;display:none!important}}',
'html:not(#x):not(#y):not(#z) .gx-card.gxp .gxp-img{z-index:2;position:absolute;inset:0;width:100%;height:100%;object-fit:fill;display:block;pointer-events:none;transition:transform .2s ease}',
'.gx-card.gxp:active .gxp-img{transform:scale(.97)}',
'html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-frame::before,html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-frame::after,html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-img::before,html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-img::after,html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-foot,.gx-card.gxp .gx-img>img,.gx-card.gxp .gx-inicial,.gx-card.gxp .gx-led{display:none!important}',
'html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-frame{position:absolute!important;inset:0!important;height:auto!important;aspect-ratio:auto!important;clip-path:none!important;filter:none!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;pointer-events:none}',
'html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-img{position:absolute!important;inset:0!important;height:auto!important;clip-path:none!important;background:none!important;border:0!important;box-shadow:none!important}',
'.gx-card.gxp .gx-badge{position:absolute;left:7%;top:9%;z-index:3}',
'html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-star{display:flex!important;top:auto!important;bottom:9%!important;right:8%!important;width:24px!important;height:24px!important;transform:none!important;opacity:1!important;z-index:8!important;background:rgba(8,14,28,.72)!important;border:1px solid rgba(255,255,255,.32)!important;border-radius:50%!important;box-shadow:0 3px 10px rgba(0,0,0,.4)}','html:not(#x):not(#y):not(#z) .gx-card.gxp .gx-star svg{width:13px!important;height:13px!important}','html:not(#x):not(#y):not(#z) .gx-card.gxp.fav .gx-star{background:rgba(250,204,21,.25)!important;border-color:#facc15!important}',
'html:not(#x):not(#y) .gx-grid .gx-card[data-juego=codm].gxp{grid-column:1/-1;width:calc(50% - 6px);justify-self:center}',
'.gx-card[data-juego=freefire]{order:1}.gx-card[data-juego=blood]{order:2}.gx-card[data-juego=mobilelegends]{order:3}.gx-card[data-juego=arenabreakout]{order:4}.gx-card[data-juego=codm]{order:5}.gx-card[data-juego=roblox]{order:6}',
/* ===== Tarjetas de paquetes ===== */
':root{--pk:#2da8ff;--pkl:#8fd0ff;--pkr:45,168,255}',
'.diamonds-grid{gap:12px 10px}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card,html:not(#x):not(#y) .diamonds-grid .diamond-card.selected,body.light-mode .diamonds-grid .diamond-card{filter:none!important;box-shadow:none!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card::after{background:linear-gradient(180deg,#0f1a33 0%,#0a1226 100%)!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card.selected::after{background:linear-gradient(180deg,#14284f 0%,#0c1731 100%)!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card .diamond-img-render img{filter:none!important}',
'body.light-mode .diamonds-grid .diamond-card::after{background:linear-gradient(180deg,#fff,#eef6ff)!important}',

'html:not(#x):not(#y) .diamond-card .xm-cap,html:not(#x):not(#y) .diamond-card .xm-ice,html:not(#x):not(#y) .diamond-card .xm-fall,html:not(#x):not(#y) .diamond-card .xm-hat,html:not(#x):not(#y) .diamond-card .xm-hat2,html:not(#x):not(#y) .diamond-card .xm-hat3,html:not(#x):not(#y) .diamonds-grid .diamond-card .xm-sw{display:none!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card::before{background:linear-gradient(135deg,rgba(143,208,255,.85),#2da8ff 45%,#1d5fff)!important}',
'body.light-mode .diamonds-grid .diamond-card::after{background:linear-gradient(180deg,#ffffff 0%,#e8f3ff 100%)!important}',
'body.light-mode .diamonds-grid .diamond-card::before{background:linear-gradient(135deg,#7cc4ff,#2d86ff 50%,#1d5fff)!important}',
'body.light-mode .diamonds-grid .diamond-card{filter:drop-shadow(0 3px 8px rgba(45,120,255,.22))!important}',
'body.light-mode .diamonds-grid .diamond-card .dc-title,body.light-mode .diamonds-grid .diamond-card .diamond-amount,body.light-mode .diamonds-grid .diamond-card .dc-amount{color:#0d1b33!important}',
'body.light-mode .diamonds-grid .diamond-card .dc-unit{color:#2d6fd6!important}',

'html:not(#x):not(#y) .diamonds-grid .diamond-card{--cut:16px;isolation:isolate;position:relative;min-height:94px;padding:10px 10px 12px 8px;gap:4px;align-items:center;filter:drop-shadow(0 0 7px rgba(var(--pkr),.38))!important;transition:transform .18s ease,filter .18s ease}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card::before{content:""!important;display:block!important;position:absolute!important;inset:0!important;clip-path:polygon(var(--cut) 0,100% 0,100% calc(100% - var(--cut)),calc(100% - var(--cut)) 100%,0 100%,0 var(--cut))!important;background:linear-gradient(135deg,var(--pkl) 0%,var(--pk) 45%,var(--pk) 100%)!important;animation:none!important;opacity:1!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card::after{left:2px!important;right:2px!important;top:2px!important;bottom:2px!important;clip-path:polygon(calc(var(--cut) - 1px) 0,100% 0,100% calc(100% - var(--cut) + 1px),calc(100% - var(--cut) + 1px) 100%,0 100%,0 calc(var(--cut) - 1px))!important;background:linear-gradient(var(--pk),var(--pk)) 14px 6px/24px 2px no-repeat,linear-gradient(var(--pk),var(--pk)) 7px 13px/2px 17px no-repeat,repeating-linear-gradient(115deg,var(--pk) 0 4px,transparent 4px 7px) left 10px bottom 6px/20px 4px no-repeat,radial-gradient(circle at 26% 52%,rgba(var(--pkr),.34) 0%,transparent 62%),linear-gradient(180deg,#0d1a36 0%,#060c1b 100%)!important;animation:none!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card.selected{filter:drop-shadow(0 0 13px rgba(var(--pkr),.85))!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card.selected::before{background:linear-gradient(135deg,#fff 0%,var(--pkl) 30%,var(--pk) 100%)!important}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card.selected::after{background:radial-gradient(circle at 26% 52%,rgba(var(--pkr),.6) 0%,transparent 66%),linear-gradient(180deg,#112349 0%,#08122b 100%)!important}',
'html:not(#x):not(#y):not(#z) body:not(.light-mode) .diamonds-grid .diamond-card::after,html:not(#x):not(#y):not(#z) .diamonds-grid .diamond-card::after{background:linear-gradient(180deg,#0a0d14 0%,#04060b 100%)!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid .diamond-card.selected::after{background:radial-gradient(circle at 26% 52%,rgba(var(--pkr),.35) 0%,transparent 66%),linear-gradient(180deg,#0b1018 0%,#030509 100%)!important}',
'body.light-mode .diamonds-grid .diamond-card::after{background:linear-gradient(180deg,#0a0d14 0%,#04060b 100%)!important}','body.light-mode .diamonds-grid .diamond-card .dc-title,body.light-mode .diamonds-grid .diamond-card .diamond-amount,body.light-mode .diamonds-grid .diamond-card .dc-amount{color:#fff!important}','.diamonds-grid .diamond-card .diamond-img-render{flex:0 0 36%;display:flex;align-items:center;justify-content:center;margin:0}',
'html:not(#x):not(#y):not(#z) .diamonds-grid .diamond-card{filter:none!important;box-shadow:none!important;border-radius:16px!important;background:none!important;border:0!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid .diamond-card::before{display:none!important}',
'html:not(#x):not(#y):not(#z) .diamonds-grid .diamond-card::after,body.light-mode .diamonds-grid .diamond-card::after{left:0!important;right:0!important;top:0!important;bottom:0!important;clip-path:none!important;border-radius:16px!important;background:linear-gradient(160deg,#151c2c 0%,#07090f 75%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 6px 16px rgba(0,0,0,.45)!important;transition:box-shadow .2s ease}',
'html:not(#x):not(#y):not(#z) .diamonds-grid .diamond-card.selected::after{background:radial-gradient(circle at 24% 50%,rgba(45,123,255,.22) 0%,transparent 62%),linear-gradient(160deg,#0e1524 0%,#05070c 70%)!important;box-shadow:inset 0 0 0 1.5px rgba(74,144,255,.9),0 0 18px rgba(45,123,255,.35)!important}',
'.diamonds-grid .diamond-card .diamond-img-render img{max-width:100%;max-height:60px;object-fit:contain;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55)) drop-shadow(0 0 8px rgba(var(--pkr),.5))}',
'.diamonds-grid .diamond-card .dc-info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left}',
'.diamonds-grid .diamond-card .dc-qty{display:block;font-weight:900;line-height:1;color:#fff!important;letter-spacing:-.02em;white-space:nowrap;font-size:1.5rem}',
'.diamonds-grid .diamond-card .dc-qty.lt-q2{font-size:1.2rem}.diamonds-grid .diamond-card .dc-qty.lt-q3{font-size:1rem}',
'.diamonds-grid .diamond-card .dc-unit{display:flex;align-items:center;gap:4px;font-size:.74rem;font-weight:700;color:var(--pkl)!important;margin:0 0 3px;line-height:1.1}',
'.diamonds-grid .diamond-card .dc-unit::before{content:"";order:-2;width:15px;height:3px;background:var(--pk);box-shadow:0 0 5px rgba(var(--pkr),.8);transform:skewX(-30deg);flex:none}',
'.diamonds-grid .diamond-card .dc-unit::after{content:"";order:-1;width:5px;height:5px;background:var(--pkl);transform:rotate(45deg);flex:none}',
'html:not(#x):not(#y) .diamonds-grid .diamond-card .diamond-price{display:flex;align-items:center;justify-content:center;gap:5px;align-self:stretch;margin:0;padding:5px 6px;font-size:.7rem;font-weight:900;color:#fff!important;white-space:nowrap;background:linear-gradient(90deg,rgba(var(--pkr),.35) 0%,rgba(var(--pkr),.95) 100%)!important;border:0!important;box-shadow:inset 0 0 0 1px rgba(var(--pkr),.9),0 0 8px rgba(var(--pkr),.35)!important;clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px)!important;border-radius:0!important;opacity:1!important}',
'.diamonds-grid .diamond-card .diamond-price .lt-coin{width:14px;height:14px;flex:none}',
'.diamonds-grid .diamond-card.agotado{filter:grayscale(.9) drop-shadow(0 3px 5px rgba(0,0,0,.4))!important}'
].join('\n');
var st=document.createElement('style');st.id='lt-juegos-pro';st.textContent=css;(document.head||document.documentElement).appendChild(st);
var NOM={freefire:'Free Fire',blood:'Blood Strike',mobilelegends:'Mobile Legends',arenabreakout:'Arena Breakout',codm:'Call of Duty Mobile'};
var IMG={freefire:'freefire',blood:'blood',mobilelegends:'mobile',arenabreakout:'arena',codm:'codm'};
function juegos(){
  var c=document.querySelectorAll('.gx-card[data-juego]');
  for(var i=0;i<c.length;i++){var k=c[i].getAttribute('data-juego');
    if(!IMG[k]||c[i].classList.contains('gxp'))continue;
    var im=document.createElement('img');im.className='gxp-img';im.src='x/gc-'+IMG[k]+'.webp?v=2';im.alt=NOM[k];im.decoding='async';im.draggable=false;
    c[i].insertBefore(im,c[i].firstChild);c[i].classList.add('gxp');}
}
function ajustar(){
  var q=document.querySelectorAll('.diamonds-grid .dc-qty');
  for(var i=0;i<q.length;i++){var n=q[i].textContent.trim().length,cl=n<=5?'':(n<=7?'lt-q2':'lt-q3');
    if(q[i].className.indexOf('lt-q')<0&&!cl)continue;
    q[i].classList.remove('lt-q2','lt-q3');if(cl)q[i].classList.add(cl);}
}
function todo(){try{juegos();ajustar()}catch(e){}}
var t=0;function pronto(){if(t)return;t=setTimeout(function(){t=0;todo()},40)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',todo);else todo();
try{new MutationObserver(pronto).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
})();
