/* Practice and self-check are intentionally separate from course quiz grades. */
const ACADEMIC_QUIZ_VERSION = 'academic-review-v2';
const ACADEMIC_QUIZ_FACTS = {
  1:['El hogar busca dos habitaciones utilizables y un trayecto máximo de 35 minutos al trabajo. Solo tiene el anuncio del apartamento de práctica.'],
  2:['Anuncio A: $270 M y 68 m² privados; B: $287 M y 70 m² privados.','Anuncio C: $260 M y 65 m² privados; D: $275 M y 70 m² sin tipo de área indicado.'],
  3:['Cierre: $60 M de ahorros, $56 M de cuota inicial, $8,4 M de costos y $10 M de reserva mínima.','Mes base: ingreso $8 M, gastos y deudas $3,2 M, cuota $2.440.916 y otros costos de vivienda $0,5 M.','Mes adverso: ingreso $7 M y otros costos de vivienda $0,8 M. Cuota, gastos y deudas no cambian.'],
  4:['El apartamento de práctica es usado y su vendedor dice que es VIS sin aportar soporte. El Proyecto B (ficticio) está sobre planos y su folleto dice VIP.'],
  5:['El cierre con reserva tiene un faltante de $14,4 M. Se dice que hay $15 M preasignados, pero no hay soporte ni fecha de giro.'],
  6:['El anuncio no aclara el metraje. El vendedor afirma que reparó parte del piso y la imagen no permite verificar el trabajo.'],
  7:['La unidad del apartamento de práctica es la 402. El extracto entregado identifica la 204, en la misma torre.'],
  8:['Apartamento: precio $280 M, canon supuesto $2 M por mes, costos fijos $450.000 al mes y cuota de deuda con seguro de $1,25 M al mes.','Compara un año con 1 mes vacío y otro con 3 meses vacíos.'],
  9:['El apartamento de práctica se anuncia por $280 M. Aún falta aclarar área, parqueadero y reparación. Un asesor pide transferir un anticipo a un tercero.'],
  10:['Cierre: ahorro $60 M, cuota inicial $56 M, costos $8,4 M y reserva mínima $10 M.','Aún falta aclarar el metraje, el parqueadero y la reparación informada. La cuota viene de una simulación.']
};
function academicQuizFactsMarkup(id){
  const facts=ACADEMIC_QUIZ_FACTS[id];
  if(!facts?.length)return '';
  return `<div class="academic-quiz-context"><strong>Datos del caso ficticio</strong><ul>${facts.map(fact=>`<li>${esc(fact)}</li>`).join('')}</ul></div>`;
}
const OLIVO_PRACTICE = {
  6: {
    titulo:'De la visita a una decisión',
    intro:'Tras el recorrido, usa otro apartamento ficticio para comprobar si puedes trasladar el criterio.',
    pasos:[{id:'transferencia-visita',pregunta:'Ves un balcón sin medir y un marco de ventana distinto. El asesor dice que cambiaron la ventana por filtraciones. ¿Qué debe quedar pendiente?',opciones:[
      {id:'solo-cotizacion',texto:'Pedir una cotización por la ventana y usar el área total del anuncio para comparar.',correcta:false,feedback:'Cotizar orienta el costo, pero no aclara el origen de la filtración ni qué incluye el área.'},
      {id:'verificacion',texto:'Pedir el área y su base, confirmar motivo y alcance de la reparación, y no dar esos puntos por resueltos antes de separar.',correcta:true,feedback:'Bien: distingues lo observado, lo que te informaron y lo que aún requiere evidencia.'},
      {id:'marco',texto:'Comprobar que el marco es nuevo y aceptar la explicación si el piso se ve seco.',correcta:false,feedback:'El aspecto actual no demuestra la causa ni que la filtración haya desaparecido.'}
    ]},{id:'orden-y-evidencia',pregunta:'¿Qué secuencia distingue bien tres hitos de la visita y su evidencia?',opciones:[
      {id:'entrega-primero',texto:'Llaves y acta → inscripción del inmueble → escritura.',correcta:false,feedback:'El acta describe la entrega; no prueba escritura ni inscripción. Los plazos de entrega se acuerdan por separado.'},
      {id:'certificado',texto:'Escritura → entrega con llaves → la entrega comprueba que el título ya quedó inscrito.',correcta:false,feedback:'Las llaves no prueban inscripción. Necesitas comprobarla en el folio del inmueble.'},
      {id:'pasos-clave',texto:'Escritura documentada → confirmar inscripción en el folio → comprobar entrega mediante acta, inventario y llaves.',correcta:true,feedback:'En la ruta del ejercicio identificas evidencia distinta para el título, la inscripción y la entrega, que tiene su propio calendario.'}
    ]}],
    entregable:{titulo:'Registro de visita',campos:[{id:'observable',etiqueta:'¿Qué viste?',placeholder:'Describe solo lo que ves en la visita simulada.'},{id:'pendiente',etiqueta:'Afirmación pendiente y cómo verificarla',placeholder:'Anota qué pedirías, a quién y qué no darías por confirmado.'}]}
  },
  7: {
    titulo:'Una condición que puedas verificar',
    intro:'Los datos del apartamento de práctica no quedan resueltos porque aparezcan en el anuncio. Convierte una discrepancia en una condición comprobable.',
    pasos:[{id:'condicion-documental',pregunta:'¿Qué condición aportaría evidencia sobre el parqueadero anunciado?',opciones:[
      {id:'foto',texto:'Que el vendedor envíe una foto del cupo marcado como privado.',correcta:false,feedback:'La foto ayuda a identificarlo, pero no prueba qué derecho se incluye.'},
      {id:'anuncio',texto:'Que el vendedor vuelva a publicar el anuncio e incluya un número de cupo.',correcta:false,feedback:'La publicación precisa la afirmación; todavía falta un soporte documental.'},
      {id:'documentos',texto:'Identificar el cupo y contrastar su soporte documental con lo que realmente se incluye en el negocio.',correcta:true,feedback:'Bien. Puedes identificar qué documento falta sin asumir que el parqueadero no existe o que ya se acreditó.'}
    ]}],
    entregable:{titulo:'Registro documental',campos:[{id:'afirmacion',etiqueta:'Dato del apartamento de práctica que sigue pendiente',placeholder:'Elige el metraje o el parqueadero y señala qué afirma cada fuente.'},{id:'contraste',etiqueta:'Documento, responsable y momento de verificación',placeholder:'Indica qué pedirías y qué acción dejarías pendiente mientras no se compruebe.'}]}
  }
};
const CAPSTONE_FIELDS = [
  {id:'reserva', label:'Faltante para conservar la reserva al cierre (COP)', hint:'Usa los ahorros, la inicial, el cierre y la reserva mínima, una sola vez.', expected:14400000, right:'Faltan $14.400.000 para cubrir inicial y cierre sin tocar la reserva mínima.', retry:'Resta primero inicial y cierre a los ahorros; compara lo que queda con la reserva mínima.'},
  {id:'base', label:'Saldo mensual base (COP)', hint:'Después de otros gastos, cuota y costos nuevos de tener la vivienda.', expected:1859084, tolerance:500, right:'El escenario base deja aproximadamente $1.859.084 al mes.', retry:'Resta gastos, cuota y costos de vivienda por separado de los $8.000.000 de ingresos.'},
  {id:'estres', label:'Saldo mensual en escenario adverso (COP)', hint:'Ajusta el ingreso y los costos de vivienda, manteniendo los otros gastos y la cuota.', expected:559084, tolerance:500, right:'Quedarían aproximadamente $559.084 al mes en el escenario adverso.', retry:'Usa $7.000.000 de ingresos y $800.000 de costos de vivienda. Conserva gastos, deudas y cuota del caso base.'},
];
const CAPSTONE_COMPARE = [
  ['directos','Los tres precios publicados son comparables de cierre.','Distingue los anuncios del cierre, y considera si los otros inmuebles incluyen parqueadero.'],
  ['matices','Comparo precios publicados por m² privado y dejo fuera el anuncio sin base de área; ningún anuncio se toma como cierre.','Bien: comparas sobre una misma base, sin usar el dato de área ambigua ni convertir anuncios en transacciones verificadas.'],
  ['anuncio','Uso los 78 m² del anuncio del apartamento de práctica porque todos los anuncios se refieren al área construida.','El anuncio no dice qué tipo de área reporta. Usa los 68 m² privados de la ficha didáctica y deja la diferencia pendiente.']
];
const CAPSTONE_EVIDENCE = [
  ['completo','El anuncio verifica los 78 m², el parqueadero y la reparación.','El anuncio y lo que dice el vendedor son afirmaciones que aún debes contrastar.'],
  ['separado','68 m² privados en el extracto del caso; parqueadero y reparación informada siguen pendientes.','Bien: separas evidencia disponible de afirmaciones no comprobadas.'],
  ['noexiste','Como el extracto no prueba el parqueadero, queda demostrado que no existe.','Que un dato no aparezca en este extracto no demuestra que no exista.']
];
const ACADEMIC_DRAFT_LIMIT = 900;
function academicReviewFor(id){
  return typeof ACADEMIC_REVIEW === 'undefined' ? null : ACADEMIC_REVIEW[id] || null;
}
function academicLessonQuestions(id){
  const review=academicReviewFor(id);
  if(Array.isArray(review?.questions)&&review.questions.length===3)return review.questions;
  const lesson=MODULES[id-1]?.lesson, extra=LESSON_EXTRAS[id];
  return lesson ? [{prompt:lesson.question,options:lesson.options,answer:lesson.answer,feedback:lesson.feedback},...(extra?.questions||[])] : [];
}
function academicPracticeFor(id){
  return (typeof ACTIVIDADES_ACADEMICAS!=='undefined' && ACTIVIDADES_ACADEMICAS[id]) || OLIVO_PRACTICE[id] || null;
}
function academicLocalKey(){
  const user=window.MentorAuth?.user?.id;
  return 'mentor-practica-academica-v1:'+(typeof user==='string'&&user?user:'local');
}
let academicMemoryKey='';
let academicMemory={};
function academicLocalState(){
  const key=academicLocalKey();
  if(key===academicMemoryKey)return academicMemory;
  academicMemoryKey=key;academicMemory={};
  try{
    const parsed=JSON.parse(localStorage.getItem(key)||'{}');
    if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))academicMemory=parsed;
  }catch{}
  return academicMemory;
}
function saveAcademicLocal(){
  try {localStorage.setItem(academicLocalKey(),JSON.stringify(academicLocalState())); return true;}
  catch {return false;}
}
function academicEntry(id){
  const root=academicLocalState();
  if(!root[id]||typeof root[id]!=='object'||Array.isArray(root[id])) root[id]={answers:{},draft:{}};
  if(!root[id].answers||typeof root[id].answers!=='object')root[id].answers={};
  if(!root[id].draft||typeof root[id].draft!=='object')root[id].draft={};
  return root[id];
}
function validStudyExample(value){
 return value?.version===1&&value.fichas&&typeof value.fichas==='object'&&!Array.isArray(value.fichas);
}
function installStudyExample(seed){
 const user=window.MentorAuth?.user?.id;
 if(!user||!validStudyExample(seed))return false;
 const marker='mentor-guia-resuelta-v1:'+user;
 try{
  if(localStorage.getItem(marker)==='1')return true;
  for(let id=1;id<=10;id++){
   const example=seed.fichas[id];
   const activity=academicPracticeFor(id);
   const capstoneFields=['reserva','base','estres','comparables','evidencias','condicion','responsable','evidencia','decision','razon'];
   if(!example||typeof example!=='object')continue;
   const entry=academicEntry(id);
   const fields=id===10?capstoneFields:(activity?.entregable?.campos||[]).map(x=>x.id);
   for(const field of fields){
    const sample=example.draft?.[field];
    if(entry.draft[field]===undefined&&typeof sample==='string'&&sample.trim())entry.draft[field]=sample.trim().slice(0,ACADEMIC_DRAFT_LIMIT);
   }
   for(const step of activity?.pasos||[]){
    const option=step.opciones.find(x=>x.id===example.answers?.[step.id]&&x.correcta);
    if(option&&entry.answers[step.id]===undefined)entry.answers[step.id]=option.id;
   }
   if(id===9&&!entry.negotiation){
    const path=example.negotiation?.path,reaction=example.negotiation?.reaction;
    if(Object.hasOwn(NEGOTIATION_PATHS,path)&&Object.hasOwn(NEGOTIATION_PATHS[path].choices,reaction))entry.negotiation={path,reaction};
   }
  }
  if(!saveAcademicLocal())return false;
  for(const [prefix,ids,values] of [
   ['mentor-visita-olivo-v1:',['area','luz','piso'],seed.visita],
   ['mentor-documentos-olivo-v1:',['identidad','metraje','parqueadero'],seed.documentos],
  ]){
   if(!Array.isArray(values))continue;
   const key=prefix+user;
   let before=[];
   try{before=JSON.parse(localStorage.getItem(key)||'[]');}catch{}
   const old=Array.isArray(before)?before:[];
   localStorage.setItem(key,JSON.stringify([...new Set([...old,...ids.filter(id=>values.includes(id))])]));
  }
  localStorage.setItem(marker,'1');
  return true;
 }catch{return false;}
}
function studyExampleBanner(id){
 if(!validStudyExample(state.studyExample))return '';
 return `<aside class="academic-evidence" aria-label="Guía resuelta"><strong>Guía resuelta · Caso ficticio</strong><p>Este es un ejemplo de referencia, no un intento de evaluación. Busca la nota modelo y la solución comentada en cada lección. Las fichas de ejemplo solo rellenan campos nuevos en este navegador; tus respuestas anteriores se conservan.</p>${id===10?'':'<a class="source-link" href="#leccion/10">Ir al expediente de referencia →</a>'}</aside>`;
}
function studyExampleQuiz(id){
 if(!validStudyExample(state.studyExample))return '';
 const questions=academicLessonQuestions(id);
 return `<details class="guided-visit-record"><summary>Ver respuestas modelo de la evaluación</summary><p>Son soluciones de referencia. Abrirlas no cambia tu nota ni registra un intento.</p><ol>${questions.map(q=>`<li><strong>${esc(q.prompt)}</strong><p>${esc(q.options[q.answer])}</p><p>${esc(q.feedbackByOption?.[q.answer]||q.feedback||'')}</p></li>`).join('')}</ol></details>`;
}
function academicOlivoHandoff(){
  const user=window.MentorAuth?.user?.id||'local';
  function read(prefix,allowed){
    try {
      const values=JSON.parse(localStorage.getItem(prefix+user)||'[]');
      return Array.isArray(values)?allowed.filter(id=>values.includes(id)):[];
    }catch{return []}
  }
  return {
    visit:read('mentor-visita-olivo-v1:',['area','luz','piso']),
    documents:read('mentor-documentos-olivo-v1:',['identidad','metraje','parqueadero'])
  };
}
const NEGOTIATION_PATHS = {
  oferta: {label:'Enviar una oferta sin condiciones', seller:'Te dicen que el precio se mantiene solo si le giras un anticipo al intermediario hoy.', choices:{
    giro:['Girar para asegurar el precio','El pago no corrige el faltante ni acredita que el destinatario esté autorizado. En el ejercicio, quedas expuesto sin resolver los pendientes.'],
    pausa:['Pausar el giro y pedir soporte','Evitas comprometer dinero. Pide autorización del destinatario y verifica la unidad; aún no tienes una oferta lista.']
  }},
  condiciones: {label:'Proponer un precio sujeto a verificaciones', seller:'El vendedor entrega el plano, pero el extracto identifica la unidad 204 y la ficha corresponde a la 402.', choices:{
    plano:['Dar por resuelto el expediente con el plano','El plano puede aclarar área; no corrige una unidad distinta ni acredita el derecho sobre el parqueadero.'],
    soporte:['Mantener la condición escrita y pedir el folio correcto','Puedes seguir verificando, sin pagar. Registra responsable y plazo; recalcula el cierre si cambia el precio.']
  }},
  espera: {label:'Esperar sin hacer oferta', seller:'Bajan el precio anunciado, pero no entregan un cálculo de cierre actualizado ni respaldo de la reparación.', choices:{
    descuento:['Cambiar de decisión solo por la rebaja','Una rebaja no garantiza liquidez de cierre ni confirma el estado físico. Contrasta ambos antes de cambiar de posición.'],
    recalculo:['Recalcular el cierre y pedir evidencia de la reparación','Defines dos señales concretas para reconsiderar sin perder la reserva ni asumir que el piso está reparado.']
  }}
};
function negotiationState(){
  const saved=academicEntry(9).negotiation||{};
  const branch=Object.hasOwn(NEGOTIATION_PATHS,saved.path)?NEGOTIATION_PATHS[saved.path]:null;
  const reaction=branch&&Object.hasOwn(branch.choices,saved.reaction)?branch.choices[saved.reaction]:null;
  return {saved,branch,reaction};
}
function negotiationRecap(){
  const {branch,reaction}=negotiationState();
  return branch&&reaction?`${branch.label} → ${reaction[0]}. ${reaction[1]}`:'No completaste una rama del ensayo; puedes usar únicamente la evidencia de muestra.';
}
function negotiationMarkup(){
  const evidence=academicOlivoHandoff();
  const {saved,branch,reaction}=negotiationState();
  return `<section class="academic-evidence" data-negotiation-lab aria-labelledby="negotiation-lab-title">
    <h3 id="negotiation-lab-title">Ensayo de negociación: de la evidencia a la oferta</h3>
    <p>Simulación ficticia, sin nota ni envío de ofertas. El precio anunciado es $280 millones; faltan $14,4 millones al cierre para proteger la reserva.</p>
    <p><strong>Observación:</strong> ${evidence.visit.includes('piso')?'De tu ficha:':'En la muestra:'} la reparación del piso fue informada, no comprobada.</p>
    <p><strong>Documento pendiente:</strong> ${evidence.documents.includes('identidad')?'De tu revisión:':'En la muestra:'} la unidad de la ficha (402) no coincide con la del extracto recibido (204).</p>
    <form data-negotiation-action="path"><fieldset class="quiz-question"><legend>¿Qué haces primero?</legend>
      ${Object.entries(NEGOTIATION_PATHS).map(([key,row])=>`<label class="quiz-option"><input required type="radio" name="path" value="${key}" ${saved.path===key?'checked':''}><span>${esc(row.label)}</span></label>`).join('')}</fieldset>
      <button type="submit" class="button button-outline">Ver respuesta simulada</button></form>
    ${branch?`<form data-negotiation-action="reaction"><fieldset class="quiz-question"><legend><span>Respuesta simulada</span>${esc(branch.seller)}</legend>
      ${Object.entries(branch.choices).map(([key,row])=>`<label class="quiz-option"><input required type="radio" name="reaction" value="${key}" ${saved.reaction===key?'checked':''}><span>${esc(row[0])}</span></label>`).join('')}</fieldset>
      <button type="submit" class="button button-outline">Guardar decisión de práctica</button></form>`:''}
    <p data-negotiation-result tabindex="-1" role="status">${reaction?esc(reaction[1]):branch?'Elige cómo responderías. Puedes probar otra rama.':'Tu decisión, si la guardas, se recupera en el módulo 10.'}</p>
  </section>`;
}
function saveNegotiation(form){
  const action=form.dataset.negotiationAction;
  const input=new FormData(form).get(action);
  const entry=academicEntry(9);
  if(action==='path'&&Object.hasOwn(NEGOTIATION_PATHS,input)) entry.negotiation={path:input};
  else if(action==='reaction'&&negotiationState().branch&&Object.hasOwn(negotiationState().branch.choices,input)) entry.negotiation.reaction=input;
  else return;
  const saved=saveAcademicLocal(),lab=form.closest('[data-negotiation-lab]');
  if(lab){
    const parent=lab.parentElement;
    lab.outerHTML=negotiationMarkup();
    const result=parent.querySelector('[data-negotiation-result]');
    if(!saved)result.textContent+=' No se pudo guardar fuera de esta sesión.';
    result.focus();
  }
}
function academicHandoffMarkup(id){
  const relevant = id===9 ? [2,3] : [1,2,3,4,5,6,7,8,9];
  const evidence=academicOlivoHandoff();
  const labels={area:'Área por contrastar con un soporte',luz:'Luz observada; verificar según horario',piso:'Reparación informada, no confirmada',identidad:'Confirmar unidad y matrícula antes de usar un extracto',metraje:'Contrastar 78 m² sin tipo con 68 m² privados',parqueadero:'Pedir el soporte del derecho sobre el parqueadero'};
  return `<details class="academic-handoff"><summary>Recuperar mis fichas de práctica</summary>
    <p>Las fichas son de práctica. Si no guardaste alguna, puedes usar los valores y soportes de muestra de este módulo.</p>
    <ul>${[...evidence.visit,...evidence.documents].map(key=>`<li>${esc(labels[key])}</li>`).join('')||'<li>No hay visitas o verificaciones documentales guardadas en este navegador.</li>'}</ul>
    ${relevant.map(n=>{const a=academicPracticeFor(n); const draft=academicEntry(n).draft;const fields=(a?.entregable?.campos||[]).filter(field=>draft[field.id]);return `<div class="academic-handoff-sheet"><a href="#leccion/${n}">Módulo ${n}: ${esc(a?.entregable?.titulo||a?.titulo||'Ficha de práctica')}</a>${fields.length?`<dl>${fields.map(f=>`<dt>${esc(f.etiqueta)}</dt><dd>${esc(draft[f.id])}</dd>`).join('')}</dl>`:'<p>Sin borrador guardado.</p>'}</div>`;}).join('')}</details>`;
}
function olivoLearningStatus(){
  const draft=academicEntry(10).draft;
  const hasDraft=Object.values(draft).some(Boolean);
  const reviewed=hasDraft&&assessOlivoCapstone(draft).ready;
  return `<section class="panel olivo-learning-status" aria-labelledby="olivo-learning-status-title"><h3 id="olivo-learning-status-title">Expediente del caso de práctica</h3><p><strong>Ruta recorrida:</strong> ${completedCount()} de 10 módulos.</p><p><strong>Expediente revisado:</strong> ${reviewed?'Comprobaciones consignadas; razones por revisar.':hasDraft?'Borrador pendiente de completar.':'Aún no hay un borrador revisado.'}</p>${isUnlocked(10)?'<a href="#leccion/10">Abrir el proyecto final</a>':'<p>Se abre en el módulo 10.</p>'}</section>`;
}
function academicPracticeMarkup(id){
  const activity=academicPracticeFor(id);if(!activity)return '';
  const entry=academicEntry(id);
  const verified=activity.pasos.filter(step=>step.opciones.some(option=>option.correcta&&option.id===entry.answers[step.id])).length;
  const count=activity.pasos.length;
  return `<section class="lesson-block academic-work" id="practica-academica" aria-labelledby="practica-academica-title">
    <p class="apartment-tour-index">PRÁCTICA GUIADA · SIN NOTA</p>
    <h2 id="practica-academica-title">${esc(activity.titulo)}</h2><p><strong>Elige una opción y revisa la explicación.</strong> Puedes volver a intentarlo sin afectar el avance del módulo.</p><p>${esc(activity.intro)}</p>
    ${id===9?academicHandoffMarkup(9)+negotiationMarkup():''}
    <p class="academic-meta" data-academic-verified aria-live="polite">${verified} de ${count} decisiones comprobadas</p>
    ${activity.pasos.map((step,index)=>{const attempted=entry.answers[step.id],selected=step.opciones.find(x=>x.id===attempted);return `<form class="academic-step" data-academic-step="${esc(step.id)}" data-academic-module="${id}">
      <fieldset class="quiz-question"><legend><span>Decisión ${index+1} de ${count}</span>${esc(step.pregunta)}</legend>
      ${step.opciones.map(option=>`<label class="quiz-option"><input type="radio" name="academic-choice" value="${esc(option.id)}" ${attempted===option.id?'checked':''} required><span>${esc(option.texto)}</span></label>`).join('')}</fieldset>
      <button class="button button-secondary button-small" type="submit">Comprobar decisión</button>
      <div class="academic-feedback" data-academic-feedback role="status">${selected?academicOptionFeedback(selected):''}</div></form>`}).join('')}
    </section>`;
}
function academicFichaMarkup(id){
  const activity=academicPracticeFor(id);
  if(!activity?.entregable)return '';
  const entry=academicEntry(id), hasDraft=Object.values(entry.draft).some(Boolean);
  return `<details class="lesson-block academic-work academic-disclosure academic-ficha" id="ficha-olivo">
    <summary><strong>Ficha para el expediente</strong><span>Opcional<span data-academic-ficha-state>${hasDraft?' · Guardada':''}</span></span></summary>
    <div class="academic-disclosure-body">
      <form class="academic-draft" data-academic-draft="${id}">
        <h3>${esc(activity.entregable.titulo)}</h3>
        <p>Escribe frases breves sobre el caso ficticio. Podrás consultarlas al preparar tu expediente. La ficha no se califica.</p>
        ${activity.entregable.campos.map(field=>{const hint='ficha-'+id+'-'+field.id;return `<label class="academic-field"><span id="${esc(hint)}-titulo">${esc(field.etiqueta)}</span><textarea name="${esc(field.id)}" maxlength="${ACADEMIC_DRAFT_LIMIT}" aria-labelledby="${esc(hint)}-titulo" ${field.placeholder?`aria-describedby="${esc(hint)}-ejemplo"`:''}>${esc(entry.draft[field.id]||'')}</textarea>${field.placeholder?`<small id="${esc(hint)}-ejemplo">${/^ej(?:emplo)?[.:\s]/i.test(field.placeholder)?'':'Ejemplo: '}${esc(field.placeholder)}</small>`:''}</label>`}).join('')}
        <p class="tool-disclaimer">Se guarda en este navegador. No ingreses nombres, documentos ni direcciones reales.</p>
        <button type="submit" class="button button-outline button-small">Guardar ficha</button><p data-academic-draft-status role="status"></p>
      </form>
    </div>
  </details>`;
}
function academicLessonFlowMarkup(id){
  if(id===10)return `<nav class="academic-lesson-flow" aria-label="Cómo terminar la ruta"><ul>
    <li><a href="#lesson-quiz" data-scroll-academic><strong>Evaluación final</strong><small>3 preguntas con nota</small></a></li>
    <li><a href="#expediente-olivo" data-scroll-academic><strong>Proyecto final</strong><small>Expediente aparte</small></a></li>
  </ul></nav>`;
  const activity=academicPracticeFor(id);
  return `<nav class="academic-lesson-flow" aria-label="Actividades de esta lección"><ul>
    ${activity?`<li><a href="#practica-academica" data-scroll-academic><strong>Práctica guiada</strong><small>Sin nota</small></a></li>`:''}
    ${activity?.entregable?`<li><a href="#ficha-olivo" data-scroll-academic><strong>Ficha para el expediente</strong><small>Opcional</small></a></li>`:''}
    <li><a href="#lesson-quiz" data-scroll-academic><strong>Evaluación del módulo</strong><small>3 preguntas con nota</small></a></li>
  </ul></nav>`;
}
function academicOptionFeedback(option){
  return `<p><strong>${option.correcta?'Criterio comprobado.':'Inténtalo otra vez.'}</strong> ${esc(option.feedback)}</p>`;
}
function handleAcademicPracticeSubmit(event){
  const form=event.target;
  if(!form?.matches)return;
  if(form.matches('[data-academic-step]')){
    event.preventDefault();
    const id=Number(form.dataset.academicModule),activity=academicPracticeFor(id),step=activity?.pasos.find(x=>x.id===form.dataset.academicStep);
    const selected=step?.opciones.find(option=>option.id===new FormData(form).get('academic-choice'));
    if(!selected)return;
    const entry=academicEntry(id);entry.answers[step.id]=selected.id;
    const saved=saveAcademicLocal(), feedback=form.querySelector('[data-academic-feedback]');
    if(feedback) feedback.innerHTML=academicOptionFeedback(selected)+(saved?'':'<p>No se pudo guardar fuera de esta sesión.</p>');
    const target=form.closest('.academic-work')?.querySelector('[data-academic-verified]');
    if(target){
      const verified=activity.pasos.filter(item=>item.opciones.some(option=>option.correcta&&option.id===entry.answers[item.id])).length;
      target.textContent=`${verified} de ${activity.pasos.length} decisiones comprobadas`;
    }
  } else if(form.matches('[data-academic-draft]')){
    event.preventDefault();
    const id=Number(form.dataset.academicDraft),activity=academicPracticeFor(id),values=new FormData(form);
    if(!activity?.entregable)return;
    const entry=academicEntry(id);
    entry.draft=Object.fromEntries(activity.entregable.campos.map(field=>[field.id,String(values.get(field.id)||'').trim().slice(0,ACADEMIC_DRAFT_LIMIT)]));
    const saved=saveAcademicLocal(), target=form.querySelector('[data-academic-draft-status]');
    const hasDraft=Object.values(entry.draft).some(Boolean);
    if(target)target.textContent=saved?(hasDraft?'Ficha guardada en este navegador. No cambia tu nota.':'La ficha está vacía.'):'La ficha queda disponible en esta sesión; no se pudo guardar en el navegador.';
    const label=form.closest('.academic-ficha')?.querySelector('[data-academic-ficha-state]');
    if(label)label.textContent=saved&&hasDraft?' · Guardada':'';
  }else if(form.matches('[data-negotiation-action]')){
    event.preventDefault();saveNegotiation(form);
  }else if(form.matches('[data-capstone-export]')){
    event.preventDefault();downloadCapstone();
  }else if(form.id==='olivo-capstone-form'){
    event.preventDefault();saveOlivoCapstone(form);
  }
}
function capstoneCOP(value){
  const input=String(value??'').trim();
  if(!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(input))return null;
  const parsed=Number(input.replace(/,00$/,'').replace(/\./g,''));
  return Number.isSafeInteger(parsed)?parsed:null;
}
function assessOlivoCapstone(draft={}){
  const calculations=CAPSTONE_FIELDS.map(field=>{const value=capstoneCOP(draft[field.id]);return {...field,ok:value!==null&&Math.abs(value-field.expected)<=(field.tolerance||0)};});
  const matrix=[
    {label:'Presupuesto y sensibilidad',level:calculations.every(item=>item.ok)?2:calculations.some(item=>item.ok)?1:0,feedback:calculations.every(item=>item.ok)?'Coinciden el faltante de reserva y los dos saldos mensuales.':'Repite la cuenta de reserva, el saldo base y el escenario con ingresos más bajos.'},
    {label:'Comparables con contexto',level:draft.comparables==='matices'?2:draft.comparables?1:0,feedback:CAPSTONE_COMPARE.find(row=>row[0]===draft.comparables)?.[2]||'Escoge cómo diferencias fuente, área y extras de las alternativas.'},
    {label:'Evidencias y pendientes',level:draft.evidencias==='separado'?2:draft.evidencias?1:0,feedback:CAPSTONE_EVIDENCE.find(row=>row[0]===draft.evidencias)?.[2]||'Contrasta el extracto del caso con el anuncio y lo informado en la visita.'},
    {label:'Campos completos: condición, responsable y soporte',level:draft.condicion&&draft.responsable&&draft.evidencia?2:(draft.condicion||draft.responsable||draft.evidencia)?1:0,feedback:'Describe una condición, quién la contrasta y qué documento o prueba permite resolverla. El ejercicio comprueba que están consignados, no que sean válidos en una compra real.'},
    {label:'Campos completos: decisión y justificación',level:['esperar','renegociar','avance-condicionado'].includes(draft.decision)&&draft.razon?2:(draft.razon||draft.decision)?1:0,feedback:'Vincula tu decisión al faltante de reserva, el escenario de estrés y los pendientes documentales; no asumas que negociar los resuelve.'},
  ];
  return {calculations,matrix,ready:matrix.every(item=>item.level===2)};
}
function capstoneReportMarkup(draft){
  const {calculations,matrix,ready}=assessOlivoCapstone(draft);
  const statuses=['Pendiente','Para revisar','Consignado'];
  return `<h3>${ready?'Expediente listo para revisión del ejercicio':'Revisa tu borrador con estos criterios'}</h3><p>${ready?'Las piezas del ejercicio están registradas. Contrasta tus razones con el ejemplo: esto no certifica dominio ni autoriza una compra.':'Puedes corregir y revisar el borrador sin cambiar tu calificación de la ruta.'}</p><ul class="academic-checks">${calculations.map(item=>`<li><strong>${esc(item.label)}:</strong> ${esc(item.ok?item.right:item.retry)}</li>`).join('')}</ul><dl class="academic-rubric">${matrix.map(item=>`<div><dt>${esc(item.label)} · ${statuses[item.level]}</dt><dd>${esc(item.feedback)}</dd></div>`).join('')}</dl>`;
}
function capstoneSelect(name,label,rows,draft){
  return `<label class="academic-field"><span>${esc(label)}</span><select name="${name}"><option value="">Elige un criterio</option>${rows.map(([value,text])=>`<option value="${esc(value)}" ${draft[name]===value?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
}
function capstoneText(name,label,placeholder,draft){
  return `<label class="academic-field"><span>${esc(label)}</span><textarea name="${name}" maxlength="${ACADEMIC_DRAFT_LIMIT}" placeholder="${esc(placeholder)}">${esc(draft[name]||'')}</textarea></label>`;
}
const CAPSTONE_VERDICTS = Object.freeze({
  esperar:{label:'Pausaste la compra',choice:'Esperar y verificar',detail:'Primero quieres resolver los pendientes antes de retomar el caso.'},
  renegociar:{label:'Decidiste renegociar',choice:'Revisar o renegociar el escenario',detail:'Quieres revisar el precio o las condiciones antes de comprometer dinero.'},
  'avance-condicionado':{label:'Seguiste evaluando',choice:'Seguir evaluando, sin comprometer dinero',detail:'Tu interés quedó sujeto a las verificaciones que registraste.'},
});
const CAPSTONE_PROPERTY = 'Apartamento de práctica · Unidad 402';
function capstoneVerdict(draft){
  return Object.hasOwn(CAPSTONE_VERDICTS,draft.decision)?CAPSTONE_VERDICTS[draft.decision]:null;
}
function capstoneComparable(){
  const {listing}=previsitRead();
  return listing && listing!=='caso'?PREVISIT_LISTINGS[listing]:null;
}
function capstoneDecisionSheet(draft={}){
  const result=capstoneVerdict(draft);
  const comparison=capstoneComparable();
  const {branch,reaction}=negotiationState();
  const chosen=(rows,id)=>rows.find(row=>row[0]===id);
  const criteria=[['Cómo comparaste',chosen(CAPSTONE_COMPARE,draft.comparables)],['Qué diste por comprobado',chosen(CAPSTONE_EVIDENCE,draft.evidencias)]];
  const figures=assessOlivoCapstone(draft).calculations;
  const displayLabels={reserva:'Faltante al cierre',base:'Margen mensual base',estres:'Margen en mes difícil'};
  return `<section class="capstone-sheet" aria-labelledby="capstone-sheet-title">
    <header><div><p>CIERRE DEL CASO · TU HOJA DE DECISIÓN</p><h3 id="capstone-sheet-title">${result?result.label:'Todavía no hay una decisión guardada'}</h3><span>${result?result.detail:'Guarda el borrador para ver aquí tu decisión y los datos que usaste.'}</span></div><span class="capstone-stamp">SIMULACIÓN</span></header>
    <div class="capstone-property"><strong>${CAPSTONE_PROPERTY}</strong><span>Precio pedido: $280.000.000 COP · 68 m² privados según la ficha del caso.</span>
    ${comparison?`<span>Referencia del módulo 2: ${esc(comparison.label)}, ${previsitMoney(comparison.price)} COP. Fue un comparable, no el inmueble de este cierre.</span>`:''}</div>
    <div class="capstone-sheet-figures">${figures.map(item=>{
      const value=capstoneCOP(draft[item.id]);
      return `<div><span>${displayLabels[item.id]}</span><strong>${value===null?'Sin registrar':previsitMoney(value)+' COP'}</strong>${value===null?'':`<small>${item.ok?'Coincide con el caso':'Valor ingresado · Revisa el cálculo'}</small>`}</div>`;
    }).join('')}</div>
    <dl class="capstone-choices">
      ${criteria.map(([label,row])=>`<div><dt>${label}</dt><dd>${row?esc(row[1]):'Sin registrar'}${row?`<small>${esc(row[2])}</small>`:''}</dd></div>`).join('')}
      <div><dt>Qué hiciste al negociar</dt><dd>${branch&&reaction?esc(branch.label+' → '+reaction[0]):'No hay una decisión guardada del ensayo del módulo 9.'}</dd></div>
      <div><dt>Por qué decidiste eso</dt><dd>${draft.razon?esc(draft.razon):'Sin registrar'}</dd></div>
      <div><dt>Qué harías antes de avanzar</dt><dd>${draft.condicion?esc(draft.condicion):'Sin registrar'}
      ${draft.responsable?`<small><strong>Quién y cuándo:</strong> ${esc(draft.responsable)}</small>`:''}
      ${draft.evidencia?`<small><strong>Con qué soporte:</strong> ${esc(draft.evidencia)}</small>`:''}</dd></div>
    </dl>
    <p class="capstone-sheet-note">Es el resultado de tu ejercicio. No hubo una compra, reserva ni pago real.</p>
    </section>`;
}
function olivoCapstoneMarkup(){
  const draft=academicEntry(10).draft, evidence=academicOlivoHandoff();
  const prior=Object.values(draft).some(Boolean);
  return `<section class="lesson-block academic-work" id="expediente-olivo" aria-labelledby="olivo-capstone-title">
    <p class="apartment-tour-index">PROYECTO FINAL · CASO FICTICIO EN COP</p><h2 id="olivo-capstone-title">Expediente de decisión: apartamento de práctica</h2><p>Este es el proyecto final, no una pregunta de la evaluación. Completa el caso ficticio y revisa tu borrador con los criterios. Puedes concluir que conviene esperar.</p>
    <details class="guided-visit-record"><summary>Retoma la evidencia del apartamento de práctica</summary><p>En este navegador: ${evidence.visit.length}/3 verificaciones de visita y ${evidence.documents.length}/3 discrepancias documentales revisadas. Son decisiones de práctica, no pruebas sobre un inmueble real. Puedes completar el proyecto aun sin fichas anteriores.</p><ul><li>El anuncio dice 78 m² sin indicar la base; el extracto didáctico dice 68 m² privados.</li><li>La reparación del piso fue informada; sigue pendiente de respaldo. El parqueadero se anuncia como privado; aún no se verificó qué derecho se incluye.</li></ul><p><a class="source-link" href="#leccion/6">Repasar visita</a> · <a class="source-link" href="#leccion/7">Repasar documentos</a></p></details>
    ${academicHandoffMarkup(10)}
    <div class="academic-evidence"><h3>De la negociación al expediente</h3><p>${esc(negotiationRecap())}</p><p><a class="source-link" href="#leccion/9">Volver al ensayo de negociación</a></p></div>
    <div class="academic-evidence"><h3>Ficha para hacer el cálculo</h3><p>Precio anunciado: $280 millones. Ahorros: $60 millones; inicial: $56 millones; cierre estimado: $8,4 millones; reserva mínima: $10 millones. El escenario simulado en pesos ($224 millones a 20 años y 12,5 % EA) toma una cuota de $2.440.916 sin seguros. Ingresos netos: $8 millones al mes; otros gastos y deudas: $3,2 millones; costos recurrentes de vivienda: $500.000, no duplicados en la cuota ni en otros gastos. En el escenario adverso los ingresos bajan a $7 millones y los costos de vivienda suben a $800.000; cuota y otros gastos permanecen iguales. Puedes redondear saldos al millar más cercano.</p>
    <p><strong>Anuncios de práctica:</strong> A: $270 millones / 68 m² privados; B: $287 millones / 70 m² privados; C: $260 millones / 65 m² privados; D: $275 millones / 70 m² sin tipo de área. La microzona e inclusiones deben poder confirmarse; son precios pedidos, no cierres ni avalúos.</p></div>
    <form id="olivo-capstone-form">
      ${CAPSTONE_FIELDS.map(field=>`<label class="academic-field"><span>${esc(field.label)}</span><input type="text" inputmode="${field.id==='estres'?'text':'numeric'}" autocomplete="off" name="${field.id}" maxlength="26" value="${esc(draft[field.id]||'')}" placeholder="${field.id==='estres'?'Ej. -250000':'Ej. 250000'}"><small>${esc(field.hint)}</small></label>`).join('')}
      ${capstoneSelect('comparables','Cómo comparar las alternativas',CAPSTONE_COMPARE,draft)}
      ${capstoneSelect('evidencias','Qué evidencia está confirmada dentro del caso',CAPSTONE_EVIDENCE,draft)}
      ${capstoneText('condicion','Condición que aclararías antes de firmar o pagar','¿Qué punto del caso dejarías expresamente pendiente?',draft)}
      ${capstoneText('responsable','Quién lo comprobaría y cuándo','Identifica un rol y un momento del proceso, sin nombres reales.',draft)}
      ${capstoneText('evidencia','Con qué evidencia y qué harías si no llega','Indica el documento o revisión y el siguiente paso si falta.',draft)}
      ${capstoneSelect('decision','Decisión provisional',[['esperar','Esperar y verificar'],['renegociar','Revisar o renegociar el escenario'],['avance-condicionado','Seguir evaluando, sin comprometer dinero']],draft)}
      ${capstoneText('razon','Razona tu decisión','Usa una cifra y al menos un dato pendiente. ¿Qué te haría reconsiderar?',draft)}
      <p class="tool-disclaimer">No ingreses datos ni documentos reales. Este borrador se guarda solo en este navegador; no forma parte de las calificaciones ni se envía a Mentor.</p>
      <button class="button button-primary button-small" type="submit">Revisar y guardar borrador</button>
    </form>
    <div data-capstone-sheet>${capstoneDecisionSheet(draft)}</div>
    <div data-capstone-feedback class="academic-feedback" role="status">${prior?capstoneReportMarkup(draft):''}</div>
    <form data-capstone-export><p>Descarga lo guardado como resumen del caso. El archivo excluye deliberadamente la identidad, las notas de texto libre y los datos del perfil.</p><button type="submit" class="button button-outline">Descargar resumen del expediente (.txt)</button><p data-export-status role="status"></p></form>
    <details class="guided-visit-record"><summary>Autoevaluar mi argumento con dos ejemplos</summary>
    <p><strong>Respuesta débil:</strong> «Esperaría porque todavía hay dudas». No distingue cuánto falta ni qué evidencia permitiría cambiar la decisión.</p>
    <p><strong>Respuesta razonada:</strong> «Esperaría: el margen mensual se estrecha de unos $1,86 millones a unos $559.000 en el escenario adverso, y faltan $14,4 millones al cierre si se protege la reserva. Pediría al profesional que revise el soporte del parqueadero y aclararía la reparación del piso antes de comprometer dinero. Volvería a calcular si cambia el precio o la financiación.»</p>
    <p><strong>Antes de cerrar:</strong></p><ol><li>¿Nombré una cifra y expliqué su efecto en la decisión?</li><li>¿Distinguí lo observado de lo pendiente de comprobar?</li><li>¿Dije quién lo verifica, con qué soporte y qué haré si no llega?</li></ol></details>
    </section>`;
}
function saveOlivoCapstone(form){
  const fields=['reserva','base','estres','comparables','evidencias','condicion','responsable','evidencia','decision','razon'];
  const data=new FormData(form);
  const draft=Object.fromEntries(fields.map(key=>[key,String(data.get(key)||'').trim().slice(0,ACADEMIC_DRAFT_LIMIT)]));
  academicEntry(10).draft=draft;
  const saved=saveAcademicLocal(), result=form.closest('#expediente-olivo')?.querySelector('[data-capstone-feedback]');
  const sheet=form.closest('#expediente-olivo')?.querySelector('[data-capstone-sheet]');
  if(sheet)sheet.innerHTML=capstoneDecisionSheet(draft);
  if(result)result.innerHTML=capstoneReportMarkup(draft)+(saved?'':'<p>No se pudo guardar el borrador fuera de esta sesión.</p>');
}
function capstoneExportText(draft,evidence){
  const titles={area:'Área por contrastar',luz:'Luz observada; falta comprobarla en otros horarios',piso:'Reparación informada, no confirmada',identidad:'Verificar la unidad y la matrícula',metraje:'Comparar 78 m² sin tipo con 68 m² privados',parqueadero:'Pedir soporte sobre el parqueadero'};
  const numeric=CAPSTONE_FIELDS.map(item=>{
    const value=capstoneCOP(draft[item.id]);
    return item.label+': '+(value===null?'Pendiente':new Intl.NumberFormat('es-CO').format(value)+' COP');
  });
  const verdict=capstoneVerdict(draft), comparison=capstoneComparable();
  const tracked=ids=>ids.map(id=>titles[id]).filter(Boolean).map(value=>'• '+value).join('\n')||'Sin verificaciones registradas.';
  const description=(rows,id)=>rows.find(([key])=>key===id)?.[1]||'Pendiente';
  return [
    'MENTOR INMOBILIARIO — EXPEDIENTE DE PRÁCTICA','Caso ficticio. No hubo una compra, reserva ni pago real.',
    'INMUEBLE DEL CASO',CAPSTONE_PROPERTY+' · $280.000.000 COP de precio pedido · 68 m² privados según la ficha ficticia.',
    ...(comparison?['REFERENCIA DEL MÓDULO 2',comparison.label+' · '+previsitMoney(comparison.price)+' COP de precio pedido. No es el inmueble del cierre.']:[]),
    'VISITA',tracked(evidence.visit),'DOCUMENTOS',tracked(evidence.documents),
    'NEGOCIACIÓN',negotiationRecap(),'PRESUPUESTO REGISTRADO',...numeric,
    'COMPARABLES',description(CAPSTONE_COMPARE,draft.comparables),
    'EVIDENCIA CONTRASTADA',description(CAPSTONE_EVIDENCE,draft.evidencias),
    'DECISIÓN PROVISIONAL',verdict?verdict.choice:'Pendiente',
    'AUTOEVALUACIÓN','¿Qué cifra respalda la decisión? ¿Qué evidencia falta? ¿Qué haría cambiar la decisión?',
    'Este archivo no incluye datos de cuenta, perfil ni respuestas escritas.',
  ].join('\n\n')+'\n';
}
function downloadCapstone(){
  const text=capstoneExportText(academicEntry(10).draft,academicOlivoHandoff());
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download='mentor-expediente-de-practica.txt';
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  const status=document.querySelector('[data-export-status]');
  if(status)status.textContent='Resumen descargado con los datos del caso guardados.';
}
function academicOfficialSourceMarkup(id){
  const sources=academicReviewFor(id)?.sources;
  if(!Array.isArray(sources)||!sources.length)return '';
  const valid=sources.filter(source=>source?.label && /^https:\/\//i.test(source.url||''));
  return valid.length?`<section class="lesson-block academic-references" aria-labelledby="academic-references-title"><h2 id="academic-references-title">Fuentes para esta lección</h2><ul>${valid.map(source=>`<li><a class="source-link" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)} ↗</a></li>`).join('')}</ul><p>Comprueba la vigencia y el alcance antes de usar esta información en un caso real.</p></section>`:'';
}
