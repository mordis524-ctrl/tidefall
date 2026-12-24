// THE HEAT IN THE UNFINISHED. The model's glow map says where: red = where the fire itself shows, green = the hot edges of his plates, blue = the
// rough gray iron that is not finished yet. His second mesh (material `Fire`) is all fire: the cape that burns, the inside of the furnace, the
// stump under the plate he throws. How hot he is grows with every phase (UNFIN_HEAT, js/data/unfinished.js).
//   dressUnfin(mesh, def, sword)   once, when the model is loaded (js/models.js)      unfinSkin   what the fight and the scenes turn up and down
import * as THREE from 'three';
import { NOISE } from './lookKit.js';
import { UNFIN_HEAT as H, UNFIN_LOOK as LOOK } from '../data/unfinished.js';

const F = LOOK.fire, V = a => new THREE.Vector3(...a), f = v => ({ value: v });
const U = { ufTime: f(0), ufHeat: f(.1), ufChest: f(.5), ufCape: f(0), ufRaw: f(0), ufBlade: f(.3), ufCold: f(0), ufColdB: f(0), ufClimb: f(new THREE.Vector2(0, 99)), ufDeep: f(V(F.deep)), ufLow: f(V(F.low)), ufMid: f(V(F.mid)), ufHot: f(V(F.hot)) }, map = url => { const t = new THREE.TextureLoader().load(url); t.flipY = false; t.colorSpace = THREE.NoColorSpace; return { value: t }; };
let body = null, blade = null;
// the fire can climb through him from one height: ufClimb = (that height in the world, how far it has come). Everything beyond is still cold
const tall = sh => { sh.vertexShader = 'varying float ufY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n ufY=(modelMatrix*vec4(transformed,1.)).y;'); };
const HEAD = `varying float ufY; uniform vec2 ufClimb; float beyond(){ return smoothstep(ufClimb.y-.45,ufClimb.y+.05,abs(ufY-ufClimb.x)); }
  uniform float ufTime,ufHeat,ufChest,ufCape,ufRaw,ufBlade,ufCold,ufColdB; uniform vec3 ufDeep,ufLow,ufMid,ufHot; ${NOISE}
  vec3 ufFire(float x){ return x<.33?mix(ufDeep,ufLow,x/.33):x<.68?mix(ufLow,ufMid,(x-.33)/.35):mix(ufMid,ufHot,min(1.,(x-.68)/.32)); }\n`;
export function dressUnfin(o, def, sword) {
  const m = o.material; if (m.name === 'Fire' || o.name === 'unfinished_fire') return dressFire(o);
  if (sword) blade ??= map(def.swordMap); else body ??= map(def.glowMap);
  m.customProgramCacheKey = () => sword ? 'unfinsword' : 'unfinished';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { ufMap: sword ? blade : body }); tall(sh);
    sh.fragmentShader = 'uniform sampler2D ufMap;\n' + HEAD + sh.fragmentShader.replace('#include <opaque_fragment>', `
    { vec3 ug=texture2D(ufMap,vMapUv).rgb; ${sword ? 'outgoingLight*=mix(vec3(.60,.54,.72),vec3(1.),ug.r);' : ''} float fl=n(vec2(vViewPosition.x*3.1,vViewPosition.y*3.1+ufTime*2.6)), hotness=${sword ? 'ufBlade' : 'ufHeat'}, cold=${sword ? 'ufColdB' : 'max(ufCold,beyond())'}, live=1.-cold, src=${sword ? '.35+.75*ufBlade' : 'ufChest'};
      // rough iron: gray, then it takes on the heat from its edges inward
      float iron=ug.b*ufRaw, bite=smoothstep(.95-.75*iron,1.25-.75*iron,fl*.55+.45*n(vMapUv*46.)+ug.g*.5); outgoingLight=mix(outgoingLight,ufFire(.18+.5*bite*iron)*(.55+.5*bite),ug.b*smoothstep(0.,.35,iron)*(.30+.62*bite));
      // the edges of the plates glow, wider and hotter with every phase
      float e=ug.g*live; vec3 edge=ufFire(clamp(.28+.55*hotness*(.45+.7*fl)*ug.g,0.,1.)); outgoingLight=mix(outgoingLight,edge,smoothstep(.62-.52*hotness,.95-.35*hotness,e)*clamp(.25+hotness,0.,1.));
      // the fire itself
      float g=clamp(src*(.72+.42*fl),0.,1.25); float boil=n(vMapUv*38.+vec2(0.,ufTime*.7)); vec3 fire=ufFire(clamp(.10+.62*g+.62*(fl-.5)+.5*(boil-.5),0.,1.))*(.74+.22*g); vec3 dead=vec3(.055,.040,.085)+vec3(.10,.10,.18)*fl; outgoingLight=mix(outgoingLight,mix(fire,dead,cold),smoothstep(.12,.55,ug.r));
      // everything near the furnace takes a warm light along its rim; cold iron loses all of it
      // seen from above he must stand out from his dark floor: cool light on everything that looks up, and a cold bright rim
      { vec3 upV=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float top=smoothstep(.15,.95,dot(normalize(normal),upV)), skyrim=pow(1.-clamp(abs(normal.z),0.,1.),3.); outgoingLight=(outgoingLight*(1.+.42*top)+vec3(.030,.050,.105)*top+vec3(.17,.26,.52)*skyrim)*1.; }
      float rim=pow(1.-clamp(abs(normal.z),0.,1.),2.4); outgoingLight+=ufLow*rim*(.10+.42*hotness)*live*(1.-ug.r); outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.42,.42,.16))*vec3(.50,.52,.80),cold*mix(.55,.92,ug.g)); diffuseColor.rgb*=1.-max(ug.r,ug.g*cold); }
    #include <opaque_fragment>`); };
}
function dressFire(o) {
  const m = o.material; o.userData.noOutline = o.userData.wfx = true;   // wfx = no white flash when he is hit: it would paint the whole cloth
  o.castShadow = false; m.side = THREE.DoubleSide; m.color.set(0); m.emissive?.set(0); m.defines = { ...(m.defines || {}), USE_UV: '' }; m.customProgramCacheKey = () => 'unfinfire';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); tall(sh); sh.fragmentShader = HEAD + sh.fragmentShader.replace('#include <opaque_fragment>', `
    { float cold=max(ufCold,beyond()), live=1.-cold;
      if(vUv.x<1.5){   // the cape. u across, v down. The fire eats it from below
        float u=vUv.x, v=vUv.y, len=1.01-.16*ufCape, rag=.055*n(vec2(u*9.,2.))+.060*n(vec2(u*23.,ufTime*.35))+.020*sin(u*40.), end=len-rag*(.35+1.1*ufCape), d=end-v; if(d<0.) discard;
        float side=min(u,1.-u)-.012-.03*n(vec2(v*11.,5.))*(.4+ufCape); if(side<0.) discard;
        // holes with glowing rims
        float hole=n(vec2(u*7.+3.,v*8.-1.))*.65+n(vec2(u*17.,v*19.))*.35, eat=.80-.20*ufCape*smoothstep(.25,.95,v); if(hole>eat) discard;
        float lit=dot(normalize(normal),normalize(vec3(.3,.75,.55))); lit=clamp(abs(lit)*.75+.35+.30*sin(u*19.+.6)*smoothstep(.02,.3,v),.22,1.25);
        vec3 cloth=mix(vec3(.070,.010,.045),vec3(.34,.014,.034),lit*.9); cloth=mix(cloth,vec3(.58,.06,.05),smoothstep(.95,1.2,lit)*.6); float trim=smoothstep(.030,.022,abs(side-.030)); cloth=mix(cloth,vec3(.80,.46,.16)*lit,trim*.85*step(.02,v));
        float edge=min(min(d,side*1.6),(eat-hole)*.55), heat=clamp(ufCape*1.15,0.,1.)*live; cloth=mix(cloth,vec3(.030,.014,.040),smoothstep(.20,.05,edge)*(.55+.4*ufCape));
        // the glowing line, and flames that climb the cloth
        float ember=smoothstep(.034+.030*heat,.008,edge); float wob=u+.03*sin(v*21.+ufTime*5.), tongue=n(vec2(wob*13.,v*4.6+ufTime*2.3))*.62+n(vec2(wob*29.,v*9.+ufTime*3.9))*.38, reach=.10+.62*heat, up=clamp(1.-d/reach,0.,1.); float x=tongue*.75+up*.72-.50; float fire=smoothstep(.22,.34,x)*heat;
        vec3 c=mix(cloth,ufFire(clamp(.20+(x-.22)*1.9,0.,1.)),fire); c=mix(c,ufFire(.55+.45*n(vec2(u*30.,ufTime*3.))),ember*max(heat,.10*live)); c=mix(c,vec3(.10,.085,.15)*lit,cold*.8); outgoingLight=c;
      } else if(vUv.x<3.5){   // inside the furnace: it turns and boils
        vec2 p=(vUv-vec2(2.5,.5))*2.; float r=length(p), a=atan(p.x,p.y); float s=n(vec2(a*2.2+r*3.-ufTime*1.6,r*3.4-ufTime*2.2))*.55+n(vec2(p.x*5.+ufTime,p.y*5.-ufTime*3.1))*.45; float k=clamp(ufChest,0.,1.35), x=1.12-r*.86+.50*(s-.5)+.28*(k-.7); outgoingLight=ufFire(clamp(x*(.35+.65*k),0.,1.))*(.50+.55*min(k,1.12)); float rib=smoothstep(.05,.02,abs(fract(r*3.2-ufTime*.7)-.5))*.0; outgoingLight=mix(outgoingLight,vec3(.045,.03,.075)+ufDeep*.35*smoothstep(.55,.7,s),cold);
      } else {   // the stump under the plate: iron that is still liquid
        float a=vUv.x*6.2832, s=n(vec2(sin(a)*2.+3.,vUv.y*5.-ufTime*1.2))*.6+n(vec2(cos(a)*4.,vUv.y*9.-ufTime*1.9))*.4, face=clamp(abs(normal.z),0.,1.); outgoingLight=mix(ufFire(clamp(.25+.55*s+.40*face*min(1.,ufChest),0.,1.)),vec3(.05,.035,.08),cold*.9); }
    }
    #include <opaque_fragment>`); };
}

function control() {
  const now = { heat: H.heat[0], chest: H.chest[0], cape: 0, blade: H.blade[0], raw: 0, crown: 0, doors: 0 }, goal = { ...now }; let t = 0, roar = 0, gape = 0, up = null, flash = null, forced = null, cold = 0, coldTo = 0, coldFast = 1, phase = 1, hold = 1;
  return {
    stage: null,   // his body while a scene plays and the fight is over (js/boss/acts/unfinished.js)
    phase(n) { phase = n; for (const k in goal) goal[k] = H[k][n - 1]; }, get level() { return phase; },
    // before a blow: the fire climbs for that long. k = how much
    flare(k, seconds) { flash = { t: 0, for: seconds, k }; }, charge(seconds) { up = { t: 0, for: seconds }; }, rest() { up = null; }, gone(v) { hold = v; },
    force(v) { forced = v; if (v) for (const k in v) if (k in now) now[k] = v[k]; },   // the scenes hold everything themselves: { heat, chest, cape, blade, crown, cold, doors }. null = give it back
    set cold(v) { cold = coldTo = v; }, now, get v() { return now; }, get doors() { return Math.max(now.doors, 104 * roar); }, get blaze() { return U.ufBlade.value; }, get live() { return 1 - U.ufCold.value; }, get liveB() { return 1 - U.ufColdB.value; }, room: null,
    // the furnace stands wide open and blazes for that long: hit him now
    get roar() { return roar; }, gape(seconds) { gape = seconds; }, climb(y, far) { U.ufClimb.value.set(y, far); },
    clear(keep) { up = flash = null; gape = roar = 0; U.ufClimb.value.set(0, 99); forced = null; if (!keep) { phase = 1; for (const k in goal) now[k] = goal[k] = H[k][0]; U.ufCold.value = U.ufColdB.value = 0; } },
    update(dt) {
      t += dt; U.ufTime.value = t; gape = Math.max(0, gape - dt); roar += Math.sign((gape > 0 ? 1 : 0) - roar) * Math.min(Math.abs((gape > 0 ? 1 : 0) - roar), dt * 4); if (!forced) for (const k in goal) { const d = goal[k] - now[k]; now[k] += Math.sign(d) * Math.min(Math.abs(d), dt * (k === 'doors' ? 60 : .8)); }
      let add = 0; if (flash) { flash.t += dt; const k = flash.t / flash.for; add = flash.k * (k < 1 ? k * k : Math.max(0, 1 - (k - 1) * 3)); if (k > 1.35) flash = null; }
      let ch = 0; if (up) { up.t += dt; const k = Math.min(1, up.t / up.for); ch = .75 * k * k; }
      U.ufHeat.value = now.heat + add * .5 + ch * .4; U.ufChest.value = now.chest * hold + add * .4 + ch + .06 * Math.sin(t * 9) + roar * (.45 + .15 * Math.sin(t * 13)); U.ufCape.value = now.cape; U.ufRaw.value = now.raw; U.ufBlade.value = now.blade + add; U.ufCold.value = forced?.cold ?? 0; U.ufColdB.value = forced?.coldB ?? forced?.cold ?? 0;
    },
  };
}
export const unfinSkin = control();   // there is one Unfinished at a time
