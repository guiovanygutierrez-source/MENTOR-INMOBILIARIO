'use strict';
const PROPERTY_LAB_EXAMPLES=[
 {id:'a',name:'Anuncio A',price:270000000,area:68,areaBasis:'privada',priceBasis:'pedido'},
 {id:'b',name:'Anuncio B',price:287000000,area:70,areaBasis:'privada',priceBasis:'pedido'},
 {id:'c',name:'Anuncio C',price:260000000,area:65,areaBasis:'privada',priceBasis:'pedido'},
 {id:'d',name:'Anuncio D',price:275000000,area:70,areaBasis:'',priceBasis:'pedido'},
];
const propertyLabKnownArea=a=>['privada','construida'].includes(a?.areaBasis);
const propertyLabKnownPrice=a=>['pedido','cierre'].includes(a?.priceBasis);
const propertyLabPair=(a,b)=>!!a&&!!b&&a.id!==b.id&&propertyLabKnownArea(a)&&propertyLabKnownArea(b)&&a.areaBasis===b.areaBasis&&propertyLabKnownPrice(a)&&propertyLabKnownPrice(b)&&a.priceBasis===b.priceBasis;
const propertyLabMoney=n=>'$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(n);
const propertyLabAreaText=a=>propertyLabKnownArea(a)?'área '+a.areaBasis:'tipo de área sin confirmar';
const propertyLabPriceText=a=>a.priceBasis==='pedido'?'precio de anuncio':a.priceBasis==='cierre'?'precio de cierre':'tipo de precio sin confirmar';
const propertyLabClean=records=>Array.isArray(records)?records.filter(x=>Number.isFinite(x?.area)&&x.area>0&&Number.isFinite(x.price)&&x.price>0):[];
const propertyLabHosts=new WeakMap();
function propertyLabBody(a,b,unit,overlay){
 const comparable=propertyLabPair(a,b);
 const maxArea=Math.max(a?.area||0,b?.area||0,1);
 const shape=(item,x,name)=>{
  if(!item||!propertyLabKnownArea(item))return '';
  const size=Math.sqrt(item.area/maxArea)*112;
  return `<rect class="prop-area--${name}" x="${x-size/2}" y="${82-size/2}" width="${size}" height="${size}" rx="1" />`;
 };
 const card=(item,tag)=>item?`<article class="prop-item prop-item--${tag}"><strong>${esc(item.name)}</strong><span>${item.area} m² · ${propertyLabAreaText(item)}</span><span>${propertyLabPriceText(item)}</span><b>${unit?(comparable?propertyLabMoney(item.price/item.area)+' / m²':'Sin base común'):(propertyLabMoney(item.price)+' COP')}</b>${!propertyLabKnownArea(item)||!propertyLabKnownPrice(item)?'<small>No comparable todavía</small>':''}</article>`:'';
 const reason=!b?'Agrega otra propiedad para comparar.':a.id===b.id?'Elige dos propiedades distintas.':!comparable?'Para comparar por m² o superponer, ambas deben tener el mismo tipo confirmado de área y de precio. No mezcles precios de anuncio con precios de cierre.':`Misma base declarada: ${propertyLabAreaText(a)} y ${propertyLabPriceText(a)}. Diferencia de superficie: ${Number(Math.abs(a.area-b.area).toFixed(2))} m². Esto no confirma que las propiedades sean equivalentes.`;
 return `<div class="prop-lab-graphic"><svg viewBox="0 0 420 165" aria-hidden="true"><path d="M23 146H398 M28 25V146 M392 25V146" fill="none" stroke="#537082" stroke-dasharray="3 4"/>${shape(a,!b||overlay?210:100,'a')}${shape(b,overlay?210:320,'b')}${a&&!propertyLabKnownArea(a)?'<text x="100" y="89">Área sin confirmar</text>':''}${b&&!propertyLabKnownArea(b)?'<text x="320" y="89">Área sin confirmar</text>':''}</svg></div><div class="prop-lab-values">${card(a,'a')}${card(b,'b')}</div><p class="prop-lab-note" data-prop-comparison>${reason}</p>`;
}
function propertyLabMarkup(records=[],demo=false,previous=null){
 const real=propertyLabClean(records),list=demo?PROPERTY_LAB_EXAMPLES:real;
 const a=list.find(v=>String(v.id)===previous?.a)||list[0];
 const b=list.find(v=>String(v.id)===previous?.b)||list.find(v=>v!==a);
 const pair=propertyLabPair(a,b),unit=pair&&!!previous?.unit,overlay=pair&&!!previous?.overlay;
 const options=selected=>list.map(x=>`<option value="${esc(String(x.id))}" ${x===selected?'selected':''}>${esc(x.name)}</option>`).join('');
 return `<section class="prop-lab" aria-labelledby="prop-lab-title">
 <header><p>${demo?'EJEMPLO FICTICIO · SEPARADO DE TUS REGISTROS':'LABORATORIO DE PROPIEDADES / MIS CIFRAS'}</p><h2 id="prop-lab-title" tabindex="-1">El área cambia la comparación.</h2><span>Compara precios y superficies de los registros de esta pestaña.</span></header>
 <button type="button" data-prop-lab-edit>Ir a mis cifras ↓</button>
 <button type="button" data-prop-lab-example aria-pressed="${demo}">${demo?'Volver a mis cifras':'Ver ejemplo ficticio'}</button>
 ${list.length?`<div class="prop-lab-picks"><label>Primera propiedad<select data-prop-lab-a>${options(a)}</select></label>${b?`<label>Segunda propiedad<select data-prop-lab-b>${options(b)}</select></label>`:''}</div>
 <div class="prop-lab-controls"><div role="group" aria-label="Cómo mostrar el precio"><button type="button" data-prop-lab-metric="total" aria-pressed="${!unit}">Precio total</button><button type="button" data-prop-lab-metric="unit" aria-pressed="${unit}" ${pair?'':'disabled'}>Precio por m²</button></div><button type="button" data-prop-lab-overlap aria-pressed="${overlay}" ${pair?'':'disabled'}>Superponer áreas</button></div>
 <div class="prop-lab-body" data-prop-lab-body>${propertyLabBody(a,b,unit,overlay)}</div>`:'<p class="prop-lab-note">Aún no hay propiedades registradas. Agrega una en «Mis cifras» para verla aquí; con dos podrás comparar.</p>'}
 <p role="status" class="sr-only" data-prop-lab-status></p><p class="prop-lab-note">Siluetas a escala relativa entre sí; no representan planos, forma ni distribución reales. Los precios no sustituyen un avalúo.</p>
 </section>`;
}
function propertyLabSelection(root){
 return {a:root?.querySelector('[data-prop-lab-a]')?.value,b:root?.querySelector('[data-prop-lab-b]')?.value,unit:root?.querySelector('[data-prop-lab-metric="unit"]')?.getAttribute('aria-pressed')==='true',overlay:root?.querySelector('[data-prop-lab-overlap]')?.getAttribute('aria-pressed')==='true'};
}
function refreshPropertyLab(records){
 const host=document.querySelector('[data-property-host]');if(!host)return;
 const root=host.querySelector('.prop-lab'),wasDemo=root?.querySelector('[data-prop-lab-example]')?.getAttribute('aria-pressed')==='true';
 propertyLabHosts.set(host,records);
 host.innerHTML=propertyLabMarkup(records,false,wasDemo?null:propertyLabSelection(root));
}
if(typeof document!=='undefined'){
 const recordsFor=host=>propertyLabHosts.get(host)??(typeof state!=='undefined'?state.properties:[]);
 function refreshPropertyLabControls(root){
  const host=root.closest('[data-property-host]'),demo=root.querySelector('[data-prop-lab-example]').getAttribute('aria-pressed')==='true';
  const list=demo?PROPERTY_LAB_EXAMPLES:propertyLabClean(recordsFor(host));
  const choice=propertyLabSelection(root);
  const a=list.find(x=>String(x.id)===choice.a),b=list.find(x=>String(x.id)===choice.b);
  if(!a)return;
  const match=propertyLabPair(a,b),over=root.querySelector('[data-prop-lab-overlap]'),unit=root.querySelector('[data-prop-lab-metric="unit"]');
  over.disabled=unit.disabled=!match;
  if(!match){over.setAttribute('aria-pressed','false');unit.setAttribute('aria-pressed','false');root.querySelector('[data-prop-lab-metric="total"]').setAttribute('aria-pressed','true');}
  const body=root.querySelector('[data-prop-lab-body]');
  const shapes=['.prop-area--a','.prop-area--b'];
  const before=shapes.map(sel=>body.querySelector(sel)?.getBBox?.());
  body.innerHTML=propertyLabBody(a,b,match&&choice.unit,match&&choice.overlay);
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   shapes.forEach((sel,i)=>{
    const shape=body.querySelector(sel),old=before[i];
    if(!old||!shape?.animate)return;
    const next=shape.getBBox(),dx=old.x+old.width/2-next.x-next.width/2;
    if(Math.abs(dx)+Math.abs(old.width-next.width)<.1)return;
    shape.animate([{transform:`translateX(${dx}px) scale(${old.width/next.width})`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.22,.78,.32,1)'});
   });
  }
  root.querySelector('[data-prop-lab-status]').textContent=root.querySelector('[data-prop-comparison]').textContent;
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-prop-lab-a],[data-prop-lab-b]'))refreshPropertyLabControls(e.target.closest('.prop-lab'));});
 document.addEventListener('click',e=>{
  const jump=e.target.closest('[data-prop-lab-edit],[data-prop-lab-back]');
  if(jump){const target=document.getElementById(jump.hasAttribute('data-prop-lab-edit')?'prop-name':'prop-lab-title');target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});return;}
  const b=e.target.closest('[data-prop-lab-metric],[data-prop-lab-overlap],[data-prop-lab-example]');if(!b||b.disabled)return;
  const root=b.closest('.prop-lab');
  if(b.hasAttribute('data-prop-lab-example')){
   const host=root.closest('[data-property-host]');host.innerHTML=propertyLabMarkup(recordsFor(host),b.getAttribute('aria-pressed')!=='true');host.querySelector('[data-prop-lab-example]').focus();return;
  }
  if(b.hasAttribute('data-prop-lab-overlap'))b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
  else root.querySelectorAll('[data-prop-lab-metric]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  refreshPropertyLabControls(root);
 });
}

