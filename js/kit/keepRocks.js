// Tide-worn boulders. Three shared stone profiles (mossy, half mossy, bare) with an off-centre crown and
// a skirt of moss scalloped into the upper rings. Placement still belongs to the caller.
import * as T from 'three';
import { mulberry32, toonOf } from '../core.js';
import { ROCK } from '../data/keepLooks.js';
import { part, put, shapes, paints } from './pieces.js';
import { breeze } from '../graphics/materials.js';

// moss: 1 = full cap, .5 = moss on the crown only, 0 = bare stone
function boulder(seed,moss01) {
  const p=[], c=[], r=mulberry32(seed), n=11;
  const cap=moss01>.75?ROCK.cap:moss01>.25?[ROCK.sides[4],ROCK.sides[5],ROCK.cap[1],ROCK.cap[2]]:[ROCK.sides[4],ROCK.sides[5],ROCK.sides[5],ROCK.sides[5]];
  const ribs=Array.from({length:n},(_,i)=>({
    a:(i+r()*.28)*Math.PI*2/n, radius:.76+r()*.26, lean:r()*.29-.145, drop:r()*.25,
  }));
  const rows=[[-1,.42],[-.64,.83],[0,1],[.47,.94],[.84,.74],[.91,.41]];
  const ring=rows.map(([h,w],k)=>ribs.map(({a,radius,lean,drop})=>{
    const u=Math.sin(a),v=Math.cos(a);
    return [w*u*radius-h*.19,h+w*lean+u*.15*w-(k===4?drop*.57:0),w*v*radius+h*.08];
  }));
  function strip(lower,upper,dark,light) {
    for(let i=0;i<n;i++) {
      const j=(i+1)%n, value=.88+r()*.23;
      const v=(pt,col)=>{p.push(...pt); c.push(...new T.Color(col).multiplyScalar(value).toArray());};
      v(lower[i],dark);v(lower[j],dark);v(upper[i],light);
      if(upper[0]!==upper[1]) {v(upper[i],light);v(lower[j],dark);v(upper[j],light);}
    }
  }
  for(let i=0;i<3;i++) strip(ring[i],ring[i+1],ROCK.sides[i],ROCK.sides[Math.min(i+1,5)]);
  const moss=ribs.map(({a,drop},i)=>{
    const t=.46+drop*1.4+.44*Math.cos(a);
    return ring[3][i].map((v,k)=>T.MathUtils.lerp(v,ring[4][i][k],t)*(k===1?1:1.04));
  });
  const rim=ring[4].map(([x,y,z])=>[x*1.06,y+.065,z*1.06]);
  const crown=ring[5].map(([x,y,z])=>[x,y+.065,z]);
  strip(ring[3],moss,ROCK.sides[3],ROCK.sides[4]);
  strip(moss,rim,cap[0],cap[1]);
  strip(rim,crown,cap[1],cap[2]);
  strip(crown,Array(n).fill([-.23,1.01,.09]),cap[2],cap[3]);
  // A few overlapping cushions interrupt the outline, all baked into the same batch.
  if(moss01>.25) for(const [x,y,z,size] of [[-.52,.87,.17,.34],[-.36,.88,.42,.25],[-.54,.89,-.14,.21],[.08,.94,.32,.16]]) {
    const tuft=new T.IcosahedronGeometry(size,0).attributes.position;
    for(let i=0;i<tuft.count;i++) {
      const h=tuft.getY(i);
      p.push(x+tuft.getX(i),y+h*.62,z+tuft.getZ(i));
      c.push(...new T.Color(ROCK.cap[h<0?1:h>size*.55?3:2]).toArray());
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
  geo.computeVertexNormals();
  return geo;
}
function surf() {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=256;
  const g=canvas.getContext('2d'), r=mulberry32(852);
  g.translate(128,128); g.lineCap='round';
  for(let i=0;i<64;i++) {
    g.rotate(Math.PI/32);
    const radius=85+Math.sin(i*.49)*4+Math.sin(i*.98)*2;
    for(const [offset,w,color] of [[-6,24,ROCK.wash],[0,8,ROCK.foam],[15,3,ROCK.foam]]) {
      if(offset>0 && r()<.65) continue;
      g.strokeStyle=color; g.lineWidth=w*(.45+r()); g.globalAlpha=offset<0?.38:.92;
      g.beginPath();g.arc(0,0,radius+offset,0,.06+r()*.13);g.stroke();
    }
    g.fillStyle=ROCK.foam; g.beginPath(); g.arc(radius+6+r()*20,0,1+r()*2,0,Math.PI*2); g.fill();
  }
  const map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
  // The Keep sea is centred at z=60. Use its local wave coordinates for each vertex.
  material.onBeforeCompile=sh=>{
    sh.uniforms.tideTime=breeze;
    sh.vertexShader='uniform float tideTime;\n'+sh.vertexShader.replace('#include <project_vertex>',`
      vec4 tide=modelMatrix*instanceMatrix*vec4(transformed,1.);
      tide.y+=.12*sin(tide.x*.16+tideTime*1.1)+.09*sin((tide.z-60.)*.22+tideTime*1.4+tide.x*.05);
      vec4 mvPosition=viewMatrix*tide;
      gl_Position=projectionMatrix*mvPosition;`);
  };
  return material;
}
function prepare() {
  if(shapes.tideStone0) return;
  [[8422,1],[2719,.5],[5163,0]].forEach(([seed,moss],i)=>{shapes['tideStone'+i]=boulder(seed,moss);});
  shapes.tideFoam=new T.PlaneGeometry(1,1,4,4);
  paints.tideStone=toonOf(new T.MeshStandardMaterial({vertexColors:true}));
  paints.tideStone.userData.castShadow=true;
  paints.tideInk=new T.MeshBasicMaterial({side:T.BackSide});
  paints.tideSurf=surf();
}

export function tideRock(ctx,x,y,z,w,h,d,yaw) {
  prepare();
  const r=mulberry32(Math.round(x*7331+z*1237));
  const tint=ROCK.tints[Math.floor(r()*ROCK.tints.length)];
  const key='tideStone'+Math.floor(r()*3), roll=(r()-.5)*.36, pitch=(r()-.5)*.3;   // three shapes, each a little tipped
  part(ctx,'rocks',key,tint,x,y,z,w,h,d,'tideStone',yaw,roll,pitch);
  part(ctx,'rocks',key,ROCK.ink,x,y,z,w+.026,h+.027,d+.026,'tideInk',yaw,roll,pitch);
  const water=ctx.waterY??-.35;
  if(Math.abs(y-water)>h || ctx.heightAt(x,z)>water+.09) return;
  const scale=3.16*Math.sqrt(Math.max(.18,1-((water-y)/h)**2));
  const {pool,id}=put(ctx,'tideFoam',tint,x,water+.035,z,w*scale,d*scale,1,'tideSurf',yaw,0,-Math.PI/2,'foam');
  pool.get(id).renderOrder=1; // draw over translucent water, still depth-tested against the rocks
}
