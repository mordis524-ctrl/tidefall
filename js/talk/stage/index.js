// BIG PEOPLE ON THE SCREEN WHILE SOMEBODY TALKS (switch `bigTalk`; docs/NORTHLAND.md "The talking test"). People stand there from the waist up, left and right, two on one side if somebody talks to both, over one calm picture of the land. They only breathe, blink, look at
// each other and move their mouths to the voice. Whoever talks is bright and a bit bigger, the other one is dimmed. For any scene in any land, beside the window of js/talk/window.js (the words). Numbers, people and the rule who stands where: js/data/talkStage.js.
//   const big = createTalkStage({ renderer, scene });      big.need(['hero', 'minnow', 'wendell'])   behind the loading screen      big.ready()
//   big.open(lines, { left: 'hero', right: 'wendell' })              lines = [{ who, sound, mood, left, right }]: a line may put somebody else on a side from then on. A side is one name or two: ['minnow', 'hero'] = the first nearer to the middle
//   big.line(i)      that line begins: who is bright, who has to come or go          big.voice(clock)   its recording is heard now: clock() = seconds of it so far, or null          big.hush()   nobody's mouth moves
//   big.mouth(f)     or the mouth is moved by f() -> [open 0..1, shape] | null          big.rest()   everybody steps off the screen, the talk goes on; the next line() brings them back          big.perch(who | null)   Blue sits on that one's shoulder
//   Talks that run through the quests (js/quests/world.js): follow.js here does all of this by itself
//   big.close()      big.spot(who) = [x, y] of his face on the window, or null        big.update(dt)        big.who(id).like(body) = the same paint as that body, big.who(id).body = to put something on him
// Each side is drawn into a picture of its own first, with lights of its own (as many as the land has, so no paint is built twice), and laid over the finished picture after that. Nothing of it costs anything while nobody talks.
import * as THREE from 'three';
import { frameTime } from '../../graphics/frameTime.js'; import { makeBody } from './bodies.js'; import { makeButterfly } from '../../fx/butterflyLook.js'; import { CAST, EASE, FRAME as F, LIGHT as L, LISTENS, PAIR, PERCH, PLACE, TALKS, VEIL, sidesOf } from '../../data/talkStage.js';
const RAD = Math.PI / 180, SIDES = ['left', 'right'], soft = k => k * k * (3 - 2 * k), toward = (a, b, dt, s) => a + (b - a) * (1 - Math.exp(-dt * 3.2 / s));

// One stage for the whole land: day one, two and three ask for it one after the other and get the same one, so nobody's big body is made twice
let shared = null;
export function createTalkStage(o) { if (shared?.scene !== o.scene) shared = { scene: o.scene, stage: make(o) }; return shared.stage; }
function make({ renderer, scene }) {
  let composer = null; import('../../game/view.js').then(m => { composer = m.composer; });          // the finished picture of the game: js/graphics/post.js calls `over` after it
  const people = {}, room = new THREE.Scene(), cam = new THREE.PerspectiveCamera(F.fov, F.wide, .2, 30), far = F.tall / 2 / Math.tan(F.fov / 2 * RAD); cam.position.set(0, F.low + F.tall / 2, far); cam.lookAt(0, F.low + F.tall / 2, 0); let lamps = null, key = null, fill = null;
  // ---------- two sides, each a picture, and the sheet they are laid on ----------
  const flat = new THREE.Scene(), eye = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10), card = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);          // card: its foot is its middle, so whoever gets bigger grows upward
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float side=smoothstep(.10,.5,abs(v.x-.5)); gl_FragColor=vec4(.02,.035,.09,k*(.45+.9*side)); }' })); veil.renderOrder = -5; veil.frustumCulled = false; flat.add(veil);
  // one card for each person who is on the screen: who, his side, his place there (0 = nearer to the middle), how far he has come, how bright he is, where he stands now. A card that is free goes to the next one
  const cards = [], seat = () => {
    let o = cards.find(o => !o.who); if (o) return o; const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType /* with bytes three.js gives the four samples another format than the picture, and nothing arrives */ }); rt.isXRRenderTarget = true; rt.texture.colorSpace = renderer.outputColorSpace;          // as in js/graphics/post.js: so everybody's paint is the one that is already built
    const U = { map: { value: rt.texture }, light: { value: 1 }, color: { value: 1 }, k: { value: 0 } }, m = new THREE.Mesh(card, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 v; uniform sampler2D map; uniform float light,color,k; void main(){ vec4 c=texture2D(map,v); float g=dot(c.rgb,vec3(.299,.587,.114)); c.rgb=mix(vec3(g)*vec3(.86,.94,1.14),c.rgb,color)*light; gl_FragColor=c*k; }' })); m.frustumCulled = false; flat.add(m);
    o = { rt, U, m, who: null, want: null, s: 'left', i: 0, x: 0, come: 0, bright: 0 }; cards.push(o); return o;
  }; rename(); function rename() { room.name = 'bigTalk'; flat.name = 'bigTalkSheet'; }
  const cardOf = who => cards.find(o => o.who === who), placeOf = w => { const n = w.n > 1, x = n ? PAIR[w.s][w.i] : PLACE[w.s], W = innerWidth / innerHeight; return W < 1.5 && !n ? .5 + (x - .5) * 1.12 : x; };
  // who has to be there, from one line's { left: [..], right: [..] }
  function want(p) {
    for (const o of cards) o.want = null; if (!p) return;
    for (const s of SIDES) p[s].forEach((who, i) => { if (!people[who]) return; let o = cardOf(who); if (!o) { o = seat(); o.who = who; o.come = 0; o.bright = 0; } o.want = { s, i, n: p[s].length }; if (!o.come) { o.s = s; o.i = i; o.x = placeOf(o.want); } });
  }

  let moved = -1, on = false, plan = [], lines = [], now = null, shade = 0, seen = false, warm = 0; const A = new THREE.Vector3(), Z = new THREE.Vector2(), C = new THREE.Color();
  // as many lights of every kind as the land has: then the paint of these people is the one they already wear out there
  function light() {
    const all = []; scene.traverseVisible(o => { if (o.isLight) all.push(o); }); const id = all.map(o => o.type + o.castShadow).join(); if (lamps?.id === id) return; if (lamps) for (const o of lamps.list) { o.shadow?.dispose?.(); o.removeFromParent(); } key = fill = null;
    const list = all.map(o => { const c = new o.constructor(); c.intensity = 0; if (o.isDirectionalLight && (!key || o.castShadow && !key.castShadow)) key = c; if (o.isHemisphereLight) fill ??= c; c.castShadow = o.castShadow; if (o.castShadow && o.isDirectionalLight) { c.shadow.mapSize.set(1024, 1024); Object.assign(c.shadow.camera, { left: -.8, right: .8, top: .8, bottom: -.8, near: .1, far: 6 }); c.shadow.bias = -.0012; c.shadow.normalBias = .012; c.shadow.radius = 3; } room.add(c); if (c.target) room.add(c.target); return c; });
    lamps = { id, list, sun: all.find(o => o.isDirectionalLight && o.castShadow) || all.find(o => o.isDirectionalLight), sky: all.find(o => o.isHemisphereLight) }; if (scene.fog) { room.fog = scene.fog.clone(); if (room.fog.isFog) { room.fog.near = 1e5; room.fog.far = 2e5; } else room.fog.density = 0; }
  }
  const white = new THREE.Color('#fff4e6'), cool = new THREE.Color('#aab4dc');
  function shine(s) {          // the key light comes from between the two
    const d = s === 'left' ? 1 : -1; if (key) { key.color.copy(white); if (lamps.sun) key.color.lerp(C.copy(lamps.sun.color), L.mix); key.intensity = L.key; key.position.set(L.from[0] * d, F.low + F.tall / 2 + L.from[1], L.from[2]); key.target.position.set(0, F.low + F.tall / 2, 0); key.target.updateMatrixWorld(); }
    if (fill) { fill.color.copy(cool).lerp(white, .5); fill.groundColor.copy(cool).multiplyScalar(.7); if (lamps.sky) { fill.color.lerp(C.copy(lamps.sky.color), L.sky); fill.groundColor.lerp(C.copy(lamps.sky.groundColor), L.sky * .6); } fill.intensity = L.fill; }
  }
  function stand(o) { const b = people[o.who], D = CAST[o.who], d = o.s === 'left' ? 1 : -1; if (!b) return null; b.root.rotation.y = D.turn * RAD * d; b.root.position.set(0, D.up, 0); b.look = A.set(d * 1.5, 1.52, .75).clone(); return b; }
  const size = () => { renderer.getDrawingBufferSize(Z); const h = Math.max(4, Math.round(Z.y)), w = Math.round(h * F.wide); for (const o of cards) if (o.who && o.rt.height !== h) o.rt.setSize(w, h); };

  function paint(list) {          // everybody of `list` into his own picture
    const was = { rt: renderer.getRenderTarget(), a: renderer.getClearAlpha(), auto: renderer.autoClear, sh: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate }; renderer.getClearColor(C); const c = C.clone();
    try { renderer.autoClear = true; renderer.setClearColor(0, 0); for (const o of list) { const b = stand(o); if (!b) continue; for (const k in people) people[k].root.visible = people[k] === b; settle(o.who); shine(o.s); renderer.shadowMap.autoUpdate = true; renderer.setRenderTarget(o.rt); renderer.render(room, cam); } }
    finally { renderer.setRenderTarget(was.rt); renderer.setClearColor(c, was.a); renderer.autoClear = was.auto; renderer.shadowMap.autoUpdate = was.sh; renderer.shadowMap.needsUpdate = was.need; }
  }
  function lay() {
    const W = innerWidth / innerHeight; eye.right = W; eye.updateProjectionMatrix(); veil.material.uniforms.k.value = shade * VEIL;
    for (const o of cards) {
      const d = o.s === 'left' ? -1 : 1, k = soft(Math.min(1, o.come)), q = LISTENS.size + (TALKS.size - LISTENS.size) * o.bright; o.m.visible = k > 0 && !!o.who; if (!o.m.visible) continue;
      o.m.position.set(o.x * W + d * EASE.slide * (1 - k) * W, 0, 0); o.m.scale.set(F.wide * q, q, 1); o.m.renderOrder = 3 - o.i; o.U.k.value = Math.min(1, k * 1.9); o.U.light.value = LISTENS.light + (TALKS.light - LISTENS.light) * o.bright; o.U.color.value = LISTENS.color + (TALKS.color - LISTENS.color) * o.bright;
    }
    const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); try { renderer.render(flat, eye); } finally { renderer.autoClear = auto; }
  }
  function over() { if (idle()) return; light(); size(); paint(cards.filter(o => o.who && o.come > 0)); lay(); }
  const idle = () => !on && !shade && !cards.some(o => o.come);

  // ---------- Blue, on somebody's shoulder ----------
  let fly = null, sits = null, beat = 0; const Q = new THREE.Quaternion();
  function settle(who) { if (!fly) return; fly.root.visible = who === sits; if (!fly.root.visible) return; const o = cardOf(who), b = people[who], side = (o?.s || 'left') === 'left' ? 'Right' : 'Left'; b.shoulder ??= {}; b.shoulder[side] ??= (() => { let f = null; b.body.traverse(x => { if (!f && x.isBone && x.name.replace(/^mixamorig:?/, '') === side + 'Arm') f = x; }); return f; })(); if (!b.shoulder[side]) { fly.root.visible = false; return; } b.root.updateMatrixWorld(true); b.shoulder[side].getWorldPosition(fly.root.position); fly.root.position.y += PERCH.up; fly.root.position.z += PERCH.out; fly.root.position.x += PERCH.in * (side === 'Right' ? 1 : -1); fly.root.rotation.set(PERCH.tip, 0, PERCH.lean * (side === 'Right' ? 1 : -1)); fly.root.updateMatrixWorld(true); }

  const preps = [];
  const me = {
    prep(f) { preps.push(f); seen = false; warm = 0; },          // f(true) before everybody is drawn behind the loading screen, f(false) after it: what somebody gets on his body only later
    cast(id, def) { CAST[id] = def; },          // somebody of a town: townsman(person) in js/data/talkStage.js
    who: id => people[id], room, cards, cam, get on() { return on; }, has: id => !!people[id],
    need(ids) { for (const id of ids) if (CAST[id] && !people[id]) { people[id] = makeBody(CAST[id]); people[id].root.visible = false; room.add(people[id].root); seen = false; warm = 0; } },
    perch(who) { sits = who; if (who && !fly) { fly = makeButterfly(PERCH.look); fly.root.visible = false; room.add(fly.root); } },
    ready: () => !!composer && Object.values(people).every(b => b.ready()),
    // behind the loading screen: everybody once, unseen, so nothing is built when the talk begins. true = done
    warm() {
      if (seen) return true; if (!me.ready()) return false; for (const f of preps) f(true);
      composer.over = () => { light(); const o = seat(), was = sits; for (const s of SIDES) for (const id in people) { people[id].update(.016); o.who = id; o.s = s; if (fly) sits = id; size(); paint([o]); } o.come = .0001; lay(); o.come = 0; o.who = null; sits = was; if (++warm > 1) { seen = true; composer.over = over; for (const f of preps.splice(0)) f(false); } }; return false;
    },
    // at = the line it begins with. Whoever is on the screen already stays there
    open(list, start, at = 0) { lines = list; plan = sidesOf(list, start); now = null; sits = null; show(at); for (const k in people) { people[k].mood = 'calm'; people[k].hush(); } },
    line(i) { now = lines[i] || null; show(i); me.hush(); if (now?.moods) for (const k in now.moods) if (people[k]) people[k].mood = now.moods[k] || 'calm'; if (now?.mood && people[now.who]) people[now.who].mood = now.mood; if (now?.blue !== undefined) me.perch(now.blue); },
    voice(clock = null) { if (now) people[now.who]?.say(now.sound, clock); }, mouth(f) { if (now) people[now.who]?.say(f); }, hush() { for (const k in people) people[k].hush(); },
    rest() { on = false; now = null; document.documentElement.classList.remove('bigTalk'); me.hush(); want(null); },
    close() { me.rest(); }, drop() { me.rest(); shade = 0; sits = null; for (const o of cards) { o.come = 0; o.who = null; } },
    spot(id) { const o = cardOf(id); return o?.want ? [placeOf(o.want) * innerWidth, innerHeight * .32] : null; },
    update(dt) {          // several may share it: it moves once in each picture
      if (moved === frameTime.now) return; moved = frameTime.now; shade = on ? Math.min(1, shade + dt / .5) : Math.max(0, shade - dt / .3); if (idle()) return; if (fly && sits) { beat += dt; fly.update(dt, { flap: .16 + .25 * Math.max(0, Math.sin(beat * .7)), open: .55 }); }
      for (const o of cards) {
        if (!o.who) continue; const w = o.want;
        if (!w || w.s !== o.s) { o.come = Math.max(0, o.come - dt / EASE.go); if (!o.come) { if (w) { o.s = w.s; o.i = w.i; o.x = placeOf(w); o.bright = 0; } else { o.who = null; continue; } } }
        else if (o.come || !cards.some(c => c !== o && c.who && c.come && c.s === o.s && (!c.want || c.want.s !== c.s))) {          // somebody leaves this side first: then it is his turn
          if (!o.come) o.bright = now && o.who === now.who ? .6 : 0; o.i = w.i; o.come = Math.min(1, o.come + dt / EASE.come); o.x = toward(o.x, placeOf(w), dt, PAIR.step);
        }
        o.bright = toward(o.bright, now && o.who === now.who && w ? 1 : 0, dt, EASE.bright); people[o.who]?.update(dt);
      }
    },
  };
  function show(i) { on = true; composer.over = over; document.documentElement.classList.add('bigTalk'); want(plan[i] || null); }
  return me;
}
