// THE RAIN BARREL (switch `threeDays`): still water with the sky in it. He dunks his head, and that is all it does: nobody's face is in it any more (the owner, Jan 1, 2027: "that's just kind of weird"). One picks his look right after, looking at himself (morning.js).
//   const B = createBarrel({ root, H })     B.splash()     B.eye, B.aim (true heights): bent over it
import * as T from 'three';
import { DYES, DYE_ZONES } from '../../data/dyes.js'; import { ownedDyes, setDye, lookOf } from '../../looks/heroLooks.js';
import { HAIR_COLORS } from '../../heroModel.js'; import { MODELS } from '../../models.js'; import { formOf } from '../../data/classLines.js';
import { AT, LOOKS } from '../../data/dayOne/story.js';
const R = .37, UP = .86;          // the water: how wide, how high over the ground
export function createBarrel({ root, H }) {
  const [x, z] = AT.barrel, y = H.bed(x, z) + UP, u = { time: { value: 0 }, ring: { value: 0 } };
  const water = new T.Mesh(new T.CircleGeometry(R, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, toneMapped: false,
    vertexShader: `varying vec2 p; void main(){ p=vec2(position.x,-position.z)/${R.toFixed(3)}; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 p; uniform float time,ring;
      float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 lin(vec3 c){return pow(c,vec3(2.2));}
      void main(){ float d=length(p); vec2 q=p+normalize(p+1e-4)*sin(d*26.-time*10.)*ring*.06*smoothstep(1.05,.1,d)+vec2(sin(p.y*8.+time*1.2),cos(p.x*7.-time*.9))*.02;
        // the sky over the barrel: bright, with slow clouds
        float cl=smoothstep(.45,.80,n(q*1.7+vec2(time*.03,2.))*.65+n(q*3.9+5.)*.35); vec3 sky=mix(lin(vec3(.36,.62,.88)),lin(vec3(.70,.86,.96)),smoothstep(-.9,.9,q.y+.2*q.x)); sky=mix(sky,lin(vec3(1.,.95,.88)),cl*.75);
        vec3 c=mix(sky,lin(vec3(.10,.34,.42)),.10+.16*smoothstep(.5,1.,d)); c*=1.-.62*smoothstep(.80,1.02,d+.02*sin(time+p.x*6.)); c+=ring*.22*smoothstep(.72,1.,sin(d*26.-time*10.))*smoothstep(1.,.2,d); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n }` }));
  water.position.set(x, y, z); water.userData.painted = true; water.name = 'nl:barrelWater'; root.add(water);
  return { y, eye: [x + .02, y + 1.02, z + .50], aim: [x, y - .02, z - .02], splash(v = 1) { u.ring.value = v; }, update(dt) { u.time.value += dt; u.ring.value *= Math.exp(-dt * 1.5); } };
}
// ---------- the window beside him ----------
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export function colorWindow({ hero, model, sfx, done }) {
  const box = el('dialog', 'dayLook'), M = MODELS[formOf(hero).model]; box.setAttribute('aria-label', LOOKS.title); for (const t of ['pointerdown', 'mousedown', 'click', 'contextmenu', 'wheel']) box.addEventListener(t, e => e.stopPropagation());
  const show = () => model.setLook(lookOf(hero)), row = (title, list, now, pick) => { const s = el('div', 'daySw'); box.append(el('div', 'lbl', title), s); for (const [id, color, name] of list) { const b = el('button', id ? '' : 'own'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', title + ': ' + name); if (color) b.style.background = color; b.classList.toggle('on', (now || null) === id); b.onclick = () => { for (const x of s.children) x.classList.toggle('on', x === b); pick(id); sfx('uiOpen|turn', { volume: .35 }); show(); }; s.append(b); } };
  const hair = HAIR_COLORS.map((h, i) => [h, h, h ? 'color ' + i : 'as it is']), dyes = [[null, null, 'as it is'], ...ownedDyes(hero).map(d => [d, DYES[d].hex, DYES[d].name])]; box.append(el('h2', '', LOOKS.title), el('p', 'turn', LOOKS.turn)); row(LOOKS.hair, hair, hero.hair, v => { hero.hair = v; }); if (M?.hair2) row(M.hair2, hair, hero.hair2, v => { hero.hair2 = v; });
  const dye = hero.cosmetics.wardrobe.dye; for (const Z of DYE_ZONES) if (!Z.only || M?.[Z.only]) row(Z.name, dyes, dye[Z.id], v => setDye(hero, Z.id, v));
  const ok = el('button', 'dayGo', LOOKS.done); ok.type = 'button'; let shut = false; const close = () => { if (shut) return; shut = true; box.close?.(); box.remove(); done(); }; ok.onclick = close; box.addEventListener('cancel', e => { e.preventDefault(); close(); }); box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }); box.append(ok); document.body.append(box); box.show(); box.querySelector('button').focus({ preventScroll: true });          // not the last one: whoever presses twice would skip his colors
  return { box, close };
}
