'use strict';
const INVESTMENT_LAB_CASE=Object.freeze({price:280000000,monthlyRent:2400000,monthlyOperatingCosts:450000,monthlyDebtPayment:1450000,investedCapital:100000000});
function investmentLabResult(months){
 const raw=Number(months),vacantMonths=Number.isFinite(raw)?Math.min(12,Math.max(0,Math.round(raw))):1;
 return {...MentorCore.investmentScenario({...INVESTMENT_LAB_CASE,vacantMonths}),vacantMonths};
}
function investmentLabMoney(n){return (n<0?'−':'')+'$'+new Intl.NumberFormat('es-CO').format(Math.abs(n));}
function investmentLabRows(v){
 return [
 ['Arriendo posible',v.potentialAnnualRent,'gross'],
 ['Meses sin inquilino',v.annualIncomeAfterVacancy-v.potentialAnnualRent,'out'],
 ['Gastos del inmueble',v.operatingNetIncome-v.annualIncomeAfterVacancy,'out'],
 ['Cuotas del crédito',v.annualCashFlow-v.operatingNetIncome,'out'],
 ['Flujo neto del año',v.annualCashFlow,v.annualCashFlow<0?'loss':'net']
 ];
}
function investmentLabMarkup(){
 const v=investmentLabResult(1);
 return `<section class="investment-lab" aria-labelledby="inv-lab-title" data-invest-lab>
 <header><div><p class="investment-lab-kicker">LABORATORIO DE INVERSIÓN · CASO FICTICIO</p><h2 id="inv-lab-title">Sigue la plata.</h2><p>Descuenta los meses sin arrendar, los gastos y el crédito. ¿Qué queda al final del año?</p></div><div class="investment-lab-tag">SIMULACIÓN ANUAL<br><small>CIFRAS EN COP</small></div></header>
 <div class="investment-lab-layout">
  <div class="investment-lab-controls"><div class="investment-lab-label"><label for="inv-lab-months">Meses sin inquilino</label><output for="inv-lab-months" data-invest-months>1 mes</output></div>
   <input id="inv-lab-months" type="range" min="0" max="12" value="1" step="1" aria-valuetext="1 mes sin inquilino">
   <div class="investment-lab-scale" aria-hidden="true"><span>0 meses</span><span>12 meses</span></div>
   <div class="investment-lab-presets" role="group" aria-label="Ejemplos rápidos"><button type="button" data-invest-month="0" aria-pressed="false">Sin vacancia</button><button type="button" data-invest-month="3" aria-pressed="false">3 meses vacíos</button><button type="button" data-invest-month="5" aria-pressed="false">5 meses vacíos</button></div>
   <dl><div><dt>Arriendo mensual</dt><dd>$2.400.000</dd></div><div><dt>Gastos al mes</dt><dd>$450.000</dd></div><div><dt>Cuota mensual</dt><dd>$1.450.000</dd></div></dl><p>Los gastos y la cuota se pagan los 12 meses, aunque el apartamento esté vacío.</p>
  </div>
  <div class="investment-lab-waterfall">
   <p class="investment-lab-kicker">ENTRADAS Y SALIDAS DEL AÑO</p>
   <ol>${investmentLabRows(v).map(([title,n,tone],i)=>`<li data-invest-line data-tone="${tone}"><div><span><small>0${i+1}</small> ${title}</span><strong data-invest-value>${investmentLabMoney(n)}</strong></div><span class="investment-lab-bar" aria-hidden="true"><i style="--inv-width:${Math.abs(n)*100/v.potentialAnnualRent}%"></i></span></li>`).join('')}</ol>
   <p class="investment-lab-summary" data-invest-summary>Sobran ${investmentLabMoney(v.annualCashFlow)} en el año con estos supuestos.</p>
   <p class="sr-only" role="status" data-invest-status></p>
  </div>
 </div>
 <footer>Ejercicio ilustrativo. No incluye valorización ni impuestos, ni cambia las cifras de tu calculadora.</footer>
 </section>`;
}
function updateInvestmentLab(root,announce){
 const slider=root.querySelector('#inv-lab-months'),v=investmentLabResult(slider.value);
 const label=v.vacantMonths===1?'1 mes':v.vacantMonths+' meses';
 root.querySelector('[data-invest-months]').textContent=label;
 slider.setAttribute('aria-valuetext',label+' sin inquilino');
 root.querySelectorAll('[data-invest-month]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.investMonth)===v.vacantMonths)));
 investmentLabRows(v).forEach(([,n,tone],i)=>{
  const row=root.querySelectorAll('[data-invest-line]')[i];
  row.dataset.tone=tone;row.querySelector('[data-invest-value]').textContent=investmentLabMoney(n);
  row.querySelector('i').style.setProperty('--inv-width',Math.abs(n)*100/v.potentialAnnualRent+'%');
 });
 const n=v.annualCashFlow;
 const sentence=n<0?'Faltan '+investmentLabMoney(-n)+' para cubrir el año.':n===0?'El caso queda en equilibrio: no sobra ni falta plata.':'Sobran '+investmentLabMoney(n)+' en el año con estos supuestos.';
 const summary=root.querySelector('[data-invest-summary]');
 summary.textContent=sentence;summary.dataset.deficit=String(n<0);
 if(announce)root.querySelector('[data-invest-status]').textContent=label+' sin inquilino. '+sentence;
}
if(typeof document!=='undefined'){
 for(const name of ['input','change'])document.addEventListener(name,e=>{
  if(e.target.id==='inv-lab-months')updateInvestmentLab(e.target.closest('[data-invest-lab]'),name==='change');
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-invest-month]');if(!button)return;
  const root=button.closest('[data-invest-lab]');
  root.querySelector('#inv-lab-months').value=button.dataset.investMonth;
  updateInvestmentLab(root,true);
 });
}

