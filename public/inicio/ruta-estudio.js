'use strict';
const ROUTE_STUDIO_CHAPTERS=[
 {id:'preparar',n:'01',name:'Preparar la compra',from:1,to:5,copy:'Define lo que buscas, compara avisos y comprueba cuánto aguanta el presupuesto.'},
 {id:'verificar',n:'02',name:'Visitar y verificar',from:6,to:7,copy:'Recorre el apartamento, anota lo que observas y contrástalo con los documentos.'},
 {id:'decidir',n:'03',name:'Tomar una decisión',from:8,to:10,copy:'Pon tus números a prueba, negocia con evidencia y escribe tu decisión final.'}
];
const STUDY_MODULE_ACTIONS={
 1:'Define lo que buscas antes de salir a mirar inmuebles.',
 2:'Elige un anuncio y comprueba si su área se puede comparar.',
 3:'Prueba el presupuesto en un mes normal y en uno difícil.',
 4:'Distingue el estado del inmueble de la categoría que anuncia el vendedor.',
 5:'Compara qué pasaría si la ayuda se demora o no se confirma.',
 6:'Recorre el apartamento y registra lo que sí pudiste observar.',
 7:'Contrasta el anuncio con lo que dicen los documentos.',
 8:'Pon a prueba el escenario de inversión antes de sacar conclusiones.',
 9:'Ensaya una respuesta al vendedor y evalúa qué falta verificar.',
 10:'Cierra el caso: deja por escrito tu decisión, tus razones y tus condiciones.'
};
function routeStudioArt(){
 return `<svg class="route-studio-plan" viewBox="0 0 920 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
 <defs><pattern id="route-studio-grid" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" fill="none" stroke="#82a8c0" stroke-opacity=".18" stroke-width="1"/></pattern>
 <linearGradient id="route-studio-floor" x2="0" y2="1"><stop stop-color="#244757"/><stop offset="1" stop-color="#122a3b"/></linearGradient></defs>
 <path d="M0 0h920v300H0Z" fill="url(#route-studio-grid)"/>
 <g class="route-room route-room--preparar" data-route-drawing="preparar"><path d="m44 177 119-73 164 76-119 78Z" fill="url(#route-studio-floor)" stroke="#93b5c5"/><path d="M44 177v20l164 76v-15m0 15 119-78v-15M44 177v-55l119-73v55m0-55 70 33v39" fill="#1a3548" stroke="#91b8cd"/><path d="m81 171 74-46 88 42-72 47Zm19-4 54-32 47 21-54 33Z" fill="#2a4b58" stroke="#a1c4c8"/><path d="m208 212 35-21 15 7-35 21" fill="#f0bf83" opacity=".65"/></g>
 <g class="route-room route-room--verificar" data-route-drawing="verificar"><path d="m309 165 134-85 176 77-131 90Z" fill="url(#route-studio-floor)" stroke="#93b5c5"/><path d="M309 165v19l179 81v-18m0 18 131-90v-18M309 165v-56l134-85v56m0-56 86 38V116" fill="#1a3548" stroke="#91b8cd"/><path d="m357 156 70-45 108 49-71 47Z" fill="#1d3a4e" stroke="#a0c1cf"/><path d="m427 111 27 14v34m-96-6 71 33 78-52" fill="none" stroke="#80c7bf"/><path d="m500 198 36-24 14 7-36 25" fill="#f0bf83" opacity=".65"/></g>
 <g class="route-room route-room--decidir" data-route-drawing="decidir"><path d="m609 148 121-78 148 68-117 81Z" fill="url(#route-studio-floor)" stroke="#93b5c5"/><path d="M609 148v21l152 70v-20m0 20 117-80v-21M609 148V98l121-78v50m0-50 82 36v51" fill="#1a3548" stroke="#91b8cd"/><path d="m662 142 49-30 78 34-48 33Z" fill="#2b4c57" stroke="#a3c1cf"/><path d="m670 143 32-20 29 13-31 21Zm39 4 23-15 26 12-22 15Z" fill="#d8b18a" stroke="#f1cc9c"/></g>
 <path class="route-plan-thread" d="M36 231c78 45 151 18 217-18s100-27 164-21 129-11 177-40 86-10 140-7 108-25 147-45" fill="none" stroke="#edc195" stroke-width="2" stroke-dasharray="4 8" stroke-linecap="round"/>
 <path d="M16 271h76m-76-5v10m76-10v10M825 252h76m-76-5v10m76-10v10" fill="none" stroke="#a6bccc" stroke-opacity=".55"/>
 </svg>`;
}
function routeStudio(modules,nextId){
 const active=ROUTE_STUDIO_CHAPTERS.find(c=>nextId>=c.from&&nextId<=c.to)||ROUTE_STUDIO_CHAPTERS[0];
 const done=modules.filter(m=>m.complete).length;
 const counts=c=>modules.filter(m=>m.id>=c.from&&m.id<=c.to&&m.complete).length;
 return `<section class="route-studio" data-route-studio data-active-phase="${active.id}" aria-labelledby="route-studio-title">
  <header><div><p class="studio-signal">ATLAS DE APRENDIZAJE · COLOMBIA</p><h1 id="route-studio-title">Tu ruta de aprendizaje</h1><span>De la primera búsqueda a tu decisión final.</span></div><span class="route-studio-total"><strong>${done} / ${modules.length}</strong> módulos completados</span></header>
  <div class="route-studio-scene">${routeStudioArt()}<span class="route-scene-stamp">CORTE GENERAL / 01–03</span></div>
  <div class="route-studio-keys" role="group" aria-label="Etapas de la ruta">${ROUTE_STUDIO_CHAPTERS.map(c=>`<button type="button" data-route-phase="${c.id}" aria-pressed="${c===active}" aria-controls="route-studio-${c.id}"><span>${c.n}</span><strong>${c.name}</strong><small>${counts(c)} de ${c.to-c.from+1} completados</small></button>`).join('')}</div>
  <div class="route-studio-panels">${ROUTE_STUDIO_CHAPTERS.map(c=>{
   const inPhase=modules.filter(m=>m.id>=c.from&&m.id<=c.to);
   const first=inPhase.find(m=>!m.complete)||inPhase[0];
   return `<div id="route-studio-${c.id}" class="route-studio-stage" ${c!==active?'hidden':''}><p>${c.copy}</p><button class="button button-outline button-small" type="button" data-route-preview="${first.id}">${first.complete?'Repasar':'Ver'} módulo ${first.id} <span aria-hidden="true">→</span></button></div>`;
  }).join('')}</div>
 </section>`;
}
function lessonStudio({id,title,moduleTitle,duration,completed,practice}){
 const chapter=ROUTE_STUDIO_CHAPTERS.find(c=>id>=c.from&&id<=c.to);
 const routeTarget=id===10?'#expediente-olivo':id===6?'#visita-practica':id===7?'#documentos-olivo':practice?'#practica-academica':'#section-0';
 const routeLabel=id===10?'Abrir el proyecto final':id===6?'Ir a la visita':id===7?'Ir a los documentos':practice?'Ir a la práctica':'Empezar la lectura';
 return `<header class="lesson-studio lesson-studio--${chapter.id}">
  <div class="lesson-studio-copy"><p class="studio-signal"><a href="#ruta">RUTA DE APRENDIZAJE</a> / ETAPA ${chapter.n}</p>
  <p class="lesson-studio-meta">MÓDULO ${String(id).padStart(2,'0')} · ${moduleTitle}${duration?' · '+duration:''}${completed?' · COMPLETADO':''}</p>
  <h1>${title}</h1><p class="lesson-studio-promise">${STUDY_MODULE_ACTIONS[id]}</p>
  <a class="button button-primary button-small" href="${routeTarget}" ${routeTarget==='#section-0'?'data-studio-read':'data-scroll-academic'}>${routeLabel} <span aria-hidden="true">→</span></a>
  ${id===10?'<p class="lesson-studio-foot">La evaluación cuenta para tu avance. El expediente se revisa por separado.</p>':''}</div>
  <div class="lesson-studio-mark" aria-hidden="true"><i></i><strong>${String(id).padStart(2,'0')}</strong><span>${chapter.name}</span></div>
 </header>`;
}
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{
  const drawn=e.target.closest('[data-route-drawing]');
  const key=e.target.closest('[data-route-phase]')|| (drawn&&drawn.closest('[data-route-studio]')?.querySelector(`[data-route-phase='${drawn.dataset.routeDrawing}']`));
  if(key){
   const stage=key.closest('[data-route-studio]');
   stage.dataset.activePhase=key.dataset.routePhase;
   for(const b of stage.querySelectorAll('[data-route-phase]'))b.setAttribute('aria-pressed',String(b===key));
   for(const row of stage.querySelectorAll('.route-studio-stage'))row.hidden=row.id!==key.getAttribute('aria-controls');
  }
  const read=e.target.closest('[data-studio-read]');
  if(read&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
   const target=document.getElementById('section-0'),heading=target?.querySelector('h2');
   if(!heading)return;
   e.preventDefault();target.scrollIntoView({block:'start'});heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
 });
}
