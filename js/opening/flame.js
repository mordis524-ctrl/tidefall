// A FIRE TO WAKE UP BESIDE: painted flames for the beach fire that hold up when they fill half the picture. Four sheets of flame at different
// depths, so the logs stand in them; tongues that lick up and tear off; a bed of coals that breathes; small sparks on curling ways; a warm pool
// on the sand and one real light for the faces round it. Shapes and colors are drawn in the shader, there are no pictures to load.
//   const f = closeFire(scene, [x, y, z], height); f.update(t)
import * as T from 'three';
import { toLinear } from '../island/paint.js';

const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.60+ns(p*2.03+7.1)*.28+ns(p*4.1+3.7)*.12;}`;
export const FIRE = { edge: '#e8421c', low: '#ff7420', mid: '#ffab30', high: '#ffe27a', core: '#fffbe2', coal: '#ff5a1a', dark: '#5a1430', pool: '#ff9a4a', light: '#ff9d52' };
// x, depth, width, height, brightness (0 = the red ones behind, 1 = the pale ones in front), its own beat
const SHEETS = [[-.05, -.24, 1.30, 1.34, 0, 1.3], [.06, .02, 1.10, 1.02, .5, 7.9], [0, .26, .86, .66, 1, 4.4]];

export function closeFire(scene, [x, y, z], h = 1.9) {
  const root = new T.Group(), now = { value: 0 }, col = k => ({ value: new T.Color().setStyle(FIRE[k], T.LinearSRGBColorSpace) }), own = (o, order) => { o.frustumCulled = false; o.renderOrder = order; o.userData.painted = o.userData.ol = true; o.castShadow = o.receiveShadow = false; root.add(o); return o; };
  root.name = 'closeFire'; root.position.set(x, y, z); scene.add(root);
  // ---- the flames ----
  const g = new T.PlaneGeometry(1, 1, 1, 1).translate(0, .5, 0), M = new T.Matrix4(), lay = new Float32Array(SHEETS.length * 4);
  SHEETS.forEach(([sx, d, w, t, b, s], i) => lay.set([sx, d, b, s], i * 4));
  const flames = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { now, edge: col('edge'), low: col('low'), mid: col('mid'), high: col('high'), core: col('core') },
    vertexShader: `attribute vec4 lay;varying vec2 u;flat varying vec2 l;void main(){u=uv;l=lay.zw;vec4 b=modelMatrix*vec4(0.,0.,0.,1.);vec3 eye=cameraPosition-b.xyz;vec3 f=normalize(vec3(eye.x,0.,eye.z)),r=vec3(f.z,0.,-f.x);
      float high=clamp(normalize(eye).y,0.,.86);vec3 up=normalize(vec3(-f.x*high*.75,1.,-f.z*high*.75));vec2 s=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
      vec3 p=b.xyz+r*(lay.x*${h.toFixed(3)}*.5+position.x*s.x)+f*lay.y+up*position.y*s.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float now;uniform vec3 edge,low,mid,high,core;varying vec2 u;flat varying vec2 l;${NOISE}${toLinear}
      // Tongues, each with its own beat: wide at the foot, leaning over in two bends, always ending in a point. Where they touch they melt into one
      // body. Now and then a lick lets go of a tip, climbs and is gone.
      void main(){float t=now+l.y*3.7,Y=u.y*1.52-.03,b=l.x;vec2 q=vec2(u.x-.5,Y);q.x+=(ns(vec2(q.x*2.+l.y,Y*2.2-t*1.5))-.5)*(.02+.12*Y);
        float sum=exp(44.*(.30*(1.-smoothstep(-.10,.22,Y))-abs(q.x)-.03)),deep=0.;
        for(int i=0;i<7;i++){float f=float(i),r1=h1(vec2(f+1.7,l.y)),r2=h1(vec2(l.y+3.,f)),r3=h1(vec2(f*2.3,l.y+8.)),side=(f-3.)/3.;
          float foot=side*.27+(r1-.5)*.07,beat=.5+.5*sin(t*(1.7+1.5*r2)+r1*40.),H=(1.05-.62*abs(side))*(.62+.30*r3+.30*beat),v=Y/H;
          float bend=(sin(v*3.4-t*(3.0+r2)+r3*20.)*.050+sin(v*7.-t*4.6+r1*30.)*.014)*v*(1.+.4*v)-foot*.62*v+(r2-.5)*.10*v*v;
          float w=(.052+.040*(1.-abs(side)))*pow(max(0.,1.-v),.72)*(1.-.35*smoothstep(.25,.0,v));
          sum+=exp(44.*(w-abs(q.x-foot-bend)-max(0.,v-1.)*H-.004*step(1.,v)));}
        for(int i=0;i<4;i++){float f=float(i),r1=h1(vec2(f+11.,l.y)),c=t*(.55+.25*r1)+r1*9.,k=fract(c),n=h1(vec2(f,floor(c)+l.y));vec2 p=q-vec2((n-.5)*.26+.03*sin(t*4.+f*2.),.62+.72*k);p.x+=p.y*.35*sin(t*3.+f);float s=.058*sin(3.1416*min(1.,k*1.15+.05))*(1.-k*.5);float v=clamp(p.y/.19,0.,1.);sum+=exp(44.*(s*2.3*sqrt(v)*(1.-v)-abs(p.x)-max(0.,-p.y)-max(0.,p.y-.19)));}
        float d=log(sum)/44.;d-=.10*smoothstep(1.15,1.42,Y)+.12*smoothstep(.40,.5,abs(u.x-.5));float px=fwidth(d)+.0015,a=smoothstep(0.,px*1.6,d);if(a<.004)discard;
        float heat=d*9.+(.62-Y)*.62+b*.24+(ns(vec2(q.x*9.+l.y,Y*4.-t*2.6))-.5)*.20;
        vec3 c=mix(edge,low,smoothstep(.02,.16,heat));c=mix(c,mid,smoothstep(.26,.44,heat));c=mix(c,high,smoothstep(.58,.80,heat));c=mix(c,core,smoothstep(.98,1.30,heat)*.75);
        a*=mix(.90,1.,smoothstep(.0,.2,heat))*smoothstep(0.,.06,u.y);gl_FragColor=vec4(toLinear(c)*(1.08+.14*b),a);
        #include <colorspace_fragment>
      }` }), SHEETS.length);
  SHEETS.forEach(([, , w, t], i) => flames.setMatrixAt(i, M.makeScale(h * w * .86, h * t * 1.36, 1))); g.setAttribute('lay', new T.InstancedBufferAttribute(lay, 4)); own(flames, 5);
  // ---- the coals ----
  const cg = new T.IcosahedronGeometry(1, 2), N = 44, coals = new T.InstancedMesh(cg, new T.ShaderMaterial({ uniforms: { now, coal: col('coal'), dark: col('dark'), high: col('high') },
    vertexShader: 'attribute float seed;varying float s;varying vec3 n;varying vec3 p;void main(){s=seed;n=normalize(mat3(modelMatrix*instanceMatrix)*normal);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float now;uniform vec3 coal,dark,high;varying float s;varying vec3 n;varying vec3 p;${NOISE}${toLinear}void main(){float v=ns(p.xz*9.+vec2(p.y*7.,now*.22))*.8+.2*ns(p.xy*21.),beat=.5+.5*sin(now*1.6+s*20.);float k=smoothstep(.42,.80,v+.20*beat-.26*n.y);vec3 c=mix(dark,coal,k);c=mix(c,high,smoothstep(.96,1.22,k*.8+.42*beat*v));c*=.62+.38*smoothstep(-.5,.9,n.y+.6*v);gl_FragColor=vec4(toLinear(c)*1.12,1.);
      #include <colorspace_fragment>
      }` }), N), seed = new Float32Array(N), Q = new T.Quaternion(), E = new T.Euler();
  for (let i = 0; i < N; i++) { const a = i * 2.4, r = .56 * Math.sqrt((i + .5) / N), s = .050 + .042 * ((i * .618) % 1); seed[i] = (i * .618) % 1; M.compose(new T.Vector3(Math.sin(a) * r, .02 + .05 * (1 - r) + .03 * seed[i], Math.cos(a) * r), Q.setFromEuler(E.set(i, i * 2, 0)), new T.Vector3(s * 1.25, s * .8, s)); coals.setMatrixAt(i, M); } cg.setAttribute('seed', new T.InstancedBufferAttribute(seed, 1)); own(coals, 0);
  // ---- sparks ----
  const S = 54, sg = new T.PlaneGeometry(1, 1), way = new Float32Array(S * 3).map((_, i) => (i * .7548776662) % 1), sparks = new T.InstancedMesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { now }, vertexShader: `attribute vec3 way;uniform float now;varying vec2 u;varying float k;
      vec3 at(float q){float a=way.x*40.+q*(3.+4.*way.y);return ${h.toFixed(3)}*vec3((way.x-.5)*.42+sin(a)*(.04+.20*q),.16+q*(1.05+.85*way.z),(way.y-.5)*.34+cos(a*.8)*(.04+.14*q));}
      void main(){u=uv*2.-1.;k=fract(now*(.20+.22*way.y)+way.x*5.+way.z);vec4 a=viewMatrix*modelMatrix*vec4(at(k),1.),b=viewMatrix*modelMatrix*vec4(at(k-.022),1.);vec2 d=normalize(a.xy-b.xy+vec2(1e-4));float s=.017+.016*way.z;vec4 p=a;p.xy+=d*position.y*s*4.6+vec2(-d.y,d.x)*position.x*s*2.;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 u;varying float k;void main(){float d=length(u);float a=smoothstep(1.,.1,d);a*=a*smoothstep(0.,.06,k)*(1.-k*k);gl_FragColor=vec4(mix(vec3(1.5,.95,.35),vec3(1.5,.24,.05),k)*a,a);}` }), S); sg.setAttribute('way', new T.InstancedBufferAttribute(way, 3)); own(sparks, 6);
  // ---- a little smoke, pale and thin, leaning with the wind ----
  const K = 9, kg = new T.PlaneGeometry(1, 1), ks = new Float32Array(K * 2).map((_, i) => (i * .618) % 1), smoke = new T.InstancedMesh(kg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now }, vertexShader: `attribute vec2 way;uniform float now;varying vec2 u;varying float k;void main(){u=uv*2.-1.;k=fract(now*.13+way.x);vec4 a=viewMatrix*modelMatrix*vec4(${h.toFixed(3)}*vec3(.16*sin(way.y*20.+k*4.)+.34*k*k,.92+k*1.15,-.1),1.);a.xy+=position.xy*${h.toFixed(3)}*(.16+.42*k);gl_Position=projectionMatrix*a;}`,
    fragmentShader: `varying vec2 u;varying float k;${NOISE}void main(){float d=length(u)+.35*(ns(u*2.2+k*5.)-.5);float a=smoothstep(1.,.25,d)*smoothstep(0.,.2,k)*(1.-k)*.20;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.80,.52,.48),vec3(.80,.76,.90),k),a);
      #include <colorspace_fragment>
      }` }), K); kg.setAttribute('way', new T.InstancedBufferAttribute(ks, 2)); own(smoke, 4);
  // ---- the warm pool on the sand, and the light on the faces ----
  const pool = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now, tint: col('pool') }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float now;uniform vec3 tint;varying vec2 u;void main(){float d=length(u),f=.88+.07*sin(now*9.1)+.05*sin(now*14.7+1.);float a=smoothstep(1.,.0,d);gl_FragColor=vec4(mix(tint,vec3(1.,.86,.52),a*a),a*a*.62*f);}` }));
  pool.scale.set(h * 3.5, 1, h * 3.3); pool.position.y = -.12; own(pool, 1);
  const aura = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now, tint: col('low') }, vertexShader: `varying vec2 u;void main(){u=uv*2.-1.;vec4 p=viewMatrix*modelMatrix*vec4(0.,${(h * .52).toFixed(3)},0.,1.);p.xy+=position.xy*vec2(${(h * 1.9).toFixed(3)},${(h * 2.3).toFixed(3)});p.xyz*=1.02;gl_Position=projectionMatrix*p;}`, fragmentShader: 'uniform float now;uniform vec3 tint;varying vec2 u;void main(){float a=smoothstep(1.,.05,length(u));gl_FragColor=vec4(mix(tint,vec3(1.,.72,.34),a),a*a*.34*(.92+.08*sin(now*8.3)));}' })); own(aura, 3);
  const light = new T.PointLight(FIRE.light, 5, h * 3.2, 1.5); light.position.set(-.35, h * .42, .75); root.add(light);
  return { root, light, update(t) { now.value = t; light.intensity = 5 * (.86 + .09 * Math.sin(t * 9.1) + .07 * Math.sin(t * 14.7 + 1)); light.position.x = -.35 + .08 * Math.sin(t * 5.3); } };
}
