/* Pase Booyah Premium: texto que cabe en la tarjeta + icono de información */
(function(){
var css='.bk-i{position:absolute;top:7px;right:7px;z-index:5;width:24px;height:24px;border-radius:50%;border:1px solid rgba(140,190,255,.7);background:rgba(10,24,60,.78);color:#bfe0ff;display:flex;align-items:center;justify-content:center;padding:0;box-shadow:0 0 10px rgba(70,140,255,.5)}'+
'.bk-i svg{width:14px;height:14px}'+
'#bk-sh{position:fixed;inset:0;z-index:99996;background:rgba(2,5,14,.72);display:none;align-items:flex-end;justify-content:center}#bk-sh.on{display:flex}'+
'#bk-sh .bk-p{width:100%;max-width:460px;margin:0 10px calc(env(safe-area-inset-bottom,0px) + 14px);padding:20px 18px 16px;background:linear-gradient(180deg,#16244a,#0a1022);border:1px solid rgba(110,170,255,.4);border-radius:22px;color:#fff;font-family:inherit;box-shadow:0 -10px 40px rgba(0,0,0,.6);animation:bkup .28s ease}'+
'@keyframes bkup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}'+
'#bk-sh .bk-h{display:flex;align-items:center;gap:10px;margin-bottom:10px}#bk-sh .bk-h i{width:34px;height:34px;border-radius:50%;background:linear-gradient(180deg,#3f86ff,#1237b0);display:flex;align-items:center;justify-content:center;flex:none}'+
'#bk-sh .bk-h b{font-size:19px;font-weight:800}#bk-sh p{margin:0 0 12px;font-size:15px;line-height:1.4;color:rgba(255,255,255,.85)}'+
'#bk-sh .bk-r{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}#bk-sh .bk-r span{padding:6px 12px;border-radius:99px;background:rgba(60,120,255,.2);border:1px solid rgba(110,170,255,.45);font-weight:700;font-size:13.5px;color:#cfe4ff}'+
'#bk-sh button.bk-ok{width:100%;height:46px;border:0;border-radius:14px;background:linear-gradient(180deg,#3f86ff,#1237b0);color:#fff;font-weight:800;font-size:16px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var sh=null;
function abre(){if(!sh){sh=document.createElement('div');sh.id='bk-sh';sh.innerHTML='<div class="bk-p"><div class="bk-h"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></i><b>Pase Booyah Premium</b></div><p>Este pase funciona para todas las regiones de LATAM:</p><div class="bk-r"><span>Sur</span><span>Norte</span><span>etc.</span></div><button class="bk-ok" type="button">Entendido</button></div>';document.body.appendChild(sh);
 sh.addEventListener('click',function(e){if(e.target===sh||e.target.classList.contains('bk-ok'))sh.classList.remove('on')})}
 sh.classList.add('on')}
function esPrem(c){var t=(c.textContent||'');return /booyah/i.test(t)&&/premium/i.test(t)&&!/\b(sur|norte|south|north)\b/i.test(t)}
function nombreEl(c){var best=null;var w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(/booyah/i.test(n.nodeValue)){best=n.parentNode;break}}return best}
function ajusta(c){
 try{var el=nombreEl(c);if(!el)return;el.style.whiteSpace='nowrap';el.style.marginTop='14px';c.style.minWidth='0';el.style.overflow='visible';el.style.textAlign='center';el.style.lineHeight='1.1';
  var max=Math.max(40,c.clientWidth-16);el.style.fontSize='';var fs=parseFloat(getComputedStyle(el).fontSize)||16,min=9;
  while(fs>min&&el.scrollWidth>max){fs-=.5;el.style.fontSize=fs+'px'}
  if(el.scrollWidth>max){el.style.whiteSpace='normal';el.style.wordBreak='break-word'}
 }catch(e){}}
function pasa(){
 Array.prototype.forEach.call(document.querySelectorAll('.diamond-card'),function(c){
  if(!esPrem(c))return;
  if(!c.querySelector('.bk-i')){if(getComputedStyle(c).position==='static')c.style.position='relative';
   var b=document.createElement('button');b.type='button';b.className='bk-i';b.setAttribute('aria-label','Información');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
   ['touchstart','pointerdown','mousedown','pointerup','mouseup','touchend'].forEach(function(ev){b.addEventListener(ev,function(e){e.stopPropagation()},true)});
   b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();abre()},true);c.appendChild(b)}
  var k=c.clientWidth+'|'+(c.textContent||'').length;if(c.getAttribute('data-bk')!==k){c.setAttribute('data-bk',k);ajusta(c)}})}
var tm=null;function ag(){if(tm)return;tm=setTimeout(function(){tm=null;pasa()},60)}
try{new MutationObserver(ag).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
setInterval(pasa,1500);window.addEventListener('resize',ag);ag();
})();
