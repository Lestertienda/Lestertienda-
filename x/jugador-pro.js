(function(){
if(window.__ltJugPro)return;window.__ltJugPro=1;
var D={};
var of=window.fetch;
window.fetch=function(u,o){
 var p=of.apply(this,arguments);
 try{
  if(String(u).indexOf('/api/g2/validar')>-1&&o&&o.body){
   var b=JSON.parse(o.body);
   p.then(function(r){return r.clone().json()}).then(function(j){if(j&&j.estado==='valido')D[b.juego+':'+b.id]=j}).catch(function(){});
  }
 }catch(e){}
 return p;
};
var css='.g2c-st.ltj-on{display:block!important;padding:0!important;background:transparent!important;border:0!important;animation:none}'+
'.ltj{position:relative;padding:14px 14px 12px;border-radius:20px;background:linear-gradient(160deg,rgba(45,168,255,.12),rgba(45,168,255,.03) 65%),rgba(15,22,36,.55);border:1px solid rgba(45,168,255,.4);box-shadow:0 8px 22px rgba(45,168,255,.12);animation:ltjin .25s ease both}'+
'@keyframes ltjin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}'+
'.ltj-top{display:flex;align-items:center;gap:14px}'+
'.ltj-av{position:relative;flex:none;width:76px;height:76px;border-radius:20px;padding:3px;background:linear-gradient(135deg,#4aa9ff,#1d5fff);box-shadow:0 0 16px rgba(45,168,255,.45)}'+
'.ltj-av img,.ltj-av .ltj-ini{width:100%;height:100%;border-radius:17px;object-fit:cover;display:block;background:#10151f;border:2px solid #0b1220}'+
'.ltj-av .ltj-ini{display:grid;place-items:center;font-weight:800;font-size:1.8rem;color:#8fd0ff;background:linear-gradient(135deg,#16233a,#0d1422)}'+
'.ltj-ck{position:absolute;right:-8px;bottom:-8px;width:28px;height:28px;border-radius:50%;background:#22c55e;border:3px solid #0f1624;display:grid;place-items:center}'+
'.ltj-ck svg{width:14px;height:14px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}'+
'.ltj-tx{min-width:0;flex:1}'+
'.ltj-nm{font-weight:800;font-size:1.3rem;color:var(--text-main,#fff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}'+
'.ltj-id{font-size:.82rem;color:var(--text-muted,#9aa6b8);margin-top:3px;font-weight:700}.ltj-id b{color:var(--text-main,#fff);font-size:1rem;letter-spacing:.3px}'+
'.ltj-rf{flex:none;width:44px;height:44px;border-radius:14px;border:1px solid rgba(45,168,255,.4);background:rgba(45,168,255,.1);display:grid;place-items:center;padding:0}.ltj-rf svg{width:20px;height:20px;fill:none;stroke:#2da8ff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'+
'.ltj-ln{height:1px;background:rgba(148,163,184,.22);margin:12px 0 10px}'+
'.ltj-ch{display:flex;flex-wrap:wrap;gap:7px}'+
'.ltj-ch span{font-size:.8rem;font-weight:800;padding:6px 13px;border-radius:999px;background:rgba(45,168,255,.1);border:1px solid rgba(45,168,255,.3);color:var(--text-muted,#9aa6b8);white-space:nowrap}'+
'.ltj-ch span b{color:var(--text-main,#fff)}.ltj-ch .v{background:rgba(34,197,94,.14);border-color:rgba(34,197,94,.4);color:#22c55e}'+
'body.light-mode .ltj{background:linear-gradient(160deg,rgba(45,168,255,.12),#fff 70%);box-shadow:0 6px 18px rgba(45,120,255,.12)}body.light-mode .ltj-ck{border-color:#fff}body.light-mode .ltj-av img,body.light-mode .ltj-av .ltj-ini{border-color:#fff}';
var st=document.createElement('style');st.id='lt-jugador-pro';st.textContent=css;document.head.appendChild(st);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var busy=0;
function pintar(r){
 if(busy||!r.classList.contains('ok')||r.querySelector('.ltj'))return;
 var g=r.closest('.g2c'),inp=g&&g.querySelector('input');if(!inp||inp.dataset.g2!=='valido')return;
 var id=inp.value.trim(),d=null;for(var k in D){if(k.slice(-id.length-1)===':'+id){d=D[k];break}}
 if(!d)return;
 busy=1;
 var sv=!!d.sin_verificar,nm=d.nombre||(sv?'ID recibido':'Cuenta encontrada'),av=d.avatar&&/^https?:\/\//i.test(d.avatar)?'<img src="'+esc(d.avatar)+'" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<div class=ltj-ini>'+esc((nm[0]||'?').toUpperCase())+'</div>\'">':'<div class="ltj-ini">'+esc((nm[0]||'?').toUpperCase())+'</div>';
 var ch=(sv?'<span style="background:rgba(245,158,11,.14);border-color:rgba(245,158,11,.45);color:#f59e0b">ID recibida · sin verificar</span>':'<span class="v">✔ Verificada</span>')+(d.nivel?'<span>Nivel <b>'+esc(d.nivel)+'</b></span>':'')+(d.region?'<span>Región <b>'+esc(d.region)+'</b></span>':'');
var sg0=(g.closest('.vista-sec')||document).querySelector('.seg2'),sel0=sg0&&sg0.querySelector('.itab.sel b'),selT=sel0?sel0.textContent:'',rgn=String(d.region||''),malo=false;
 if(rgn&&/latam/i.test(selT)&&/^(id|idn|br|bra|eu|sg|th|vn|ph|my|tw|me|ru|tr|in)$|indones|brazil|brasil|europ|asia|middle|rus|turk/i.test(rgn))malo=true;
 if(rgn&&/indones/i.test(selT)&&/latam|^(us|usa|br|mx|co|ar|cl|pe)$|brazil|brasil|south america|north america/i.test(rgn))malo=true;
 if(malo){inp.dataset.g2='region';ch='<span class="v">✖ Es de la región '+esc(rgn)+' · no está en las ofertas de esta región</span>'}
 r.classList.add('ltj-on');
 r.innerHTML='<div class="ltj'+(malo?' bad':'')+'"><div class="ltj-top"><div class="ltj-av">'+av+'<div class="ltj-ck"'+(sv?' style="background:#f59e0b"':'')+'><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div></div><div class="ltj-tx"><div class="ltj-nm">'+esc(nm)+'</div><div class="ltj-id">ID <b>'+esc(id)+'</b></div></div><button type="button" class="ltj-rf" aria-label="Verificar de nuevo"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.5L20 16M20 20v-4h-4"/></svg></button></div><div class="ltj-ln"></div><div class="ltj-ch">'+ch+'</div></div>';
 var rf=r.querySelector('.ltj-rf');if(rf)rf.onclick=function(){delete D[Object.keys(D).filter(function(k){return k.slice(-id.length-1)===':'+id})[0]];inp.dispatchEvent(new Event('input',{bubbles:true}))};
 busy=0;
}
function barrer(){document.querySelectorAll('.g2c-st.on.ok').forEach(pintar);document.querySelectorAll('.g2c-st.ltj-on:not(.ok)').forEach(function(r){r.classList.remove('ltj-on')})}
var mo1=new MutationObserver(function(){if(mo1.t||busy)return;mo1.t=setTimeout(function(){mo1.t=0;mo1.disconnect();try{barrer()}catch(e){}mo1.observe(document.body,mo1.o)},120)});mo1.o={subtree:true,childList:true,attributes:true,attributeFilter:['class']};mo1.observe(document.body,mo1.o);

var css2='html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw{border-radius:18px!important;overflow:hidden!important;border:1px solid rgba(148,163,184,.22)!important;box-shadow:none!important}html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw input{border-radius:18px!important}'+
'.ltid-sheet-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);backdrop-filter:blur(3px);display:none;align-items:flex-end}.ltid-sheet-bg.on{display:flex}'+
'.ltid-sheet{width:100%;max-height:88vh;overflow:auto;background:var(--bg-card,#161b27);border-radius:28px 28px 0 0;border:1px solid rgba(148,163,184,.22);padding:10px 16px 26px;animation:ltsh .22s ease both}@keyframes ltsh{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}'+
'.ltid-sheet .gr{width:56px;height:5px;border-radius:3px;background:rgba(148,163,184,.4);margin:2px auto 14px}.ltid-sheet h3{margin:0;font-size:1.35rem;color:var(--text-main,#fff);font-weight:800}.ltid-sheet p{margin:4px 0 14px;color:var(--text-muted,#9aa6b8);font-size:.9rem}'+
'.ltid-op{display:flex;align-items:center;gap:14px;width:100%;padding:14px;margin-bottom:10px;border-radius:20px;background:rgba(148,163,184,.07);border:1.5px solid rgba(148,163,184,.2);color:var(--text-main,#fff);text-align:left;font-weight:800;font-size:1.05rem}'+
'.ltid-op .fl{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:1.6rem;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.25);flex:none}.ltid-op small{display:block;font-weight:700;font-size:.72rem;margin-top:4px;padding:2px 9px;border-radius:999px;width:max-content;background:rgba(34,197,94,.16);color:#22c55e}.ltid-op small.soon{background:rgba(148,163,184,.16);color:var(--text-muted,#9aa6b8)}'+
'.ltid-op .rd{margin-left:auto;width:28px;height:28px;border-radius:50%;border:2px solid rgba(148,163,184,.45);flex:none;display:grid;place-items:center}.ltid-op.on{border-color:#2d8cff;background:rgba(45,140,255,.12);box-shadow:0 0 0 3px rgba(45,140,255,.12)}.ltid-op.on .rd{background:#2d8cff;border-color:#2d8cff}.ltid-op.on .rd::after{content:"";width:9px;height:15px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(45deg) translate(-1px,-1px)}.ltid-op.off{opacity:.55}'+
'body.light-mode .ltid-sheet{background:#fff}body.light-mode .ltid-op{background:#f4f8ff;color:#0d1b33}body.light-mode .ltid-sheet h3{color:#0d1b33}'+
'.ltj.bad{border-color:rgba(239,68,68,.5);background:linear-gradient(160deg,rgba(239,68,68,.12),rgba(239,68,68,.02))}.ltj.bad .v{background:rgba(239,68,68,.14)!important;border-color:rgba(239,68,68,.45)!important;color:#ef4444!important}'+
'.g2c input:-webkit-autofill,.g2c input:-webkit-autofill:focus,.g2c input:-webkit-autofill:hover{-webkit-box-shadow:0 0 0 1000px #0b1426 inset!important;box-shadow:0 0 0 1000px #0b1426 inset!important;-webkit-text-fill-color:#fff!important;caret-color:#fff;transition:background-color 9999s ease-out 0s}'+
'body.light-mode .g2c input:-webkit-autofill,body.light-mode .g2c input:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 1000px #f4f8ff inset!important;box-shadow:0 0 0 1000px #f4f8ff inset!important;-webkit-text-fill-color:#0d1b33!important}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw,html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw input{background-color:#0b1426!important;color:#fff!important}body.light-mode .g2c .lt-idw,body.light-mode .g2c .lt-idw input{background-color:#f4f8ff!important;color:#0d1b33!important}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw::before{display:none!important}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw:focus-within{border-color:rgba(45,168,255,.7)!important;box-shadow:0 0 0 3px rgba(45,168,255,.15)!important}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c{position:relative;padding:14px 14px 14px;border-radius:24px;background:var(--bg-card,rgba(26,30,40,.92));border:1px solid rgba(148,163,184,.22);box-shadow:0 8px 24px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.04);margin-bottom:14px}'+
'.ltid-h{display:flex;align-items:center;gap:9px;margin:0 2px 11px;min-height:38px}'+
'.ltid-h .u{width:22px;height:22px;flex:none;stroke:#2da8ff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.ltid-h .t{font-weight:800;font-size:.95rem;color:var(--text-muted,#9aa6b8);white-space:nowrap}'+
'.ltid-h .i{width:24px;height:24px;flex:none;border:0;padding:0;background:none;color:var(--text-muted,#9aa6b8);opacity:.85;cursor:pointer}'+
'.ltid-h .i svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}'+
'.ltid-rg{margin-left:auto;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:15px;background:rgba(148,163,184,.08);border:1px solid rgba(148,163,184,.22);font-weight:900;font-size:.82rem;color:var(--text-main,#fff);white-space:nowrap;max-width:60%;overflow:hidden}'+
'.ltid-rg svg{width:20px;height:20px;flex:none;stroke:#2da8ff;fill:none;stroke-width:1.8;stroke-linecap:round}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw{border-radius:18px;background:rgba(15,20,30,.55);border:1px solid rgba(148,163,184,.2);padding:0;box-shadow:inset 0 2px 6px rgba(0,0,0,.18)}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw input{background:transparent!important;border:0!important;box-shadow:none!important;min-height:56px;font-size:1.02rem;font-weight:700;padding-right:118px}'+
'html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-pegar{display:flex;align-items:center;gap:7px;position:absolute;right:7px;top:50%;transform:translateY(-50%);height:42px;padding:0 15px;border-radius:14px;background:linear-gradient(180deg,rgba(45,168,255,.22),rgba(45,168,255,.12));border:1px solid rgba(45,168,255,.45);color:#8fd0ff;font-weight:900;font-size:.95rem;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}'+
'.g2c .lt-pegar svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'body.light-mode .g2c{background:#fff;border-color:rgba(45,120,255,.22);box-shadow:0 6px 18px rgba(45,120,255,.1)}'+
'body.light-mode .ltid-h .t,body.light-mode .ltid-h .i{color:#5b6b85}body.light-mode .ltid-rg{background:#f1f6ff;border-color:rgba(45,120,255,.25);color:#0d1b33}'+
'body.light-mode .g2c .lt-idw{background:#f4f8ff;border-color:rgba(45,120,255,.25);box-shadow:inset 0 2px 5px rgba(45,120,255,.08)}'+
'body.light-mode .g2c .lt-pegar{background:linear-gradient(180deg,#e3f1ff,#d2e8ff);color:#1d62d8;border-color:rgba(45,120,255,.45)}';
css2+='.ltid-rg{cursor:pointer;position:relative}.ltid-rg .ch{width:16px;height:16px;flex:none;stroke:#2da8ff;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}.ltid-rg.open .ch{transform:rotate(180deg)}'+
'.ltid-h{position:relative;z-index:8}.ltid-rg.open{z-index:60}'+
'.ltid-menu{position:absolute;right:0;top:calc(100% + 6px);min-width:100%;z-index:30;padding:5px;border-radius:15px;background:var(--bg-card,#161b27);border:1px solid rgba(45,168,255,.4);box-shadow:0 12px 28px rgba(0,0,0,.45);display:none}.ltid-rg.open .ltid-menu{display:block}'+
'.ltid-menu button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:var(--text-main,#fff);font-weight:800;font-size:.85rem;padding:10px 12px;border-radius:11px;text-align:left;cursor:pointer;white-space:nowrap}.ltid-menu button.on{background:rgba(45,168,255,.16);color:#2da8ff}'+
'body.light-mode .ltid-menu{background:#fff;border-color:rgba(45,120,255,.35)}body.light-mode .ltid-menu button{color:#0d1b33}body.light-mode .ltid-menu button.on{color:#1d62d8}'+
'.vista-sec .seg2:has(.itab[data-r]),.vista-sec .section-title:has(+ .seg2 .itab[data-r]){height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;pointer-events:none!important;opacity:0!important}';
var st2=document.createElement('style');st2.id='lt-id-pro';st2.textContent=css2;document.head.appendChild(st2);
var U='<svg class="u" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
 IN='<button type="button" class="i" aria-label="Ayuda"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/></svg></button>',
 GL='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>',
 CB='<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5h6M9.5 12h5M12.5 9.5l2.5 2.5-2.5 2.5"/></svg>';
function regTxt(g){var sec=g.closest('.vista-sec')||document;var b=sec.querySelector('.seg2 .itab.sel .rg-t b,.seg2 .itab.sel b');return b?b.textContent.trim():''}
var sh=null;
function nomR(x){return /latam/i.test(x)?'LATAM & USA':/indones/i.test(x)?'Indonesia':x}
function flag(x){return /latam/i.test(x)?'🌎':/indones/i.test(x)?'🇮🇩':/bras/i.test(x)?'🇧🇷':/europ/i.test(x)?'🇪🇺':'🌐'}
function abrirHoja(sg){
 if(!sh){sh=document.createElement('div');sh.className='ltid-sheet-bg';sh.onclick=function(e){if(e.target===sh)sh.classList.remove('on')};document.body.appendChild(sh)}
 var tabs=sg.querySelectorAll('.itab[data-r]'),m='<div class="ltid-sheet"><div class="gr"></div><h3>Elige la región</h3><p>Tiene que ser la misma de tu cuenta del juego.</p>',hayID=false;
 tabs.forEach(function(tb,i){var b=tb.querySelector('b'),x=b?b.textContent.trim():'',n=nomR(x);if(/indones/i.test(x))hayID=true;
  m+='<button type="button" class="ltid-op'+(tb.classList.contains('sel')?' on':'')+'" data-i="'+i+'"><span class="fl">'+flag(x)+'</span><span>'+esc(n)+(/latam/i.test(x)?'<small>Recomendada</small>':'')+'</span><span class="rd"></span></button>'});
 if(hayID)['Brasil','Europa'].forEach(function(n){m+='<button type="button" class="ltid-op off" disabled><span class="fl">'+flag(n)+'</span><span>'+n+'<small class="soon">Próximamente</small></span><span class="rd"></span></button>'});
 m+='</div>';sh.innerHTML=m;
 sh.querySelectorAll('.ltid-op:not(.off)').forEach(function(bt){bt.onclick=function(){var tb=sg.querySelectorAll('.itab[data-r]')[+bt.dataset.i];if(tb)tb.click();sh.classList.remove('on')}});
 sh.classList.add('on');
}
function armar(){
 document.querySelectorAll('.g2c').forEach(function(g){
  if(!g.querySelector('.ltid-h')){
   var h=document.createElement('div');h.className='ltid-h';
   h.innerHTML=U+'<span class="t">ID de jugador</span>'+IN;
   g.insertBefore(h,g.firstChild);
   var ib=h.querySelector('.i');ib.onclick=function(){var sec=g.closest('.vista-sec');var gb=sec&&sec.querySelector('.lt-ggb');if(gb)gb.click()};
  }
  var h2=g.querySelector('.ltid-h'),sec=g.closest('.vista-sec')||document,sg=sec.querySelector('.seg2'),tabs=sg?sg.querySelectorAll('.itab[data-r]'):[],rg=h2.querySelector('.ltid-rg');
  if(tabs.length>1){
   var cur=sg.querySelector('.itab.sel b'),t=cur?cur.textContent.trim():'';
   
   var nom=function(x){return /latam/i.test(x)?'LATAM & USA':/indones/i.test(x)?'Indonesia':x};
   var key=t+'|'+tabs.length;
   if(!rg){rg=document.createElement('div');rg.className='ltid-rg';h2.appendChild(rg);
    rg.onclick=function(){abrirHoja(sg)}}
   if(rg.dataset.v!==key){rg.dataset.v=key;
    rg.innerHTML=GL+'<span>'+esc(nom(t))+'</span><svg class="ch" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>'}
  }else if(rg){rg.remove()}
  var ii=g.querySelector('input');if(ii&&ii.getAttribute('autocomplete')!=='off'){ii.setAttribute('autocomplete','off');ii.setAttribute('name','lt_player_'+Math.floor(Math.random()*1e6))}var pg=g.querySelector('.lt-pegar');if(pg&&!pg.querySelector('svg'))pg.insertAdjacentHTML('afterbegin',CB);
 });
}
var mo2=new MutationObserver(function(){if(mo2.t)return;mo2.t=setTimeout(function(){mo2.t=0;mo2.disconnect();try{armar()}catch(e){}mo2.observe(document.body,mo2.o)},120)});mo2.o={subtree:true,childList:true,attributes:true,attributeFilter:['class']};try{armar()}catch(e){}mo2.observe(document.body,mo2.o);
})();
