'use strict';

// Coordinates are x, height, depth. Orthographic projection of a small 3D scene;
// the fictional room is schematic, not a measured plan.
const BUY3_TONES={
 slab:['#a6a59a','#5d747f','#4c636e'],hall:['#b9b9ac','#73868a','#64747f'],
 oak:['#ab8062','#6e5148','#84604c'],floor:['#d0b08d','#8f6b55','#a0785b'],
 deep:['#456577','#2b4353','#365568'],wall:['#c4d6d9','#6c9bab','#84aeb8'],
 glass:['#a6e0dc','#427e88','#57939c'],linen:['#d8d5c6','#999f96','#b4b5a8'],
 cloth:['#777c65','#4f5c4e','#6b735d'],navy:['#496978','#314b5a','#3e5965'],
 brass:['#f0c493','#ab7a5d','#c59370'],plant:['#6e9b79','#3e6658','#4d755e'],
 counter:['#e3d7c4','#bdafa0','#c8b9a5'],
};
const BUY3_MODEL=[
 // slab and room finishes
 [-4.30,-.24,-2.9,8.6,.24,5.8,'slab',-3],
 [-4.24,0,-2.84,4.9,.035,3.62,'floor',-2], [.73,0,-2.84,3.51,.035,2.76,'floor',-2],
 [.73,0,.10,3.51,.035,2.73,'hall',-2], [-4.24,0,.82,4.90,.035,2.01,'hall',-2],
 // walls and low exposed edges, divide rooms without hiding them
 [-4.27,.04,-2.87,8.52,.86,.13,'wall'],[-4.27,.04,-2.72,.13,.76,3.55,'wall'],
 [4.12,.04,-2.72,.13,.58,5.5,'wall'],[-4.27,.04,2.70,2.65,.26,.13,'deep'],
 [1.90,.04,2.70,2.33,.24,.13,'deep'],[.54,.04,-2.70,.16,.56,1.42,'wall'],
 [.54,.04,-.06,3.57,.54,.15,'wall'],[-4.11,.04,.79,1.90,.38,.11,'wall'],
 // continuous window bench and glass panels facing street: no wall taller than the furniture
 [-3.95,.07,-2.66,3.82,.18,.28,'deep'],
 ...Array.from({length:4},(_,i)=>[-3.91+i*.94,.22,-2.63,.86,.36,.055,'glass']),
 // living room: rug, low couch with back & arms, cushions, coffee table
 [-3.66,.045,-1.98,2.57,.018,2.09,'linen',-1],
 [-3.81,.06,-1.41,1.09,.37,1.8,'cloth'],[-3.89,.41,-1.43,.23,.40,1.83,'cloth'],
 [-3.69,.34,-1.34,.89,.14,.77,'cloth'],[-3.69,.34,-.47,.89,.14,.77,'cloth'],
 [-3.82,.38,-1.46,1.09,.21,.18,'cloth'],[-3.82,.38,.23,1.09,.21,.18,'cloth'],
 [-3.67,.49,-1.27,.24,.22,.37,'linen'],[-3.66,.48,-.25,.25,.20,.36,'brass'],
 [-2.31,.06,-1.33,1.0,.19,.70,'oak'],[-2.39,.25,-1.40,1.16,.09,.84,'oak'],
 [-2.11,.34,-1.15,.31,.042,.26,'counter'],[-1.70,.34,-.98,.18,.04,.14,'brass'],
 // kitchen and open dining
 [-4.08,.06,1.90,3.18,.67,.66,'oak'],[-4.08,.73,1.89,3.22,.08,.69,'counter'],
 [-3.98,.81,2.11,.47,.024,.29,'navy'],[-2.72,.81,2.09,.57,.03,.35,'navy'],
 [-1.70,.06,1.21,1.26,.45,.78,'oak'],[-1.81,.51,1.10,1.46,.09,.99,'counter'],
 [-1.63,.06,.80,.35,.29,.29,'navy'],[-.83,.06,.80,.35,.29,.29,'navy'],
 // bedroom: bed, linen, blanket, two bedside tables
 [1.06,.045,-2.30,2.58,.018,1.71,'linen',-1],
 [1.43,.07,-2.24,2.12,.31,1.23,'oak'],[1.49,.38,-2.18,1.91,.20,1.11,'linen'],
 [1.45,.34,-2.35,2.10,.44,.17,'oak'],
 [1.63,.58,-2.10,.61,.09,.33,'counter'],[2.60,.58,-2.10,.61,.09,.33,'counter'],
 [1.50,.58,-1.59,1.88,.060,.47,'navy'],
 [3.56,.06,-2.19,.39,.46,.39,'oak'],[3.62,.52,-2.13,.22,.16,.22,'brass'],
 // service room and one work surface
 [3.20,.06,.42,.83,.38,2.0,'deep'],[3.18,.44,.40,.87,.08,2.05,'counter'],
 [3.35,.52,.72,.50,.035,.47,'navy'],[3.31,.52,1.49,.60,.045,.45,'glass'],
 [.94,.06,1.52,.68,.33,.73,'oak'],[.88,.39,1.46,.82,.07,.82,'oak'],
 // potted plants in the living room and near entrance
 [-3.90,.06,-2.49,.43,.28,.41,'oak'],[-3.88,.34,-2.47,.38,.38,.37,'plant'],
 [1.76,.06,2.22,.43,.30,.41,'oak'],[1.79,.36,2.25,.36,.39,.34,'plant'],
];
function buy3Projection(yaw,pitch){
 const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch),scale=43;
 return ([x,y,z])=>{
  const depth=s*x+c*z;
  return [300+scale*(c*x-s*z),177+scale*(p*depth-q*y),q*depth+p*y];
 };
}
function buy3ModelMarkup(yaw=.61,pitch=.56){
 const project=buy3Projection(yaw,pitch),faces=[];
 for(const [x,y,z,w,h,d,tone,layer=0] of BUY3_MODEL){
  const X=x+w,Y=y+h,Z=z+d,[top,front,side]=BUY3_TONES[tone];
  const add=(pts,fill)=>{
   const projected=pts.map(project);
   faces.push({polygon:projected.map(([a,b])=>a.toFixed(1)+','+b.toFixed(1)).join(' '),fill,depth:projected.reduce((n,p)=>n+p[2],0)/4,layer});
  };
  add([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],top);
  if(layer>=-3)add([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],front);
  const k=yaw>=0?X:x;
  add([[k,y,z],[k,y,Z],[k,Y,Z],[k,Y,z]],side);
 }
 return faces.sort((a,b)=>a.layer-b.layer||a.depth-b.depth).map(f=>`<polygon points="${f.polygon}" fill="${f.fill}" stroke="#1a2d37" stroke-opacity=".39" stroke-width=".7" stroke-linejoin="round"/>`).join('');
}
const BUY3_INITIAL_PRICE=280;
function buy3Result(millions,month){
 const safe=Number.isFinite(Number(millions))?Number(millions):BUY3_INITIAL_PRICE;
 const price=Math.max(220,Math.min(360,Math.round(safe)))*1000000;
 const base=previsitBudget({price},'base'), hard=previsitBudget({price},'adverso');
 return {price,priceM:price/1000000,initial:price*.20,close:base.closingCosts,reserve:PREVISIT_BUDGET.reserve,savings:PREVISIT_BUDGET.savings,gap:base.savingsGap,base:base.monthlyBalance,hard:hard.monthlyBalance,margin:month==='adverso'?hard.monthlyBalance:base.monthlyBalance};
}
function buy3Money(value){return (value<0?'−':'')+previsitMoney(Math.abs(value));}
function buy3Closing(v){
 const max=92000000, rows=[['Cuota inicial',v.initial,'initial'],['Gastos de cierre',v.close,'close'],['Reserva que conservas',v.reserve,'reserve']];
 return `<div class="buy3-rail" aria-hidden="true">${rows.map(row=>`<i class="buy3-segment--${row[2]}" style="--segment:${100*row[1]/max}%"></i>`).join('')}<b style="--savings:${100*v.savings/max}%"></b></div>
  <p class="buy3-rail-note">La línea vertical marca los ahorros del caso: ${buy3Money(v.savings)}.</p>
  <dl>${rows.map(row=>`<div><dt><i class="buy3-segment--${row[2]}" aria-hidden="true"></i>${row[0]}</dt><dd>${buy3Money(row[1])}</dd></div>`).join('')}</dl>`;
}
function buy3Monthly(v,month){
 return [['base','Mes base',v.base],['adverso','Mes difícil',v.hard]].map(([key,label,n])=>`<div class="buy3-month-line ${key===month?'is-viewed':''}"><span>${label}</span><div class="buy3-month-track" aria-hidden="true"><i class="${n<0?'is-negative':''}" style="--balance:${Math.min(100,Math.abs(n)/30000)}%"></i></div><strong>${buy3Money(n)}</strong></div>`).join('');
}
function buyingStudioMarkup(){
 const v=buy3Result(BUY3_INITIAL_PRICE,'base');
 return `<section class="buy3" aria-labelledby="buy3-title">
  <header class="buy3-head"><div><p class="buy3-index">LABORATORIO DE COMPRA / CASO FICTICIO</p><h2 id="buy3-title">Mueve el precio.<br>Mira qué cambia.</h2><p>Explora el apartamento y pon a prueba el mismo caso sin tocar tus cifras.</p></div><button class="buy3-jump" type="button" data-buy3-normal>Ir a la calculadora normal <span aria-hidden="true">↓</span></button></header>
  <div class="buy3-grid">
   <div class="buy3-model-card">
    <div class="buy3-model-head"><span>01 / APARTAMENTO DE PRÁCTICA</span><span data-buy3-camera-label>VISTA GENERAL</span></div>
    <div class="buy3-view-choice" role="group" aria-label="Vistas del apartamento">
      <button type="button" data-buy3-view="orbit" aria-pressed="true">Maqueta 3D</button>
      <button type="button" data-buy3-view="plan" aria-pressed="false">Plano 2D</button>
      <button type="button" data-buy3-view="reference" aria-pressed="false">Interior de referencia</button>
    </div>
    <div class="buy3-model" data-buy3-model data-view="orbit" data-gpu="loading" aria-label="Visor del apartamento de práctica">
     <svg class="buy3-plan-view" viewBox="0 0 600 345" aria-hidden="true" focusable="false">
      <defs><pattern id="buy3-gridpaper" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" fill="none" stroke="#78a5b7" stroke-opacity=".19" stroke-width="1"/></pattern></defs>
      <path d="M0 0h600v345H0Z" fill="url(#buy3-gridpaper)"/>
      <g transform="translate(0 3)">${buy3ModelMarkup(0,1.56)}</g>
      <path d="m109 55v-12m0 6h383m0-6v12M519 67h13m-7 0v231m-6 0h13" fill="none" stroke="#a9becc" stroke-opacity=".68"/>
     </svg>
     <div class="buy3-depth-render" data-buy3-render></div>
     <picture class="buy3-reference-view"><source media="(max-width: 650px)" data-srcset="/inicio/sala-expediente-movil.webp"><img data-buy3-reference-img alt="Referencia ilustrativa: sala de un apartamento con grandes ventanales y mobiliario cálido." width="1200" height="800" decoding="async"></picture>
    </div>
    <div class="buy3-model-tools"><div role="group" aria-label="Girar la maqueta"><button type="button" data-buy3-turn="-1" disabled aria-label="Girar a la izquierda">↶</button><button type="button" data-buy3-turn="1" disabled aria-label="Girar a la derecha">↷</button><button type="button" data-buy3-turn="0" disabled>Centrar vista</button></div><label><input type="checkbox" data-buy3-still> Sin animación</label></div>
    <p class="buy3-model-caption" data-buy3-render-status role="status">Preparando la vista 3D…</p><p class="buy3-model-caption">El plano y la imagen son ilustrativos. No corresponden a un plano medido.</p>
   </div>
   <div class="buy3-panel">
    <p class="buy3-index">02 / PRUEBA EL PRESUPUESTO</p>
    <p class="buy3-panel-intro">No es lo mismo cubrir los gastos para comprar que poder pagar cada mes.</p>
    <button type="button" aria-expanded="false" aria-controls="buy3-budget" data-buy3-open class="button button-primary">Ver presupuesto <span aria-hidden="true">→</span></button>
    <div class="buy3-budget" id="buy3-budget" hidden>
     <div class="buy3-price"><label for="buy3-price">Precio ficticio</label><output for="buy3-price" data-buy3-price-out>${buy3Money(v.price)} COP</output></div>
     <input id="buy3-price" data-buy3-price type="range" min="220" max="360" step="1" value="${v.priceM}" aria-valuetext="${v.priceM} millones de pesos colombianos">
     <p class="buy3-scale"><span>$220 M</span><span>$360 M</span></p>
     <section class="buy3-result buy3-result--closing" aria-labelledby="buy3-close-title"><p id="buy3-close-title">Para cerrar sin tocar la reserva</p><strong data-buy3-gap>${buy3Money(v.gap)}</strong><small data-buy3-gap-label>Faltante al cierre</small><div data-buy3-closing>${buy3Closing(v)}</div></section>
     <section class="buy3-result" aria-labelledby="buy3-month-title"><p id="buy3-month-title">Lo que queda después de pagar el mes</p>
      <div class="buy3-month-switch" role="group" aria-label="Escenario mensual"><button type="button" data-buy3-month="base" aria-pressed="true">Mes base</button><button type="button" data-buy3-month="adverso" aria-pressed="false">Mes difícil</button></div>
      <strong data-buy3-margin>${buy3Money(v.margin)}</strong><div data-buy3-monthly>${buy3Monthly(v,'base')}</div>
      <small data-buy3-assumptions>Ingreso $8 M; costos de vivienda $500.000, además de la cuota.</small>
     </section>
     <details class="buy3-assumptions"><summary>Ver todos los supuestos del caso</summary><p>Ahorros $60 M, reserva $10 M, inicial del 20 % y gastos de cierre del 3 %. Crédito en pesos a veinte años al 12,5 % EA, sin seguros. Otros gastos y deudas de $3,2 M. El mes base supone $8 M de ingreso y $500.000 de costos de vivienda; el difícil $7 M y $800.000, además de la cuota.</p></details>
     <p class="sr-only" role="status" data-buy3-status></p>
    </div>
    <p class="buy3-disclaimer">Solo práctica. No guarda datos ni cambia la calculadora, tus fichas o tu avance.</p>
   </div>
  </div>
 </section>`;
}

if(typeof document!=='undefined'&&typeof window?.matchMedia==='function'){
 const buy3States=new WeakMap(), reducedBuy3=window.matchMedia('(prefers-reduced-motion: reduce)');
 function buy3State(root){
  if(!buy3States.has(root)){
   buy3States.set(root,{yaw:.61,pitch:.56,desiredYaw:.61,desiredPitch:.56,month:'base',drag:null,raf:0,still:reducedBuy3.matches});
   buy3States.get(root).still=root.querySelector('[data-buy3-still]').checked||reducedBuy3.matches;
  }
  return buy3States.get(root);
 }
 function buy3Camera(root,state,immediate=false){
  if(state.raf)cancelAnimationFrame(state.raf);
  const model=root.querySelector('[data-buy3-model]');
  const frame=()=>{
   if(!root.isConnected)return;
   const y=state.desiredYaw-state.yaw,p=state.desiredPitch-state.pitch;
   const end=immediate||state.still||reducedBuy3.matches||Math.abs(y)+Math.abs(p)<.003;
   state.yaw=end?state.desiredYaw:state.yaw+y*.19;
   state.pitch=end?state.desiredPitch:state.pitch+p*.19;
   model.dataset.yaw=String(state.yaw);model.dataset.pitch=String(state.pitch);
   if(model.dataset.gpu==='ready')model.dispatchEvent(new CustomEvent('buy3:view',{detail:{yaw:state.yaw,pitch:state.pitch}}));
   state.raf=end?0:requestAnimationFrame(frame);
  };
  frame();
 }
 function buy3Update(root,state,announce){
  const input=root.querySelector('[data-buy3-price]'),v=buy3Result(input.value,state.month);
  input.setAttribute('aria-valuetext',`${v.priceM} millones de pesos colombianos`);
  root.querySelector('[data-buy3-price-out]').textContent=buy3Money(v.price)+' COP';
  root.querySelector('[data-buy3-gap]').textContent=buy3Money(v.gap);
  root.querySelector('[data-buy3-gap-label]').textContent=v.gap?'Faltante al cierre':'El ejemplo cubre cierre y reserva';
  const rows=[v.initial,v.close,v.reserve];
  root.querySelectorAll('[data-buy3-closing] .buy3-rail i').forEach((e,i)=>e.style.setProperty('--segment',100*rows[i]/92000000+'%'));
  root.querySelectorAll('[data-buy3-closing] dd').forEach((e,i)=>{e.textContent=buy3Money(rows[i]);});
  root.querySelector('[data-buy3-margin]').textContent=buy3Money(v.margin);
  root.querySelector('[data-buy3-margin]').classList.toggle('is-negative',v.margin<0);
  root.querySelectorAll('.buy3-month-line').forEach((row,i)=>{
   const n=i===0?v.base:v.hard;
   row.classList.toggle('is-viewed',i===(state.month==='base'?0:1));
   const bar=row.querySelector('i');bar.classList.toggle('is-negative',n<0);bar.style.setProperty('--balance',Math.min(100,Math.abs(n)/30000)+'%');
   row.querySelector('strong').textContent=buy3Money(n);
  });
  root.querySelector('[data-buy3-assumptions]').textContent=state.month==='base'?'Ingreso $8 M; costos de vivienda $500.000, además de la cuota.':'Ingreso $7 M; costos de vivienda $800.000, además de la cuota.';
  if(announce)root.querySelector('[data-buy3-status]').textContent=`Faltante al cierre: ${buy3Money(v.gap)}. Margen en el mes ${state.month==='base'?'base':'difícil'}: ${buy3Money(v.margin)}.`;
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-buy3-normal],[data-buy3-turn],[data-buy3-open],[data-buy3-month],[data-buy3-view]');
  const root=button?.closest('.buy3');if(!root)return;
  const state=buy3State(root);
  if(button.hasAttribute('data-buy3-view')){
   const surface=root.querySelector('[data-buy3-model]'),view=button.dataset.buy3View;
   surface.dataset.view=view;
   for(const option of root.querySelectorAll('[data-buy3-view]'))option.setAttribute('aria-pressed',String(option===button));
   for(const turn of root.querySelectorAll('[data-buy3-turn]'))turn.disabled=surface.dataset.gpu!=='ready'||view!=='orbit';
   const camera=root.querySelector('[data-buy3-camera-label]');
   camera.textContent=view==='reference'?'IMAGEN ILUSTRATIVA':view==='plan'?'VISTA SUPERIOR':root.dataset.budget==='true'?'VISTA DE PRESUPUESTO':'VISTA GENERAL';
   if(view==='reference'){
    const photograph=root.querySelector('[data-buy3-reference-img]');
    if(!photograph.getAttribute('src')){
     const source=root.querySelector('.buy3-reference-view source[data-srcset]');
     if(source)source.srcset=source.dataset.srcset;
     photograph.src='/inicio/sala-expediente.webp';
    }
   }
   return;
  }
  if(button.hasAttribute('data-buy3-normal')){
   const normal=document.getElementById('buy-price');
   normal?.focus({preventScroll:true});normal?.scrollIntoView({block:'center'});
   return;
  }
  if(button.hasAttribute('data-buy3-open')){
   const expanded=button.getAttribute('aria-expanded')!=='true';
   button.setAttribute('aria-expanded',String(expanded));
   button.innerHTML=expanded?'Ocultar presupuesto <span aria-hidden="true">↑</span>':'Ver presupuesto <span aria-hidden="true">→</span>';
   root.querySelector('.buy3-budget').hidden=!expanded;
   root.dataset.budget=String(expanded);
   if(root.querySelector('[data-buy3-model]').dataset.view==='orbit')root.querySelector('[data-buy3-camera-label]').textContent=expanded?'VISTA DE PRESUPUESTO':'VISTA GENERAL';
   state.desiredYaw=expanded?.23:.61;state.desiredPitch=expanded?.77:.56;
   buy3Camera(root,state);return;
  }
  if(button.hasAttribute('data-buy3-turn')){
   const turn=Number(button.dataset.buy3Turn);
   state.desiredYaw=turn?Math.max(-1.17,Math.min(1.17,state.desiredYaw+turn*.27)):(root.dataset.budget==='true'?.23:.61);
   buy3Camera(root,state);return;
  }
  state.month=button.dataset.buy3Month;
  root.querySelectorAll('[data-buy3-month]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  buy3Update(root,state,true);
 });
 document.addEventListener('input',e=>{
  const root=e.target.closest('[data-buy3-price]')?.closest('.buy3');if(root)buy3Update(root,buy3State(root),false);
 });
 document.addEventListener('change',e=>{
  const root=e.target.closest('.buy3');if(!root)return;
  if(e.target.matches('[data-buy3-price]'))buy3Update(root,buy3State(root),true);
  if(e.target.matches('[data-buy3-still]')){
   const state=buy3State(root);state.still=e.target.checked;
   root.dataset.still=String(state.still);if(state.still)buy3Camera(root,state,true);
  }
 });
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  const surface=e.target.closest('[data-buy3-model]'),root=surface?.closest('.buy3');if(!root||surface.dataset.gpu!=='ready'||surface.dataset.view!=='orbit')return;
  const state=buy3State(root);state.drag={id:e.pointerId,x:e.clientX,start:state.desiredYaw};
  surface.setPointerCapture?.(e.pointerId);
 });
 document.addEventListener('pointermove',e=>{
  const root=e.target.closest('[data-buy3-model]')?.closest('.buy3');
  if(!root)return;
  const state=buy3States.get(root);
  if(!state?.drag||state.drag.id!==e.pointerId)return;
  state.desiredYaw=Math.max(-1.17,Math.min(1.17,state.drag.start+(e.clientX-state.drag.x)*.008));
  buy3Camera(root,state,true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
  const root=e.target.closest?.('[data-buy3-model]')?.closest('.buy3');
  const state=root&&buy3States.get(root);if(state?.drag?.id===e.pointerId)state.drag=null;
 });
}
