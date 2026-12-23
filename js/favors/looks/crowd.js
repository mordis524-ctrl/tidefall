// The people of the street, by the dozen: one little figure drawn many times. Used by Nine (leaning on the ropes) and The Haul (leaning back).
//   const folk = strangers(K, 30); folk.show(true); folk.put(i, { x, z, y, face, lean, up }); folk.done()
import { hash, sculptGeo } from '../paint.js';
const CLOTH = ['#c8465a', '#3f8fa0', '#e0a040', '#7a62b8', '#5f9a5c', '#d8785a', '#4f6fb0', '#c9b494', '#b85a8c', '#e8d8b8'];
export function strangers(K, n, { hold = true } = {}) {
  const make = kind => sculptGeo(s => {
    s.lathe(['#a9a0a8', '#ffffff'], [0, 0, 0], [[0, .02], [.3, .02], [.31, .1], [.24, .55], [.2, .85], [.23, 1.05], [.13, 1.22]], [0, 0, 0], 1, 9); s.cyl('#8a7a70', [0, .8, 0], .205, .07, undefined, .205, 9);
    s.ball(['#e8b48c', '#ffd9b4'], [0, 1.4, .02], [.17, .19, .17], undefined, 1);
    if (kind === 0) { s.ball(['#5a3a2a', '#8a5a3c'], [0, 1.47, -.04], [.19, .17, .18], undefined, 1); s.ball('#6b4630', [0, 1.42, -.2], .09, undefined, 1); } else if (kind === 1) { s.cyl('#d9c9a0', [0, 1.5, 0], .33, .035, [-.12, 0, 0], .33, 14); s.ball('#e8dab4', [0, 1.55, -.01], [.18, .13, .18], undefined, 1); } else { s.ball(['#efe9e0', '#ffffff'], [0, 1.47, -.05], [.185, .15, .17], undefined, 1); s.ball('#efe9e0', [0, 1.3, .13], [.1, .09, .06], undefined, 1); }
    for (const x of [-1, 1]) { s.tube(['#d8d0d4', '#ffffff'], hold ? [[x * .2, 1.08, 0, .08], [x * .27, .94, .2, .075], [x * .1, .96, .42, .055]] : [[x * .2, 1.08, 0, .08], [x * .3, .9, .04, .075], [x * .27, .72, .1, .055]], 5, 3); s.ball('#ffd0a8', hold ? [x * .07, .97, .47] : [x * .26, .68, .12], .062, undefined, 0); s.ball('#4a3430', [x * .11, .05, .06], [.08, .06, .13], undefined, 0); }
  }).soft, kinds = [0, 1, 2].map(k => K.many(make(k), Math.ceil(n / 3), true, false)), feet = K.paint.blots(K.group, n); let any = false;
  for (let i = 0; i < n; i++) kinds[i % 3].mesh.setColorAt(Math.floor(i / 3), new K.T.Color(CLOTH[Math.floor(hash(i + 3) * CLOTH.length)]).lerp(new K.T.Color('#fff'), .12));
  return { n, show(on) { any = on; for (const k of kinds) k.show(on); }, put(i, o) { feet.set(i, o?.x || 0, o?.z || 0, o ? .5 * (o.scale ?? 1) : 0); kinds[i % 3].place(Math.floor(i / 3), p => { if (!o) { p.scale.setScalar(.0001); return; } const s = (o.scale ?? 1) * (1.02 + hash(i) * .26); p.rotation.order = 'YXZ'; p.position.set(o.x, o.y || 0, o.z); p.rotation.set(o.lean || 0, o.face || 0, o.side || 0); p.scale.set(s, s * (o.tall ?? 1), s); }); }, done() { for (const k of kinds) k.done(); feet.done(any); } };
}
