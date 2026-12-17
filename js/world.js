// The Drowned Keep courtyard: ground, walls, towers, tree, water, props, colliders.
import * as THREE from 'three';
import { addCourtyard } from './courtyard.js';
import {isTouch,mulberry32,rng,R,H,$,renderer,scene,FOG,camera,sunDir,skyMat,skyGeo,sky,pmrem,skyScene,hemi,sun,makeTex,speckle,stone,texFlag,texWall,texWood,texNoise,glowTex,M,glowMat,toonRamp,toonCache,toonOf,OUTLINE_COL,olCache,outlineMat,outline,skinOlMat,outlineSkinned} from './core.js';
// ================= world shape =================
const shoreZ=x=>23+3.5*Math.sin(x*.07+.5)+1.5*Math.sin(x*.19+2);
function heightAt(x,z){let h=0;const sz=shoreZ(x);
  if(z>sz-4){const t=z-(sz-4);h=-Math.min(t*t*.06+t*.12,5);}
  h+=(Math.max(0,Math.abs(x)-38)*.3+Math.max(0,-z-34)*.3)*(1+.4*Math.sin(x*.13+z*.11));
  if(Math.max(Math.abs(x),Math.abs(z))>H+1)h+=.12*Math.sin(x*.35+z*.21)+.08*Math.sin(x*.9-z*.7);
  return h;}
const WATER_Y=-.35;
{
  const g=new THREE.PlaneGeometry(240,240,140,140);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,col=[],c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=heightAt(x,z);p.setY(i,h);
    const n=.5+.5*Math.sin(x*.5+z*.3)*Math.sin(z*.4-x*.2);
    if(h<-.3)c.setRGB(.25,.45,.48,THREE.SRGBColorSpace);
    else if(z>shoreZ(x)-6)c.setRGB(.82+.05*n,.68+.05*n,.55,THREE.SRGBColorSpace);
    else if(h>1.6)c.setRGB(.45,.36,.48,THREE.SRGBColorSpace);
    else c.setRGB(.22+.1*n,.42+.08*n,.36+.06*n,THREE.SRGBColorSpace);
    col.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:texNoise,roughness:.95}));m.receiveShadow=true;scene.add(m);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2*H,2*H).rotateX(-Math.PI/2),M.floor);f.position.y=.02;f.receiveShadow=true;scene.add(f);
}

// ================= colliders & builders =================
const boxes=[],circles=[];
function boxUV(geo,w,h,d,s=3){const uv=geo.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dims[f][0]/s,uv.getY(k)*dims[f][1]/s);}}
function addBox(w,h,d,x,y,z,mat,collide=true){const g=new THREE.BoxGeometry(w,h,d);boxUV(g,w,h,d);
  const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);if(mat===M.stone||mat===M.wood)outline(m,.06);
  if(collide)boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});return m;}
const rubbleSpots=[];
function wallRun(axis,fixed,from,to,hMin,hMax,gaps){const seg=2.4;
  for(let a=from;a<to-.01;a+=seg){const mid=a+seg/2;if(gaps.some(([g0,g1])=>mid>g0&&mid<g1))continue;
    const h=R(hMin,hMax);
    if(axis==='x')addBox(seg+.02,h,1.4,mid,h/2,fixed,M.stone);else addBox(1.4,h,seg+.02,fixed,h/2,mid,M.stone);
    for(let i=0;i<2;i++)rubbleSpots.push(axis==='x'?[mid+R(-1.2,1.2),fixed+(rng()<.5?-1:1)*R(.9,1.8)]:[fixed+(rng()<.5?-1:1)*R(.9,1.8),mid+R(-1.2,1.2)]);}}
wallRun('x',-H,-H+2.6,H-2.6,2.6,3.6,[[-2.6,2.6]]);
wallRun('z',-H,-H+2.6,H-2.6,1.8,3.2,[[2,6.5]]);
wallRun('z',H,-H+2.6,H-2.6,1.6,3,[[-8.5,-4]]);
wallRun('x',H,-H+2.6,H-2.6,.5,1.3,[[-5.5,4]]);
addBox(1.8,5.2,2,-3.4,2.6,-H,M.stone);addBox(1.8,5.2,2,3.4,2.6,-H,M.stone);addBox(8.6,1.2,2,0,5.8,-H,M.stone,false);
function tower(x,z,h,roof,roofMat,lean){const r=2.7;const g=new THREE.CylinderGeometry(r,r+.3,h,22,1);
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(2*Math.PI*r/3),uv.getY(i)*h/3);
  const m=new THREE.Mesh(g,M.stone);m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);outline(m,.08);circles.push({x,z,r:r+.3});
  if(roof){const c=new THREE.Mesh(new THREE.ConeGeometry(r+.8,4.5,10),roofMat);c.position.set(x+lean,h+2.1,z);c.rotation.z=-lean*.12;c.castShadow=true;scene.add(c);outline(c,.08);
    const w=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.1),glowMat(2.6,1.5,.5));w.position.set(x,h*.7,z+r+.02);scene.add(w);}
  else for(let i=0;i<5;i++){const a=R(0,6.28),hh=R(.3,1.2);const b=addBox(R(.6,1.4),hh,R(.5,1),x+Math.cos(a)*R(.5,r-.6),h+hh/2,z+Math.sin(a)*R(.5,r-.6),M.stone,false);b.rotation.y=R(0,3);}}
tower(-H,-H,7.6,true,M.roofA,.6);tower(H,-H,6,true,M.roofB,-.5);tower(-H,H,2.2,false);tower(H,H,3,false);
{const g=new THREE.DodecahedronGeometry(1,0);for(let i=0;i<50;i++)rubbleSpots.push([R(-H+1,H-1),R(-H+1,H-1)]);
  const im=new THREE.InstancedMesh(g,M.rubble,rubbleSpots.length);const o=new THREE.Object3D(),c=new THREE.Color();
  rubbleSpots.forEach(([x,z],i)=>{const s=R(.12,.45);o.position.set(x,s*.35,z);o.rotation.set(R(0,3),R(0,3),R(0,3));o.scale.set(s,s*.7,s);o.updateMatrix();im.setMatrixAt(i,o.matrix);
    c.setHSL(R(.02,.08),R(.12,.25),R(.45,.6),THREE.SRGBColorSpace);im.setColorAt(i,c);});
  im.castShadow=im.receiveShadow=true;scene.add(im);}

const driftPetals = addCourtyard(scene, makeTex, mulberry32(733), H);
// rune dais
const rune=new THREE.Group();scene.add(rune);
{const d=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.4,.14,40),M.stone);d.position.y=.07;d.receiveShadow=true;scene.add(d);
  const gm=new THREE.MeshBasicMaterial({color:new THREE.Color(.4,1.6,2.2),transparent:true,opacity:.85,toneMapped:false,depthWrite:false,side:THREE.DoubleSide});
  for(const [a,b] of [[3.3,3.5],[2.3,2.38]]){const r=new THREE.Mesh(new THREE.RingGeometry(a,b,72).rotateX(-Math.PI/2),gm);r.position.y=.16;rune.add(r);}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const s=new THREE.Mesh(new THREE.RingGeometry(.16,.26,3).rotateX(-Math.PI/2),gm);s.position.set(Math.cos(a)*2.85,.17,Math.sin(a)*2.85);rune.add(s);}}
const runeLight=new THREE.PointLight('#58c8ff',14,12,2);runeLight.position.set(0,2,0);scene.add(runeLight);

// blossom tree with lanterns
const lanterns=[];
{const tx=-10,tz=-9;const bark=new THREE.MeshStandardMaterial({color:'#5a3b3a',roughness:.9,flatShading:true});
  const pts=[];for(let i=0;i<7;i++)pts.push(new THREE.Vector3(Math.sin(i*.8)*.5,i*.85,Math.cos(i*.6)*.3));
  const trunk=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.55,8),bark);trunk.position.set(tx,0,tz);trunk.castShadow=true;scene.add(trunk);outline(trunk,.06);
  for(const a of [0,2.1,4.2]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.18,.32,3.4,6),bark);b.position.set(tx+Math.cos(a)*1.3,4.6,tz+Math.sin(a)*1.3);b.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);b.castShadow=true;scene.add(b);}
  const blobs=46,im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({roughness:.7,flatShading:true,emissive:'#5a1040',emissiveIntensity:.5}),blobs);
  const o=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<blobs;i++){const a=R(0,6.28),r=R(0,3.6);o.position.set(tx+Math.cos(a)*r,R(5,7.6)-r*.25,tz+Math.sin(a)*r);const s=R(.9,1.7);o.scale.set(s,s*.8,s);o.rotation.set(R(0,3),R(0,3),0);o.updateMatrix();im.setMatrixAt(i,o.matrix);
    c.setHSL(R(.88,.96),R(.55,.75),R(.55,.7),THREE.SRGBColorSpace);im.setColorAt(i,c);}
  im.castShadow=true;scene.add(im);
  const lg=new THREE.CylinderGeometry(.16,.16,.34,8);
  for(let i=0;i<16;i++){const a=R(0,6.28),r=R(1.5,4),warm=rng()<.75;const y=R(3.6,5);
    const L=new THREE.Mesh(lg,warm?glowMat(3,1.6,.5):glowMat(.5,2.2,2.6));L.position.set(tx+Math.cos(a)*r,y,tz+Math.sin(a)*r);scene.add(L);
    const str=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,7-y),M.metal);str.position.set(L.position.x,y+(7-y)/2,L.position.z);scene.add(str);
    lanterns.push({m:L,ph:R(0,6)});}
  for(const [dx,dz] of [[0,0],[2,1]]){const l=new THREE.PointLight('#ffa95a',22,11,2);l.position.set(tx+dx,4.2,tz+dz);scene.add(l);}
  circles.push({x:tx,z:tz,r:1.1});
  // petals on ground
  const pm=new THREE.InstancedMesh(new THREE.CircleGeometry(.09,5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff9ccf'}),300);
  for(let i=0;i<300;i++){const a=R(0,6.28),r=R(0,6)*Math.sqrt(rng());o.position.set(tx+Math.cos(a)*r,.04,tz+Math.sin(a)*r);o.rotation.set(0,R(0,3),0);o.scale.setScalar(R(.7,1.4));o.updateMatrix();pm.setMatrixAt(i,o.matrix);}
  scene.add(pm);}

// glowing mushrooms
{const spots=[[13,12],[14.5,10.5],[-14,13],[12.5,-13],[-6,15],[6,-14.5],[16,4],[-15.5,-14]];
  for(let k=0;k<26;k++){const x=R(-50,50),z=R(-45,shoreZ(0)-7);if(Math.max(Math.abs(x),Math.abs(z))>H+2)spots.push([x,z]);}
  const capG=new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2),stemG=new THREE.CylinderGeometry(.12,.18,1,8);
  const stemM=new THREE.MeshStandardMaterial({color:'#e8dcc8',roughness:.8});
  const cols=[[.4,1.6,2],[1.6,.5,2.2],[.5,2,1.2]];
  for(const [x,z] of spots){const cc=cols[Math.floor(rng()*3)];const tint = new THREE.Color(...cc).multiplyScalar(.8/Math.max(...cc));
    const cm = new THREE.MeshStandardMaterial({color: tint, emissive: tint.clone().multiplyScalar(.45)});const n=3+Math.floor(rng()*4);
    for(let i=0;i<n;i++){const s=R(.25,.75),px=x+R(-1,1),pz=z+R(-1,1),y=heightAt(px,pz);
      const st=new THREE.Mesh(stemG,stemM);st.scale.set(s,s*1.4,s);st.position.set(px,y+s*.7,pz);scene.add(st);
      const cp=new THREE.Mesh(capG,cm);cp.scale.set(s*.9,s*.55,s*.9);cp.position.set(px,y+s*1.35,pz);scene.add(cp);}}
  for(const [x,z] of spots.slice(0,4)){const l=new THREE.PointLight('#7a7dff',6,6,2);l.position.set(x,1.2,z);scene.add(l);}}

// crystals
{const cm=glowMat(2.4,.7,.3);const g=new THREE.ConeGeometry(.22,1.4,5);
  for(const [x,z] of [[-16,8],[15.5,-9],[7,15.8],[-7,-16],[16,15],[-16,-6]]){for(let i=0;i<5;i++){const c=new THREE.Mesh(g,cm);c.position.set(x+R(-.6,.6),R(.4,.7),z+R(-.6,.6));c.rotation.set(R(-.5,.5),0,R(-.5,.5));c.scale.setScalar(R(.6,1.3));scene.add(c);}}}

// torches
const torches=[];
for(const [x,z] of [[-5,-15.8],[5,-15.8],[-9,15.6],[9,15.6]]){
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1.9,8),M.metal);post.position.set(x,.95,z);post.castShadow=true;scene.add(post);
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.17,.55,8),glowMat(3,1.4,.4));fl.position.set(x,2.15,z);scene.add(fl);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#ff9a4a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.8,1.8,1);sp.position.set(x,2.15,z);scene.add(sp);
  const l=new THREE.PointLight('#ff8a3d',26,12,2);l.position.set(x,2.4,z);scene.add(l);circles.push({x,z,r:.3});torches.push({fl,l,sp,ph:R(0,9)});}

// banners
const banners=[];
for(const x of [-9,9]){addBox(.12,4.2,.12,x,2.1,-H+.9,M.metal,false);
  const g=new THREE.PlaneGeometry(1.4,2.8,6,14);g.translate(0,-1.4,0);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#b02e4e',roughness:.8,side:THREE.DoubleSide,emissive:'#3a0618'}));m.position.set(x,4.05,-H+1);m.castShadow=true;scene.add(m);
  banners.push({m,base:Float32Array.from(g.attributes.position.array)});}

// flowers + grass
{const spots=[];for(let c=0;c<240;c++){const cx=R(-60,60),cz=R(-60,24);if(Math.max(Math.abs(cx),Math.abs(cz))<H+1.5||cz>shoreZ(cx)-6)continue;for(let i=0;i<9;i++)spots.push([cx+R(-1.4,1.4),cz+R(-1.4,1.4)]);}
  for(let i=0;i<140;i++)spots.push([R(-H+1,H-1),R(-H+1,H-1)]);
  const o=new THREE.Object3D(),c=new THREE.Color();
  const gr=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.45,3).translate(0,.225,0),new THREE.MeshStandardMaterial({roughness:.9}),spots.length);
  spots.forEach(([x,z],i)=>{o.position.set(x,heightAt(x,z)+.02,z);o.rotation.set(R(-.3,.3),R(0,3),R(-.3,.3));o.scale.setScalar(R(.6,1.6));o.updateMatrix();gr.setMatrixAt(i,o.matrix);
    c.setHSL(R(.38,.5),R(.35,.55),R(.25,.4),THREE.SRGBColorSpace);gr.setColorAt(i,c);});gr.receiveShadow=true;scene.add(gr);
  const fn=Math.floor(spots.length*.45);const fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11,0),new THREE.MeshBasicMaterial(),fn);
  const fc=['#ff7ab8','#ffb054','#b98cff','#6fe3d8','#ff5f6d'];
  for(let i=0;i<fn;i++){const [x,z]=spots[Math.floor(rng()*spots.length)];const px=x+R(-.4,.4),pz=z+R(-.4,.4);o.position.set(px,heightAt(px,pz)+R(.3,.55),pz);o.rotation.set(0,0,0);o.scale.setScalar(R(.7,1.3));o.updateMatrix();fl.setMatrixAt(i,o.matrix);c.set(fc[Math.floor(rng()*fc.length)]);fl.setColorAt(i,c);}
  scene.add(fl);}

// shore rocks, dock, wreck
for(let i=0;i<40;i++){const x=R(-62,62);if(Math.abs(x+.5)<3)continue;const z=shoreZ(x)+R(-5,4);
  const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),M.rock);const s=R(.8,2.6);m.scale.set(s*R(.8,1.4),s*R(.5,1),s*R(.8,1.4));m.rotation.set(R(0,3),R(0,3),R(0,3));
  m.position.set(x,heightAt(x,z)+s*.25,z);m.castShadow=m.receiveShadow=true;scene.add(m);if(heightAt(x,z)>-.45)circles.push({x,z,r:s*1.1});}
const DOCK={x0:-2,x1:1,z0:17,z1:36};
for(let z=17.4;z<36;z+=.5){if(z>31&&rng()<.25)continue;const p=addBox(3,.12,.44,-.5,.34,z,M.wood,false);p.rotation.y=R(-.03,.03);}
for(let z=18;z<36;z+=3)for(const x of [-2.1,1.1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,3.2,8),M.dark);p.position.set(x,-.9,z);scene.add(p);}
const wreck=new THREE.Group();scene.add(wreck);let sail;
{const hull=new THREE.Mesh(new THREE.SphereGeometry(1,18,10,0,Math.PI*2,Math.PI/2,Math.PI/2),M.dark);hull.scale.set(2.8,2,8);hull.rotation.x=Math.PI;hull.position.y=-.3;wreck.add(hull);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,9,8),M.dark);mast.position.set(0,4.3,1);wreck.add(mast);
  const g=new THREE.PlaneGeometry(3.6,3,8,8);g.translate(0,-1.5,0);sail=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#d9a07a',roughness:.95,side:THREE.DoubleSide}));sail.position.set(0,7.15,1.1);wreck.add(sail);
  sail.userData.base=Float32Array.from(g.attributes.position.array);
  const ll=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.36,8),glowMat(3,1.6,.5));ll.position.set(0,5,1.4);wreck.add(ll);
  wreck.position.set(15,WATER_Y,44);wreck.rotation.set(.12,-.6,.38);}
const waterGeo=new THREE.PlaneGeometry(300,300,110,110);waterGeo.rotateX(-Math.PI/2);
const wBase=Float32Array.from(waterGeo.attributes.position.array);
const water=new THREE.Mesh(waterGeo,new THREE.MeshStandardMaterial({color:'#1aa0a6',emissive:'#0a3c4a',roughness:.1,metalness:.25,transparent:true,opacity:.86}));
water.position.set(0,WATER_Y,60);scene.add(water);

// drifting motes
const MOTES=isTouch?120:240;const moteGeo=new THREE.BufferGeometry();const motePos=new Float32Array(MOTES*3),moteSeed=[];
for(let i=0;i<MOTES;i++){motePos.set([R(-30,30),R(.5,6),R(-30,30)],i*3);moteSeed.push(R(0,9));}
moteGeo.setAttribute('position',new THREE.BufferAttribute(motePos,3));
const motes=new THREE.Points(moteGeo,new THREE.PointsMaterial({map:glowTex,color:new THREE.Color(2.2,1.6,.8),size:.35,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
motes.frustumCulled=false;scene.add(motes);

// ================= collision helpers =================
function onDock(x,z){return x>DOCK.x0&&x<DOCK.x1&&z>DOCK.z0&&z<DOCK.z1;}
function walkable(x,z){if(Math.abs(x)>55||z<-55)return false;return onDock(x,z)||heightAt(x,z)>-.45;}
function collide(p,r){for(const b of boxes){const cx=Math.max(b.x0,Math.min(p.x,b.x1)),cz=Math.max(b.z0,Math.min(p.z,b.z1));const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d<r){if(d<1e-4){const pen=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z];const k=pen.indexOf(Math.min(...pen));if(k===0)p.x=b.x0-r;else if(k===1)p.x=b.x1+r;else if(k===2)p.z=b.z0-r;else p.z=b.z1+r;}
      else{p.x=cx+dx/d*r;p.z=cz+dz/d*r;}}}
  for(const c of circles){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-4){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m;}}}
const groundY=(x,z)=>onDock(x,z)?.4:Math.max(heightAt(x,z),-.4)+.02;


export {shoreZ,heightAt,WATER_Y,boxes,circles,boxUV,addBox,rubbleSpots,wallRun,tower,driftPetals,rune,runeLight,lanterns,torches,banners,DOCK,wreck,sail,waterGeo,wBase,water,MOTES,moteGeo,motePos,moteSeed,motes,onDock,walkable,collide,groundY};
