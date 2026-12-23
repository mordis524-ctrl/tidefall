// THE BLACKSMITH AND THE GAMBLER IN TOWN: they stand there, a light floats over whoever has something new for you, a click walks the hero
// over and opens their screen (js/smith/shopUi.js). Who and where: FOLK in js/data/smith.js.
// Two lights (owner, Dec 23): a sea blue sign with their trade on it (hammer, dice) = something new at the shop, a gold star = story or a quest. Different shapes, so color alone
// never matters. The light goes away once you talk to them. Never a lantern: a lantern marks a choice that counts.
import * as T from 'three';
import {createPuppet} from '../looks/puppet.js';
import {FOLK} from '../data/smith.js';
import {paintPiece} from '../fx/paintAtlas.js';
import {createCardTable} from './cardTable.js';

const TALK=1.9;
const star=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.13:.3;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}return new T.ExtrudeGeometry(s,{depth:.07,bevelSize:.03,bevelThickness:.03,bevelSegments:2}).translate(0,0,-.035);})();
const PAINT=['#ffae1f','#fff0b0'];
const paint=([low,high])=>new T.ShaderMaterial({uniforms:{a:{value:new T.Color(low)},b:{value:new T.Color(high)},o:{value:1}},transparent:true,toneMapped:false,
  vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 a,b;uniform float o;varying vec3 n,v;void main(){float l=dot(normalize(n),normalize(vec3(-.4,.8,.5)))*.5+.5,r=pow(1.-max(0.,dot(normalize(n),v)),2.);vec3 c=mix(a,b,smoothstep(.45,1.,l));c+=b*r*.5;gl_FragColor=vec4(c*1.15,o);\n#include <colorspace_fragment>\n}'});
const shown=(c,w,h,order)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));s.scale.set(w,h,1);s.renderOrder=order;return s;};
// the name on a small dark plate, as wide as the name
function plate(text){
  const c=document.createElement('canvas');let g=c.getContext('2d');const font='700 44px Fraunces,Georgia,serif';g.font=font;const w=Math.ceil(g.measureText(text).width)+64;c.width=w;c.height=84;g=c.getContext('2d');g.font=font;g.textAlign='center';g.textBaseline='middle';
  const f=g.createLinearGradient(0,0,0,84);f.addColorStop(0,'#17466aee');f.addColorStop(1,'#081a35f2');g.fillStyle=f;g.beginPath();g.roundRect(4,4,w-8,76,24);g.fill();g.lineWidth=4;g.strokeStyle='#e8bd78';g.stroke();
  g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#04101f';g.strokeText(text,w/2,45);g.fillStyle='#fff4d6';g.fillText(text,w/2,45);return shown(c,w*.0068,84*.0068,8);
}
// their trade on a round sea blue sign
function sign(what,low,high){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),f=g.createRadialGradient(100,84,8,128,128,118);f.addColorStop(0,'#5fdcff');f.addColorStop(.55,'#1a83e6');f.addColorStop(1,'#0b3b96');
  g.beginPath();g.arc(128,128,112,0,7);g.fillStyle='#06142b';g.fill();g.beginPath();g.arc(128,128,104,0,7);g.fillStyle='#e9f9ff';g.fill();g.beginPath();g.arc(128,128,94,0,7);g.fillStyle=f;g.fill();paintPiece(g,what,low,high,44,44,168);return shown(c,1,1,9);
}
const SIGNS={smith:['hammer',[120,52,20],[255,176,64]],gambler:['dice',[176,96,60],[255,226,170]]};
export function createTownFolk({scene,player,groundY,circles,glowTex,news,open}){
  let asked=null,t=0;const tmp=new T.Vector3();
  const people=FOLK.map(f=>{
    const [x,z]=f.at,root=new T.Group(),body=createPuppet(f.look),label=plate(f.name);root.position.set(x,groundY(x,z),z);root.rotation.y=f.face;body.root.scale.setScalar(f.scale);root.add(body.root);
    label.position.set(x,root.position.y+2.45,z);scene.add(root,label);circles?.push({x,z,r:.45});
    const light=new T.Group(),trade=sign(...SIGNS[f.id]),shape=new T.Mesh(star,paint(PAINT)),halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#4ab8ff',transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.set(1.9,1.9,1);light.add(halo,trade,shape);light.position.set(x,root.position.y+3.3,z);light.scale.setScalar(.001);scene.add(light);
    // the smith: fire light on his back and on the stones around him. The Gambler: her table
    let fire=null;if(f.glow){fire=new T.Group();const pool=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowTex,color:f.glow,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})),back=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:f.glow,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));
      pool.position.set(x+.2,root.position.y+.06,z-.1);pool.scale.set(4.6,1,3.4);back.position.set(x+.5,root.position.y+1.2,z-.8);back.scale.set(3.4,3.4,1);fire.add(pool,back);scene.add(fire);}
    if(f.table){const m=createCardTable(),[u,w]=f.table;m.position.set(u,groundY(u,w),w);m.rotation.y=.25;scene.add(m);circles?.push({x:u,z:w,r:.72});}
    return {f,root,body,label,light,shape,trade,halo,fire,lit:false,k:0};
  });
  return {
    people,
    update(dt,canTalk){
      t+=dt;
      for(const p of people){
        p.body.update(dt);
        const kind=news(p.f.id);if(kind){p.shape.visible=kind==='story';p.trade.visible=!p.shape.visible;p.halo.material.color.set(p.shape.visible?PAINT[0]:'#4ab8ff');}
        if(p.fire){const w=.85+.1*Math.sin(t*9)+.07*Math.sin(t*23);p.fire.children[0].material.opacity=.75*w;p.fire.children[1].material.opacity=.5*w;
          if(!p.lit&&p.body.ready){p.lit=true;p.body.root.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.emissive&&!o.userData.ol)m.emissive.add(new T.Color(.055,.02,.003));});}}
        p.k+=((kind?1:0)-p.k)*Math.min(1,dt*5);p.light.visible=p.k>.02;p.light.scale.setScalar(Math.max(.001,p.k*1.25));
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
