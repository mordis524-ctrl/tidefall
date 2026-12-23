// The Blender models of the rare events (tools/atelier/strange.py), loaded once and handed out as copies.
import {gltfLoader} from '../models.js';
const URL_OF=id=>'assets/models/blender/strange/'+id+'.glb',ready={};
export const pieces=id=>ready[id]??=gltfLoader.loadAsync(URL_OF(id)).then(g=>{
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;if(o.material.emissiveIntensity&&o.material.emissive.getHex()){o.material.toneMapped=false;}}});
  ready[id].scene=g.scene;return g.scene;
});
export const part=(id,name)=>{const o=ready[id].scene.getObjectByName(name).clone();o.position.set(0,0,0);return o;};
