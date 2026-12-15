'use strict';
const PROPERTY_LAB_ADS=[
 {id:'a',label:'Anuncio A',price:270000000,area:68,type:'privada'},
 {id:'b',label:'Anuncio B',price:287000000,area:70,type:'privada'},
 {id:'c',label:'Anuncio C',price:260000000,area:65,type:'privada'},
 {id:'d',label:'Anuncio D',price:275000000,area:70,type:null},
];
function propertyLabMoney(value){return '$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(value);}
function propertyLabMarkup(){
 const options=initial=>PROPERTY_LAB_ADS.map(a=>`<option value="${a.id}" ${a.id===initial?'selected':''}>${a.label} · ${a.area} m² ${a.type?'privados':'sin tipo de área'}</option>`).join('');
 return `<section class="prop-lab" aria-labelledby="prop-lab-title">
  <header><p>LABORATORIO DE PROPIEDADES / AVISOS FICTICIOS</p><h2 id="prop-lab-title">El área cambia la comparación.</h2><span>Compara dos precios pedidos y mira lo que cambia al expresarlos por m² privado.</span></header>
  <div class="prop-lab-picks"><label>Primera propiedad<select data-prop-lab-a>${options('a')}</select></label><label>Segunda propiedad<select data-prop-lab-b>${options('b')}</select></label></div>
  <div class="prop-lab-controls"><div role="group" aria-label="Cómo mostrar el precio"><button type="button" data-prop-lab-metric="total" aria-pressed="true">Precio total</button><button type="button" data-prop-lab-metric="unit" aria-pressed="false">Precio por m²</button></div><button type="button" data-prop-lab-overlap aria-pressed="false">Superponer áreas</button></div>
  <div class="prop-lab-body" data-prop-lab-body>${propertyLabBody(PROPERTY_LAB_ADS[0],PROPERTY_LAB_ADS[1],false,false)}</div>
  <p role="status" class="sr-only" data-prop-lab-status></p>
  <p class="prop-lab-note">Las siluetas equivalen a la superficie en la misma escala; no muestran distribución ni dimensiones reales. Los precios son de anuncios ficticios, no avalúos ni precios de cierre.</p>
 </section>`;
}
function propertyLabBody(a,b,unit,overlay){
 const same=a.id===b.id, comparable=!!a.type&&a.type===b.type&&!same;
 const originA=overlay?210:100, originB=overlay?210:320;
 const shape=(item,x,name)=>{
  if(!item.type)return '';
  const size=Math.sqrt(item.area)*13.5;
  return `<rect class="prop-area--${name}" x="${x-size/2}" y="${82-size/2}" width="${size}" height="${size}" rx="1" />`;
 };
 const card=(item,tag)=>`<article class="prop-item prop-item--${tag}"><strong>${item.label}</strong><span>${item.area} m² ${item.type?'privados':'sin tipo informado'}</span><b>${unit?(item.type?propertyLabMoney(item.price/item.area)+' / m²':'Sin base comparable'):propertyLabMoney(item.price)}</b>${!item.type?'<small>No comparable todavía</small>':''}</article>`;
 const reason=same?'Elige dos anuncios distintos para contrastar.':!comparable?'El anuncio con área sin identificar no se puede comparar por m² ni superponer. Pide al vendedor el área privada y su soporte.':`Ambos anuncian área privada. Diferencia de superficie: ${Math.abs(a.area-b.area)} m².`;
 return `<div class="prop-lab-graphic"><svg viewBox="0 0 420 165" aria-hidden="true"><path d="M23 146H398 M28 25V146 M392 25V146" fill="none" stroke="#537082" stroke-dasharray="3 4"/>${shape(a,originA,'a')}${shape(b,originB,'b')}${!a.type?`<text x="${originA}" y="89">Sin tipo</text>`:''}${!b.type?`<text x="${originB}" y="89">Sin tipo</text>`:''}</svg></div><div class="prop-lab-values">${card(a,'a')}${card(b,'b')}</div><p class="prop-lab-note" data-prop-comparison>${reason}</p>`;
}
if(typeof document!=='undefined'){
 function refreshPropertyLab(root){
  const a=PROPERTY_LAB_ADS.find(x=>x.id===root.querySelector('[data-prop-lab-a]').value)||PROPERTY_LAB_ADS[0];
  const b=PROPERTY_LAB_ADS.find(x=>x.id===root.querySelector('[data-prop-lab-b]').value)||PROPERTY_LAB_ADS[1];
  const overlay=root.querySelector('[data-prop-lab-overlap]');
  overlay.disabled=!a.type||a.type!==b.type||a.id===b.id;
  if(overlay.disabled)overlay.setAttribute('aria-pressed','false');
  const unit=root.querySelector('[data-prop-lab-metric="unit"]').getAttribute('aria-pressed')==='true';
  const body=root.querySelector('[data-prop-lab-body]');
  const boxes=['.prop-area--a','.prop-area--b'];
  const before=boxes.map(sel=>body.querySelector(sel)?.getBBox());
  body.innerHTML=propertyLabBody(a,b,unit,overlay.getAttribute('aria-pressed')==='true');
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   boxes.forEach((sel,i)=>{
    const piece=body.querySelector(sel),old=before[i];
    if(!old||!piece?.animate)return;
    const next=piece.getBBox(), dx=old.x+old.width/2-next.x-next.width/2, dy=old.y+old.height/2-next.y-next.height/2;
    if(Math.abs(dx)+Math.abs(dy)+Math.abs(old.width-next.width)<.1)return;
    piece.animate([{transform:`translate(${dx}px,${dy}px) scale(${old.width/next.width})`},{transform:'none'}],{duration:310,easing:'cubic-bezier(.22,.78,.32,1)'});
   });
  }
  root.querySelector('[data-prop-lab-status]').textContent=root.querySelector('[data-prop-comparison]').textContent;
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-prop-lab-a],[data-prop-lab-b]'))refreshPropertyLab(e.target.closest('.prop-lab'));});
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-prop-lab-metric],[data-prop-lab-overlap]');if(!button||button.disabled)return;
  const root=button.closest('.prop-lab');
  if(button.hasAttribute('data-prop-lab-overlap'))button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
  else root.querySelectorAll('[data-prop-lab-metric]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  refreshPropertyLab(root);
 });
}
