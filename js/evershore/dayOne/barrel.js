// THE RAIN BARREL (switch `threeDays`): the water shows him, first only as a dark shape, and beside it one picks his colors. Then his face is clear.
// The picture in the water is he himself, drawn a second time from in front of him, with ripples over it (the idea of js/opening/pool.js). Nobody else is drawn in it but `guest`, who is only ever there.
//   const B = createBarrel({ scene, renderer, root, H, player })     B.on = true while one looks into it     B.clear = 0 dark shape .. 1 his face     B.splash()     B.guest = an object only the water shows     B.eye, B.aim (true heights)
import * as T from 'three';
import { DYES, DYE_ZONES } from '../../data/dyes.js'; import { ownedDyes, setDye, lookOf } from '../../looks/heroLooks.js';
import { HAIR_COLORS } from '../../heroModel.js'; import { MODELS } from '../../models.js'; import { formOf } from '../../data/classLines.js';
import { AT, LOOKS } from '../../data/dayOne/story.js';
const R = .37, UP = .86, S = Math.sin, C = Math.cos;          // the water: how wide, how high over the ground
export function createBarrel({ scene, renderer, root, H, player }) {
  const [x, z] = AT.barrel, y = H.bed(x, z) + UP, rt = new T.WebGLRenderTarget(900, 900, { type: T.HalfFloatType, samples: 4 }), cam = new T.PerspectiveCamera(34, 1, .1, 60), u = { pic: { value: rt.texture }, time: { value: 0 }, clear: { value: 0 }, live: { value: 0 }, ring: { value: 0 } }, clearColor = new T.Color();
  const water = new T.Mesh(new T.CircleGeometry(R, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, toneMapped: false,
    vertexShader: `varying vec2 p; void main(){ p=vec2(position.x,-position.z)/${R.toFixed(3)}; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 p; uniform sampler2D pic; uniform float time,clear,live,ring;
      float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 lin(vec3 c){return pow(c,vec3(2.2));}
      void main(){ float d=length(p); vec2 w=vec2(sin(p.y*8.+time*1.2)+.6*sin(p.x*12.-time*.9),cos(p.x*7.-time*.9)+.6*sin(p.y*13.+time*1.3))*.0042;
        w+=normalize(p+1e-4)*sin(d*26.-time*10.)*ring*.030*smoothstep(1.05,.1,d); vec2 uv=clamp(vec2(.5-p.x*.5,.5+p.y*.5)+w,0.,1.);
        vec4 me=texture2D(pic,uv); float mask=smoothstep(.25,.75,me.a);
        // the sky over the barrel: bright, with slow clouds
        float cl=smoothstep(.45,.80,n(p*1.7+vec2(time*.03,2.))*.65+n(p*3.9+5.)*.35); vec3 sky=mix(lin(vec3(.36,.62,.88)),lin(vec3(.70,.86,.96)),smoothstep(-.9,.9,p.y+.2*p.x)); sky=mix(sky,lin(vec3(1.,.95,.88)),cl*.75);
        vec3 face=me.rgb/max(me.a,.2); float lum=dot(face,vec3(.3,.55,.15)); vec3 shape=lin(vec3(.055,.115,.20))+vec3(.02,.05,.07)*smoothstep(.2,.9,lum);
        vec3 seen=mix(shape,face*vec3(.93,1.,1.03),clear); vec3 c=mix(sky,seen,mask*live); c=mix(c,lin(vec3(.10,.34,.42)),.10+.16*smoothstep(.5,1.,d));
        c*=1.-.62*smoothstep(.80,1.02,d+.02*sin(time+p.x*6.)); c+=vec3(.55,.7,.75)*smoothstep(.985,1.,sin(p.x*6.+p.y*3.+time*.7)*sin(p.y*8.-time*.5))*.5; c+=ring*.30*smoothstep(.72,1.,sin(d*26.-time*10.))*smoothstep(1.,.2,d); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n }` }));
  water.position.set(x, y, z); water.userData.painted = true; water.name = 'nl:barrelWater'; root.add(water);
  const me = {
    on: false, clear: 0, guest: null, y, eye: [x + .02, y + 1.02, z + .50], aim: [x, y - .02, z - .02], splash(v = 1) { u.ring.value = v; }, dispose() { rt.dispose(); },
    update(dt) {
      u.time.value += dt; u.ring.value *= Math.exp(-dt * 1.5); u.live.value += ((me.on ? 1 : 0) - u.live.value) * Math.min(1, dt * 5); u.clear.value += (me.clear - u.clear.value) * Math.min(1, dt * 2.4); if (!me.on && u.live.value < .01) return;
      const P = player.position, f = player.rotation.y; cam.position.set(P.x + S(f) * 1.32, 1.40, P.z + C(f) * 1.32); cam.lookAt(P.x, 1.575, P.z); cam.updateMatrixWorld();
      // only he, the lights and the guest: everything else is put out of sight for this one picture
      const off = []; for (const o of scene.children) if (o !== player && o !== me.guest && !o.isLight && o.visible) { off.push(o); o.visible = false; } const was = player.visible, seen = me.guest?.visible, bg = scene.background, fog = scene.fog, sh = renderer.shadowMap.autoUpdate, a = renderer.getClearAlpha(), old = renderer.getRenderTarget(); renderer.getClearColor(clearColor);
      player.visible = true; if (me.guest) me.guest.visible = !!me.guest.userData.here; scene.background = null; scene.fog = null; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(old); renderer.setClearColor(clearColor, a); renderer.shadowMap.autoUpdate = sh; scene.background = bg; scene.fog = fog; player.visible = was; if (me.guest) me.guest.visible = false; void seen; for (const o of off) o.visible = true;
    },
  };
  return me;
}
// ---------- the window beside the water ----------
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export function colorWindow({ hero, model, sfx, done }) {
  const box = el('dialog', 'dayLook'), M = MODELS[formOf(hero).model]; box.setAttribute('aria-label', LOOKS.title); for (const t of ['pointerdown', 'mousedown', 'click', 'contextmenu', 'wheel']) box.addEventListener(t, e => e.stopPropagation());
  const show = () => model.setLook(lookOf(hero)), row = (title, list, now, pick) => { const s = el('div', 'daySw'); box.append(el('div', 'lbl', title), s); for (const [id, color, name] of list) { const b = el('button', id ? '' : 'own'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', title + ': ' + name); if (color) b.style.background = color; b.classList.toggle('on', (now || null) === id); b.onclick = () => { for (const x of s.children) x.classList.toggle('on', x === b); pick(id); sfx('uiOpen|turn', { volume: .35 }); show(); }; s.append(b); } };
  const hair = HAIR_COLORS.map((h, i) => [h, h, h ? 'color ' + i : 'as it is']), dyes = [[null, null, 'as it is'], ...ownedDyes(hero).map(d => [d, DYES[d].hex, DYES[d].name])]; box.append(el('h2', '', LOOKS.title)); row(LOOKS.hair, hair, hero.hair, v => { hero.hair = v; }); if (M?.hair2) row(M.hair2, hair, hero.hair2, v => { hero.hair2 = v; });
  const dye = hero.cosmetics.wardrobe.dye; for (const Z of DYE_ZONES) if (!Z.only || M?.[Z.only]) row(Z.name, dyes, dye[Z.id], v => setDye(hero, Z.id, v));
  const ok = el('button', 'dayGo', LOOKS.done); ok.type = 'button'; let shut = false; const close = () => { if (shut) return; shut = true; box.close?.(); box.remove(); done(); }; ok.onclick = close; box.addEventListener('cancel', e => { e.preventDefault(); close(); }); box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }); box.append(ok); document.body.append(box); box.show(); box.querySelector('button').focus({ preventScroll: true });          // not the last one: whoever presses twice would skip his colors
  return { box, close };
}
