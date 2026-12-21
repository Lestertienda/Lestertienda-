/* Estilo de Opiniones. Solo diseño: publicar la opinión sigue igual. */
(function(){
var css=`
#seccion-inicio .ver-mas[onclick="ltOpinar()"]{display:none!important}
#seccion-opiniones>.rv-head,#seccion-opiniones>.rv-cta,#seccion-opiniones>#lista-opiniones-todas{display:none!important}
#ox,#ox button,#ox-home{font-family:'Space Grotesk',system-ui,sans-serif}
.ox-box{border-radius:26px;border:1px solid rgba(255,255,255,.13);background:linear-gradient(180deg,#1d212c,#13161f);color:#fff}
.ox-sum{display:flex;gap:14px;padding:18px 14px;margin:6px 0 14px}
.ox-avg{flex:0 0 112px;text-align:center;align-self:center;border-right:1px solid rgba(255,255,255,.13);padding-right:12px}
.ox-avg b{display:block;font-size:3.4rem;line-height:1;font-weight:700}
.ox-s{color:#ffc12e;letter-spacing:2px;text-shadow:0 0 10px rgba(255,180,30,.55);white-space:nowrap}.ox-s i{color:#3a3f4d;font-style:normal;text-shadow:none}
.ox-avg small{display:block;margin-top:6px;color:#a3abbc;font-size:.74rem;font-weight:600}
.ox-bars{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:9px;font-size:.8rem;font-weight:700;color:#aab2c3}
.ox-bars div{display:flex;align-items:center;gap:8px}.ox-bars span{width:24px}.ox-bars em{font-style:normal;width:36px;text-align:right}
.ox-bars s{flex:1;height:10px;border-radius:9px;background:#2b2f3a;overflow:hidden;text-decoration:none}
.ox-bars u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#f7a10c,#ffcb3d);animation:oxBar .9s ease-out}
@keyframes oxBar{from{width:0}}
.ox-btn{width:100%;height:64px;border:0;border-radius:22px;background:linear-gradient(180deg,#3f8cff,#2f6fd6);color:#fff;font-size:1.05rem;font-weight:700;display:flex;align-items:center;justify-content:center;gap:12px;box-shadow:0 10px 26px rgba(50,130,255,.4),inset 0 1px 0 rgba(255,255,255,.35)}
.ox-btn svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ox-btn:active{transform:scale(.97)}
.ox-fil{display:flex;gap:10px;overflow-x:auto;padding:18px 0 14px;scrollbar-width:none}
.ox-fil button{flex:none;height:46px;padding:0 18px;border-radius:16px;border:1px solid rgba(255,255,255,.13);background:#191c26;color:#fff;font-weight:700;font-size:.95rem}
.ox-fil button b{color:#ffc12e}.ox-fil button small{color:#9aa3b5;margin-left:8px;font-size:.82rem}
.ox-fil button.on{background:linear-gradient(180deg,#3f8cff,#2f6fd6);border-color:#6aa8ff}
.ox-card{padding:18px 16px;margin-bottom:14px}
.ox-top{display:flex;gap:14px;align-items:flex-start;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,.11)}
.ox-av{flex:none;width:50px;height:50px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:700;background:linear-gradient(145deg,#3f8cff,#155cf0)}
.ox-av img{width:100%;height:100%;object-fit:cover}
.ox-who{flex:1;min-width:0}.ox-who b{display:block;font-size:1rem}.ox-who small{display:block;color:#98a1b3;font-size:.76rem;margin-top:3px}
.ox-top .ox-s{font-size:.95rem;letter-spacing:0}
.ox-txt{padding-top:14px;font-size:.92rem;line-height:1.6;color:#e8ecf5;white-space:pre-line;word-break:break-word}
.ox-ph{display:block;width:100%;border-radius:18px;margin-top:12px}
.ox-vac{text-align:center;color:#98a1b3;padding:24px}
#seccion-inicio div:has(>.ver-mas[onclick="ltOpinar()"]),#seccion-inicio #op-marquee{display:none!important}
#ox-home{font-family:'Space Grotesk',system-ui,sans-serif;margin:18px 0 8px;color:#fff}
.oh-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
.oh-h h3{margin:0;font-size:1.25rem;font-weight:700;line-height:1.2;color:#fff;font-family:inherit}
.oh-b{flex:none;height:44px;padding:0 16px;border-radius:99px;border:1px solid rgba(80,150,255,.55);background:linear-gradient(180deg,rgba(45,110,230,.35),rgba(20,50,120,.35));color:#9cc4ff;font:700 .86rem 'Space Grotesk',system-ui,sans-serif;box-shadow:0 0 16px rgba(50,130,255,.3)}
.oh-b:active{transform:scale(.96)}
#ox-home .ox-sum{margin:0 0 14px}
.oh-car{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}
.oh-car::-webkit-scrollbar{display:none}
.oh-card{flex:0 0 86%;scroll-snap-align:start;display:flex;flex-direction:column;padding:16px;min-width:0;cursor:pointer}
.oh-card .r1{display:flex;justify-content:space-between;align-items:flex-start}.oh-card .q{font-size:2.6rem;line-height:.8;color:#2f5fa8;font-weight:700}
.oh-card .tx{flex:1;min-height:78px;margin:8px 0 14px;font-size:.95rem;line-height:1.55;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
.oh-card .r2{display:flex;align-items:center;gap:12px;padding-top:14px;border-top:1px solid rgba(255,255,255,.11)}
.oh-card .r2 b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.95rem}.oh-card .r2 small{flex:none;color:#98a1b3;font-size:.74rem}
.oh-card .ox-av{width:44px;height:44px;font-size:1.2rem}
#ox-home .oh-card{flex:0 0 70vw;max-width:290px;height:178px;box-sizing:border-box;padding:15px;border-radius:18px}
#ox-home .oh-card .ox-s{font-size:.8rem;letter-spacing:0}#ox-home .oh-card .q{font-size:2rem}
#ox-home .oh-card .tx{flex:none;min-height:0;height:43px;margin:6px 0 0;font-size:.88rem;line-height:21.5px;-webkit-line-clamp:2}
#ox-home .oh-card .r2{margin-top:auto;padding-top:12px;gap:10px}
#ox-home .oh-card .ox-av{width:33px;height:33px;font-size:.95rem}
#ox-home .oh-card .r2 b{font-size:.88rem}
#ox-home .oh-car{display:block;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
#ox-home .oh-tr{display:flex;gap:12px;width:max-content;will-change:transform}
#ox-home .oh-car img{pointer-events:none}
`;
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],filtro=0,sig='';
function $(i){return document.getElementById(i)}
function S(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
function A(s){return S(s).replace(/"/g,'&quot;')}
function datos(){try{return (tiendaConfig.opiniones||[]).filter(function(o){return o.aprobada!==false}).slice().reverse()}catch(e){return[]}}
function N(o){return Math.max(1,Math.min(5,parseInt(o.estrellas,10)||5))}
function E(n){return '<span class="ox-s">'+'★'.repeat(n)+'<i>'+'★'.repeat(5-n)+'</i></span>'}
function media(L){return L.length?(L.reduce(function(a,o){return a+N(o)},0)/L.length):0}
function cuando(f){var d=new Date(f);if(!f||isNaN(d))return'';var t=d.getDate()+' '+MES[d.getMonth()]+' '+d.getFullYear(),m=Math.floor((Date.now()-d)/6e4);if(m<60)t+=' · hace '+Math.max(1,m)+' min';else if(m<1440)t+=' · hace '+Math.floor(m/60)+' h';return t}

function av_(o){return '<div class="ox-av">'+(o.avatar?'<img alt="" loading="lazy" src="'+A(o.avatar)+'">':S((o.nombre||'?').charAt(0).toUpperCase()))+'</div>'}
function resumen(L){var c=[0,0,0,0,0,0];L.forEach(function(o){c[N(o)]++});var av=media(L);
 var h='<div class="ox-box ox-sum"><div class="ox-avg"><b>'+av.toFixed(1).replace('.',',')+'</b>'+E(Math.round(av))+'<small>'+L.length+(L.length===1?' opinión':' opiniones')+'</small></div><div class="ox-bars">';
 [5,4,3,2,1].forEach(function(n){var p=Math.round(c[n]*100/L.length);h+='<div><span>'+n+'<span class="ox-s">★</span></span><s><u style="width:'+p+'%"></u></s><em>'+p+'%</em></div>'});return h+'</div></div>'}
function pinta(){var sec=$('seccion-opiniones');if(!sec)return;var box=$('ox');if(!box){box=document.createElement('div');box.id='ox';sec.appendChild(box);sig=''}
 var L=datos(),c=[0,0,0,0,0,0];L.forEach(function(o){c[N(o)]++});
 var h=L.length?resumen(L):'';
 h+='<button type="button" class="ox-btn" data-ox="nueva"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>Dejar mi opinión</button>';
 h+='<div class="ox-fil"><button type="button" data-f="0" class="'+(filtro?'':'on')+'">Todas</button>';
 [5,4,3,2,1].forEach(function(n){h+='<button type="button" data-f="'+n+'" class="'+(filtro===n?'on':'')+'">'+n+' <b>★</b><small>'+c[n]+'</small></button>'});h+='</div>';
 var V=L.filter(function(o){return !filtro||N(o)===filtro});
 h+=V.map(function(o){return '<div class="ox-box ox-card"><div class="ox-top">'+av_(o)+'<div class="ox-who"><b>'+S(o.nombre)+'</b><small>'+cuando(o.fecha)+'</small></div>'+E(N(o))+'</div><div class="ox-txt">'+S(o.texto)+'</div>'+(o.foto?'<img class="ox-ph" alt="" loading="lazy" src="'+A(o.foto)+'">':'')+'</div>'}).join('')||'<div class="ox-vac">Todavía no hay opiniones aquí.</div>';
 if(h!==sig){var f=box.querySelector('.ox-fil'),x=f?f.scrollLeft:0;sig=h;box.innerHTML=h;box.querySelector('.ox-fil').scrollLeft=x}}

var sigH='';
function vuelta(V){return V.length>1?V.concat(V):V}
/* las opiniones se deslizan solas y se arrastran con el dedo, con inercia */
var AUTO=-0.04,off=0,vel=AUTO,antesT=0,drag=null,arrastro=false;
document.addEventListener('pointerdown',function(e){var c=e.target.closest&&e.target.closest('#ox-home .oh-car');if(!c)return;drag={x:e.clientX,u:e.clientX,t:performance.now(),id:e.pointerId};arrastro=false;vel=0},true);
document.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var n=performance.now(),dx=e.clientX-drag.u,dt=Math.max(1,n-drag.t);off+=dx;vel=vel*.3+(dx/dt)*.7;drag.u=e.clientX;drag.t=n;if(Math.abs(e.clientX-drag.x)>6)arrastro=true},true);
function suelta(e){if(!drag||e.pointerId!==drag.id)return;if(performance.now()-drag.t>90)vel=0;vel=Math.max(-3,Math.min(3,vel));drag=null}
document.addEventListener('pointerup',suelta,true);document.addEventListener('pointercancel',suelta,true);
window.addEventListener('click',function(e){if(arrastro&&e.target.closest&&e.target.closest('#ox-home .oh-car')){e.stopPropagation();e.preventDefault()}arrastro=false},true);
function mueve(t){var dt=Math.min(50,t-antesT||16);antesT=t;var tr=document.querySelector('#ox-home .oh-tr');
 if(tr&&tr.offsetParent&&tr.children.length>1){var mitad=tr.children[tr.children.length/2].offsetLeft-tr.children[0].offsetLeft;
  if(!drag){off+=vel*dt;vel+=(AUTO-vel)*(1-Math.pow(.995,dt))}
  if(mitad>0){off%=mitad;if(off>0)off-=mitad}
  tr.style.transform='translate3d('+off+'px,0,0)'}
 requestAnimationFrame(mueve)}
requestAnimationFrame(mueve);
function inicio(){var m=$('op-marquee');if(!m)return;var b=$('ox-home');
 if(!b){b=document.createElement('div');b.id='ox-home';m.parentNode.insertBefore(b,m.nextSibling);sigH=''}
 var L=datos();
 var h='<div class="oh-h"><h3>Opiniones de clientes</h3><button type="button" class="oh-b" data-oh="1">Dejar mi opinión →</button></div>';
 if(L.length){h+=resumen(L)+'<div class="oh-car"><div class="oh-tr">'+vuelta(L.slice(0,10)).map(function(o){var t=cuando(o.fecha).split(' · ');return '<div class="ox-box oh-card" data-oh="1"><div class="r1">'+E(N(o))+'<span class="q">”</span></div><div class="tx">'+S(o.texto)+'</div><div class="r2">'+av_(o)+'<b>'+S(o.nombre)+'</b><small>'+(t[1]||t[0])+'</small></div></div>'}).join('')+'</div></div>'}
 else h+='<div class="ox-box ox-vac">Sé el primero en opinar.</div>';
 if(h!==sigH){sigH=h;b.innerHTML=h}}

document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#ox-home [data-oh],#ox button');if(!t)return;
 if(t.getAttribute('data-oh')){filtro=0;abrirTodasOpiniones();pinta();window.scrollTo(0,0)}
 else if(t.getAttribute('data-ox'))ltOpinar();
 else{filtro=+t.getAttribute('data-f');pinta()}});
setInterval(function(){if(document.hidden)return;var i=$('seccion-inicio');if(i&&i.offsetParent)inicio();var s=$('seccion-opiniones');if(s&&s.offsetParent)pinta()},500);
})();
