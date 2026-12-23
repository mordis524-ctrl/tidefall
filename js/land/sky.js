// The sky over an open land: a painted dome (drawn once), drifting clouds, twinkling stars, a huge moon and a broken ring of
// floating land. Colors: js/data/land/*Sky.js. Every shader writes finished screen colors and can't make a broken pixel.
import * as T from 'three';
import { mulberry32 } from '../core.js';
import { noiseGLSL } from '../title/titleArt.js';
const RAD=Math.PI/180, FAR=560;
const col=h=>new T.Color(h).convertLinearToSRGB();
export function aim(yaw,up){const a=yaw*RAD,e=up*RAD;return new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));}
const uni=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>['c_'+k,{value:col(v)}]));
const names=o=>Object.keys(o).map(k=>'c_'+k).join(',');
// u goes once round (0 = north), v = -8 to 90 degrees up
const uvGLSL='vec2 domeUv(vec3 d){return vec2(atan(d.x,-d.z)/6.28318+.5,(asin(clamp(d.y,-1.,1.))+.1396)/1.7104);}';
const dirGLSL='vec3 domeDir(vec2 u){float a=(u.x-.5)*6.28318,e=u.y*1.7104-.1396;return vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));}';
// Noise on the ball itself, so there is no seam and nothing pinches at the top.
const ballGLSL=`${noiseGLSL}
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*bn(p);p=p*2.03+vec3(17.3,9.1,4.7);w*=.5;}return a;}`;

function paint(renderer,w,h,uniforms,body){
  const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});rt.texture.wrapS=T.RepeatWrapping;
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 vU;${ballGLSL}${dirGLSL}${body}`});
  const s=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);
  const old=renderer.getRenderTarget(),tone=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;
  renderer.setRenderTarget(rt);renderer.render(s,new T.Camera());renderer.setRenderTarget(old);renderer.toneMapping=tone;
  q.geometry.dispose();m.dispose();return rt.texture;
}
function paintDome(renderer,L,moon){
  const c={...L.sky,...L.washes,river:L.river.light,heart:L.river.heart,glow:L.moon.glow};
  return paint(renderer,3072,1024,{...uni(c),moon:{value:moon},pole:{value:new T.Vector3(...L.river.pole).normalize()},k:{value:L.river.strength}},
    `uniform vec3 ${names(c)},moon,pole;uniform float k;
    void main(){vec3 d=domeDir(vU);float h=max(d.y,0.),md=max(dot(d,moon),0.);
      float near=pow(max(dot(normalize(d.xz+1e-4),normalize(moon.xz)),0.),3.);
      float e=h+(fb(d*2.6+3.)-.5)*.16*smoothstep(0.,.25,h);
      vec3 hor=mix(c_far,c_horizon,near),low=mix(mix(c_mid,c_far,.5),c_low,near);
      vec3 c=mix(hor,low,smoothstep(-.02,.13,e));c=mix(c,c_mid,smoothstep(.08,.30,e));c=mix(c,c_high,smoothstep(.24,.54,e));c=mix(c,c_top,smoothstep(.5,.95,e));
      c=mix(c,c_warm,near*exp(-h*h/.0022)*.75);
      c=mix(c,c_violet,smoothstep(.40,.80,fb(d*3.1+4.+fb(d*5.)*.8))*.50*smoothstep(.05,.25,h));
      c=mix(c,c_teal,smoothstep(.42,.84,fb(d*3.6+vec3(9.,2.,5.)+fb(d*6.+2.)*.8))*.40*smoothstep(.05,.25,h)*(1.-near*.7));
      // the milky way: a river of light with a rosy heart, torn by dark lanes
      float b=dot(d,pole);float r1=fb(d*4.),r2=fb(d*9.+11.);b+=(r1-.5)*.20;
      float river=exp(-b*b/.018)*(.25+1.25*smoothstep(.34,.72,r2))+exp(-b*b/.11)*.20;
      float lane=smoothstep(.49,.63,fb(d*6.4+5.))*exp(-b*b/.007);river*=1.-.78*lane;river*=smoothstep(.02,.24,h)*(1.-.6*pow(md,14.));
      c+=mix(c_river,c_heart,smoothstep(.46,.68,r1))*river*k;
      for(int L=0;L<3;L++){float s=L==0?120.:L==1?190.:300.;vec3 g=d*s,id=floor(g);float r=h31(id+float(L)*3.1);
        if(r>.982-river*.05){vec3 o=vec3(h31(id+1.3),h31(id+2.7),h31(id+4.1))*.5+.25;float q=length(fract(g)-o);
          c+=mix(vec3(.72,.84,1.),vec3(1.,.86,.8),h31(id+5.5))*smoothstep(.30,0.,q)*(.22+.55*h31(id+9.))*smoothstep(.04,.3,h)*(1.-pow(md,20.));}}
      c+=c_glow*(pow(md,5.)*.13+pow(md,30.)*.12);
      gl_FragColor=vec4(clamp(c,0.,4.),1.);}`);
}
// Clouds hang low all round, heavier over the sea. Their moon side burns, their bellies stay plum.
function paintClouds(renderer,L,moon){
  const c={dark:L.clouds.dark,body:L.clouds.body,lit:L.clouds.lit,edge:L.clouds.edge};
  return paint(renderer,3072,768,{...uni(c),moon:{value:moon}},`uniform vec3 ${names(c)},moon;
    float mass(vec3 d){vec3 q=vec3(d.x*3.4,d.y*11.,d.z*3.4);float n=fb(q+fb(q*.7)*1.3);float bank=exp(-pow((d.y-.10)/.085,2.))*.30+exp(-pow((d.y-.30)/.05,2.))*.10;return n+bank-.70;}
    void main(){vec3 d=domeDir(vec2(vU.x,vU.y*.42));float near=pow(max(dot(normalize(d.xz+1e-4),normalize(moon.xz)),0.),2.);
      float m=mass(d);vec3 to=normalize(moon-d*dot(moon,d)+1e-4);
      float l1=m-mass(normalize(d+to*.020)),l2=m-mass(normalize(d+to*.055));
      float a=smoothstep(.0,.085,m)*smoothstep(-.01,.03,d.y)*(1.-smoothstep(.44,.60,d.y));
      float lit=clamp(l1*7.+l2*3.2+.18,0.,1.)*(.30+.85*near);
      vec3 c=mix(c_dark,c_body,smoothstep(0.,.26,m)*.8+.1);c=mix(c,c_lit,lit);c=mix(c,c_edge,smoothstep(.62,1.05,lit)*near);
      gl_FragColor=vec4(clamp(c,0.,2.),a*.94);}`);
}
const dome=(frag,uniforms,order,more={})=>{const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,uniforms,defines:{TF_TRUE:''},
    vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',fragmentShader:`varying vec3 vD;${uvGLSL}${frag}`,...more});
  const o=new T.Mesh(new T.SphereGeometry(FAR,48,24),m);o.renderOrder=order;o.frustumCulled=false;return o;};

function stars(L,moon,time){
  const R=mulberry32(711),s=L.stars,pos=[],sd=[],pole=new T.Vector3(...L.river.pole).normalize(),v=new T.Vector3();let i=0;
  for(let g=0;i<s.small+s.big&&g<60000;g++){
    const a=R()*6.283,y=.05+.95*R();v.set(Math.sin(a)*Math.sqrt(1-y*y),y,-Math.cos(a)*Math.sqrt(1-y*y));
    const b=v.dot(pole);if(R()>.4+.8*Math.exp(-b*b/.03)||v.dot(moon)>.975)continue;
    const big=i<s.big;if(big&&y<.2)continue;pos.push(v.x*FAR*.96,v.y*FAR*.96,v.z*FAR*.96);sd.push(big?1+R()*.9:R()**3*.8,R(),R());i++;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('sd',new T.Float32BufferAttribute(sd,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,defines:{TF_TRUE:''},uniforms:{time,px:{value:900},cold:{value:col(s.cold)},warm:{value:col(s.warm)}},
    vertexShader:`uniform float time,px;uniform vec3 cold,warm;attribute vec3 sd;varying vec3 vC;varying float vB;
      void main(){float tw=.62+.38*sin(time*(.7+sd.y*2.2)+sd.z*40.);vB=sd.x;vC=mix(cold,warm,smoothstep(.62,.9,sd.z))*tw*(.5+sd.x*.7)*smoothstep(.04,.24,normalize(position).y);
        gl_PointSize=max(px*(sd.x>1.?.017*sd.x:.0036+.0036*sd.x),1.6);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99997,p.w);}`,
    fragmentShader:`varying vec3 vC;varying float vB;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),a;
      if(vB>1.){float ray=smoothstep(.05,0.,abs(q.x))*pow(max(1.-abs(q.y),0.),2.5)+smoothstep(.05,0.,abs(q.y))*pow(max(1.-abs(q.x),0.),2.5);a=smoothstep(.2,0.,r)+pow(max(1.-r,0.),3.)*.35+ray*.75;}
      else a=smoothstep(1.,.1,r);gl_FragColor=vec4(vC*a,1.);}`});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=-28;return o;
}
function bigMoon(L,dir){
  const S=4,R=Math.tan(L.moon.size*RAD)*FAR*.97,c={face:L.moon.face,seas:L.moon.seas,rim:L.moon.rim,glow:L.moon.glow};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,defines:{TF_TRUE:''},uniforms:{...uni(c),cordK:{value:L.moon.rope??1}},
    vertexShader:`varying vec2 vP;void main(){vP=(uv*2.-1.)*${S}.;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99995,p.w);}`,
    fragmentShader:`varying vec2 vP;uniform float cordK;uniform vec3 ${names(c)};${ballGLSL}
      float pit(vec2 p,vec2 c,float r){float d=length(p-c)/r;return smoothstep(1.2,.96,d)*smoothstep(.7,.96,d)*.9-smoothstep(.95,.5,d)*.4;}
      void main(){float r=length(vP),w=fwidth(r)+1e-4,disc=1.-smoothstep(1.-w,1.+w,r);float z=sqrt(max(1.-r*r,0.));vec3 n=vec3(vP,z);vec2 q=vP*(1.+.2*(1.-z));
        float sea=smoothstep(.44,.60,fb(n*2.1+vec3(1.7,4.2,.4))+.08*smoothstep(.8,0.,length(q-vec2(-.2,.2))));
        float fine=fb(n*7.+3.),veins=smoothstep(.06,0.,abs(fb(n*3.4+8.)-.5))*.5;
        float cr=pit(q,vec2(.42,-.46),.16)+pit(q,vec2(-.1,-.66),.11)+pit(q,vec2(.6,.2),.1)+pit(q,vec2(-.6,-.24),.14)+pit(q,vec2(.1,.04),.08)+pit(q,vec2(.22,.62),.09)+pit(q,vec2(-.4,.52),.07);
        vec3 m=mix(c_face,c_seas,sea*.88);m*=.78+.44*fine;m+=c_rim*(cr*.10+veins*.16*(1.-sea));m=mix(m,c_rim,pow(1.-z,3.)*.55);m*=1.05;
        // THE GROOVE: a rope has held her for a hundred years and worn itself in. The rope lies in it, thin and bright.
        float g0=dot(n,normalize(vec3(.38,.86,-.34)))-.10+.006*sin(vP.x*9.);float worn=exp(-g0*g0/.0016),lip=exp(-pow(abs(g0)-.062,2.)/.00016);
        m=mix(m,c_seas*.34,worn*.78*min(1.,.25+cordK));m+=c_rim*lip*.26;   // cordK: 0 = nobody holds her, only the mark is left · 1 = the red rope · 2 = the rope of every colorfloat cord=smoothstep(.0135,.007,abs(g0));float lay=(vP.x*.93-vP.y*.36)*62.+g0*160.;vec3 cordC=mix(vec3(.55,.02,.10),vec3(1.,.42,.36),.5+.5*sin(lay));if(cordK>1.5)cordC=mix(cordC,.6+.4*cos(lay*.33+vec3(0.,2.1,4.2)),.8);m=mix(m,cordC,cord*min(1.,cordK));
        float o=max(r-1.,0.),fade=smoothstep(${S}.,1.5,r);vec3 g=c_glow*(exp(-o*5.)*.42+exp(-o*1.5)*.17);
        gl_FragColor=vec4(clamp(mix(g*fade,m,disc),0.,3.),disc);}`});
  const o=new T.Mesh(new T.PlaneGeometry(R*S*2,R*S*2),m);o.position.copy(dir).multiplyScalar(FAR*.97);o.lookAt(0,0,0);o.renderOrder=-27;o.frustumCulled=false;return o;
}
// The broken ring: once one great band of land, now hundreds of pieces that never fell. The big ones carry woods, lamps and
// falling water. from / over = two spots in the sky [yaw, up] the band runs through.
function brokenRing(L,moon,time){
  const R=mulberry32(4242),r=L.ring,a0=aim(...r.from),pole=a0.clone().cross(aim(...r.over)).normalize(),b0=pole.clone().cross(a0).normalize();if(b0.y<0)b0.negate();
  const P=[],C=[],I=[],lamps=[],cR=col(r.rock),cS=col(r.shade),cT=col(r.top),cM=col(r.moonlit),v=new T.Vector3(),n=new T.Vector3(),c=new T.Color(),X=new T.Vector3(),Y=new T.Vector3();
  const along=(t,off)=>a0.clone().multiplyScalar(Math.cos(t)).addScaledVector(b0,Math.sin(t)).addScaledVector(pole,off).normalize();
  const frame=(d,tilt)=>{X.crossVectors(new T.Vector3(0,1,0),d).normalize().negate();Y.crossVectors(X,d).normalize();if(Y.y<0)Y.negate();const x=X.clone();X.multiplyScalar(Math.cos(tilt)).addScaledVector(Y,Math.sin(tilt));Y.multiplyScalar(Math.cos(tilt)).addScaledVector(x,-Math.sin(tilt));};
  // one lump: rows of [height, radius] turned round, rough, lit by the moon
  function lump(mid,d,size,cx,rows,N,rough,paint){
    const base=P.length/3,wob=Array.from({length:N},()=>1+(R()-.5)*rough);
    rows.forEach(([h,q],j)=>{for(let k=0;k<N;k++){const an=k/N*6.283+j*.3,rr=q*wob[k]*(1+(R()-.5)*rough*.6),x=cx+Math.cos(an)*rr,z=Math.sin(an)*rr*.6,y=h*(1+(R()-.5)*rough*.35);
      v.copy(mid).addScaledVector(X,x*size).addScaledVector(Y,y*size).addScaledVector(d,-z*size);P.push(v.x,v.y,v.z);
      n.copy(X).multiplyScalar(Math.cos(an)).addScaledVector(Y,j<2?.8:-.25).addScaledVector(d,-Math.sin(an)*.7).normalize();
      const lit=Math.max(0,n.dot(moon)*.8+.25);paint(c,h,j);c.lerp(cM,Math.min(.72,lit*(j<2?.5:.72)));c.multiplyScalar(.82+R()*.34);C.push(c.r,c.g,c.b);}});
    for(let j=0;j<rows.length-1;j++)for(let k=0;k<N;k++){const p=base+j*N+k,q=base+j*N+(k+1)%N;I.push(p,p+N,q,q,p+N,q+N);}
  }
  const stone=(c,h)=>c.copy(cR).lerp(cS,Math.min(1,Math.max(0,-h*.85+.1))),wood=(c,h)=>c.copy(cT).lerp(cS,Math.max(0,.55-h*3.4));
  const near=[];
  for(let i=0;i<r.islands;i++){                                                                      // the big ones, spaced along the band
    const t=.02+(i+.2+R()*.6)/r.islands*2.9,d=along(t,(R()-.5)*.13);if(d.y<.03||d.dot(moon)>.955)continue;
    const size=5+R()**2.7*40,mid=d.clone().multiplyScalar(FAR*.92);frame(d,(R()-.5)*.24);near.push([d,size]);
    const spires=4+Math.floor(R()*3);
    lump(mid,d,size,0,[[.06,.02],[.07,.86],[.0,1],[-.12,.9],[-.24,.62],[-.3,.1]],16,.34,stone);
    for(let k=0;k<spires;k++){const x=(k/(spires-1)-.5)*1.35+(R()-.5)*.15,deep=(1.2-Math.abs(x)*1.05)*(.35+R()**1.5*1.25),w=.20+R()*.16;
      lump(mid,d,size,x,[[-.08,w*1.25],[-.28,w],[-.28-deep*.4,w*.68],[-.28-deep*.75,w*.34],[-.28-deep,.01]],8,.4,stone);}
    for(let k=0,m=6+Math.floor(size*.34);k<m;k++){const x=(R()-.5)*1.7,w=.03+R()*.07;lump(mid,d,size,x,[[.10+w*1.5,.01],[.08+w*1.1,w*.7],[.07+w*.4,w],[.04,w*.5]],6,.3,wood);}
    for(let k=0;k<3+R()*5;k++){v.copy(mid).addScaledVector(X,(R()-.5)*1.5*size).addScaledVector(Y,(.05+R()*.07)*size).addScaledVector(d,-size*.7);lamps.push(v.x,v.y,v.z,R(),1);}
    if(size>19&&R()>.25){const x=R()>.5?.62:-.55;v.copy(mid).addScaledVector(X,x*size).addScaledVector(Y,.04*size).addScaledVector(d,-size*.75);lamps.push(v.x,v.y,v.z,size,2);}
  }
  for(let i=0;i<r.crumbs;i++){                                                                       // and all the crumbs between them
    const t=.0+R()*2.95,gap=Math.sin(t*5.1+.6)*.5+Math.sin(t*11.3)*.3;if(gap>.32&&R()>.12)continue;
    const d=along(t,(R()+R()-1)*.12);if(d.y<.02||d.dot(moon)>.962)continue;const size=.35+R()**4*5;frame(d,(R()-.5)*1.4);
    lump(d.clone().multiplyScalar(FAR*.93),d,size,0,[[.35,.02],[.28,.7],[-.1,1],[-.7,.55],[-1.1,.02]],6,.7,stone);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
  const m=new T.ShaderMaterial({side:T.DoubleSide,defines:{TF_TRUE:''},uniforms:{haze:{value:col(L.sky.low)},far:{value:col(L.sky.mid)}},vertexShader:'attribute vec3 color;varying vec3 vC;varying float vH;void main(){vC=color;vH=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 vC;varying float vH;uniform vec3 haze,far;void main(){gl_FragColor=vec4(mix(mix(haze,far,smoothstep(.05,.4,vH)),vC,smoothstep(-.05,.42,vH)*.50+.24),1.);}'});
  const rocks=new T.Mesh(g,m);rocks.frustumCulled=false;rocks.renderOrder=-26;
  const lg=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);lg.index=q.index;lg.attributes.position=q.attributes.position;lg.attributes.uv=q.attributes.uv;
  const at=[],kind=[];for(let i=0;i<lamps.length;i+=5){at.push(lamps[i],lamps[i+1],lamps[i+2]);kind.push(lamps[i+3],lamps[i+4]);}lg.instanceCount=kind.length/2;
  lg.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(at),3));lg.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(kind),2));
  const lm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,defines:{TF_TRUE:''},uniforms:{time,lamp:{value:col(r.lamp)},water:{value:col(r.water)}},
    vertexShader:`attribute vec3 at;attribute vec2 kind;varying vec2 vU,vK;void main(){vU=uv;vK=kind;vec3 d=normalize(at),x=normalize(cross(vec3(0.,1.,0.),d)),y=cross(d,x);bool fall=kind.y>1.5;
      vec3 p=at+x*position.x*(fall?kind.x*.07:5.5)+y*(fall?(position.y-.5)*kind.x*1.7:position.y*5.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float time;uniform vec3 lamp,water;varying vec2 vU,vK;${noiseGLSL}void main(){vec2 q=vU*2.-1.;
      if(vK.y>1.5){float s=vn(vec2(vU.x*5.,vU.y*9.+time*1.6));float a=smoothstep(1.,.2,abs(q.x))*smoothstep(0.,.75,vU.y)*(.45+.55*s);gl_FragColor=vec4(water*a*.55,1.);}
      else{float a=pow(max(1.-length(q),0.),2.2)*(.75+.25*sin(time*1.7+vK.x*30.));gl_FragColor=vec4(lamp*a*1.15,1.);}}`});
  const lights=new T.Mesh(lg,lm);lights.frustumCulled=false;lights.renderOrder=-25;
  const o=new T.Group();o.add(rocks,lights);return o;
}
// THE ROPE that holds the moon: from a place in the land (true height) up to her side. Drawn thick enough to see from anywhere.
export function moonRope(L,sky,from,{colors=null,slack=1,swing=0,bow=false}={}){   // colors, slack, swing, bow: the new rope (js/data/land/redmoonAfter.js)
  const a=from.clone(),far=aim(L.moon.yaw,L.moon.up+L.moon.size*.40).multiplyScalar(520),N=90,P=[],A=[],I=[];
  for(let i=0;i<=N;i++){const t=i/N;for(let k=0;k<2;k++){P.push(a.x,a.y,a.z);A.push(t,k?1:-1);}if(i<N){const b=i*2;I.push(b,b+1,b+2,b+1,b+3,b+2);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('at',new T.Float32BufferAttribute(A,2));g.setIndex(I);
  const time={value:0},eye={value:new T.Vector3()},m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,defines:{TF_TRUE:''},uniforms:{time,eye,far:{value:far},pull:{value:0},red_:{value:col('#e01f3d')},lit:{value:col('#ff9a7c')},hang:{value:slack},rock:{value:swing},many:{value:colors?1:0},c6:{value:(colors||Array(6).fill('#e01f3d')).map(col)}},
    vertexShader:`attribute vec2 at;uniform float time,pull,hang,rock;uniform vec3 far,eye;varying vec2 vA;varying float vD;
      vec3 way(float t){float s=t*t;vec3 p=mix(position,eye+far,s);float slack=sin(3.14159*s)*(1.-pull);p.y-=slack*7.*hang;p.x+=slack*sin(time*.45+s*5.)*2.2+slack*sin(time*.5)*24.*rock;return p;}
      void main(){vA=vec2(at.x*at.x*520.,at.y);vec3 p=(modelMatrix*vec4(way(at.x),1.)).xyz,q=(modelMatrix*vec4(way(at.x+.012),1.)).xyz,v=cameraPosition-p;vD=length(v);
        vec3 side=normalize(cross(q-p,v));p+=side*at.y*max(.20,vD*.0021);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform vec3 red_,lit,c6[6];uniform float many;varying vec2 vA;varying float vD;void main(){float at=vA.x*.42+vA.y*.4;int i6=int(mod(floor(at),6.));vec3 red=red_;if(many>.5){vec3 k=c6[5];for(int i=0;i<5;i++)if(i==i6)k=c6[i];red=k;}float twist=.5+.5*sin(vA.x*5.5+vA.y*2.6);vec3 c=mix(red*.55,lit,twist*(1.-.55*abs(vA.y)));gl_FragColor=vec4(mix(c,red*1.15,smoothstep(40.,160.,vD)),smoothstep(1.,.75,abs(vA.y)));}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;o.name='moonRope';let ribbon=null;
  if(bow){                                                                  // a bow, which any child could undo: two loops and two ends at the bell
    ribbon=new T.Group();const mat=c=>new T.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.25}),V=(x,y,z=0)=>new T.Vector3(x,y,z),part=(pts,c,closed)=>{const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),40,.17,8,closed),mat(c));q.castShadow=true;q.userData.painted=true;ribbon.add(q);};
    part([V(0,0),V(1.5,1.1,.2),V(2.7,.5),V(1.6,-.5,-.2)],colors[1],true);part([V(0,0),V(-1.5,1.2,-.2),V(-2.8,.4),V(-1.6,-.5,.2)],colors[2],true);part([V(0,0),V(.8,-1.1,.2),V(1.1,-2.6,.4)],colors[4]);part([V(0,0),V(-.7,-1.2,-.2),V(-1.3,-2.4,.1)],colors[0]);const k=new T.Mesh(new T.SphereGeometry(.36,14,10),mat(colors[3]));k.userData.painted=true;ribbon.add(k);ribbon.position.copy(from);ribbon.position.y+=1.2;o.add(ribbon);
  }
  return {root:o,update(t,camera,pull=0){time.value=t;eye.value.copy(camera.position);if(o.parent)o.parent.worldToLocal(eye.value);m.uniforms.pull.value=pull;if(ribbon)ribbon.rotation.z=Math.sin(t*.5)*.12;}};
}
// createSky(renderer, look) -> {root, update(t, camera), texture, moon}. root follows the camera.
export function createSky(renderer,L){
  const time={value:0},turn={value:0},moon=aim(L.moon.yaw,L.moon.up),root=new T.Group(),texture=paintDome(renderer,L,moon),clouds=paintClouds(renderer,L,moon);
  root.add(dome('uniform sampler2D map;void main(){vec3 d=normalize(vD);vec3 c=texture2D(map,domeUv(vec3(d.x,max(d.y,-.12),d.z))).rgb;float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)/170.,1.);}',{map:{value:texture}},-30),
    stars(L,moon,time),bigMoon(L,moon),brokenRing(L,moon,time),
    dome('uniform sampler2D map;uniform float turn;void main(){vec3 d=normalize(vD);vec2 u=domeUv(d);u.x+=turn;u.y/=.42;vec4 c=u.y>.999?vec4(0.):texture2D(map,u);gl_FragColor=vec4(c.rgb,c.a);}',{map:{value:clouds},turn},-24,{transparent:true}));
  texture.generateMipmaps=false;
  root.name='landSky';
  return {root,texture,moon,update(t,camera){time.value=t;turn.value=Math.sin(t*.01)*.02+t*L.clouds.drift*.05;root.position.copy(camera.position);}};
}
