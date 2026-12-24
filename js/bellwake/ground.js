import * as T from 'three';
import {paintTile,span} from './brush.js';
import {NEW} from '../data/newLooks.js';

export function ground(x,z,seed,bitmap){
  const cv=bitmap||paintTile(x,z,seed,NEW.valeGround&&(NEW.roundPaving?2:1)),n=cv.width-8;
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.repeat.setScalar(n/(n+8));map.offset.setScalar(4/(n+8));map.anisotropy=NEW.valeGround?6:2;
  const mesh=new T.Mesh(plane,new T.MeshLambertMaterial({map}));
  mesh.position.set(x+span/2,0,z+span/2);mesh.receiveShadow=true;
  return mesh;
}
const plane=new T.PlaneGeometry(span,span).rotateX(-Math.PI/2);
