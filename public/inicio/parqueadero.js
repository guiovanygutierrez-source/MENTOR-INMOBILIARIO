'use strict';

const PARKING_EVIDENCE = [
 {name:'Aviso del vendedor', title:'Lo que ofrece el vendedor', tag:'Anuncio de venta', guide:'Este aviso es lo que el vendedor promete. Fíjate si nombra un puesto específico o solo dice que hay uno incluido.', lines:[
  ['74 m² anunciados · Piso 4.','El metraje no identifica qué se incluye en la venta.'],
  ['Parqueadero incluido en el precio.','El aviso repite la promesa, pero no identifica el cupo ni demuestra que esté incluido.'],
  ['Visitas con cita previa.','Esta línea solo habla de cómo agendar una visita.']
 ]},
 {name:'Plano del sótano', title:'Dónde queda cada puesto', tag:'Mapa del primer sótano', guide:'P-18 es el número de un puesto. El plano te ayuda a encontrarlo en el edificio. Ahora pregúntate: ¿alguna línea dice que ese puesto se vende con el apartamento 402?', lines:[
  ['P-18: junto a la escalera norte.','El plano te dice dónde queda el P-18, al lado de la escalera. No dice si el vendedor te lo entrega al comprar el apartamento 402. Revisa otro documento.'],
  ['P-19: junto al cuarto técnico.','El plano ubica otro cupo. No demuestra qué incluye la venta.'],
  ['Franja rayada: circulación común.','La circulación no identifica ningún cupo incluido en la venta.']
 ]},
 {name:'Borrador de escritura', title:'Qué incluye la venta', tag:'Documento de práctica · Sin firmar', guide:'Este es un borrador: muestra lo que se quiere dejar por escrito. Busca una frase que nombre tanto el apartamento como el puesto de parqueo.', lines:[
  ['Unidad principal: apartamento 402.','Esta línea identifica el apartamento, pero no menciona el parqueadero.'],
  ['La venta del apto. 402 incluye el parqueadero privado P-18.','Encontraste el renglón: vincula el P-18 con la venta del apartamento 402. Es un borrador, no prueba definitiva. Pide la versión final y contrasta el número y su identificación con los documentos del inmueble.',true],
  ['Entrega del apartamento: por acordar.','La entrega no aclara si el parqueadero está incluido.']
 ]}
];

function parkingDocument(index) {
 const {title,tag,guide,lines}=PARKING_EVIDENCE[index];
 return `<div class="parking-paper-head"><p>${tag}</p><h3>${title}</h3></div>
 <p class="parking-guide"><strong>Antes de elegir</strong> <span>${guide}</span></p>
 <ol>${lines.map(([line],i)=>`<li><button type="button" data-parking-line="${i}" aria-pressed="false"><span class="parking-line-n" aria-hidden="true">0${i+1}</span><span>${line}</span></button></li>`).join('')}</ol>`;
}

function parkingChallenge() {
 return `<section class="parking-challenge" aria-labelledby="parking-heading">
  <details class="parking-lab">
   <summary>
    <svg class="parking-plan" viewBox="0 0 134 80" aria-hidden="true" focusable="false"><path d="M6 11H128V68H6Z" fill="none" stroke="currentColor" stroke-dasharray="3 3"/><path d="M15 23H49V60H15ZM51 23H84V60H51ZM86 23H119V60H86Z" fill="none" stroke="currentColor"/><path d="M51 23H84V60H51Z" fill="currentColor" opacity=".28"/><path d="M62 34h7a4 4 0 0 1 0 8h-7zm0 0v16" fill="none" stroke="#ffdbad" stroke-width="2" stroke-linecap="round"/></svg>
    <span><span class="parking-kicker">RETO OPCIONAL / CASO FICTICIO</span><strong id="parking-heading">¿El parqueadero está incluido?</strong></span>
    <span class="parking-summary-action"><span class="parking-show">Abrir reto</span><span class="parking-hide">Cerrar reto</span><span aria-hidden="true">↓</span></span>
   </summary>
   <div class="parking-body">
    <blockquote><span class="parking-kicker">ESTÁS EN LA VISITA</span><p>Estás visitando el apartamento 402. El vendedor baja contigo al sótano, señala el puesto P-18 y te dice: «Listo, este es el parqueadero que viene con el apartamento».</p></blockquote>
    <p class="parking-instruction"><strong>Tu tarea:</strong> comprueba lo que te dijo. Abre un documento, lee la pista y toca la frase que indique si te venden el P-18 junto con el apartamento 402.</p>
    <div class="parking-switch" role="group" aria-label="Documentos del caso">
     ${PARKING_EVIDENCE.map(({name},i)=>`<button type="button" aria-controls="parking-paper" aria-pressed="${i===0}" data-parking-doc="${i}"><span aria-hidden="true">0${i+1}</span>${name}</button>`).join('')}
    </div>
    <div class="parking-paper" id="parking-paper" data-document="0">${parkingDocument(0)}</div>
    <div class="parking-result" role="status" aria-live="polite" aria-atomic="true"></div>
    <p class="parking-foot">Documentos ficticios y simplificados. Puedes reintentar: no cuenta para tu nota ni tu avance.</p>
   </div>
  </details>
 </section>`;
}

if (typeof document !== 'undefined') {
 document.addEventListener('click',function handleParkingChallenge(event){
  const button=event.target.closest('[data-parking-doc], [data-parking-line]');
  if(!button)return;
  const section=button.closest('.parking-challenge');
  const paper=section.querySelector('.parking-paper');
  const result=section.querySelector('.parking-result');
  if(button.hasAttribute('data-parking-doc')){
   const index=Number(button.dataset.parkingDoc);
   for(const doc of section.querySelectorAll('[data-parking-doc]'))doc.setAttribute('aria-pressed',String(doc===button));
   paper.dataset.document=String(index);
   paper.innerHTML=parkingDocument(index);
   result.textContent='';
   delete result.dataset.outcome;
   return;
  }
  for(const line of paper.querySelectorAll('[data-parking-line]'))line.setAttribute('aria-pressed',String(line===button));
  const [,explanation,match]=PARKING_EVIDENCE[Number(paper.dataset.document)].lines[Number(button.dataset.parkingLine)];
  result.dataset.outcome=match?'match':'keep-looking';
  result.textContent=explanation;
 });
}
