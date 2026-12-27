(function(){
if(window.__ltErrPro)return;window.__ltErrPro=1;
var W='https://tienda.lester-tiendadiamantes.workers.dev',n=0,vistos={};
function env(t,m,w){try{m=String(m||'').slice(0,300);var k=t+m;if(vistos[k]||n>=25)return;vistos[k]=1;n++;
 var u='';try{u=(JSON.parse(localStorage.getItem('lester_usuario')||'{}').correo||'')}catch(e){}
 var b=JSON.stringify({t:t,m:m,w:(w||'')+' | '+(location.hash||'')+' | '+u+' | '+navigator.userAgent.slice(0,70)});
 (window.__ltFetch||fetch)(W+'/api/g2/err',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:true}).catch(function(){});}catch(e){}}
window.__ltFetch=window.fetch;
window.addEventListener('error',function(e){if(e&&e.message&&!/ResizeObserver|Script error/.test(e.message))env('js',e.message,(e.filename||'').split('/').pop()+':'+e.lineno)});
window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;env('promesa',(r&&r.message)||String(r||''),'')});
var of=window.fetch;
window.fetch=function(u,o){var s=String(u&&u.url||u);var p=of.apply(this,arguments);
 if(s.indexOf('workers.dev')>-1&&s.indexOf('/api/g2/err')<0&&s.indexOf('/api/g2/errores')<0){
  p.then(function(r){if(r&&r.status>=400&&r.status!==401)env('api-'+r.status,(o&&o.method||'GET')+' '+s.replace(W,''),'')}).catch(function(e){env('red',(o&&o.method||'GET')+' '+s.replace(W,'')+' '+(e&&e.message),'')});}
 return p};
/* ---- Panel del CEO ---- */
function esCEO(){try{return !!localStorage.getItem('lester_admin_token')}catch(e){return false}}
var css='#lt-eb{position:fixed;left:12px;bottom:92px;z-index:9990;width:42px;height:42px;border-radius:14px;border:1px solid rgba(255,90,90,.5);background:rgba(20,24,34,.92);color:#ff6b6b;display:none;place-items:center;font-weight:900;font-size:.7rem;box-shadow:0 6px 16px rgba(0,0,0,.4)}#lt-eb b{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:9px;background:#ef4444;color:#fff;font-size:.62rem;display:grid;place-items:center;padding:0 4px}'+
'#lt-ep{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:none;align-items:flex-end}#lt-ep.on{display:flex}#lt-ep>div{width:100%;padding-bottom:24px!important;max-height:82vh;display:flex;flex-direction:column;background:var(--bg-card,#141821);border-radius:22px 22px 0 0;border:1px solid rgba(148,163,184,.25);padding:14px}'+
'#lt-ep h3{margin:0 0 10px;font-size:1rem;color:var(--text-main,#fff);display:flex;align-items:center;gap:8px}#lt-ep h3 span{margin-left:auto;display:flex;gap:6px}#lt-ep button{border:1px solid rgba(45,168,255,.45);background:rgba(45,168,255,.14);color:#8fd0ff;font-weight:800;font-size:.78rem;border-radius:10px;padding:7px 11px}'+
'#lt-el{overflow:auto;display:flex;flex-direction:column;gap:7px}.lt-ei{padding:9px 11px;border-radius:12px;background:rgba(148,163,184,.08);border:1px solid rgba(148,163,184,.2);font-size:.76rem;color:var(--text-main,#fff);word-break:break-word}.lt-ei i{font-style:normal;font-weight:900;color:#ff8b8b;margin-right:6px}.lt-ei small{display:block;color:var(--text-muted,#9aa6b8);margin-top:3px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var eb=document.createElement('button');eb.id='lt-eb';eb.type='button';eb.innerHTML='ERR';
var ep=document.createElement('div');ep.id='lt-ep';ep.innerHTML='<div><h3>Errores registrados<span><button type="button" id="lt-ec">Copiar</button><button type="button" id="lt-ed">Limpiar</button><button type="button" id="lt-ex">Cerrar</button></span></h3><div id="lt-el"></div></div>';
document.body.appendChild(eb);document.body.appendChild(ep);
var H=function(){var h={};try{h['X-Admin']=localStorage.getItem('lester_admin_token')||''}catch(e){}return h};
var datos=[];
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function hora(t){var d=new Date(t);return d.toLocaleString('es',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
function cargar(cb){window.__ltFetch(W+'/api/g2/errores',{headers:H()}).then(function(r){return r.json()}).then(function(j){datos=j.errores||[];eb.querySelector('b')&&eb.querySelector('b').remove();if(datos.length){var b=document.createElement('b');b.textContent=datos.length>99?'99+':datos.length;eb.appendChild(b)}cb&&cb()}).catch(function(){})}
function pintar(){var l=document.getElementById('lt-el');l.innerHTML=datos.length?datos.map(function(e){return '<div class="lt-ei"><i>'+esc(e.tipo)+(e.n>1?' ×'+e.n:'')+'</i>'+esc(e.detalle)+'<small>'+hora(e.t)+(e.extra?' · '+esc(e.extra):'')+'</small></div>'}).join(''):'<div class="lt-ei">Sin errores registrados.</div>'}
eb.onclick=function(){cargar(function(){pintar();ep.classList.add('on')})};
ep.onclick=function(e){if(e.target===ep||e.target.id==='lt-ex')ep.classList.remove('on')};
document.getElementById('lt-ec').onclick=function(){var t=datos.map(function(e){return '['+hora(e.t)+'] '+e.tipo+(e.n>1?' x'+e.n:'')+' - '+e.detalle+(e.extra?' ('+e.extra+')':'')}).join('\n');try{navigator.clipboard.writeText(t);this.textContent='¡Copiado!'}catch(x){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();this.textContent='¡Copiado!'}var b=this;setTimeout(function(){b.textContent='Copiar'},1500)};
document.getElementById('lt-ed').onclick=function(){window.__ltFetch(W+'/api/g2/errores',{method:'DELETE',headers:H()}).then(function(){datos=[];pintar();eb.querySelector('b')&&eb.querySelector('b').remove()})};
function ver(){eb.style.display=esCEO()?'grid':'none'}
ver();setInterval(function(){ver();if(esCEO()&&!ep.classList.contains('on'))cargar()},60000);if(esCEO())setTimeout(cargar,4000);
})();
