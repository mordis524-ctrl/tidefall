// WALKING KILN'S FIRE (ChatGPT's effect, branch chat/tidefall-armory; it runs by itself here). One small noise picture drives the core and the raised tongues.
// The place on the blade is what is looked up, so a swing can't shear the flames. Colors: KILN in js/data/aliveArms.js.
import * as T from 'three';
import { KILN } from '../data/aliveArms.js';

let noise = null;
function noisePicture() {
  if (noise) return noise; const bytes = new Uint8Array(128 * 128); let seed = 153;
  for (let i = 0; i < bytes.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; bytes[i] = seed >>> 24; }
  noise = new T.DataTexture(bytes, 128, 128, T.RedFormat); noise.wrapS = noise.wrapT = T.RepeatWrapping; noise.magFilter = noise.minFilter = T.LinearFilter; noise.needsUpdate = true; return noise;
}
// swing() = { on, struck }: js/fx/aliveArms.js
export function kilnFire(root, everyFrame, swing) {
  const core = root.getObjectByName('Furnace'), licks = root.getObjectByName('Licks'); if (!core || !licks) return;
  const clock = { value: 0 }, front = { value: 2 }, color = Object.fromEntries(['coal', 'flame', 'hot', 'thread'].map(k => [k, { value: new T.Vector3(...KILN[k]) }]));
  for (const part of [core, licks]) {
    const outer = part === licks, m = part.material = part.material.clone();
    m.customProgramCacheKey = () => (outer ? 'kilnOuter' : 'kilnCore');
    if (outer) {
      part.castShadow = false; m.transparent = true; m.depthWrite = false; m.side = T.DoubleSide; m.forceSinglePass = true;
      for (const o of part.children) if (o.userData.ol) o.visible = false;   // no ink line around a flame
    }
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { flameTime: clock, front, turbulence: { value: noisePicture() }, ...color });
      const both = 'uniform float flameTime, front; varying vec3 anvil;\n';
      s.vertexShader = both + s.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        anvil=position;
        ${outer ? `transformed.x+=.007*sin(position.y*57.-flameTime*11.+position.z*26.);
        transformed.z+=.003*sin(position.y*79.-flameTime*9.)
          +sign(position.z)*.008*exp(-150.*pow(abs(position.y+.148-front),2.));` : ''}
      `);
      s.fragmentShader = both + `
        uniform sampler2D turbulence; uniform vec3 coal, flame, hot, thread;
        float eddy(vec2 p){return texture2D(turbulence,(p+.5)/128.).r;}
        float rolling(vec2 p){return eddy(p)*.54+eddy(p*2.21)*.27+eddy(p*4.72)*.13+eddy(p*9.83)*.06;}
      ` + s.fragmentShader.replace('#include <opaque_fragment>', `
        float t=flameTime, y=anvil.y+.148;
        vec2 warp=vec2(anvil.x+anvil.z*.62,y-.295*t);
        vec2 p=warp*vec2(22.,8.6);
        float n=rolling(p+vec2(.34*t,.07*t));
        float jet=rolling(p*1.81+vec2(n*2.5-t*.28,n*1.28-t*1.8));
        float strand=rolling(p*vec2(5.2,2.4)+vec2(6.*jet,4.*n-.5*t));
        float rim=smoothstep(.13,.29,totalEmissiveRadiance.g);
        float crossBlade=smoothstep(-.045,.062,anvil.x-.044*y-.056*smoothstep(.42,.65,y));
        float sweep=.5+.5*sin(y*47.-12.*t+9.*n+jet*4.+crossBlade*2.);
        float crest=y-front+.09*(n-.5)-.055*crossBlade;
        float wave=exp(-210.*crest*crest);
        float ember=clamp(-.145+.83*jet+.26*strand+.36*(n-.5)+.20*rim+.23*crossBlade+.14*sweep+.45*wave,0.,1.);
        float filament=pow(max(0.,1.-abs(strand-.52)*5.),4.);
        vec3 heat=mix(coal,flame,smoothstep(.33,.64,ember));
        heat=mix(heat,hot,smoothstep(.61,.95,ember)+.26*filament);
        heat+=thread*filament*smoothstep(.26,.62,ember);
        outgoingLight=heat+min(outgoingLight,vec3(.09,.02,.002))*.24;
        ${outer ? 'diffuseColor.a=smoothstep(.32,.71,ember)*.84;' : ''}
        #include <opaque_fragment>
      `);
    };
  }
  core.onBeforeRender = everyFrame(dt => { clock.value += dt * KILN.speed; if (swing(core, dt).struck) front.value = -.06; front.value = Math.min(2, front.value + KILN.front * dt); });
}
