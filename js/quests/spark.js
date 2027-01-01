// BLUE SPARK (switch `blueSpark`): the swirl of blue sparkles over whoever has a story, instead of the gold star. Colors and sizes: SPARK in js/data/questLook.js. Who gets it: js/quests/lights.js.
// SPEED: one flat piece that always looks at the camera, one program for all of them, every sparkle is worked out in the shader.
import * as THREE from 'three';
import {SPARK} from '../data/questLook.js';
export {SPARK};
export const sparkPool=k=>k==='gold'||k==='step'?SPARK.pool:null;          // only the two signs that were a star
// the same swirl as a picture for the page (the big moments, the journal)
export function sparkArt(g){
  const q=g.createRadialGradient(128,128,6,128,128,112);q.addColorStop(0,SPARK.mid+'aa');q.addColorStop(.5,SPARK.deep+'66');q.addColorStop(1,SPARK.deep+'00');g.fillStyle=q;g.fillRect(0,0,256,256);
  for(let i=0;i<13;i++){const k=i/12,a=k*Math.PI*3.4,R=(1-k*.72)*78,x=128+Math.cos(a)*R,y=216-k*176,r=(i%3?8:15)*(1.1-k*.35);g.save();g.translate(x,y);g.fillStyle=i%3?SPARK.light:SPARK.core;g.shadowColor=SPARK.mid;g.shadowBlur=14;g.beginPath();for(let j=0;j<8;j++){const b=j*Math.PI/4,l=j%2?r*.24:r;g[j?'lineTo':'moveTo'](Math.sin(b)*l,-Math.cos(b)*l);}g.fill();g.restore();}
}
let GEO=null;
export function createSpark(scene){
  const C=c=>({value:new THREE.Color(c)}),u={t:{value:0},shown:{value:0},step_:{value:0},size:{value:new THREE.Vector2(...SPARK.size)},deep:C(SPARK.deep),mid:C(SPARK.mid),light:C(SPARK.light),core:C(SPARK.core),turns:{value:SPARK.turns}};
  const m=new THREE.Mesh(GEO??=new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:'uniform vec2 size;varying vec2 q;void main(){q=position.xy;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy*size*.5*modelMatrix[0][0];gl_Position=projectionMatrix*mv;}',
    fragmentShader:`uniform float t,shown,step_,turns;uniform vec2 size;uniform vec3 deep,mid,light,core;varying vec2 q;
      float gem(vec2 p,float s){p=abs(p)/s;float d=sqrt(p.x)+sqrt(p.y);return smoothstep(1.,.62,d);}
      void main(){vec2 p=q*vec2(size.x/size.y,1.);float l=length(p*vec2(1.25,1.));
        vec3 c=mix(deep,mid,smoothstep(.75,.1,l));float a=smoothstep(.95,.05,l);a=a*a*(.62+.06*sin(t*2.));                              // a deep blue breath behind it, so it reads against a bright sky too
        float th=step_*smoothstep(.030,.006,abs(p.x))*smoothstep(-1.,-.72,p.y)*smoothstep(.45,-.35,p.y);c=mix(c,light,th*.7);a=max(a,th*.42);
        float w=6.2832*2.15,spin=t*turns*6.2832;
        {float k=(p.y+.74)/1.50,r=mix(.50,.09,k),g=k*w-spin,x=cos(g)*r,sl=(-sin(g)*w*r-cos(g)*.41)/1.50,d=abs(p.x-x)/sqrt(1.+sl*sl),in_=smoothstep(0.,.18,k)*smoothstep(1.,.72,k),z=.5+.5*sin(g);          // the thread they all run along: brighter in front, faint behind
          float line=(smoothstep(.055,.0,d)*.55+smoothstep(.018,.0,d)*.5)*in_*(.25+.75*z);c=mix(c,light,clamp(line*1.3,0.,1.));a=max(a,line);}
        for(int i=0;i<14;i++){float f=float(i),k=fract(f/14.+t*.11),g=k*w-spin+.25*sin(f*3.),z=sin(g),r=mix(.50,.09,k)*(1.+.10*sin(f*5.)),big=mod(f,3.)<.5?1.7:1.;          // they climb along it and draw together at the top
          vec2 at=vec2(cos(g)*r,mix(-.74,.76,k));float life=smoothstep(0.,.12,k)*smoothstep(1.,.86,k),tw=.74+.26*sin(t*(5.+mod(f,4.))+f*1.9),s=(.100+.034*z)*big*life*tw*(1.-.25*k);
          vec2 d=p-at;float glow=exp(-dot(d,d)/(s*s*1.5+1e-5))*.8*life,x=gem(d,s*1.7+1e-4)*life;vec3 cc=mix(light,core,smoothstep(.05,.7,x));
          c=mix(c,mix(mid,light,.5),glow*(1.-x));a=max(a,glow*.9);c=mix(c,cc,x);a=max(a,x);}
        gl_FragColor=vec4(c,a*shown);
        #include <colorspace_fragment>
      }`}));
  m.renderOrder=6;m.frustumCulled=false;m.visible=false;m.userData.ui=m.userData.painted=m.userData.noOutline=true;scene.add(m);let kind=null;
  return {get kind(){return kind;},show(k){if(k)kind=k;m.visible=!!k;},
    update(t,x,y,z,grow,share){const s=grow*(kind==='step'?SPARK.step:1);u.t.value=t;u.shown.value=share;u.step_.value=kind==='step'?1:0;m.position.set(x,y+SPARK.up,z);m.scale.setScalar(s);},
    dispose(){m.removeFromParent();m.material.dispose();}};
}
