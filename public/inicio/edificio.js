'use strict';
const LEARNING_FLOORS=[
 {id:'01',name:'Elegir y presupuestar',first:1,last:5},
 {id:'02',name:'Visitar y verificar',first:6,last:7},
 {id:'03',name:'Negociar y decidir',first:8,last:10}
];
function buildingElevation(modules,nextId){
 const windows=modules.map((m,i)=>{
  const segment=172/modules.length,x=29+i*segment,w=segment-8;
  const type=m.completed?'lit':m.id===nextId&&m.available?'next':'dim';
  return `<rect data-building-window="${m.id}" class="build-window--${type}" x="${x}" y="34" width="${w}" height="25" rx="1"/><path class="build-mullion" d="M${x+w/2} 34v25 M${x} 48h${w}"/>`;
 }).join('');
 return `<svg aria-hidden="true" focusable="false" class="build-elevation" viewBox="0 0 255 82">
 <path class="build-wall" d="M17 15H210V74H17Z"/><path class="build-side" d="M210 15 239 3V62L210 74Z"/>
 <path class="build-slab" d="M11 16 37 4H240L216 16ZM11 74 216 74 244 61 242 66 214 79H11Z"/>
 <path class="build-detail" d="M127 7 113 14 M139 6 123 14 M152 6 137 14 M219 30 234 23 M219 43 234 36 M219 56 234 49 M17 25H210 M17 64H210 M24 28V61 M204 28V61"/>
 ${windows}<path class="build-axis" d="M2 24v42 M2 24h9 M2 66h9 M244 9h9 M244 55h9 M251 9v46"/></svg>`;
}
function learningBuilding({nextId,modules}){
 const floors=LEARNING_FLOORS.map(f=>({...f,modules:modules.filter(m=>m.id>=f.first&&m.id<=f.last)}));
 const current=floors.find(f=>nextId>=f.first&&nextId<=f.last)||floors[0];
 const done=modules.filter(m=>m.completed).length, finished=done===modules.length;
 return `<section class="dashboard-progress learning-building" aria-labelledby="building-title">
  <header class="building-header"><div><p class="building-label">LA RUTA EN TRES PISOS</p><h2 id="building-title">Tu avance</h2><span>Elige un piso para ver sus módulos.</span></div><div class="building-count"><strong aria-hidden="true">${done}<span> / ${modules.length}</span></strong><span>${done} de ${modules.length} módulos completados</span></div></header>
  <div class="building-grid">
   <div class="building-stack" role="group" aria-label="Pisos de tu ruta">
   ${[...floors].reverse().map(f=>`<button type="button" class="building-floor" data-building-floor="${f.id}" aria-controls="building-floor-${f.id}" aria-pressed="${f===current}">
    ${buildingElevation(f.modules,nextId)}
    <span class="building-floor-copy"><span class="building-label">PISO ${f.id}${!finished&&f===current?' · ESTÁS AQUÍ':''}</span><strong>${f.name}</strong><span>${f.modules.filter(m=>m.completed).length} de ${f.modules.length} completados</span></span>
    <svg class="build-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>
   </button>`).join('')}
   </div>
   <div class="building-panels">${floors.map(f=>`<section id="building-floor-${f.id}" class="building-panel" aria-labelledby="building-floor-title-${f.id}" ${f!==current?'hidden':''}>
    <p class="building-label">PISO ${f.id} / MÓDULOS ${f.first}–${f.last}</p>
    <h3 id="building-floor-title-${f.id}">${f.name}</h3>
    <ol start="${f.first}">${f.modules.map(m=>{
      const status=m.completed?'Completado':!m.available?'Bloqueado':m.id===nextId?'Siguiente paso':'Disponible';
      return `<li><span class="build-number" aria-hidden="true">${String(m.id).padStart(2,'0')}</span>
      ${m.available?`<a class="building-module-link" href="#leccion/${m.id}" aria-label="Módulo ${m.id}: ${m.title}. ${status}"><span>${m.title}</span><small>${status}</small></a>`:`<span class="building-module-locked"><span>${m.title}</span><small>${status}</small></span>`}</li>`;
     }).join('')}</ol></section>`).join('')}
    <a class="building-route" href="#ruta">Ver la ruta completa <span aria-hidden="true">→</span></a>
   </div>
  </div>
 </section>`;
}
if(typeof document!=='undefined'){
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-building-floor]');
  if(!button)return;
  const section=button.closest('.learning-building');
  for(const option of section.querySelectorAll('[data-building-floor]'))option.setAttribute('aria-pressed',String(option===button));
  for(const panel of section.querySelectorAll('.building-panel'))panel.hidden=panel.id!==button.getAttribute('aria-controls');
 });
}
