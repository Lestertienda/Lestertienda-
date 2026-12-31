/* Ruleta de giros: gira para ganar ORO LT, giros y paquetes. El sorteo lo hace el servidor. */
(function(){
var BASE='https://tienda.lester-tiendadiamantes.workers.dev';
function U(){try{return usuarioActual}catch(e){return null}}
function cab(){try{return cabecerasApi()}catch(e){return{'Content-Type':'application/json'}}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function av(t){try{aviso(t,'',2800)}catch(e){try{mostrarNotificacion(t)}catch(x){alert(t)}}}
function fm(n){return (Number(n)||0).toFixed(2)}
function saldo(){var u=U();return u?(u.balanceUSDT!==undefined?u.balanceUSDT:(u.balance||0)):0}
function post(r,x){var u=U();if(!u)return Promise.reject();x=x||{};x.correo=u.correo;x.pass=u.pass;
 return fetch(BASE+r,{method:'POST',headers:cab(),body:JSON.stringify(x)}).then(function(a){return a.json().catch(function(){return{}}).then(function(j){j._st=a.status;return j})})}
var JUEGOS=[['freefire','Free Fire','x/gc-freefire.webp','Diam.'],['mobilelegends','Mobile Legends','x/gc-mobile.webp','Diam.'],['blood','Blood Strike','x/gc-blood.webp','BC'],['arenabreakout','Arena Breakout','x/gc-arena.webp','Bonds']];
var SL=['lt001','p1','lt005','g1','lt010','p2','lt015','g2','lt020','p3','lt050','p4'];
var PROB=[['lt001','0.01 ORO LT','Común','36.5'],['lt005','0.05 ORO LT','Común','22'],['lt010','0.10 ORO LT','Común','12'],['g1','+1 giro','Raro','8'],['lt015','0.15 ORO LT','Raro','7'],['p1','Paquete 1','Épico','4.5'],['lt020','0.20 ORO LT','Épico','3.5'],['g2','+2 giros','Épico','2'],['p2','Paquete 2','Épico','1.8'],['lt050','0.50 ORO LT','Legendario','1.5'],['p3','Paquete 3','Legendario','0.8'],['p4','Paquete 4','Legendario','0.4']];
var COL={b:['#2b5fc8','#0f2455'],g:['#e0a423','#7a4a06'],p:['#7a3fd0','#2a1260']};
var css=[
'#seccion-ruleta,#seccion-ruleta *,#rl-md,#rl-md *{font-family:inherit}',
'#seccion-ruleta{padding-bottom:40px}',
'#seccion-ruleta,#seccion-ruleta *,#rl-md,#rl-md *{font-family:"Barlow Condensed","Arial Narrow",Roboto,sans-serif!important;letter-spacing:.01em}',
'#seccion-ruleta{position:relative;overflow:hidden}',
'#seccion-ruleta>*{position:relative;z-index:1}',
'#seccion-ruleta>.rl-bg{position:absolute;z-index:0;left:0;right:0;top:0;height:640px;pointer-events:none}',
'.rl-ch{position:relative;display:flex;align-items:center;justify-content:center;border:0;color:#fff;background:#5d78ad;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);padding:0}',
'.rl-ch::before{content:"";position:absolute;inset:2px;background:linear-gradient(180deg,#16213f,#0a1021);clip-path:polygon(11px 0,100% 0,100% calc(100% - 11px),calc(100% - 11px) 100%,0 100%,0 11px);z-index:0}',
'.rl-ch>*{position:relative;z-index:1}',
'.rl-ch.big::before{background:linear-gradient(180deg,#2f6bff,#1237b0)}',
'.rl-ch.big{background:#8fb0ff}',
'.rl-ch.hot{background:#ffe08a}.rl-ch.hot::before{background:linear-gradient(180deg,#ffd23a,#ff8a00)}.rl-ch.hot{color:#2a1500}',
'.rl-ch.dis{opacity:.5}',
'.rl-hd{display:flex;align-items:center;gap:12px;margin:2px 0 14px}',
'.rl-hd .rl-ch{width:54px;height:50px;flex:none}',
'.rl-hd h2{margin:0;font-size:26px;white-space:nowrap;line-height:1;font-weight:700;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.8);flex:1}',
'.rl-hd .rl-bal{font-size:18px;font-weight:700;padding:5px 10px;flex:none}',
'.rl-btns{gap:12px}',
'.rl-btns .rl-ch{flex:1;height:50px;font-size:21px;font-weight:700}',
'#rl-go{width:100%;height:62px;font-size:32px;font-weight:700;letter-spacing:.03em;text-transform:uppercase}',
'.rl-msg{font-size:19px;font-weight:600}',
'.rl-g{clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px);border-radius:0;border:0;background:#26314f}',
'.rl-g.on{background:#3b92ff;box-shadow:none;filter:drop-shadow(0 0 8px rgba(59,146,255,.9))}',
'.rl-g img{height:54px;margin:2px 2px 0;width:calc(100% - 4px);clip-path:polygon(9px 0,100% 0,100% 100%,0 100%,0 9px)}',
'.rl-g span{font-size:15px;font-weight:700;background:#0a1021;margin:0 2px 2px;padding:5px 2px}',
'.rl-wrap{width:min(100%,360px);margin-top:6px}',
'.rl-hub{width:29%;background:radial-gradient(circle at 50% 30%,#14306e 0%,#050b1c 78%);border:0;box-shadow:0 0 0 5px #2c3347,0 0 0 8px #0a0f1e,0 0 0 10px #5a647e,0 8px 20px rgba(0,0,0,.8)}',
'.rl-hub::before{content:"";position:absolute;inset:-14px;border-radius:50%;background:repeating-conic-gradient(from -2deg,#5d97ff 0 4deg,transparent 4deg 30deg);-webkit-mask:radial-gradient(circle,transparent 64%,#000 66%,#000 78%,transparent 79%);mask:radial-gradient(circle,transparent 64%,#000 66%,#000 78%,transparent 79%);opacity:.9}',
'.rl-hub b{font-size:44px;font-weight:700;line-height:.95}.rl-hub i{font-size:19px;font-weight:600}',
'.rl-hub.hot::before{background:repeating-conic-gradient(from -2deg,#ffd23a 0 4deg,transparent 4deg 30deg)}',
'.rl-ptr{width:54px;height:62px;margin-left:-27px;top:-14px}',
'#rl-md .rl-pn,#rl-md .rl-box h3{font-weight:700}#rl-md .rl-box h3{font-size:30px}#rl-md .rl-pn{font-size:36px}',
'#rl-md .rl-go,#rl-md .rl-no{font-size:22px;font-weight:700}#rl-md .rl-tr{font-size:19px}#rl-md .rl-box p{font-size:17px}',

'.rl-ent{display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:12px 14px;border-radius:20px;background:linear-gradient(135deg,#1a2a58 0%,#0a0f20 70%);border:1px solid rgba(255,196,60,.45);box-shadow:0 8px 22px rgba(0,0,0,.45),inset 0 0 24px rgba(255,170,30,.12);color:#fff;width:100%;text-align:left;position:relative;overflow:hidden}',
'.rl-ent img{width:64px;height:auto;filter:drop-shadow(0 4px 8px rgba(255,170,30,.5));animation:rlfl 2.6s ease-in-out infinite}',
'.rl-ent b{display:block;font-size:17px;font-weight:800}.rl-ent span{font-size:12.5px;opacity:.7;font-weight:700}',
'.rl-ent::after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.18),transparent);animation:rlsh 5s ease-in-out infinite}',
'@keyframes rlsh{0%,60%{left:-80px}100%{left:120%}}@keyframes rlfl{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4px) rotate(3deg)}}',
'.rl-top{display:flex;align-items:center;justify-content:space-between;margin:4px 0 12px}',
'.rl-top h2{margin:0;font-size:22px;font-weight:800;color:#fff}',
'.rl-bal{display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:99px;background:#0c111d;border:1px solid rgba(110,170,255,.4);font-weight:800;color:#fff;font-size:14px}',
'.rl-gs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-bottom:14px;padding:2px}',
'.rl-gs::-webkit-scrollbar{display:none}',
'.rl-g{flex:0 0 auto;width:92px;border-radius:16px;overflow:hidden;background:#0c111d;border:2px solid rgba(255,255,255,.1);color:#fff;padding:0;text-align:center;opacity:.65;transition:.2s}',
'.rl-g img{width:100%;height:56px;object-fit:cover;display:block}',
'.rl-g span{display:block;font-size:11.5px;font-weight:800;padding:6px 2px}',
'.rl-g.on{opacity:1;border-color:#3b92ff;box-shadow:0 0 16px rgba(59,146,255,.55)}',
'.rl-wrap{position:relative;width:min(100%,340px);margin:0 auto;aspect-ratio:1}',
'.rl-wh{width:100%;height:100%;transition:transform 5.6s cubic-bezier(.12,.62,.08,1);will-change:transform}',
'.rl-ptr{position:absolute;left:50%;top:-6px;width:38px;height:44px;margin-left:-19px;z-index:4;filter:drop-shadow(0 3px 5px rgba(0,0,0,.7))}',
'.rl-hub{position:absolute;left:50%;top:50%;width:31%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#1d3a7a,#060c1c 75%);border:4px solid #46506a;box-shadow:0 0 0 3px #11182c,0 6px 16px rgba(0,0,0,.7);color:#fff}',
'.rl-hub b{font-size:34px;line-height:1;font-weight:800}.rl-hub i{font-style:normal;font-size:13px;font-weight:700;opacity:.8}',
'.rl-hub.hot{color:#ffd23a;border-color:#ffb300;box-shadow:0 0 0 3px #3a1d00,0 0 22px 6px rgba(255,150,0,.85),0 0 46px 12px rgba(255,90,0,.5);animation:rlhot 1s ease-in-out infinite}',
'.rl-hub.hot b{text-shadow:0 0 12px rgba(255,170,0,.9)}',
'.rl-fire{position:absolute;inset:-10px;border-radius:50%;z-index:2;pointer-events:none;display:none;background:conic-gradient(from 0deg,#ff3d00,#ffb300,#fff176,#ff6d00,#ffb300,#ff3d00);-webkit-mask:radial-gradient(circle,transparent 62%,#000 66%,transparent 74%);mask:radial-gradient(circle,transparent 62%,#000 66%,transparent 74%);filter:blur(3px);animation:rlsp 2.2s linear infinite}',
'.rl-hub.hot+.rl-fire{display:block}',
'@keyframes rlsp{to{transform:rotate(360deg)}}@keyframes rlhot{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}',
'.rl-lt circle.l1{animation:rltw 1.6s ease-in-out infinite}.rl-lt circle.l2{animation:rltw 1.6s ease-in-out .8s infinite}',
'@keyframes rltw{0%,100%{opacity:1}50%{opacity:.35}}',
'.rl-msg{text-align:center;margin:14px 0 10px;font-weight:700;color:rgba(255,255,255,.75);font-size:14.5px}',
'.rl-msg b{color:#ffd23a}',
'.rl-btns{display:flex;gap:10px;margin-bottom:10px}',
'.rl-btns button{flex:1;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:#0c111d;color:#fff;font-weight:800;font-size:14.5px}',
'#seccion-ruleta .btn-main{width:100%;margin:0}',
'#seccion-ruleta .btn-main.rl-hot{background:linear-gradient(180deg,#ffd23a,#ff9100)!important;color:#2a1500!important;box-shadow:0 0 22px rgba(255,150,0,.7)!important;animation:rlhot 1s ease-in-out infinite}',
'#seccion-ruleta .btn-main[disabled]{opacity:.5}',
'.rl-pend{margin-bottom:12px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#3a2a00,#150f00);border:1px solid #ffb300;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:700;font-size:14px}',
'.rl-pend button{border:0;border-radius:12px;padding:9px 14px;background:#ffb300;color:#2a1500;font-weight:800}',
'#rl-md{position:fixed;inset:0;z-index:99997;background:rgba(2,4,10,.82);display:none;align-items:center;justify-content:center;padding:18px;color:#fff}',
'#rl-md.on{display:flex}',
'#rl-md .rl-box{width:100%;max-width:360px;max-height:92vh;overflow-y:auto;background:linear-gradient(180deg,#14203f,#080c18);border:1px solid rgba(110,170,255,.4);border-radius:24px;padding:20px 18px;text-align:center;position:relative}',
'#rl-md .rl-box h3{margin:0 0 8px;font-size:22px;font-weight:800}',
'#rl-md .rl-box p{margin:0 0 14px;opacity:.75;font-size:14px}',
'#rl-md .rl-x{position:absolute;top:10px;right:12px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font-size:18px}',
'#rl-md .rl-win{position:relative;padding:8px 0 4px}',
'#rl-md .rl-win::before{content:"";position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;background:repeating-conic-gradient(rgba(255,200,60,.28) 0 10deg,transparent 10deg 20deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%);animation:rlsp 9s linear infinite}',
'#rl-md .rl-win img,#rl-md .rl-win .rl-ic{position:relative;width:120px;max-height:120px;object-fit:contain;filter:drop-shadow(0 0 18px rgba(255,190,50,.85));animation:rlpop .6s ease}',
'@keyframes rlpop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}',
'#rl-md .rl-pn{position:relative;font-size:26px;font-weight:800;margin:10px 0 2px;background:linear-gradient(180deg,#fff,#ffd23a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
'#rl-md .rl-in{width:100%;height:50px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:#070b16;color:#fff;font-size:16px;padding:0 14px;margin-bottom:10px;box-sizing:border-box}',
'#rl-md .rl-go{width:100%;height:52px;border:0;border-radius:16px;background:linear-gradient(180deg,#3b92ff,#1759e8);color:#fff;font-weight:800;font-size:16px;margin-top:4px}',
'#rl-md .rl-no{width:100%;height:44px;border:0;background:none;color:rgba(255,255,255,.65);font-weight:800;margin-top:4px}',
'#rl-md .rl-tr{display:flex;justify-content:space-between;padding:10px 4px;border-bottom:1px solid rgba(255,255,255,.08);font-weight:700;font-size:14.5px;text-align:left}',
'#rl-md .rl-tr em{font-style:normal;font-size:12px;opacity:.8;margin-left:6px}',
'#rl-md .rl-c-Común{color:#9fb4d8}#rl-md .rl-c-Raro{color:#6fb0ff}#rl-md .rl-c-Épico{color:#c490ff}#rl-md .rl-c-Legendario{color:#ffd23a}',
'#rl-md .rl-shop{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
'#rl-md .rl-sp{border:1px solid rgba(255,196,60,.4);border-radius:18px;padding:12px 6px;background:linear-gradient(180deg,#1b2540,#0a0e1a);color:#fff;box-shadow:inset 0 -14px 18px -12px rgba(255,160,30,.4)}',
'#rl-md .rl-sp img{height:56px;width:auto;max-width:90%;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(255,170,30,.5))}',
'#rl-md .rl-sp b{display:block;font-size:19px;font-weight:800;margin:4px 0}',
'#rl-md .rl-sp span{display:flex;align-items:center;justify-content:center;gap:5px;font-size:13.5px;font-weight:800;opacity:.85}',
'#rl-md .rl-sp:active{transform:scale(.96)}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var sec,md,E=null,juego='freefire',rot=0,girando=false,coin=null;
function coinURL(){
 if(coin!==null)return coin;
 try{var s=document.createElement('i');s.className='lt-coin';s.style.cssText='position:absolute;left:-99px;width:20px;height:20px';document.body.appendChild(s);
  var bg=getComputedStyle(s).backgroundImage;var im=s.querySelector('img');document.body.removeChild(s);
  var m=/url\(["']?([^"')]+)["']?\)/.exec(bg||'');coin=m?m[1]:''}catch(e){coin=''}
 return coin;
}
function COIN(sz){return '<img src="x/coin-lt.webp" alt="" style="width:'+sz+'px;height:'+sz+'px;object-fit:contain;flex-shrink:0;display:inline-block">'}
function imgPkg(clave,idx){
 try{var sel={freefire:'#contenedor-grid-paquetes',blood:'#contenedor-grid-paquetes-bs',arenabreakout:'#contenedor-grid-paquetes-ar',mobilelegends:'#contenedor-grid-paquetes-ml'}[clave];
  var g=document.querySelector(sel);if(g){var c=Array.prototype.filter.call(g.querySelectorAll('.diamond-card'),function(x){var d=x.getAttribute('data-g');return d!=='p'&&d!=='f'});
   var im=c[idx]&&c[idx].querySelector('img');if(im&&(im.currentSrc||im.src))return im.currentSrc||im.src}}catch(e){}
 return null;
}
function diamante(){return 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe0ff"/><stop offset="1" stop-color="#2a63f0"/></linearGradient></defs><path d="M12 24 24 10h16l12 14-20 30z" fill="url(#a)" stroke="#dff4ff" stroke-width="2" stroke-linejoin="round"/><path d="M12 24h40M24 10l8 44 8-44" fill="none" stroke="#dff4ff" stroke-width="1.5"/></svg>')}
function pkgInfo(k){var j=E&&E.juegos&&E.juegos[juego];var p=j&&j.paquetes[+k[1]-1];return p||null}

function ciudad(){
 var o='',x=0,seed=7;function r(){seed=(seed*9301+49297)%233280;return seed/233280}
 while(x<420){var w=26+r()*44,h=120+r()*260,y=520-h;o+='<rect x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" width="'+w.toFixed(0)+'" height="'+h.toFixed(0)+'" fill="#0a1226"/>';
  for(var wy=y+10;wy<515;wy+=14){for(var wx=x+5;wx<x+w-6;wx+=9){if(r()<.28)o+='<rect x="'+wx.toFixed(0)+'" y="'+wy.toFixed(0)+'" width="4" height="6" fill="'+(r()<.7?'#4f9bff':'#ffcf5a')+'" opacity="'+(0.25+r()*.5).toFixed(2)+'"/>'}}
  x+=w+3+r()*6}
 return 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a18"/><stop offset=".55" stop-color="#0b1d44"/><stop offset="1" stop-color="#0a1430"/></linearGradient></defs><rect width="420" height="520" fill="url(#g)"/>'+o+'</svg>');
}
function rueda(){
 var cx=200,cy=200,R=160,F="font-family:'Barlow Condensed','Arial Narrow',sans-serif";
 var AC={b:'#58b0ff',g:'#ffd466',p:'#b88cff'};
 var o='<defs><linearGradient id="rlr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b8499"/><stop offset=".25" stop-color="#3a4156"/><stop offset=".6" stop-color="#1c2232"/><stop offset="1" stop-color="#4b556b"/></linearGradient>'
 +'<linearGradient id="rlt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd8ee"/></linearGradient>'
 +'<radialGradient id="rlsb" cx="50%" cy="50%" r="55%"><stop offset=".2" stop-color="#0b1a42"/><stop offset="1" stop-color="#2a56a8"/></radialGradient>'
 +'<radialGradient id="rlsg" cx="50%" cy="50%" r="55%"><stop offset=".2" stop-color="#6a3f06"/><stop offset="1" stop-color="#f0b43a"/></radialGradient>'
 +'<radialGradient id="rlsp" cx="50%" cy="50%" r="55%"><stop offset=".2" stop-color="#1e0b4d"/><stop offset="1" stop-color="#6e36c9"/></radialGradient>'
 +'<radialGradient id="rlg" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>'
 +'<radialGradient id="rlbz" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#8a93a8"/><stop offset="1" stop-color="#1b2130"/></radialGradient>'
 +'<filter id="rlf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>';
 o+='<circle cx="200" cy="200" r="199" fill="url(#rlr)" stroke="#05080f" stroke-width="3"/><circle cx="200" cy="200" r="195" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/>';
 for(var n=0;n<24;n++){var an=n*15*Math.PI/180;o+='<line x1="'+(cx+171*Math.sin(an)).toFixed(1)+'" y1="'+(cy-171*Math.cos(an)).toFixed(1)+'" x2="'+(cx+181*Math.sin(an)).toFixed(1)+'" y2="'+(cy-181*Math.cos(an)).toFixed(1)+'" stroke="#0a0f1c" stroke-width="2.5"/>'}
 o+='<circle cx="200" cy="200" r="172" fill="#080d1a" stroke="#05080f" stroke-width="3"/><circle cx="200" cy="200" r="166" fill="none" stroke="#2f8dff" stroke-width="8" filter="url(#rlf)" opacity=".95"/><circle cx="200" cy="200" r="165" fill="none" stroke="#63b3ff" stroke-width="3"/>';
 for(var i=0;i<12;i++){
  var a0=(i*30-15)*Math.PI/180,a1=(i*30+15)*Math.PI/180;
  var x0=cx+R*Math.sin(a0),y0=cy-R*Math.cos(a0),x1=cx+R*Math.sin(a1),y1=cy-R*Math.cos(a1);
  var k=SL[i],c=k[0]==='p'?'g':(k[0]==='g'?'p':'b');
  o+='<path d="M200 200L'+x0.toFixed(1)+' '+y0.toFixed(1)+'A'+R+' '+R+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+'Z" fill="url(#rls'+c+')" stroke="#070b16" stroke-width="3"/>';
  var ra=R-2.5,ax0=cx+ra*Math.sin(a0+.03),ay0=cy-ra*Math.cos(a0+.03),ax1=cx+ra*Math.sin(a1-.03),ay1=cy-ra*Math.cos(a1-.03);
  o+='<path d="M'+ax0.toFixed(1)+' '+ay0.toFixed(1)+'A'+ra+' '+ra+' 0 0 1 '+ax1.toFixed(1)+' '+ay1.toFixed(1)+'" fill="none" stroke="'+AC[c]+'" stroke-width="3.5" stroke-linecap="round"/>';
  var th=i*30,icon='',num='',sub='';
  if(k[0]==='l'){var v=k==='lt001'?'0.01':k==='lt005'?'0.05':k==='lt010'?'0.10':k==='lt015'?'0.15':k==='lt020'?'0.20':'0.50';num=v;icon='<image href="x/coin-lt.webp" x="180" y="'+(cy-160)+'" width="40" height="40"/>'}
  else if(k[0]==='g'){num=k==='g1'?'+1':'+2';icon='<image href="x/'+(k==='g1'?'giro1':'giro2')+'.webp" x="177" y="'+(cy-157)+'" width="46" height="31"/>'}
  else{var pi=pkgInfo(k);num=pi?String(pi.cantidad):'?';var im=imgPkg(juego,+k[1]-1)||diamante();icon='<image href="'+im+'" x="179" y="'+(cy-162)+'" width="42" height="42" preserveAspectRatio="xMidYMid meet"/>'}
  var fs=num.length>3?28:33;
  o+='<g transform="rotate('+th+' 200 200)">'+icon+'<text transform="translate(200 '+(cy-102)+') rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="'+fs+'" font-weight="700" fill="url(#rlt)" stroke="#060a14" stroke-width="4.5" paint-order="stroke" style="'+F+'">'+esc(num)+'</text></g>';
 }
 o+='<circle cx="200" cy="200" r="160" fill="url(#rlg)" pointer-events="none"/>';
 for(var q=0;q<12;q++){var aq=(q*30+15)*Math.PI/180;o+='<circle cx="'+(cx+R*Math.sin(aq)).toFixed(1)+'" cy="'+(cy-R*Math.cos(aq)).toFixed(1)+'" r="5" fill="#cfd6e6" stroke="#2b3248" stroke-width="2"/>'}
 o+='<g class="rl-lt">';
 for(var j=0;j<16;j++){var al=j*22.5*Math.PI/180,lx=(cx+187*Math.sin(al)).toFixed(1),ly=(cy-187*Math.cos(al)).toFixed(1),col=j%2?'#49b0ff':'#ffc233';
  o+='<circle cx="'+lx+'" cy="'+ly+'" r="11" fill="url(#rlbz)" stroke="#05080f" stroke-width="2"/><circle class="'+(j%2?'l1':'l2')+'" cx="'+lx+'" cy="'+ly+'" r="7" fill="'+col+'"/><circle cx="'+(+lx-2)+'" cy="'+(+ly-2.5)+'" r="2.4" fill="#fff" opacity=".7"/>'}
 o+='</g>';
 return '<svg viewBox="0 0 400 400" class="rl-wh" id="rl-wh" style="transform:rotate('+rot+'deg)">'+o+'</svg>';
}
function pintar(){
 var u=U(),g=E?E.giros:0,h='<div class="rl-bg" style="background:url(\''+ciudad()+'\') center bottom/cover no-repeat,#050a18"><div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(40,110,255,.35),transparent 60%),linear-gradient(180deg,rgba(5,10,24,.55),rgba(5,10,24,.15) 40%,rgba(5,10,24,.95))"></div></div>';
 h+='<div class="rl-hd"><button class="rl-ch" id="rl-back2"><svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/></svg></button><h2>Ruleta de giros</h2><div class="rl-bal">'+COIN(24)+'<span>'+fm(saldo())+'</span></div></div>';
 h+='<div class="rl-gs">'+JUEGOS.map(function(j){return '<button class="rl-g'+(j[0]===juego?' on':'')+'" data-j="'+j[0]+'"><img src="'+j[2]+'" alt=""><span>'+j[1]+'</span></button>'}).join('')+'</div>';
 if(E&&E.pendientes&&E.pendientes.length)h+='<div class="rl-pend"><span>Tienes '+E.pendientes.length+' premio'+(E.pendientes.length>1?'s':'')+' por reclamar</span><button id="rl-rec">Reclamar</button></div>';
 h+='<div class="rl-wrap"><svg class="rl-ptr" viewBox="0 0 38 44"><defs><linearGradient id="rlp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#e08a00"/></linearGradient></defs><path d="M19 42 3 8Q3 2 10 2h18q7 0 7 6z" fill="url(#rlp)" stroke="#5a3300" stroke-width="2.5"/></svg>'+rueda()+'<div class="rl-hub'+(g>0?' hot':'')+'" id="rl-hub"><b>'+g+'</b><i>'+(g===1?'giro':'giros')+'</i></div><div class="rl-fire"></div></div>';
 var hoy=E?E.recargasHoy:0;
 h+='<div class="rl-msg">'+(hoy>=2?'¡Hoy ya cumpliste las <b>2 recargas</b>!':'Haz <b>2 recargas</b> el mismo día y gana <b>1 giro</b> · Hoy: <b>'+Math.min(hoy,2)+'/2</b>')+'</div>';
 h+='<div class="rl-btns"><button class="rl-ch" id="rl-pr"><span>Premios</span></button><button class="rl-ch" id="rl-sh"><span>Comprar giros</span></button></div>';
 h+='<button class="rl-ch big'+(g>0?' hot':'')+(girando?' dis':'')+'" id="rl-go"'+(girando?' disabled':'')+'><span>'+(g>0?'GIRAR':'OBTENER GIROS')+'</span></button>';
 sec.innerHTML=h;
 document.getElementById('rl-back2').onclick=volver;
 Array.prototype.forEach.call(sec.querySelectorAll('.rl-g'),function(b){b.onclick=function(){if(girando)return;juego=b.getAttribute('data-j');pintar()}});
 document.getElementById('rl-go').onclick=function(){if(E&&E.giros>0)girar();else tienda()};
 document.getElementById('rl-sh').onclick=tienda;
 document.getElementById('rl-pr').onclick=premios;
 var pr=document.getElementById('rl-rec');if(pr)pr.onclick=function(){reclamar(E.pendientes[0])};
}
function modal(h){md.innerHTML='<div class="rl-box"><button class="rl-x" id="rl-xx">✕</button>'+h+'</div>';md.classList.add('on');document.getElementById('rl-xx').onclick=cerrar}
function cerrar(){md.classList.remove('on')}
function premios(){
 var h='<h3>Premios y probabilidades</h3><p>Los paquetes y premios grandes son muy difíciles de sacar.</p>';
 PROB.forEach(function(p){var n=p[1];if(p[0][0]==='p'){var pi=pkgInfo(p[0]);n=pi?pi.nombre:n}h+='<div class="rl-tr"><span>'+esc(n)+'<em class="rl-c-'+p[2]+'">'+p[2]+'</em></span><span>'+p[3]+' %</span></div>'});
 modal(h);
}
function tienda(){
 var P=(E&&E.precios)||{1:0.8,2:1.9,3:2.5,10:9.6};
 var h='<h3>Comprar giros</h3><p>Tu saldo: '+fm(saldo())+' ORO LT</p><div class="rl-shop">';
 [1,2,3,10].forEach(function(n){h+='<button class="rl-sp" data-n="'+n+'"><img src="x/'+(n===1?'giro1':'giro2')+'.webp" alt=""><b>'+n+' '+(n===1?'giro':'giros')+'</b><span>'+COIN(16)+fm(P[n])+' ORO LT</span></button>'});
 modal(h+'</div>');
 Array.prototype.forEach.call(md.querySelectorAll('.rl-sp'),function(b){b.onclick=function(){comprar(+b.getAttribute('data-n'),b)}});
}
function comprar(n,b){
 var P=(E&&E.precios)||{1:0.8,2:1.9,3:2.5,10:9.6};
 if(saldo()+1e-9<P[n]){av('No tienes suficiente ORO LT');return}
 b.style.opacity='.5';
 post('/api/ruleta/comprar',{n:n}).then(function(j){
  if(j.ok){var u=U();if(u){u.balanceUSDT=saldo()-P[n];u.balance=u.balanceUSDT}try{if(typeof traerEstadoFresco==='function')traerEstadoFresco()}catch(e){}
   E.giros=j.giros;cerrar();pintar();av('¡Listo! Ahora tienes '+j.giros+' giros')}
  else{b.style.opacity='1';av(j.mensaje||'No se pudo comprar')}
 }).catch(function(){b.style.opacity='1';av('Sin conexión')});
}
function girar(){
 if(girando)return;girando=true;var b=document.getElementById('rl-go');if(b){b.disabled=true;b.classList.add('dis')}
 post('/api/ruleta/girar',{juego:juego}).then(function(j){
  if(!j.ok){girando=false;av(j.mensaje||'No se pudo girar');cargar();return}
  var k=j.premio.k,idx=[];SL.forEach(function(s,i){if(s===k)idx.push(i)});
  var t=idx[Math.floor(Math.random()*idx.length)],off=(Math.random()*16)-8;
  rot=Math.ceil(rot/360)*360+360*6+(360-t*30)+off;
  var w=document.getElementById('rl-wh');if(w)w.style.transform='rotate('+rot+'deg)';
  var hub=document.getElementById('rl-hub');if(hub){hub.firstChild.textContent=j.giros}
  setTimeout(function(){girando=false;E.giros=j.giros;
   if(j.premio.tipo==='oro'){var u=U();if(u){u.balanceUSDT=saldo()+j.premio.valor;u.balance=u.balanceUSDT}try{if(typeof traerEstadoFresco==='function')traerEstadoFresco()}catch(e){}}
   ganado(j);cargar()},5800);
 }).catch(function(){girando=false;av('Sin conexión');pintar()});
}
function ganado(j){
 var p=j.premio,ic='',t='¡Ganaste!';
 if(p.tipo==='oro')ic='<div class="rl-ic" style="display:inline-block;height:110px;width:110px">'+COIN(110)+'</div>';
 else if(p.tipo==='giro')ic='<img src="x/'+(p.valor===1?'giro1':'giro2')+'.webp" alt="">';
 else{var im=imgPkg(p.juego,+p.k[1]-1)||diamante();ic='<img src="'+im+'" alt="">'}
 var h='<div class="rl-win">'+ic+'</div><h3>'+t+'</h3><div class="rl-pn">'+esc(p.nombre)+'</div>';
 if(p.tipo==='oro')h+='<p>Ya se sumó a tu saldo.</p><button class="rl-go" id="rl-ok">GENIAL</button>';
 else if(p.tipo==='giro')h+='<p>Ya tienes el giro extra. ¡Sigue girando!</p><button class="rl-go" id="rl-ok">GENIAL</button>';
 else h+='<p>Escribe tu ID y se recarga ahí mismo.</p><button class="rl-go" id="rl-ok">RECLAMAR AHORA</button><button class="rl-no" id="rl-lat">Reclamar después</button>';
 modal(h);
 document.getElementById('rl-ok').onclick=function(){if(p.tipo==='pkg')reclamar({id:j.id,juego:p.juego,nombre:p.nombre});else cerrar()};
 var l=document.getElementById('rl-lat');if(l)l.onclick=cerrar;
}
function reclamar(pd){
 var ml=pd.juego==='mobilelegends';
 modal('<h3>Reclamar premio</h3><div class="rl-pn">'+esc(pd.nombre)+'</div><p>'+esc((JUEGOS.filter(function(j){return j[0]===pd.juego})[0]||[0,''])[1])+'</p><input class="rl-in" id="rl-id" inputmode="numeric" placeholder="ID de jugador">'+(ml?'<input class="rl-in" id="rl-sv" inputmode="numeric" placeholder="Servidor (Zone ID)">':'')+'<button class="rl-go" id="rl-cl">RECLAMAR</button><button class="rl-no" id="rl-lat">Después</button>');
 document.getElementById('rl-lat').onclick=cerrar;
 document.getElementById('rl-cl').onclick=function(){
  var id=document.getElementById('rl-id').value.trim(),sv=ml?document.getElementById('rl-sv').value.trim():'';
  if(!/^\d{3,25}$/.test(id)){av('Escribe tu ID de jugador');return}
  var b=this;b.disabled=true;b.textContent='VERIFICANDO…';
  post('/api/ruleta/reclamar',{id:pd.id,idJugador:id,server:sv}).then(function(j){
   if(j.ok){modal('<div class="rl-win"><img src="x/giro1.webp" style="display:none"><div class="rl-ic" style="font-size:70px;position:relative">✅</div></div><h3>¡Tu recarga va en camino!</h3><p>Puedes ver el estado en Pedidos.</p><button class="rl-go" id="rl-ok">LISTO</button>');document.getElementById('rl-ok').onclick=cerrar;cargar()}
   else{b.disabled=false;b.textContent='RECLAMAR';av(j.mensaje||'No se pudo reclamar')}
  }).catch(function(){b.disabled=false;b.textContent='RECLAMAR';av('Sin conexión')});
 };
}
function cargar(){return post('/api/ruleta/estado').then(function(j){if(j&&j.ok){E=j;if(j.regalo)av('¡Ganaste 1 giro por tus 2 recargas de hoy!');if(!girando)pintar()}}).catch(function(){})}
function volver(){
 sec.style.display='none';
 try{cambiarSeccion('inicio',document.getElementById('nav-btn-inicio'))}catch(e){}
 try{window.scrollTo(0,0)}catch(e){}
}
function abrir(){
 if(!U()){av('Inicia sesión primero');return}
 Array.prototype.forEach.call(document.querySelectorAll('.vista-sec'),function(e){e.style.display='none'});
 sec.style.display='block';pintar();cargar();try{window.scrollTo(0,0)}catch(e){}
}
function entrada(){
 try{var b=document.getElementById('seccion-inicio');if(!b||b.querySelector('.rl-ent'))return;
  var e=document.createElement('button');e.className='rl-ent';e.innerHTML='<img src="x/giro2.webp" alt=""><div><b>Ruleta de giros</b><span>Gana ORO LT y recargas gratis</span></div>';e.onclick=abrir;
  b.insertBefore(e,b.firstChild)}catch(x){}
}
function init(){
 var base=document.getElementById('seccion-inicio');
 sec=document.createElement('div');sec.id='seccion-ruleta';sec.className='vista-sec';sec.style.display='none';
 if(base&&base.parentNode){var ft=base.parentNode.querySelector('.footer-legal-container');if(ft&&ft.parentNode===base.parentNode)base.parentNode.insertBefore(sec,ft);else base.parentNode.appendChild(sec)}else document.body.appendChild(sec);
 md=document.createElement('div');md.id='rl-md';document.body.appendChild(md);
 md.addEventListener('click',function(e){if(e.target===md&&!girando)cerrar()});
 entrada();try{new MutationObserver(entrada).observe(document.body,{childList:true,subtree:true})}catch(e){setInterval(entrada,1500)}
 window.abrirRuleta=abrir;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
