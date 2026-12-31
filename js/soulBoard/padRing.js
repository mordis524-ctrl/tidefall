// THE RING on the soul board: with a controller the left stick moves it over the water like a pointer, X clicks what is under it.
// It only knows where things are. What a click does: js/soulBoard/index.js. Look: .sbRing in css/soulBoard.css.
//   const ring = createPadRing({ root, view, places, found })
//   places()    everything that can be clicked right now besides the souls: [{ key, el, at }]   at = the part the ring stops on
//   souls()     may souls be clicked (all souls), or not (up close)        found(key)   he moved it onto something: 's:nell', 'r:3', or null
//   ring.go(key)   glides there and stays with it until the stick moves (the cross, a new page)        ring.frame(dt, stick)        ring.hold(0 to 1)
const SPEED = 1400, SLOW = .42, GLIDE = 15, EDGE = [.17, .83, .24, .72];          // pixels a second on a 1920 screen, how much of it is left over something, how fast it glides, where the water starts to move along

export function createPadRing({ root, view, places, souls, found }) {
  const el = document.createElement('div'); el.className = 'sbRing'; el.hidden = true; el.innerHTML = '<i></i>'; root.append(el);
  let x = 0, y = 0, key = null, stay = false, held = -1, fresh = true;
  const box = e => { const a = e.getBoundingClientRect(), r = root.getBoundingClientRect(); return { x: a.left - r.left, y: a.top - r.top, w: a.width, h: a.height }; };
  function spot(k) { if (!k) return null; if (k[0] === 's') return view.list.get(k.slice(2)) ? view.ringOf(k.slice(2)) : null; const p = places().find(q => q.key === k); if (!p) return null; const b = box(p.at || p.el); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
  function under() { for (const p of places()) { const b = box(p.el); if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return p.key; } const s = souls() && view.pick(x, y); return s ? 's:' + s : null; }
  return {
    el, get on() { return !el.hidden; }, set on(v) { if (v === !el.hidden) return; el.hidden = !v; if (v) fresh = true; }, get key() { return key; }, get at() { return { x, y }; },
    go(k) { key = k; stay = true; },
    hold(v) { if (v !== held) { held = v; el.style.setProperty('--hold', v); } },
    frame(dt, stick) {
      if (el.hidden) return; const W = root.clientWidth, H = root.clientHeight, u = Math.min(W / 1920, H / 1080);
      if (stick?.far > 0) {
        stay = false; const v = SPEED * u * stick.far ** .7 * (key ? SLOW : 1) * dt; let nx = x + stick.x * v, ny = y + stick.y * v;          // x and y are already as long as the stick is pushed: together a soft start
        if (souls()) { const ox = stick.x > 0 ? Math.max(0, nx - EDGE[1] * W) : Math.min(0, nx - EDGE[0] * W), oy = stick.y > 0 ? Math.max(0, ny - EDGE[3] * H) : Math.min(0, ny - EDGE[2] * H), m = view.slide(ox, oy); nx -= m[0]; ny -= m[1]; }
        const rim = 40 * u; x = Math.max(rim, Math.min(W - rim, nx)); y = Math.max(rim, Math.min(H - rim, ny)); const now = under(); if (now !== key) { key = now; found(key); }
      } else if (key?.[0] === 's') stay = true;          // let go over a soul: it settles on it, also while the water still moves
      if (stay) { const p = spot(key); if (p) { const k = fresh ? 1 : 1 - Math.exp(-GLIDE * dt); x += (p.x - x) * k; y += (p.y - y) * k; fresh = false; } }
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.classList.toggle('over', !!key);
    },
  };
}
