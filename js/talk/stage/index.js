// BIG PEOPLE ON THE SCREEN WHILE SOMEBODY TALKS (switch `bigTalk`, a test; docs/NORTHLAND.md "The talking test"). One or two people stand there from the waist up, left and right, over one calm picture of the land. They only breathe, blink, look at
// each other and move their mouths to the voice. Whoever talks is bright and a bit bigger, the other one is dimmed. For any scene in any land, beside the window of js/talk/window.js (the words). Numbers, people and the rule who stands where: js/data/talkStage.js.
//   const big = createTalkStage({ renderer, scene });      big.need(['hero', 'minnow', 'wendell'])   behind the loading screen      big.ready()
//   big.open(lines, { left: 'hero', right: 'wendell' })              lines = [{ who, sound, mood, left, right }]: a line may put somebody else on a side from then on
//   big.line(i)      that line begins: who is bright, who has to come or go          big.voice(clock)   its recording is heard now: clock() = seconds of it so far, or null          big.hush()   nobody's mouth moves
//   big.close()      big.spot(who) = [x, y] of his face on the window, or null        big.update(dt)        big.who(id).like(body) = the same paint as that body, big.who(id).body = to put something on him
// Each side is drawn into a picture of its own first, with lights of its own (as many as the land has, so no paint is built twice), and laid over the finished picture after that. Nothing of it costs anything while nobody talks.
import * as THREE from 'three';
import { makeBody } from './bodies.js'; import { CAST, EASE, FRAME as F, LIGHT as L, LISTENS, PLACE, TALKS, VEIL, sidesOf } from '../../data/talkStage.js';
const RAD = Math.PI / 180, SIDES = ['left', 'right'], soft = k => k * k * (3 - 2 * k), toward = (a, b, dt, s) => a + (b - a) * (1 - Math.exp(-dt * 3.2 / s));

export function createTalkStage({ renderer, scene }) {
  let composer = null; import('../../game/view.js').then(m => { composer = m.composer; });          // the finished picture of the game: js/graphics/post.js calls `over` after it
  const people = {}, room = new THREE.Scene(), cam = new THREE.PerspectiveCamera(F.fov, F.wide, .2, 30), far = F.tall / 2 / Math.tan(F.fov / 2 * RAD); cam.position.set(0, F.low + F.tall / 2, far); cam.lookAt(0, F.low + F.tall / 2, 0); let lamps = null, key = null, fill = null;
  // ---------- two sides, each a picture, and the sheet they are laid on ----------
  const flat = new THREE.Scene(), eye = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10), card = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);          // card: its foot is its middle, so whoever gets bigger grows upward
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float side=smoothstep(.10,.5,abs(v.x-.5)); gl_FragColor=vec4(.02,.035,.09,k*(.45+.9*side)); }' })); veil.renderOrder = -5; veil.frustumCulled = false; flat.add(veil);
  const side = Object.fromEntries(SIDES.map(s => {
    const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType /* with bytes three.js gives the four samples another format than the picture, and nothing arrives */ }); rt.isXRRenderTarget = true; rt.texture.colorSpace = renderer.outputColorSpace;          // as in js/graphics/post.js: so everybody's paint is the one that is already built
    const U = { map: { value: rt.texture }, light: { value: 1 }, color: { value: 1 }, k: { value: 0 } }, m = new THREE.Mesh(card, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 v; uniform sampler2D map; uniform float light,color,k; void main(){ vec4 c=texture2D(map,v); float g=dot(c.rgb,vec3(.299,.587,.114)); c.rgb=mix(vec3(g)*vec3(.86,.94,1.14),c.rgb,color)*light; gl_FragColor=c*k; }' })); m.frustumCulled = false; flat.add(m);
    return [s, { s, rt, U, m, who: null, want: null, come: 0, bright: 0 }];
  })); rename(); function rename() { room.name = 'bigTalk'; flat.name = 'bigTalkSheet'; }

  let on = false, plan = [], lines = [], now = null, shade = 0, seen = false, warm = 0; const other = s => side[s === 'left' ? 'right' : 'left'], A = new THREE.Vector3(), Z = new THREE.Vector2(), C = new THREE.Color();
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
  const size = () => { renderer.getDrawingBufferSize(Z); const h = Math.max(4, Math.round(Z.y)), w = Math.round(h * F.wide); for (const s of SIDES) if (side[s].rt.height !== h) side[s].rt.setSize(w, h); };

  function paint(list) {          // everybody of `list` into his own picture
    const was = { rt: renderer.getRenderTarget(), a: renderer.getClearAlpha(), auto: renderer.autoClear, sh: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate }; renderer.getClearColor(C); const c = C.clone();
    try { renderer.autoClear = true; renderer.setClearColor(0, 0); for (const o of list) { const b = stand(o); if (!b) continue; for (const k in people) people[k].root.visible = people[k] === b; shine(o.s); renderer.shadowMap.autoUpdate = true; renderer.setRenderTarget(o.rt); renderer.render(room, cam); } }
    finally { renderer.setRenderTarget(was.rt); renderer.setClearColor(c, was.a); renderer.autoClear = was.auto; renderer.shadowMap.autoUpdate = was.sh; renderer.shadowMap.needsUpdate = was.need; }
  }
  function lay() {
    const W = innerWidth / innerHeight; eye.right = W; eye.updateProjectionMatrix(); veil.material.uniforms.k.value = shade * VEIL;
    for (const s of SIDES) { const o = side[s], d = s === 'left' ? -1 : 1, k = soft(Math.min(1, o.come)), q = LISTENS.size + (TALKS.size - LISTENS.size) * o.bright; o.m.visible = k > 0 && !!o.who; if (!o.m.visible) continue; const x = W < 1.5 ? .5 + (PLACE[s] - .5) * 1.12 : PLACE[s]; o.m.position.set(x * W + d * EASE.slide * (1 - k) * W, 0, 0); o.m.scale.set(F.wide * q, q, 1); o.m.renderOrder = o.bright > .5 ? 2 : 1; o.U.k.value = Math.min(1, k * 1.9); o.U.light.value = LISTENS.light + (TALKS.light - LISTENS.light) * o.bright; o.U.color.value = LISTENS.color + (TALKS.color - LISTENS.color) * o.bright; }
    const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); try { renderer.render(flat, eye); } finally { renderer.autoClear = auto; }
  }
  function over() { if (!on && !shade && !side.left.come && !side.right.come) return; light(); size(); paint(SIDES.map(s => side[s]).filter(o => o.who && o.come > 0)); lay(); }

  const me = {
    who: id => people[id], room, side, cam, get on() { return on; },
    need(ids) { for (const id of ids) if (!people[id]) { people[id] = makeBody(CAST[id]); people[id].root.visible = false; room.add(people[id].root); } },
    ready: () => !!composer && Object.values(people).every(b => b.ready()),
    // behind the loading screen: everybody once, unseen, so nothing is built when the talk begins. true = done
    warm() { if (seen) return true; if (!me.ready()) return false; composer.over = () => { light(); size(); const keep = SIDES.map(s => side[s].who); for (const id in people) { people[id].update(.016); side.left.who = id; paint([side.left]); } side.left.come = side.right.come = .0001; side.right.who = side.left.who; paint([side.right]); lay(); side.left.come = side.right.come = 0; SIDES.forEach((s, i) => { side[s].who = keep[i]; }); if (++warm > 1) { seen = true; composer.over = over; } }; return false; },
    open(list, start) { lines = list; plan = sidesOf(list, start); on = true; now = null; composer.over = over; document.documentElement.classList.add('bigTalk'); for (const s of SIDES) { const o = side[s]; o.who = plan[0]?.[s] || null; o.want = o.who; o.come = 0; o.bright = 0; } for (const k in people) { people[k].mood = 'calm'; people[k].hush(); } },
    line(i) { now = lines[i] || null; for (const s of SIDES) side[s].want = plan[i]?.[s] || null; me.hush(); if (now?.mood && people[now.who]) people[now.who].mood = now.mood; },
    voice(clock = null) { if (now) people[now.who]?.say(now.sound, clock); }, hush() { for (const k in people) people[k].hush(); },
    close() { on = false; document.documentElement.classList.remove('bigTalk'); now = null; me.hush(); for (const s of SIDES) side[s].want = null; }, drop() { me.close(); shade = 0; for (const s of SIDES) { side[s].come = 0; side[s].who = null; } },
    spot(id) { for (const s of SIDES) { const o = side[s]; if (o.who !== id && o.want !== id) continue; const W = innerWidth / innerHeight, x = W < 1.5 ? .5 + (PLACE[s] - .5) * 1.12 : PLACE[s]; return [x * innerWidth, innerHeight * .32]; } return null; },
    update(dt) {
      shade = on ? Math.min(1, shade + dt / .5) : Math.max(0, shade - dt / .3); if (!on && !shade && !side.left.come && !side.right.come) return;
      for (const s of SIDES) { const o = side[s]; if (o.who !== o.want) { o.come = Math.max(0, o.come - dt / EASE.go); if (!o.come) { o.who = o.want; o.bright = now && o.who === now.who ? .6 : 0; } } else if (o.who) o.come = Math.min(1, o.come + dt / EASE.come); o.bright = toward(o.bright, now && o.want === now.who && o.who === o.want ? 1 : 0, dt, EASE.bright); if (o.who) people[o.who]?.update(dt); }
    },
  };
  return me;
}
