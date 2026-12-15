'use strict';
const CREDIT_LAB_EXAMPLE=[
 {name:'Crédito A',years:15,rate:11.5,amount:224000000},
 {name:'Crédito B',years:20,rate:12.5,amount:224000000},
];
function creditLabMoney(n){return '$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(Math.round(n));}
function creditLabRate(n){return new Intl.NumberFormat('es-CO',{maximumFractionDigits:4}).format(n);}
function creditLabTimeline(offer){
 const payment=MentorCore.monthlyPayment(offer.amount,offer.rate,offer.years);
 const rate=Math.pow(1+offer.rate/100,1/12)-1, months=offer.years*12;
 const at=elapsed=>{
  const n=Math.max(0,Math.min(months,elapsed)),rem=months-n;
  const outstanding = !rem?0:rate===0?offer.amount*rem/months:payment*(-Math.expm1(-rem*Math.log1p(rate)))/rate;
  const balance=Math.max(0,Math.min(offer.amount,outstanding)),capital=offer.amount-balance,paid=payment*n;
  return {balance,capital,interest:Math.max(0,paid-capital)};
 };
 return {offer,payment,months,at,total:payment*months,totalInterest:at(months).interest};
}
function creditLabSelect(loans=[],picks){
 const offers=loans.filter(x=>[x.amount,x.rate,x.years].every(Number.isFinite)&&x.amount>0&&x.rate>=0&&x.years>0);
 const isExample=offers.length===0, options=isExample?CREDIT_LAB_EXAMPLE:offers;
 const selected=options.length>2&&picks?.length===2&&picks[0]!==picks[1]&&picks.every(i=>i>=0&&i<options.length)
  ?picks:options.map((_,i)=>i).slice(-2);
 const data=selected.map((idx,i)=>creditLabTimeline({...options[idx],key:i===0?'a':'b'}));
 const limit=Math.max(1,...data.map(row=>Math.ceil(row.months)));
 return {options,data,isExample,limit,picks:selected,offers};
}
function creditLabScales(data){
 return {balance:Math.max(1,...data.map(row=>row.offer.amount)),interest:Math.max(1,...data.map(row=>row.totalInterest))};
}
function creditLabAxis(month,limit){return 58+month/limit*460;}
function creditLabPlotY(v,max){return 173-Math.max(0,Math.min(1,v/max))*132;}
function creditLabPaths(config,metric,scale){
 return config.data.map(row=>Array.from({length:46},(_,i)=>{
  const month=config.limit*i/45;
  return (i?'L':'M')+creditLabAxis(month,config.limit).toFixed(1)+' '+creditLabPlotY(row.at(month)[metric],scale).toFixed(1);
 }).join(' '));
}
function creditLabCompact(v){
 if(v>=1e6)return '$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:1}).format(v/1e6)+' M';
 return creditLabMoney(v);
}
function creditLabTime(month){
 const years=Math.floor(month/12),left=Math.round(month%12);
 if(!month)return 'Inicio';
 if(!left)return 'Año '+years;
 return (years?'Año '+years+' + ':'')+left+(left===1?' mes':' meses');
}
function creditLabValues(res,month){
 const stats=res.at(month);
 return [['Capital pagado',stats.capital],['Intereses pagados',stats.interest],['Saldo pendiente',stats.balance]];
}
function creditLabCard(res,month){
 const {offer,payment,total}=res;
 return `<article class="credit-lab-offer credit-lab-offer--${offer.key}" data-credit-card="${offer.key}">
  <div class="credit-lab-offer-head"><span class="credit-lab-letter">${offer.key.toUpperCase()}</span><div><strong>${esc(offer.name)}</strong><span>${creditLabMoney(offer.amount)} COP · ${creditLabRate(offer.years)} años · ${creditLabRate(offer.rate)} % EA</span></div><p><small>Cuota aproximada</small><strong>${creditLabMoney(payment)}</strong></p></div>
  <dl>${creditLabValues(res,month).map(([label,n],i)=>`<div><dt>${label}</dt><dd data-credit-metric="${i}">${creditLabMoney(n)}</dd></div>`).join('')}</dl>
  <p class="credit-lab-total">Total al terminar: <strong>${creditLabMoney(total)}</strong></p>${Number.isSafeInteger(offer.id)?`<button type="button" class="credit-lab-remove" data-remove-loan="${offer.id}" aria-label="Eliminar escenario ${esc(offer.name)}">Quitar de mis escenarios</button>`:''}
 </article>`;
}
function creditLabChart(config,metric,month){
 const max=creditLabScales(config.data)[metric],path=creditLabPaths(config,metric,max),x=creditLabAxis(month,config.limit);
 const ticks=[0,.25,.5,.75,1].map(frac=>({pos:config.limit*frac,label:creditLabRate(config.limit*frac/12)}));
 return `<svg viewBox="0 0 550 207" aria-hidden="true" focusable="false" data-credit-chart>
  <defs><pattern id="credit-lab-grid" width="23" height="33" patternUnits="userSpaceOnUse"><path d="M23 0H0V33" fill="none" stroke="#7096a8" stroke-opacity=".18" stroke-width="1"/></pattern></defs>
  <path d="M58 41h460v132H58Z" fill="url(#credit-lab-grid)"/><path d="M58 40v133h460" fill="none" stroke="#779aaa" stroke-opacity=".65"/>
  <text x="51" y="44" text-anchor="end" data-credit-max>${creditLabCompact(max)}</text><text x="51" y="176" text-anchor="end">$0</text>
  ${ticks.map(t=>`<text x="${creditLabAxis(t.pos,config.limit)}" y="193" text-anchor="middle">${t.label}</text>`).join('')}
  ${config.data.map((row,i)=>`<path class="credit-lab-line credit-lab-line--${row.offer.key}" data-credit-line="${row.offer.key}" d="${path[i]}"/>`).join('')}
  <line x1="${x}" x2="${x}" y1="35" y2="173" class="credit-lab-cursor" data-credit-cursor/>
  ${config.data.map((row,i)=>`<circle class="credit-lab-mark credit-lab-mark--${row.offer.key}" data-credit-mark="${row.offer.key}" cx="${x}" cy="${creditLabPlotY(row.at(month)[metric],max)}" r="${i===0?6:4}"/>`).join('')}
 </svg>`;
}
function creditLabPlaybackLabel(){return typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'Avanzar un año':'Recorrer el plazo';}
function creditLabMarkup(loans=[],picks,month=60,metric='balance'){
 const config=creditLabSelect(loans,picks);month=Math.min(config.limit,Math.max(0,month));
 const totalYears=creditLabRate(config.limit/12);
 return `<section class="credit-lab" aria-labelledby="credit-lab-title">
  <header><div><p class="credit-lab-kicker">LABORATORIO DE CRÉDITOS / ${config.isExample?'EJEMPLO FICTICIO':'TUS ESCENARIOS'}</p><h2 id="credit-lab-title" tabindex="-1">La cuota no lo cuenta todo.</h2>
  <p>${config.isExample?'Todavía no agregaste escenarios. Este ejemplo compara dos créditos de '+creditLabMoney(CREDIT_LAB_EXAMPLE[0].amount)+' COP y se reemplaza cuando agregues el primero.':config.data.length===1?'Ya estás viendo el escenario que agregaste. Agrega otro para comparar los dos.':'La gráfica usa el capital, la tasa y el plazo de los escenarios que agregaste en el comparador.'}</p></div>
  <button type="button" class="credit-lab-normal" data-credit-normal>${config.isExample?'Agregar mis escenarios':'Ir a mis créditos'} <span aria-hidden="true">↓</span></button></header>
  ${config.options.length>2?`<div class="credit-lab-picks">${config.picks.map((selected,i)=>`<label for="credit-lab-pick-${i}">Escenario ${i===0?'A':'B'}<select id="credit-lab-pick-${i}" data-credit-pick="${i}">${config.options.map((opt,k)=>`<option value="${k}" ${k===selected?'selected':''}>${esc(opt.name)} · ${creditLabRate(opt.rate)} % EA · ${creditLabRate(opt.years)} años</option>`).join('')}</select></label>`).join('')}</div>`:''}
  <div class="credit-lab-board"><div class="credit-lab-toolbar">
    <div class="credit-lab-modes" role="group" aria-label="Dato en el gráfico"><button type="button" data-credit-view="balance" aria-pressed="${metric==='balance'}">Saldo pendiente</button><button type="button" data-credit-view="interest" aria-pressed="${metric==='interest'}">Intereses pagados</button></div>
    <button type="button" class="credit-lab-play" data-credit-play aria-pressed="false"><span aria-hidden="true">▷</span> ${creditLabPlaybackLabel()}</button>
   </div>
   ${creditLabChart(config,metric,month)}
   <div class="credit-lab-controls"><label for="credit-lab-year">Tiempo transcurrido</label><output for="credit-lab-year" data-credit-year-out>${creditLabTime(month)} de ${totalYears}</output></div>
   <input id="credit-lab-year" class="credit-lab-range" type="range" min="0" max="${config.limit}" step="1" value="${month}" aria-valuetext="${creditLabTime(month)}, plazo máximo ${totalYears} años">
   <p class="credit-lab-note">Arrastra el control. Con las flechas del teclado avanzas por meses.</p>
  </div>
  <div class="credit-lab-offers">${config.data.map(row=>creditLabCard(row,month)).join('')}</div>
  <p class="credit-lab-note">Estimación de cuota fija en pesos, sin seguros, comisiones ni pagos anticipados.</p>
  <p class="sr-only" role="status" aria-atomic="true" data-credit-status></p>
 </section>`;
}
const creditLabState=new WeakMap();
function creditLabRead(root){
 if(!creditLabState.has(root))creditLabState.set(root,{metric:'balance',timer:0,config:creditLabSelect(state.loans)});
 return creditLabState.get(root);
}
function creditLabStop(root,value){
 clearInterval(value.timer);value.timer=0;
 const button=root.querySelector('[data-credit-play]');
 if(button){button.setAttribute('aria-pressed','false');button.innerHTML='<span aria-hidden="true">▷</span> '+creditLabPlaybackLabel();}
}
function refreshCreditLab(loans,{picks,focusPick}={}){
 const host=document.querySelector('[data-credit-host]');if(!host)return;
 const old=host.querySelector('.credit-lab'),previous=old&&creditLabState.get(old);
 if(previous)creditLabStop(old,previous);
 const month=Number(old?.querySelector('#credit-lab-year')?.value??60),metric=previous?.metric??(old?.querySelector('[data-credit-view="interest"][aria-pressed="true"]')?'interest':'balance');
 host.innerHTML=creditLabMarkup(loans,picks,month,metric);
 const root=host.querySelector('.credit-lab');if(!root)return;
 creditLabState.set(root,{metric,timer:0,config:creditLabSelect(loans,picks)});
 if(focusPick!==undefined)root.querySelector(`[data-credit-pick="${focusPick}"]`)?.focus({preventScroll:true});
}
if(typeof document!=='undefined'&&typeof window?.matchMedia==='function'){
 const creditLabReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function creditLabUpdate(root,ctx,announce=false){
  const range=root.querySelector('#credit-lab-year'),month=Number(range.value),{config,metric}=ctx;
  const x=creditLabAxis(month,config.limit),max=creditLabScales(config.data)[metric];
  const paths=creditLabPaths(config,metric,max),totalYears=creditLabRate(config.limit/12);
  root.querySelector('[data-credit-year-out]').textContent=`${creditLabTime(month)} de ${totalYears}`;
  range.setAttribute('aria-valuetext',`${creditLabTime(month)}, plazo máximo ${totalYears} años`);
  root.querySelector('[data-credit-max]').textContent=creditLabCompact(max);
  for(const k of ['x1','x2'])root.querySelector('[data-credit-cursor]').setAttribute(k,x);
  for(const [i,row] of config.data.entries()){
   const key=row.offer.key,mark=root.querySelector(`[data-credit-mark="${key}"]`);
   mark.setAttribute('cx',x);mark.setAttribute('cy',creditLabPlotY(row.at(month)[metric],max));
   root.querySelector(`[data-credit-line="${key}"]`).setAttribute('d',paths[i]);
   const values=creditLabValues(row,month);
   root.querySelector(`[data-credit-card="${key}"]`).querySelectorAll('[data-credit-metric]').forEach((cell,j)=>{cell.textContent=creditLabMoney(values[j][1]);});
  }
  if(announce){
   const label=metric==='interest'?'Intereses pagados':'Saldo pendiente';
   root.querySelector('[data-credit-status]').textContent=`${creditLabTime(month)}. ${label}: ${config.data.map(row=>row.offer.name+', '+creditLabMoney(row.at(month)[metric])).join('; ')}.`;
  }
 }
 document.addEventListener('click',e=>{
  const jump=e.target.closest('[data-credit-back]');
  if(jump){
   const lab=document.querySelector('#credit-lab-title');lab?.focus({preventScroll:true});lab?.scrollIntoView({block:'center'});return;
  }
  const button=e.target.closest('[data-credit-view],[data-credit-play],[data-credit-normal]');
  const root=button?.closest('.credit-lab');if(!root)return;
  const ctx=creditLabRead(root);
  if(button.matches('[data-credit-normal]')){
   const normal=document.querySelector('#loan-name');normal?.focus({preventScroll:true});normal?.scrollIntoView({block:'center'});return;
  }
  if(button.matches('[data-credit-view]')){
   creditLabStop(root,ctx);ctx.metric=button.dataset.creditView;
   root.querySelectorAll('[data-credit-view]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   creditLabUpdate(root,ctx,true);return;
  }
  if(ctx.timer){creditLabStop(root,ctx);creditLabUpdate(root,ctx,true);return;}
  const range=root.querySelector('#credit-lab-year'), limit=ctx.config.limit;
  if(creditLabReduced.matches){range.value=Number(range.value)>=limit?0:Math.min(limit,Number(range.value)+12);creditLabUpdate(root,ctx,true);return;}
  range.value=0;creditLabUpdate(root,ctx);
  button.setAttribute('aria-pressed','true');button.innerHTML='<span aria-hidden="true">Ⅱ</span> Pausar recorrido';
  const chunk=Math.max(1,Math.ceil(limit/24));
  ctx.timer=setInterval(()=>{
   if(!root.isConnected||document.hidden||creditLabReduced.matches){creditLabStop(root,ctx);return;}
   range.value=Math.min(limit,Number(range.value)+chunk);creditLabUpdate(root,ctx);
   if(Number(range.value)>=limit){creditLabStop(root,ctx);creditLabUpdate(root,ctx,true);}
  },210);
 });
 for(const event of ['input','change'])document.addEventListener(event,e=>{
  if(e.target.matches('[data-credit-pick]')&&event==='change'){
   const root=e.target.closest('.credit-lab'),ctx=creditLabRead(root),picks=ctx.config.picks.slice();
   const slot=Number(e.target.dataset.creditPick),choice=Number(e.target.value),old=picks[slot];
   picks[slot]=choice;if(picks[1-slot]===choice)picks[1-slot]=old;
   refreshCreditLab(state.loans,{picks,focusPick:slot});return;
  }
  if(e.target.id!=='credit-lab-year')return;
  const root=e.target.closest('.credit-lab');if(!root)return;
  const ctx=creditLabRead(root);if(ctx.timer)creditLabStop(root,ctx);
  creditLabUpdate(root,ctx,event==='change');
 });
}
