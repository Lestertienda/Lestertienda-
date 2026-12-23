/* Lester Tienda: información legal actualizada y con estilo nuevo. */
(function(){
function $(i){return document.getElementById(i)}
var HEX="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100' viewBox='0 0 56 100'%3E%3Cg fill='none' stroke='%2362a0ff' stroke-opacity='.3' stroke-width='1'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zM28 66v34M0 50l-28 16M56 50l28 16'/%3E%3C/g%3E%3C/svg%3E\")";
var A=':not(#a):not(#b):not(#c):not(#d)';
var W='Si escribes mal el ID de jugador (o el correo) y la recarga se realiza, la recarga llega a esa cuenta y <b>no hay devolución</b>. Revisa bien el ID y el nombre de la cuenta antes de pagar.';
var T={
terminos:{intro:'Al usar Lester Tienda aceptas estas condiciones. Léelas con calma: son cortas y claras.',aviso:W,items:[
['Servicio','Vendemos recargas y tarjetas para juegos (Free Fire LATAM e Indonesia, Blood Strike, Call of Duty Mobile, Roblox, Mobile Legends y los que se vayan agregando) usando el ID de jugador o el correo que se pida en cada juego.'],
['Tu cuenta','Eres responsable de tu usuario y contraseña. No los compartas con nadie: nunca te los vamos a pedir.'],
['ID de jugador','El ID que escribes es el que recibe la recarga. En los juegos donde se puede, verificamos el nombre de la cuenta antes de comprar. Confirmar que el ID y el nombre son los correctos es tu responsabilidad.'],
['Precios','Pueden cambiar sin previo aviso. Se aplica el precio vigente al momento de la compra y siempre ves el precio exacto antes de confirmar.'],
['Entrega','Las recargas se procesan de forma automática, normalmente en segundos o pocos minutos. El pedido aparece como Pendiente y pasa a Completado cuando el proveedor confirma la entrega. Desde Pedidos puedes ver el estado y descargar o compartir tu comprobante.'],
['Cancelaciones','Si una recarga no se puede completar por un problema del proveedor o de la tienda, se marca como Cancelada y tus ORO LT vuelven automáticamente a tu saldo.'],
['Uso indebido','Podemos suspender cuentas por fraude, comprobantes falsos, abuso del sistema o intentos de engañar a la tienda u otros usuarios.'],
['Marcas','Los juegos mencionados son marcas de sus respectivos dueños. Lester Tienda es una tienda independiente y no está afiliada a sus desarrolladores.']]},
privacidad:{intro:'Tu privacidad es importante para nosotros.',items:[
['Qué guardamos','Nombre de usuario, correo, número de móvil (opcional), foto de perfil (opcional), saldo, y el historial de tus pedidos, depósitos y transferencias.'],
['Para qué lo usamos','Solo para gestionar tu cuenta, procesar tus recargas, emitir tus comprobantes y darte soporte.'],
['Cómo lo protegemos','Tu contraseña se guarda protegida y nunca se muestra. No vendemos ni compartimos tus datos con terceros, salvo lo necesario para completar tu recarga con el proveedor del juego.'],
['Tus opciones','Puedes cambiar tus datos o eliminar tu cuenta cuando quieras desde Perfil.']]},
pagos:{intro:'Así funcionan los pagos y depósitos en la tienda.',items:[
['USDT (red BEP 20)','Se genera un pago con monto exacto y una wallet oficial con código QR. Tienes 5 minutos para enviarlo. El depósito se detecta y se acredita automáticamente, sin pegar ningún ID.'],
['Saldo Móvil','Indicas el número desde el que vas a transferir y el monto, y sigues los pasos. Se verifica y acredita de forma automática, normalmente en minutos.'],
['Tarjeta','Próximamente.'],
['Comprobantes','Cada depósito y cada recarga generan un comprobante con número de orden y código de barras. En Pedidos puedes abrirlo, guardarlo, compartirlo o repetir un depósito con un toque.'],
['Si no se verifica solo','Usa la opción de revisión del depósito y un administrador lo revisa.'],
['Antes de enviar','Verifica siempre la dirección o el número y usa únicamente la red indicada. Los fondos enviados a una red o dirección incorrecta no se pueden recuperar.']]},
reembolsos:{intro:'Estas son las reglas de devolución, claras y sin letra chiquita.',aviso:W,items:[
['Recarga que no se completa','Si la recarga no se puede completar, el importe se devuelve automáticamente a tu saldo en ORO LT y el pedido aparece como Cancelado.'],
['Recarga completada','Una recarga marcada como Completada ya fue entregada y no es reembolsable.'],
['ID o correo incorrecto','Si pusiste mal el ID de jugador o el correo y la recarga se realizó, no hay devolución: la recarga llegó a la cuenta que escribiste. Por eso verificamos el nombre de la cuenta siempre que el juego lo permite.'],
['Depósitos con datos incorrectos','Un depósito enviado con monto, red o datos incorrectos puede tardar más en validarse, y los fondos enviados a una red equivocada no se pueden recuperar.'],
['Reclamaciones','Para cualquier reclamación escribe a soporte con tu usuario y el número de orden (LT-…). Revisamos cada caso.']]},
moneda:{intro:'ORO LT es la moneda oficial de Lester Tienda.',items:[
['Para qué sirve','Con ORO LT pagas todas las recargas y tarjetas de la tienda. Solo se usa dentro de Lester Tienda.'],
['Cómo se compra','Desde Wallet, con USDT (red BEP 20) o con Saldo Móvil. Ambos métodos se acreditan de forma automática.'],
['Precio','1 ORO LT equivale a 1 USDT. El valor en saldo móvil lo fija la tienda, puede cambiar y siempre lo ves actualizado antes de pagar.'],
['Acreditación','Tu ORO LT se acredita en cuanto se confirma el pago.'],
['Devoluciones','Si una recarga no se puede completar, tus ORO LT se devuelven automáticamente a tu cuenta.']]}
};
var c=document.createElement('style');c.id='lt-legal';
c.textContent=
'.lg2{display:flex;flex-direction:column;gap:11px}'+
'.lg2-in{margin:0 2px 2px;font-size:.86rem;line-height:1.45;color:#a9b6d3}'+
'.lg2-c,.lg2-w{position:relative;overflow:hidden;isolation:isolate;display:flex;gap:13px;padding:14px 14px;border-radius:20px;color:#eef3ff;background:linear-gradient(180deg,#1b2540,#131b30);border:1px solid rgba(110,160,255,.26);box-shadow:0 12px 26px -14px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08),inset 0 0 28px rgba(60,110,230,.06)}'+
'.lg2-c::before{content:"";position:absolute;right:-8px;top:0;width:70%;height:100%;opacity:.55;z-index:-1;pointer-events:none;background:'+HEX+';-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
'.lg2-c::after{content:"";position:absolute;left:18px;right:18px;top:0;height:1.5px;background:linear-gradient(90deg,transparent,rgba(120,180,255,.85),transparent);pointer-events:none}'+
'.lg2-n{flex:0 0 32px;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;font-weight:900;font-size:.9rem;color:#fff;background:linear-gradient(180deg,#4d8dff,#2459e0);box-shadow:0 6px 14px -6px rgba(36,89,224,.8),inset 0 1px 0 rgba(255,255,255,.35)}'+
'.lg2-c b{display:block;font-size:.95rem;font-weight:900;margin-bottom:3px;color:#fff}.lg2-c p{margin:0;font-size:.84rem;line-height:1.5;color:#c3cde4}.lg2-c>div:last-child{min-width:0}'+
'.lg2-w{background:linear-gradient(180deg,rgba(70,50,14,.95),rgba(32,24,14,.95));border-color:rgba(255,185,40,.55);box-shadow:0 12px 26px -14px rgba(0,0,0,.7),0 0 22px rgba(255,170,20,.14)}'+
'.lg2-w svg{flex:0 0 28px;width:28px;height:28px;fill:none;stroke:#ffc233;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.lg2-w p{margin:0;font-size:.86rem;line-height:1.5;color:#ffe9b8}.lg2-w b{color:#fff}'+
'#sub-legal-detalle>.sub-card{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}'+
/* lista de información legal */
'#legal-lista .menu-row{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(180deg,#1b2540,#131b30)!important;border:1px solid rgba(110,160,255,.24)!important;border-radius:18px!important;margin-bottom:9px;box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}'+
'#legal-lista .menu-row::before{content:"";position:absolute;right:-8px;top:0;width:60%;height:100%;opacity:.5;z-index:-1;pointer-events:none;background:'+HEX+';-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}'+
/* modo claro */
':root[data-theme="light"] .lg2-c{background:linear-gradient(180deg,#fff,#eef3ff);color:#0b1a3a;border-color:#cfdcf3;box-shadow:0 10px 22px -14px rgba(36,87,255,.35)}:root[data-theme="light"] .lg2-c b{color:#0b1a3a}:root[data-theme="light"] .lg2-c p{color:#46557a}:root[data-theme="light"] .lg2-in{color:#53638a}:root[data-theme="light"] .lg2-w{background:linear-gradient(180deg,#fff6df,#fffdf5);border-color:#ecc56a;box-shadow:none}:root[data-theme="light"] .lg2-w p{color:#5b4300}:root[data-theme="light"] .lg2-w b{color:#2a1c00}:root[data-theme="light"] .lg2-w svg{stroke:#c27a00}'+
':root[data-theme="light"] #legal-lista .menu-row{background:linear-gradient(180deg,#fff,#eef3ff)!important;border-color:#cfdcf3!important}';
document.head.appendChild(c);
function E(t){return String(t).replace(/[&<>]/g,function(x){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[x]})}
function pinta(k){var d=T[k],o=$('legal-detalle-contenido');if(!d||!o)return;
 var h='<div class="lg2"><p class="lg2-in">'+d.intro+'</p>';
 if(d.aviso)h+='<div class="lg2-w"><svg viewBox="0 0 24 24"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.2"/></svg><p><b>Importante: </b>'+d.aviso+'</p></div>';
 d.items.forEach(function(it,i){h+='<div class="lg2-c"><span class="lg2-n">'+(i+1)+'</span><div><b>'+E(it[0])+'</b><p>'+E(it[1])+'</p></div></div>'});
 o.innerHTML=h+'</div>'}
var a=window.abrirLegal;if(typeof a==='function')window.abrirLegal=function(k){var r=a.apply(this,arguments);try{pinta(k)}catch(e){}return r};
})();
