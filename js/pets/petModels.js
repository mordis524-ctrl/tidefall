import * as T from 'three';
import {toonOf,outline} from '../core.js';
import {PETS} from '../data/pets.js';

const ball=new T.SphereGeometry(1,12,9), point=new T.ConeGeometry(1,2,7);
const gem=new T.OctahedronGeometry(), paint=toonOf(new T.MeshStandardMaterial());
const ink='#251638',milk='#fff5dd',rose='#ff8a99',gold='#ffbb29';
const sides=[-1,1];

// Local +Z faces forward. Palette order matches PETS. Shared geometry stays alive.
export function buildPetModel(id,form='hatchling',colors=PETS[id]?.colors){
  if(!Object.hasOwn(PETS,id)) throw new RangeError('Unknown pet '+id);
  const adult=form===1||form==='adult'||form===PETS[id].stages[1];
  const [c,a]=colors, root=new T.Group(), body=new T.Group();
  root.name=PETS[id].stages[+adult];
  root.add(body);
  body.scale.setScalar(adult?1.16:.88);
  const batches=new Map();
  function part(color,x,y,z,w,h=w,d=w,tilt=0,shape=ball,pitch=0){
    if(!batches.has(shape)) batches.set(shape,[]);
    batches.get(shape).push({color,x,y,z,w,h,d,tilt,pitch});
  }
  const pair=(fn)=>sides.forEach(fn);
  const ear=(s,l,w=.19)=>part(c,s*.36,1.15+l*.42,.1,w,l,w,-s*.32,point);
  const jewel=(x,y,z,size,color=a)=>part(color,x,y,z,size,size*1.55,size,0,gem);
  const wing=(s,w,h,color,tilt=.55)=>part(color,s*(.42+w*.64),.89,-.22,w,h,.13,s*tilt);
  const tail=(x,color)=>part(color,x,.64,-.85,.24,.27,.58,-x,ball,.66);
  const horn=(s,color)=>part(color,s*.56,1.21,.04,.15,.4,.15,-s*.84,point);
  const bird=id==='folio'||id==='wisp';
  const flying=bird||['zip','lux','plum','sprat'].includes(id);
  part(c,0,.49,-.24,.48,.45,adult?.73:.52);
  // Single outlined face, with features raised toward the overhead camera.
  const head=new T.Mesh(ball,paint);
  head.scale.set(.57,.51,.49);
  head.position.set(0,.8,.21);
  head.raycast=()=>{};
  // Only the head needs a private tint. Dispose it when swapping models.
  head.material=paint.clone();
  head.material.color.set(c);
  body.add(head);
  outline(head,.042);
  pair(s=>{
    for(const z of [-.44,.2]) part(a,s*.26,.145,z,.16,.15,.2);
    if(bird) part(milk,s*.22,.98,.598,.222,.232,.098);
    part(ink,s*.22,1,.66,.093,.126,.068);
    part('#ffffff',s*.195,1.055,.712,.035);
    part(rose,s*.35,.868,.596,.075,.038,.04);
    switch(id){
      case 'pip':
        ear(s,.36,.24);
        part(ink,s*.44,1.5,.1,.09,.155,.095,-s*.32,point);
        part(a,s*.17,.84,.64,.22,.145,.13);
        if(adult) tail(s*.43,c);
        break;
      case 'bud':
        part(c,s*.44,1.17,.19,.21);
        part(c,s*.55,.38,-.23,.24,.29,.34);
        if(adult) part('#854326',s*.56,.69,-.1,.23,.17,.31);
        break;
      case 'tuft':
        for(let i=0;i<4;i++) part(c,s*(.33+.13*Math.sin(i)),.78,-.67+i*.25,.31);
        part(a,s*.58,1.02,.13,.245,.12,.13,-s*.32);
        if(adult){part('#bd6c36',s*.56,1.26,.04,.29);part(gold,s*.59,1.28,.24,.16)}
        break;
      case 'folio':
        ear(s,.25);
        for(let i=0;i<(adult?4:2);i++) wing(s,.28+i*.09,.14,a,.92-i*.25);
        break;
      case 'zip':
        wing(s,adult?.59:.39,.23,'#baffff');
        part(a,s*.24,1.42,.21,.042,.29,.04,-s*.42);
        part(a,s*.35,1.65,.21,.085);
        part('#ad5326',s*.48,.47,-.35,.18,.21,.21);
        break;
      case 'kip':
        for(let i=-1;i<=1;i++) part(a,s*.68,.95+i*.23,.14,.31,.098,.1,s*i*.69);
        if(adult) for(let i=0;i<3;i++) jewel(s*.45,.91,-.25-i*.22,.13);
        break;
      case 'bell':
        for(let i=0;i<3;i++) part(c,s*.6,.28,.16-i*.3,.29,.105,.12,-s*.32);
        part(c,s*.72,.68,.54,.24,.28,.2);
        part(c,s*.83,.93,.54,.115,.18,.11,-s*.32,point);
        if(adult) jewel(s*.52,1.18,-.49,.18);
        break;
      case 'wisp':
        wing(s,adult?.77:.52,.21,c);
        wing(s,adult?.81:.55,.115,a,.34);
        break;
      case 'sprat':
        horn(s,gold);
        for(let i=0;i<(adult?4:2);i++) part(i%2?milk:a,s*(.58+i*.16),.99,-.35,.23,.58-i*.07,.12,-s*.6,point);
        break;
      case 'nib':
        part(c,s*.32,1.56,.07,.18,.66,.17,-s*.22);
        part('#7674ec',s*.33,1.58,.21,.086,.49,.066,-s*.22);
        if(adult) jewel(s*.49,2.12,.09,.17,a);
        break;
      case 'puff':
        horn(s,adult?gold:a);
        part(a,s*.5,.43,.34,.22,.24,.22);
        for(let i=0;i<3;i++) part(c,s*(.08+.145*i),1.29,.39,.164,.175,.19);
        break;
      case 'scoop':
        for(let i=0;i<(adult?4:2);i++) jewel(s*(.45+i*.115),.51,.45-i*.085,.135);
        break;
      case 'plum':
        ear(s,.42,.25);
        for(let i=0;i<3;i++) part(i===0?a:c,s*(.54+i*.19),.86+i*.15,-.18,.25,.4,.11,-s*.72,gem);
        if(adult) wing(s,.72,.15,a);
        break;
      case 'lux':
        wing(s,adult?.72:.48,.35,a,.38);
        wing(s,.42,.26,'#b261f5',-.69);
        break;
      case 'onyx':
        ear(s,.35,.24);
        jewel(s*.82,1.17,-.12,adult?.23:.15,'#cb78ff');
        if(adult) part(a,s*.59,.79,.18,.13,.31,.14,-s*1.15,point);
    }
  });
  if(bird) part(gold,0,.881,.763,.15,.18,.14,0,point,1.57);
  else part(id==='scoop'?rose:ink,0,.898,.757,id==='scoop'?.175:.082,.062,.06);
  switch(id){
    case 'pip': tail(0,c);part(a,0,.96,-1.25,.19,.2,.25);break;
    case 'bud': part('#945026',0,1.35,.09,.53,.16,.51);part(a,0,1.48,.09,.38,.23,.37);part('#72ef70',.14,1.76,.09,.21,.086,.09,.6);break;
    case 'tuft': for(let i=-1;i<=1;i++) part(c,.22*i,1.3,.32,.196);break;
    case 'zip': part(a,0,.58,-.54,.48,.43,.18);break;
    case 'kip': tail(0,a);break;
    case 'bell': part(a,0,1,-.55,.65,.72,.59);part('#af6122',0,.67,-.55,.77,.16,.69);part(a,0,1.73,-.55,.15);break;
    case 'wisp': part(ink,0,1.41,.18,.21,.11,.21);jewel(0,1.65,.18,.2);part(gold,0,1.9,.18,.22,.08,.22);break;
    case 'sprat': tail(0,c);for(let i=0;i<3;i++) jewel(0,1.26-i*.09,-i*.38,.17);break;
    case 'nib': part(a,0,.65,-.84,.245);break;
    case 'puff': part('#dfa482',0,.755,.678,.282,.139,.14);break;
    case 'scoop': part('#904629',0,1.24,.13,.54,.135,.49);jewel(0,1.36,.51,adult?.25:.14);break;
    case 'lux':
      part(c,0,1.34,.1,adult?.86:.68,.32,.62);
      for(let i=-1;i<=1;i++) part(milk,i*.32,1.56-Math.abs(i)*.062,.33,.115,.072,.12);
      break;
    case 'onyx': tail(.34,c);jewel(0,1.31,.32,.14);break;
  }
  if(adult){
    part(gold,0,.51,.17,.56,.094,.49);
    jewel(0,.51,.69,.12,a);
    if(['zip','folio','kip','plum','onyx'].includes(id))
      for(let i=-1;i<=1;i++) jewel(i*.17,1.41+.12*!i,.38,.124,gold);
  }
  const dummy=new T.Object3D();
  for(const [geo,parts] of batches){
    const mesh=new T.InstancedMesh(geo,paint,parts.length);
    parts.forEach(({color,x,y,z,w,h,d,tilt,pitch},i)=>{
      dummy.position.set(x,y,z);
      dummy.scale.set(w,h,d);
      dummy.rotation.set(pitch,0,tilt);
      dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
      mesh.setColorAt(i,new T.Color(color));
    });
    mesh.raycast=()=>{};
    mesh.castShadow=true;
    body.add(mesh);
  }
  root.userData.idle=t=>{
    body.position.y=(flying?.31:.04)+(flying?.13:.038)*Math.sin(t*3);
    body.rotation.z=.05*Math.sin(t*2);
  };
  root.userData.dispose=()=>{
    head.material.dispose();
    body.children.forEach(m=>{if(m.isInstancedMesh)m.dispose()});
  };
  root.userData.idle(0);
  return root;
}
