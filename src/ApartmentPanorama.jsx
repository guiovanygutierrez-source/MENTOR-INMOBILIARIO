import React, {useEffect, useId, useRef, useState} from 'react';
import panorama from './media/apartment-panorama.webp';
import GuidedVisit from './GuidedVisit.jsx';

const STOPS = [
  {label:'Área útil', focus:.49, point:[50,68]},
  {label:'Luz y ventilación', focus:.98, point:[84,42]},
  {label:'Acabados', focus:.03, point:[21,61]},
];
const clamp = (value,min,max)=>Math.min(max,Math.max(min,value));
const limit = node=>Math.max(0,node.scrollWidth-node.clientWidth);

export default function ApartmentPanorama({nextModuleAvailable=false}){
  const [active,setActive]=useState(0);
  const [failed,setFailed]=useState(false);
  const viewport=useRef(null), gesture=useRef(null), position=useRef(STOPS[0].focus);
  const notesId=useId(), detailsId=useId();
  const moveTo=fraction=>{
    const node=viewport.current;
    if(!node) return;
    position.current=clamp(fraction,0,1);
    node.scrollLeft=position.current*limit(node);
  };
  useEffect(()=>{
    const node=viewport.current;
    if(!node) return;
    const resize=()=>{ node.scrollLeft=position.current*limit(node); };
    resize();
    if(typeof ResizeObserver==='undefined') return;
    const observer=new ResizeObserver(resize);
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  const onScroll=()=>{
    const node=viewport.current;
    if(node && limit(node)>0) position.current=clamp(node.scrollLeft/limit(node),0,1);
  };
  const onKeyDown=event=>{
    const node=event.currentTarget;
    const max=limit(node);
    if(event.target!==node || !max || event.altKey || event.ctrlKey || event.metaKey) return;
    const amount=node.clientWidth*(event.shiftKey ? .44 : .17);
    const destinations={ArrowLeft:node.scrollLeft-amount,ArrowRight:node.scrollLeft+amount,Home:0,End:max};
    if(!Object.hasOwn(destinations,event.key)) return;
    event.preventDefault();
    moveTo(destinations[event.key]/max);
  };
  const onPointerDown=event=>{
    if(event.target.closest('button') || event.isPrimary===false || event.button!==0 || !limit(event.currentTarget)) return;
    gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY,left:event.currentTarget.scrollLeft,axis:null};
  };
  const onPointerMove=event=>{
    const drag=gesture.current;
    if(!drag || event.pointerId!==drag.id) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7) return;
      drag.axis=Math.abs(dx)>=Math.abs(dy)?'horizontal':'vertical';
      if(drag.axis==='horizontal'){
        event.currentTarget.setPointerCapture?.(event.pointerId);
        event.currentTarget.dataset.dragging='true';
      }
    }
    if(drag.axis==='horizontal' && limit(event.currentTarget)>0){
      moveTo((drag.left-dx)/limit(event.currentTarget));
    }
  };
  const endPointer=event=>{
    if(gesture.current?.id!==event.pointerId) return;
    gesture.current=null;
    delete event.currentTarget.dataset.dragging;
  };
  const choose=index=>{setActive(index);moveTo(STOPS[index].focus);};
  return <div className="apartment-panorama" data-apartment-tour-mode="panorama">
    <div ref={viewport} data-panorama-viewport className="apartment-tour-viewport apartment-panorama-viewport" tabIndex={failed?undefined:0} role="region" aria-label="Panorámica de la sala comedor" aria-describedby={notesId} onKeyDown={onKeyDown} onScroll={onScroll} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerLeave={event=>{if(gesture.current?.axis!=='horizontal')endPointer(event);}} onPointerCancel={endPointer} onLostPointerCapture={event=>{if(event.target===event.currentTarget) endPointer(event);}}>
      {failed?<p className="apartment-panorama-unavailable" role="status">No se pudo cargar la imagen. Las tres observaciones siguen disponibles.</p>:
        <div className="apartment-panorama-track">
          <img src={panorama} className="apartment-panorama-image" alt="Sala con sofá verde oliva, comedor de piedra y ventanales hacia los cerros." decoding="async" draggable={false} onLoad={()=>moveTo(position.current)} onError={()=>setFailed(true)}/>
          {STOPS.map(({label,point},i)=><button type="button" key={label} tabIndex={-1} className="apartment-panorama-pin" style={{left:point[0]+'%',top:point[1]+'%'}} aria-label={`Examinar ${label.toLowerCase()}`} aria-pressed={active===i} onClick={()=>choose(i)}>{String(i+1).padStart(2,'0')}</button>)}
        </div>}
    </div>
    <p className="apartment-tour-note" id={notesId}>{failed?'La guía de visita sigue disponible.':'Arrastra hacia los lados, usa las flechas o toca un punto numerado.'} Interior ficticio generado; no es una propiedad en venta.</p>
    <div className="apartment-tour-actions" role="group" aria-label="Paradas de la visita">{STOPS.map(({label},i)=><button key={label} className="button button-outline button-small" type="button" aria-controls={detailsId} aria-pressed={active===i} data-apartment-stop={i+1} onClick={()=>choose(i)}>{String(i+1).padStart(2,'0')} · {label}</button>)}</div>
    <div id={detailsId}><GuidedVisit active={active} onSelect={choose} nextModuleAvailable={nextModuleAvailable}/></div>
  </div>;
}
