import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import baselineImage from './media/apartment-panorama.webp';
import GuidedVisit from './GuidedVisit.jsx';
import './olivo-immersive.css';

const imageFiles = import.meta.glob('./media/olivo-{sala,comedor,balcon}.webp', {eager:true, query:'?url', import:'default'});
const ROOMS = [
  {id:'sala', title:'Sala', check:'Circulación y metraje', focus:'54% 53%', map:[46,44,54,56],
    alt:'Sala del apartamento ficticio, con un paso entre los muebles que conecta con el comedor.',
    observation:'Mira el paso entre los muebles. Que se vea despejado no te dice cuántos metros privados tiene la vivienda.',
    routes:[['comedor',30,65,28],['balcon',73,57,72]]},
  {id:'balcon', title:'Balcón', check:'Luz y ventilación', focus:'55% 52%', map:[46,0,54,44],
    alt:'Vista desde el umbral del balcón ficticio, con luz en el ventanal y los cerros al fondo.',
    observation:'Fíjate en la luz junto al ventanal. Una foto no muestra cómo cambia durante el día ni qué hojas abren.',
    routes:[['sala',39,67,27]]},
  {id:'comedor', title:'Comedor', check:'Piso y reparación', focus:'53% 55%', map:[0,44,46,56],
    alt:'Comedor ficticio con mesa de piedra y suelo de madera continuo hacia la sala.',
    observation:'Mira el piso alrededor de la mesa. El vendedor dice que hubo un arreglo; la imagen no permite confirmarlo.',
    routes:[['sala',66,68,72]]},
];
const byId=id=>ROOMS.findIndex(room=>room.id===id);
const sources=ROOMS.map(room=>imageFiles[`./media/olivo-${room.id}.webp`]||baselineImage);

export default function ApartmentPanorama({nextModuleAvailable=false}){
  const [active,setActive]=useState(0), [failed,setFailed]=useState({});
  const [panel,setPanel]=useState(null), [count,setCount]=useState(0);
  const [map,setMap]=useState(false), [sessionOnly,setSessionOnly]=useState(false);
  const dialog=useRef(null), title=useRef(null), panelTitle=useRef(null), focusPanel=useRef(false), lastControl=useRef(null);
  const panelId=useId(), titleId=useId(), mapId=useId();
  const room=ROOMS[active];
  const updateProgress=useCallback((total,saved)=>{setCount(total);setSessionOnly(!saved);},[]);

  useEffect(()=>{
    const node=dialog.current;
    if(!node)return;
    node.showModal();
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    title.current?.focus({preventScroll:true});
    // Native window handles Esc and keeps Tab inside the viewer.
    return ()=>{document.body.style.overflow=oldOverflow;};
  },[]);
  useEffect(()=>{
    if(focusPanel.current && panel){
      focusPanel.current=false;
      panelTitle.current?.focus({preventScroll:true});
    }
  },[panel]);
  const focusRoom=()=>requestAnimationFrame(()=>title.current?.focus({preventScroll:true}));
  function closeLesson(restoreFocus=true){
    const trigger=dialog.current?.closest('.apartment-tour')?.querySelector('[data-open-apartment-tour]');
    trigger?.click(); // The existing host owns the lazy root and resets aria-expanded.
    if(restoreFocus) requestAnimationFrame(()=>trigger?.focus({preventScroll:true}));
  }
  function navigateFromFicha(target){
    closeLesson(false);
    if(target==='quiz')requestAnimationFrame(()=>{
      const quiz=document.getElementById('lesson-quiz');
      const heading=quiz?.querySelector('h2');
      quiz?.scrollIntoView({block:'start',behavior:'instant'});
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    });
  }
  function travel(index,fromStage=false){
    if(index<0||index===active)return;
    setActive(index);
    if(fromStage)focusRoom();
  }
  function togglePanel(name,event){
    if(panel===name){setPanel(null);return;}
    lastControl.current=event.currentTarget;
    focusPanel.current=true;
    setPanel(name);
  }
  function closePanel(){
    setPanel(null);
    requestAnimationFrame(()=>lastControl.current?.focus({preventScroll:true}));
  }
  function keyTravel(event){
    if(event.target!==title.current||event.altKey||event.ctrlKey||event.metaKey) return;
    const options=room.routes.map(([id])=>byId(id));
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      travel(event.key==='ArrowRight'?options.at(-1):options[0],true);
    }
  }
  return <dialog ref={dialog} className="olivo-immersive" aria-labelledby={titleId} onClose={()=>closeLesson()}>
    <div className="olivo-immersive-frame" data-olivo-room={room.id}>
      <div className="olivo-photo" aria-label={room.title}>
        {!failed[room.id]
          ? <img key={room.id} src={sources[active]} alt={room.alt} style={{objectPosition:room.focus}} decoding="async" draggable={false} onError={()=>setFailed(old=>({...old,[room.id]:true}))}/>
          : <div className="olivo-photo-error">La foto no cargó. Puedes recorrer el plano y continuar con la decisión.</div>}
        <div className="olivo-floor-links" aria-label="Conexiones de esta vista">
          {room.routes.map(([destination,x,y,mobileX])=>{
            const index=byId(destination);
            return <button key={destination} type="button" className="olivo-floor-link" data-olivo-go={destination} style={{'--pin-x':x+'%','--pin-y':y+'%','--pin-mobile-x':mobileX+'%'}} onClick={()=>travel(index,true)}>
              <span className="olivo-floor-dot" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3.5 12.5 12 4m0 0H6.5M12 4v5.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>{ROOMS[index].title}</span>
            </button>;
          })}
        </div>
      </div>
      <header className="olivo-immersive-head">
        <div><p>Apartamento de práctica · Caso ficticio</p><h3 ref={title} tabIndex={-1} id={titleId} onKeyDown={keyTravel}>{room.title}</h3></div>
        <button className="olivo-icon-button" type="button" aria-label="Cerrar visita y volver a la lección" onClick={()=>closeLesson()}>×</button>
      </header>
      <div className="olivo-map-dock">
        <button className="olivo-control" type="button" aria-expanded={map} aria-controls={mapId} onClick={()=>setMap(!map)}>Plano</button>
        <div hidden={!map} id={mapId} data-olivo-map className="olivo-mini-map">
          <p>Plano esquemático · sin escala</p>
          <div className="olivo-map-rooms">
            {ROOMS.map(({id,title:label,map:[x,y,w,h]},index)=><button type="button" key={id} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}} aria-current={active===index?'location':undefined} onClick={()=>travel(index,true)}>{label}</button>)}
          </div>
        </div>
      </div>
      <aside className="olivo-visit-panel" id={panelId} aria-labelledby={panelId+'-title'} hidden={!panel}>
        <div className="olivo-panel-heading"><h4 ref={panelTitle} tabIndex={-1} id={panelId+'-title'}>{panel==='ficha'?'Ficha de visita':'Decisión de visita'}</h4><button type="button" className="olivo-icon-button" aria-label="Cerrar panel de visita" onClick={closePanel}>×</button></div>
        <GuidedVisit active={active} onSelect={travel} nextModuleAvailable={nextModuleAvailable} panel={panel} onNavigate={navigateFromFicha} onProgress={updateProgress}/>
      </aside>
      <footer className="olivo-immersive-footer">
        <div className="olivo-observation" aria-live="polite"><strong>{room.check}</strong><span>{room.observation}</span></div>
        <div className="olivo-control-bar" aria-label="Controles de la visita">
          <div className="olivo-room-shortcuts" role="group" aria-label="Ir a una vista">
            {ROOMS.map(({id,title:label},i)=><button key={id} type="button" className="olivo-control" data-apartment-stop={i+1} aria-pressed={active===i} onClick={()=>travel(i)}>{label}</button>)}
          </div>
          <div className="olivo-panel-shortcuts">
            <button type="button" className="olivo-control olivo-action" data-olivo-panel="decision" aria-controls={panelId} aria-expanded={panel==='decision'} onClick={event=>togglePanel('decision',event)}>Tomar decisión</button>
            <button type="button" className="olivo-control" data-olivo-panel="ficha" aria-controls={panelId} aria-expanded={panel==='ficha'} onClick={event=>togglePanel('ficha',event)} aria-label={`Ficha de visita: ${count} de 3 verificaciones ${sessionOnly?'en esta sesión':'guardadas'}`}>Ficha <span>{count}/3</span></button>
          </div>
        </div>
      </footer>
    </div>
  </dialog>;
}
