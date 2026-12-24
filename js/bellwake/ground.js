import * as T from 'three';
import {paintTile,span} from './brush.js';
import {NEW} from '../data/newLooks.js';
import {fineGround} from '../graphics/fineGround.js';
import {brook,posts,den,grotto,along,radius} from '../zones/bellwake.js';
import {court} from '../data/larkglass.js';

export function ground(x,z,seed,bitmap){
  const cv=bitmap||paintTile(x,z,seed,NEW.valeGround&&(NEW.roundPaving?2:1)),n=cv.width-8;
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.repeat.setScalar(n/(n+8));map.offset.setScalar(4/(n+8));map.anisotropy=NEW.valeGround?6:2;
  const mesh=new T.Mesh(plane,fine(new T.MeshLambertMaterial({map})));
  mesh.position.set(x+span/2,0,z+span/2);mesh.receiveShadow=true;
  return mesh;
}
const plane=new T.PlaneGeometry(span,span).rotateX(-Math.PI/2);

// FINE GROUND: where nothing grows and nothing crumbles: the brook, the pond, the sea, the bell plazas, the castle court. One small picture of the whole Vale
const B=[-240,-160,160,160],D=3;let still;
function fine(m){
  if(!NEW.fineGround||!NEW.valeGround)return m;
  if(!still){
    const c=document.createElement('canvas');c.width=(B[2]-B[0])*D;c.height=(B[3]-B[1])*D;const g=c.getContext('2d');
    g.setTransform(D,0,0,D,-B[0]*D,-B[1]*D);g.fillStyle='#f00';g.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);
    const spot=(x,z,r,v,k=1)=>{g.fillStyle=v;g.beginPath();g.ellipse(x,z,r*k,r,0,0,7);g.fill();};
    spot(0,0,radius-3.2,'#000');spot(...grotto,16,'#000');
    g.strokeStyle='#f00';g.lineWidth=8.1;g.lineCap='round';for(const l of brook){g.beginPath();for(let i=0;i<=40;i++){const [x,z]=along(l,i/40);i?g.lineTo(x,z):g.moveTo(x,z);}g.stroke();}
    spot(-10,105,7.6,'#f00',.87);for(const [x,z] of posts)spot(x,z,4.8,'#4f0');spot(...den,14,'#8f0');spot(...court,14,'#f00');
    still=new T.CanvasTexture(c);still.flipY=false;still.generateMipmaps=false;still.minFilter=T.LinearFilter;
  }
  return fineGround(m,{still,box:B});
}
