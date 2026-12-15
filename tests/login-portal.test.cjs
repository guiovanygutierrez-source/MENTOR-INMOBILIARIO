const test = require('node:test');
const assert = require('node:assert/strict');

function inside(px,py,points){
 let hit=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [x,y]=points[i], [bx,by]=points[j];
  if((y>py)!==(by>py)&&px<(bx-x)*(py-y)/(by-y)+x)hit=!hit;
 }
 return hit;
}

test('el umbral deja ver la sala desde el centro y cubre la pantalla al atravesarlo',async()=>{
 const {doorwayFrame}=await import('../src/login-portal.js');
 for(const [w,h] of [[296,282],[366,369],[351,762],[720,828]]){
  const approach=doorwayFrame(w,h,768,1024,.48,true);
  const beyond=doorwayFrame(w,h,768,1024,.95,true);
  assert.ok(inside(w/2,h/2,approach.aperture));
  assert.ok(!inside(0,0,approach.aperture));
  for(const [x,y] of [[0,0],[0,h],[w,0],[w,h]])assert.ok(inside(x,y,beyond.aperture));
  assert.ok(beyond.w>approach.w);
  assert.equal(beyond.interiorOpacity,1);
 }
});

test('si no carga la sala, la cámara se mantiene fuera y no amplía el umbral extremo',async()=>{
 const {doorwayFrame}=await import('../src/login-portal.js');
 const available=doorwayFrame(390,350,768,1024,.96,true);
 const fallback=doorwayFrame(390,350,768,1024,.96,false);
 assert.equal(fallback.interiorOpacity,0);
 assert.ok(fallback.w<available.w/3);
});
