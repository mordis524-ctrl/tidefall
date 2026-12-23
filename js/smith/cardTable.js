// THE GAMBLER'S TABLE: a round table under a striped cloth, three cards face down and two dice. One mesh with one painted picture.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toonOf} from '../core.js';

function picture(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  // the cloth, seen all the way round: wide violet and cream stripes, a gold hem with small tassels
  for(let i=0;i<16;i++){const f=g.createLinearGradient(i*32,0,i*32+32,0);if(i%2){f.addColorStop(0,'#e8c98c');f.addColorStop(.5,'#fff1cf');f.addColorStop(1,'#e2bd7c');}else{f.addColorStop(0,'#4a2387');f.addColorStop(.5,'#7b46c2');f.addColorStop(1,'#43207c');}g.fillStyle=f;g.fillRect(i*32,0,32,256);}
  const dark=g.createLinearGradient(0,0,0,256);dark.addColorStop(0,'#ffffff30');dark.addColorStop(.4,'#ffffff00');dark.addColorStop(1,'#1b0a3c88');g.fillStyle=dark;g.fillRect(0,0,512,256);
  g.fillStyle='#f2b53a';g.fillRect(0,196,512,20);g.fillStyle='#ffe59a';g.fillRect(0,198,512,5);g.fillStyle='#a86a16';g.fillRect(0,214,512,3);for(let i=0;i<32;i++){g.fillStyle=i%2?'#ffd76a':'#d58f24';g.beginPath();g.moveTo(i*16,217);g.lineTo(i*16+16,217);g.lineTo(i*16+8,238);g.fill();}
  // the top
  const f=g.createRadialGradient(370,370,10,384,384,128);f.addColorStop(0,'#c2395f');f.addColorStop(.75,'#8d1f4a');f.addColorStop(1,'#5c1238');g.fillStyle=f;g.fillRect(256,256,256,256);g.lineWidth=9;g.strokeStyle='#f2b53a';g.beginPath();g.arc(384,384,112,0,7);g.stroke();g.lineWidth=3;g.strokeStyle='#ffe9a8';g.beginPath();g.arc(384,384,103,0,7);g.stroke();
  g.fillStyle='#1c1028';g.fillRect(0,440,128,72);   // ink
  // a card's back: gold edge, moon and wave
  g.fillStyle='#ffe2a0';g.fillRect(0,256,128,180);g.fillStyle='#1d3f86';g.fillRect(9,265,110,162);g.strokeStyle='#5fd8c8';g.lineWidth=4;g.strokeRect(17,273,94,146);g.fillStyle='#ffe9b8';g.beginPath();g.arc(64,322,26,0,7);g.fill();g.fillStyle='#1d3f86';g.beginPath();g.arc(76,314,22,0,7);g.fill();
  g.lineWidth=7;g.lineCap='round';for(const y of [368,388])  {g.beginPath();for(let x=26;x<=102;x+=4)g.lineTo(x,y+6*Math.sin(x*.33));g.stroke();}
  // a die
  g.fillStyle='#fff6e2';g.fillRect(128,256,128,128);g.strokeStyle='#d9b98a';g.lineWidth=12;g.strokeRect(134,262,116,116);g.fillStyle='#c22a5c';for(const [x,y] of [[164,292],[220,292],[192,320],[164,348],[220,348]]){g.beginPath();g.arc(x,y,13,0,7);g.fill();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
// every part looks at its own corner of the picture: x, y, width, height in pixels
const corner=(geo,x,y,w,h)=>{const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+u.getX(i)*w)/512,1-(y+(1-u.getY(i))*h)/512);return geo;};
export function createCardTable(){
  const cloth=new T.CylinderGeometry(.66,.8,.74,48,5,true).translate(0,.45,0),P=cloth.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(x,z),low=(.82-y)/.74,k=1+.075*low*Math.sin(a*8);P.setXYZ(i,x*k,y+.03*low*Math.sin(a*8+1.6),z*k);}cloth.computeVertexNormals();
  const parts=[corner(cloth,0,0,512,240),corner(new T.CircleGeometry(.67,48).rotateX(-Math.PI/2).translate(0,.822,0),256,256,256,256)];
  for(const [x,z,a] of [[-.3,-.1,.26],[0,-.18,0],[.3,-.1,-.26]])parts.push(corner(new T.BoxGeometry(.27,.024,.39).rotateY(a).translate(x,.838,z),0,256,128,180));
  for(const [x,z,a] of [[-.12,.33,.5],[.13,.38,-.3]])parts.push(corner(new T.BoxGeometry(.15,.15,.15).rotateY(a).translate(x,.89,z),128,256,128,128));
  // the ink line is part of the same mesh: the same shape a little bigger, turned inside out, colored by the dark corner of the picture
  const all=mergeGeometries(parts),ink=all.clone(),q=ink.attributes.position,n=ink.attributes.normal,u=ink.attributes.uv,I=ink.index;for(let i=0;i<q.count;i++){q.setXYZ(i,q.getX(i)+n.getX(i)*.017,q.getY(i)+n.getY(i)*.004,q.getZ(i)+n.getZ(i)*.017);u.setXY(i,.06,1-476/512);}for(let i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a);}
  const map=picture(),m=new T.Mesh(mergeGeometries([all,ink]),toonOf(new T.MeshStandardMaterial({map,emissive:'#ffffff',emissiveIntensity:.1}))),root=new T.Group();m.receiveShadow=true;root.add(m);return root;
}
