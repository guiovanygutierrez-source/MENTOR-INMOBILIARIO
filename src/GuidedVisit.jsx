import React, {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {olivoKey, readOlivoProgress, VISIT_IDS} from './olivo-progress.js';

const CASE = [
  {id:'area', title:'La sala y el metraje', prompt:'El anuncio ficticio dice 78 m² sin aclarar qué tipo de área. Ves el paso entre los muebles hacia el comedor. ¿Qué registrarías antes de comparar?',
   options:[
    ['Mediría el paso y, si es suficientemente ancho, usaría 78 m² como área privada.', 'Medir el paso dice si la distribución te funciona, no qué incluyen los 78 m².'],
    ['Anotaría que el paso es visible y pediría el plano con medidas y el tipo de área.', 'Separaste lo que ves, lo que dice el anuncio y la evidencia pendiente.'],
    ['Pediría el plano, pero mientras llega compararía con otros anuncios que tampoco aclaran el área.', 'Dos anuncios ambiguos pueden usar bases distintas. Aclara el tipo de área antes de comparar por metro cuadrado.'],
   ], correct:1, record:['El paso hacia el comedor se ve; aún no se midió.','El anuncio declara 78 m²; no sabemos qué incluye.','Pedir el plano y confirmar si el área es privada o construida.']},
  {id:'luz', title:'Ventanal, luz y ventilación', prompt:'En la imagen entra luz. ¿Qué puedes concluir y cómo lo comprobarías en el ejercicio?',
   options:[
    ['Daría por comprobada la luz y revisaría solo si las hojas abren.', 'La apertura sí requiere prueba, pero la foto no muestra cómo cambia la luz en otras horas.'],
    ['Preguntaría la orientación; si coincide con la foto, daría luz y ventilación por verificadas.', 'Conocer la orientación ayuda, pero no prueba cuánto asolea a otra hora ni si hay ventilación.'],
    ['Anotaría la luz de ese momento. Volvería a otra hora y probaría qué hojas abren.', 'Bien: la imagen aporta una observación puntual; la otra visita y la prueba de apertura aportan evidencia adicional.'],
   ], correct:2, record:['En la imagen entra luz junto al ventanal.','Que tenga la misma iluminación todo el día es una hipótesis.','Visitar en otro horario y comprobar qué hojas abren, ruido y ventilación.']},
  {id:'piso', title:'Piso y reparación', prompt:'En el caso, el vendedor dice que reparó parte del piso. En la imagen no se distingue el trabajo. ¿Cómo lo registrarías?',
   options:[
    ['Lo anotaría como informado, no verificado. Pediría motivo, fecha y alcance, y revisaría la zona.', 'Bien: no das por hecho que exista un defecto, ni que la reparación haya resuelto su causa.'],
    ['El piso se ve parejo. Si aparece un comprobante de pago, daría el punto por cerrado.', 'Un comprobante puede demostrar que se hizo un trabajo, no su causa ni el estado actual.'],
    ['Pediría un descuento por lo que costó la obra; si lo aceptan, dejaría de revisar el piso.', 'El descuento sirve para negociar, pero no aclara qué causó la reparación o si puede repetirse.'],
   ], correct:0, record:['La imagen no permite distinguir la reparación.','El vendedor afirma que se hizo un trabajo; falta corroborarlo.','Pedir fecha, motivo y alcance, y revisar la zona; valorar apoyo técnico si persiste la duda.']},
];

function EvidenceRecord({record}){
  return <dl><dt>Observé</dt><dd>{record[0]}</dd><dt>Supongo o me informaron</dt><dd>{record[1]}</dd><dt>Falta verificar</dt><dd>{record[2]}</dd></dl>;
}

export default function GuidedVisit({active,onSelect,nextModuleAvailable=false,panel,onNavigate,onProgress}){
  const key=olivoKey('visit');
  const [done,setDone]=useState(()=>readOlivoProgress(key,VISIT_IDS));
  const [responses,setResponses]=useState({});
  const [saved,setSaved]=useState(true);
  const formId=useId();
  useEffect(()=>onProgress?.(done.length,saved),[done.length,saved,onProgress]);
  const item=CASE[active];
  const response=responses[item.id];
  const legendRef=useRef(null);
  const focusNext=useRef(false);
  useLayoutEffect(()=>{
    if(!focusNext.current)return;
    focusNext.current=false;
    legendRef.current?.focus();
  },[active]);
  function advance(){
    focusNext.current=true;
    onSelect(active+1);
  }
  function save(next){
    try{localStorage.setItem(key,JSON.stringify(next));setSaved(true);}
    catch{setSaved(false);}
    setDone(next);
  }
  function answer(event){
    event.preventDefault();
    const chosen=new FormData(event.currentTarget).get('visit-choice');
    if(chosen===null || !/^[0-2]$/.test(chosen)) return;
    const value=Number(chosen);
    setResponses(current=>({...current,[item.id]:value}));
    if(value===item.correct && !done.includes(item.id)) save([...done,item.id]);
  }
  return <div className="guided-visit-work">
    <p className="guided-visit-progress" aria-live="polite">{done.length} de 3 verificaciones {saved?'guardadas':'completadas en esta sesión'}</p>
    <form className="guided-visit-question" key={item.id} onSubmit={answer} hidden={panel!=='decision'}>
      <fieldset>
        <legend ref={legendRef} tabIndex={-1}><span>{String(active+1).padStart(2,'0')} / 03</span> {item.title}</legend>
        <p>{item.prompt}</p>
        {item.options.map(([label],i)=><label key={label}><input type="radio" name="visit-choice" value={i} required defaultChecked={response===i} aria-describedby={formId}/><span>{label}</span></label>)}
      </fieldset>
      <button type="submit" className="button guided-visit-check">Comprobar decisión</button>
      <div id={formId} className="guided-visit-feedback" aria-live="polite">
        {response!==undefined&&<p><strong>{response===item.correct?(saved?'Verificación guardada. ':'Verificación en esta sesión. '):'Piénsalo otra vez. '}</strong>{item.options[response][1]}</p>}
      </div>
      {done.includes(item.id)&&(response===undefined||response===item.correct)&&<section className="guided-visit-entries guided-visit-saved-evidence" aria-label="Evidencia de esta parada">
        <h4>{saved?'Lo que guardaste en esta parada':'Lo que registraste para esta sesión'}</h4><EvidenceRecord record={item.record}/>
      </section>}
      {done.includes(item.id)&&active<2&&<button type="button" className="button button-outline" onClick={advance}>Siguiente parada →</button>}
      {active===2&&done.length===3&&<p>Ficha completa. Ábrela para revisar las tres evidencias y continuar.</p>}
    </form>
    <div className="guided-visit-record" hidden={panel!=='ficha'}>
      <p>Verificaciones registradas: <strong>{done.length}/3</strong></p>
      {!done.length?<p>Al comprobar una decisión, aparecerá aquí la evidencia que debes llevar al expediente.</p>:
        <div className="guided-visit-entries">{CASE.filter(entry=>done.includes(entry.id)).map(entry=><section key={entry.id} aria-label={entry.title}>
          <h4>{entry.title}</h4><EvidenceRecord record={entry.record}/>
        </section>)}</div>}
      <p>{saved?'Se guarda en este navegador, no en tu cuenta.':'No se pudo guardar en este navegador; puedes seguir practicando en esta sesión.'}</p>
    </div>
    {panel==='ficha'&&done.length===3&&<div className="guided-visit-completion"><strong>Ficha lista para la siguiente decisión.</strong><p>Antes de negociar, identifica cuál de las tres verificaciones mantendrías pendiente y por qué. Aún puedes repasar el caso; esta práctica no cambia la nota del módulo.</p>
      {nextModuleAvailable
        ? <a className="button button-outline olivo-next-link" href="#leccion/7" onClick={onNavigate}>Continuar al módulo 7: revisión documental →</a>
        : <><p>Aprueba la evaluación del módulo 6 para abrir la revisión documental del módulo 7.</p><a className="button button-outline olivo-next-link" href="#lesson-quiz" data-scroll-academic onClick={()=>setTimeout(()=>onNavigate?.('quiz'),0)}>Ir a la evaluación del módulo 6 →</a></>}
      <details><summary>Aplica el criterio a otro apartamento</summary><p>Ves un balcón sin medir y un marco de ventana distinto. El anuncio dice «80 m² + balcón» y el asesor atribuye el cambio de ventana a filtraciones. ¿Qué observaste, qué te informaron y qué comprobarías antes de separar?</p><p>Contrasta tu respuesta: identifica los dos hechos que viste, pide el plano y la base de área, solicita respaldo y alcance del arreglo, y explica qué compromiso dejarías pendiente.</p></details>
    </div>}
  </div>;
}
