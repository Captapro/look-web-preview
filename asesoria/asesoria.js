/* LOOK — Asesoría web. Basada en el simulador v11 (flow-data.js + reception-summary.js).
   Al final pide nombre y WhatsApp y envía la solicitud, con el resumen, a BEAUTY (Solicitudes de Agenda). */
(function(){
"use strict";
var CFG=window.LOOK_ASESORIA||{};
var $=function(id){return document.getElementById(id)};
var dialog=$("asx-dialog");if(!dialog||typeof F==="undefined")return;
var history=[{id:"home",choice:""}],animationId=0,waiting=false,finishNow=false,sent=false;
var make=function(tag,cls,txt){var n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
var scroll=function(){LookMotion.bottom(dialog)};
function push(ev,extra){var o={event:ev,pagina:location.pathname};for(var k in extra)o[k]=extra[k];(window.dataLayer=window.dataLayer||[]).push(o)}

function setWriting(on){var head=document.querySelector(".asx-head");head.classList.toggle("is-writing",on);
  $("asx-status").textContent=on?"Escribiendo…":history[history.length-1].id==="human"?(sent?"Solicitud enviada":"Último paso"):"Asesora virtual de LOOK"}
function textFor(h,i){
  var msg=messageFor(h,i,history);
  if(h.id==="home")return "¡Hola! 🤍 Somos LOOK Hair Extensions. Queremos ayudarte a encontrar la solución adecuada para ti. Cuéntanos, ¿cuál de estas opciones te identifica?";
  if(h.id==="channel")return msg.replace(/\n\nEn la automatización real se enviaría este enlace\./,"");
  if(h.id==="human"&&!sent)return "¡Gracias! 🤍 Para que una persona de nuestro equipo continúe tu atención por WhatsApp, sin que tengas que repetir nada, déjanos tu nombre y celular.";
  return msg;
}
function bubble(txt,animate){var b=make("div","asx-bubble guide "+(animate?"new":"past"),txt);dialog.appendChild(b);return b}
function updateButtons(){var done=history[history.length-1].id==="human";$("asx-back").disabled=history.length===1||sent;$("asx-human").disabled=done}

/* ---- datos para BEAUTY ---- */
function has(){var ids=[].slice.call(arguments);return history.some(function(h){return ids.indexOf(h.id)>=0})}
function service(){
  if(has("men","menNew","menMaint","menRenew","menPrivate"))return "PROTESIS";
  if(has("maintenance","tapeMaint","nanoMaint","weftMaint","clipMaint","unknownMaint"))return "MANTENCION";
  if(has("free","freeDay","guarantee"))return "ASESORIA";
  if(has("new","experienced","install","buy","existing","renew","change","offer","prices","systems"))return "EXTENSIONES";
  return "OTRO";
}
function preferred(){var c=history.map(function(h){return h.choice}).filter(Boolean);
  for(var i=c.length-1;i>=0;i--){if(c[i]==="En la mañana")return "MORNING";if(c[i]==="En la tarde")return "AFTERNOON";if(c[i]==="Cualquier horario")return "ANY"}return "ANY"}
function resumen(){var s;try{s=LookReception.summarize(history)}catch(e){s=null}
  var t=s?s.text.replace(/^RESUMEN PARA RECEPCIÓN · LOOK\n/,""):"";
  if(!t){t="Elecciones: "+history.map(function(h){return h.choice}).filter(Boolean).join(" › ")}
  return t.replace(/\n+/g," · ")}
function origen(){try{return JSON.parse(localStorage.getItem("look_origen")||"null")||{}}catch(e){return {}}}
function waText(name){var l=["Hola LOOK, hice la asesoría en la web."];if(name)l.push("Nombre: "+name);l.push(resumen());if(window.lookRef)l.push(window.lookRef);return l.join("\n")}

function sendCard(){
  var box=make("form","asx-send");box.noValidate=true;
  box.innerHTML='<p class="asx-recap-t">Tus elecciones</p><ol class="asx-recap"></ol>'+
   '<label>Tu nombre<input name="name" autocomplete="given-name" required maxlength="80"></label>'+
   '<label>Tu celular (WhatsApp)<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="9 1234 5678" required maxlength="20"></label>'+
   '<label class="asx-hp" aria-hidden="true">No llenar<input name="website" tabindex="-1" autocomplete="off"></label>'+
   '<button class="btn gold" type="submit">Enviar a LOOK</button>'+
   '<p class="asx-err" role="alert" hidden></p>'+
   '<p class="asx-legal">Usamos tus datos solo para contactarte por esta solicitud. No es una reserva: recepción te confirmará día y hora. Las instalaciones se confirman con un abono de $15.000, que se descuenta del total.</p>';
  var ol=box.querySelector(".asx-recap");history.forEach(function(h){if(h.choice&&h.id!=="human")ol.appendChild(make("li","",h.choice))});
  if(!ol.children.length)box.querySelector(".asx-recap-t").remove(),ol.remove();
  var bt=box.querySelector("button"),er=box.querySelector(".asx-err");
  function fallo(m){var n=box.elements.name.value.trim();er.innerHTML="";er.appendChild(document.createTextNode(m+" "));
    var a=make("a","","Escríbenos por WhatsApp");a.href="https://wa.me/"+CFG.wa+"?text="+encodeURIComponent(waText(n));a.target="_blank";a.rel="noopener";er.appendChild(a);er.appendChild(document.createTextNode("."));
    er.hidden=false;bt.disabled=false;bt.textContent="Enviar a LOOK"}
  box.addEventListener("submit",function(e){e.preventDefault();er.hidden=true;
    var n=box.elements.name.value.trim(),raw=box.elements.phone.value.trim(),p=raw.replace(/\D/g,"");
    if(n.length<2){fallo("Escribe tu nombre.");return}
    if(!/^(569\d{8}|9\d{8})$/.test(p)&&!(raw[0]==="+"&&p.length>=8)){fallo("Revisa tu celular (ej.: 9 1234 5678).");return}
    bt.disabled=true;bt.textContent="Enviando…";var sv=service();
    fetch(CFG.url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:n,phone:raw,service:sv,preferredTime:preferred(),
      message:resumen().slice(0,1500),website:box.elements.website.value,origin:origen()})})
    .then(function(r){return r.json().then(function(j){return{s:r.status,j:j}})})
    .then(function(r){
      if(r.s===200&&r.j.ok){sent=true;box.remove();push("solicitud_hora",{servicio:sv,formulario:"asesoria"});if(window.fbq)fbq("track","Lead",{content_name:"asesoria_web"});
        var ok=make("div","asx-ok");ok.appendChild(make("strong","",r.j.alreadyActive?"Ya teníamos tu solicitud 🤍":"¡Solicitud enviada! 🤍"));
        ok.appendChild(make("p","",r.j.alreadyActive?"Recepción ya está revisando tu caso y te escribirá por WhatsApp.":"Recepción revisará tu caso y te escribirá por WhatsApp para confirmar día y hora."));
        dialog.appendChild(ok);bubble(F.human.msg,true);setWriting(false);updateButtons();LookMotion.bottom(dialog,true);return}
      fallo(r.j&&r.j.error==="PHONE_INVALID"?"Revisa tu celular (ej.: 9 1234 5678).":r.s===429?"Recibimos varias solicitudes desde aquí.":"No pudimos enviar tu solicitud.")})
    .catch(function(){fallo("No pudimos enviar tu solicitud.")})});
  return box;
}

function options(){
  var h=history[history.length-1],cur=F[h.id];
  dialog.querySelectorAll(".asx-options,.asx-send,.asx-skip").forEach(function(n){n.remove()});
  if(cur.opts.length){var wrap=make("div","asx-options");
    if(h.id==="channel"||h.id==="menChannel"){var a=make("a","asx-choice","Abrir canal oficial de WhatsApp");a.href="https://whatsapp.com/channel/0029VbE61nbAe5VsqxISE339";a.target="_blank";a.rel="noopener";wrap.appendChild(a)}
    cur.opts.forEach(function(o){var b=make("button","asx-choice"+(["free","freeDay","guarantee","menPrivate","paid","tapeMaint","nanoMaint"].indexOf(o[1])>=0?" main":""));b.type="button";b.appendChild(make("span","",o[0]));b.onclick=function(){go(o[1],o[0])};wrap.appendChild(b)});
    dialog.appendChild(wrap);requestAnimationFrame(function(){LookMotion.revealChoices(dialog,wrap)})}
  else if(!sent){dialog.appendChild(sendCard());push("asesoria_fin",{servicio:service()});LookMotion.bottom(dialog,true)}
  updateButtons();
}
function typeMessage(h,i,token){
  var full=textFor(h,i);
  if(LookMotion.reduce()||finishNow){bubble(full,true);scroll();return Promise.resolve()}
  var dots=LookMotion.indicator(make);dots.classList.add("guide");dialog.appendChild(dots);
  var skip=make("button","asx-skip","Mostrar respuesta completa");skip.type="button";skip.onclick=function(){finishNow=true};dialog.appendChild(skip);scroll();
  return LookMotion.wait(260).then(function(){if(token!==animationId)return;
    dots.remove();skip.remove();var b=bubble("",true);b.classList.add("cursor");dialog.appendChild(skip);scroll();
    return LookMotion.typing(b,full,{active:function(){return token===animationId},skip:function(){return finishNow},scroller:dialog}).then(function(){
      if(token!==animationId)return;b.classList.remove("cursor");skip.remove()})});
}
function play(start){
  var token=++animationId;waiting=true;finishNow=false;updateButtons();setWriting(true);
  if(start===0)dialog.replaceChildren();
  else{dialog.querySelectorAll(".asx-options,.asx-send,.asx-skip,.typing").forEach(function(n){n.remove()});dialog.querySelectorAll(".cursor").forEach(function(n){n.classList.remove("cursor")})}
  var i=start;
  (function step(){
    if(token!==animationId)return;
    if(i>=history.length){waiting=false;setWriting(false);options();$("asx-live").textContent=textFor(history[history.length-1],history.length-1);return}
    var h=history[i];if(h.choice){dialog.appendChild(make("div","asx-bubble answer new",h.choice));scroll()}
    typeMessage(h,i,token).then(function(){i++;step()});
  })();
}
var started=false;
function go(id,choice){if(waiting||sent)return;if(!started){started=true;push("asesoria_inicio",{primera:choice})}
  var start=history.length;history.push({id:id,choice:choice});
  if(["long","volume","both","unsure"].indexOf(id)>=0&&F[id].opts[0][1]==="hairThickness")history.push({id:"hairThickness",choice:"",auto:true});
  play(start)}
function redraw(){animationId++;waiting=false;dialog.replaceChildren();history.forEach(function(h,i){if(h.choice)dialog.appendChild(make("div","asx-bubble answer past",h.choice));bubble(textFor(h,i))})}
$("asx-restart").onclick=function(){history=[{id:"home",choice:""}];sent=false;play(0)};
$("asx-back").onclick=function(){if(history.length<2||sent)return;if(history[history.length-1].auto)history.pop();history.pop();redraw();setWriting(false);options()};
$("asx-human").onclick=function(){if(history[history.length-1].id==="human")return;redraw();go("human","Hablar con una asesora")};
play(0);
})();
