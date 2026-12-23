// THE BLACKSMITH AND THE GAMBLER IN TOWN: they stand there, a light floats over whoever has something new for you, a click walks the hero
// over and opens their screen (js/smith/shopUi.js). Who and where: FOLK in js/data/smith.js.
// Two lights (owner, Dec 23): a sea blue sign with their trade on it (hammer, dice) = something new at the shop, a gold star = story or a quest. Different shapes, so color alone
// never matters. The light goes away once you talk to them. Never a lantern: a lantern marks a choice that counts.
import * as T from 'three';
import {createPuppet} from '../looks/puppet.js';
import {FOLK} from '../data/smith.js';
import {paintPiece} from '../fx/paintAtlas.js';
import {createCardTable} from './cardTable.js';
import {heldPivot} from '../stones/weaponLooks.js';

const TALK=1.9;
const star=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.13:.3;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}return new T.ExtrudeGeometry(s,{depth:.07,bevelSize:.03,bevelThickness:.03,bevelSegments:2}).translate(0,0,-.035);})();
const PAINT=['#ffae1f','#fff0b0'];
const paint=([low,high])=>new T.ShaderMaterial({uniforms:{a:{value:new T.Color(low)},b:{value:new T.Color(high)},o:{value:1}},transparent:true,toneMapped:false,
  vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 a,b;uniform float o;varying vec3 n,v;void main(){float l=dot(normalize(n),normalize(vec3(-.4,.8,.5)))*.5+.5,r=pow(1.-max(0.,dot(normalize(n),v)),2.);vec3 c=mix(a,b,smoothstep(.45,1.,l));c+=b*r*.5;gl_FragColor=vec4(c*1.15,o);\n#include <colorspace_fragment>\n}'});
const shown=(c,w,h,order)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));s.scale.set(w,h,1);s.renderOrder=order;return s;};
// the name on a small dark plate, as wide as the name; with news, their trade on a round shining sea blue sign over it. One picture, one draw
const TALL=340;
function plate(text,[what,low,high],news){
  const c=document.createElement('canvas');let g=c.getContext('2d');const font='700 44px Fraunces,Georgia,serif';g.font=font;const w=Math.max(TALL-84,Math.ceil(g.measureText(text).width)+64),y=TALL-84;c.width=w;c.height=TALL;g=c.getContext('2d');g.font=font;g.textAlign='center';g.textBaseline='middle';
  if(news){g.save();g.translate(w/2,130);let f=g.createRadialGradient(0,0,70,0,0,130);f.addColorStop(0,'#6fd8ff');f.addColorStop(.35,'#4ab8ff99');f.addColorStop(1,'#4ab8ff00');g.fillStyle=f;g.fillRect(-130,-130,260,260);
    f=g.createRadialGradient(-24,-38,8,0,0,100);f.addColorStop(0,'#5fdcff');f.addColorStop(.55,'#1a83e6');f.addColorStop(1,'#0b3b96');for(const [r,k] of [[98,'#06142b'],[91,'#e9f9ff'],[82,f]]){g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=k;g.fill();}paintPiece(g,what,low,high,-74,-74,148);g.restore();}
  const f=g.createLinearGradient(0,y,0,TALL);f.addColorStop(0,'#17466aee');f.addColorStop(1,'#081a35f2');g.fillStyle=f;g.beginPath();g.roundRect(4,y+4,w-8,76,24);g.fill();g.lineWidth=4;g.strokeStyle='#e8bd78';g.stroke();
  g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#04101f';g.strokeText(text,w/2,y+45);g.fillStyle='#fff4d6';g.fillText(text,w/2,y+45);const s=shown(c,w*.0068,TALL*.0068,8);s.center.set(.5,42/TALL);return s;
}
const SIGNS={smith:['hammer',[120,52,20],[255,176,64]],gambler:['dice',[176,96,60],[255,226,170]]};
export function createTownFolk({scene,player,groundY,circles,glowTex,news,open}){
  let asked=null,t=0;const tmp=new T.Vector3();
  const people=FOLK.map(f=>{
    const [x,z]=f.at,root=new T.Group(),body=createPuppet(f.look),names=[false,true].map(n=>plate(f.name,SIGNS[f.id],n)),label=new T.Group();label.add(...names);root.position.set(x,groundY(x,z),z);root.rotation.y=f.face;body.root.scale.setScalar(f.scale);root.add(body.root);
    label.position.set(x,root.position.y+2.45,z);scene.add(root,label);circles?.push({x,z,r:.45});
    const light=new T.Group(),shape=new T.Mesh(star,paint(PAINT)),halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:PAINT[0],transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.set(1.9,1.9,1);light.add(halo,shape);light.position.set(x,root.position.y+3.3,z);light.scale.setScalar(.001);scene.add(light);
    // the smith: fire light on his back and on the stones around him. The Gambler: her table
    let fire=null;if(f.glow){fire=new T.Group();const pool=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowTex,color:f.glow,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
      pool.position.set(x+.2,root.position.y+.06,z-.1);pool.scale.set(5,1,3.8);fire.add(pool);scene.add(fire);}
    if(f.table){const m=createCardTable(),[u,w]=f.table;m.position.set(u,groundY(u,w),w);m.rotation.y=.25;scene.add(m);circles?.push({x:u,z:w,r:.72});}
    return {f,root,body,label,light,shape,halo,names,fire,lit:false,k:0};
  });
  return {
    people,
    update(dt,canTalk){
      t+=dt;
      for(const p of people){
        p.body.update(dt);
        const kind=news(p.f.id);p.names[1].visible=kind==='shop';p.names[0].visible=!p.names[1].visible;
        if(p.fire)p.fire.children[0].material.opacity=.7+.08*Math.sin(t*9)+.05*Math.sin(t*23);
        // once, when the body and what it holds are there: fire light on the smith, and no shadow or ink line of their own for the small parts (draw calls)
        if(!p.lit&&p.body.ready&&(!p.f.look.weapon||heldPivot(p.body.root))){p.lit=true;p.body.root.traverse(o=>{if(!o.isMesh)return;let held=false;for(let q=o;q&&q!==p.body.root;q=q.parent)held=held||!!q.userData.weapon;const small=(o.geometry.index?.count||9e9)<3000;if(held||small)o.castShadow=false;if(small&&o.userData.ol)o.visible=false;
          if(p.fire&&!o.userData.ol)for(const m of [].concat(o.material||[]))m.emissive?.add(new T.Color(.1,.036,.005));});}
        p.k+=((kind==='story'?1:0)-p.k)*Math.min(1,dt*5);p.light.visible=p.k>.02;p.light.scale.setScalar(Math.max(.001,p.k*1.25));
        p.light.position.y=p.root.position.y+3.3+.09*Math.sin(t*2.1+p.f.at[0]);p.shape.rotation.y=t*1.1;p.halo.material.opacity=.45+.2*Math.sin(t*2.6);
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
