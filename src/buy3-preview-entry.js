// Loads the 3D materials only when the purchase lab appears near the viewport.
const mounted=new WeakMap();
let activeSurface=null, currentObserver=null;
function readyLabel(surface,state){
  const root=surface.closest('.buy3');
  if(!root)return;
  surface.dataset.gpu=state;
  const notice=root.querySelector('[data-buy3-render-status]');
  if(state==='ready')notice.textContent='Usa las flechas o arrastra de lado a lado para girar.';
  else if(state==='fallback')notice.textContent='El 3D no está disponible en este equipo. Puedes ver el plano o la imagen de referencia y usar el presupuesto.';
  else notice.textContent='Preparando la vista 3D…';
  const enabled=state==='ready'&&surface.dataset.view==='orbit';
  root.querySelectorAll('[data-buy3-turn]').forEach(button=>{button.disabled=!enabled;});
}
async function load3D(surface){
 if(mounted.has(surface))return;
 const token={viewer:null};mounted.set(surface,token);
 readyLabel(surface,'loading');
 try{
  const {mountBuy3Real}=await import('./buy3-model-real.js');
  if(!surface.isConnected||mounted.get(surface)!==token)return;
  const viewer=mountBuy3Real(surface.querySelector('[data-buy3-render]'));
  token.viewer=viewer;
  const update=e=>viewer.setView(e.detail.yaw,e.detail.pitch);
  surface.addEventListener('buy3:view',update);
  token.update=update;
  const reset=e=>{
   if(!surface.isConnected)return;
   e.preventDefault();
   surface.removeEventListener('buy3:view',update);
   token.viewer?.dispose();token.viewer=null;
   readyLabel(surface,'fallback');
  };
  surface.querySelector('canvas').addEventListener('webglcontextlost',reset,{once:true});
  readyLabel(surface,'ready');
  viewer.setView(Number(surface.dataset.yaw??.61),Number(surface.dataset.pitch??.56));
 } catch{
  if(surface.isConnected)readyLabel(surface,'fallback');
 }
}
function discover(){
 const surface=document.querySelector('.buy3 [data-buy3-model]');
 if(surface===activeSurface)return;
 if(activeSurface){
  currentObserver?.disconnect();
  const old=mounted.get(activeSurface);
  if(old?.update)activeSurface.removeEventListener('buy3:view',old.update);
  old?.viewer?.dispose();mounted.delete(activeSurface);
 }
 activeSurface=surface;if(!surface)return;
 const checkbox=surface.closest('.buy3').querySelector('[data-buy3-still]');
 checkbox.checked=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 surface.closest('.buy3').dataset.still=String(checkbox.checked);
 if(typeof IntersectionObserver==='function'){
  currentObserver=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){currentObserver.disconnect();load3D(surface);}
  },{rootMargin:'180px'});
  currentObserver.observe(surface);
 }else load3D(surface);
}
const content=document.getElementById('page-content');
if(content)new MutationObserver(discover).observe(content,{childList:true});
window.addEventListener('hashchange',()=>requestAnimationFrame(discover));
discover();
