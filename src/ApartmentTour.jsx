import React, { useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';

const STOPS = [
  { name:'Área útil', pos:[5.8,4.3,7.7], look:[-.25,.65,-.35], title:'Mide el espacio que realmente usarás', text:'Mide la sala y comprueba el paso entre sofá, mesa y puerta. Pide el plano con medidas y confirma si el área anunciada es privada o construida.', point:[96,126] },
  { name:'Luz y ventilación', pos:[2.7,2.55,4.7], look:[.15,1.6,-3.5], title:'Visita a otra hora del día', text:'Abre las ventanas durante la visita. Observa luz natural, ruido, privacidad y ventilación. Pregunta si una futura construcción podría cambiar la vista.', point:[170,69] },
  { name:'Visita técnica', pos:[5.45,2.9,3.6], look:[1.7,.72,-1.28], title:'Pregunta por lo que no se aprecia en una foto', text:'Revisa muros, ventanas y acabados con buena luz. Pregunta por filtraciones y reparaciones, y pide los valores de administración y cuotas extraordinarias antes de presupuestar.', point:[220,117] },
];

function Box({p,s,c,rotation}) {
  return <mesh position={p} rotation={rotation}><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.86}/></mesh>;
}

function Room() {
  const oak='#8c603d', fabric='#586257', frame='#29302d', stone='#d8c7aa', plaster='#c6b59c';
  return <>
    <color attach="background" args={['#191c18']}/><fog attach="fog" args={['#191c18',15,32]}/>
    <hemisphereLight color="#f0e0c7" groundColor="#68543c" intensity={2.15}/>
    <directionalLight position={[3,7,1]} color="#fff2d9" intensity={2.35}/>
    <directionalLight position={[0,3,-6]} color="#a8c2cc" intensity={1.3}/>
    <Box p={[0,-.14,-.05]} s={[8.35,.27,7.5]} c={frame}/>
    {Array.from({length:14},(_,i)=><Box key={i} p={[-3.9+i*.60,.005,-.05]} s={[.587,.034,7.36]} c={['#785032','#82583a','#735031'][i%3]}/>)}
    <Box p={[-4.13,1.65,-.08]} s={[.22,3.3,7.5]} c={plaster}/>
    <Box p={[0,.34,-3.72]} s={[8.2,.68,.18]} c={plaster}/>
    <Box p={[0,3.07,-3.72]} s={[8.2,.46,.2]} c={plaster}/>
    <Box p={[-3.5,1.74,-3.72]} s={[1.37,2.3,.2]} c={plaster}/>
    <Box p={[3.61,1.73,-3.72]} s={[1.1,2.3,.2]} c={plaster}/>
    {[-2.82,-1.39,.06,1.51,3.05].map(x=><Box key={x} p={[x,1.73,-3.71]} s={[.075,2.22,.23]} c={frame}/>)}
    {[.71,1.47,2.81].map(y=><Box key={y} p={[.11,y,-3.71]} s={[5.99,.074,.23]} c={frame}/>)}
    <Box p={[.13,.4,-4.29]} s={[6.15,.15,1.21]} c="#a7a794"/>
    <Box p={[.13,1.04,-4.88]} s={[6.15,.052,.055]} c={frame}/>
    {[-2.84,-1.45,.06,1.55,3.1].map(x=><Box key={x} p={[x,.74,-4.88]} s={[.041,.66,.055]} c={frame}/>)}
    {[[-5.4,.8,-8],[3.7,1.6,-10],[6.3,1.5,-10],[-1.8,.5,-12],[1.03,.72,-13]].map(([x,y,z],i)=><Box key={i} p={[x,y-1,z]} s={[1.4,2+y,1.1]} c={['#526264','#7a8580','#687571','#56646a','#89978c'][i]}/>)}
    <Box p={[-1.64,.05,.83]} s={[4.12,.045,3.61]} c="#c4a783"/>
    {[-.88,2.53].map(z=><Box key={z} p={[-1.64,.078,z]} s={[4.1,.013,.038]} c="#986a4c"/>)}
    <Box p={[-2.12,.33,-.31]} s={[2.82,.43,1.03]} c={fabric}/>
    <Box p={[-2.12,.69,-.79]} s={[2.8,.83,.23]} c={fabric}/>
    {[-3.52,-.72].map(x=><Box key={x} p={[x,.56,-.3]} s={[.23,.57,1.08]} c={fabric}/>)}
    {[-2.96,-2.12,-1.28].map((x,i)=><Box key={x} p={[x,.63,-.22]} s={[.79,.19,.71]} c={i===1?'#737c6e':'#687365'}/>)}
    <Box p={[-2.99,.91,-.62]} s={[.39,.38,.15]} c="#cf9b75" rotation={[.2,0,-.23]}/>
    <Box p={[-1.37,.88,-.63]} s={[.38,.36,.15]} c="#b8a68d" rotation={[.2,0,.2]}/>
    <Box p={[-1.64,.42,1.13]} s={[1.65,.093,.84]} c={oak}/>
    {[-2.34,-.94].map(x=><Box key={x} p={[x,.2,1.13]} s={[.09,.38,.63]} c={frame}/>)}
    <Box p={[-1.79,.491,1.01]} s={[.36,.05,.22]} c="#b66e54" rotation={[0,.14,0]}/>
    <Box p={[2.23,.8,-1.3]} s={[2,.09,1.14]} c={stone}/>
    {[[1.43,-1.72],[3.03,-1.72],[1.43,-.88],[3.03,-.88]].map(([x,z])=><Box key={x+','+z} p={[x,.39,z]} s={[.09,.75,.09]} c={oak}/>)}
    {[[1.75,-.39],[2.7,-.39],[1.75,-2.15],[2.7,-2.15]].map(([x,z],i)=><group key={i} position={[x,0,z]} rotation={[0,i>1?Math.PI:0,0]}><Box p={[0,.41,0]} s={[.56,.13,.54]} c={oak}/><Box p={[0,.78,.24]} s={[.55,.5,.085]} c={oak}/><Box p={[0,.18,0]} s={[.42,.36,.38]} c={frame}/></group>)}
    <mesh position={[2.23,2.72,-1.31]}><cylinderGeometry args={[.024,.024,.81,8]}/><meshStandardMaterial color={frame}/></mesh>
    <mesh position={[2.23,2.26,-1.31]}><cylinderGeometry args={[.18,.39,.23,20]}/><meshStandardMaterial color="#caa178"/></mesh>
    <Box p={[-4.006,2.06,-1.85]} s={[.035,.82,1.36]} c={stone}/><Box p={[-3.979,2.06,-1.85]} s={[.025,.63,1.14]} c="#7d573e"/>
  </>;
}

function CameraStop({stop}) {
  const {camera,invalidate}=useThree();
  const goals=useMemo(()=>STOPS.map(item=>({pos:new Vector3(...item.pos),look:new Vector3(...item.look)})),[]);
  const aim=useMemo(()=>goals[0].look.clone(),[goals]);
  useEffect(()=>{invalidate();},[stop,invalidate]);
  useFrame((_,dt)=>{
    const goal=goals[stop];
    const alpha=1-Math.exp(-7*Math.min(dt,.045));
    const moving=camera.position.distanceToSquared(goal.pos)+aim.distanceToSquared(goal.look)>.000026;
    if(moving){ camera.position.lerp(goal.pos,alpha); aim.lerp(goal.look,alpha); }
    else { camera.position.copy(goal.pos); aim.copy(goal.look); }
    camera.lookAt(aim);
    if(moving) invalidate();
  });
  return null;
}

function ContextWatch({onLoss}) {
  const {gl}=useThree();
  useEffect(()=>{
    const canvas=gl.domElement;
    canvas.addEventListener('webglcontextlost',onLoss);
    return ()=>canvas.removeEventListener('webglcontextlost',onLoss);
  },[gl,onLoss]);
  return null;
}

function Plate({stop}) {
  return <svg className="apartment-tour-plate" viewBox="0 0 312 188" role="img" aria-label="Lámina de la sala comedor. El punto marca la parada seleccionada.">
    <path fill="#21251f" d="M0 0h312v188H0z"/>
    <g stroke="#b9a382" strokeWidth="2" fill="none"><path d="M24 144 74 57h163l51 87-44 27H64zM74 57v70m163-70v70m-163 0h163M103 57v42h106V57m-79 0v42m27-42v42m27-42v42"/><path d="M42 142h86v-22H42zm4-22v-14h79v14m-65 17h55m33-9 22-8h37l13 8-24 10h-33zm59-20 26-9 28 9-28 11zm4 2v20m44-20v20M82 150l55 9 81-11-54-8z"/></g>
    {STOPS.map(({point},i)=><g key={i}><circle cx={point[0]} cy={point[1]} r="9" fill={i===stop?'#f1c685':'#4b4941'} stroke="#e3cba5"/><text x={point[0]} y={point[1]+3.5} textAnchor="middle" fontSize="10" fontFamily="sans-serif" fill={i===stop?'#20201a':'#fff6e6'}>{i+1}</text></g>)}
  </svg>;
}

class TourBoundary extends React.Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed ? null : this.props.children;}
}

export default function ApartmentTour() {
  const [stop,setStop]=useState(0);
  const [staticView,setStaticView]=useState(()=>Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches));
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update=()=>setStaticView(Boolean(media?.matches));
    media?.addEventListener?.('change',update);
    return ()=>media?.removeEventListener?.('change',update);
  },[]);
  const flat=staticView||failed;
  return <div data-apartment-tour-mode={flat?'plate':'3d'}>
    <div className="apartment-tour-viewport">
      {flat?<Plate stop={stop}/>:<TourBoundary onFailure={()=>setFailed(true)}><Canvas aria-hidden="true" camera={{position:STOPS[0].pos,fov:45,near:.08,far:40}} frameloop="demand" dpr={[1,1.5]} fallback={<Plate stop={stop}/>}><ContextWatch onLoss={()=>setFailed(true)}/><Room/><CameraStop stop={stop}/></Canvas></TourBoundary>}
    </div>
    <p className="apartment-tour-note">{flat?'Lámina estática. Las tres paradas siguen disponibles.':'Cambia de parada para recorrer la sala comedor.'} Ejercicio ilustrativo: no es una propiedad en venta.</p>
    <div className="apartment-tour-actions" role="group" aria-label="Paradas del recorrido">{STOPS.map(({name},i)=><button key={name} className="button button-outline button-small" type="button" aria-pressed={stop===i} data-apartment-stop={i+1} onClick={()=>setStop(i)}>{String(i+1).padStart(2,'0')} · {name}</button>)}</div>
    <div className="apartment-tour-insight" aria-live="polite"><h3>{STOPS[stop].title}</h3><p>{STOPS[stop].text}</p></div>
  </div>;
}
