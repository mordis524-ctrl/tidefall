// THE BLACKSMITH AND THE GAMBLER IN TOWN: they stand there, a light floats over whoever has something new for you, a click walks the hero
// over and opens their screen (js/smith/shopUi.js). Who and where: FOLK in js/data/smith.js.
// Two lights (owner, Dec 23): a sea blue drop = something new at the shop, a gold star = story or a quest. Different shapes, so color alone
// never matters. The light goes away once you talk to them. Never a lantern: a lantern marks a choice that counts.
import * as T from 'three';
import {createPuppet} from '../looks/puppet.js';
import {FOLK} from '../data/smith.js';

const TALK=1.9;
const drop=(()=>{const p=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI,r=Math.sin(a)*.2;p.push(new T.Vector2(Math.max(0,r*(i>8?1-(i-8)/11:1)),-Math.cos(a)*.2+(i>8?(i-8)/8*.2:0)));}return new T.LatheGeometry(p,18);})();
const star=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.13:.3;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}return new T.ExtrudeGeometry(s,{depth:.07,bevelSize:.03,bevelThickness:.03,bevelSegments:2}).translate(0,0,-.035);})();
const PAINT={shop:['#1c86ff','#9fe8ff'],story:['#ffae1f','#fff0b0']};
const paint=([low,high])=>new T.ShaderMaterial({uniforms:{a:{value:new T.Color(low)},b:{value:new T.Color(high)},o:{value:1}},transparent:true,toneMapped:false,
  vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 a,b;uniform float o;varying vec3 n,v;void main(){float l=dot(normalize(n),normalize(vec3(-.4,.8,.5)))*.5+.5,r=pow(1.-max(0.,dot(normalize(n),v)),2.);vec3 c=mix(a,b,smoothstep(.45,1.,l));c+=b*r*.5;gl_FragColor=vec4(c*1.15,o);\n#include <colorspace_fragment>\n}'});
function plate(text){
  const c=document.createElement('canvas');c.width=512;c.height=72;const g=c.getContext('2d');g.font='700 40px Fraunces,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.lineWidth=9;g.strokeStyle='#0b1a3a';g.strokeText(text,256,36);g.fillStyle='#fff4d6';g.fillText(text,256,36);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.scale.set(3,.42,1);return s;
}
export function createTownFolk({scene,player,groundY,circles,glowTex,news,open}){
  let asked=null,t=0;const tmp=new T.Vector3();
  const people=FOLK.map(f=>{
    const [x,z]=f.at,root=new T.Group(),body=createPuppet(f.look),label=plate(f.name);root.position.set(x,groundY(x,z),z);root.rotation.y=f.face;body.root.scale.setScalar(f.scale);root.add(body.root);
    label.position.set(x,root.position.y+2.45,z);scene.add(root,label);circles?.push({x,z,r:.45});
    const light=new T.Group(),shape=new T.Mesh(drop,paint(PAINT.shop)),halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#4ab8ff',transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.set(1.5,1.5,1);light.add(shape,halo);light.position.set(x,root.position.y+3.15,z);light.scale.setScalar(.001);scene.add(light);
    return {f,root,body,label,light,shape,halo,k:0};
  });
  return {
    people,
    update(dt,canTalk){
      t+=dt;
      for(const p of people){
        p.body.update(dt);
        const kind=news(p.f.id);if(kind){p.shape.geometry=kind==='story'?star:drop;p.shape.material.uniforms.a.value.set(PAINT[kind][0]);p.shape.material.uniforms.b.value.set(PAINT[kind][1]);p.halo.material.color.set(PAINT[kind][0]);}
        p.k+=((kind?1:0)-p.k)*Math.min(1,dt*5);p.light.visible=p.k>.02;p.light.scale.setScalar(Math.max(.001,p.k*1.25));
        p.light.position.y=p.root.position.y+3.15+.09*Math.sin(t*2.1+p.f.at[0]);p.shape.rotation.y=t*1.1;p.halo.material.opacity=.45+.2*Math.sin(t*2.6);
      }
      if(asked&&canTalk&&Math.hypot(asked.root.position.x-player.position.x,asked.root.position.z-player.position.z)<TALK){const p=asked;asked=null;open(p.f.id);}
    },
    // the spot to walk to when the click is on one of them, else null
    clickAt(cx,cy,camera,ground){
      const b=document.querySelector('canvas')?.getBoundingClientRect();
      for(const p of people){const r=p.root.position;let hit=ground&&Math.hypot(ground.x-r.x,ground.z-r.z)<1.2;
        if(!hit&&b)for(const h of [.4,1,1.6]){tmp.set(r.x,r.y+h,r.z).project(camera);if(Math.hypot(b.left+(tmp.x+1)/2*b.width-cx,b.top+(1-tmp.y)/2*b.height-cy)<b.height*.05){hit=true;break;}}
        if(hit){asked=p;return r;}}
      asked=null;return null;
    },
    cancel(){asked=null;}
  };
}
