/* Ruleta de giros. El sorteo y el saldo los maneja el servidor. */
(function(){
var BASE='https://tienda.lester-tiendadiamantes.workers.dev';
var FW=1233,FH=1333,CX=615.3,CY=690.22,DX=127,DY=202,DS=976,DC=488;
var B=[13.4,39.8,65.8,90.7,114.3,139.8,166.1,193.7,220,245.7,269.9,294.1,320.3,346.9];
var SL=['lt001','p1','lt005','g1','p2','lt010','p3','lt050','p1','lt015','g2','p4','lt020','p2'];
var COLS=['b','g','b','p','g','b','g','p','g','b','p','g','p','g'];
function cen(i){var a=i===0?B[13]-360:B[i-1],b=B[i];return (a+b)/2}
function wid(i){var a=i===0?B[13]-360:B[i-1];return B[i]-a}
var JUEGOS=[['freefire','Free Fire','x/gc-freefire.webp'],['mobilelegends','Mobile Legends','x/gc-mobile.webp'],['blood','Blood Strike','x/gc-blood.webp'],['arenabreakout','Arena Breakout','x/gc-arena.webp']];
var PROB=[['lt001','0,01 ORO LT','Común','40.2'],['lt005','0,05 ORO LT','Común','24'],['lt010','0,10 ORO LT','Común','13'],['lt015','0,15 ORO LT','Raro','7.5'],['g1','+1 giro','Raro','7'],['lt020','0,20 ORO LT','Épico','3.5'],['lt050','0,50 ORO LT','Épico','1.5'],['g2','+2 giros','Épico','1.5'],['p1','Paquete 1','Legendario','1.2'],['p2','Paquete 2','Legendario','0.4'],['p3','Paquete 3','Legendario','0.15'],['p4','Paquete 4','Legendario','0.05']];
function U(){try{return usuarioActual}catch(e){return null}}
function cab(){try{return cabecerasApi()}catch(e){return{'Content-Type':'application/json'}}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function av(t){try{aviso(t,'',2800)}catch(e){try{alert(t)}catch(x){}}}
function fm(n){return (Number(n)||0).toFixed(2).replace('.',',')}
function saldo(){var u=U();return u?(u.balanceUSDT!==undefined?Number(u.balanceUSDT):Number(u.balance||0)):0}
function aplica(s){if(typeof s!=='number'||isNaN(s))return;try{var u=U();u.balanceUSDT=s;u.balance=s;var l=listaUsuariosGlobales.find(function(e){return String(e.correo).toLowerCase()===String(u.correo).toLowerCase()});if(l){l.balanceUSDT=s;l.balance=s}localStorage.setItem('lester_lista_usuarios',JSON.stringify(listaUsuariosGlobales));localStorage.setItem('lester_usuario',JSON.stringify(u));actualizarPerfilUI()}catch(e){}}
function post(r,x){var u=U();if(!u)return Promise.reject();x=x||{};x.correo=u.correo;x.pass=u.pass;
 return fetch(BASE+r,{method:'POST',headers:cab(),body:JSON.stringify(x)}).then(function(a){return a.json().catch(function(){return{}}).then(function(j){j._st=a.status;if(j&&typeof j.saldo==='number')aplica(j.saldo);return j})})}
var GEM='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bff0ff"/><stop offset="1" stop-color="#2a63f0"/></linearGradient></defs><path d="M12 24 24 10h16l12 14-20 30z" fill="url(#a)" stroke="#e8f8ff" stroke-width="2" stroke-linejoin="round"/><path d="M12 24h40M24 10l8 44 8-44" fill="none" stroke="#e8f8ff" stroke-width="1.5"/></svg>');
function okUrl(s){return typeof s==='string'&&/^(https?:|data:image|x\/|\/|\.\/)/.test(s)}
var SELS={freefire:'#contenedor-grid-paquetes',blood:'#contenedor-grid-paquetes-bs',arenabreakout:'#contenedor-grid-paquetes-ar',mobilelegends:'#contenedor-grid-paquetes-ml'};
function cache(){try{return JSON.parse(localStorage.getItem('lt_rl_img')||'{}')}catch(e){return{}}}
function guarda(){try{var c=cache(),ch=false;Object.keys(SELS).forEach(function(k){var g=document.querySelector(SELS[k]);if(!g)return;var cs=Array.prototype.filter.call(g.querySelectorAll('.diamond-card'),function(x){var d=x.getAttribute('data-g');return d!=='p'&&d!=='f'});cs.forEach(function(x,i){var im=x.querySelector('img');var u=im&&(im.currentSrc||im.src);if(u&&!/^data:image\/svg/.test(u)&&(c[k]=c[k]||{})[i]!==u){c[k][i]=u;ch=true}})});if(ch)localStorage.setItem('lt_rl_img',JSON.stringify(c))}catch(e){}}
function domImg(clave,idx){guarda();var c=cache();return (c[clave]&&c[clave][idx])||null}
function pkgImg(clave,idx){var j=E&&E.juegos&&E.juegos[clave];var p=j&&j.paquetes&&j.paquetes[idx];var u=(p&&okUrl(p.imagen)&&p.imagen)||domImg(clave,idx);if(u)return u;if(clave==='mobilelegends'&&p&&typeof p.ik==='number'&&p.ik<9)return 'x/ml'+(p.ik+1)+'.webp';return GEM}
function pkgInfo(k,clave){var j=E&&E.juegos&&E.juegos[clave||juego];return j&&j.paquetes?j.paquetes[+k[1]-1]||null:null}
function fix(im){im.onerror=function(){im.onerror=null;im.src=GEM;if(im.setAttribute)im.setAttribute('href',GEM)}}
var css=[
'#seccion-ruleta,#seccion-ruleta *,#rl-md,#rl-md *{font-family:"Barlow Condensed","Arial Narrow",Roboto,sans-serif!important;box-sizing:border-box}',
'#seccion-ruleta{position:fixed;inset:0;z-index:99990;overflow-y:auto;overflow-x:hidden;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(env(safe-area-inset-bottom,0px) + 16px);color:#fff;background:#03060f;-webkit-overflow-scrolling:touch}',
'#seccion-ruleta>*{position:relative;z-index:1}',
'#seccion-ruleta>.rl-bg{position:absolute;z-index:0;left:0;right:0;top:0;bottom:0;pointer-events:none}',
'.rl-ch{position:relative;display:flex;align-items:center;justify-content:center;border:0;color:#fff;background:#5d78ad;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);padding:0;cursor:pointer}',
'.rl-ch::before{content:"";position:absolute;inset:2px;background:linear-gradient(180deg,#16213f,#0a1021);clip-path:polygon(11px 0,100% 0,100% calc(100% - 11px),calc(100% - 11px) 100%,0 100%,0 11px)}',
'.rl-ch>*{position:relative}',
'.rl-ch.big{background:#8fb0ff}.rl-ch.big::before{background:linear-gradient(180deg,#2f6bff,#1237b0)}',
'.rl-ch.hot{background:#ffe08a;color:#2a1500}.rl-ch.hot::before{background:linear-gradient(180deg,#ffd23a,#ff8a00)}',
'.rl-ch.dis{opacity:.5;pointer-events:none}',
'.rl-hd{display:flex;align-items:center;gap:12px;margin:2px 0 6px}',
'.rl-hd .rl-ch{width:54px;height:48px;flex:none}',
'.rl-hd h2{margin:0;font-size:28px;white-space:nowrap;line-height:1;font-weight:700;color:#fff;flex:1;text-shadow:0 2px 6px #000}',
'.rl-bal{display:flex;align-items:center;gap:6px;font-size:21px;font-weight:700;flex:none}',
'.rl-gs{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:8px 0 2px}',
'.rl-g{position:relative;border:0;padding:0;color:#fff;background:#26314f;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px);opacity:.7}',
'.rl-g img{display:block;width:calc(100% - 4px);height:46px;margin:2px 2px 0;object-fit:cover;clip-path:polygon(8px 0,100% 0,100% 100%,0 100%,0 8px)}',
'.rl-g span{display:block;background:#0a1021;margin:0 2px 2px;padding:3px 1px;font-size:13px;font-weight:700;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:clip}',
'.rl-g.on{opacity:1;background:#3b92ff;filter:drop-shadow(0 0 7px rgba(59,146,255,.9))}',
'.rl-wrap{position:relative;width:min(100%,400px,calc((100dvh - 330px)*.925));min-width:250px;aspect-ratio:'+FW+'/'+FH+';margin:6px auto 0}',
'.rl-dw{position:absolute;left:'+(DX/FW*100)+'%;top:'+(DY/FH*100)+'%;width:'+(DS/FW*100)+'%;aspect-ratio:1;will-change:transform}',
'.rl-dw>img,.rl-dw>svg{position:absolute;inset:0;width:100%;height:100%}',
'.rl-fr{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
'.rl-hub{position:absolute;left:'+(CX/FW*100)+'%;top:'+(CY/FH*100)+'%;width:16.2%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 50% 30%,#10296a,#030816 80%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;z-index:3}',
'.rl-hub b{font-weight:700;line-height:.9}.rl-hub i{font-style:normal;font-weight:600;opacity:.9}',
'.rl-hub.hot{color:#ffd23a}.rl-hub.hot b{text-shadow:0 0 10px #ff9a00,0 0 20px #ff5a00}',
'.rl-hub.hot::before{content:"";position:absolute;inset:-7%;border-radius:50%;border:3px solid #ffc21f;box-shadow:0 0 14px 3px rgba(255,150,0,.9),inset 0 0 12px rgba(255,150,0,.6);animation:rlhot 1s ease-in-out infinite}',
'.rl-fl{position:absolute;top:-19%;left:50%;width:34%;transform:translateX(-50%);display:none;transform-origin:50% 100%;animation:rlfl .7s ease-in-out infinite alternate;filter:drop-shadow(0 0 6px #ff7a00)}',
'.rl-hub.hot .rl-fl{display:block}',
'@keyframes rlhot{0%,100%{opacity:.75}50%{opacity:1}}@keyframes rlfl{from{transform:translateX(-50%) scaleY(.9) rotate(-4deg)}to{transform:translateX(-50%) scaleY(1.12) rotate(4deg)}}',
'.rl-soon{position:absolute;left:50%;top:51.8%;transform:translate(-50%,-50%);z-index:4;padding:8px 22px;background:rgba(5,10,24,.88);border:2px solid #ffc21f;color:#ffd23a;font-size:26px;font-weight:700;letter-spacing:.06em;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}',
'.rl-msg{text-align:center;margin:12px 0 10px;font-size:19px;font-weight:600;color:rgba(255,255,255,.78)}.rl-msg b{color:#ffd23a}',
'.rl-btns{display:flex;gap:12px;margin-bottom:12px}.rl-btns .rl-ch{flex:1;height:50px;font-size:21px;font-weight:700}',
'#rl-go{width:100%;height:62px;font-size:32px;font-weight:700;letter-spacing:.03em;text-transform:uppercase}',
'.rl-pend{margin:8px 0;padding:10px 14px;background:linear-gradient(135deg,#3a2a00,#150f00);border:1px solid #ffb300;display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:600;font-size:19px}',
'.rl-pend button{border:0;padding:8px 14px;background:#ffb300;color:#2a1500;font-weight:700;font-size:18px;clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)}',
'#rl-md{position:fixed;inset:0;z-index:99997;background:rgba(2,4,10,.84);display:none;align-items:center;justify-content:center;padding:18px;color:#fff}#rl-md.on{display:flex}',
'#rl-md .rl-box{width:100%;max-width:360px;max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#14203f,#080c18);border:1px solid rgba(110,170,255,.4);padding:20px 18px;text-align:center;position:relative;clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px)}',
'#rl-md .rl-box h3{margin:0 0 8px;font-size:30px;font-weight:700}#rl-md .rl-box p{margin:0 0 14px;opacity:.78;font-size:18px}',
'#rl-md .rl-x{position:absolute;top:8px;right:10px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font-size:18px}',
'#rl-md .rl-win{position:relative;padding:8px 0 4px;height:150px;display:flex;align-items:center;justify-content:center}',
'#rl-md .rl-win::before{content:"";position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;background:repeating-conic-gradient(rgba(255,200,60,.28) 0 10deg,transparent 10deg 20deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%);animation:rlsp 9s linear infinite}',
'#rl-md .rl-win img{position:relative;width:120px;max-height:120px;object-fit:contain;filter:drop-shadow(0 0 18px rgba(255,190,50,.85));animation:rlpop .6s ease}',
'@keyframes rlsp{to{transform:rotate(360deg)}}@keyframes rlpop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}',
'#rl-md .rl-pn{position:relative;font-size:36px;font-weight:700;margin:8px 0 2px;background:linear-gradient(180deg,#fff,#ffd23a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
'#rl-md .rl-in{width:100%;height:50px;border:1px solid rgba(255,255,255,.2);background:#070b16;color:#fff;font-size:20px;padding:0 14px;margin-bottom:10px}',
'#rl-md .rl-go{width:100%;height:54px;border:0;background:linear-gradient(180deg,#2f6bff,#1237b0);color:#fff;font-weight:700;font-size:24px;margin-top:4px;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}',
'#rl-md .rl-no{width:100%;height:44px;border:0;background:none;color:rgba(255,255,255,.7);font-weight:700;font-size:20px;margin-top:4px}',
'#rl-md .rl-tr{display:flex;justify-content:space-between;padding:9px 4px;border-bottom:1px solid rgba(255,255,255,.08);font-weight:600;font-size:19px;text-align:left}',
'#rl-md .rl-tr em{font-style:normal;font-size:14px;opacity:.85;margin-left:6px}',
'#rl-md .rl-c-Común{color:#9fb4d8}#rl-md .rl-c-Raro{color:#6fb0ff}#rl-md .rl-c-Épico{color:#c490ff}#rl-md .rl-c-Legendario{color:#ffd23a}',
'#rl-md .rl-shop{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
'#rl-md .rl-sp{border:1px solid rgba(255,196,60,.4);padding:12px 6px;background:linear-gradient(180deg,#1b2540,#0a0e1a);color:#fff}',
'#rl-md .rl-sp img{height:56px;width:auto;max-width:90%;object-fit:contain}',
'#rl-md .rl-sp b{display:block;font-size:24px;font-weight:700;margin:4px 0}',
'#rl-md .rl-sp span{display:flex;align-items:center;justify-content:center;gap:5px;font-size:19px;font-weight:600}',
'.rl-hd{padding:8px 10px;background:linear-gradient(180deg,rgba(22,38,84,.78),rgba(8,14,32,.78));border:1px solid rgba(120,170,255,.28);box-shadow:0 8px 22px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}',
'.rl-bal{padding:6px 12px;background:rgba(5,10,24,.7);border:1px solid rgba(255,210,58,.45);border-radius:99px;box-shadow:0 0 12px rgba(255,190,40,.25)}',
'.rl-g.on{animation:rlpg 1.8s ease-in-out infinite}@keyframes rlpg{0%,100%{filter:drop-shadow(0 0 5px rgba(59,146,255,.7))}50%{filter:drop-shadow(0 0 12px rgba(90,170,255,1))}}',
'.rl-wrap::before{content:"";position:absolute;left:-14%;right:-14%;top:-2%;bottom:0;background:radial-gradient(ellipse at 50% 52%,rgba(50,120,255,.42) 0,rgba(40,90,220,.16) 42%,transparent 68%);pointer-events:none;animation:rlbr 3.4s ease-in-out infinite}',
'@keyframes rlbr{0%,100%{opacity:.75}50%{opacity:1}}',
'.rl-wrap::after{content:"";position:absolute;left:12%;right:12%;bottom:-3%;height:7%;background:radial-gradient(ellipse at 50% 50%,rgba(70,150,255,.55),transparent 70%);filter:blur(6px);pointer-events:none}',
'.rl-fr{filter:drop-shadow(0 10px 18px rgba(0,0,0,.75)) drop-shadow(0 0 14px rgba(70,140,255,.35))}',
'.rl-prg{display:flex;align-items:center;gap:10px;margin:12px 0 10px;padding:8px 12px;background:linear-gradient(180deg,rgba(22,38,84,.7),rgba(8,14,32,.7));border:1px solid rgba(120,170,255,.22);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}',
'.rl-prg img{width:34px;height:auto;flex:none}.rl-prg div{flex:1;font-size:18px;font-weight:600;line-height:1.1;color:rgba(255,255,255,.85)}.rl-prg b{color:#ffd23a}',
'.rl-seg{display:flex;gap:5px;margin-top:5px}.rl-seg i{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.14)}.rl-seg i.on{background:linear-gradient(90deg,#ffd23a,#ff9a00);box-shadow:0 0 8px rgba(255,170,0,.8)}',
'#rl-go.hot{animation:rlgo 1.6s ease-in-out infinite;overflow:hidden}@keyframes rlgo{0%,100%{filter:drop-shadow(0 0 6px rgba(255,160,0,.5))}50%{filter:drop-shadow(0 0 16px rgba(255,170,0,.95))}}',
'#rl-go.hot::after{content:"";position:absolute;top:0;bottom:0;width:70px;left:-90px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:rlshn 3s ease-in-out infinite}@keyframes rlshn{0%,55%{left:-90px}100%{left:110%}}',
'.rl-cf{position:absolute;top:30%;width:9px;height:14px;border-radius:2px;opacity:0;pointer-events:none;animation:rlcf 1.6s ease-out forwards}@keyframes rlcf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),220px) rotate(var(--dr))}}',
'.rl-hd{gap:8px!important}.rl-hd .rl-ch{width:46px!important;height:44px!important}.rl-hd h2{font-size:23px!important;min-width:0;overflow:hidden;text-overflow:ellipsis}.rl-bal{font-size:19px!important;padding:5px 10px!important}.rl-snd{width:36px!important;height:36px!important;width:40px;height:40px;flex:none;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font-size:19px;line-height:1}',
'button.rl-pf{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;margin-left:8px;vertical-align:middle;border:0;color:#fff;font-size:17px;font-weight:700;background:linear-gradient(180deg,#2f6bff,#1237b0);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);cursor:pointer;white-space:nowrap}',
'button.rl-pf img{width:16px;height:16px}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var sec,md,E=null,juego='freefire',rot=0,girando=false;
function COIN(sz){return '<img src="x/coin-lt.webp" alt="" style="width:'+sz+'px;height:'+sz+'px;object-fit:contain;flex-shrink:0;display:inline-block">'}
function ciudad(){var o='',x=0,seed=7;function r(){seed=(seed*9301+49297)%233280;return seed/233280}
 while(x<420){var w=26+r()*44,h=120+r()*260,y=520-h;o+='<rect x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" width="'+w.toFixed(0)+'" height="'+h.toFixed(0)+'" fill="#0a1226"/>';
  for(var wy=y+10;wy<515;wy+=14){for(var wx=x+5;wx<x+w-6;wx+=9){if(r()<.24)o+='<rect x="'+wx.toFixed(0)+'" y="'+wy.toFixed(0)+'" width="4" height="6" fill="'+(r()<.75?'#3f86ee':'#ffcf5a')+'" opacity="'+(0.2+r()*.4).toFixed(2)+'"/>'}}x+=w+3+r()*6}
 return 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060f"/><stop offset=".6" stop-color="#0a1a3c"/><stop offset="1" stop-color="#081126"/></linearGradient></defs><rect width="420" height="520" fill="url(#g)"/>'+o+'</svg>')}
function etiquetas(){
 var s='<defs><linearGradient id="rlt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#dfe6f2"/><stop offset="1" stop-color="#9fb0cc"/></linearGradient></defs>';
 for(var i=0;i<14;i++){var k=SL[i],t='',ic='',src='';
  if(k[0]==='l'){t=fm(Number(k.slice(2))/100);src='x/coin-lt.webp'}
  else if(k==='g1'){t='+1';src='x/giro1.webp'}else if(k==='g2'){t='+2';src='x/giro2.webp'}
  else{var pi=pkgInfo(k);t=pi?String(pi.cantidad||pi.nombre||'').replace(/[^\d]/g,'')||'PAQ':'PAQ';src=pkgImg(juego,+k[1]-1)}
  var big=t.length>4?50:60;
  s+='<g transform="translate('+DC+','+DC+') rotate('+cen(i).toFixed(2)+')"><image href="'+src+'" x="-52" y="-430" width="104" height="104" preserveAspectRatio="xMidYMid meet" class="rl-im"/><text transform="translate(0,-235) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="'+big+'" font-weight="700" fill="url(#rlt)" stroke="#0a1230" stroke-width="7" paint-order="stroke" style="font-family:\'Barlow Condensed\',Arial Narrow,sans-serif">'+t+'</text></g>'}
 return s}
function rueda(){return '<div class="rl-dw" id="rl-wh" style="transform:rotate('+rot+'deg)"><img src="x/rl-disc.webp" alt=""><svg viewBox="0 0 '+DS+' '+DS+'">'+etiquetas()+'</svg></div><img class="rl-fr" src="x/rl-frame.webp" alt="">'}
var FLAME='<svg class="rl-fl" viewBox="0 0 40 52"><defs><linearGradient id="rlf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d00"/><stop offset=".6" stop-color="#ffa000"/><stop offset="1" stop-color="#fff176"/></linearGradient></defs><path d="M20 2c2 9 12 14 12 28a12 12 0 0 1-24 0c0-6 3-9 5-12 1 4 3 5 4 5-1-8 1-15 3-21z" fill="url(#rlf)"/></svg>';
function fit(){var w=sec.querySelector('.rl-wrap');if(!w)return;var W=w.clientWidth||340,h=document.getElementById('rl-hub');if(!h)return;h.querySelector('b').style.fontSize=(W*.085)+'px';h.querySelector('i').style.fontSize=(W*.03)+'px'}
function activa(){return !!(E&&(E.activa||E.prueba))}
function pintar(){
 var g=E?E.giros:0,h='<div class="rl-bg" style="background:url(x/rl-bg.webp) center top/cover no-repeat,#050a18"><div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(30,90,220,.28),transparent 62%),linear-gradient(180deg,rgba(3,6,15,.5),rgba(3,6,15,.1) 40%,rgba(3,6,15,.8))"></div></div>';
 h+='<div class="rl-hd"><button class="rl-ch" id="rl-back2" aria-label="Volver"><svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/></svg></button><h2>Ruleta</h2><button class="rl-snd" id="rl-sn" aria-label="Sonido">'+(snOn()?'🔊':'🔇')+'</button><div class="rl-bal">'+COIN(26)+'<span>'+fm(saldo())+'</span></div></div>';
 h+='<div class="rl-gs">'+JUEGOS.map(function(j){return '<button class="rl-g'+(j[0]===juego?' on':'')+'" data-j="'+j[0]+'"><img src="'+j[2]+'" alt=""><span>'+j[1]+'</span></button>'}).join('')+'</div>';
 if(E&&E.pendientes&&E.pendientes.length)h+='<div class="rl-pend"><span>Tienes '+E.pendientes.length+' premio'+(E.pendientes.length>1?'s':'')+' por reclamar</span><button id="rl-rec">Reclamar</button></div>';
 h+='<div class="rl-wrap">'+rueda()+'<button class="rl-hub'+(g>0?' hot':'')+'" id="rl-hub">'+FLAME+'<b>'+g+'</b><i>'+(g===1?'giro':'giros')+'</i></button>'+((E&&!activa())?'<div class="rl-soon">PRÓXIMAMENTE</div>':'')+'</div>';
 var hoy=E?E.recargasHoy:0;
 h+='<div class="rl-prg"><img src="x/giro1.webp" alt=""><div>'+(hoy>=2?'¡Hoy ya cumpliste las <b>2 recargas</b>!':'Haz <b>2 recargas</b> el mismo día y gana <b>1 giro gratis</b>')+'<div class="rl-seg"><i class="'+(hoy>=1?'on':'')+'"></i><i class="'+(hoy>=2?'on':'')+'"></i></div></div></div>';
 h+='<div class="rl-btns"><button class="rl-ch" id="rl-pr"><span>Premios</span></button><button class="rl-ch" id="rl-sh"><span>Comprar giros</span></button></div>';
 h+='<button class="rl-ch '+(g>0?'hot':'big')+((girando||(E&&!activa()))?' dis':'')+'" id="rl-go"><span>'+(g>0?'GIRAR':'OBTENER GIROS')+'</span></button>';
 sec.innerHTML=h;fit();
 Array.prototype.forEach.call(sec.querySelectorAll('.rl-im'),fix);
 document.getElementById('rl-back2').onclick=volver;document.getElementById('rl-sn').onclick=function(){try{localStorage.setItem('lt_rl_mute',snOn()?'1':'0')}catch(e){}this.textContent=snOn()?'🔊':'🔇';sonBtn()};
 Array.prototype.forEach.call(sec.querySelectorAll('.rl-g'),function(b){b.onclick=function(){if(girando)return;juego=b.getAttribute('data-j');pintar()}});
 document.getElementById('rl-go').onclick=function(){ac();if(E&&E.giros>0)girar();else tienda()};
 document.getElementById('rl-hub').onclick=function(){ac();if(E&&E.giros>0)girar();else tienda()};
 document.getElementById('rl-sh').onclick=tienda;document.getElementById('rl-pr').onclick=premios;
 var pr=document.getElementById('rl-rec');if(pr)pr.onclick=function(){reclamar(E.pendientes[0])};
}
function modal(h){md.innerHTML='<div class="rl-box"><button class="rl-x" id="rl-xx">✕</button>'+h+'</div>';md.classList.add('on');document.getElementById('rl-xx').onclick=cerrar}
function cerrar(){md.classList.remove('on')}
function premios(){
 var h='<h3>Premios y probabilidades</h3><p>Los paquetes son muy difíciles de sacar (máximo 1 cada 24 h).</p>';
 PROB.forEach(function(p){var n=p[1];if(p[0][0]==='p'){var pi=pkgInfo(p[0]);n=pi?pi.nombre:n}h+='<div class="rl-tr"><span>'+esc(n)+'<em class="rl-c-'+p[2]+'">'+p[2]+'</em></span><span>'+p[3]+' %</span></div>'});
 modal(h)}
function tienda(){
 if(E&&!activa()){av('La ruleta llega muy pronto');return}
 var P=(E&&E.precios)||{1:0.8,2:1.9,3:2.5,10:9.6};
 var h='<h3>Comprar giros</h3><p>Tu saldo: '+fm(saldo())+' ORO LT</p><div class="rl-shop">';
 [1,2,3,10].forEach(function(n){h+='<button class="rl-sp" data-n="'+n+'"><img src="x/'+(n===1?'giro1':'giro2')+'.webp" alt=""><b>'+n+' '+(n===1?'giro':'giros')+'</b><span>'+COIN(18)+fm(P[n])+'</span></button>'});
 modal(h+'</div>');
 Array.prototype.forEach.call(md.querySelectorAll('.rl-sp'),function(b){b.onclick=function(){comprar(+b.getAttribute('data-n'),b)}})}
function comprar(n,b){
 var P=(E&&E.precios)||{1:0.8,2:1.9,3:2.5,10:9.6};
 if(saldo()+1e-9<P[n]){av('No tienes suficiente ORO LT');return}
 b.style.opacity='.5';
 post('/api/ruleta/comprar',{n:n}).then(function(j){
  if(j.ok){E.giros=j.giros;cerrar();pintar();av('¡Listo! Ahora tienes '+j.giros+' giros')}
  else{b.style.opacity='1';av(j.mensaje||'No se pudo comprar')}
 }).catch(function(){b.style.opacity='1';av('Sin conexión')})}
function girar(){
 if(girando||!E||!activa())return;girando=true;var gb=document.getElementById('rl-go');if(gb)gb.classList.add('dis');
 post('/api/ruleta/girar',{juego:juego}).then(function(j){
  if(!j.ok){girando=false;av(j.mensaje||'No se pudo girar');cargar();return}
  var k=j.premio.k,idx=[];SL.forEach(function(s,i){if(s===k)idx.push(i)});
  var t=idx[Math.floor(Math.random()*idx.length)]||0,off=(Math.random()-.5)*wid(t)*.55;
  rot=Math.ceil(rot/360)*360+360*6+(360-cen(t))+off;
  var w=document.getElementById('rl-wh'),r0=rot;rot=Math.ceil(rot/360)*360+360*6+(360-cen(t))+off;var r1=rot,T=5600,t0=performance.now(),cum=function(r){var pos=(((-r)%360)+360)%360,n=0;for(var q=0;q<14;q++)if(B[q]<=pos)n++;return Math.floor(-r/360)*14+n},last=cum(r0),lt=0;
  sonInicio();
  (function fr(now){var x=Math.min(1,(now-t0)/T),e=1-Math.pow(1-x,4),r=r0+(r1-r0)*e;if(w)w.style.transform='rotate('+r+'deg)';var c=cum(r);if(c!==last){if(now-lt>28){sonTick(1-x);lt=now}last=c}if(x<1)requestAnimationFrame(fr);else sonParar()})(t0);
  E.giros=j.giros;var hb=document.getElementById('rl-hub');if(hb){hb.querySelector('b').textContent=j.giros;hb.classList.toggle('hot',j.giros>0)}
  var bl=sec.querySelector('.rl-bal span');if(bl)bl.textContent=fm(saldo());
  setTimeout(function(){girando=false;ganado(j);cargar()},5800);
 }).catch(function(){girando=false;av('Sin conexión');pintar()})}
function ganado(j){
 var p=j.premio,ic;
 if(p.tipo==='oro')ic=COIN(110);else if(p.tipo==='giro')ic='<img src="x/'+(p.valor===1?'giro1':'giro2')+'.webp" alt="">';
 else ic='<img class="rl-pk" src="'+pkgImg(p.juego,+p.k[1]-1)+'" alt="">';
 var h='<div class="rl-win">'+ic+'</div><h3>¡Ganaste!</h3><div class="rl-pn">'+esc(p.nombre)+'</div>';
 if(p.tipo==='oro')h+='<p>Ya se sumó a tu saldo.</p><button class="rl-go" id="rl-ok">GENIAL</button>';
 else if(p.tipo==='giro')h+='<p>Ya tienes el giro extra. ¡Sigue girando!</p><button class="rl-go" id="rl-ok">GENIAL</button>';
 else h+='<p>Escribe tu ID y se recarga ahí mismo.</p><button class="rl-go" id="rl-ok">RECLAMAR AHORA</button><button class="rl-no" id="rl-lat">Reclamar después</button>';
 modal(h);var pk=md.querySelector('.rl-pk');if(pk)fix(pk);confeti();sonGanar(p);
 document.getElementById('rl-ok').onclick=function(){if(p.tipo==='pkg')reclamar({id:j.id,juego:p.juego,nombre:p.nombre});else cerrar()};
 var l=document.getElementById('rl-lat');if(l)l.onclick=cerrar}
function confeti(){try{var bx=md.querySelector('.rl-box'),C=['#ffd23a','#3b92ff','#a26bff','#fff','#ff9a00'];for(var i=0;i<34;i++){var e=document.createElement('i');e.className='rl-cf';e.style.left=(10+Math.random()*80)+'%';e.style.background=C[i%5];e.style.setProperty('--dx',((Math.random()-.5)*160)+'px');e.style.setProperty('--dr',(Math.random()*720-360)+'deg');e.style.animationDelay=(Math.random()*.4)+'s';bx.appendChild(e)}}catch(x){}}
var AC=null;function snOn(){try{return localStorage.getItem('lt_rl_mute')!=='1'}catch(e){return true}}
function ac(){if(!snOn())return null;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function nota(f,t0,d,tipo,vol,f2){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain();o.type=tipo||'sine';o.frequency.setValueAtTime(f,c.currentTime+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+t0+d);g.gain.setValueAtTime(0.0001,c.currentTime+t0);g.gain.exponentialRampToValueAtTime(vol||.15,c.currentTime+t0+.008);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+d);o.connect(g);g.connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+d+.02)}
function sonTick(v){nota(1500+v*900,0,.035,'square',.05+.06*v,700)}
function sonInicio(){nota(180,0,.5,'sawtooth',.07,900);nota(300,0,.5,'triangle',.06,1400)}
function sonParar(){nota(110,0,.25,'sine',.3,55);nota(660,0,.12,'triangle',.08)}
function sonGanar(p){if(!p)return;if(p.tipo==='pkg'){[523,659,784,1047,1319].forEach(function(f,i){nota(f,i*.11,.5,'triangle',.16);nota(f*2,i*.11,.4,'sine',.05)})}else if(p.tipo==='giro'){[659,880,1175].forEach(function(f,i){nota(f,i*.1,.35,'triangle',.15)})}else{nota(1568,0,.12,'square',.07);nota(2093,.09,.3,'square',.07);nota(3136,.2,.25,'sine',.06)}}
function sonBtn(){nota(900,0,.05,'square',.04,1200)}
function reclamar(pd){
 var ml=pd.juego==='mobilelegends';
 modal('<h3>Reclamar premio</h3><div class="rl-pn">'+esc(pd.nombre)+'</div><p>'+esc((JUEGOS.filter(function(j){return j[0]===pd.juego})[0]||[0,''])[1])+'</p><input class="rl-in" id="rl-id" inputmode="numeric" placeholder="ID de jugador">'+(ml?'<input class="rl-in" id="rl-sv" inputmode="numeric" placeholder="Servidor (Zone ID)">':'')+'<button class="rl-go" id="rl-cl">RECLAMAR</button><button class="rl-no" id="rl-lat">Después</button>');
 document.getElementById('rl-lat').onclick=cerrar;
 document.getElementById('rl-cl').onclick=function(){
  var id=document.getElementById('rl-id').value.trim(),sv=ml?document.getElementById('rl-sv').value.trim():'';
  if(!/^\d{3,25}$/.test(id)){av('Escribe tu ID de jugador');return}
  var b=this;b.disabled=true;b.textContent='VERIFICANDO…';
  post('/api/ruleta/reclamar',{id:pd.id,idJugador:id,server:sv}).then(function(j){
   if(j.ok){modal('<div class="rl-win"><div style="font-size:70px;position:relative">✅</div></div><h3>¡Tu recarga va en camino!</h3><p>Puedes ver el estado en Pedidos.</p><button class="rl-go" id="rl-ok">LISTO</button>');document.getElementById('rl-ok').onclick=cerrar;cargar()}
   else{b.disabled=false;b.textContent='RECLAMAR';av(j.mensaje||'No se pudo reclamar')}
  }).catch(function(){b.disabled=false;b.textContent='RECLAMAR';av('Sin conexión')})}}
function cargar(){return post('/api/ruleta/estado').then(function(j){if(j&&j.ok){E=j;if(j.regalo)av('¡Ganaste 1 giro por tus 2 recargas de hoy!');if(!girando)pintar()}}).catch(function(){})}
function volver(){sec.style.display='none';document.documentElement.style.overflow='';try{window.scrollTo(0,0)}catch(e){}}
function abrir(){
 if(!U()){av('Inicia sesión primero');return}
 sec.style.display='block';sec.scrollTop=0;document.documentElement.style.overflow='hidden';pintar();cargar()}
/* botón pequeño en Perfil, junto a Misión */
function entrada(){
 try{var p=document.getElementById('seccion-perfil');if(!p||p.querySelector('.rl-pf'))return;
  var lab=null;Array.prototype.forEach.call(p.querySelectorAll('*'),function(x){if(lab)return;for(var i=0;i<x.childNodes.length;i++){var n=x.childNodes[i];if(n.nodeType===3&&/^\s*misi[oó]n(es)?\s*$/i.test(n.nodeValue)){lab=x;return}}});
  if(!lab)return;
  var t=lab;while(t.parentNode&&t.parentNode!==p&&t.parentNode.children.length<4)t=t.parentNode;
  if(!t.parentNode||t.parentNode===p)return;
  var c=t.cloneNode(true);c.classList.add('rl-pf');c.removeAttribute('id');c.removeAttribute('onclick');c.removeAttribute('href');
  Array.prototype.forEach.call(c.querySelectorAll('[id]'),function(e){e.removeAttribute('id')});
  Array.prototype.forEach.call(c.querySelectorAll('[onclick]'),function(e){e.removeAttribute('onclick')});
  var w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT),tn;while((tn=w.nextNode())){if(/misi[oó]n/i.test(tn.nodeValue))tn.nodeValue=tn.nodeValue.replace(/misi[oó]n(es)?/i,'Ruleta')}
  var ic=c.querySelector('svg,i,img');
  if(ic){var box=ic.parentNode;var im=document.createElement('img');im.src='x/giro1.webp';im.alt='';var sz=Math.max(26,Math.round((box.getBoundingClientRect().width||50)*.78));im.style.cssText='width:'+sz+'px;height:'+sz+'px;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))';box.replaceChild(im,ic);box.style.background='linear-gradient(180deg,#a26bff,#5a2bd6)';box.style.boxShadow='0 6px 14px rgba(110,60,230,.45)'}
  c.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();abrir()},true);
  t.parentNode.insertBefore(c,t.nextSibling)}catch(x){}}
/* panel CEO: interruptor */
function pintaCEO(a){
 a.innerHTML='<div class="ceo-action-form"><h4>Ruleta de giros</h4><p style="font-size:.74rem;color:var(--text-muted);margin:0 0 10px">Mientras esté apagada, los usuarios ven “Próximamente”. Tú (CEO) puedes probarla siempre.</p><div id="rlc-st" style="margin-bottom:10px">Cargando…</div><button class="btn-main" id="rlc-b" style="margin-top:0" disabled>…</button></div>';
 var on=false;function est(){document.getElementById('rlc-st').innerHTML='Estado: <b>'+(on?'ACTIVA':'PRÓXIMAMENTE (apagada)')+'</b>';var b=document.getElementById('rlc-b');b.disabled=false;b.textContent=on?'Apagar ruleta':'Activar ruleta'}
 post('/api/ruleta/estado').then(function(j){on=!!(j&&j.activa);est()}).catch(function(){document.getElementById('rlc-st').textContent='Sin conexión'});
 document.getElementById('rlc-b').onclick=function(){var b=this;b.disabled=true;post('/api/ruleta/admin',{activa:!on}).then(function(j){if(j.ok){on=!!j.activa;est();av(on?'Ruleta activada':'Ruleta en próximamente')}else{b.disabled=false;av(j.mensaje||'Solo el CEO')}}).catch(function(){b.disabled=false;av('Sin conexión')})}}
var oc=window.cargarAccionCEO;
window.cargarAccionCEO=function(e){if(e==='ruleta'){var ok=false;try{ok=esCEOUsuario()}catch(x){}if(!ok){av('Acceso solo para el CEO');return}
  try{if(document.getElementById('seccion-ceo').style.display==='none'){mostrarVista('seccion-ceo');marcarNav('nav-btn-perfil')}}catch(x){}
  try{document.getElementById('ceo-pagina-titulo').innerText='Ruleta de giros'}catch(x){}pintaCEO(document.getElementById('ceo-resultado'));return}
 return oc&&oc.apply(this,arguments)};
function inyecta(){entrada();guarda();var r=document.querySelector('button.ceo-btn[onclick*="canjes"]')||document.querySelector('button.ceo-btn[onclick*="misiones"]')||document.querySelector('button.ceo-btn[onclick*="revendedores"]');
 if(r&&!document.querySelector('button.ceo-btn[onclick*="ruleta"]')){var n=document.createElement('button');n.className='ceo-btn';n.setAttribute('onclick',"cargarAccionCEO('ruleta')");n.textContent='Ruleta (próximamente)';r.parentNode.insertBefore(n,r.nextSibling)}}
try{TITULOS_CEO.ruleta='Ruleta de giros';CEO_SOLO.push('ruleta')}catch(e){}
function init(){
 var base=document.getElementById('seccion-inicio');
 sec=document.createElement('div');sec.id='seccion-ruleta';sec.style.display='none';
 document.body.appendChild(sec);
 md=document.createElement('div');md.id='rl-md';document.body.appendChild(md);
 md.addEventListener('click',function(e){if(e.target===md&&!girando)cerrar()});
 window.addEventListener('resize',fit);
 var old=document.querySelector('.rl-ent');if(old)old.remove();
 setInterval(inyecta,1500);window.abrirRuleta=abrir}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
