'use strict';

function learningWalk({goal,nextId,nextTitle,finished,comparable}) {
 return `<section class="learning-walk" aria-labelledby="walk-title">
  <header class="walk-intro">
   <div><p class="walk-kicker">MENTOR INMOBILIARIO / MI APRENDIZAJE</p><h1 id="walk-title">Entra con ojo<br class="walk-title-break"> de comprador.</h1><p class="walk-goal">${goal}.</p></div>
   <div class="walk-next"><small>${finished?'RUTA COMPLETADA':'TU SIGUIENTE PASO'} · MÓDULO ${String(nextId).padStart(2,'0')}</small><strong>${nextTitle}</strong><a class="button button-primary" href="#leccion/${nextId}">${finished?'Revisar el módulo final':'Continuar mi ruta'} <span aria-hidden="true">→</span></a></div>
  </header>
  <div class="walk-track">
   <figure class="walk-camera">
    <picture class="walk-shot walk-shot--room"><source media="(max-width: 650px)" srcset="/inicio/sala-expediente-movil.webp"><img src="/inicio/sala-expediente.webp" alt="Sala luminosa del apartamento del caso ficticio." width="1200" height="800" decoding="async" fetchpriority="high"></picture>
    <img class="walk-shot walk-shot--door" src="/login/casa-entrada.webp" alt="" width="768" height="1024" decoding="async">
    <div class="walk-shade" aria-hidden="true"></div>
    <figcaption><span class="walk-location"><span class="walk-dot" aria-hidden="true"></span><span>01 · CASO FICTICIO</span></span><span class="walk-direction"><span class="walk-scroll-label">Desliza para entrar</span><span aria-hidden="true">↓</span></span></figcaption>
    <div class="walk-meter" aria-hidden="true"><i></i></div>
   </figure>
  </div>
  <div class="walk-exercise">
   <div class="walk-sign"><p class="walk-kicker">02 / EL ANUNCIO</p><strong>78 <span>m²</span></strong><p>Es lo único que aclara el anuncio sobre el metraje.</p></div>
   <div class="walk-question">
    <p class="walk-kicker">TU PRIMERA DECISIÓN</p><h2>¿Qué harías antes de comparar el precio por metro cuadrado?</h2>
    <div class="walk-choices" role="group" aria-label="Elige qué harías">
     <button type="button" data-walk-answer="compare" aria-controls="walk-feedback" aria-pressed="false">Comparar usando los 78 m² <span aria-hidden="true">↗</span></button>
     <button type="button" data-walk-answer="verify" aria-controls="walk-feedback" aria-pressed="false">Preguntar qué tipo de área es <span aria-hidden="true">↗</span></button>
    </div>
    <div class="walk-feedback" id="walk-feedback" hidden>
     <p data-walk-feedback role="status"></p>
     <div class="walk-diagram">
      <svg viewBox="0 0 200 100" aria-hidden="true" focusable="false"><path d="M14 12H187V87H14Z" fill="none" stroke="#d3a77b" stroke-width="2" stroke-dasharray="4 4"/><path d="M21 19H180V80H21Z" fill="#83d5cb36" stroke="#89ded3" stroke-width="2"/><path d="M21 55H86V19 M86 63V80 M129 19V55H180" fill="none" stroke="#89ded3" stroke-width="1.5"/><path d="M29 10V6M14 6H186M172 10V6" stroke="#d3a77b" stroke-width="1"/></svg>
      <div><span><i></i>Área privada</span><span><i></i>Contorno construido</span><small>Esquema ilustrativo, no a escala.</small></div>
     </div>
     <a href="${comparable?'#leccion/2':'#ruta'}" class="walk-module">${comparable?'Practicar con más anuncios en el módulo 2':'Ver el módulo 2 en tu ruta'} <span aria-hidden="true">→</span></a>
    </div>
   </div>
  </div>
 </section>`;
}

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
 let queued = false;
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
 function move() {
  queued=false;
  const track=document.querySelector('.walk-track');
  if (!track || reduced.matches) return;
  const frame=track.querySelector('.walk-camera');
  const box=track.getBoundingClientRect(), inset=parseFloat(getComputedStyle(frame).top)||0;
  const t=Math.max(0,Math.min(1,(inset-box.top)/Math.max(1,box.height-frame.offsetHeight)));
  const easing=t*t*(3-2*t);
  frame.style.setProperty('--walk-in',String(1.06-.06*easing));
  frame.style.setProperty('--walk-door-scale',String(1+0.52*easing));
  frame.style.setProperty('--walk-door-x',(-21*easing)+'%');
  frame.style.setProperty('--walk-door-alpha',String(1-Math.min(1,easing*1.35)));
  frame.style.setProperty('--walk-progress',(t*100)+'%');
  const label=frame.querySelector('.walk-scroll-label');
  const next=t>.88?'Ya estás en la sala':'Desliza para entrar';
  if(label.textContent!==next)label.textContent=next;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(move);}}
 document.addEventListener('scroll',schedule,{passive:true,capture:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('hashchange',schedule);
 reduced.addEventListener?.('change',schedule);
 document.addEventListener('DOMContentLoaded',()=>{
  const area=document.querySelector('#page-content');
  if(area)new MutationObserver(schedule).observe(area,{childList:true});
  schedule();
 });
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-walk-answer]');
  if(!button)return;
  const section=button.closest('.walk-question');
  const picks=section.querySelectorAll('[data-walk-answer]');
  for(const pick of picks)pick.setAttribute('aria-pressed',String(pick===button));
  section.querySelector('.walk-feedback').hidden=false;
  const message=button.dataset.walkAnswer==='verify'?'Ese es el dato que falta. Pide el área privada y el documento que la respalda.':'Con ese dato todavía no puedes comparar bien. Los 78 m² podrían referirse a distintos tipos de área.';
  requestAnimationFrame(()=>{
   section.querySelector('[data-walk-feedback]').textContent=message+' Para comparar, usa el mismo tipo de área en ambos anuncios.';
  });
 });
}
