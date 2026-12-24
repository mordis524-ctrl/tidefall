import * as T from 'three';
import {paintTile,span} from './brush.js';
import {NEW} from '../data/newLooks.js';
import {maskFor,sharpen} from './closeGround.js';

// how the ground is painted: 0 = the first one, 1 = painted meadow, 2 = with paving, 3 = without single blades, js/bellwake/closeGround.js draws them
export const RICH=NEW.valeGround?(NEW.roundPaving?(NEW.closeGround?3:2):1):0,CLOSE=RICH===3;
export function ground(x,z,seed,bitmap,maskMap){
  const cv=bitmap||paintTile(x,z,seed,RICH),n=cv.width-8;
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.repeat.setScalar(n/(n+8));map.offset.setScalar(4/(n+8));map.anisotropy=NEW.valeGround?6:2;
  const mat=new T.MeshLambertMaterial({map}),mask=CLOSE?maskFor(x,z,maskMap||undefined):null;if(mask)sharpen(mat,{mask});
  const mesh=new T.Mesh(plane,mat);if(mask){mesh.userData.mask=mask;mesh.renderOrder=-4;}
  mesh.position.set(x+span/2,0,z+span/2);mesh.receiveShadow=true;
  return mesh;
}
const plane=new T.PlaneGeometry(span,span).rotateX(-Math.PI/2);
