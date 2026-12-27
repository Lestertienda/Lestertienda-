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
'.ltj{position:relative;display:flex;align-items:center;gap:13px;padding:12px 14px;border-radius:18px;background:linear-gradient(160deg,rgba(45,168,255,.14),rgba(45,168,255,.04) 60%),var(--bg-card,rgba(30,34,44,.9));border:1px solid rgba(45,168,255,.35);box-shadow:0 6px 22px rgba(45,168,255,.13),inset 0 1px 0 rgba(255,255,255,.05);overflow:hidden;animation:ltjin .25s ease both}'+
'.ltj::after{content:"";position:absolute;right:-26px;top:-26px;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,rgba(45,168,255,.18),transparent 70%);pointer-events:none}'+
'@keyframes ltjin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}'+
'.ltj-av{position:relative;flex:none;width:60px;height:60px;border-radius:16px;padding:2px;background:linear-gradient(135deg,#2da8ff,#1d5fff);box-shadow:0 0 14px rgba(45,168,255,.4)}'+
'.ltj-av img,.ltj-av .ltj-ini{width:100%;height:100%;border-radius:14px;object-fit:cover;display:block;background:#10151f}'+
'.ltj-av .ltj-ini{display:grid;place-items:center;font-weight:800;font-size:1.5rem;color:#8fd0ff;background:linear-gradient(135deg,#16233a,#0d1422)}'+
'.ltj-ck{position:absolute;right:-6px;bottom:-6px;width:22px;height:22px;border-radius:50%;background:#22c55e;border:2.5px solid var(--bg-card,#141821);display:grid;place-items:center}'+
'.ltj-ck svg{width:11px;height:11px;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}'+
'.ltj-tx{min-width:0;flex:1}'+
'.ltj-nm{font-weight:800;font-size:1.05rem;color:var(--text-main,#fff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}'+
'.ltj-id{font-size:.74rem;color:var(--text-muted,#9aa6b8);margin-top:1px;font-weight:600}.ltj-id b{color:var(--text-main,#fff);letter-spacing:.3px}'+
'.ltj-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}'+
'.ltj-ch span{font-size:.66rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.25);color:var(--text-muted,#9aa6b8);white-space:nowrap}'+
'.ltj-ch span b{color:var(--text-main,#fff)}.ltj-ch .v{background:rgba(34,197,94,.14);border-color:rgba(34,197,94,.4);color:#22c55e}'+
'html.light .ltj,html.lt-light .ltj,body.light .ltj,body.light-mode .ltj{background:linear-gradient(160deg,rgba(45,168,255,.12),#fff 70%);box-shadow:0 6px 18px rgba(45,120,255,.12)}';
var st=document.createElement('style');st.id='lt-jugador-pro';st.textContent=css;document.head.appendChild(st);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var busy=0;
function pintar(r){
 if(busy||!r.classList.contains('ok')||r.querySelector('.ltj'))return;
 var g=r.closest('.g2c'),inp=g&&g.querySelector('input');if(!inp||inp.dataset.g2!=='valido')return;
 var id=inp.value.trim(),d=null;for(var k in D){if(k.slice(-id.length-1)===':'+id){d=D[k];break}}
 if(!d)return;
 busy=1;
 var nm=d.nombre||'Cuenta encontrada',av=d.avatar&&/^https?:\/\//i.test(d.avatar)?'<img src="'+esc(d.avatar)+'" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<div class=ltj-ini>'+esc((nm[0]||'?').toUpperCase())+'</div>\'">':'<div class="ltj-ini">'+esc((nm[0]||'?').toUpperCase())+'</div>';
 var ch='<span class="v">✔ Verificada</span>'+(d.nivel?'<span>Nivel <b>'+esc(d.nivel)+'</b></span>':'')+(d.region?'<span>Región <b>'+esc(d.region)+'</b></span>':'');
 r.classList.add('ltj-on');
 r.innerHTML='<div class="ltj"><div class="ltj-av">'+av+'<div class="ltj-ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div></div><div class="ltj-tx"><div class="ltj-nm">'+esc(nm)+'</div><div class="ltj-id">ID <b>'+esc(id)+'</b></div><div class="ltj-ch">'+ch+'</div></div></div>';
 busy=0;
}
function barrer(){document.querySelectorAll('.g2c-st.on.ok').forEach(pintar);document.querySelectorAll('.g2c-st.ltj-on:not(.ok)').forEach(function(r){r.classList.remove('ltj-on')})}
var mo1=new MutationObserver(function(){if(mo1.t||busy)return;mo1.t=setTimeout(function(){mo1.t=0;mo1.disconnect();try{barrer()}catch(e){}mo1.observe(document.body,mo1.o)},120)});mo1.o={subtree:true,childList:true,attributes:true,attributeFilter:['class']};mo1.observe(document.body,mo1.o);

var css2='html:not(#x):not(#y):not(#z):not(#w) .g2c .lt-idw::before{display:none!important}'+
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
   
   var key=t+'|'+tabs.length;
   if(!rg){rg=document.createElement('div');rg.className='ltid-rg';h2.appendChild(rg);
    rg.onclick=function(e){var bt=e.target.closest('.ltid-menu button');if(bt){var tb=sg.querySelectorAll('.itab[data-r]')[+bt.dataset.i];if(tb)tb.click();rg.classList.remove('open');return}rg.classList.toggle('open')};
    document.addEventListener('click',function(e){if(!rg.contains(e.target))rg.classList.remove('open')});}
   if(rg.dataset.v!==key){rg.dataset.v=key;var m='';tabs.forEach(function(tb,i){var b=tb.querySelector('b');m+='<button type="button" data-i="'+i+'"'+(tb.classList.contains('sel')?' class="on"':'')+'>'+esc(b?b.textContent.trim():'')+'</button>'});
    rg.innerHTML=GL+'<span>'+esc(t)+'</span><svg class="ch" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg><div class="ltid-menu">'+m+'</div>'}
  }else if(rg){rg.remove()}
  var pg=g.querySelector('.lt-pegar');if(pg&&!pg.querySelector('svg'))pg.insertAdjacentHTML('afterbegin',CB);
 });
}
var mo2=new MutationObserver(function(){if(mo2.t)return;mo2.t=setTimeout(function(){mo2.t=0;mo2.disconnect();try{armar()}catch(e){}mo2.observe(document.body,mo2.o)},120)});mo2.o={subtree:true,childList:true,attributes:true,attributeFilter:['class']};try{armar()}catch(e){}mo2.observe(document.body,mo2.o);
})();
