import * as T from 'three';
import {camera} from '../core.js';
import {stream,paint as p,regions,region} from '../zones/bellwake.js';

// A small volume follows the player. No emitters are left behind on chunk changes.
export function breeze({scene,player}){
  const rng=stream(105),n=124,pts=new Float32Array(n*3),seeds=Array.from({length:n},()=>[rng()*36,rng()*30,rng()*6.28,rng()]);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const g=canvas.getContext('2d'),glow=g.createRadialGradient(32,32,1,32,32,32);
  for(const [t,a] of [[0,1],[.16,.95],[.24,.33],[.56,.1],[1,0]])glow.addColorStop(t,'rgba(255,255,255,'+a+')');
  g.fillStyle=glow;g.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(canvas);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3));
  const motes=new T.Points(geo,new T.PointsMaterial({size:.53,color:p.sun,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  motes.frustumCulled=false;scene.add(motes);
  const petals=new T.InstancedMesh(new T.OctahedronGeometry(.083),new T.MeshBasicMaterial(),n/2);
  petals.frustumCulled=false;scene.add(petals);
  const m=new T.Object3D();m.scale.set(1.6,.29,.76);
  const wrap=(a,w)=>a-Math.floor(a/w)*w-w/2;
  return function move(t,still=false){petals.visible=motes.visible=!still;   // DEMO: no petals blow underground
    const {x,z}=player.position,key=region(x,z);
    petals.material.color.set(regions[key][5]);
    motes.material.color.set(key==='hollow'?p.aqua:p.sun).multiplyScalar(2.1);
    for(let i=0;i<n;i++){
      const [a,b,c,v]=seeds[i];
      pts[i*3]=x+wrap(a+Math.sin(c+t)-x,36);
      pts[i*3+1]=.33+v*2+.3*Math.sin(t*2+c);
      pts[i*3+2]=z+wrap(b+Math.cos(c+t*.54)-z,30);
      if(i<n/2){
        m.position.set(x+wrap(a+t*1.18-x,36),((c+6-t*(.54+v*.42))%6+6)%6,z+wrap(b+.55*Math.sin(t+c)-z,30));
        m.rotation.set(t+c,c+t*2,Math.sin(c+t));{const k=T.MathUtils.smoothstep(m.position.distanceTo(camera.position),2.6,4.6);m.scale.set(1.6*k+.0001,.29*k+.0001,.76*k+.0001);}m.updateMatrix();   // none right in front of the camera
        petals.setMatrixAt(i,m.matrix);
      }
    }
    petals.instanceMatrix.needsUpdate=true;geo.attributes.position.needsUpdate=true;
  };
}
