// Green town broadleaf: a shared, tapered skeleton and layered painted leaf sprays.
// As with blossomTree, use the canopy's height for color, not identical stacked balls.
import * as T from 'three';
import {makeTex, mulberry32, toonOf} from '../core.js';
import {put, shapes, paints} from './pieces.js';

const tau = Math.PI * 2;
const palettes = [
  ['#234e3d','#367d48','#71b54b','#c5df79'], // orchard lime
  ['#184c4d','#28876a','#55be8b','#b0e8a2'], // mint / jade
  ['#3a5433','#688d37','#aac94b','#e0dc83'], // honey green
  ['#214c49','#3a8462','#81bb79','#c7ebaf'], // cool sage
];
// One crooked main trunk, spreading roots and ascending boughs. Points are
// local to the tree so yaws, scales and builder transforms remain independent.
const boughs = [
  [-1.03,2.62,.34],[-.92,2.95,-.74],[.08,3.14,-1.03],
  [1.04,2.72,-.42],[.89,3.02,.72],[-.19,2.85,.91],[-.34,3.5,-.14],
];
function woodyGeometry() {
  const positions=[], colors=[], indices=[];
  function limb(points,start,end,steps=9) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const frames=path.computeFrenetFrames(steps,false), sides=10, base=positions.length/3;
    for(let i=0;i<=steps;i++) {
      const t=i/steps, center=path.getPointAt(t);
      for(let j=0;j<sides;j++){
        const a=j*tau/sides;
        const radius=T.MathUtils.lerp(start,end,t)*(1+.12*Math.cos(a*4+t*4));
        const p=center.clone().addScaledVector(frames.normals[i],radius*Math.cos(a))
          .addScaledVector(frames.binormals[i],radius*Math.sin(a));
        positions.push(p.x,p.y,p.z);
        const shade=.69+.16*Math.cos(a*3+t*2)+.1*Math.sin(a*5-t*5);
        // Alternating warm bark ridges and violet-brown grooves.
        const color=new T.Color('#95704c').lerp(new T.Color('#493043'),1-shade);
        colors.push(color.r,color.g,color.b);
      }
    }
    for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
      const a=base+i*sides+j,b=base+i*sides+(j+1)%sides,c=a+sides,d=b+sides;
      indices.push(a,b,c,b,d,c);
    }
    // Seal the tips so the back-face hull never shows through open tubes.
    const cap=positions.length/3,p=path.getPointAt(1);
    positions.push(p.x,p.y,p.z);colors.push(.2,.12,.09);
    for(let j=0;j<sides;j++)indices.push(base+steps*sides+j,base+steps*sides+(j+1)%sides,cap);
    const bottom=positions.length/3,q=path.getPointAt(0);
    positions.push(q.x,q.y,q.z);colors.push(.2,.12,.09);
    for(let j=0;j<sides;j++)indices.push(base+(j+1)%sides,base+j,bottom);
  }
  limb([[0,-.12,0],[.11,.67,.03],[-.09,1.45,-.025],[-.25,2.08,-.08],[-.34,3.2,-.14]],.30,.045,16);
  for(let i=0;i<5;i++){
    const a=i*tau/5+.24,r=.62+.1*Math.sin(i*3);
    limb([[0,.44,0],[.24*Math.cos(a),.21,.24*Math.sin(a)],
      [r*.66*Math.cos(a+.1),.075,r*.66*Math.sin(a+.1)],[r*Math.cos(a+.19),-.03,r*Math.sin(a+.19)]],.135,.014,6);
  }
  for(const [x,y,z] of boughs.slice(0,6)){
    limb([[-.11,1.42,-.04],[x*.4,1.99,z*.4],[x*.77,y-.22,z*.77],[x,y,z]],.155,.035);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
const trunk=woodyGeometry();
const hull=trunk.clone();
const v=new T.Vector3(),n=new T.Vector3(),hp=hull.attributes.position,hn=hull.attributes.normal;
for(let i=0;i<hp.count;i++){
  v.fromBufferAttribute(hp,i).addScaledVector(n.fromBufferAttribute(hn,i),.019);
  hp.setXYZ(i,v.x,v.y,v.z);
}
// Soft shadow mass under the sprays, irregular rather than spherical.
const crown=new T.SphereGeometry(1,12,8);
const cp=crown.attributes.position;
for(let i=0;i<cp.count;i++){
  v.fromBufferAttribute(cp,i);
  v.multiplyScalar(1+.09*Math.sin(v.x*7+v.z*4)*Math.cos(v.y*8));
  cp.setXYZ(i,v.x,v.y,v.z);
}
crown.computeVertexNormals();

// A small atlas of overlapping, individually rimmed leaves. Neutral paint lets
// instance colors supply the greens; the alpha silhouette stays fine at distance.
const leafTexture=makeTex(128,(g,s)=>{
  g.scale(s/128,s/128);
  const leaves=[[64,67,-.35,52],[47,80,-1.25,44],[79,84,1.1,46],
    [35,53,-.9,36],[88,47,.85,37],[61,46,.1,40],[59,99,2.8,29]];
  for(const [x,y,a,l] of leaves){
    g.save();g.translate(x,y);g.rotate(a);
    const grad=g.createLinearGradient(-l*.25,0,l*.32,-l);
    grad.addColorStop(0,'#728073');grad.addColorStop(.55,'#c7d4ab');grad.addColorStop(1,'#fff8cf');
    g.fillStyle=grad;g.strokeStyle='#445b46';g.lineWidth=1.7;
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(-l*.48,-l*.34,-l*.35,-l*.77,0,-l);
    g.bezierCurveTo(l*.34,-l*.7,l*.43,-l*.3,0,0);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#e4ebc3';g.lineWidth=1.2;
    g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(l*.05,-l*.44,0,-l*.88);g.stroke();g.restore();
  }
});
Object.assign(shapes,{greenTrunk:trunk,greenTrunkHull:hull,greenCrown:crown,greenSpray:new T.PlaneGeometry()});
Object.assign(paints,{
  greenBark:toonOf(new T.MeshStandardMaterial({vertexColors:true,roughness:.94})),
  greenMass:toonOf(new T.MeshStandardMaterial({roughness:1})),
  greenLeaves:new T.MeshBasicMaterial({map:leafTexture,alphaTest:.48,side:T.DoubleSide}),
});

export function addGreenTree(ctx,{x,z,y,yaw=0,seed}) {
  // Do not consume the shared zone RNG; old placements of subsequent props stay put.
  const hash=seed??(Math.imul(Math.round(x*1024),73856093)^Math.imul(Math.round(z*1024),19349663));
  const random=mulberry32(hash), palette=palettes[Math.floor(random()*palettes.length)];
  const turn=yaw+random()*tau,c=Math.cos(turn),s=Math.sin(turn);
  const width=.94+random()*.14,height=.94+random()*.13;
  const draw=(key,color,u,h,w,sx,sy,sz,finish,angle=0,roll=0,pitch=0,part='leaves')=>{
    put(ctx,key,color,x+width*(u*c+w*s),y+h*height,z+width*(w*c-u*s),
      sx*width,sy*height,sz*width,finish,turn+angle,roll,pitch,part);
  };
  draw('greenTrunk',0xffffff,0,0,0,1,1,1,'greenBark',0,0,0,'trunk');
  draw('greenTrunkHull',0xffffff,0,0,0,1,1,1,'ink',0,0,0,'trunk');
  for(const [bx,by,bz] of boughs){
    const cx=bx*(.80+random()*.14),cy=by+.04+random()*.12,cz=bz*(.80+random()*.14);
    draw('greenCrown',palette[1],cx,cy,cz,.57,.36,.54,'greenMass',random()*tau);
    // Denser middle, feathered edges, and a brighter upper layer on each bough.
    for(let i=0;i<58;i++){
      const a=random()*tau,r=Math.sqrt(random()),rise=random();
      const px=cx+Math.cos(a)*r*.87,pz=cz+Math.sin(a)*r*.80;
      const py=cy+(rise-.35)*1.10+.12*(1-r*r)-.1*r*r;
      const col=palette[rise<.22?0:rise<.51?1:rise<.81?2:3];
      const k=.50+random()*.41;
      draw('greenSpray',col,px,py,pz,k,k*(.83+random()*.35),1,
        'greenLeaves',random()*tau,random()*tau,-.48-random()*.88);
    }
  }
}
