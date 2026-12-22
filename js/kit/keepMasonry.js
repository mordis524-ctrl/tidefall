// Shared batches for the Keep only. Wall and tower builders still own all footprints.
import * as T from 'three';
import { mulberry32, toonOf } from '../core.js';
import { MASONRY as M } from '../data/keepLooks.js';
import { put, shapes, paints } from './pieces.js';
import { prepareGardenCards } from './townLook.js';

function paintByHeight(g,colors) {
  const p=g.attributes.position, col=[];
  for(let i=0;i<p.count;i++) {
    const y=p.getY(i);
    col.push(...new T.Color(colors[y<-.45?0:y<0?1:y<.45?2:3]).toArray());
  }
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  return g;
}
function prepare(cut) {
  if(shapes.saltBlock) return;
  prepareGardenCards();
  shapes.saltBlock=paintByHeight(cut.clone(),M.face);
  const lip=new T.LatheGeometry([[1,-.5],[.76,.24],[.6,.5],[.36,.5],[.28,.1],[0,.08]]
    .map(([u,h])=>new T.Vector2(u,h)),7);
  const colors=[];
  for(let i=0;i<lip.attributes.position.count;i++)
    colors.push(...new T.Color(M.shell[[0,1,2,2,3,3][i%6]]).toArray());
  lip.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  shapes.acornShell=lip;
  paints.saltBlock=toonOf(new T.MeshStandardMaterial({vertexColors:true}));
  // The existing wall cores, caps and roofs cast the silhouette. Skip duplicate shadow passes.
  paints.saltLeaves=paints.lsLeaves.clone();
  paints.saltLeaves.userData.castShadow=false;
  paints.shellLip=toonOf(new T.MeshStandardMaterial({vertexColors:true}));
  paints.shellLip.side=T.DoubleSide;
}

export function seaMasonry(ctx,group,height,cut) {
  prepare(cut);
  const {x,y,z}=group.position, angle=group.rotation.y, co=Math.cos(angle), si=Math.sin(angle);
  const r=mulberry32(Math.round(x*721+y*587+z*1871));
  function draw(name,key,paint,color,u,h,v,w,b,d,yaw=0,roll=0,pitch=0) {
    const {pool,id}=put(ctx,key,color,x+u*co+v*si,y+h,z+v*co-u*si,w,b,d,paint,angle+yaw,roll,pitch,name);
    if(paint==='saltBlock') pool.get(id).receiveShadow=true;
  }
  function stone(w,h,d,u,b,v,yaw=0,tilt=0) {
    // A cool tide stain across the bottom courses, plus the smaller bevel ramp on every block.
    const row=Math.min(4,Math.max(0,Math.floor((b+y)/height*3.7+r()*1.6-.55)));
    const tint=new T.Color(M.course[row]).multiplyScalar(.83+r()*.35);
    draw('stone','saltBlock','saltBlock',tint,u,b+(r()-.5)*.052,v,w,h*(.92+r()*.1),d,
      yaw+(r()-.5)*.042,tilt+(r()-.5)*.065);
  }
  function ivy(u,b,v,count,trailing=false) {
    const foot=b<.45 && y===0, side=Math.sign(v)||1;
    if(foot && r()<.83) {
      // Small open barnacles, nestled among swaying fans of bladderwrack.
      for(let i=0;i<7;i++) {
        const s=.1+r()*.1;
        draw('shells','acornShell','shellLip',M.shell[2],u+r()*.84,.1+r()*.14,v+side*(.16+r()*.21),
          s,s*1.65,s,r()*2,r()-.5,side*(.25+r()*.86));
      }
    }
    const flowering=!foot && r()<.64;
    const spread=.12+r()*.085, drift=.12+r()*.19;
    for(let i=0;i<count;i++) {
      const t=i/count, k=trailing?1-t*.56:1, px=u+(trailing?drift*Math.sin(i*.94):i*spread);
      const py=b-(trailing?i*.165:0), pz=v+side*(.08+r()*.14);
      for(let j=0;j<3;j++) {
        const s=(foot?.41:.62)*(.72+r()*.6)*k, a=i*2.4+j*2.1;
        const rank=Math.max(0,Math.min(4,Math.floor(1+j+r()*1.6-(trailing?t*2:0))));
        draw('leaves','lsCard','saltLeaves',M.fronds[rank],px+.12*Math.cos(a),py+.07*j,pz+.11*Math.sin(a),
          s*1.35,s,1,a,foot?(r()-.5)*1.6:a,-.45-r()*.85);
      }
      if(flowering && i%2===0 && r()<.85) {
        const s=(.37+r()*.28)*k;
        draw('flowers','lsCard','lsFlowers',M.blooms[Math.floor(r()*3)],px,py+.27,pz+side*.19,
          s,s,1,r()-.5,r()*6,-.88);
      }
    }
  }
  function pendants(width,depth) {
    for(const side of [-1,1]) {
      const u=side*(width*.5-2.42),v=depth*.5+.16;
      draw('trim','pillar','stone',M.brass,u,-.37,v,.052,.85,.052);
      draw('trim','pillar','stone',M.slate,u,-.8,v,.32,.14,.32);
      draw('trim','pillar','stone',M.brass,u,-.89,v,.28,.08,.28);
      draw('runes','pillar','light',new T.Color(M.lamp).multiplyScalar(2.3),u,-1.15,v,.24,.49,.24);
      draw('runes','point','light',new T.Color(M.core).multiplyScalar(2),u,-1.16,v+.2,.12,.27,.1);
      draw('trim','pillar','stone',M.brass,u,-1.44,v,.27,.11,.27);
      draw('trim','point','stone',M.brass,u,-1.62,v,.11,.22,.11);
      draw('glow','halo','halo',M.spill,u,-1.15,v+.26,2.4,2.4,1,0,0,-.68);
    }
  }
  return {stone,ivy,pendants};
}
