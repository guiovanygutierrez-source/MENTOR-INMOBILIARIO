'use strict';
let glossaryAtlasTopic='';
function glossaryAtlas(){
 const groups=[['Mercado','¿Qué estoy comparando?',29,24],['Vivienda','¿Qué clase de vivienda es?',72,21],['Financiero','¿Cuánto puedo pagar?',23,55],['Jurídico','¿Qué puedo comprobar?',77,53],['Adquisición','¿Qué pasa al separar?',31,83],['Inversión','¿Qué me dejaría al mes?',71,83]];
 return `<section class="gloss-atlas" aria-labelledby="gloss-atlas-title">
 <header><p class="gloss-stamp">Glosario inmobiliario · Colombia</p><h1 id="gloss-atlas-title">El mapa de<br> las palabras.</h1><p>Explora los términos de una compra como explorarías un plano: elige una zona o busca una palabra.</p><button type="button" class="gloss-atlas-reset" data-gloss-topic="" aria-pressed="${!glossaryAtlasTopic}">Ver todos los temas</button></header>
 <div class="gloss-map" role="group" aria-label="Temas del glosario">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M29 24L72 21L77 53L71 83L31 83L23 55Z M29 24L71 83 M72 21L31 83 M23 55L77 53"/><ellipse cx="50" cy="52" rx="14" ry="24"/><ellipse cx="50" cy="52" rx="33" ry="39"/></svg>
 ${groups.map(([topic,prompt,x,y],i)=>`<button type="button" class="gloss-node" data-gloss-topic="${topic}" aria-pressed="${glossaryAtlasTopic===topic}" aria-controls="glossary-entries" style="--gx:${x}%;--gy:${y}%"><span aria-hidden="true">0${i+1}</span>${topic}<span class="gloss-node-prompt">${prompt}</span></button>`).join('')}
 </div><p class="gloss-map-status" role="status" data-gloss-status>${glossaryAtlasTopic?('Tema: '+glossaryAtlasTopic):'Explorando todos los temas'}</p></section>`;
}
function changeGlossaryAtlasTopic(event){
 const button=event.target.closest?.('[data-gloss-topic]');
 if(!button)return;
 const atlas=button.closest('.gloss-atlas');
 const entries=document.getElementById('glossary-entries');
 const search=document.getElementById('glossary-search');
 if(!atlas||!entries)return;
 glossaryAtlasTopic=button.dataset.glossTopic;
 const matches=glossaryMatches(search?.value||'');
 entries.innerHTML=glossaryCards(matches);
 atlas.querySelectorAll('[data-gloss-topic]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
 atlas.querySelector('[data-gloss-status]').textContent=glossaryAtlasTopic?'Tema: '+glossaryAtlasTopic:'Explorando todos los temas';
}
if(typeof document!=='undefined')document.addEventListener('click',changeGlossaryAtlasTopic);
