'use strict';
const MENTOR_TOOL_STUDIOS = [
 {id:'compra',name:'Compra de vivienda',sub:'¿Me alcanza para comprar?',icon:'M9 19l15-12 15 12v19H9z M20 38V26h8v12'},
 {id:'creditos',name:'Compara créditos',sub:'Pon dos ofertas lado a lado.',icon:'M10 16h28M10 16l14-9 14 9M12 37h24M15 21v12m9-12v12m9-12v12'},
 {id:'propiedades',name:'Compara propiedades',sub:'Compara precios con la misma área.',icon:'M8 10h12v28H8z M28 10h12v28H28z M11 31h6m14-10h6m-6 10h6'},
 {id:'inversion',name:'Evalúa inversión',sub:'Explora cuánto dejaría un arriendo.',icon:'M9 8v30h31M15 29l8-9 7 4 9-13m-8 0h8v8'}
];
function mentorToolsStudio(active){
 return `<section class="tools-studio" aria-labelledby="tools-studio-title">
 <header><div><p class="ts-eyebrow"><span></span> MESA DE TRABAJO / 04 ESTACIONES</p>
 <h1 id="tools-studio-title">Herramientas de decisión</h1>
 <p>Antes de hacer una oferta, pon a prueba tus números.</p></div>
 <a href="#tool-content" data-tools-jump class="ts-jump">Ir al simulador <span aria-hidden="true">↓</span></a></header>
 <div class="ts-map tool-tabs" aria-label="Elige una herramienta" role="group">
 <svg class="ts-circuit" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 126h100l31-53h131l29 35h210l20-36h79 M0 160h100l22-20h100l30 25h204l36-36H600 M0 43h121l28 37h200l46-37h205"/><circle cx="292" cy="108" r="5"/><circle cx="131" cy="73" r="5"/><circle cx="421" cy="165" r="5"/></svg>
 ${MENTOR_TOOL_STUDIOS.map((tool,i)=>`<button type="button" class="tool-tab ts-tool ${active===tool.id?'active':''}" aria-pressed="${active===tool.id}" aria-controls="tool-content" data-tool="${tool.id}"><span class="ts-room"><span>0${i+1}</span>${active===tool.id?'<span class="ts-live">EN USO</span>':''}</span><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${tool.icon}"/></svg><strong>${tool.name}</strong><small>${tool.sub}</small></button>`).join('')}
 </div><footer>Estimaciones para practicar: no son ofertas bancarias, avalúos ni asesoría financiera.</footer>
 </section>`;
}
if(typeof document!=='undefined')document.addEventListener('click',event=>{
 const jump=event.target.closest('[data-tools-jump]');
 if(!jump)return;
 const target=document.getElementById('tool-content');
 if(!target)return;
 event.preventDefault();
 target.setAttribute('tabindex','-1');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start'});
});
