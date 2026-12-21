import * as T from 'three';
import {paintTile,span} from './brush.js';

export function ground(x,z,seed,bitmap){
  const n=span*12,cv=bitmap||paintTile(x,z,seed);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.repeat.setScalar(n/(n+8));map.offset.setScalar(4/(n+8));map.anisotropy=2;
  const mesh=new T.Mesh(plane,new T.MeshLambertMaterial({map}));
  mesh.position.set(x+span/2,0,z+span/2);mesh.receiveShadow=true;
  return mesh;
}
const plane=new T.PlaneGeometry(span,span).rotateX(-Math.PI/2);
