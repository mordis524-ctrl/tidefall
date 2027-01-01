// ONE MEMORY: a big drop of warm golden water, as on the soul board (assets/ui/soulBoard/memory.webp), with the face of a person in it, eyes closed. One flat picture that faces the camera, painted by the graphics card.
//   const d = createDrop(parent);   d.look = 0..2   d.at(x, y, z)   d.size   d.a = seen 0..1   d.open = 0 closed .. 1 only the person is left   d.spark = 0..1 only light is left   d.step(dt, cam)
import * as THREE from 'three';

const FRAG = `uniform float time,a,open,spark,look;varying vec2 p;
  float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
  float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float drop(vec2 q){float s=(q.y+.34)/(q.y<-.34?-.62:1.22);if(s>1.)return -max(abs(q.x),.02)-(s-1.);float w=.62*(q.y<-.34?sqrt(max(0.,1.-s*s)):pow(1.-s,1.15)*(1.+1.15*s));return w-abs(q.x);}
  float oval(vec2 q,vec2 c,vec2 r){return 1.-length((q-c)/r);}
  // how bright the person is at this spot. 0 = nobody there
  vec2 person(vec2 q){
    float L=look,jaw=q.y<0.?1.-.30*q.y*q.y*2.2:1.,head=oval(vec2(q.x/jaw,q.y),vec2(0.,.02),vec2(.335,.45));
    float hair=L<.5?max(oval(q,vec2(0.,.16),vec2(.47,.46)),oval(vec2(abs(q.x),q.y),vec2(.33,-.28),vec2(.17,.55))):L<1.5?oval(q,vec2(0.,.17),vec2(.40,.41)):max(oval(q,vec2(0.,.16),vec2(.41,.42)),oval(q,vec2(.03,.66),vec2(.20,.17)));
    float neck=oval(q,vec2(0.,-.55),vec2(.15,.28)),chest=oval(q,vec2(0.,-1.02),vec2(.66,.42));
    float on=smoothstep(0.,.10,max(max(head,hair),max(neck,chest)));
    float line=.20+.12*sin(q.x*3.+.6)+(L>1.5?.02:0.);                                  // where the hair begins
    float skin=smoothstep(.0,.05,head)*smoothstep(line+.07,line,q.y-.10*(1.-q.x*q.x*9.)),v=.34+.07*sin(q.x*46.+q.y*7.)*(1.-skin)*smoothstep(0.,.05,hair);
    float lit=.80-.34*smoothstep(-.05,.36,q.x)-.10*smoothstep(-.1,-.45,q.y);v=mix(v,.50-.2*smoothstep(-.1,.14,q.x),smoothstep(0.,.1,neck)*(1.-smoothstep(-.06,.02,hair)));v=mix(v,lit,skin);
    vec2 e=vec2(abs(q.x)-.145,q.y-.015);float lid=smoothstep(.022,.006,abs(e.y+.030*(1.-e.x*e.x*130.)))*step(abs(e.x),.082),brow=smoothstep(.026,.008,abs(e.y-.105+e.x*e.x*4.5))*step(abs(e.x),.095);
    float nose=smoothstep(.05,.0,abs(q.x-.045-.02*(.1-q.y)))*smoothstep(.06,-.02,q.y)*smoothstep(-.19,-.13,q.y),tip=smoothstep(.022,.006,abs(q.y+.175+.25*abs(q.x)*abs(q.x)*8.))*step(abs(q.x),.055);
    float mouth=smoothstep(.020,.005,abs(q.y+.275-q.x*q.x*1.6))*step(abs(q.x),.095);
    v-=skin*(.50*lid+.28*brow+.18*nose+.26*tip+.42*mouth);
    if(L>.5&&L<1.5){float beard=smoothstep(-.12,-.24,q.y+abs(q.x)*-.35)*smoothstep(0.,.05,head);v=mix(v,.33+.05*sin(q.x*60.)-.20*mouth,beard*.9);}
    if(L>1.5){float fold=smoothstep(.016,.004,abs(abs(q.x)-.135-.10*(-.12-q.y)))*smoothstep(-.10,-.15,q.y)*smoothstep(-.30,-.24,q.y);v-=skin*.16*fold;}
    return vec2(clamp(v,0.,1.),on*smoothstep(-1.02,-.62,q.y));
  }
  void main(){
    vec2 q=p;float wob=.018*sin(time*1.9+q.y*4.)+.06*open*(ns(q*3.+time*1.5)-.5);vec2 u=vec2(q.x+wob,q.y);float d=drop(u/(1.+open*.45));
    float in_=smoothstep(0.,.035,d),rim=smoothstep(.16,.0,d)*in_,left=1.-smoothstep(.0,.75,open);
    vec2 f=(q+vec2(0.,.30))/mix(.68,1.02,smoothstep(0.,1.,open));f+=.022*(1.-open)*vec2(sin(f.y*9.+time*1.6),cos(f.x*8.+time*1.3));vec2 P=person(f);
    float warm=exp(-dot(q+vec2(0.,.38),q+vec2(0.,.38))*3.2);
    vec3 deep=vec3(.10,.022,.006),amber=vec3(.78,.22,.03),gold=vec3(1.,.56,.14),pale=vec3(1.,.88,.60);
    vec3 col=mix(deep,amber,clamp(.25+warm*.9+.2*ns(q*2.5-vec2(0.,time*.35)),0.,1.));
    vec3 who=mix(vec3(.16,.04,.008),mix(gold,pale,smoothstep(.55,.85,P.x)),smoothstep(.12,.78,P.x));col=mix(col,who,P.y*mix(.66,.95,open));
    col=mix(col,gold,rim*.85);float shine=smoothstep(.055,.0,abs(u.x+.30+.22*(u.y+.1)))*smoothstep(-.30,-.10,u.y)*smoothstep(.42,.12,u.y);col=mix(col,pale,shine*.9*in_*left);
    col+=pale*.5*smoothstep(.10,.0,length(u-vec2(.26,-.66)))*in_*left;
    float l=length(q*vec2(1.,.82)+vec2(0.,.16)),halo=pow(max(0.,1.-l/1.5),2.6)*(.50+.06*sin(time*2.2));
    float body=max(in_*left,P.y*smoothstep(.05,.35,open)*smoothstep(1.,.80,open)),s=length(q+vec2(0.,.3)),star=exp(-s*s*26.)+.55*exp(-s*s*5.);
    vec3 c=mix(vec3(1.,.40,.08),col,body);float k=max(body*.97,halo*(1.-.3*open));c=mix(c,mix(gold,pale,exp(-s*s*40.)),spark);k=mix(k,star,spark)*a;
    if(SOLID==1?(body<mix(.5,.9,step(.05,open))||a<.5||spark>.3):k<.004)discard;gl_FragColor=vec4(c,k);
    #include <colorspace_fragment>
  }`;
export function createDrop(parent) {
  const u = { time: { value: 0 }, a: { value: 0 }, open: { value: 0 }, spark: { value: 0 }, look: { value: 0 } }, geo = new THREE.PlaneGeometry(3, 3), m = new THREE.Group();
  // two layers, like the flame of a soul (js/nellCall/flame.js): the drop itself writes depth, the soft light around it doesn't
  [false, true].forEach((solid, i) => { const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, defines: { SOLID: solid ? 1 : 0 }, transparent: true, depthWrite: solid, toneMapped: false, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FRAG })); o.renderOrder = 6 + i; o.frustumCulled = false; o.raycast = () => {}; o.userData.painted = o.userData.noOutline = o.userData.ol = o.userData.keep = o.userData.company = true; m.add(o); });
  m.visible = false; parent.add(m);
  return { m, size: 1, a: 0, open: 0, spark: 0, look: 0, at(x, y, z) { m.position.set(x, y, z); }, step(dt, cam) { u.time.value += dt; u.a.value = this.a; u.open.value = this.open; u.spark.value = this.spark; u.look.value = this.look; m.visible = this.a > .01; if (m.visible) { m.quaternion.copy(cam.quaternion); m.scale.setScalar(this.size); } } };
}
