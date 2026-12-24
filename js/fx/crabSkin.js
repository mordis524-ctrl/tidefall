// THE LIGHTHOUSE CRAB'S LAMP AND SKIN. His body and his picture are never changed (the owner loves him); this file only turns his own lamp up,
// down and out, lets the light shine out of the holes and cracks of his tower as the fight goes on, and opens a soft hole in the tower
// wherever it would hide the hero from the camera.
//   dressCrab(material, name)   once, when the model is loaded (js/models.js)     crabSkin   what the fight and the scenes turn up and down
//   crabInk(root)               the same hole for his ink line, once per body
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { OL_GLSL, OL_WIDTH, OUTLINE_COL } from '../core.js';
import { CRAB_LOOK, CRAB_WOUND } from '../data/lighthouseCrab.js';

const V = a => new THREE.Vector3(...a), L = CRAB_LOOK.lamp;
const U = { crabWound: { value: 0 }, crabPower: { value: 1 }, crabTime: { value: 0 }, crabHeart: { value: V(L[0].heart) }, crabLight: { value: V(L[0].light) }, crabHero: { value: new THREE.Vector4(0, 0, 0, 0) } };
// everything of him between the camera and the hero, in a round window with a dotted edge, is left out
const HOLE = `uniform vec4 crabHero; varying vec3 vCrabW;
  void crabHole(){ if(crabHero.w<.01||vCrabW.y<crabHero.y-.55) return; vec3 to=crabHero.xyz-cameraPosition; float L=length(to); to/=L; vec3 f=vCrabW-cameraPosition; float al=dot(f,to); if(al>L-.7) return;
    float miss=length((f-to*al)*L/max(al,1.)); vec2 g=floor(mod(gl_FragCoord.xy,4.)); float d=fract(dot(g,vec2(.5,.25))+dot(floor(g*.5),vec2(.125,.0625))+.03); if(smoothstep(1.0,2.0,miss)<d*crabHero.w) discard; }\n`;
const WORLD = '#include <project_vertex>\n vCrabW=(modelMatrix*vec4(transformed,1.)).xyz;';
const SHELL = 40, TOP = 42, LAMP = 43;   // his tower, his lamp house and his lamp in the skeleton (order of the joints in the .glb). 16 to 19 are his eyes and lids: they stay clear when he glows

export function dressCrab(m, name = '') {
  const lamp = name === 'LampCore' ? 1 : name === 'LampGlass' ? 2 : 0;
  m.customProgramCacheKey = () => 'lighthouseCrab' + lamp;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vCrabW,vCrabP; varying float vTower;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vCrabP=position; vTower=(abs(skinIndex.x-${SHELL}.)<.5||abs(skinIndex.x-${TOP}.)<.5)?1.:skinIndex.x>15.5&&skinIndex.x<19.5?-1.:0.;`).replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = `varying vec3 vCrabP; varying float vTower; uniform float crabWound,crabPower,crabTime; uniform vec3 crabHeart,crabLight;
      float ch(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);} float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+1.),f.x),f.y),f.z);}\n${HOLE}` + sh.fragmentShader.replace('void main() {', 'void main() { crabHole();').replace('#include <opaque_fragment>', lamp ? `
      float cp=clamp(crabPower,0.,1.6); outgoingLight=mix(vec3(.050,.045,.075)+outgoingLight*.06,${lamp === 1 ? 'crabHeart' : 'mix(crabLight,crabHeart,.45)*.92'}*(.30+.75*cp),smoothstep(0.,.35,cp));
      #include <opaque_fragment>` : `
      if(vTower>.5){ float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2)), cw=crabWound, cp=clamp(crabPower,0.,1.4);
        // through the holes one looks into the lit inside of the tower
        float inside=smoothstep(.055,.018,lum)*(gl_FrontFacing?.75:1.); outgoingLight=mix(outgoingLight,mix(crabLight*.55,crabHeart*.80,cn(vCrabP*3.+vec3(0.,crabTime*.9,0.))*.6+.2*cw),inside*clamp(.16+cw*1.1,0.,1.)*cp);
        // cracks: branching, they grow from the foot up, black at their edges, and the light stands in them. Around them the plaster is sooty
        vec3 q=vCrabP*vec3(2.0,2.6,2.0); q+=.35*vec3(cn(q*2.1),cn(q*2.1+9.),cn(q*2.1+4.)); float a1=cn(q), a2=cn(q+17.), line=abs(a1-a2), grow=smoothstep(.10,.55,cw*1.3-.42*cn(vCrabP*.9+5.)-.16*abs(vCrabP.y-1.9)); float wide=(.012+.040*cw)*(.55+.9*cn(vCrabP*3.+31.));
        float ck=smoothstep(wide,wide*.45,line)*grow, edge=smoothstep(wide*3.2,wide*.9,line)*grow, soot=smoothstep(.34,.0,line)*grow; outgoingLight*=1.-.55*soot*cw-.16*cw; outgoingLight=mix(outgoingLight,vec3(.10,.025,.03)+crabLight*.16*cp,edge*.85); outgoingLight=mix(outgoingLight,mix(crabLight*vec3(.62,.42,.30),crabHeart*vec3(.80,.62,.40),smoothstep(wide*.42,.0,line)*.75)*(.45+.62*cp),ck);
        outgoingLight+=crabLight*cw*cp*.10*smoothstep(.2,1.,vCrabP.y/4.); }
      else if(crabWound>.6&&vTower>-.5){ float hc=(crabWound-.6)*2.5, te=pow(1.-clamp(abs(normal.z),0.,1.),2.); outgoingLight+=crabLight*hc*clamp(crabPower,0.,1.2)*(.10+.42*te); }   // phase 3: he glows like a coal along every edge
      #include <opaque_fragment>`);
  };
}
let ink = null;
export function crabInk(root) {
  root?.traverse(o => { if (!o.isSkinnedMesh || !o.userData.ol || o.userData.crab) return; o.userData.crab = true;
    ink ??= (() => { const m = new THREE.MeshBasicMaterial({ color: OUTLINE_COL, side: THREE.BackSide }); m.customProgramCacheKey = () => 'crabInk';
      m.onBeforeCompile = sh => { sh.uniforms.olW = OL_WIDTH; Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vCrabW; uniform float olW;\n' + sh.vertexShader.replace('#include <project_vertex>', OL_GLSL + '\n vCrabW=(modelMatrix*vec4(transformed,1.)).xyz; vec4 olB=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.10,1.); gl_Position.z=olB.z/olB.w*gl_Position.w;'); sh.fragmentShader = HOLE + sh.fragmentShader.replace('void main() {', 'void main() { crabHole();'); }; return m; })();
    o.material = ink; });
}

function control() {
  let wound = 0, woundTo = 0, n = 1, t = 0, up = null, flash = 0, off = 0, offTo = 0, forced = null, level = 1, tired = 0, tiredFor = 0, curl = 0, curlTo = 0, curlIn = 0, tiredWait = 0, watching = 0, wide = 0, gloom = 0, held = false;
  const mixTo = (u, k, dt) => u.value.lerp(V(k), 1 - Math.exp(-dt * 3));
  return {
    // the phase: how far the light has broken out of him (0, .55, 1)
    wound(p) { n = p; woundTo = [0, .55, 1][p - 1] || 0; if (!woundTo) { wound = 0; U.crabHeart.value.set(...L[0].heart); U.crabLight.value.set(...L[0].light); } }, get open() { return wound; }, get phase() { return n; },
    charge(seconds) { up = { t: 0, for: seconds }; }, flash(k = 1) { flash = Math.max(flash, k); },
    // open to every blow for so long: his lamp gives out and his lids drop. The one sign of it, whatever tired him
    tire(seconds, wait = 0) { tiredFor = seconds + wait; tiredWait = wait; }, get tired() { return tired; },
    // how dark a scene makes the beach around him (0 to 1), null = let go: it fades by itself (js/boss/crabLight.js)
    dim(k) { held = k !== null; if (held) gloom = k; }, get gloom() { return gloom; },
    // the barrel: legs, feelers and eyes drawn in close (0 = as the clip has them, 1 = nothing sticks out)
    watch(seconds) { watching = seconds; }, get awake() { return wide; },   // eyes up and wide open for so long: his lids would look shut from above
    curl(on, wait = 0) { curlTo = on ? 1 : 0; curlIn = wait; }, get curled() { return curl; }, out(on) { offTo = on ? 1 : 0; }, force(v) { forced = v; },
    get level() { return level; }, get colors() { return U; },
    hero(p, y, on) { const w = U.crabHero.value; if (p) { w.x = p.x; w.y = y + 1; w.z = p.z; } w.w = on; },
    clear(keep) { up = null; flash = 0; tired = tiredFor = tiredWait = watching = wide = curl = curlTo = 0; off = offTo = 0; U.crabHero.value.w = 0; if (!keep) { wound = woundTo = 0; n = 1; U.crabHeart.value.set(...L[0].heart); U.crabLight.value.set(...L[0].light); U.crabWound.value = 0; } },
    update(dt) {
      t += dt; wound += Math.sign(woundTo - wound) * Math.min(Math.abs(woundTo - wound), dt * .7); off += Math.sign(offTo - off) * Math.min(Math.abs(offTo - off), dt * 4); mixTo(U.crabHeart, L[n - 1].heart, dt); mixTo(U.crabLight, L[n - 1].light, dt);
      const calm = graphics.reduceFlash; let v = .82 + .05 * Math.sin(t * 2.3) + (calm ? 0 : wound * .16 * Math.sin(t * 13) * Math.sin(t * 4.1));
      if (up) { up.t += dt; const k = Math.min(1, up.t / up.for); v += .75 * k * k; if (up.t > up.for + .2) up = null; }
      flash = Math.max(0, flash - dt * 2.4); v += flash * .6; v *= 1 - off * .97; if (forced !== null) v = forced;
      watching = Math.max(0, watching - dt); wide += Math.sign((watching > 0) - wide) * Math.min(Math.abs((watching > 0) - wide), dt * 5); if (!held) gloom = Math.max(0, gloom - dt * 1.6); tiredFor = Math.max(0, tiredFor - dt); tiredWait = Math.max(0, tiredWait - dt); const giveUp = tiredFor > .25 && tiredWait <= 0 ? 1 : 0; tired += Math.sign(giveUp - tired) * Math.min(Math.abs(giveUp - tired), dt * (giveUp ? 3 : 4)); curlIn = Math.max(0, curlIn - dt); const to = curlIn > 0 ? 1 - curlTo : curlTo; curl += Math.sign(to - curl) * Math.min(Math.abs(to - curl), dt * 5);
      if (tired > 0 && forced === null) v *= 1 - tired * (.90 - (calm ? 0 : .16 * Math.max(0, Math.sin(t * 23) * Math.sin(t * 5.3))));
      level = v; U.crabPower.value = v; U.crabWound.value = wound; U.crabTime.value = t;
    },
  };
}
export const crabSkin = control();   // there is one Lighthouse Crab at a time

// On top of the clip, a little more with every phase: the lamp house hangs loose, the tower leans, the lids come down. Careful: three.js writes a
// bone only when its clip changes it, so what was added a frame ago may still be there. `base` = the bone as the clip left it.
const kept = new WeakMap(), add = new THREE.Quaternion(), eul = new THREE.Euler();
const at = (list, w) => w <= 0 ? list[0] : w < .55 ? list[0] + (list[1] - list[0]) * w / .55 : list[1] + (list[2] - list[1]) * (w - .55) / .45;
const OPEN = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.17, 0, 0));   // a lid at rest
const LEGS = ['L1', 'R1', 'L2', 'R2', 'L3', 'R3'].map(n => 'legA' + n), CLOSE = [...LEGS.map(n => [n, .40]), ['ant_L_1', .3], ['ant_R_1', .3], ['eyeL', .35], ['eyeR', .35], ['clawL', .75]];
export function crabPose(e) {
  const b = e.mdl?.body, w = crabSkin.open; if (!b) return; const P = CRAB_WOUND, tired = e.dying ? 0 : crabSkin.tired, calm = (e.stun > 0 && !tired) || e.dying || e.staged ? 0 : 1 - tired, lid = at(P.lids, w) * calm, brow = at(P.brow, w) * calm, up = Math.max(at([0, .24, .30], w) * calm, tired * .30, crabSkin.awake * .5);
  // from the camera above, a lid that is half down looks shut. So whenever his mood should be read, his eyes turn up to you (k = how far his own mood takes the place of the clip's)
  const k0 = Math.max(tired, crabSkin.awake * calm, Math.min(.85, w * 2) * calm);
  for (const [name, x, y, k] of [['top', at(P.top, w) * .5, at(P.top, w), 0], ['shell', at(P.tower, w) * -.4, at(P.tower, w), 0], ['eyeL', -up, 0, 0], ['eyeR', -up, 0, 0], ['lidL', lid + tired * .46, -brow + tired * .34, k0], ['lidR', lid + tired * .46, brow - tired * .34, k0]]) {
    const o = b.getObjectByName(name); if (!o) continue; let m = kept.get(o); if (!m) kept.set(o, m = { base: o.quaternion.clone(), mine: new THREE.Quaternion(9, 9, 9, 9) }); if (!o.quaternion.equals(m.mine)) m.base.copy(o.quaternion);
    o.quaternion.copy(m.base); if (k > 0) o.quaternion.slerp(OPEN, k); o.quaternion.multiply(add.setFromEuler(eul.set(x, y, 0))); m.mine.copy(o.quaternion); }
  // no clip ever changes the size of a bone, so what is set here stays until it is set back
  const k = e.dying ? 0 : crabSkin.curled; if (k > 0 || b.userData.curled) { for (const [n, s] of CLOSE) b.getObjectByName(n)?.scale.setScalar(1 - (1 - s) * k); b.userData.curled = k > 0; }
}
