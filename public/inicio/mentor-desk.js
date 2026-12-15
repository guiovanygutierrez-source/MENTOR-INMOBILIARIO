'use strict';
const MENTOR_DESK_ANGLES = [
 ['compra','El inmueble','¿Qué verificarías antes de comprar una vivienda usada en Colombia?'],
 ['cuota','El presupuesto','¿Cómo sé si una cuota me queda grande? Dame un ejemplo con cifras ficticias.'],
 ['anticipo','Los documentos','¿Qué documentos debería contrastar antes de separar una vivienda?'],
 ['inversion','La inversión','¿Qué supuestos conviene poner a prueba antes de comprar para arrendar?']
];
function mentorDeskMarkup(){
 return `<section class="mentor-desk" aria-labelledby="mentor-desk-title">
  <div class="mentor-desk-copy"><p class="mentor-desk-index">MENTOR INMOBILIARIO / MESA DE CONSULTA</p>
  <h1 id="mentor-desk-title">Una decisión.<br>Cuatro ángulos.</h1>
  <p>Elige por dónde mirar tu caso. La pregunta queda en el chat para que la revises antes de enviarla.</p></div>
  <figure class="mentor-desk-plan">
  <svg viewBox="0 0 462 244" preserveAspectRatio="none" aria-hidden="true" focusable="false">
   <path class="desk-paper" d="M41 40h371l26 29v151H41z"/>
   <path class="desk-paper-fold" d="M412 40v29h26"/>
   <path class="desk-wall" d="M66 60H206v62h51V60h129v124H66zM66 127h98v57m52 0v-43h40v43m45 0v-59h85"/>
   <path class="desk-dimension" d="M65 25v10m0-5h322m0-5v10M25 58h12m-6 0v126m-6 0h12M65 206h321"/>
   <path class="desk-swing" d="M166 128a40 40 0 0 1 40 40m94-43a32 32 0 0 1 32 32"/>
   <circle class="desk-rose" cx="232" cy="124" r="16"/><path class="desk-axis" d="M222 124h20m-10-10v20"/>
  </svg>
  <div class="mentor-desk-points" role="group" aria-label="Ángulos para tu consulta">${MENTOR_DESK_ANGLES.map(([id,title,question],i)=>`<button type="button" data-desk-topic="${question}" class="desk-topic desk-topic--${id}" aria-controls="mentor-input"><span aria-hidden="true">0${i+1}</span>${title}</button>`).join('')}</div>
  <figcaption>PLANO DE CONSULTA <span aria-hidden="true">·</span> ELIGE TU PUNTO DE PARTIDA</figcaption>
  </figure>
  <p class="sr-only" id="desk-status" role="status"></p>
 </section>`;
}
if(typeof document!=='undefined'){
 document.addEventListener('click',event=>{
  const topic=event.target.closest?.('[data-desk-topic]');
  if(!topic)return;
  const existing=document.querySelector('#mentor-input');
  if(!existing)return;
  const question=topic.dataset.deskTopic;
  if(!existing.value.trim())existing.value=question;
  else if(!existing.value.includes(question))existing.value=existing.value.trimEnd()+'\n\n'+question;
  const status=document.querySelector('#desk-status');
  if(status)status.textContent='Pregunta preparada para revisar; no se ha enviado.';
  existing.focus();
  existing.setSelectionRange(existing.value.length,existing.value.length);
 });
}
