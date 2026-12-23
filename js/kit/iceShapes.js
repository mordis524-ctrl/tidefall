// ICE PAINT: the pale shapes frozen under the Ice Caverns floor. Each one draws itself in white on a small canvas context, about one
// unit long and centred on (0, 0); js/kit/icePaint.js places, tints and softens them. Colors and places: js/data/icePaint.js.
const tau = Math.PI * 2;
const fill = (g, a, draw) => { g.globalAlpha = a; g.beginPath(); draw(); g.fill(); };
const line = (g, a, w, draw) => { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); draw(); g.stroke(); };

function koi(g, x, z, s, turn) {
  g.save(); g.translate(x, z); g.rotate(turn); g.scale(s, s);
  fill(g, .85, () => { g.moveTo(.42, 0); g.bezierCurveTo(.3, -.15, .02, -.15, -.24, -.02); g.bezierCurveTo(-.02, .1, .26, .14, .42, 0); });            // body
  fill(g, .6, () => { g.moveTo(-.2, -.02); g.bezierCurveTo(-.34, -.05, -.42, -.2, -.5, -.18); g.bezierCurveTo(-.45, -.06, -.45, .06, -.52, .16); g.bezierCurveTo(-.4, .15, -.32, .03, -.2, -.02); });   // tail
  for (const d of [-1, 1]) fill(g, .5, () => { g.moveTo(.2, d * .09); g.bezierCurveTo(.14, d * .24, .02, d * .27, -.02, d * .25); g.bezierCurveTo(.04, d * .16, .06, d * .1, .1, d * .08); });
  g.globalCompositeOperation = 'destination-out';
  fill(g, .5, () => g.arc(.31, -.045, .018, 0, tau));
  for (let i = 0; i < 4; i++) line(g, .3, .012, () => g.arc(.2 - i * .1, 0, .075, -1, 1));
  g.restore();
}

export const SHAPES = {
  koi(g) { koi(g, .08, -.18, .74, .5); koi(g, -.1, .2, .62, 3.5); },   // two, circling each other
  whale(g) {
    fill(g, .85, () => { g.moveTo(.5, .03); g.bezierCurveTo(.47, -.17, .16, -.2, -.06, -.12); g.bezierCurveTo(-.2, -.07, -.28, -.04, -.36, -.06);
      g.bezierCurveTo(-.42, -.12, -.47, -.2, -.54, -.2); g.bezierCurveTo(-.52, -.12, -.48, -.05, -.43, 0); g.bezierCurveTo(-.5, .04, -.54, .1, -.54, .17);
      g.bezierCurveTo(-.46, .15, -.4, .07, -.34, .02); g.bezierCurveTo(-.2, .06, -.08, .15, .12, .16); g.bezierCurveTo(.32, .17, .48, .14, .5, .03); });
    fill(g, .6, () => { g.moveTo(.2, .13); g.bezierCurveTo(.15, .26, .04, .32, -.06, .31); g.bezierCurveTo(.02, .24, .05, .18, .07, .13); });
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 5; i++) line(g, .4, .011, () => { g.moveTo(.47 - i * .012, .055 + i * .018); g.quadraticCurveTo(.3, .1 + i * .012, .12 + i * .02, .085 + i * .016); });
    line(g, .7, .012, () => g.arc(.33, .015, .024, .2, Math.PI - .2));   // asleep
    g.globalCompositeOperation = 'source-over';
    for (const [x, z, r] of [[.56, -.12, .018], [.6, -.2, .026], [.57, -.29, .015]]) line(g, .6, .009, () => g.arc(x, z, r, 0, tau));
  },
  nautilus(g) {
    const at = t => { const r = .43 * Math.exp(-t * .19); return [Math.cos(t) * r, Math.sin(t) * r]; };
    fill(g, .62, () => { g.moveTo(...at(0)); for (let t = 0; t < tau; t += .1) g.lineTo(...at(t)); const [x, z] = at(tau); g.lineTo(x, z); g.closePath(); });
    line(g, .95, .022, () => { g.moveTo(...at(0)); for (let t = 0; t < 14; t += .1) g.lineTo(...at(t)); });
    for (let t = .5; t < 11; t += .42) line(g, .75, .012, () => { const [a, b] = at(t), [c, d] = at(t + tau), m = at(t + .32), k = .62; g.moveTo(a, b); g.quadraticCurveTo(m[0] * k, m[1] * k, c, d); });
    for (let i = 0; i < 5; i++) line(g, .5, .02 - i * .002, () => { g.moveTo(.36 + i * .012, -.02 + i * .012); g.quadraticCurveTo(.47, .07 + i * .05, .4 + .04 * Math.sin(i * 2), .2 + i * .02); });
  },
  fern(g) {
    line(g, .9, .018, () => { g.moveTo(-.5, .12); g.quadraticCurveTo(0, .1, .44, -.16); });
    for (let i = 0; i < 13; i++) {
      const t = i / 12, x = -.42 + t * .84, z = .118 - .02 * t - .25 * t * t, l = .3 * Math.sin((t * .82 + .16) * Math.PI) + .03;
      for (const d of [-1, 1]) fill(g, .75, () => { const a = -.28 * t - .1 + d * 1.02, c = Math.cos(a), s = Math.sin(a); g.moveTo(x, z);
        g.quadraticCurveTo(x + c * l * .5 - s * .035, z + s * l * .5 + c * .035, x + c * l, z + s * l); g.quadraticCurveTo(x + c * l * .5 + s * .035, z + s * l * .5 - c * .035, x, z); });
    }
  },
  flake(g) {
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate(i * Math.PI / 3);
      line(g, .9, .022, () => { g.moveTo(.06, 0); g.lineTo(.46, 0); });
      for (const [u, l] of [[.18, .1], [.29, .13], [.39, .07]]) for (const d of [-1, 1]) line(g, .8, .016, () => { g.moveTo(u, 0); g.quadraticCurveTo(u + l * .3, d * l * .75, u + l * .85, d * l); });
      fill(g, .55, () => { g.moveTo(.05, 0); g.quadraticCurveTo(.13, .06, .2, 0); g.quadraticCurveTo(.13, -.06, .05, 0); });
      fill(g, .9, () => g.arc(.48, 0, .02, 0, tau));
      g.restore();
    }
    line(g, .8, .014, () => g.arc(0, 0, .05, 0, tau));
  },
  // a snow moth with folded-out wings (big and round, nothing like the blue butterfly)
  moth(g) {
    for (const d of [-1, 1]) {
      fill(g, .72, () => { g.moveTo(d * .02, -.1); g.bezierCurveTo(d * .16, -.36, d * .5, -.36, d * .48, -.14); g.bezierCurveTo(d * .46, .03, d * .18, .06, d * .02, .02); });
      fill(g, .56, () => { g.moveTo(d * .02, .0); g.bezierCurveTo(d * .2, .06, d * .38, .12, d * .32, .27); g.bezierCurveTo(d * .24, .38, d * .06, .24, d * .02, .08); });
      line(g, .8, .012, () => { g.moveTo(d * .015, -.2); g.quadraticCurveTo(d * .05, -.32, d * .13, -.36); });
      g.globalCompositeOperation = 'destination-out';
      line(g, .6, .016, () => g.arc(d * .31, -.17, .055, 0, tau)); line(g, .5, .013, () => g.arc(d * .2, .2, .034, 0, tau));
      for (const a of [.1, .45, .8]) line(g, .28, .009, () => { g.moveTo(d * .05, -.06); g.quadraticCurveTo(d * .2, -.16 + a * .06, d * .44, -.27 + a * .24); });
      g.globalCompositeOperation = 'source-over';
    }
    fill(g, .95, () => g.ellipse(0, -.02, .034, .19, 0, 0, tau));
  },
};
