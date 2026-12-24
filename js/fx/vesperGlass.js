// VESPERLOCK'S GLASS: one shader for everything of his that is made of stained glass and brass (his slamming doors, the wall of light, the
// one-way doors, the wings of the aura). GLASS holds the GLSL; glassPlane() makes a standing pane with it. Colors: VESPER_LOOK.glass.
//   vec4 door(vec2 p, float w, float h, float t)   p in metres (x from the middle, y from the floor), w = half the width, h = the height
import * as T from 'three';
import { VESPER_LOOK as LOOK } from '../data/vesperlock.js';

export const paints = () => Object.fromEntries(Object.entries(LOOK.glass).map(([k, v]) => ['g_' + k, { value: new T.Color(...v) }]));
export const NOISE = `float vh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  vec2 vh2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+1.),f.x),f.y);}`;
export const GLASS = `uniform vec3 g_mint,g_teal,g_rose,g_plum,g_amber,g_brass,g_gleam,g_ink,g_light; ${NOISE}
  // pieces of glass: x = which piece (0 to 1), y = distance to the lead line around it
  vec2 pieces(vec2 p){ vec2 n=floor(p),f=fract(p),mg=vec2(0.),mr=vec2(0.); float md=8.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=.12+.76*vh2(n+g),r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
    float e=8.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j)),o=.12+.76*vh2(n+g),r=g+o-f;if(dot(mr-r,mr-r)>.00001)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}
    return vec2(vh(n+mg+3.7),e); }
  float keyhole(vec2 q){ float c=length(q-vec2(0.,.30))-.34, s=max(abs(q.x)-(.17+.16*smoothstep(.1,-.75,q.y)),max(q.y-.2,-.78-q.y)); return min(c,s); }
  vec4 door(vec2 p,float w,float h,float t){
    float x=abs(p.x)/w, u=p.y/h, top=1.-.30*pow(x,1.9), d=min((1.-x)*w,min((top-u)*h*.86,p.y)); if(d<0.) return vec4(0.);
    float big=min(w,h); vec2 q=vec2(abs(p.x)/w,u);
    vec2 cell=pieces(vec2(abs(p.x),p.y)*2.6/big+vec2(3.,1.)); float id=cell.x;
    // where which glass: roses at the crown, mint in the middle, plum at the foot, a few warm ones
    vec3 c=mix(g_plum,g_rose,smoothstep(.12,.48,u+.22*(id-.5))); c=mix(c,g_teal,step(.52,id)*smoothstep(.95,.5,u)); c=mix(c,g_mint,step(.74,id)); c=mix(c,g_amber,step(.93,id));
    c*=.30+.42*vn(p*3.+id*9.)+.30*smoothstep(.0,.34,cell.y);
    // light behind the glass, wandering
    c+=c*.8*smoothstep(.45,.95,vn(p*.8+vec2(t*.5,-t*.35)));
    float lead=smoothstep(.055,.03,cell.y); c=mix(c,g_ink,lead*.92);
    // the diamond eye of each leaf in its brass ring
    vec2 e=vec2((abs(p.x)-.50*w)/(.27*w),(p.y-.56*h)/(.20*h)); float ring=max(abs(e.x)*.92+abs(e.y)*.38,abs(e.y)*.92+abs(e.x)*.38), dia=abs(e.x)*1.55+abs(e.y)*.95;
    c=mix(c,g_ink,smoothstep(1.16,1.10,ring)); vec3 brass=mix(g_brass*.55,g_gleam,smoothstep(-.4,.9,e.y*.7-e.x*.35)); c=mix(c,brass,smoothstep(1.06,1.,ring)*smoothstep(.70,.76,ring)); c=mix(c,g_teal*.6,smoothstep(.74,.69,ring)); c=mix(c,mix(g_mint,g_light,.55),smoothstep(.62,.54,dia));
    // the lock in the middle
    vec2 k=vec2(p.x,p.y-.40*h)/(.145*big+.05); float lr=length(k-vec2(0.,-.02)); c=mix(c,g_ink,smoothstep(1.62,1.54,lr)); c=mix(c,mix(g_brass*.6,g_gleam,smoothstep(-1.2,1.3,k.y-k.x*.4)),smoothstep(1.48,1.42,lr)*smoothstep(1.10,1.16,lr)); c=mix(c,g_ink*1.6,smoothstep(1.12,1.07,lr)); c=mix(c,g_light,smoothstep(.05,-.05,keyhole(k*1.05)));
    // brass all around, and the seam between the leaves
    float band=.055*big+.05, f=smoothstep(band+.02,band-.02,d); c=mix(c,g_ink,smoothstep(band+.09,band+.04,d)); c=mix(c,mix(g_brass*.6,g_gleam,smoothstep(.9,.1,abs(d/band-.42)))*(.75+.35*vn(p*7.)),f);
    float seam=smoothstep(.055,.03,abs(p.x))*step(.02,u); c=mix(c,g_ink,seam*step(1.6,lr));
    return vec4(c,mix(.86,1.,max(f,lead))); }`;

// SEE THROUGH: glass between the camera and your hero gives way around him, with an edge as ragged as the pieces. HERO = the middle of his body
export const HERO = { value: new T.Vector3(0, -999, 0) };
// a pane that stands on the floor (foot at y = 0), seen from both sides. body: GLSL that sets c and a (p = metres on the pane)
export function glassPlane(w, h, body, more = {}, { order = 5, flat = false, seg = 1, see = 0, shape = null, move = '' } = {}) {   // see = how clear it gets around the hero, shape + move = another shape, and GLSL that moves its corners v
  const geo = shape || new T.PlaneGeometry(w, h, seg, 1); if (shape); else if (flat) geo.rotateX(-Math.PI / 2); else geo.translate(0, h / 2, 0);
  const extra = Object.entries(more).map(([n, u]) => `uniform ${typeof u.value === 'number' ? 'float' : u.value.isVector2 ? 'vec2' : 'vec3'} ${n};`).join('');
  const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { k: { value: 0 }, t: { value: 0 }, hero: HERO, ...paints(), ...more },
    vertexShader: `varying vec2 P; varying vec3 W; uniform float k,t; ${move ? extra : ''} ${shape ? 'attribute vec3 mid,rnd;' : ''} void main(){ vec3 v=position; ${move} P=${flat ? 'vec2(position.x,position.z)' : 'position.xy'}; vec4 q=modelMatrix*vec4(v,1.); W=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`,
    fragmentShader: `varying vec2 P; varying vec3 W; uniform float k,t; ${more.hero ? '' : 'uniform vec3 hero;'} ${extra} ${GLASS} void main(){ vec2 p=P; vec3 c=vec3(0.); float a=1.; ${body} ${see ? `{ vec3 vR=normalize(W-cameraPosition), vH=hero-cameraPosition; float vL=dot(vH,vR), off=length(vH-vR*vL)+.30*(pieces(vec2(P.x*1.7,P.y*1.7)).x-.5); a*=1.-${see.toFixed(2)}*step(distance(W,cameraPosition),vL+.9)*smoothstep(1.75,1.05,off); }` : ''} if(a<.004) discard; gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = order; m.userData.painted = true; return m;
}
