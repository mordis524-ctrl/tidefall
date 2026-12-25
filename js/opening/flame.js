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
const SHEETS = [[-.04, -.24, 1.24, 1.30, 0, 1.3], [.05, .02, 1.08, 1.06, .5, 7.9], [0, .26, .84, .70, 1, 4.4]];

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
      // Many small tongues, each with a life of its own: it is born wide in the coals, climbs, gets thin, bends over and lets go. Where they
      // touch they flow into one body, so the paint runs through all of them.
      void main(){float t=now+l.y*3.7,Y=u.y*1.12-.03,b=l.x;vec2 q=vec2(u.x-.5,Y);q.x+=(fb(vec2(q.x*2.3+l.y,Y*1.8-t*1.25))-.5)*(.05+.34*Y);
        float base=.22*(1.-smoothstep(.0,.34,Y))+.01,sum=exp(36.*((base-abs(q.x))*.9-.02));
        for(int i=0;i<15;i++){float f=float(i),r1=h1(vec2(f,l.y)),r2=h1(vec2(l.y+3.,f)),sp=.62+.55*r2,c=t*sp+r1*7.,k=fract(c),n=floor(c);r1=h1(vec2(f+n*.37,l.y+n));
          float side=(r1-.5)*2.,foot=side*.30*(1.-.18*k),y0=k*k*.62-.04,len=(.30+.34*(1.-abs(side))*(.6+.8*r2))*(.55+.75*k),v=(Y-y0)/len;if(v<-.25||v>1.05)continue;
          float bend=(sin(t*3.1+f*2.+v*2.2)*.055+(r2-.5)*.10)*v*v+foot*-.42*v*.6,w=(.026+.054*(1.-abs(side)*.55))*(1.-k*k*.75)*smoothstep(0.,.14,k);
          float prof=v<.22?sqrt(max(0.,1.-pow((.22-v)/.47,2.))):pow(max(0.,1.-(v-.22)/.80),.86);sum+=exp(36.*(w*prof-abs(q.x-foot-bend)-max(0.,v-1.)*.4));}
        float d=log(sum)/36.;d-=.05*smoothstep(.75,1.05,Y);float px=fwidth(d)+.0015,a=smoothstep(0.,px*1.3,d);if(a<.004)discard;
        float heat=d*9.5+(1.-Y)*.34-.22+b*.26+(ns(vec2(q.x*9.+l.y,Y*4.-t*2.6))-.5)*.22;
        vec3 c=mix(edge,low,smoothstep(.02,.14,heat));c=mix(c,mid,smoothstep(.24,.36,heat));c=mix(c,high,smoothstep(.48,.62,heat));c=mix(c,core,smoothstep(.80,1.02,heat));
        a*=mix(1.,.55,smoothstep(.45,1.,Y))*mix(.86,1.,smoothstep(.1,.4,heat))*smoothstep(0.,.06,u.y);gl_FragColor=vec4(toLinear(c)*(1.10+.22*b),a);
        #include <colorspace_fragment>
      }` }), SHEETS.length);
  SHEETS.forEach(([, , w, t], i) => flames.setMatrixAt(i, M.makeScale(h * w * .86, h * t, 1))); g.setAttribute('lay', new T.InstancedBufferAttribute(lay, 4)); own(flames, 5);
  // ---- the coals ----
  const cg = new T.IcosahedronGeometry(1, 1), N = 34, coals = new T.InstancedMesh(cg, new T.ShaderMaterial({ uniforms: { now, coal: col('coal'), dark: col('dark'), high: col('high') },
    vertexShader: 'attribute float seed;varying float s;varying vec3 n;varying vec3 p;void main(){s=seed;n=normalize(mat3(modelMatrix*instanceMatrix)*normal);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float now;uniform vec3 coal,dark,high;varying float s;varying vec3 n;varying vec3 p;${NOISE}${toLinear}void main(){float v=ns(p.xz*9.+vec2(p.y*7.,now*.22))*.8+.2*ns(p.xy*21.),beat=.5+.5*sin(now*1.6+s*20.);float k=smoothstep(.30,.72,v+.20*beat-.22*n.y);vec3 c=mix(dark,coal,k);c=mix(c,high,smoothstep(.80,1.05,k+.35*beat*v));gl_FragColor=vec4(toLinear(c)*1.25,1.);
      #include <colorspace_fragment>
      }` }), N), seed = new Float32Array(N), Q = new T.Quaternion(), E = new T.Euler();
  for (let i = 0; i < N; i++) { const a = i * 2.4, r = .56 * Math.sqrt((i + .5) / N), s = .065 + .05 * ((i * .618) % 1); seed[i] = (i * .618) % 1; M.compose(new T.Vector3(Math.sin(a) * r, .02 + .05 * (1 - r) + .03 * seed[i], Math.cos(a) * r), Q.setFromEuler(E.set(i, i * 2, 0)), new T.Vector3(s * 1.25, s * .8, s)); coals.setMatrixAt(i, M); } cg.setAttribute('seed', new T.InstancedBufferAttribute(seed, 1)); own(coals, 0);
  // ---- sparks ----
  const S = 36, sg = new T.PlaneGeometry(1, 1), way = new Float32Array(S * 3).map((_, i) => (i * .7548776662) % 1), sparks = new T.InstancedMesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { now }, vertexShader: `attribute vec3 way;uniform float now;varying vec2 u;varying float k;
      vec3 at(float q){float a=way.x*40.+q*(3.+4.*way.y);return ${h.toFixed(3)}*vec3((way.x-.5)*.42+sin(a)*(.04+.20*q),.16+q*(1.05+.85*way.z),(way.y-.5)*.34+cos(a*.8)*(.04+.14*q));}
      void main(){u=uv*2.-1.;k=fract(now*(.20+.22*way.y)+way.x*5.+way.z);vec4 a=viewMatrix*modelMatrix*vec4(at(k),1.),b=viewMatrix*modelMatrix*vec4(at(k-.022),1.);vec2 d=normalize(a.xy-b.xy+vec2(1e-4));float s=.017+.016*way.z;vec4 p=a;p.xy+=d*position.y*s*4.6+vec2(-d.y,d.x)*position.x*s*2.;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 u;varying float k;void main(){float d=length(u);float a=smoothstep(1.,.1,d);a*=a*smoothstep(0.,.06,k)*(1.-k*k);gl_FragColor=vec4(mix(vec3(1.5,.95,.35),vec3(1.5,.24,.05),k)*a,a);}` }), S); sg.setAttribute('way', new T.InstancedBufferAttribute(way, 3)); own(sparks, 6);
  // ---- a little smoke, pale and thin, leaning with the wind ----
  const K = 9, kg = new T.PlaneGeometry(1, 1), ks = new Float32Array(K * 2).map((_, i) => (i * .618) % 1), smoke = new T.InstancedMesh(kg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now }, vertexShader: `attribute vec2 way;uniform float now;varying vec2 u;varying float k;void main(){u=uv*2.-1.;k=fract(now*.13+way.x);vec4 a=viewMatrix*modelMatrix*vec4(${h.toFixed(3)}*vec3(.16*sin(way.y*20.+k*4.)+.34*k*k,.92+k*1.15,-.1),1.);a.xy+=position.xy*${h.toFixed(3)}*(.16+.42*k);gl_Position=projectionMatrix*a;}`,
    fragmentShader: `varying vec2 u;varying float k;${NOISE}void main(){float d=length(u)+.35*(ns(u*2.2+k*5.)-.5);float a=smoothstep(1.,.25,d)*smoothstep(0.,.2,k)*(1.-k)*.20;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.80,.52,.48),vec3(.80,.76,.90),k),a);
      #include <colorspace_fragment>
      }` }), K); kg.setAttribute('way', new T.InstancedBufferAttribute(ks, 2)); own(smoke, 4);
  // ---- the warm pool on the sand, and the light on the faces ----
  const pool = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { now, tint: col('pool') }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float now;uniform vec3 tint;varying vec2 u;void main(){float d=length(u),f=.88+.07*sin(now*9.1)+.05*sin(now*14.7+1.);float a=smoothstep(1.,.0,d);gl_FragColor=vec4(tint*a*a*.42*f,1.);}` }));
  pool.scale.set(h * 3.5, 1, h * 3.3); pool.position.y = -.12; own(pool, 1);
  const light = new T.PointLight(FIRE.light, 20, h * 3.2, 1.5); light.position.set(-.35, h * .42, .75); root.add(light);
  // the model under it: its glowing dome goes, and the inner logs are black where the fire has them
  let pit = null; function charred() { const m = scene.getObjectByName('shore:beachFire'); let hit = false; m?.traverse(o => { if (!o.isMesh) return; hit = true; if (/coal/i.test(o.material.name) || o.material.emissiveIntensity > 1.1 && o.material.emissive.r > .9) { o.visible = false; return; }
      const k = o.material = o.material.clone(), was = k.onBeforeCompile; k.onBeforeCompile = (sh, r) => { was?.call(k, sh, r); sh.uniforms.pit = { value: root.position }; sh.uniforms.now = now; sh.vertexShader = 'varying vec3 vPit;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPit=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader = `varying vec3 vPit;uniform vec3 pit;uniform float now;${NOISE}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `{vec3 q=vPit-pit;float r=length(q.xz),v=ns(vPit.xz*6.+vPit.y*5.)*.6+ns(vPit.xy*17.)*.4;float black=smoothstep(.66,.30,r+(v-.5)*.34)*step(r,1.05);float near=smoothstep(1.35,.45,r)*(.8+.2*sin(now*9.1));
          outgoingLight*=mix(vec3(1.),vec3(.88,.70,.58),smoothstep(.95,.6,r));outgoingLight=mix(outgoingLight,vec3(.045,.014,.030)+vec3(.10,.03,.03)*v,black);outgoingLight+=black*vec3(1.35,.26,.03)*smoothstep(.60,.70,v+.10*sin(now*1.9+vPit.y*9.))*.9;outgoingLight+=(1.-black)*near*vec3(.34,.12,.02);}
          #include <opaque_fragment>`); }; k.customProgramCacheKey = () => 'openingPit'; }); return hit; }
  return { root, light, update(t) { if (!pit) pit = charred(); now.value = t; light.intensity = 20 * (.86 + .09 * Math.sin(t * 9.1) + .07 * Math.sin(t * 14.7 + 1)); light.position.x = -.35 + .08 * Math.sin(t * 5.3); } };
}
