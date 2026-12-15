import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function seeded(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function craftedTexture(kind,color,seed){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext('2d'),random=seeded(seed);
  ctx.fillStyle=color;ctx.fillRect(0,0,256,256);
  if(kind==='wood'){
    for(let i=0;i<920;i++){
      const y=random()*256, a=random()*.24;
      ctx.strokeStyle=random()<.55?`rgba(64,36,19,${a})`:`rgba(249,219,178,${a})`;
      ctx.lineWidth=.25+random()*.95;
      ctx.beginPath();ctx.moveTo(-5,y);ctx.bezierCurveTo(75,y+(random()-.5)*12,163,y+(random()-.5)*16,262,y+(random()-.5)*8);ctx.stroke();
    }
    for(let y=0;y<256;y+=42){
      ctx.fillStyle='rgba(38,24,16,.23)';ctx.fillRect(0,y,256,.9);
      const x=(y*1.79)%256;ctx.fillRect(x,y,.9,42);
    }
  }else{
    const pixels=ctx.getImageData(0,0,256,256);
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const i=4*(y*256+x),grain=(random()-.5)*(kind==='cloth'?22:13);
      const weave=kind==='cloth'?((x%3===0?-4:2)+(y%3===0?-4:2)):Math.sin(x*.045+y*.055)*3;
      for(let k=0;k<3;k++)pixels.data[i+k]+=grain+weave;
    }
    ctx.putImageData(pixels,0,0);
  }
  const tx=new THREE.CanvasTexture(canvas);
  tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=4;
  return tx;
}

export function mountBuy3Real(host){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(Math.min(1.55,devicePixelRatio||1));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.domElement.className='buy3-render-canvas';renderer.domElement.setAttribute('aria-hidden','true');
  host.append(renderer.domElement);
  const scene=new THREE.Scene(),model=new THREE.Group(), materials=new Set(),geoms=new Set(),textures=new Set();
  scene.add(model);
  const mat=(color,roughness=.71,metalness=0,kind=null,seed=0)=>{
   const map=kind?craftedTexture(kind,color,seed):null;if(map)textures.add(map);
   const next=new THREE.MeshStandardMaterial({color:map?0xffffff:color,roughness,metalness,map});
   materials.add(next);return next;
  };
  const m={
    base:mat('#8c8782',.9),crete:mat('#ded8cc',.98,0,'stone',20),paint:mat('#f2e4d0',.95),
    walnut:mat('#836047',.56,0,'wood',37), oak:mat('#ba8c5e',.82,0,'wood',45),
    o1:mat('#c39b72',.8,0,'wood',2),o2:mat('#b78e69',.82,0,'wood',3),
    o3:mat('#caa47b',.85,0,'wood',4),o4:mat('#af8563',.82,0,'wood',9),
    stone:mat('#e8dfce',.48,0,'stone',51), charcoal:mat('#292e2e',.44,.14),
    couch:mat('#83856d',.97,0,'cloth',81), linen:mat('#e0d8c7',.98,0,'cloth',71),
    rug:mat('#c6b79f',1,0,'cloth',89), ochre:mat('#b27652',.91,0,'cloth',43),
    blue:mat('#596c76',.94,0,'cloth',141), black:mat('#252c32',.52,.22),
    brass:mat('#b99a61',.38,.44), ceramic:mat('#e5d4bc',.5),
    leaf:mat('#557454',.77), leafLight:mat('#749068',.74), soil:mat('#443c32',.98),
    frame:mat('#414b4d',.48,.14), concrete:mat('#a9a39a',.89,0,'stone',4)
  };
  const add=(g,material,x,y,z,shadow=true)=>{
    geoms.add(g);const mesh=new THREE.Mesh(g,material);mesh.position.set(x,y,z);
    mesh.castShadow=shadow;mesh.receiveShadow=true;model.add(mesh);return mesh;
  };
  const box=(x,y,z,w,h,d,material,edge=0,shadow=true)=>add(
    edge?new RoundedBoxGeometry(w,h,d,1,Math.min(edge,w*.2,h*.25,d*.2)):new THREE.BoxGeometry(w,h,d),
    material,x,y,z,shadow
  );
  const cyl=(x,y,z,t,b,h,material,sides=18)=>add(new THREE.CylinderGeometry(t,b,h,sides),material,x,y,z);
  const ell=(x,y,z,xr,yr,zr,material)=>{
   const sh=add(new THREE.SphereGeometry(1,12,7),material,x,y,z);sh.scale.set(xr,yr,zr);return sh;
  };
  const legs=(x,z,w,d,material)=>{for(const dx of [-1,1])for(const dz of [-1,1])cyl(x+dx*w/2,.14,z+dz*d/2,.021,.028,.28,material,9);};

  box(0,-.18,0,8.8,.32,6.26,m.base,.035);
  box(0,-.025,0,8.68,.12,6.12,m.crete,.035);
  // Floor planks are separate, textured, and stay in place as the camera rotates.
  const woods=[m.o1,m.o2,m.o3,m.o4],rnd=seeded(42);
  for(let row=0;row<16;row++){
   const left=-4.24,right=4.24;let x=left,first=true;
   while(x<right-.02){
    const width=Math.min(right-x,first?(row%3+1)*.52:1.45+rnd()*.28);first=false;
    box(x+width/2,.043,-2.88+row*.218,width-.011,.028,.207,woods[(rnd()*4)|0],0,false);x+=width;
   }
  }
  box(0,.045,2.01,8.48,.044,1.96,m.concrete,0,false);
  for(let x=-4.03;x<=4.1;x+=.55)box(x,.069,2.01,.013,.005,1.95,m.base,0,false);
  for(let z=1.12;z<2.95;z+=.49)box(0,.069,z,8.47,.005,.013,m.base,0,false);
  // Cutaway: no tall wall in front of the camera. Back window openings are actual gaps,
  // not translucent polygons competing with furniture for depth.
  box(0,.26,-3.00,8.64,.49,.14,m.paint);
  box(-4.28,.22,-.02,.13,.39,5.94,m.paint);
  box(4.28,.19,-.02,.13,.31,5.94,m.paint);
  box(-3.0,.14,3,2.60,.22,.12,m.paint);box(3.30,.14,3,1.92,.22,.12,m.paint);
  box(.55,.32,-2.32,.14,.58,1.22,m.paint);
  box(.55,.18,-.48,.14,.28,.53,m.paint);
  box(2.51,.26,.11,3.44,.44,.13,m.paint);
  [-4.04,-2.99,-1.96,-.94,.14,1.20,2.25,3.29,4.06].forEach(x=>box(x,.83,-2.99,.04,.71,.07,m.frame));
  box(0,1.18,-2.99,8.56,.047,.09,m.frame);
  box(0,.51,-2.99,8.55,.043,.09,m.frame);
  for(const x of [-4.13,4.12])for(let i=0;i<8;i++)box(x+i*(x<0?.031:-.031),.89,-2.86+i*.009,.052,.71,.085,m.linen,.02);
  // Living area.
  box(-2.73,.064,-1.13,2.92,.021,2.21,m.rug,.004,false);
  box(-3.52,.17,-1.16,1.13,.17,2.23,m.walnut,.037);
  box(-3.53,.37,-1.16,1.16,.29,2.27,m.couch,.10);
  box(-3.96,.58,-1.18,.32,.68,2.27,m.couch,.12);
  for(const z of [-1.86,-1.12,-.38]){
    box(-3.49,.53,z,1.00,.145,.70,m.couch,.049);
    const cous=box(-3.78,.72,z,.27,.47,.62,m.couch,.08);cous.rotation.z=-.17;
  }
  box(-3.57,.58,-2.24,1.06,.30,.23,m.couch,.065);
  box(-3.57,.58,-.085,1.06,.30,.23,m.couch,.065);
  const pillow=box(-3.50,.70,-1.78,.22,.41,.39,m.linen,.055);pillow.rotation.z=.24;pillow.rotation.x=-.16;
  const pillow2=box(-3.52,.70,-.51,.23,.39,.37,m.ochre,.055);pillow2.rotation.z=.18;pillow2.rotation.x=.2;
  const blanket=box(-3.28,.61,-.27,.55,.028,.37,m.linen,.007);blanket.rotation.y=.15;
  legs(-1.98,-1.27,.68,.47,m.charcoal);
  const table=cyl(-1.98,.325,-1.27,.52,.49,.082,m.walnut,32);table.scale.z=.68;
  const book=box(-2.10,.384,-1.25,.27,.039,.19,m.blue,.004);book.rotation.y=-.14;
  box(-2.095,.405,-1.244,.26,.008,.177,m.linen,.002).rotation.y=-.145;
  cyl(-1.78,.408,-1.31,.073,.055,.103,m.ceramic);
  // Kitchen and island.
  for(let i=0;i<5;i++){
    const x=-3.79+i*.59;box(x,.46,2.21,.564,.76,.70,m.walnut,.016);
    box(x,.53,1.849,.31,.025,.023,m.brass,.005);
  }
  box(-2.60,.877,2.21,3.05,.11,.78,m.stone,.018);
  box(-3.38,.939,2.26,.52,.023,.40,m.charcoal,.005);
  cyl(-3.42,1.005,2.43,.018,.024,.15,m.brass);
  box(-3.369,1.085,2.41,.120,.025,.035,m.brass,.006);
  box(-1.91,.94,2.22,.58,.022,.39,m.black,.004);
  for(const dx of [-.14,.13])for(const dz of [-.10,.10])cyl(-1.91+dx,.957,2.22+dz,.066,.066,.017,m.charcoal);
  box(-.67,.46,1.25,1.29,.73,.91,m.walnut,.025);
  box(-.66,.88,1.23,1.53,.096,1.11,m.stone,.020);
  cyl(-.65,.95,1.30,.17,.12,.047,m.ceramic,24);
  for(const x of [-1.14,-.30]){legs(x,.48,.26,.25,m.charcoal);cyl(x,.334,.47,.183,.174,.074,m.oak,24);}
  // Bedroom.
  box(2.58,.061,-1.37,2.84,.021,2.18,m.rug,.005,false);
  box(2.62,.238,-1.41,1.74,.33,2.04,m.walnut,.05);
  box(2.62,.473,-1.42,1.68,.25,1.99,m.linen,.10);
  box(2.62,.67,-2.45,1.80,1.11,.11,m.walnut,.045);
  for(const x of [2.18,3.05])box(x,.646,-2.10,.65,.17,.46,m.linen,.068);
  box(2.62,.647,-1.00,1.74,.13,1.10,m.blue,.062);
  box(2.62,.725,-.75,1.76,.036,.44,m.ochre,.008);
  for(const x of [1.54,3.70]){
   box(x,.27,-2.06,.45,.40,.48,m.walnut,.035);
   cyl(x,.501,-2.04,.088,.105,.057,m.brass);
   cyl(x,.608,-2.04,.021,.023,.17,m.brass);
   cyl(x,.759,-2.04,.105,.157,.18,m.linen,24);
  }
  // Service cabinet and bench.
  box(3.68,.39,1.26,.83,.63,1.78,m.charcoal,.019);
  box(3.70,.753,1.26,.88,.106,1.85,m.stone,.019);
  box(3.65,.814,.81,.49,.08,.37,m.ceramic,.03);
  box(1.06,.34,2.30,.80,.52,.70,m.walnut,.045);
  box(1.06,.631,2.30,.86,.09,.76,m.linen,.025);
  function plant(x,z,seed,r=.18){
   const rand=seeded(seed);
   cyl(x,.18,z,r,.78*r,.24,m.ceramic);
   cyl(x,.305,z,r*.88,r*.88,.011,m.soil);
   for(let j=0;j<9;j++){
    const angle=rand()*Math.PI*2,length=.18+rand()*.24;
    const dx=Math.cos(angle)*length,dz=Math.sin(angle)*length,y=.44+rand()*.41;
    const from=new THREE.Vector3(x,.31,z),to=new THREE.Vector3(x+dx,y,z+dz),delta=to.clone().sub(from);
    const stem=add(new THREE.CylinderGeometry(.008,.009,delta.length(),6),m.leaf,(from.x+to.x)/2,(from.y+to.y)/2,(from.z+to.z)/2);
    stem.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    const leaf=ell(to.x,to.y,to.z,.15,.029,.068,j%2?m.leaf:m.leafLight);
    leaf.rotation.y=angle;leaf.rotation.z=(rand()-.5)*.8;
   }
  }
  plant(-4.02,-2.41,18,.185);plant(1.72,2.46,90,.19);
  const hemi=new THREE.HemisphereLight('#f3f1e7','#9fb8c8',1.63);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#ffe1b9',2.28);sun.position.set(-5,9,-6);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});
  sun.shadow.normalBias=.025;sun.shadow.bias=-.00036;sun.shadow.radius=3;
  scene.add(sun);
  const fill=new THREE.DirectionalLight('#b4d9ed',.76);fill.position.set(5,6,8);scene.add(fill);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
  const ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,11,64,64,63);
  gradient.addColorStop(0,'#071019b0');gradient.addColorStop(.65,'#0710195d');gradient.addColorStop(1,'#07101900');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const shadowTx=new THREE.CanvasTexture(shadowCanvas);textures.add(shadowTx);
  const shadowMat=new THREE.MeshBasicMaterial({map:shadowTx,transparent:true,depthWrite:false});materials.add(shadowMat);
  add(new THREE.PlaneGeometry(13,10.5),shadowMat,0,-.365,0,false).rotation.x=-Math.PI/2;
  const camera=new THREE.PerspectiveCamera(35,1,.1,100);
  let yaw=.61,pitch=.56,resized=false,disposed=false,frame=0;
  function draw(){
    frame=0;if(disposed)return;
    const bounds=host.getBoundingClientRect();if(bounds.width<10||bounds.height<10)return;
    if(!resized){renderer.setSize(bounds.width,bounds.height,false);camera.aspect=bounds.width/bounds.height;camera.updateProjectionMatrix();resized=true;}
    const r=camera.aspect<1.5?18.6:17.15, theta=yaw;
    camera.position.set(r*Math.sin(theta)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(theta)*Math.cos(pitch));
    camera.lookAt(0,.34,0);renderer.render(scene,camera);
  }
  function wake(){if(!frame&&!disposed)frame=requestAnimationFrame(draw);}
  const observer=new ResizeObserver(()=>{resized=false;wake();});observer.observe(host);
  renderer.shadowMap.needsUpdate=true;draw();
  return {setView(nextYaw,nextPitch){yaw=nextYaw;pitch=nextPitch;wake();},
   dispose(){disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();geoms.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();renderer.forceContextLoss();}};
}
