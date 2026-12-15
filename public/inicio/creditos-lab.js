'use strict';
const CREDIT_LAB_AMOUNT=224000000;
const CREDIT_LAB_OFFERS=[
 {key:'a',name:'Crédito A',term:15,rate:11.5},
 {key:'b',name:'Crédito B',term:20,rate:12.5}
];
const CREDIT_LAB_END=20;
function creditLabPlaybackLabel(){return typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'Siguiente año':'Recorrer los años';}
let creditLabTimelines=null;
function creditLabMoney(n){return '$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(Math.round(n));}
function creditLabTimeline(offer){
 const payment=MentorCore.monthlyPayment(CREDIT_LAB_AMOUNT,offer.rate,offer.term);
 const rate=Math.pow(1+offer.rate/100,1/12)-1;
 let balance=CREDIT_LAB_AMOUNT,interest=0,paid=0;
 const years=[{year:0,balance,interest,paid,capital:0}];
 for(let month=1;month<=CREDIT_LAB_END*12;month++){
  if(month<=offer.term*12){
   const monthlyInterest=balance*rate;
   const installment=month===offer.term*12?balance+monthlyInterest:Math.min(payment,balance+monthlyInterest);
   interest+=monthlyInterest;paid+=installment;balance=Math.max(0,balance+monthlyInterest-installment);
   if(month===offer.term*12)balance=0;
  }
  if(month%12===0)years.push({year:month/12,balance,interest,paid,capital:CREDIT_LAB_AMOUNT-balance});
 }
 return {offer,payment,years,total:paid,totalInterest:interest};
}
function creditLabSeries(){
 return creditLabTimelines??(creditLabTimelines=CREDIT_LAB_OFFERS.map(creditLabTimeline));
}
function creditLabAxis(year){return 54+year/20*464;}
function creditLabPlotY(v,metric){return 173-Math.min(1,v/(metric==='interest'?400000000:CREDIT_LAB_AMOUNT))*132;}
function creditLabPaths(data,metric){
 return data.map(row=>row.years.map((p,i)=>(i?'L':'M')+creditLabAxis(i).toFixed(1)+' '+creditLabPlotY(p[metric],metric).toFixed(1)).join(' '));
}
function creditLabValues(res,year){
 const stats=res.years[year];
 return [['Capital pagado',stats.capital],['Intereses pagados',stats.interest],['Saldo pendiente',stats.balance]];
}
function creditLabCard(res,year){
 const {offer,payment,total}=res;
 return `<article class="credit-lab-offer credit-lab-offer--${offer.key}" data-credit-card="${offer.key}">
  <div class="credit-lab-offer-head"><span class="credit-lab-letter">${offer.key.toUpperCase()}</span><div><strong>${offer.name}</strong><span>${offer.term} años · ${String(offer.rate).replace('.',',')} % EA</span></div><p><small>Cuota aproximada</small><strong>${creditLabMoney(payment)}</strong></p></div>
  <dl>${creditLabValues(res,year).map(([label,n],i)=>`<div><dt>${label}</dt><dd data-credit-metric="${i}">${creditLabMoney(n)}</dd></div>`).join('')}</dl>
  <p class="credit-lab-total">Total al terminar: <strong>${creditLabMoney(total)}</strong></p>
 </article>`;
}
function creditLabChart(data,metric,year){
 const path=creditLabPaths(data,metric), x=creditLabAxis(year);
 return `<svg viewBox="0 0 550 207" aria-hidden="true" focusable="false" data-credit-chart>
  <defs><pattern id="credit-lab-grid" width="23.2" height="33" patternUnits="userSpaceOnUse"><path d="M23.2 0H0V33" fill="none" stroke="#7096a8" stroke-opacity=".18" stroke-width="1"/></pattern></defs>
  <path d="M54 41h464v132H54Z" fill="url(#credit-lab-grid)"/><path d="M54 40v133h464" fill="none" stroke="#779aaa" stroke-opacity=".65"/>
  <text x="44" y="44" text-anchor="end" data-credit-max>$224 M</text><text x="44" y="176" text-anchor="end">$0</text>
  ${[0,5,10,15,20].map(n=>`<text x="${creditLabAxis(n)}" y="193" text-anchor="middle">${n}</text>`).join('')}
  <path class="credit-lab-line credit-lab-line--a" data-credit-line="a" d="${path[0]}"/><path class="credit-lab-line credit-lab-line--b" data-credit-line="b" d="${path[1]}"/>
  <line x1="${x}" x2="${x}" y1="35" y2="173" class="credit-lab-cursor" data-credit-cursor/>
  ${data.map((row,i)=>`<circle class="credit-lab-mark credit-lab-mark--${row.offer.key}" data-credit-mark="${row.offer.key}" cx="${x}" cy="${creditLabPlotY(row.years[year][metric],metric)}" r="${i===0?6:4}"/>`).join('')}
 </svg>`;
}
function creditLabMarkup(){
 const data=creditLabSeries(),year=5;
 return `<section class="credit-lab" aria-labelledby="credit-lab-title">
  <header><div><p class="credit-lab-kicker">LABORATORIO DE CRÉDITOS / DOS OFERTAS FICTICIAS</p><h2 id="credit-lab-title">La cuota no lo cuenta todo.</h2><p>Dos créditos por ${creditLabMoney(CREDIT_LAB_AMOUNT)} COP. Avanza por los años para ver cuánto has pagado y cuánto falta.</p></div>
   <button type="button" class="credit-lab-normal" data-credit-normal>Ir a mis créditos <span aria-hidden="true">↓</span></button></header>
  <div class="credit-lab-board">
   <div class="credit-lab-toolbar">
    <div class="credit-lab-modes" role="group" aria-label="Dato en el gráfico"><button type="button" data-credit-view="balance" aria-pressed="true">Saldo pendiente</button><button type="button" data-credit-view="interest" aria-pressed="false">Intereses pagados</button></div>
    <button type="button" class="credit-lab-play" data-credit-play aria-pressed="false"><span aria-hidden="true">▷</span> ${creditLabPlaybackLabel()}</button>
   </div>
   ${creditLabChart(data,'balance',year)}
   <div class="credit-lab-controls"><label for="credit-lab-year">Año del crédito</label><output for="credit-lab-year" data-credit-year-out>Año ${year} de 20</output></div>
   <input id="credit-lab-year" class="credit-lab-range" type="range" min="0" max="20" step="1" value="${year}" aria-valuetext="Año ${year} de 20">
   <p class="credit-lab-note">Puedes arrastrar el año o cambiarlo con las flechas del teclado.</p>
  </div>
  <div class="credit-lab-offers">${data.map(res=>creditLabCard(res,year)).join('')}</div>
  <p class="credit-lab-note">Caso de práctica en pesos: cuotas fijas, sin seguros, comisiones ni pagos anticipados. No guarda cifras ni altera el comparador de abajo.</p>
  <p class="sr-only" role="status" aria-atomic="true" data-credit-status></p>
 </section>`;
}
if(typeof document!=='undefined'&&typeof window?.matchMedia==='function'){
 const creditLabState=new WeakMap(),creditLabReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function creditLabRead(root){
  if(!creditLabState.has(root))creditLabState.set(root,{metric:'balance',timer:0});
  return creditLabState.get(root);
 }
 function creditLabStop(root,state){
  clearInterval(state.timer);state.timer=0;
  const button=root.querySelector('[data-credit-play]');
  button.setAttribute('aria-pressed','false');button.innerHTML='<span aria-hidden="true">▷</span> '+creditLabPlaybackLabel();
 }
 function creditLabUpdate(root,state,announce=false){
  const range=root.querySelector('#credit-lab-year'),year=Number(range.value),x=creditLabAxis(year);
  const data=creditLabSeries(),paths=creditLabPaths(data,state.metric);
  root.querySelector('[data-credit-year-out]').textContent=`Año ${year} de 20`;
  range.setAttribute('aria-valuetext',`Año ${year} de 20`);
  root.querySelector('[data-credit-max]').textContent=state.metric==='interest'?'$400 M':'$224 M';
  for(const k of ['x1','x2'])root.querySelector('[data-credit-cursor]').setAttribute(k,x);
  for(const [i,row] of data.entries()){
   const key=row.offer.key,mark=root.querySelector(`[data-credit-mark="${key}"]`);
   mark.setAttribute('cx',x);mark.setAttribute('cy',creditLabPlotY(row.years[year][state.metric],state.metric));
   root.querySelector(`[data-credit-line="${key}"]`).setAttribute('d',paths[i]);
   const values=creditLabValues(row,year);
   root.querySelector(`[data-credit-card="${key}"]`).querySelectorAll('[data-credit-metric]').forEach((cell,j)=>{cell.textContent=creditLabMoney(values[j][1]);});
  }
  if(announce){
   const label=state.metric==='interest'?'Intereses pagados':'Saldo pendiente';
   root.querySelector('[data-credit-status]').textContent=`Año ${year}. ${label}: A, ${creditLabMoney(data[0].years[year][state.metric])}; B, ${creditLabMoney(data[1].years[year][state.metric])}.`;
  }
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-credit-view],[data-credit-play],[data-credit-normal]');
  const root=button?.closest('.credit-lab');
  if(!root)return;
  const state=creditLabRead(root);
  if(button.matches('[data-credit-normal]')){
   const normal=document.querySelector('#loan-name');normal?.focus({preventScroll:true});normal?.scrollIntoView({block:'center'});return;
  }
  if(button.matches('[data-credit-view]')){
   creditLabStop(root,state);state.metric=button.dataset.creditView;
   root.querySelectorAll('[data-credit-view]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   creditLabUpdate(root,state,true);return;
  }
  if(state.timer){creditLabStop(root,state);creditLabUpdate(root,state,true);return;}
  const range=root.querySelector('#credit-lab-year');
  if(creditLabReduced.matches){range.value=Number(range.value)>=20?0:Number(range.value)+1;creditLabUpdate(root,state,true);return;}
  range.value=0;creditLabUpdate(root,state);
  button.setAttribute('aria-pressed','true');button.innerHTML='<span aria-hidden="true">Ⅱ</span> Pausar recorrido';
  state.timer=setInterval(()=>{
   if(!root.isConnected||document.hidden||creditLabReduced.matches){creditLabStop(root,state);return;}
   range.value=Number(range.value)+1;creditLabUpdate(root,state);
   if(Number(range.value)>=20){creditLabStop(root,state);creditLabUpdate(root,state,true);}
  },255);
 });
 for(const event of ['input','change'])document.addEventListener(event,e=>{
  if(e.target.id!=='credit-lab-year')return;
  const root=e.target.closest('.credit-lab');if(!root)return;
  const state=creditLabRead(root);if(state.timer)creditLabStop(root,state);
  creditLabUpdate(root,state,event==='change');
 });
}
