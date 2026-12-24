// DEMO: a painted sky behind a talk. The camera goes low there and looks over the land, and all it saw was one flat color. Bellwake and Applebell only.
// Drawn first and never into the depth, so every tree and roof stands in front of it. Shown only while a talk has the camera.
import * as THREE from 'three';
import {sky as far} from '../core.js';
const R=80,H=24;
export function createSky(scene){
  let mesh=null;
  function paint(fog){
    const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,512),mist='#'+fog.getHexString(THREE.SRGBColorSpace);
    f.addColorStop(0,'#3f8fd8');f.addColorStop(.3,'#62b2ea');f.addColorStop(.52,'#a5dcf4');f.addColorStop(.64,'#ffe0cd');f.addColorStop(.715,mist);f.addColorStop(1,mist);g.fillStyle=f;g.fillRect(0,0,1024,512);
    let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
    // clouds: round heads on a flat foot, pink underneath, white on top, painted wet into wet
    for(let i=0;i<17;i++){const x=(i+.2+r()*.6)/17*1024,y=200+r()*135,w=26+r()*44,far=(y-200)/135,n=6+Math.floor(r()*4);
      for(const [dy,k,col] of [[10,1,`rgba(236,168,190,${.5-.2*far})`],[3,.94,`rgba(255,226,214,${.75-.25*far})`],[-6,.8,`rgba(255,255,250,${.92-.3*far})`]])for(const o of [-1024,0,1024]){g.fillStyle=col;g.beginPath();let q=s;for(let j=0;j<n;j++){q=q*16807%2147483647;const u=(j+.5)/n*2-1,h=(1-u*u)*(.34+.3*(q/2147483647))*w*k;g.ellipse(x+o+u*w*k,y+dy-h*.4,w*k*.3,Math.max(6,h*.62),0,0,7);g.closePath();}g.fill();}}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=3;return t;
  }
  return {
    show(cam,high=0){if(!scene.fog)return;if(!mesh){mesh=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,40,1,true),new THREE.MeshBasicMaterial({map:paint(scene.fog.color),side:THREE.BackSide,depthWrite:false,fog:false}));mesh.renderOrder=-90;far.renderOrder=-100;mesh.frustumCulled=false;mesh.userData.painted=true;scene.add(mesh);}
      mesh.visible=true;// down in the Vale the land ends a little under the horizon; from a high place it reaches all the way there, so the mist has to stand higher
      const up=high>6?1:0;if(up)mesh.material.color.setRGB(1.115,.72,.985);else mesh.material.color.setRGB(1,1,1);mesh.position.set(cam.position.x,cam.position.y-8*(1-up)+.5*up+H*.215,cam.position.z);},
    hide(){if(mesh)mesh.visible=false;}
  };
}
