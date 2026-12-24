// DEMO (switch `closeTalks`): the camera of a talk steps aside until nothing stands in front of a face: a lamp, a trunk, a roof, or one of the two in
// front of the other. js/quests/world.js asks every frame while people talk: yaw({spot, heads, key, dt}) -> how far to swing around them, in radians.
//   spot(turn) = where the camera would stand [x, y, z]    heads = [[x, y, z], [x, y, z]]: who speaks and the hero    key = who speaks
// One look through the world costs a few milliseconds, so only one is taken per frame, and none once the place is good.
import * as T from 'three';
const TURNS=[0,.38,-.38,.75,-.75,1.1,-1.1],APART=.62;      // radians, the smallest turn first; meters the two stand beside each other in the picture
export const VIEW={back:.445,low:.44,aside:.165,ease:3.2};
export function createTalkView(scene){
  const ray=new T.Raycaster(),a=new T.Vector3(),d=new T.Vector3();
  let list=null,who='',mark=[0,0,0,0],queue=[],best=0,least=9,now=0,want=0,bad=0,left=[];
  function solid(){list=[];scene.traverseVisible(o=>{const m=o.material;if(o.isMesh&&!o.isSkinnedMesh&&!o.userData.ol&&m&&!Array.isArray(m)&&!(m.transparent&&!m.depthWrite)&&o.renderOrder>=0&&o.geometry.type!=='OctahedronGeometry')list.push(o);});}
  function hides(from,to){a.fromArray(from);d.fromArray(to).sub(a);const l=d.length();ray.set(a,d.multiplyScalar(1/l));ray.near=.15;ray.far=Math.max(.2,l-.16);return ray.intersectObjects(list,false).length>0;}
  const start=(heads,key)=>{who=key;mark=[heads[0][0],heads[0][2],heads[1][0],heads[1][2]];queue=[...TURNS];best=want;least=9;left=[];list=null;};
  return {
    yaw({spot,heads,key,dt}){
      const [s,h]=heads,moved=Math.hypot(s[0]-mark[0],s[2]-mark[1])+Math.hypot(h[0]-mark[2],h[2]-mark[3]);
      if(key!==who||moved>.7)start(heads,key);
      if(queue.length){
        if(!list)solid();
        const turn=queue[0],c=spot(turn);
        if(!left.length){
          // beside each other, not one behind the other
          const x=(s[0]+h[0])/2-c[0],z=(s[2]+h[2])/2-c[2],l=Math.hypot(x,z)||1,side=Math.abs((s[0]-h[0])*z/l-(s[2]-h[2])*x/l),far=Math.hypot(s[0]-h[0],s[2]-h[2]);
          bad=Math.max(0,Math.min(APART,far*.8)-side)*1.6+Math.abs(turn)*.12;
          left=[[s,1],[h,1],[[s[0],s[1]-.22,s[2]],.8],[[h[0],h[1]-.22,h[2]],.8],[[s[0],s[1]-.55,s[2]],.6],[[h[0],h[1]-.55,h[2]],.6]];
        }
        const [to,k]=left.shift();if(hides(c,to))bad+=k;
        if(!left.length){queue.shift();if(bad<least){least=bad;best=turn;}if(least<=Math.abs(best)*.12+.02)queue=[];if(!queue.length){want=best;list=null;}}
      }
      now+=(want-now)*(1-Math.exp(-dt*3));return now;
    },
    end(){who='';want=now=0;queue=[];list=null;}
  };
}
