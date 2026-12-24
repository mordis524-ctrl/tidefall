import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {leafEdge} from './graphics/leafEdge.js';   // LOOKS

const tau = Math.PI * 2;

function paintBlossoms(ctx, size) {
  ctx.scale(size / 256, size / 256);
  for (const [x,y,r] of [[65,80,52],[175,61,56],[190,169,49],[73,185,57],[126,121,68]]) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(x);
    const petal = ctx.createLinearGradient(0,0,0,-r);
    petal.addColorStop(0,'#b01c68');
    petal.addColorStop(.55,'#ff99cc');
    petal.addColorStop(1,'#fff1e4');
    for (let i=0;i<5;i++) {
      ctx.rotate(tau/5);
      ctx.fillStyle=petal;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(-r*.79,-r*.53,-r*.35,-r*1.16,0,-r*.87);
      ctx.bezierCurveTo(r*.38,-r*1.16,r*.76,-r*.55,0,0);
      ctx.fill();
      ctx.fillStyle='#ffcd75';
      ctx.beginPath();
      ctx.arc(0,-r*.19,r*.06,0,tau);
      ctx.fill();
    }
    ctx.restore();
  }
}

function paper(ctx,size) {
  const shade=ctx.createLinearGradient(0,0,0,size);
  shade.addColorStop(0,'#ad3615');
  shade.addColorStop(.5,'#ffb636');
  shade.addColorStop(1,'#cd4212');
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,size,size);
  ctx.fillStyle='#88301466';
  for(let y=0;y<size;y+=16) ctx.fillRect(0,y,size,3);
  ctx.strokeStyle='#fff5aa';
  ctx.lineWidth=12;
  ctx.beginPath();
  ctx.moveTo(0,164);
  ctx.bezierCurveTo(86,164,72,70,150,82);
  ctx.bezierCurveTo(206,94,175,165,133,132);
  ctx.bezierCurveTo(165,187,212,164,256,164);
  ctx.stroke();
}

// Taper curved limbs along their centerline, fluting the bark around each ring.
function limb(parent,points,width,tip,material) {
  const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const geometry=new THREE.TubeGeometry(path,20,1,12);
  const positions=geometry.attributes.position;
  const vertex=new THREE.Vector3();
  for(let i=0;i<=20;i++) {
    const t=i/20;
    const center=path.getPointAt(t);
    for(let j=0;j<=12;j++) {
      const index=i*13+j;
      const radius=THREE.MathUtils.lerp(width,tip,t)*(1+.13*Math.cos(j*tau/3+t*6));
      vertex.fromBufferAttribute(positions,index).sub(center).multiplyScalar(radius).add(center);
      positions.setXYZ(index,vertex.x,vertex.y,vertex.z);
    }
  }
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}

export function addBlossomCorner(scene,x,z,makeTex,random,lanterns,opts={}) {
  const tree=new THREE.Group();
  tree.position.set(x,0,z);
  scene.add(tree);
  const grain=makeTex(512,(ctx,size)=>{
    ctx.fillStyle='#452037';
    ctx.fillRect(0,0,size,size);
    for(let i=0;i<180;i++) {
      const y=random()*size;
      const bend=(random()-.5)*90;
      ctx.strokeStyle=['#1e112c','#783947','#a55640','#37162b'][i%4];
      ctx.lineWidth=1+random()*7;
      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.bezierCurveTo(200,y+bend,312,y-bend,512,y);
      ctx.stroke();
    }
  });
  const bark=new THREE.MeshStandardMaterial({map:grain,roughness:.88});
  limb(tree,[[0,-.2,0],[.24,1,0],[-.55,2.6,-.35],[-.35,4,-.8],[-1,5.6,-1]],.92,.26,bark);
  for(let i=0;i<9;i++) {
    const a=i*tau/9;
    const root=(r,y,turn)=>[r*Math.cos(a+turn),y,r*Math.sin(a+turn)];
    limb(tree,[[.14,1.4,0],root(.72,.53,.25),root(1.28,.18,0),root(1.7+random(),-.07,-.24)],.34,.018,bark);
  }
  const boughs=[[-3.6,4.3,1],[-3.9,5,-1.5],[-2,5.7,-3],[.3,5.9,-3],[2.6,5,-2.3],[3.5,4.6,-.65],[-1.3,6.1,-.8],[-1.9,5,.25],[1.1,5.2,-.35]];
  const flowers=new THREE.InstancedMesh(new THREE.PlaneGeometry(),leafEdge(new THREE.MeshBasicMaterial({
    map:makeTex(256,paintBlossoms),alphaTest:.48,side:THREE.DoubleSide
  })),2200);
  const pose=new THREE.Object3D();
  let count=0;
  function cluster(px,py,pz,size,color) {
    pose.position.set(px,py,pz);
    pose.rotation.set(-.9+random()*.85,random()-.5,random()*tau);
    pose.scale.setScalar(size);
    pose.updateMatrix();
    flowers.setMatrixAt(count,pose.matrix);
    flowers.setColorAt(count++,new THREE.Color(color));
  }
  for(const [bx,by,bz] of boughs) {
    limb(tree,[[-.5,2.45,-.32],[bx*.45,by-.95,bz*.45],[bx*.8,by-.76,bz*.8],[bx,by,bz]],.31,.06,bark);
    for(let i=0;i<162;i++) {
      const angle=random()*tau;
      const r=Math.sqrt(random());
      const height=random()-.62*r*r;
      const tint=height<-.12?0x962061:height<.25?0xe43b85:height<.58?0xff77b2:0xffd3d9;
      cluster(bx+1.92*r*Math.cos(angle),by+height,bz+1.22*r*Math.sin(angle),.44+random()*.84,tint);
    }
  }
  const metal=new THREE.MeshStandardMaterial({color:0x542333,metalness:.28});
  const gold=new THREE.MeshBasicMaterial({color:0xf69c35});
  const silk=makeTex(256,paper);
  silk.repeat.x=3;
  const amber=new THREE.MeshBasicMaterial({map:silk,toneMapped:false});
  const teal=new THREE.MeshBasicMaterial({color:0x42edf6});
  const line=[[-4,4.6,1],[-2.6,3.65,1.25],[-.5,4.1,1.12],[1.8,3.48,.95],[3.65,4.55,-.6]];
  limb(tree,line,.035,.035,metal);
  const cord=new THREE.CatmullRomCurve3(line.map(p=>new THREE.Vector3(...p)));
  for(const [i,t] of [.04,.24,.41,.59,.73,.89,.99].entries()) {
    const anchor=cord.getPoint(t);
    const drop=i%2?.85:.47;
    const lamp=new THREE.Group();
    lamp.position.copy(anchor);
    lamp.rotation.x=-.34;
    lamp.position.y-=drop;
    tree.add(lamp);
    function cylinder(top,bottom,h,y,material) {
      const part=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,h,16),material);
      part.position.y=y;
      lamp.add(part);
    }
    cylinder(.014,.014,drop,drop/2+.09,metal);
    cylinder(.24,.24,.52,0,i===2||i===6?teal:amber);
    for(const sign of [-1,1]) {
      cylinder(.245,.245,.045,sign*.248,gold);
      cylinder(.21,.27,.09,sign*.31,metal);
    }
    cylinder(.04,.065,.19,-.44,gold);
    lanterns.push({m:lamp,ph:random()*tau});
  }
  for(const dx of [-2,1.6]) {
    const light=new THREE.PointLight(0xffa349,10,6,2);
    light.position.set(dx,2.7,1.1);
    tree.add(light);
  }
  // Blooming vines spilling over the adjacent parapet (only where the original courtyard walls are).
  if(opts.vines!==false) for(const [wx,wz,h] of [[-7.24,1,3],[-7.24,-3,2.75],[-2,-8.25,3.6],[3,-8.25,3.4]]) {
    for(let i=0;i<88;i++) {
      const offset=(random()-.5)*2.6;
      const rise=random()**2*(h-.84*Math.abs(offset));
      const depth=random()*.38;
      cluster(wx+(wx<-7?depth:offset),h-rise,wz+(wx<-7?offset:depth),.32+random()*.46,
        i%4===0?0xff6ca9:i%2?0x478653:0x24534b);
    }
  }
  for(let i=0;i<190;i++) {
    const angle=random()*tau;
    const radius=1.1+random()**2*2.7;
    cluster(radius*Math.cos(angle),.12+random()*.1,radius*Math.sin(angle),
      .19+random()*.36,i%3?0xff6db6:0xffc6da);
  }
  // SPEED: the trunk, roots and boughs share one bark, so they are drawn as one piece (was 19 draws, twice with the shadow).
  const limbs=tree.children.filter(o=>o.material===bark);
  const wood=new THREE.Mesh(mergeGeometries(limbs.map(o=>o.geometry)),bark);
  wood.castShadow=wood.receiveShadow=true;
  for(const o of limbs){tree.remove(o);o.geometry.dispose();}
  tree.add(wood);
  // Label the parts so the builder's color shift can target just one (leaves, trunk or lanterns).
  flowers.userData.part='leaves';
  tree.traverse(o=>{if(o.isMesh&&!o.userData.part)o.userData.part=o.material===bark?'trunk':'lanterns';});
  flowers.count=count;
  flowers.castShadow=true;
  tree.add(flowers);
}

