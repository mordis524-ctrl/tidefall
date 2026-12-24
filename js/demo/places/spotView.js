// DEMO: the camera eases to a picture while the hero stands still, and back at his next step. eye and to at true heights.
import * as T from 'three';
import {scene} from '../../core.js';
export function spotView(hills){
  const pos=new T.Vector3(),rot=new T.Quaternion(),goal=new T.Quaternion(),eye=new T.Vector3(),to=new T.Vector3(),up=new T.Vector3(0,1,0),mat=new T.Matrix4();let fog;
  return {
    frame(camera,k,v,t){
      if(!k)return;const e=T.MathUtils.smootherstep(k,0,1),base=hills.lift.base,s=Math.sin(t*.19);
      pos.copy(camera.position);rot.copy(camera.quaternion);fog=scene.fog.density;
      eye.set(v.eye[0]+s*(v.sway??.4),v.eye[1]-base,v.eye[2]);to.set(v.to[0]+s*(v.sway??.4)*2,v.to[1]-base,v.to[2]);
      goal.setFromRotationMatrix(mat.lookAt(eye,to,up));camera.position.lerp(eye,e);camera.quaternion.slerp(goal,e);scene.fog.density=T.MathUtils.lerp(fog,v.fog??fog,e);
    },
    restore(camera){if(fog===undefined)return;camera.position.copy(pos);camera.quaternion.copy(rot);camera.updateMatrixWorld();scene.fog.density=fog;fog=undefined;}
  };
}
