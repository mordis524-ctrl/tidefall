// THE FLOOR OF THE BIG RING: raked sand with a big chalk nine, painted once. Over it lie things a rule can lay down: water, a smaller ring, chalk.
//   const f=createFloor(); root.add(f.root);  f.wet(0..1)  f.small(radius or 0)  f.dark(0..1)
import * as THREE from 'three';
import {toonOf} from '../core.js';
export const R=9;
const roll=(a,b=0)=>{const s=Math.sin(a*157.31+b*269.53)*43758.5453;return s-Math.floor(s);};
function paint(){
  const N=2048,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');g.translate(N/2,N/2);const k=N/2/(R+.1);g.scale(k,k);
  const base=g.createRadialGradient(0,-1,1,0,0,R);base.addColorStop(0,'#f3cf98');base.addColorStop(.55,'#e6b67e');base.addColorStop(.86,'#cf9468');base.addColorStop(1,'#8f5a58');g.fillStyle=base;g.beginPath();g.arc(0,0,R+.1,0,7);g.fill();
  // wide soft strokes, then the lines of the rake, round and round, broken where somebody fell
  for(let i=0;i<420;i++){const a=roll(i,1)*6.283,r=Math.sqrt(roll(i,2))*R,L=.12+.35*roll(i,3);g.strokeStyle=['#fbe0b01c','#b8744e1c','#d9985f22','#ffe9c21c'][i%4];g.lineWidth=.12+.4*roll(i,4);g.lineCap='round';g.beginPath();g.arc(0,0,r,a,a+L);g.stroke();}
  for(let r=.55;r<R-.15;r+=.17){let a=roll(r*10,5)*6;const end=a+6.283;while(a<end){const L=.25+roll(a*7,r)*1.1;if(roll(a*3,r*2)>.16){const d=roll(a,r)*.03;g.lineCap='round';g.lineWidth=.035;g.strokeStyle='#a8683f55';g.beginPath();g.arc(0,0,r+d,a,a+L*.92);g.stroke();g.strokeStyle='#fff0cc66';g.lineWidth=.028;g.beginPath();g.arc(0,0,r+d+.045,a,a+L*.92);g.stroke();}a+=L;}}
  // scuffs, heels, a dropped tooth or two
  for(let i=0;i<70;i++){const a=roll(i,11)*6.283,r=Math.sqrt(roll(i,12))*(R-1),x=Math.sin(a)*r,z=Math.cos(a)*r,t=roll(i,13)*6.283;g.save();g.translate(x,z);g.rotate(t);const q=g.createLinearGradient(0,-.6,0,.6);q.addColorStop(0,'#9a5c3a00');q.addColorStop(.6,'#8f523866');q.addColorStop(1,'#fff0cc88');g.fillStyle=q;g.beginPath();g.ellipse(0,0,.09+.1*roll(i,14),.3+.5*roll(i,15),0,0,7);g.fill();g.restore();}
  // the chalk: a double ring, nine short marks, and the nine, drawn as if by a wide brush
  const chalk=(w,c,draw)=>{for(let j=0;j<5;j++){g.save();g.translate((roll(j,21)-.5)*w*.35,(roll(j,22)-.5)*w*.35);g.strokeStyle=c;g.lineWidth=w*(.55+.4*roll(j,23));g.lineCap=g.lineJoin='round';g.beginPath();draw();g.stroke();g.restore();}};
  chalk(.13,'#fff8e85c',()=>g.arc(0,0,7.4,0,6.283));chalk(.06,'#fff8e866',()=>g.arc(0,0,7.12,0,6.283));
  for(let i=0;i<9;i++){const a=Math.PI-(113+16.75*i)*Math.PI/180+Math.PI;chalk(.12,'#fff8e85a',()=>{g.moveTo(Math.sin(a)*7.6,Math.cos(a)*7.6);g.lineTo(Math.sin(a)*8.25,Math.cos(a)*8.25);});}
  g.save();g.translate(.15,.1);chalk(.62,'#5a2a6026',()=>{g.moveTo(1.35,-1.35);g.bezierCurveTo(1.15,-3.0,-1.6,-3.0,-1.6,-1.2);g.bezierCurveTo(-1.6,.55,1.25,.45,1.4,-1.35);g.bezierCurveTo(1.6,.9,.8,2.6,-1.05,2.75);});chalk(.3,'#fff6e06a',()=>{g.moveTo(1.35,-1.35);g.bezierCurveTo(1.15,-3.0,-1.6,-3.0,-1.6,-1.2);g.bezierCurveTo(-1.6,.55,1.25,.45,1.4,-1.35);g.bezierCurveTo(1.6,.9,.8,2.6,-1.05,2.75);});g.restore();
  // where the most people have stood, it is brighter; under the wall it is dark
  g.save();for(let i=0;i<900;i++){const a=roll(i,31)*6.283,r=Math.sqrt(roll(i,32))*(R-.1);g.fillStyle=['#7a4636','#fff2d2','#c98a5a'][i%3]+'88';g.beginPath();g.ellipse(Math.sin(a)*r,Math.cos(a)*r,.02+.035*roll(i,33),.015+.02*roll(i,34),a,0,7);g.fill();}g.restore();
  const v=g.createRadialGradient(0,0,R*.78,0,0,R+.1);v.addColorStop(0,'#3a1a4000');v.addColorStop(.8,'#3a1a4055');v.addColorStop(1,'#2a103acc');g.fillStyle=v;g.beginPath();g.arc(0,0,R+.1,0,7);g.fill();
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
let map=null;
export function createFloor(){
  const root=new THREE.Group();root.name='ringFloor';const disc=r=>new THREE.CircleGeometry(r,72).rotateX(-Math.PI/2);
  const sand=new THREE.Mesh(disc(R+.1),toonOf(new THREE.MeshStandardMaterial({map:map??=paint()})));sand.material.color.setScalar(.8);sand.receiveShadow=true;sand.position.y=.01;
  // water: a thin sheet with slow rings, lamp light in it, and a wobbling edge while it comes and goes
  const wu={time:{value:0},k:{value:0},lamp:{value:new THREE.Color('#ffb45a')},body:{value:new THREE.Color('#2c6f9c')},foam:{value:new THREE.Color('#d8fbff')}};
  const water=new THREE.Mesh(disc(R),new THREE.ShaderMaterial({uniforms:wu,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float time,k;uniform vec3 lamp,body,foam;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float l=length(p),e=k*9.6+(n(p*.7+3.)-.5)*1.6;float d=e-l;if(d<0.||l>8.98)discard;float w=n(p*1.3+vec2(time*.22,-time*.17))+.5*n(p*3.1-vec2(time*.3,time*.12));float line=smoothstep(.05,.0,abs(fract(w*2.4)-.5)-.0);
        float g=0.;for(int i=0;i<6;i++){float a=float(i)*1.047+.5;vec2 q=vec2(sin(a),cos(a))*8.2;vec2 v=p-q;v.y*=.35;v.x+=.25*sin(p.y*7.+time*1.6);g+=exp(-dot(v,v)*.55);}
        vec3 c=mix(body,body*.62,smoothstep(.4,1.2,w));c+=foam*line*.28+lamp*g*(.55+.35*sin(p.y*14.+time*2.+w*6.));c=mix(c,foam,smoothstep(.16,.02,d)*.8);gl_FragColor=vec4(c,(.44+.2*line+.25*g)*smoothstep(0.,.1,d));}`}));water.position.y=.03;water.renderOrder=1;water.visible=false;
  // a smaller ring: outside of it the floor glows like a stove, inside a thick chalk line
  const su={time:{value:0},r:{value:R},k:{value:0}};
  const small=new THREE.Mesh(disc(R),new THREE.ShaderMaterial({uniforms:su,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float time,r,k;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float l=length(p),d=l-r;if(l>8.98)discard;float a=atan(p.x,p.y);float rim=smoothstep(.17,.08,abs(d)+.05*n(vec2(a*22.,l*5.)));float out_=smoothstep(0.,.25,d);float c=n(p*1.8+vec2(0.,time*.25))*.6+n(p*4.5-vec2(time*.3,0.))*.4;float ember=smoothstep(.52,.62,c);
        vec3 col=mix(vec3(.30,.07,.12),vec3(1.,.42,.16),ember*(.6+.3*sin(time*3.+c*9.)));float al=out_*(.62+.2*ember);col=mix(col,vec3(1.,.96,.86),rim);al=max(al,rim*.95);gl_FragColor=vec4(col,al*k);}`}));small.position.y=.035;small.renderOrder=1;small.visible=false;
  root.add(sand,water,small);root.traverse(o=>{o.userData.painted=true;});let wet=0,rim=0,goal=R;
  return {root,sand,get wetness(){return wu.k.value;},get rim(){return su.k.value>.5?su.r.value:R;},wet(k){wet=k;},small(r){rim=r?1:0;if(r)goal=r;},
    update(dt){const go=(u,to,s)=>{u.value+=Math.max(-dt*s,Math.min(dt*s,to-u.value));};go(wu.k,wet,.9);water.visible=wu.k.value>.01;wu.time.value+=dt;go(su.k,rim,1.6);go(su.r,rim?goal:R,3);small.visible=su.k.value>.01;su.time.value+=dt;}};
}
