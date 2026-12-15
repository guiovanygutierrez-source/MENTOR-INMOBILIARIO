/* Original diagram for Mi aprendizaje. It reflects practice, never grades. */
const ATLAS_STAGES = Object.freeze({
  anuncio:{module:2,number:'01',label:'Anuncio',x:29.3,y:50},
  presupuesto:{module:3,number:'02',label:'Presupuesto',x:49.2,y:59},
  visita:{module:6,number:'03',label:'Visita',x:72.7,y:64}
});

function atlasState() {
 const practice=previsitRead();
 const listing=practice.listing?PREVISIT_LISTINGS[practice.listing]:null;
 const budget=listing&&practice.reviewed?previsitBudget(listing,practice.month):null;
 const evidence=academicOlivoHandoff();
 const goal=PREVISIT_GOALS[practice.goal];
 return {
  selected:budget||evidence.visit.length?'visita':listing?'presupuesto':'anuncio',
  anuncio:{title:listing?listing.label:'Elige qué comparar',note:listing?`${previsitMoney(listing.price)} COP de precio pedido · ${listing.area} m² privados.`:'Compara anuncios que declaren el mismo tipo de área antes de escoger.',action:listing?'Ver mi elección':'Comparar anuncios'},
  presupuesto:{title:budget?`${previsitMoney(budget.savingsGap)} de faltante al cierre`:'Prueba el presupuesto',note:budget?`${previsitMoney(budget.monthlyBalance)} de margen en el mes ${practice.month==='adverso'?'difícil':'base'}. No compensa el faltante de cierre.`:'Lleva un anuncio al simulador y guarda la lectura del mes base o difícil.',action:'Ver el presupuesto'},
  visita:{title:evidence.visit.length===3?'Contrasta con los documentos':goal?goal[0]:'Verifica lo que el anuncio no prueba',note:evidence.visit.length===3?'Ya anotaste tres observaciones del apartamento de práctica.':goal?goal[1]:'Comprueba el área, la luz y el estado antes de decidir.',action:'Preparar la visita'},
 };
}
function atlasDetail(key, info) {
 const step=ATLAS_STAGES[key];
 const open=isUnlocked(step.module);
 return `<p class="atlas-detail-stamp">${step.number} / ${step.label}</p>
   <h3>${esc(info.title)}</h3><p>${esc(info.note)}</p>
   <a class="source-link atlas-detail-link" href="${open?`#leccion/${step.module}`:'#ruta'}">${open?info.action:`Ver módulo ${step.module} en la ruta`} <span aria-hidden="true">→</span></a>`;
}

function atlasDrawing() {
 // Axonometric projection, units fictitious and explicitly not to scale.
 const pr=([x,y,z=0])=>[287+x*.84-y*.67,154+x*.25+y*.39-z].map(n=>n.toFixed(1)).join(',');
 const shape=(coords,cls)=>`<polygon class="${cls}" points="${coords.map(pr).join(' ')}"/>`;
 const line=(coords,cls)=>`<polyline class="${cls}" points="${coords.map(pr).join(' ')}"/>`;
 const floor=(x1,y1,x2,y2,z,cls)=>shape([[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],cls);
 function mass(x,y,dx,dy,dz,z=0,style='std') {
  return shape([[x+dx,y,z],[x+dx,y+dy,z],[x+dx,y+dy,z+dz],[x+dx,y,z+dz]],`atlas-mass-r atlas-mass--${style}`)+
   shape([[x,y+dy,z],[x+dx,y+dy,z],[x+dx,y+dy,z+dz],[x,y+dy,z+dz]],`atlas-mass-l atlas-mass--${style}`)+
   floor(x,y,x+dx,y+dy,z+dz,`atlas-mass-t atlas-mass--${style}`);
 }
 const grid=Array.from({length:12},(_,i)=>line([[i*46,0],[i*46,296]],'atlas-grid-light')).join('')+
  Array.from({length:8},(_,i)=>line([[0,i*40],[550,i*40]],'atlas-grid-light')).join('');
 const windows=[187,261,335,409,483].map(x=>
   shape([[x,0,19],[x+68,0,19],[x+68,0,114],[x,0,114]],'atlas-glazing')+
   line([[x,0,76],[x+68,0,76]],'atlas-glazing-line')).join('');
 const slats=[16,32,48,64,80,96,112,128,144].map(x=>line([[x,0,0],[x,0,106]],'atlas-wall-slat')).join('');
 return `<svg class="atlas-illustration" viewBox="0 0 800 440" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id="atlas-floor-grad" x2="0" y2="1"><stop stop-color="#1e3643"/><stop offset="1" stop-color="#112330"/></linearGradient>
    <linearGradient id="atlas-wall-grad" x2="1" y2="1"><stop stop-color="#294358" stop-opacity=".87"/><stop offset="1" stop-color="#142735" stop-opacity=".35"/></linearGradient>
    <pattern id="atlas-grid-pattern" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#395363" stroke-width=".65"/></pattern>
    <radialGradient id="atlas-halo"><stop stop-color="#3b7180" stop-opacity=".43"/><stop offset="1" stop-color="#10202e" stop-opacity="0"/></radialGradient>
   </defs>
   <rect width="800" height="440" fill="url(#atlas-grid-pattern)" opacity=".36"/>
   <ellipse cx="409" cy="266" rx="385" ry="165" fill="url(#atlas-halo)"/>
   ${floor(-14,-10,566,310,-16,'atlas-base-shadow')}
   ${shape([[0,296,-13],[550,296,-13],[550,296,0],[0,296,0]],'atlas-floor-edge')}
   ${shape([[550,0,-13],[550,296,-13],[550,296,0],[550,0,0]],'atlas-floor-edge')}
   ${floor(0,0,550,296,0,'atlas-floor')}
   ${floor(0,0,172,296,1,'atlas-zone atlas-zone--anuncio')}
   ${floor(178,0,348,296,1,'atlas-zone atlas-zone--presupuesto')}
   ${floor(354,0,550,296,1,'atlas-zone atlas-zone--visita')}
   ${grid}
   ${shape([[0,0,0],[550,0,0],[550,0,123],[0,0,123]],'atlas-wall')}
   ${shape([[0,0,0],[0,232,0],[0,232,89],[0,0,123]],'atlas-wall')}
   ${windows}${slats}
   ${line([[0,0,123],[550,0,123]],'atlas-outline')}
   ${line([[0,232,89],[0,0,123]],'atlas-outline')}
   ${line([[174,0,0],[174,150,0]],'atlas-divider')}
   ${line([[350,0,0],[350,164,0]],'atlas-divider')}
   ${mass(24,35,108,76,18,0,'wood')}
   ${mass(47,49,55,37,6,18,'paper')}
   ${mass(52,51,55,37,3,24,'paper')}
   ${line([[65,61,28],[95,61,28],[95,76,28],[65,76,28],[65,61,28]],'atlas-ink')}
   ${line([[70,61,28],[70,70,28],[95,70,28]],'atlas-ink')}
   ${mass(190,30,127,77,15,0,'wood')}
   ${mass(210,46,17,21,22,15,'bars')}
   ${mass(242,46,17,21,36,15,'bars')}
   ${mass(276,46,17,21,51,15,'bars')}
   ${floor(373,70,526,194,1,'atlas-rug')}
   ${mass(398,37,128,44,24,0,'linen')}
   ${mass(398,36,128,11,23,24,'linen')}
   ${mass(398,47,16,34,14,24,'linen')}
   ${mass(509,47,17,34,14,24,'linen')}
   ${line([[442,49,25],[442,78,25]],'atlas-glazing-line')}
   ${line([[474,49,25],[474,78,25]],'atlas-glazing-line')}
   ${mass(427,116,63,34,15,0,'wood')}
   ${mass(447,123,17,11,4,15,'paper')}
   ${line([[-15,300],[550,308],[576,300]],'atlas-cote')}
   ${line([[565,0],[565,308]],'atlas-cote')}
   ${line([[99,197,32],[170,197,24],[258,153,21],[355,167,17],[452,128,31]],'atlas-route-trace')}
   <text x="32" y="34" class="atlas-svg-text">LÁMINA / 01</text><text x="767" y="419" text-anchor="end" class="atlas-svg-text">AXONOMETRÍA · NO A ESCALA</text>
 </svg>`;
}
function dashboardFieldNotes() {
 const map=atlasState(),current=map.selected;
 return `<section class="dossier-field-notes dossier-atlas" data-dossier-atlas data-atlas-current="${current}" aria-labelledby="dossier-notes-title">
   <div class="dossier-section-head"><div><p class="dossier-kicker">DECISIONES DE PRÁCTICA · CASO FICTICIO</p><h2 id="dossier-notes-title">Explora tu expediente</h2></div><p>Toca un punto del plano.</p></div>
   <div class="atlas-composition">
    <div class="atlas-art" role="group" aria-label="Plano interactivo de tres decisiones">${atlasDrawing()}
      ${Object.entries(ATLAS_STAGES).map(([key, step])=>`<button type="button" class="atlas-marker" data-atlas-key="${key}" aria-pressed="${key===current}" aria-controls="atlas-detail" style="--atlas-x:${step.x}%;--atlas-y:${step.y}%"><span>${step.number}</span><b>${step.label}</b></button>`).join('')}
    </div>
    <div class="atlas-sidebar"><div class="atlas-detail" id="atlas-detail" aria-live="polite">${atlasDetail(current,map[current])}</div><p class="atlas-footer-note">Plano ilustrativo, no a escala. Las decisiones de práctica quedan en este navegador.</p></div>
   </div>
 </section>`;
}
document.addEventListener('click',event=>{
 const button=event.target.closest?.('[data-atlas-key]');
 const root=button?.closest('[data-dossier-atlas]');
 if(!root)return;
 const key=button.dataset.atlasKey;
 if(!Object.hasOwn(ATLAS_STAGES,key)||root.dataset.atlasCurrent===key)return;
 const details=root.querySelector('#atlas-detail');
 if(!details)return;
 details.innerHTML=atlasDetail(key,atlasState()[key]);
 root.dataset.atlasCurrent=key;
 for(const point of root.querySelectorAll('[data-atlas-key]'))point.setAttribute('aria-pressed',String(point===button));
});
