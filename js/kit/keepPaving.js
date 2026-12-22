// A single world-scaled tile. Paint the joints last so little colonies bridge adjacent flags.
// No per-stone objects. The second canvas supplies the existing courtyard wear shader.
import * as T from 'three';
import { mulberry32 } from '../core.js';
import { paints, part } from './pieces.js';
import { PAVING as P } from '../data/keepLooks.js';

function canvas(w,h=w) {
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  return c.getContext('2d');
}
function oval(g,c,x,y,w,h,a=0) {
  g.fillStyle=c; g.beginPath(); g.ellipse(x,y,w,h,a,0,2*Math.PI); g.fill();
}
function line(g,c,w,pts) {
  g.beginPath(); g.strokeStyle=c; g.lineWidth=w;
  pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.stroke();
}
function colony(g,x,y,r) {
  const m=P.moss;
  for(let i=0;i<16;i++) {
    const u=x+(r()-.5)*54, v=y+(r()-.5)*10, s=2+r()*6;
    oval(g,m[0],u,v+2,s*1.4,s);
    oval(g,m[1],u,v,s*1.25,s);
    oval(g,m[2],u-1,v-s*.4,s*.9,s*.55);
    oval(g,m[3],u-2,v-s*.65,s*.4,s*.25);
  }
  if(r()<.55) return;
  // A scallop fan with a peach hinge and five fluted tips.
  g.save(); g.translate(x+16,y+3); g.rotate(r()*4);
  oval(g,P.shell[0],1,-5,8,7);
  for(let i=-2;i<=2;i++) {
    g.save(); g.rotate(i*.39);
    oval(g,P.shell[1],0,-6,2.6,7);
    oval(g,P.shell[2],-.6,-8,1.6,5);
    g.restore();
  }
  g.restore();
}

let cached;
export function keepPaving() {
  if(cached) return cached;
  const n=1024, g=canvas(n), mask=canvas(n), r=mulberry32(3917), seams=[];
  g.fillStyle=P.joint; g.fillRect(0,0,n,n); g.lineJoin='round';
  // Red is bare grout, green is per-stone wear, blue marks fissures. These are mask values.
  mask.fillStyle='rgb(255,0,0)'; mask.fillRect(0,0,n,n);
  let y=0;
  while(y<n) {
    const h=n-y<155?n-y:72+r()*44;
    const start=r()*120;
    for(let x=start;x<start+n-.01;) {
      const w=start+n-x<211?start+n-x:89+r()*107;
      const edge=()=>5+r()*10;
      const a=edge(), b=edge(), c=edge(), d=edge(), wear=Math.floor(r()*255);
      const pts=[[a,2],[w-b,2],[w-2,b],[w-2,h-c],[w-c,h-2],[d,h-2],[2,h-d],[2,a]];
      const path=new Path2D();
      pts.forEach(([u,v],i)=>i?path.lineTo(u,v):path.moveTo(u,v)); path.closePath();
      const [dark,body,light]=P.flags[Math.floor(r()*P.flags.length)];
      const ramp=g.createLinearGradient(0,0,w*.32,h);
      ramp.addColorStop(0,light); ramp.addColorStop(.52,body); ramp.addColorStop(1,dark);
      const chip=w*(.22+r()*.55), seed=r()*1e6;
      for(const dx of [x,x-n]) {
        if(dx+w<0) continue;
        const f=mulberry32(seed);
        for(const ctx of [g,mask]) { ctx.save(); ctx.translate(dx,y); ctx.clip(path); }
        mask.fillStyle=`rgb(0,${wear},0)`; mask.fill(path);
        g.fillStyle=ramp; g.fill(path);
        // Broad mineral facets, fine salt flecks and a broken sun-facing bevel.
        for(let i=0;i<44;i++) {
          g.globalAlpha=.035+f()*.09;
          oval(g,f()<.5?P.glint:P.split,f()*w,f()*h,i<8?6+f()*30:1+f()*3,i<8?4+f()*10:1,-.32);
        }
        g.globalAlpha=.48;
        line(g,P.split,7,pts.slice(2,7));
        line(g,P.worn,7,[pts[6],pts[7],pts[0],pts[1],pts[2]]);
        line(g,P.glint,3,[[a,4],[chip,4]]);
        line(g,P.glint,2,[[4,a],[4,h*.43]]);
        if(f()<.24) {
          const crack=[[chip,1],[chip-6,15],[chip+2,23],[chip-9,h*.56]];
          line(g,P.joint,2.5,crack); line(mask,`rgb(0,${wear},255)`,2,crack);
        }
        g.restore(); mask.restore();
      }
      if(r()<.4) seams.push([(x+w*r())%n,y,r()*1e6]);
      x+=w;
    }
    y+=h;
  }
  for(const [x,y,seed] of seams) {
    for(const u of [x,x<n/2?x+n:x-n]) for(const v of [y,y+n])
      if(u>-42 && u<n+42 && v<n+24) colony(g,u,v,mulberry32(seed));
  }
  const tex=new T.CanvasTexture(g.canvas), msk=new T.CanvasTexture(mask.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  for(const t of [tex,msk]) { t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; }
  return cached={tex,msk};
}

// Translucent tide marks just over the stone, below the inlay and danger rings.
export function tideMarks(ctx,rooms) {
  if(!paints.tideMark) {
    const g=canvas(256,128), [deep,wet,sky,gleam]=P.tide;
    const grad=g.createLinearGradient(0,12,0,116);
    grad.addColorStop(0,deep); grad.addColorStop(.45,wet); grad.addColorStop(1,sky);
    const pool=new Path2D('M12 60 Q18 43 57 46 Q87 47 91 27 C99 8 183 14 182 32 C179 50 241 37 245 63 Q250 80 194 82 C138 84 161 116 90 110 Q44 108 63 93 C86 74 10 84 12 60Z');
    g.fillStyle=grad; g.fill(pool); g.lineWidth=4; g.strokeStyle=sky; g.stroke(pool);
    g.lineCap='round';
    for(const [x,y,l] of [[30,69,31],[89,102,23],[139,55,52],[185,48,13],[96,31,21]])
      line(g,gleam,3,[[x,y],[x+l,y-3]]);
    oval(g,sky,192,94,16,5); oval(g,gleam,179,94,5,1.8);
    const map=new T.CanvasTexture(g.canvas); map.colorSpace=T.SRGBColorSpace;
    paints.tideMark=new T.MeshBasicMaterial({map,transparent:true,opacity:.68,depthWrite:false,toneMapped:false});
  }
  for(const {c:[x,z],rx,rz} of rooms) {
    const r=mulberry32(Math.round(x*183+z*391));
    for(const s of [-1,1]) {
      const w=1.5+r()*.95;
      part(ctx,'tide','halo',P.tint,x+s*rx*.56,.029,z+(r()-.5)*rz*.8,w,w*.51,1,'tideMark',r()-.5,0,-Math.PI/2);
    }
  }
}
