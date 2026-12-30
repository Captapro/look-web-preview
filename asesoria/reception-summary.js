/* LOOK — generate a reception brief from confirmed choices, not a transcript.
   Shared by the interactive web and WhatsApp simulation. No external data or AI calls. */
const LookReception=(()=>{
  const products={
    infoTape:"extensiones adhesivas",priceTape:"extensiones adhesivas",buyTape:"extensiones adhesivas",
    infoNano:"extensiones de nano keratina",priceNano:"extensiones de nano keratina",buyNano:"extensiones de nano keratina",
    infoClip:"cortina con clip",infoPony:"coleta de 100 g",topper:"topper de malla invisible",
    infoWeft:"cortina cosida",priceWeft:"cortina cosida",buyWeft:"cortina cosida",
    adhShort:"Adhesiva Corta de 50 cm",adhStandard:"Adhesiva Estándar de 60 cm",adhXL:"Adhesiva XL de 70 cm",
    adhDeluxeShort:"Adhesiva Corta Deluxe de 50 cm",adhDeluxe:"Adhesiva Deluxe de 60 cm",
    adhInvisible:"Adhesiva Invisible Premium Corta de 50 cm",adhDubai:"Adhesiva Premium Dubái Larga de 60 cm",
    adhMicro:"Microadhesiva de 60 cm",
    menStandard:"prótesis Estándar",menPremium:"prótesis Premium 4K",menGray:"prótesis con canas",
    truss:"productos TRUSS",lumino:"productos Lumino Liss"
  };
  const serviceNames={
    tapeMaint:"una mantención de extensiones adhesivas",nanoMaint:"una mantención de nano keratina",
    weftMaint:"una mantención de cortina cosida",clipMaint:"una revisión de extensiones removibles o con clip",
    unknownMaint:"una mantención de extensiones de sistema aún no identificado",
    menMaint:"una mantención de prótesis capilar",menRenew:"una renovación de prótesis capilar",
    renew:"una renovación de extensiones",remove:"un retiro de extensiones",
    color:"coloración o mechas",cut:"un corte de cabello",straight:"un alisado",treatment:"un tratamiento de hidratación capilar"
  };
  const clean=v=>String(v??"").trim();
  const join=(a,b)=>a&&b?a+" y "+b:a||b||"";
  function summarize(history){
    const steps=Array.isArray(history)?history.filter(h=>h&&typeof h.id==="string"):[];
    const has=(...ids)=>steps.some(h=>ids.includes(h.id));
    const lastMap=map=>steps.map(h=>map[h.id]).filter(Boolean).at(-1)||"";
    const choice=id=>clean(steps.findLast(h=>h.id===id)?.choice);
    const male=has("men");
    const lead=has("wholesaleDetail")?({
      "Peluquería o salón":"Contacto mayorista de peluquería o salón",
      "Instaladora independiente":"Instaladora independiente interesada en compra profesional",
      "Distribuidor":"Distribuidor interesado en compra mayorista"
    }[choice("wholesaleDetail")]||"Contacto mayorista"):has("wholesale")?"Contacto interesado en venta mayorista":
      has("training")?"Persona interesada en capacitación":
      has("existing")?(male?"Cliente habitual de LOOK Men":"Clienta habitual de LOOK"):
      male?"Persona interesada en LOOK Men":
      has("new")?"Clienta nueva que nunca ha utilizado extensiones":
      has("experienced")?"Clienta nueva con experiencia previa en extensiones":
      has("other")?"Persona que consulta por otros servicios de LOOK":"Contacto aún sin clasificar";
    const goal=lastMap({long:"mayor largo",volume:"mayor volumen",both:"mayor largo y volumen"});
    const hair=lastMap({hairThin:"delgado",hairThick:"grueso"});
    const pref=lastMap({fixed:"una instalación fija",removableThin:"una solución removible que pueda colocarse y retirar ella misma",removableGeneral:"una solución removible que pueda colocarse y retirar ella misma"});
    const product=lastMap(products);
    const day=choice("day"),period=choice("time");
    const when=day==="Hoy"?"para hoy":day==="Mañana"?"para mañana":day==="Otro día"?"para otro día por definir":"";
    const timeText=period==="En la mañana"?"en la mañana":period==="En la tarde"?"en la tarde":period==="Cualquier horario"?"en cualquier horario":"";
    const schedule=(when||timeText)?" "+[when,timeText].filter(Boolean).join(", de preferencia "):"";
    const isQuote=has("quote","promoQuote");
    const isOnline=has("menPrivate")&&!isQuote;
    const guarantee=has("guarantee")&&!isQuote,free=has("freeDay")&&!isQuote;
    const freePending=has("free")&&!guarantee&&!free&&!isQuote;
    const service=lastMap(serviceNames);
    const wantsService=!isQuote&&(has("paid")||(has("tapeMaint","nanoMaint","weftMaint","menMaint")&&has("day")));
    const isBooking=isOnline||guarantee||free||freePending||wantsService;
    const priority=has("support")?"Prioridad alta":"Atención normal";
    let sentence="",next="",notes=[];
    let specificService=service;
    if(has("remove")){
      const selected=choice("removeDetail");
      if(selected)specificService="un retiro de extensiones "+({Adhesivas:"adhesivas","Nano keratina":"de nano keratina",Cortinas:"de cortina"}[selected]||"");
      if(has("removeUnknown"))specificService="un retiro de extensiones de sistema aún no identificado";
    }
    const quoteTarget=has("wholesale")?"el catálogo y condiciones profesionales":has("training")?"información sobre cursos y capacitaciones":has("promoQuote")||has("promos")&&!product&&!service?"las promociones vigentes":has("menCare")&&!has("menMaint")?"insumos para mantener su prótesis en casa": specificService&&!has("renew","menRenew")?specificService:product|| (has("products")?"productos profesionales de cuidado capilar":has("change")?"alternativas para cambiar de sistema":has("renew")?"una renovación de extensiones":has("menRenew")?"una renovación de prótesis":has("buy")?"extensiones de cabello":has("men")?"una prótesis capilar":"opciones y valores de LOOK");
    // The final requested action wins over an earlier information screen.
    if(has("support")){
      sentence=lead+" solicita ayuda con un servicio ya realizado y requiere atención prioritaria.";
      next="Contactar con prioridad, identificar el servicio y motivo de la incidencia; evitar seguimiento comercial hasta resolverla.";
    }else if(has("modify")){
      sentence=lead+" desea modificar una reserva existente.";
      next="Identificar su cita y confirmar disponibilidad y condiciones de cambio con recepción.";
    }else if(isQuote){
      if(has("wholesale"))sentence=lead+" solicita catálogo mayorista y condiciones según su perfil.";
      else if(has("training"))sentence=lead+" solicita información sobre "+({"Aprender desde cero":"capacitaciones desde cero","Perfeccionamiento":"perfeccionamiento profesional","Próximas fechas":"las próximas fechas de capacitación"}[choice("trainingDetail")]||"capacitaciones")+".";
      else sentence=lead+" solicita "+(has("promoQuote")?"conocer promociones vigentes"+(product?" para "+product:""):"cotizar "+quoteTarget)+".";
      next=has("wholesale")?"Validar perfil profesional y enviar catálogo privado, stock y condiciones mayoristas.":has("training")?"Confirmar fechas, contenidos, valores y requisitos de inscripción.":has("promoQuote")||has("promos")?"Confirmar promociones vigentes, condiciones y stock antes de ofrecer una reserva o compra.":has("menCare")&&!has("menMaint")?"Confirmar la base de la prótesis, compatibilidad, disponibilidad y valores de los insumos.":specificService&&!has("renew","menRenew")?"Confirmar detalles del servicio, cantidad si corresponde, valor y disponibilidad; ofrecer una hora.":"Confirmar stock, tono, cantidad y valor vigente según el interés; ofrecer el siguiente paso adecuado.";
    }else if(isOnline){
      sentence=lead+" busca agendar una evaluación online privada por videollamada"+schedule+". Quiere resolver sus dudas antes de decidir sobre su prótesis.";
      next="Verificar disponibilidad del especialista, acordar fecha y horario y enviar el enlace privado de videollamada. No requiere traslado al salón.";
    }else if(guarantee||free||freePending){
      sentence=lead+" busca agendar "+(guarantee?"una asesoría presencial con garantía de asistencia de $15.000":"una asesoría gratuita presencial")+schedule+".";
      if(guarantee)notes.push("Declara una inasistencia previa. La garantía se devuelve si asiste y no contrata un servicio, o se descuenta del total si contrata.");
      else if(free)notes.push("Declara no haber faltado antes; solicita asesoría sin abono.");
      else notes.push("Aún no declara su historial de asistencia; no confirmar el beneficio sin validar.");
      next="Validar historial de asistencia y "+(guarantee?"coordinar la garantía de $15.000":"el beneficio sin abono")+"; verificar disponibilidad"+(day==="Otro día"||!day?" y acordar fecha":"")+" antes de confirmar la cita.";
    }else if(wantsService){
      sentence=lead+" busca agendar "+(specificService||"un servicio en el salón")+schedule+".";
      notes.push("Reserva de servicio con abono de $15.000 descontable, pendiente de confirmación y pago.");
      next="Confirmar "+(has("tapeMaint")?"número de pares, valor y disponibilidad; recordar que el lavado está incluido desde 10 pares":has("nanoMaint")?"número de mechas, valor y disponibilidad":has("menMaint")?"tipo de base, última mantención, valor y disponibilidad":"detalle del servicio, valor y disponibilidad")+"; indicar cómo realizar el abono.";
    }else if(has("wholesale")){
      sentence=lead+" quiere conocer la venta mayorista.";next="Identificar el perfil profesional y los productos de interés; compartir condiciones privadas tras validar.";
    }else if(has("training")){
      sentence=lead+" quiere conocer las capacitaciones disponibles.";next="Confirmar técnica de interés, experiencia, fechas y requisitos.";
    }else if(has("menCare")){
      sentence=lead+" consulta por insumos de mantención de prótesis en casa.";next="Identificar tipo de base y los insumos que necesita; confirmar compatibilidad, stock y valor.";
    }else if(has("social")&&!product&&!service){
      sentence=lead+" solicita información de ubicación y redes sociales.";next="Compartir datos oficiales del salón y resolver dudas de contacto.";
    }else if(has("promos","channel","menChannel")){
      sentence=lead+" muestra interés en las promociones de LOOK"+(product?" para "+product:"")+".";next="Confirmar ofertas vigentes y ofrecer la alternativa adecuada, sin dar por realizada una reserva.";
    }else if(has("menPrep")){
      sentence=lead+" consulta cómo prepararse antes de instalar una prótesis capilar.";next="Aclarar la preparación de los costados y ofrecer evaluación online privada.";
    }else if(has("menNew","menFit","men")){
      sentence=lead+" desea orientación sobre prótesis capilar"+(has("menRenew")?" para renovar su pieza":"")+".";
      next="Resolver dudas, confirmar el modelo y ofrecer una evaluación online privada.";
    }else if(specificService){
      sentence=lead+" consulta por "+specificService+(has("day")?schedule:"")+".";
      next="Confirmar detalles, valor y disponibilidad; ofrecer una hora si desea reservar.";
    }else if(has("buy")){
      sentence=lead+" quiere comprar "+(product||"extensiones de cabello")+".";
      next="Confirmar técnica, tono, cantidad y stock; cotizar antes de confirmar una compra.";
    }else if(has("change")){
      sentence=lead+" busca cambiar su sistema de extensiones.";next="Revisar el sistema que usa y recomendar una alternativa adecuada; ofrecer asesoría gratuita.";
    }else if(has("install")){
      sentence=lead+" busca una nueva instalación de extensiones.";next="Completar la evaluación del cabello y orientar la solución antes de cotizar.";
    }else if(has("products")){
      sentence=lead+" consulta por "+(product||"productos de cuidado capilar")+".";
      next="Confirmar el producto, sus necesidades, stock y valor.";
    }else if(goal||hair||pref||product||has("new","experienced","offer","prices","systems")){
      sentence=lead+" necesita orientación para elegir sus extensiones"+(product?" y muestra interés en "+product:"")+".";
      next="Completar los antecedentes que faltan, responder dudas y ofrecer una asesoría gratuita según su presupuesto y objetivo.";
    }else{
      sentence=lead+" solicita atención de recepción sin especificar aún el servicio.";
      next="Preguntar qué necesita y clasificar la solicitud sin repetir las respuestas ya entregadas.";
    }
    // Add natural, factual context; do not infer missing fields or mistake an existing system for a desired product.
    const context=[];
    if(goal)context.push("Quiere conseguir "+goal+".");
    else if(has("unsure"))context.push("Aún no tiene definido el resultado que busca.");
    if(hair&&pref)context.push("Indica que tiene el cabello "+hair+" y prefiere "+pref+".");
    else if(hair)context.push("Indica que tiene el cabello "+hair+".");
    else if(pref)context.push("Prefiere "+pref+".");
    else if(has("hairUnknown"))context.push("El tipo de cabello está por evaluar.");
    if(has("hairUnknown")&&pref)context.push("El tipo de cabello está por evaluar.");
    if(has("changeOffer")){
      const old=choice("changeOffer");if(old&&old!=="Otro o no lo sé")context.push("Actualmente utiliza "+old.toLowerCase()+".");else context.push("Su sistema actual está por identificar.");
    }
    if(has("install")&&isBooking)context.push("Busca una instalación nueva.");
    if(has("renew")&&isBooking&&!wantsService)context.push("Busca renovar sus extensiones.");
    if(has("change")&&isBooking)context.push("Quiere cambiar de sistema.");
    if(has("buy")&&isBooking)context.push("Está evaluando una compra de extensiones.");
    const mentioned=product&&sentence.toLocaleLowerCase("es").includes(product.toLocaleLowerCase("es"));
    if(product&&!mentioned){
      const plural=/^(extensiones|productos) /.test(product);
      const article=plural?(product.startsWith("extensiones")?"las ":"los "):product.startsWith("topper")?"el ":"la ";
      context.push("Le "+(plural?"interesan ":"interesa ")+article+product+".");
    }
    if(!product&&has("fixed")&&!pref)context.push("Desea conocer alternativas fijas.");
    const routine=steps.find(h=>["menPremium","menStandard","menGray"].includes(h.id))?.choice;
    if(routine==="Hago ejercicio o transpiro mucho")context.push("Indica que hace ejercicio o transpira más de lo habitual.");
    else if(routine==="Rutina habitual")context.push("Indica que tiene una rutina habitual.");
    else if(routine==="Quiero integrar mis canas")context.push("Quiere integrar sus canas naturales.");
    if(has("menRenew")&&isOnline)context.push("Consulta por renovación de su prótesis.");
    if(has("hairThin")&&has("infoClip"))notes.push("Orientar sobre el uso de cortina con clip solo en ocasiones especiales en cabello delgado.");
    if(has("menPrep")||has("menNew")||has("menStandard","menPremium","menGray"))notes.push("Antes de instalar, recordar dejar crecer el cabello de los costados y resolver dudas con el especialista.");
    if(has("tapeMaint")&&isQuote)notes.push("Valor de referencia: $4.000 por par; el lavado está incluido desde 10 pares. Cantidad por confirmar.");
    if(has("tapeMaint")&&wantsService)notes.push("Valor de referencia: $4.000 por par; lavado incluido desde 10 pares. Cantidad por confirmar.");
    if(has("nanoMaint"))notes.push("Valor de referencia: $2.000 por mecha. Cantidad por confirmar.");
    if(!day&&isBooking)notes.push("Sin preferencia de día definida todavía.");
    if(day&&!period&&isBooking)notes.push("Franja horaria aún por definir.");
    if(has("freeDay","guarantee","paid","day","menPrivate")&&isBooking)notes.push("Cita aún no confirmada.");
    const paragraph=[sentence,...context].filter(Boolean).join(" ");
    const conditions=notes.join(" ");
    const text="RESUMEN PARA RECEPCIÓN · LOOK\n"+(priority==="Prioridad alta"?"PRIORIDAD ALTA\n":"")+paragraph+(conditions?"\n\nObservaciones: "+conditions:"")+"\n\nSiguiente paso: "+next;
    return {paragraph,conditions,next,priority,text};
  }
  async function copy(text){
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true}}catch{}
    try{const box=document.createElement("textarea");box.value=text;box.style.position="fixed";box.style.opacity="0";document.body.append(box);box.select();const ok=document.execCommand("copy");box.remove();return ok}catch{return false}
  }
  function card(history,make){
    const summary=summarize(history),box=make("section","handoff reception-brief"),title=make("strong","","Resumen para recepción");
    box.setAttribute("aria-label","Resumen para recepción");
    box.append(title);
    if(summary.priority==="Prioridad alta")box.append(make("span","brief-priority","Prioridad alta"));
    box.append(make("p","brief-paragraph",summary.paragraph));
    if(summary.conditions){const notes=make("div","brief-detail");notes.append(make("strong","","Observaciones"),make("p","",summary.conditions));box.append(notes)}
    const action=make("div","brief-detail");action.append(make("strong","","Siguiente paso"),make("p","",summary.next));box.append(action);
    const b=make("button","brief-copy","Copiar resumen de atención");b.type="button";b.onclick=async()=>{b.textContent=await copy(summary.text)?"Resumen copiado":"No se pudo copiar";};box.append(b);

    return box;
  }
  return {summarize,card,copy};
})();
