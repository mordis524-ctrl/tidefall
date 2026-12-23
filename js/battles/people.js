// PET BATTLES: the two who stand behind their pets. The handler wears the same body and clothes as in the land; the hero is the player's own
// (the land lends it, js/battles/corner.js) or, on the test page, a borrowed one.
import * as T from 'three';
import { createPeople } from '../land/people.js';
import { needModel } from '../models.js';
import { PEOPLE, DRESS } from '../data/petHandlers.js';
import { berry } from './scenes.js';

const AT = [[-1.98, 0, -2.75], [1.86, 0, 3.35]], BASKET = [[-2.35, 0, -1.55], [2.62, 0, 3.42]];
function basket() {
  const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#8a5428'; x.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#d79a54' : '#b5753a'; x.fillRect(i * 16 + 1, j * 16 + 3, 15, 11); x.fillStyle = '#ffd99a66'; x.fillRect(i * 16 + 2, j * 16 + 4, 13, 3); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 1); const m = new T.MeshToonMaterial({ map: t, side: T.DoubleSide }), rim = new T.MeshToonMaterial({ color: '#e0a85e' }), cloth = new T.MeshToonMaterial({ color: '#f4e2d0' });
  const b = new T.Mesh(new T.LatheGeometry([[.02, 0], [.20, .01], [.25, .12], [.27, .26]].map(p => new T.Vector2(...p)), 18), m), r = new T.Mesh(new T.TorusGeometry(.27, .024, 7, 22).rotateX(Math.PI / 2), rim), h = new T.Mesh(new T.TorusGeometry(.25, .018, 6, 18, Math.PI), rim), s = new T.Mesh(new T.SphereGeometry(.245, 16, 8).scale(1, .32, 1), cloth); r.position.y = h.position.y = .26; s.position.y = .22; g.add(b, r, h, s); g.traverse(o => { o.castShadow = true; }); return g;
}
/** -> { head(), basket(side), update(dt), end() } */
export async function bringPeople(S, { handler = 'winnie', hero = null, standIn = null } = {}) {
  needModel('heroWarrior'); needModel('heroF'); const p = PEOPLE.find(q => q.id === handler), list = [{ ...p, at: [AT[1][0], AT[1][2]], face: Math.PI - .25, look: { ...p.look, scale: p.look.scale * .84 } }]; if (standIn) list.push({ id: 'standIn', at: [AT[0][0], AT[0][2]], face: .55, look: { model: standIn, scale: 1 } });
  const folk = createPeople({ scene: S.scene, people: list, dress: DRESS, near: 99 }), her = folk.list[0]; her.root.rotation.y = Math.PI - .25; let t = 0, joy = 0; const B = BASKET.map((q, s) => { const b = basket(); b.position.set(...q); b.rotation.y = s ? .6 : -.4; S.scene.add(b); for (let i = 0; i < 4; i++) { const o = berry(S); o.position.set((i % 2 - .5) * .17, .30, ((i >> 1) - .5) * .15); b.add(o); } return b; });
  let kept = null; if (hero) { kept = { parent: hero.parent, p: hero.position.clone(), r: hero.rotation.clone(), v: hero.visible }; hero.position.set(...AT[0]); hero.rotation.set(0, .55, 0); hero.visible = true; S.scene.add(hero); }
  return { basket: s => [BASKET[s][0], .34, BASKET[s][2]], head: () => [AT[1][0] - .1, 2.05, AT[1][2]], cheer() { joy = 1.1; },
    update(dt) { t += dt; joy = Math.max(0, joy - dt); folk.update(dt, 0, 0); her.root.position.y = joy > 0 ? Math.abs(Math.sin(t * 9)) * .09 : 0; if (hero) { hero.position.set(...AT[0]); hero.rotation.y = .55; } },
    end() { folk.dispose(); for (const b of B) b.removeFromParent(); if (hero) { kept.parent?.add(hero); hero.position.copy(kept.p); hero.rotation.copy(kept.r); hero.visible = kept.v; } } };
}
