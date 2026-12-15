/* Optional fictional practice. Only option IDs are kept in this browser. */
const PREVISIT_LISTINGS = Object.freeze({
  caso: {label:'Apartamento de práctica',price:280000000,area:68},
  a: {label:'Anuncio A',price:270000000,area:68},
  b: {label:'Anuncio B',price:287000000,area:70},
  c: {label:'Anuncio C',price:260000000,area:65},
  d: {label:'Anuncio D',price:275000000,area:null,reported:70},
});
const PREVISIT_GOALS = {
  distribucion:['Dos habitaciones utilizables','Pide el plano y comprueba las medidas y la circulación en la visita.'],
  trayecto:['Trayecto laboral de máximo 35 minutos','Prueba el trayecto en el horario real; la distancia del mapa no basta.'],
};
const PREVISIT_PHASE = {
  separar:['Registrar usada y dejar VIS por confirmar','Bien. La etapa sí se conoce; la categoría requiere respaldo independiente.'],
  publicar:['Confirmar VIS por el anuncio','El anuncio solo acredita lo que se afirma, no la clasificación. Pide el soporte.'],
  asumir:['Marcar No VIS porque es usada','Estar usada describe la etapa. No permite deducir la categoría.'],
};
const PREVISIT_AID = {
  pendiente:['Sin confirmar','Todavía no cuenta: falta verificar asignación, destinatario y fecha.'],
  tarde:['Giro después del vencimiento','No cubre ese cierre, aunque exista una asignación en el supuesto.'],
  tiempo:['Supuesto: confirmada y a tiempo','Solo en este supuesto ficticio se resta del faltante. No confirma ningún subsidio real ni sustituye la verificación oficial.'],
};
const PREVISIT_MEMORY = new Map();
function previsitKey(){
  return 'mentor-preparar-visita-v1:'+(window.MentorAuth?.user?.id||'local');
}
function previsitRead(){
  const k=previsitKey();
  if(PREVISIT_MEMORY.has(k))return PREVISIT_MEMORY.get(k);
  let raw={};
  try{raw=JSON.parse(localStorage.getItem(k)||'{}')||{};}catch{}
  const next={
    goal:Object.hasOwn(PREVISIT_GOALS,raw.goal)?raw.goal:'',
    listing:Object.hasOwn(PREVISIT_LISTINGS,raw.listing)&&PREVISIT_LISTINGS[raw.listing].area?raw.listing:'',
    month:raw.month==='adverso'?'adverso':'base',
    reviewed:raw.reviewed===true,
    phase:Object.hasOwn(PREVISIT_PHASE,raw.phase)?raw.phase:'',
    aid:Object.hasOwn(PREVISIT_AID,raw.aid)?raw.aid:'',
  };
  PREVISIT_MEMORY.set(k,next);
  return next;
}
function previsitWrite(saved){
  const k=previsitKey(); PREVISIT_MEMORY.set(k,saved);
  try{localStorage.setItem(k,JSON.stringify(saved));}catch{}
}
const PREVISIT_BUDGET = Object.freeze({
  savings:60000000, expenses:3200000, reserve:10000000, rate:12.5, term:20, closingPercent:3,
});
const PREVISIT_MONTHS = Object.freeze({
  base:{income:8000000,housing:500000}, adverso:{income:7000000,housing:800000},
});
function previsitBudget(listing,month){
  const m=PREVISIT_MONTHS[month];
  return MentorCore.homePurchaseScenario({
    price:listing.price, savings:PREVISIT_BUDGET.savings, expenses:PREVISIT_BUDGET.expenses,
    downPayment:listing.price*.20, termYears:PREVISIT_BUDGET.term, annualRatePercent:PREVISIT_BUDGET.rate,
    closingCostPercent:PREVISIT_BUDGET.closingPercent, emergencyReserve:PREVISIT_BUDGET.reserve,
    income:m.income, monthlyHousingCosts:m.housing,
  });
}
function previsitMoney(n){
  return '$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(Math.round(n));
}
function previsitBtn(action,value,label,active){
  return `<button type="button" class="button button-outline button-small" data-previsit-action="${action}" data-previsit-value="${value}" aria-pressed="${active===value}">${label}</button>`;
}
function previsitOptions(action,bucket,current){
  return `<div class="previsit-actions">${Object.entries(bucket).map(([id,[label]])=>previsitBtn(action,id,label,current)).join('')}</div>`;
}
function previsitBudgetMarkup(saved, tool){
  if(!saved.listing)return '<p>Aún no elegiste un anuncio. <a class="source-link" href="#leccion/2">Comparar en el módulo 2 →</a></p>';
  const listing=PREVISIT_LISTINGS[saved.listing];
  const estimate=previsitBudget(listing,saved.month), month=PREVISIT_MONTHS[saved.month];
  const difficult=saved.month==='adverso';
  const summary=difficult
    ? 'Entran $1.000.000 menos y la vivienda cuesta $300.000 más al mes. La cuota del crédito no cambia.'
    : 'Este es el punto de partida. Al pasar a «Mes difícil» cambian el ingreso y los costos mensuales de vivienda.';
  return `<p><strong>${listing.label} · ${previsitMoney(listing.price)} COP</strong>. Precio pedido traído del módulo 2. No se mezcla con tus cifras.</p>
    <div class="previsit-actions" aria-label="Escenario mensual">${previsitBtn('month','base','Mes base',saved.month)}${previsitBtn('month','adverso','Mes difícil',saved.month)}</div>
    <section class="previsit-month-breakdown" aria-label="Cómo se calcula el margen del mes">
      <h3>${difficult?'Mes difícil':'Mes base'} · Cifras ficticias</h3>
      <dl>
        <div><dt>Ingreso del hogar</dt><dd>${previsitMoney(month.income)}</dd></div>
        <div><dt>Gastos y deudas actuales</dt><dd>− ${previsitMoney(PREVISIT_BUDGET.expenses)}</dd></div>
        <div><dt>Cuota estimada del crédito, sin seguros</dt><dd>− ${previsitMoney(estimate.installment)}</dd></div>
        <div><dt>Costos mensuales de la vivienda</dt><dd>− ${previsitMoney(month.housing)}</dd></div>
        <div class="previsit-month-balance"><dt>Margen mensual ${difficult?'difícil':'base'} · Lo que queda</dt><dd>${previsitMoney(estimate.monthlyBalance)}</dd></div>
      </dl>
      <p>${summary}</p>
    </section>
    <div class="previsit-closing"><strong>Faltante al cierre, con reserva: ${previsitMoney(estimate.savingsGap)}</strong><p>Es lo que falta para la compra inicial. No cambia al alternar entre meses y es distinto del margen mensual.</p></div>
    <details><summary>Ver los demás supuestos de compra</summary><p>Ahorro $60 M, inicial 20 %, cierre estimado 3 %, reserva $10 M y crédito en pesos a 20 años al 12,5 % EA. No es una oferta de crédito.</p></details>
    <div class="previsit-actions">${previsitBtn('review','si',saved.reviewed?'Lectura guardada':'Guardar lectura para la visita',saved.reviewed?'si':'')}
    <a class="source-link" href="${tool?'#leccion/3':'#herramientas/compra'}">${tool?'Volver al módulo 3':'Ver este caso en el simulador'} →</a></div>`;
}
function previsitBody(id,saved){
  if(id===1)return `<p>El hogar ficticio necesita espacio y un trayecto razonable. ¿Qué comprobarías primero en una visita?</p>
    ${previsitOptions('goal',PREVISIT_GOALS,saved.goal)}<p data-previsit-feedback>${saved.goal?PREVISIT_GOALS[saved.goal][1]:'Elige una prioridad. No estás renunciando al otro criterio.'}</p>`;
  if(id===2)return `<p>El anuncio del apartamento de práctica habla de 78 m² sin indicar el tipo. Su soporte didáctico registra 68 m² privados. Usa la misma clase de área para comparar <strong>precios pedidos, no de cierre</strong>.</p>
    <div class="previsit-listings">${Object.entries(PREVISIT_LISTINGS).map(([key,item])=>`<article class="previsit-listing">
      <h3>${item.label}</h3><p><strong>${previsitMoney(item.price)} COP</strong></p><p>${item.area?`${item.area} m² privados · ${previsitMoney(item.price/item.area)} por m²`:`${item.reported} m² · tipo de área sin confirmar`}</p>
      ${item.area?previsitBtn('listing',key,saved.listing===key?'Opción elegida':'Elegir para el presupuesto',saved.listing):'<p><strong>No comparable todavía.</strong> Pide el tipo de área antes de incluirlo.</p>'}
    </article>`).join('')}</div>
    ${saved.listing?'<p><a class="button button-primary button-small" href="#leccion/3">Llevar esta opción al módulo 3 →</a> <a class="source-link" href="#herramientas/compra">Probarla ahora en el simulador →</a></p>':'<p>Elige una opción con base de área confirmada para llevar su precio al módulo 3.</p>'}`;
  if(id===3||id==='tool')return previsitBudgetMarkup(saved,id==='tool');
  if(id===4)return `<p>En este ejercicio, el apartamento que estás evaluando es usado y el anuncio afirma que es VIS, sin soporte. ¿Cómo lo registrarías sin confundir etapa y categoría?</p>
    ${previsitOptions('phase',PREVISIT_PHASE,saved.phase)}<p data-previsit-feedback>${saved.phase?PREVISIT_PHASE[saved.phase][1]:'Elige una forma de registrar el dato.'}</p>`;
  if(id===5){
    const estimate=saved.listing?previsitBudget(PREVISIT_LISTINGS[saved.listing],'base'):null;
    const gap=estimate?estimate.savingsGap:null;
    return `<p>Compara qué pasa con un <strong>apoyo ficticio de $15 M</strong>. No se suma a los ingresos mensuales ni reemplaza el soporte del operador.</p>
      ${previsitOptions('aid',PREVISIT_AID,saved.aid)}
      <p data-previsit-feedback>${saved.aid?PREVISIT_AID[saved.aid][1]:'Elige qué se sabe del giro.'}</p>
      ${gap===null?'<p><a class="source-link" href="#leccion/2">Elige un anuncio para calcular el faltante →</a></p>':`<dl class="previsit-metrics" aria-live="polite"><div><dt>Faltante sin contar la ayuda</dt><dd>${previsitMoney(gap)}</dd></div><div><dt>Faltante según el estado elegido</dt><dd>${previsitMoney(saved.aid==='tiempo'?Math.max(0,gap-15000000):gap)}</dd></div></dl>`}`;
  }
  if(id===6){
    const listing=saved.listing?PREVISIT_LISTINGS[saved.listing]:null;
    const budget=listing?previsitBudget(listing,saved.month):null;
    return `<p>Lleva una lista corta de preguntas. La visita guiada de abajo sigue siendo al apartamento de práctica; tu anuncio elegido es una referencia de presupuesto, no un dato confirmado de la vivienda que vas a recorrer.</p>
      <ul class="previsit-checks">
        <li><strong>Lo indispensable:</strong> ${saved.goal?PREVISIT_GOALS[saved.goal].join('. '):'Medir las habitaciones y probar el trayecto en el horario real.'}</li>
        <li><strong>Precio y área:</strong> ${listing?`${listing.label}, ${previsitMoney(listing.price)} COP como precio pedido. ` :''}Pedir medidas y tipo de área en el soporte de la vivienda visitada.</li>
        <li><strong>Presupuesto:</strong> ${budget&&saved.reviewed?`Tu lectura deja un faltante de ${previsitMoney(budget.savingsGap)} al cierre y un margen de ${previsitMoney(budget.monthlyBalance)} en el mes ${saved.month==='adverso'?'difícil':'base'}. ` :''}Cotizar el cierre antes de separar.</li>
        <li><strong>Fase y categoría:</strong> ${saved.phase==='separar'?'Registraste bien la diferencia. ':''}Pedir soporte de VIS; la etapa del inmueble no la acredita.</li>
        <li><strong>Ayuda de vivienda:</strong> ${saved.aid?PREVISIT_AID[saved.aid][1]:'Confirmar asignación, destinatario y giro antes de contar con la ayuda.'}</li>
      </ul>
      <a class="source-link" href="#visita-practica" data-scroll-visit>Ir a la visita guiada →</a>`;
  }
  return '';
}
function olivoFirstLookMarkup(id){
  const titles={1:'Define qué vas a verificar',2:'Elige un anuncio comparable',3:'¿Cabe esta opción en el presupuesto?',4:'Separa la etapa de la categoría',5:'¿Qué pasa si la ayuda no llega a tiempo?',6:'Lo que vas a comprobar en la visita',tool:'Presupuesto del anuncio que elegiste'};
  if(!Object.hasOwn(titles,id))return '';
  const saved=previsitRead();
  if(id==='tool'&&!saved.listing)return '';
  return `<section class="lesson-block previsit-panel" data-previsit="${id}" aria-labelledby="previsit-title-${id}">
    <p class="apartment-tour-index">PREPARA LA VISITA · CASO FICTICIO · SIN NOTA</p>
    <h2 id="previsit-title-${id}">${titles[id]}</h2>${previsitBody(id,saved)}
    <p class="tool-disclaimer">Tus selecciones se quedan en este navegador. No alteran la evaluación ni sustituyen tus fichas.</p>
  </section>`;
}
document.addEventListener('click',event=>{
  const btn=event.target.closest?.('[data-previsit-action]');
  const panel=btn?.closest('[data-previsit]');
  if(!panel)return;
  const action=btn.dataset.previsitAction,value=btn.dataset.previsitValue, saved=previsitRead();
  if(action==='goal'&&Object.hasOwn(PREVISIT_GOALS,value))saved.goal=value;
  else if(action==='listing'&&Object.hasOwn(PREVISIT_LISTINGS,value)&&PREVISIT_LISTINGS[value].area){
    if(saved.listing!==value)saved.reviewed=false;
    saved.listing=value;
  }else if(action==='month'&&['base','adverso'].includes(value)){
    if(saved.month!==value)saved.reviewed=false;
    saved.month=value;
  }else if(action==='review'&&saved.listing&&value==='si')saved.reviewed=true;
  else if(action==='phase'&&Object.hasOwn(PREVISIT_PHASE,value))saved.phase=value;
  else if(action==='aid'&&Object.hasOwn(PREVISIT_AID,value))saved.aid=value;
  else return;
  previsitWrite(saved);
  const wrapper=panel.parentElement;
  const id=panel.dataset.previsit==='tool'?'tool':Number(panel.dataset.previsit);
  panel.outerHTML=olivoFirstLookMarkup(id);
  const renewed=wrapper.querySelector('[data-previsit]');
  [...renewed?.querySelectorAll('[data-previsit-action]')||[]].find(el=>el.dataset.previsitAction===action&&el.dataset.previsitValue===value)?.focus({preventScroll:true});
});
