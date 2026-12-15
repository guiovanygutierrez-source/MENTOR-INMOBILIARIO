'use strict';
const INVEST_FORM_FIELDS={
 price:['inv-price','precio de compra'],
 monthlyRent:['inv-rent','arriendo mensual'],
 vacantMonths:['inv-vacancy','meses sin inquilino'],
 monthlyOperatingCosts:['inv-costs','gastos mensuales'],
 monthlyDebtPayment:['inv-mortgage','cuota mensual'],
 investedCapital:['inv-initial','capital propio'],
};
function investmentLabMoney(n){return (n<0?'−':'')+'$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(Math.abs(n));}
function investmentFormScenario(raw){
 const values={},missing=[],invalid=[];
 for(const [key,[,label]] of Object.entries(INVEST_FORM_FIELDS)){
  const input=String(raw[key]??'').trim();
  if(!input){
   if(key==='investedCapital')values[key]=0;
   else missing.push(label);
   continue;
  }
  if(key==='vacantMonths'){
   if(!/^\d{1,2}$/.test(input)||Number(input)>12){invalid.push('Ingresa entre 0 y 12 meses sin inquilino.');continue;}
   values[key]=Number(input);continue;
  }
  if(!/^\d[\d.\s]*?(?:,\d{1,2})?$/.test(input)){invalid.push('Revisa el campo «'+label+'».');continue;}
  const value=parseCOP(input);
  if(!Number.isSafeInteger(value)||(key==='price'&&value===0)){
   invalid.push(key==='price'?'El precio de compra debe ser mayor que cero.':'Revisa el campo «'+label+'».');continue;
  }
  values[key]=value;
 }
 if(invalid.length)return {values,scenario:null,message:invalid[0],invalid:true};
 if(missing.length)return {values,scenario:null,message:'Completa: '+missing.join(', ')+'.',invalid:false};
 return {values,scenario:MentorCore.investmentScenario(values),message:'',invalid:false};
}
function readInvestmentFormScenario(host=document){
 return investmentFormScenario(Object.fromEntries(Object.entries(INVEST_FORM_FIELDS).map(([key,[id]])=>[key,host.getElementById(id)?.value??''])));
}
function investmentLabRows(v){
 return [
 ['Arriendo si ocupas los 12 meses',v?.potentialAnnualRent,'gross'],
 ['Arriendo que no entra por vacancia',v?v.annualIncomeAfterVacancy-v.potentialAnnualRent:undefined,'out'],
 ['Gastos del inmueble',v?v.operatingNetIncome-v.annualIncomeAfterVacancy:undefined,'out'],
 ['Cuotas del crédito',v?v.annualCashFlow-v.operatingNetIncome:undefined,'out'],
 ['Flujo neto del año',v?.annualCashFlow,v?.annualCashFlow<0?'loss':'net']
 ];
}
function investmentLabMarkup(){
 return `<section class="investment-lab" aria-labelledby="inv-lab-title" data-invest-lab>
 <header><div><p class="investment-lab-kicker">VISUALIZADOR DE INVERSIÓN / MIS CIFRAS</p><h2 id="inv-lab-title" tabindex="-1">Sigue la plata.</h2><p>La gráfica usa los mismos valores de la calculadora. Empieza por escribir tus cifras abajo.</p></div><button type="button" class="investment-lab-jump" data-invest-edit>Ir a mis cifras <span aria-hidden="true">↓</span></button></header>
 <div class="investment-lab-layout">
  <div class="investment-lab-controls"><div class="investment-lab-label"><label for="inv-lab-months">Meses sin inquilino</label><output for="inv-lab-months" data-invest-months>Sin definir</output></div>
   <input id="inv-lab-months" type="range" min="0" max="12" value="0" step="1" aria-valuetext="Sin definir">
   <div class="investment-lab-scale" aria-hidden="true"><span>0 meses</span><span>12 meses</span></div>
   <div class="investment-lab-presets" role="group" aria-label="Cambiar vacancia"><button type="button" data-invest-month="0" aria-pressed="false">Sin vacancia</button><button type="button" data-invest-month="3" aria-pressed="false">3 meses vacíos</button><button type="button" data-invest-month="5" aria-pressed="false">5 meses vacíos</button></div>
   <dl><div><dt>Arriendo mensual</dt><dd data-invest-input="monthlyRent">Sin ingresar</dd></div><div><dt>Gastos al mes</dt><dd data-invest-input="monthlyOperatingCosts">Sin ingresar</dd></div><div><dt>Cuota mensual</dt><dd data-invest-input="monthlyDebtPayment">Sin ingresar</dd></div></dl><p>Si mueves los meses aquí, también cambian en la calculadora. Los gastos y la cuota se cuentan los 12 meses.</p>
  </div>
  <div class="investment-lab-waterfall">
   <p class="investment-lab-kicker">ENTRADAS Y SALIDAS DEL AÑO</p>
   <ol>${investmentLabRows(null).map(([label,,tone],i)=>`<li data-invest-line data-tone="${tone}"><div><span><small>0${i+1}</small> ${label}</span><strong data-invest-value>—</strong></div><span class="investment-lab-bar" aria-hidden="true"><i style="--inv-width:0%"></i></span></li>`).join('')}</ol>
   <p class="investment-lab-summary" data-invest-summary data-state="pending">Completa tus cifras para ver el flujo anual.</p>
   <p class="sr-only" role="status" data-invest-status></p>
  </div>
 </div>
 <footer>Estimación antes de impuestos. No incluye valorización ni costos de compra no ingresados. Las cifras no salen de esta pestaña.</footer>
 </section>`;
}
function updateInvestmentLab(snapshot,announce=false){
 const root=document.querySelector('.investment-lab[data-invest-lab]'),slider=root?.querySelector?.('#inv-lab-months');
 if(!slider)return;
 const {values,scenario,message,invalid}=snapshot;
 const months=values.vacantMonths;
 const label=months===undefined?'Sin definir':months===1?'1 mes':months+' meses';
 slider.value=String(months??0);
 slider.setAttribute('aria-valuetext',months===undefined?label:label+' sin inquilino');
 root.querySelector('[data-invest-months]').textContent=label;
 root.querySelectorAll('[data-invest-month]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.investMonth)===months)));
 root.querySelectorAll('[data-invest-input]').forEach(cell=>{
  const raw=values[cell.dataset.investInput];cell.textContent=raw===undefined?'Sin ingresar':investmentLabMoney(raw);
 });
 const graph=investmentLabRows(scenario);
 const max=Math.max(1,...graph.map(([,v])=>Math.abs(v??0)));
 root.querySelectorAll('[data-invest-line]').forEach((row,i)=>{
  const [,n,tone]=graph[i];
  row.dataset.tone=tone;row.querySelector('[data-invest-value]').textContent=n===undefined?'—':investmentLabMoney(n);
  row.querySelector('i').style.setProperty('--inv-width',Math.abs(n??0)*100/max+'%');
 });
 const net=scenario?.annualCashFlow;
 const sentence=net===undefined?message:net<0?'Faltan '+investmentLabMoney(-net)+' para cubrir el año.':net===0?'El año queda en equilibrio: no sobra ni falta plata.':'Sobran '+investmentLabMoney(net)+' en el año con tus cifras.';
 const summary=root.querySelector('[data-invest-summary]');
 summary.textContent=sentence;
 summary.dataset.state=scenario?(net<0?'deficit':'result'):invalid?'invalid':'pending';
 summary.dataset.deficit=String(net<0);
 if(announce)root.querySelector('[data-invest-status]').textContent=sentence;
}
function syncInvestmentLab(announce=false){
 if(!document.querySelector('.investment-lab[data-invest-lab]')?.querySelector?.('#inv-lab-months'))return;
 const snapshot=readInvestmentFormScenario();
 updateInvestmentLab(snapshot,announce);
 if(document.getElementById('investment-result')){
  if(snapshot.scenario)renderInvestmentEstimate(snapshot.scenario);
  else document.getElementById('investment-result').remove();
 }
}
if(typeof document!=='undefined'){
 function setInvestmentVacancy(value,announce){
  const field=document.getElementById('inv-vacancy');if(!field)return;
  field.value=String(value);
  field.dispatchEvent(new Event('input',{bubbles:true}));
  if(announce)syncInvestmentLab(true);
 }
 for(const name of ['input','change'])document.addEventListener(name,e=>{
  if(e.target.id==='inv-lab-months'){setInvestmentVacancy(e.target.value,name==='change');return;}
  if(Object.values(INVEST_FORM_FIELDS).some(([id])=>id===e.target.id))syncInvestmentLab(name==='change');
 });
 document.addEventListener('click',e=>{
  const edit=e.target.closest?.('[data-invest-edit],[data-invest-back]');
  if(edit){
   const target=document.getElementById(edit.hasAttribute('data-invest-edit')?'inv-price':'inv-lab-title');
   target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});return;
  }
  const button=e.target.closest?.('[data-invest-month]');if(button)setInvestmentVacancy(button.dataset.investMonth,true);
 });
}
