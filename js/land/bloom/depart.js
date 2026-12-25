// LEAVING BELLWAKE THROUGH THE CRACK (switch `squeeze`): the rock of the Vale's half. A few steps behind the curtain of blossom he runs on by himself, the
// camera sinks between the walls, warm light grows at the far end, and in that light the next land loads. Used by js/bellwake/pass.js. Numbers: bloomSqueeze.js.
import * as THREE from 'three';
import { loadRock, openRock, wayOf, createLead, createDraft, createGleam, rush, LEAD, AIRS, GATE } from './squeeze.js';
import { glow as halo } from './kit.js';
import { PASS } from '../../data/land/bloomPass.js';
import { throughRock } from '../../ui/loading.js';

export function createDeparture(env, root, M) {
  const way = wayOf(PASS.path), y = () => 0, rock = loadRock('vale', root, M), lead = createLead(env, way, y), draft = createDraft(root, way, y, { from: 6, to: 41, n: 60 }), end = way.at(41.5), gleam = createGleam(root, end, 0, { w: 13, h: 15 });
  // the light he runs toward: a warm wall of it behind the last rock, brightest where the way goes on
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(46, 34).translate(0, 15, 0), new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { a: { value: new THREE.Color(AIRS.core) }, b: { value: new THREE.Color(AIRS.gold) }, c: { value: new THREE.Color(AIRS.rose) } }, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform vec3 a,b,c; void main(){ vec2 q=u-vec2(0.,6.5); float d=length(q*vec2(1.,.8)), w=atan(q.x,q.y), ray=.5+.5*sin(w*13.+1.5*sin(w*5.)), hot=exp(-d*d*.045); vec3 k=mix(b,a,exp(-d*d*.02)); k=mix(k,c,smoothstep(4.5,13.,d)*smoothstep(3.,7.,u.y)); k*=1.+.16*ray*smoothstep(1.,5.,d);
      float h1=2.9+.5*sin(u.x*.55+1.)+.2*sin(u.x*1.7), h2=1.5+.35*sin(u.x*.8+4.)+.12*sin(u.x*2.9); k=mix(k,mix(b,vec3(.62,.60,.24),.6),.75*smoothstep(h1+.12,h1-.12,u.y)*(1.-hot*.6)); k=mix(k,mix(b,vec3(.44,.56,.18),.8),.8*smoothstep(h2+.1,h2-.1,u.y)); k=mix(k,a,.45*smoothstep(.9,-.2,u.y)); k+=a*hot*.04; { vec3 land=mix(b,vec3(.86,.80,.52),.55); for(int i=0;i<5;i++){ float n=float(i),x=-7.+n*3.4+.9*sin(n*4.),top=4.6+1.5*sin(n*2.3+1.),r=.55+.25*sin(n*3.1); float ball=smoothstep(r+.05,r-.12,length(u-vec2(x,top))),stalk=smoothstep(.075,.03,abs(u.x-x-.08*sin(u.y)))*step(u.y,top)*step(1.4,u.y); k=mix(k,land*1.02,.5*stalk); k=mix(k,vec3(1.,.96,.84),.34*ball); } }      // the first dandelions of the next land, seen through the haze
       gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}` })); glow.position.set(way.at(47)[0], 0, way.at(47)[1]); glow.userData.painted = true; glow.name = 'squeeze:end'; root.add(glow);
  // warm mist over the place where the path ends
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.4).translate(0, 2.0, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(AIRS.core) }, t: gleam.u.t }, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float t; void main(){ float top=.9+.3*sin(u.x*.9+t*.25)+.18*sin(u.x*2.1-t*.18),a=smoothstep(top+2.,top-1.,u.y)*.9; gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' })), q = way.at(43.2); m.position.set(q[0], 0, q[1]); m.renderOrder = 5; m.userData.painted = true; m.name = 'squeeze:mist'; root.add(m); }
  const at = new THREE.Vector3(), turn = new THREE.Quaternion(), warm = new THREE.Color(AIRS.dust), was = new THREE.Color(); let drift = null, held = false, armed = false, fog = 0, k = 0;
  const mouth = way.at(12), pool = halo('#ffd890', 13, { strength: .30, flat: true }); pool.position.set(mouth[0], .16, mouth[1]); root.add(pool); let near = 0;      // warm light on the path in front of the curtain: here it goes on
  return {
    lookout: () => near * GATE.ahead, wide: () => 1 + (GATE.wide - 1) * near,      // the camera steps back and looks ahead as he comes close, so the whole gate is in the picture
    rock, lead, ready: () => rock.ready || rock.failed, pace: () => lead.on ? LEAD.pace : 1,
    /** true = the next land may load now */
    update(dt, t, p, s) {
      draft.update(t); lead.update(dt, p); { const d = Math.hypot(p.x - 97.5, p.z + 80), want = lead.on || s > 9 ? 0 : 1 - Math.min(1, Math.max(0, (d - GATE.near) / (GATE.far - GATE.near))); near += (want - near) * Math.min(1, dt * 1.8); } gleam.u.t.value = t; k += ((lead.on ? 1 : 0) - k) * Math.min(1, dt * 1.6); const deep = Math.min(1, Math.max(0, (s - 8) / 28)); gleam.u.k.value = .12 * deep * deep; for (const m of rock.over) m.visible = lead.mix > .45;
      if (s < LEAD.vale.from - 2) armed = true; if (armed && s > LEAD.vale.from && !lead.on) { armed = false; lead.start(1, 40.5); rush(); throughRock(AIRS.loading); }
      return p.z < PASS.go;
    },
    refused() { lead.stop(); throughRock(''); },      // the way is shut (a friend has not said yes): the picture goes back to normal
    reset() { lead.stop(); armed = false; },
    // only for the drawing: the follow camera itself stays where it is
    frame(cam, fogs) { openRock(lead.mix > 0 ? 0 : 1); if (lead.mix <= 0) return; held = true; drift ??= env.scene.children.filter(o => o.isInstancedMesh && o.geometry.type === 'OctahedronGeometry'); for (const o of drift) o.visible = lead.mix < .3;      /* the Vale's petals are plain chips, too near for this camera */ at.copy(cam.position); turn.copy(cam.quaternion); lead.pose(cam); cam.updateMatrixWorld(); if (fogs) { fog = fogs.density; was.copy(fogs.color); fogs.color.lerp(warm, .55 * lead.mix * Math.min(1, lead.s / 38)); fogs.density = fog * (1 - .3 * lead.mix); } },
    restore(cam, fogs) { if (!held) return; held = false; for (const o of drift) o.visible = true; cam.position.copy(at); cam.quaternion.copy(turn); cam.updateMatrixWorld(); if (fogs) { fogs.density = fog; fogs.color.copy(was); } },
  };
}
