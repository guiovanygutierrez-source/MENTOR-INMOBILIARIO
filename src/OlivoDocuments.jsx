import React,{useId,useState} from 'react';
import {olivoKey,readOlivoProgress,VISIT_IDS,DOCUMENT_IDS} from './olivo-progress.js';

const CONTRASTS = {
  identidad:'La torre coincide, pero la ficha de visita identifica la unidad 402 y el extracto corresponde a la 204.',
  metraje:'El anuncio dice 78 m² sin explicar la base. El extracto dice 68 m² de área privada. Todavía no puedes comparar ambos datos como si fueran la misma medida.',
  parqueadero:'El anuncio dice «parqueadero privado». El extracto identifica el apartamento, pero no muestra qué cupo ni qué derecho se incluyen.',
};
const DISCREPANCIES = [
  {id:'identidad', title:'Identidad del folio', prompt:'La dirección general coincide, pero el extracto identifica a otra unidad. ¿Qué harías con esa evidencia?',
   evidence:[['Ficha ficticia de la visita','Apartamento de práctica · unidad 402','El anuncio identifica la torre y su dirección general.'],['Extracto registral ficticio recibido','Misma torre · unidad 204','El contacto dice que el documento basta porque coincide la dirección general.']],
   choices:[
    ['La dirección coincide; usaría el extracto como documento del apartamento visitado.','Una misma dirección general puede tener unidades y folios distintos.'],
    ['Anotaría la discrepancia y pediría el certificado del folio de la unidad 402, verificando la coincidencia por un canal oficial.','Bien: el extracto no identifica el apartamento de práctica. Concilia unidad y matrícula antes de atribuirle titulares, cargas o anexos.'],
    ['Tomaría la discrepancia como prueba de fraude y descartaría el apartamento.','La discrepancia es un motivo para pausar y verificar; no permite concluir por qué se entregó el documento equivocado.'],
   ], correct:1, pending:'Conciliar unidad y matrícula: el extracto de la unidad 204 no sirve para concluir sobre la unidad 402.'},
  {id:'metraje', title:'Metraje', prompt:'¿Qué dejarías anotado antes de comparar el precio por metro cuadrado?',
   evidence:[['Anuncio ficticio','78 m²','El anuncio no indica qué tipo de área es.'],['Extracto didáctico de la escritura','68 m² de área privada','La ficha corresponde al apartamento de práctica.']],
   choices:[
    ['Usaría 68 m² como área privada y asumiría que los otros 10 m² son zonas comunes.','El extracto identifica 68 m² privados, pero no explica a qué corresponden los otros 10 m².'],
    ['Registraría ambos datos y pediría por escrito qué incluye cada cifra y documentos que permitan compararlas.','Bien: pueden ser bases distintas. Confirma qué mide cada fuente antes de comparar o afirmar que hay un error.'],
    ['Usaría 78 m² como área construida y compararía con anuncios que digan lo mismo.','Comparar sobre una misma base es correcto. En este caso todavía no sabes si los 78 m² son construidos.'],
   ], correct:1, pending:'Conciliar los 78 m² del anuncio con los 68 m² privados del extracto. Pedir el plano con medidas y una explicación escrita de qué incluye cada cifra.'},
  {id:'parqueadero', title:'Parqueadero', prompt:'¿Qué falta para incluir el parqueadero al evaluar la oferta?',
   evidence:[['Anuncio ficticio','«Parqueadero privado»','No indica el número del cupo ni qué derecho se incluye.'],['Extracto didáctico del apartamento','El soporte solo identifica el apartamento','No alcanza para determinar si un cupo específico está incluido.']],
   choices:[
    ['Pediría que me muestren el cupo y que lo confirmen por escrito; con eso lo daría por acreditado.','Identificarlo y dejar constancia del anuncio ayuda. Eso por sí solo no acredita qué derecho se incluye en la venta.'],
    ['Como el extracto no lo menciona, lo clasificaría como cupo común.','Puedes dejarlo fuera de la comparación mientras aclaras el dato. El silencio del extracto no demuestra que sea común.'],
    ['Pediría la identificación del cupo y el soporte que aclare si se vende o si solo hay un derecho de uso.','Bien: según el caso, el soporte puede ser la escritura, el reglamento o el folio del cupo si tiene uno propio. La afirmación del anuncio no basta.'],
   ], correct:2, pending:'Identificar el cupo y verificar con documentos si se incluye como propiedad o como derecho de uso antes de incorporarlo a la oferta.'},
];

export default function OlivoDocuments(){
  const docsKey=olivoKey('documents');
  const [visit]=useState(()=>readOlivoProgress(olivoKey('visit'),VISIT_IDS));
  const [done,setDone]=useState(()=>readOlivoProgress(docsKey,DOCUMENT_IDS));
  const [active,setActive]=useState(0);
  const [replies,setReplies]=useState({});
  const [saved,setSaved]=useState(true);
  const [marks,setMarks]=useState({});
  const guideId=useId();
  const contrastId=useId();
  const item=DISCREPANCIES[active], reply=replies[item.id];
  const marked=marks[item.id] || [false,false];
  const count=marked.filter(Boolean).length;
  function toggleMark(index){
    setMarks(current=>{
      const next=[...(current[item.id]||[false,false])];
      next[index]=!next[index];
      return {...current,[item.id]:next};
    });
  }
  function check(event){
    event.preventDefault();
    const raw=new FormData(event.currentTarget).get('doc-choice');
    if(typeof raw!=='string'||!/^[0-2]$/.test(raw))return;
    const pick=Number(raw);
    setReplies(values=>({...values,[item.id]:pick}));
    if(pick!==item.correct||done.includes(item.id))return;
    const next=[...done,item.id];
    try{localStorage.setItem(docsKey,JSON.stringify(next));setSaved(true);}
    catch{setSaved(false);}
    setDone(next);
  }
  return <div className="olivo-document-work">
    <details className="guided-visit-record olivo-handoff" open>
      <summary>Verificaciones del módulo 6 <span>{visit.length}/3</span></summary>
      {visit.length===0?<p>No hay verificaciones guardadas en este navegador. Puedes practicar aquí con las evidencias del caso simulado.</p>:
        <ul>{visit.includes('area')&&<li>Metraje: en la visita quedó pendiente confirmar qué incluyen los 78 m².</li>}{visit.includes('luz')&&<li>Ventanal: la luz de una foto no demuestra el comportamiento a otras horas.</li>}{visit.includes('piso')&&<li>Piso: la reparación informada sigue pendiente de respaldo.</li>}</ul>}
    </details>
    <p className="apartment-tour-note">Apartamento, cifras y extractos ficticios. No son documentos válidos para una compra.</p>
    <div className="apartment-tour-actions" role="group" aria-label="Discrepancias del expediente">
      {DISCREPANCIES.map(({id,title},i)=><button type="button" key={id} className="button button-outline button-small" aria-pressed={i===active} onClick={()=>setActive(i)}>{String(i+1).padStart(2,'0')} · {title}</button>)}
    </div>
    <p className="olivo-contrast-instruction">Si quieres ver el contraste, marca el dato de cada tarjeta. También puedes responder directamente.</p>
    <div className="olivo-documents" role="group" aria-label="Evidencias de la discrepancia">
      {item.evidence.map(([source,value,detail],index)=><article key={source} className="olivo-document" data-evidence-marked={marked[index]}>
        <p className="olivo-document-label">{source}</p><h3>{marked[index]?<mark>{value}</mark>:value}</h3><p>{detail}</p>
        <button type="button" className="button button-outline button-small olivo-evidence-mark" aria-label={`Marcar dato ${index+1}: ${source}`} aria-pressed={marked[index]} aria-controls={contrastId} onClick={()=>toggleMark(index)}>Marcar dato {index+1}{marked[index]&&<span aria-hidden="true"> ✓</span>}</button>
      </article>)}
    </div>
    <div className="olivo-contrast-result" id={contrastId} role="status">
      {count===1?<p>1 de 2 datos marcados. Marca el otro para ver qué cambia.</p>:count===2?<p><strong>Qué cambia entre las fuentes:</strong> {CONTRASTS[item.id]}</p>:null}
    </div>
    <form key={item.id} className="guided-visit-question" onSubmit={check}>
      <fieldset>
        <legend>{item.prompt}</legend>
        {item.choices.map(([label],i)=><label key={label}><input type="radio" required name="doc-choice" value={i} defaultChecked={reply===i} aria-describedby={guideId}/><span>{label}</span></label>)}
      </fieldset>
      <button className="button guided-visit-check" type="submit">Comprobar criterio</button>
      <div className="guided-visit-feedback" id={guideId} aria-live="polite">{reply!==undefined&&<p><strong>{reply===item.correct?'Pendiente añadido. ':'Vuelve a revisar. '}</strong>{item.choices[reply][1]}</p>}</div>
    </form>
    <details className="guided-visit-record olivo-doc-checklist">
      <summary>Pendientes antes de negociar <span>{done.length}/{DISCREPANCIES.length}</span></summary>
      {done.length?<ul>{DISCREPANCIES.filter(x=>done.includes(x.id)).map(x=><li key={x.id}>{x.pending}</li>)}</ul>:<p>Al comprobar tus decisiones aparecerá aquí lo que falta verificar.</p>}
      <p>{saved?'Guardado en este navegador, sin cambiar tu nota ni sincronizar con tu cuenta.':'No se pudo guardar; la práctica sigue disponible durante esta sesión.'}</p>
    </details>
    {done.length===DISCREPANCIES.length&&<div className="guided-visit-completion" role="status"><strong>Ya tienes tres verificaciones para la negociación.</strong><p>En una operación real, un profesional puede ayudarte a valorar los documentos y lo que todavía falta comprobar.</p></div>}
  </div>;
}
