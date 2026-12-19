// A reusable, animated passage. The portal itself is walkable; only its plinths collide.
import * as THREE from 'three';
import { toonOf, outline, glowTex } from '../core.js';

const TAU = 2*Math.PI;
const stone = ['#68658e','#8580ab','#9890b7','#554d78'].map(color =>
  toonOf(new THREE.MeshStandardMaterial({color,flatShading:true})));
const brass = toonOf(new THREE.MeshStandardMaterial({color:'#dca855',emissive:'#5a2e24',emissiveIntensity:.3}));
const crystal = toonOf(new THREE.MeshStandardMaterial({color:'#72fff2',emissive:'#268d97',emissiveIntensity:.65}));
const gleam = new THREE.MeshBasicMaterial({color:'#9dffe7',toneMapped:false});
const goldGlow = new THREE.MeshBasicMaterial({color:'#ffe6a1',toneMapped:false});
const torus = (r,t) => new THREE.TorusGeometry(r,t,8,64);

function mesh(parent,geo,mat,x,y,z,edge=0) {
  const o=new THREE.Mesh(geo,mat); o.position.set(x,y,z); parent.add(o);
  o.userData.part=stone.includes(mat)?'stone':mat===brass?'brass':
    mat===crystal?'crystals':mat.isShaderMaterial?'vortex':'glow';
  o.castShadow=!!edge; o.receiveShadow=!!edge;
  if(edge) outline(o,edge);
  return o;
}
function nameplate(parent,label) {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=110;
  const g=canvas.getContext('2d');
  g.fillStyle='#271b3ee8';g.strokeStyle='#dfb86b';g.lineWidth=4;
  g.beginPath();g.roundRect(12,12,488,86,27);g.fill();g.stroke();
  g.font='bold 35px Georgia, serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffeecc';g.fillText(label,256,56,450);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false}));
  s.position.y=4.65;s.scale.set(4.55,.98,1);parent.add(s);
}
function portalSurface(color) {
  return new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms:{time:{value:0},paint:{value:new THREE.Color(color||0xffffff)},painted:{value:!!color}},
    vertexShader:`varying vec2 p;void main(){p=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec2 p;uniform float time;uniform vec3 paint;uniform bool painted;
    void main(){
      float r=length(p), a=atan(p.y,p.x);
      float twist=a+5.7*r-time*.85;
      float ribbon=.5+.5*sin(twist*3.0+sin(r*13.0-time*1.5)*.62);
      float finer=.5+.5*sin(twist*7.0-r*12.0+time*.8);
      vec3 ink=vec3(.12,.045,.40), teal=vec3(.06,.80,.79), pink=vec3(.66,.26,.92);
      vec3 c=mix(ink,mix(teal,pink,.5+.5*sin(a+time*.35)),smoothstep(.19,.90,ribbon)*.85);
      c+=vec3(.18,.72,.85)*pow(finer,9.0)*.66;
      c=mix(c,vec3(.57,1.1,1.07),smoothstep(.84,.99,r)*.82);
      c+=vec3(.53,.9,1.0)*exp(-r*8.0)*.85;
      if(painted)c=paint*max(c.r,max(c.g,c.b));
      gl_FragColor=vec4(c,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
}

export const PORTAL_KIT={
  zonePortal(ctx,{x=0,z=0,destination='choose',label='Travel portal',colors={}}={}) {
    const g=new THREE.Group();g.position.set(x,ctx.heightAt?.(x,z)||0,z);ctx.scene.add(g);
    const radius=1.57,cy=2.12;
    // A low, walkable stepped dais and golden inlaid seal.
    mesh(g,new THREE.CylinderGeometry(2.2,2.38,.18,12),stone[3],0,.09,0,.025);
    mesh(g,new THREE.CylinderGeometry(2.08,2.17,.1,12),stone[1],0,.23,0,.018);
    const seal=mesh(g,torus(1.88,.025),gleam,0,.29,0);seal.rotation.x=-Math.PI/2;
    for(const sign of [-1,1]){
      mesh(g,new THREE.CylinderGeometry(.49,.64,.24,6),stone[0],sign*1.69,.34,0,.025);
      mesh(g,new THREE.CylinderGeometry(.41,.46,.92,6),stone[2],sign*1.69,.9,0,.025);
      mesh(g,new THREE.CylinderGeometry(.49,.49,.13,6),brass,sign*1.69,1.38,0,.018);
      ctx.circles.push({x:x+sign*1.69,z,r:.46});
      const jewel=mesh(g,new THREE.OctahedronGeometry(.40),crystal,sign*1.91,1.78,.26,.025);jewel.scale.set(.68,1.3,.68);
    }
    // Each voussoir is individually shaded; copper edging unifies the silhouette.
    for(let i=0;i<14;i++){
      const a=TAU*i/14,px=Math.cos(a)*(radius+.17),py=cy+Math.sin(a)*(radius+.17);
      const block=mesh(g,new THREE.BoxGeometry(.43,.53,.58),stone[i%stone.length],px,py,0,.028);
      block.rotation.z=a+Math.PI/2;block.rotation.y=.035*Math.sin(i*7);
      const inset=mesh(g,new THREE.OctahedronGeometry(.105),i%3===0?goldGlow:gleam,px,py,.335);inset.rotation.z=a;inset.scale.y=1.45;
    }
    for(const face of [-1,1]){
      mesh(g,torus(radius-.06,.052),brass,0,cy,face*.32,.012);
      mesh(g,torus(radius-.15,.027),gleam,0,cy,face*.34);
    }
    const surface=mesh(g,new THREE.CircleGeometry(radius-.13,64),portalSurface(colors.vortex||colors.all),0,cy,0);
    const crown=mesh(g,new THREE.OctahedronGeometry(.37),crystal,0,cy+radius+.32,0,.027);crown.scale.set(.82,1.45,.82);
    const halo= new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:colors.glow||colors.all||'#32c9ff',opacity:.48,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    halo.userData.part='glow';
    halo.position.set(0,cy,-.12);halo.scale.set(5.2,5.2,1);g.add(halo);
    const light=new THREE.PointLight(colors.glow||colors.all||'#64e7ff',6,7,2);light.position.set(0,cy,.65);g.add(light);
    // Orbital wisps, alternating glyph rings and diamond-shaped sparks.
    const particles=[];
    for(let i=0;i<12;i++){
      const rune=mesh(g,i%3===0?new THREE.RingGeometry(.08,.14,3):new THREE.OctahedronGeometry(.075),i%3===0?goldGlow:gleam,0,0,0);
      particles.push(rune);
    }
    nameplate(g,label);
    g.userData.destination=destination;
    const key='portalTick'+Object.keys(ctx.handles).length;
    ctx.handles[key]=t=>{
      surface.material.uniforms.time.value=t;
      crown.rotation.y=t*.85;
      halo.material.opacity=.29+.1*Math.sin(t*1.5);
      light.intensity=5.5+1.4*Math.sin(t*2.1);
      for(let i=0;i<particles.length;i++){
        const a=i*TAU/particles.length+t*(i%3===0?-.25:.43);
        const r=1.99+.2*Math.sin(t*2+i);
        const o=particles[i];o.position.set(Math.cos(a)*r,cy+Math.sin(a)*r,.45+.26*Math.sin(a*2+t+i));
        o.rotation.set(t*.6,a,t*.9);o.scale.setScalar(.85+.25*Math.sin(t*3+i));
      }
    };
    ctx.handles[key](0);
  }
};
