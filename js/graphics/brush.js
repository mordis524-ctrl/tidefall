// GRAPHICS: one seamless, colourless wash / dry brush / cell-edge atlas.
// Generated once, independent of the shared world and combat random streams.
import * as T from 'three';
import { mulberry32 } from '../core.js';
let atlas;
export function brush() {
  if (atlas) return atlas;
  const n = 256, rand = mulberry32(591), pixels = new Uint8Array(n*n*4);
  const cells = Array.from({length:256}, () => [rand(),rand(),rand()]);
  const cell = (x,y) => cells[(x&15)+16*(y&15)];
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = t => t*t*(3-2*t);
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y), u=smooth(x-i), v=smooth(y-j);
    return mix(mix(cell(i,j)[2],cell(i+1,j)[2],u),mix(cell(i,j+1)[2],cell(i+1,j+1)[2],u),v);
  }
  for(let i=0;i<n*n;i++) {
    const x=i%n/16, y=Math.floor(i/n)/16;
    let first=9, second=9;
    for (let a=Math.floor(x)-1;a<=Math.floor(x)+1;a++)
      for(let b=Math.floor(y)-1;b<=Math.floor(y)+1;b++) {
        const c=cell(a,b), d=(a+c[0]-x)**2+(b+c[1]-y)**2;
        if(d<first){ second=first; first=d; } else second=Math.min(second,d);
      }
    const wash=noise(x,y)*.67+noise(x*2,y*2)*.23+noise(x*4,y*4)*.1;
    const dabs=noise(x*2,y*6+x*2+wash*2)*.7+noise(x*4,y*12+x*4)*.3;
    pixels.set([wash*255,dabs*255,255*Math.min(1,(Math.sqrt(second)-Math.sqrt(first))*3),255],4*i);
  }
  atlas=new T.DataTexture(pixels,n,n);
  atlas.wrapS=atlas.wrapT=T.RepeatWrapping;
  atlas.generateMipmaps=true; atlas.minFilter=T.LinearMipMapLinearFilter; atlas.magFilter=T.LinearFilter;
  atlas.needsUpdate=true;
  return atlas;
}

// Collect actual exposed banks and path verges, leaving doorways and intersections open.
// Sample the same distance field on both sides of a join (water/stone, grass/path, ice/snow).
export function edgeField(edges) {
  if (!edges.length) return { map:brush(), bounds:new T.Vector4(0,0,0,0) };
  const box=new T.Box2();
  for(const [x,z] of edges) box.expandByPoint(new T.Vector2(x,z));
  box.expandByScalar(4);
  const size=box.getSize(new T.Vector2()), s=Math.min(12,2048/Math.max(size.x,size.y));
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(size.x*s); canvas.height=Math.ceil(size.y*s);
  const g=canvas.getContext('2d');
  g.scale(s,s); g.translate(-box.min.x,-box.min.y); g.globalCompositeOperation='lighten';
  for(const [x,z] of edges) {
    const grad=g.createRadialGradient(x,z,0,x,z,2.3);
    grad.addColorStop(0,'white'); grad.addColorStop(1,'black');
    g.fillStyle=grad; g.fillRect(x-2.3,z-2.3,4.6,4.6);
  }
  const map=new T.CanvasTexture(canvas); map.flipY=false;
  return {map,bounds:new T.Vector4(box.min.x,box.min.y,s/canvas.width,s/canvas.height)};
}
