// THE SOUL FIGHT, the shapes of the effects: water walls, beams of light, light on the ground, the small sun over whoever is lit. Drawing only.
// SPEED: every shape is made once behind the loading screen and used again; a changing number is always a uniform. None of them writes depth, and all of them are
// drawn before the enemies' warnings (ORDER in js/data/soulDemo.js), so a warning always lies on top.
import * as THREE from 'three';
import { COLORS, ORDER } from '../data/soulDemo.js';

const C = h => new THREE.Color(h), NOISE = `float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const END = '\n#include <colorspace_fragment>\n';
export function createLooks(scene) {
  const all = [];
  function mesh(geo, mat) { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = ORDER.effect; m.position.y = -60; m.userData.painted = m.userData.noOutline = m.userData.ol = m.userData.keep = m.userData.company = true; m.raycast = () => {}; scene.add(m); all.push(m); return m; }
  const see = { transparent: true, depthWrite: false, toneMapped: false };

  // ---------- a wall of water: a piece of a ring, or all of it. It stands around its own middle at radius `r` ----------
  // gold: how much of the ring the light has already swept (0..1, from the front to the right) · window: the piece between the camera and the hero is nearly clear · open, from: a ring that begins at one angle and closes both ways around
  const sheet = new THREE.PlaneGeometry(1, 1, 96, 10), hidden = m => { m.visible = false; m.position.y = -60; };
  function wave() {
    const u = { r: { value: 3 }, span: { value: 2 }, high: { value: 1 }, lean: { value: .25 }, whole: { value: 0 }, time: { value: 0 }, a: { value: 0 }, gold: { value: 0 }, cam: { value: 0 }, clear: { value: 0 }, from: { value: 0 }, open: { value: 1 }, thick: { value: 0 },          // thick = a real sea instead of a thin sheet: solid, a deep foot, a rolling white head
      s0: { value: C(COLORS.sea[0]) }, s1: { value: C(COLORS.sea[1]) }, s2: { value: C(COLORS.sea[2]) }, g0: { value: C(COLORS.gold[0]) }, g1: { value: C(COLORS.gold[1]) }, g2: { value: C(COLORS.gold[2]) } };
    const m = mesh(sheet, new THREE.ShaderMaterial({ ...see, uniforms: u, side: THREE.DoubleSide,
      vertexShader: `uniform float r,span,high,lean,whole,time,from,open,thick;varying vec2 q;varying float ang,far,arc,edge;void main(){ang=(uv.x-.5)*span;q=uv;edge=mix(smoothstep(0.,.20,min(uv.x,1.-uv.x)),1.,whole);if(open<.999)edge*=smoothstep(0.,.55,open*3.8-acos(clamp(cos(ang-from),-1.,1.)));
        float h=high*(.25+.75*edge)*(1.+mix(.10,.07,thick)*sin(ang*r*mix(1.1,.55,thick)+time*mix(5.,2.4,thick))+mix(.06,.03,thick)*sin(ang*r*mix(2.7,1.3,thick)-time*mix(7.,3.,thick)));float up=uv.y;if(thick>.5)h*=mix(1.,.90,smoothstep(.82,1.,up));float R=r+lean*high*up*up-.35*high*up*(1.-up)+thick*high*(.34*pow(up,6.)-.30*(1.-up)*(1.-up));arc=ang*r;
        vec4 v=modelViewMatrix*vec4(sin(ang)*R,uv.y*h,cos(ang)*R,1.);far=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform float time,a,gold,cam,clear,whole,thick;uniform vec3 s0,s1,s2,g0,g1,g2;varying vec2 q;varying float ang,far,arc,edge;${NOISE}
        void main(){float up=ns(vec2(arc*1.5,q.y*3.2-time*3.4)),fine=ns(vec2(arc*4.2+9.,q.y*7.-time*5.)),y=q.y+(up-.5)*.22;
          float foam=smoothstep(.70,.90,y)+.55*smoothstep(.62,.80,fine)*smoothstep(.25,.9,q.y)+.6*smoothstep(.14,.02,q.y);
          float turn=fract(ang/6.28318+1.),lit=whole>.5?smoothstep(gold+.02,gold-.05,turn)*step(.001,gold):gold,front=whole>.5?smoothstep(.07,0.,abs(turn-gold))*step(.001,gold)*step(gold,.995):0.;
          vec3 c=mix(mix(s0,s1,smoothstep(0.,.75,y)+up*.25),s2,clamp(foam,0.,1.)),g=mix(mix(g0,g1,smoothstep(0.,.6,y)+up*.3),g2,clamp(foam,0.,1.));c=mix(c,g,lit)+g1*front*.9;
          float k=a*edge*(mix(.50,.82,q.y)*(.72+.42*up)+.35*clamp(foam,0.,1.))*smoothstep(1.02,.86,q.y+(fine-.5)*.16);
          if(thick>.5){float roll=smoothstep(.74,.90,q.y+(up-.5)*.16),streak=smoothstep(.56,.80,ns(vec2(arc*.75+sin(q.y*3.+arc*.4)*1.1,q.y*5.5-time*2.2)))*smoothstep(.15,.6,q.y);c=mix(mix(s0*.55,s0,smoothstep(0.,.35,q.y)),s1,smoothstep(.25,.85,q.y+up*.15));c=mix(c,s2,.30*streak);c=mix(c,mix(s1,s2,.55+.45*fine),roll);c=mix(c,s2,smoothstep(.40,.75,up+.25*fine)*smoothstep(.16,.02,q.y)*.7);k=a*edge*.96*smoothstep(1.03,.95,q.y+(fine-.5)*.09);}
          k*=smoothstep(1.2,4.,far)*mix(1.,mix(1.,.10,smoothstep(.35,.85,cos(ang-cam))),clear);if(k<.004)discard;gl_FragColor=vec4(c,min(k,mix(.92,.97,thick)));${END}}` }));
    return { m, u, off: () => hidden(m) };
  }
  // ---------- a beam: from its foot (at the mesh) along its own up. r0 at the foot, r1 at the far end ----------
  const tube = new THREE.CylinderGeometry(1, 1, 1, 30, 1, true).translate(0, .5, 0);
  function beam() {
    const u = { r0: { value: 1 }, r1: { value: 1 }, len: { value: 1 }, time: { value: 0 }, a: { value: 0 }, soft: { value: new THREE.Vector2(.02, .3) }, core: { value: C('#fff0bd') }, tint: { value: C(COLORS.light) } };
    const m = mesh(tube, new THREE.ShaderMaterial({ ...see, uniforms: u, side: THREE.FrontSide,
      vertexShader: 'uniform float r0,r1,len;varying vec3 nn,vv;varying float y,w,far;void main(){float R=mix(r0,r1,position.y);y=position.y;w=atan(position.x,position.z);vec4 v=modelViewMatrix*vec4(position.x*R,position.y*len,position.z*R,1.);nn=normalize(normalMatrix*vec3(position.x,0.,position.z));vv=normalize(-v.xyz);far=-v.z;gl_Position=projectionMatrix*v;}',
      fragmentShader: `uniform float time,a,len;uniform vec2 soft;uniform vec3 core,tint;varying vec3 nn,vv;varying float y,w,far;${NOISE}
        void main(){float f=clamp(dot(normalize(nn),normalize(vv)),0.,1.),rays=.62+.55*ns(vec2(w*5.,y*len*.22-time*1.6)),k=a*pow(f,.9)*rays*smoothstep(0.,soft.x+.001,y)*smoothstep(1.,1.-soft.y,y)*smoothstep(.6,2.6,far);gl_FragColor=vec4(mix(tint,core,pow(f,3.)*.75),min(k,.86));${END}}` }));
    return { m, u, off: () => hidden(m) };
  }
  // ---------- light that lies on the ground ----------
  const flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  function pool() {
    const u = { a: { value: 0 }, time: { value: 0 }, tint: { value: C(COLORS.light) }, shadow: { value: 0 } };          // shadow = an even patch without the bright edge
    const m = mesh(flat, new THREE.ShaderMaterial({ ...see, uniforms: u, polygonOffset: true, polygonOffsetFactor: -1, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float a,time,shadow;uniform vec3 tint;varying vec2 p;${NOISE}void main(){float l=length(p);if(l>1.)discard;float w=ns(p*4.+time*.8)*.35,k=(1.-smoothstep(.0,1.,l+w*.25))*.75+smoothstep(.12,0.,abs(l-.86-w*.08))*.45;k=mix(k,1.-smoothstep(.45,1.,l+w*.3),shadow);gl_FragColor=vec4(tint,k*a);${END}}` }));
    return { m, u, off: () => hidden(m) };
  }
  // ---------- a cut: a thin curved line of light in the air that always turns its flat side to the camera. grow = how much of it is drawn, wide = how thick ----------
  const page = new THREE.PlaneGeometry(2, 2);
  function cut() {
    const u = { a: { value: 0 }, grow: { value: 1 }, wide: { value: .16 }, bend: { value: .5 }, time: { value: 0 }, ink: { value: C(COLORS.hero[0]) }, tint: { value: C(COLORS.hero[1]) }, core: { value: C(COLORS.hero[2]) } };
    const m = mesh(page, new THREE.ShaderMaterial({ ...see, uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float a,grow,wide,bend,time;uniform vec3 ink,tint,core;varying vec2 p;${NOISE}void main(){float x=p.x,t=max(0.,1.-x*x),th=wide*t*(.85+.3*ns(vec2(x*5.-time*3.,time))),d=abs(p.y+bend*(x*x-.4)),drawn=smoothstep(grow*2.2-1.1,grow*2.2-1.3,x);
        float rim=smoothstep(th*1.05,th*.55,d),mid=smoothstep(th*.55,th*.2,d),out_=smoothstep(th*1.9,th*1.0,d);float k=a*drawn*max(out_*.55,rim);if(k<.004)discard;gl_FragColor=vec4(mix(mix(ink,tint,rim),core,mid),min(1.,k));${END}}` }));
    return { m, u, roll: 0, off: () => hidden(m), face(cam) { m.quaternion.copy(cam.quaternion); m.rotateZ(this.roll); } };
  }
  // ---------- broken ground: cracks that run out from the middle, bright inside at first, then only dark, then gone ----------
  const crackMap = (() => { const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
    const run = (x, y, a, w, far) => { while (w > .8 && far > 0) { const l = 16 + r() * 22, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; far -= l; a += (r() - .5) * .75; w *= .89; if (r() < .30 && w > 3) run(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), w * .62, far * .55); } };
    for (let i = 0; i < 11; i++) run(n / 2, n / 2, i / 11 * 6.283 + (r() - .5) * .3, 13 + r() * 6, 175 + r() * 70); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; })();
  function crack() {
    const u = { map: { value: crackMap }, a: { value: 0 }, r: { value: 0 }, hot: { value: 1 }, ink: { value: C('#2b1a33') }, tint: { value: C(COLORS.hero[1]) }, core: { value: C(COLORS.hero[2]) } };
    const m = mesh(flat, new THREE.ShaderMaterial({ ...see, uniforms: u, polygonOffset: true, polygonOffsetFactor: -1, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map;uniform float a,r,hot;uniform vec3 ink,tint,core;varying vec2 p;void main(){float l=length(p),v=texture2D(map,p*.5+.5).r*smoothstep(r,r-.12,l),k=smoothstep(.25,.7,v),dent=(1.-smoothstep(0.,.55,l))*.30*step(.01,r);vec3 c=mix(ink,mix(tint,core,smoothstep(.7,1.,v)*hot),hot*(1.-l*.6));gl_FragColor=vec4(c,a*max(k*.92,dent));${END}}` }));
    return { m, u, off: () => hidden(m) };
  }
  // ---------- slabs of ground that jump up around a heavy landing and sink again ----------
  function slabs(n = 11) {
    const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.5, 0).scale(1, .42, .72), new THREE.MeshToonMaterial({ color: '#ffffff' }), n), o = new THREE.Object3D(), col = new THREE.Color(); m.frustumCulled = false; m.position.y = -60; m.userData.painted = m.userData.keep = m.userData.company = true; m.raycast = () => {}; for (let i = 0; i < n; i++) { m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(COLORS.sand[i % 3])); } scene.add(m); all.push(m);
    const S = Array.from({ length: n }, (_, i) => ({ a: i / n * 6.283 + (i % 3) * .13, r: 1.25 + (i * 7 % 5) * .36, s: .55 + (i * 5 % 4) * .16, at: (i * 3 % 4) * .012 }));
    return { m, off: () => hidden(m), set(x, z, t, long) { m.position.set(x, 0, z); m.visible = true; S.forEach((q, i) => { const k = Math.min(1, Math.max(0, t - q.at) / .09), up = 1 - (1 - k) ** 3, down = Math.min(1, Math.max(0, t - long * .55) / (long * .45)), y = -.35 + .50 * up * (1 + .25 * Math.sin(k * 3.14)) - .6 * down * down; o.position.set(Math.sin(q.a) * q.r * (.8 + .2 * up), y, Math.cos(q.a) * q.r * (.8 + .2 * up)); o.rotation.set(-.75 * up, q.a, .15 * (i % 2 ? 1 : -1), 'YXZ'); o.scale.setScalar(q.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } };
  }
  // ---------- lightning between two places: a jagged ribbon that jumps to a new shape many times a second ----------
  const strip = new THREE.PlaneGeometry(1, 2, 44, 1).translate(.5, 0, 0);
  function bolt(tint) {
    const u = { A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3() }, a: { value: 0 }, seed: { value: 0 }, amp: { value: .4 }, w: { value: .10 }, tint: { value: C(tint) } };
    const m = mesh(strip, new THREE.ShaderMaterial({ ...see, uniforms: u, side: THREE.DoubleSide,
      vertexShader: `uniform vec3 A,B;uniform float seed,amp,w;varying float side,x;${NOISE}void main(){x=position.x;side=position.y;vec4 a=viewMatrix*vec4(A,1.),b=viewMatrix*vec4(B,1.);vec3 v=mix(a.xyz,b.xyz,x),d=normalize(b.xyz-a.xyz),up=normalize(cross(d,normalize(v)));
        float e=sin(x*3.14159),j=(ns(vec2(x*7.,seed))-.5)*2.+(ns(vec2(x*19.,seed+5.))-.5)*1.1+(ns(vec2(x*41.,seed+9.))-.5)*.5;v+=up*j*amp*e;v.y+=.35*e;v+=up*side*w*(.45+.55*e);gl_Position=projectionMatrix*vec4(v,1.);}`,
      fragmentShader: `uniform float a;uniform vec3 tint;varying float side,x;void main(){float s=abs(side),k=smoothstep(1.,.15,s);gl_FragColor=vec4(mix(tint,vec3(1.),smoothstep(.45,.1,s)),k*a);${END}}` }));
    return { m, u, off: () => hidden(m) };
  }
  // ---------- the small sun over an enemy who is lit, and the soft round light of the souls' bolts ----------
  function picture(draw, n = 128) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.translate(n / 2, n / 2); draw(g, n / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const sunMap = picture((g, r) => { g.lineCap = 'round'; for (const [col, wide, k] of [['#5a2c08', 13, 0], ['#ffd45e', 7, 0]]) { g.strokeStyle = col; g.lineWidth = wide; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? .80 : .90; g.beginPath(); g.moveTo(Math.cos(a) * r * .58, Math.sin(a) * r * .58); g.lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l); g.stroke(); } g.beginPath(); g.arc(0, 0, r * .36, 0, 7); g.lineWidth = wide + 3 * k; g.stroke(); } g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(0, 0, r * .32, 0, 7); g.fill(); });
  const glowMap = picture((g, r) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.22, 'rgba(255,255,255,.85)'); q.addColorStop(.5, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }, 64);
  function sprite(kind, color = '#ffffff') { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kind === 'sun' ? sunMap : glowMap, color, transparent: true, depthWrite: false, toneMapped: false, fog: false, ...(kind === 'sun' ? {} : { blending: THREE.AdditiveBlending }) })); s.position.y = -60; s.renderOrder = ORDER.effect; s.frustumCulled = false; s.userData.painted = s.userData.keep = s.userData.company = true; s.raycast = () => {}; scene.add(s); all.push(s); return s; }
  return {
    wave, beam, pool, sprite, cut, crack, slabs, bolt,
    // before the loading screen lifts all of them are drawn once, far under the sand; after that only what is in use
    rest() { for (const m of all) if (m.position.y < -50) m.visible = false; },
  };
}
// put a mesh whose own up is the way it points between two places
const V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function aimAlong(m, from, to) { V.subVectors(to, from); const l = V.length() || 1; m.position.copy(from); m.quaternion.setFromUnitVectors(UP, V.divideScalar(l)); return l; }
