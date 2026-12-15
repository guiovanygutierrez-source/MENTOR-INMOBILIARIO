// Two depth planes: the near jamb keeps occluding the room until the camera crosses it.
const OPENING = [[.367,.293],[.643,.293],[.557,.363],[.557,.662],[.632,.703],[.362,.713]];
const AIM_X = .465;
const AIM_Y = .512;
const clamp01 = v => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b-a) * t;
const ease = (a,b,x) => {
  const t = clamp01((x-a)/(b-a));
  return t*t*(3-2*t);
};

export function doorwayFrame(width, height, imageWidth, imageHeight, progress, canEnter) {
  const base = Math.max(width/imageWidth,height/imageHeight);
  const remaining = ease(.29,.89,progress);
  // Zoom just far enough for the opening to clear both edges, in portrait or landscape.
  const endZoom = Math.max(5.5,width/(imageWidth*base*.171),height/(imageHeight*base*.33));
  const zoom = canEnter ? Math.exp(mix(Math.log(1.015),Math.log(endZoom),remaining)) : mix(1.015,1.22,remaining);
  const w = imageWidth*base*zoom, h = imageHeight*base*zoom;
  const left = width/2-w*mix(.50,AIM_X,remaining);
  const top = height/2-h*mix(.50,AIM_Y,remaining);
  return {
    left,top,w,h,
    aperture: OPENING.map(([x,y])=>[left+x*w,top+y*h]),
    interiorOpacity: canEnter ? ease(.42,.65,progress) : 0,
  };
}

export function makeDoorwayRenderer(canvas) {
  const ctx = canvas?.getContext('2d',{alpha:true});
  if (!ctx) return null;

  return (door,room,progress) => {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height || !door?.naturalWidth) return false;
    const dpr = Math.min(window.devicePixelRatio || 1,1.5,1650/Math.max(width,height));
    const pixelsW = Math.ceil(width*dpr), pixelsH = Math.ceil(height*dpr);
    if (canvas.width!==pixelsW || canvas.height!==pixelsH) {
      canvas.width=pixelsW;
      canvas.height=pixelsH;
    }
    const canEnter = Boolean(room?.naturalWidth);
    const frame = doorwayFrame(width,height,door.naturalWidth,door.naturalHeight,progress,canEnter);
    ctx.setTransform(pixelsW/width,0,0,pixelsH/height,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(door,frame.left,frame.top,frame.w,frame.h);

    if (frame.interiorOpacity > 0) {
      const glide = ease(.49,1,progress);
      const depth = Math.max(width/room.naturalWidth,height/room.naturalHeight) * (1.07+.17*glide);
      const rw = room.naturalWidth*depth, rh = room.naturalHeight*depth;
      const rx = (width-rw)/2 + width*mix(.022,-.042,glide);
      const ry = (height-rh)/2 - height*.021*glide;
      ctx.save();
      ctx.beginPath();
      for (const [index,[x,y]] of frame.aperture.entries()) {
        if (index)ctx.lineTo(x,y);
        else ctx.moveTo(x,y);
      }
      ctx.closePath();
      ctx.clip();
      ctx.globalAlpha=frame.interiorOpacity;
      ctx.drawImage(room,rx,ry,rw,rh);
      ctx.restore();
    }
    return true;
  };
}
