// PAINT FOR FIGHT EFFECTS: two brushes, used by the Tidemarks (js/items/markLooks.js) and the stonewords' second verses (js/fx/stoneFx.js).
//   floor(p, mode, colors, size, life, opts)   a stroke lying on the ground, painted by a small shader (FLOOR names the shapes)
//   pieces(count, life, draw)                  a handful of painted pieces that face the camera (js/fx/paintAtlas.js), always ONE draw call
// Rendering only. Everything is built once and drawn once behind the loading screen (samples()).
import * as T from 'three';
import { CELL, COLS, ROWS, drawAtlas } from './paintAtlas.js';

// colors: [deep, bright]. The ink edge is a darker deep, the core a lighter bright.
export const INK = {
  sea: [[.01, .2, .62], [.12, .85, 1.25]], gold: [[.8, .24, .02], [1.5, .92, .2]], rose: [[.62, .05, .3], [1.5, .5, .78]], violet: [[.2, .06, .7], [.85, .5, 1.6]],
  mint: [[.02, .36, .28], [.42, 1.35, .8]], fire: [[.92, .08, .01], [1.5, .66, .06]], ice: [[.02, .2, .85], [.3, .92, 1.45]], bolt: [[.24, .1, 1.1], [.8, .66, 1.7]], amber: [[.7, .13, .05], [1.45, .62, .22]],
};
export const FLOOR = { wave: 0, burst: 1, petals: 2, ripples: 3, glow: 4, swirl: 5, crescent: 6 };
const V = a => new T.Vector3(...a);
const floorPaint = (mode, [low, high]) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  uniforms: { k: { value: 0 }, t: { value: 0 }, mode: { value: mode }, a: { value: V(low) }, b: { value: V(high) }, o: { value: 1 } },
  vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float k,t,o;uniform int mode;uniform vec3 a,b;varying vec2 q;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){
      float r=length(q),g=atan(q.x,q.y),v=0.,s=.5,u=1.-k;vec2 c=r>0.?q/r:vec2(0.);   // v = how solid, s = shade: 0 ink, .5 body, 1 white
      if(mode==0){                                              // a wave rolling forward, foam curling along its front
        float x=q.x*1.02,lip=.62-.62*x*x+.05*n(vec2(x*7.,t*5.))+.03*n(vec2(x*17.,t*9.)),d=lip-q.y,side=1.-smoothstep(.72,1.,abs(q.x)),deep=.95*side+.1;
        v=smoothstep(0.,.025,d)*smoothstep(deep,deep*.35,d)*side;
        float line=n(vec2(q.x*13.,d*2.5-t*3.));s=.62-.5*d/deep+.2*smoothstep(.55,.7,line);
        float foam=.13+.09*n(vec2(x*9.,t*6.));s=mix(s,1.,smoothstep(foam,foam*.55,d));s=mix(s,1.,smoothstep(.62,.7,n(vec2(q.x*9.,d*9.-t*4.)))*smoothstep(.55,.1,d));
        s=mix(s,.02,smoothstep(.03,.0,abs(d-foam*1.05))*.55);v*=1.-k*k*k;
      }else if(mode==1){                                        // a splash thrown outward: ink edge, bright rim, brush strokes behind it
        float R=.2+.72*(1.-u*u*u),e=R*(1.+.045*sin(g*11.+2.*n(c*2.))+.05*n(c*5.+3.)),d=e-r,w=(.5*u+.1);
        float brush=n(vec2(g*9.,1.)+c*2.+r*vec2(1.5,0.));v=smoothstep(0.,.018,d)*max(smoothstep(w,w*.1,d)*(.35+.65*smoothstep(.25,.6,brush)),smoothstep(.1,.07,d));
        s=.85-.9*d/w;s=mix(s,1.,smoothstep(.075,.045,d)*smoothstep(.015,.03,d));s=mix(s,.02,smoothstep(.028,.012,d));v*=1.-k*k;
      }else if(mode==2){                                        // glowing petals, turning slowly
        float w=g+t*.18,p=.7+.18*cos(w*5.),d=p-r,vein=smoothstep(.1,.02,abs(sin(w*2.5+1.5708))*r*1.2),cr=smoothstep(.12,.02,abs(sin(w*2.5))*r);
        v=smoothstep(0.,.02,d);s=.34+.34*smoothstep(.05,p,r)+.12*n(q*6.+t)+.3*vein*smoothstep(.1,.4,r);s-=.22*cr;s=mix(s,1.,smoothstep(.1,.05,d)*smoothstep(.02,.045,d));s=mix(s,.02,smoothstep(.035,.015,d));
        s=mix(s,1.,smoothstep(.2,.08,r));v*=.55+.45*smoothstep(.35,.0,d)+.2*vein;v*=smoothstep(0.,.08,k)*smoothstep(1.,.85,k);
      }else if(mode==3){                                        // three rings in water, one after another, thinner each time
        for(int i=0;i<3;i++){float f=float(i),m=clamp(k*1.35-f*.17,0.,1.),R=(.96-.0*f)*(1.-pow(1.-m,2.2)),w=(.105-.026*f)*(1.-.45*m),wob=.022*sin(g*7.+f*2.+t*3.)*m,d=abs(r-R-wob),on=smoothstep(w,w*.72,d)*step(.001,m)*(1.-m*m*m);
          float side=(r-R-wob)/w;float q2=mix(.34,1.,smoothstep(-.3,.45,side));q2=mix(q2,.03,smoothstep(.62,.95,abs(side)));s=mix(s,q2,step(v,on));v=max(v,on);}
        float in1=smoothstep(.9*k+.05,.0,r)*.4*u;s=mix(.45,s,smoothstep(0.,.4,v));v=max(v,in1);
      }else if(mode==4){                                        // a pool of light that burns out, bright in the middle, tongues at its edge
        float e=(.55+.42*(1.-u*u*u))*(.86+.2*n(c*3.+vec2(0.,t*1.5))),d=max(0.,(e-r)/e),lick=n(vec2(g*4.+n(c*2.)*2.,r*5.-t*3.));
        v=smoothstep(0.,.42,d)*(.62+.38*smoothstep(.25,.7,lick));v=max(v,smoothstep(.45,.8,d));s=.2+.8*pow(d,1.15)+.26*(lick-.5);
        s=mix(s,.98,smoothstep(.62,.85,d));v*=1.-pow(k,2.2);
      }else if(mode==5){                                        // the sea turning inward: long curved streaks that run to the middle
        float w=g*3.+5.*log(r+.03)+t*7.,p=.5+.5*sin(w),p2=.5+.5*sin(w*2.+n(c*3.)*3.),fade=smoothstep(1.,.72,r)*smoothstep(.02,.16,r);
        v=fade*(.42+.58*smoothstep(.35,.6,p));s=.22+.38*p+.1*n(q*9.);s=mix(s,1.,smoothstep(.86,.95,p)*(.5+.5*smoothstep(.5,.8,p2)));s=mix(s,.04,smoothstep(.12,.02,abs(p-.36))*.6);s=mix(s,.95,smoothstep(.2,.05,r));v=max(v,smoothstep(.16,.04,r));
        v*=smoothstep(0.,.12,k)*(1.-k*k*k);
      }else{                                                    // a sweeping crescent: a sharp white front, the body thinning out behind
        vec2 p=q+vec2(0.,.55);float R=1.3,x=abs(q.x),d=R-length(p),b=(.42*(1.-smoothstep(.1,.98,x))+.015);
        v=smoothstep(0.,.02,d)*smoothstep(b,b*.25,d)*(1.-smoothstep(.93,1.,x));s=.8-.75*d/b+.16*(n(vec2(q.x*16.,d*3.))-.5);s=mix(s,1.,smoothstep(.075,.05,d));s=mix(s,.02,smoothstep(.03,.014,d));v*=1.-k*k;
      }
      s=clamp(s,0.,1.);vec3 col=s<.3?mix(a*.16,a,s/.3):s<.72?mix(a,b,(s-.3)/.42):mix(b,vec3(1.35),(s-.72)/.28);
      gl_FragColor=vec4(col,clamp(v,0.,1.)*o);
      #include <colorspace_fragment>
    }` });
const FLAT = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); FLAT.userData.kept = true;

let atlas = null;
export const picture = () => { if (!atlas) { atlas = new T.CanvasTexture(drawAtlas()); atlas.anisotropy = 2; globalThis.tfPaint = { canvas: atlas.image }; } return atlas; };
// blended by hand so a light (glow = 1) and a solid thing (glow = 0) can be in the same draw
const pieceInk = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, uniforms: { map: { value: picture() } },
  blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation,
  vertexShader: `attribute vec4 at,ax,sz;attribute vec3 lo,hi;varying vec2 u;varying vec3 a,b;varying vec2 m;
    void main(){a=lo;b=hi;m=vec2(at.w,sz.w);float c=sz.z;u=(vec2(mod(c,${COLS}.),${ROWS - 1}.-floor(c/${COLS}.))+position.xy+.5)/vec2(${COLS}.,${ROWS}.);
      vec4 p=modelViewMatrix*vec4(at.xyz,1.);vec2 q=position.xy*sz.xy;
      if(dot(ax.xyz,ax.xyz)>.0001){vec3 d=mat3(modelViewMatrix)*normalize(ax.xyz),s=cross(d,normalize(-p.xyz));p.xyz+=normalize(s+vec3(.0001,0.,0.))*q.x+d*q.y;}
      else{float x=cos(ax.w),y=sin(ax.w);p.xy+=vec2(q.x*x-q.y*y,q.x*y+q.y*x);}
      gl_Position=projectionMatrix*p;vec4 n=projectionMatrix*(p+vec4(normalize(-p.xyz)*1.1,0.));gl_Position.z=n.z/n.w*gl_Position.w;}`,   // a step nearer to the camera: never half inside a body
  fragmentShader: `uniform sampler2D map;varying vec2 u;varying vec3 a,b;varying vec2 m;void main(){vec4 x=texture2D(map,u);float s=m.y>.5?x.a:x.r,v=x.a*m.x;if(v<.004)discard;
      vec3 c=s<.3?mix(a*.16,a,s/.3):s<.72?mix(a,b,(s-.3)/.42):mix(b,vec3(1.35),(s-.72)/.28);if(m.y>.5)c=mix(a,b,s);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*v,v*(1.-m.y));}` });
const QUAD = new T.PlaneGeometry(1, 1);
const LAY = [['at', 4], ['ax', 4], ['sz', 4], ['lo', 3], ['hi', 3]];
function pieceMesh(max) {
  const g = new T.InstancedBufferGeometry(); g.index = QUAD.index; g.setAttribute('position', QUAD.attributes.position); const A = {};
  for (const [n, s] of LAY) { A[n] = new T.InstancedBufferAttribute(new Float32Array(max * s), s); A[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, A[n]); }
  g.instanceCount = 0; const m = new T.Mesh(g, pieceInk()); m.frustumCulled = false; m.renderOrder = 7; m.userData.paint = true; return { m, g, A };
}
const still = o => { o.frustumCulled = false; return o; };

export function createPaint({ addFx, groundY }) {
  const Y = (p, h = 0) => groundY(p.x, p.z) + h;
  // yaw = which way it points, go = metres it travels, follow = something with x and z, strength 0..1
  function floor(p, shape, colors, size, life, { yaw = 0, go = 0, follow, strength = 1, wide = 1, wait = 0, ease = 3 } = {}) {
    const m = still(new T.Mesh(FLAT, floorPaint(FLOOR[shape], colors))), u = m.material.uniforms; m.userData.shared = true; m.position.set(p.x, Y(p, .09), p.z); m.rotation.y = yaw; m.scale.set(size * wide, 1, -size); m.renderOrder = 3; u.o.value = strength; m.visible = !wait;
    addFx(m, life + wait, (f, _, dt) => { const s = f.max - Math.max(0, f.life) - wait; m.visible = s >= 0; if (s < 0) return; const k = Math.min(1, s / life); u.k.value = k; u.t.value += dt; if (go) { const d = go * (1 - (1 - k) ** ease); m.position.x = p.x + Math.sin(yaw) * d; m.position.z = p.z + Math.cos(yaw) * d; } if (follow) m.position.set(follow.x, Y(follow, .09), follow.z); });
    return m;
  }
  // draw(put, k, t, dt, f) runs every frame. put(name, x, y, z, w, h, colors, { rot, ax: [x, y, z] (its long side lies along this), a, glow })
  function pieces(max, life, draw) {
    const { m, g, A } = pieceMesh(max); let i = 0, t = 0;
    const put = (name, x, y, z, w, h, [lo, hi], { rot = 0, ax = null, a = 1, glow = 0 } = {}) => {
      if (i >= max || a <= 0 || !(w > 0) || !(h > 0)) return;
      A.at.setXYZW(i, x, y, z, Math.min(1, a)); A.ax.setXYZW(i, ax ? ax[0] : 0, ax ? ax[1] : 0, ax ? ax[2] : 0, rot); A.sz.setXYZW(i, w, h, CELL[name], glow); A.lo.setXYZ(i, ...lo); A.hi.setXYZ(i, ...hi); i++;
    };
    const run = (f, k, dt) => { i = 0; t += dt; draw(put, k, t, dt, f); g.instanceCount = i; for (const n in A) A[n].needsUpdate = true; };
    addFx(m, life, run); run({ life, max: life }, 0, 0); return m;
  }
  // a glowing trail through points [x, y, z], thin at the start and thick at the end (thin = -1: pointed at both ends)
  function trail(put, pts, width, colors, a = 1, thin = .25) {
    for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), u = (i - .5) / (pts.length - 1), k = thin < 0 ? Math.sin(Math.PI * u) : thin + (1 - thin) * i / (pts.length - 1); if (l > .001) put('beam', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, width * k, l * 1.12, colors, { ax: d, a: a * Math.min(1, k * 1.6) }); }
  }
  return { floor, pieces, trail, Y };
}
export function paintSamplesOf() { const { m, g } = pieceMesh(1); g.instanceCount = 1; return [still(new T.Mesh(FLAT, floorPaint(0, INK.sea))), m].map(o => { o.userData.shared = true; return o; }); }
