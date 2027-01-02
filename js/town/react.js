// PEOPLE REACT TO WHAT YOU DO, in any town: who says something to you looks at you (nobody turns only because you walk by), they wave, step out of your way, stop gossiping when you come near.
// Words: js/data/town/reactions.js (what you do in front of them), js/data/fame.js (what they have heard). Notes: docs/TOWNS.md.
//   const react = createReact({ G, st, player, town: 'hoist', bodies, bubbles, quests: () => quests, clock, manner, height(x, z), lift })
//   react.update(dt, quiet)      react.shout('streetUp')      react.tells(person) = a story about you they say when you talk to them
import { FUNNY, REACTIONS, SMALLTALK } from '../data/town/reactions.js';
import { cold, count, fill, fameOf, hear, known, linesFor, rankIn, rename, settleDeeds, CREW_WORDS } from '../fame/rules.js';
const pick = l => l[Math.floor(Math.random() * l.length)];
export function createReact({ G, st, player, town, people, bodies, bubbles, clock, lift, H, gossip = [], sfx, onNews }) {
  const P = player.position, rest = new Map(), used = new Map(), greeted = new Map(), order = [], seen = { x: P.x, z: P.z, air: 0, hp: 1, wet: 0, lvl: 0, weapon: null, still: 0, day: -1, turn: 0 }; let think = 0, all = 2, news = 1, talk = null, wait = 6, hero = null, speed = 0, named = null, fresh = [];
  const spotOf = b => () => { if (!b.root.visible || !b.body.visible) return null; return [b.root.position.x, 2.12 * (b.p.size || 1) + b.up + b.off[1] + (lift ? lift.raise(b.root.position.x, b.root.position.z) : 0), b.root.position.z]; };
  const far = b => Math.hypot(b.root.position.x - P.x, b.root.position.z - P.z), out = b => !b.p?.still /* she has something on her mind: no small talk (js/evershore/quests.js) */ && b.root.visible && b.body.visible && Math.abs(H.heightAt(b.root.position.x, b.root.position.z) - lift.heroY) < 3.2, level = () => hero ? rankIn(hero, town) : 0, grim = () => hero && cold(hero, town);
  // the line this person has for this. Their own manner first, never the same line twice in a row
  // Nobody talks about themselves like about somebody else (mute: deeds this person never brings up)
  const fitsIn = (b, x) => !(x.text ?? x).includes(b.p?.name ?? b.name) && !((b.p?.mute ?? b.mute) || []).includes(x.deed);
  function lineOf(list, b) {
    list = list.filter(l => fitsIn(b, l.t || l)); const own = list.filter(l => l.m === b.p.manner), any = b.p.manner === 'kid' ? [] : list.filter(l => typeof l === 'string'), pool = own.length && (Math.random() < .7 || !any.length) ? own.map(l => l.t) : any; const l = pool.filter(t => used.get(b.id) !== t); if (!l.length) return null; const t = pick(l); used.set(b.id, t); return t; }
  function speak(b, text, o = {}) { if (!text) return false; const ok = bubbles.say(b.id, fill(text, hero, town), spotOf(b), { mood: b.p.manner === 'sour' || grim() ? 'cold' : 'warm', ...o }); if (ok) { b.say(true); clearTimeout(b.quietT); b.quietT = setTimeout(() => b.say(false), 1500 + text.length * 45); } return ok; }
  function react(kind, o = {}) {
    const R = REACTIONS[kind], t = seen.t || 0; if (!R || (rest.get(kind) || 0) > t || !o.sure && Math.random() > R.chance) { if (R && (rest.get(kind) || 0) <= t) rest.set(kind, t + 4); return false; }
    const near = bodies.list.filter(b => out(b) && far(b) < (o.near || R.near) && !b.busyWith && (!o.not || !o.not.includes(b.id))).sort((a, b) => far(a) - far(b)); for (const b of near) { const text = lineOf(o.lines || R.lines, b); if (!text || !speak(b, text, { loud: o.loud })) continue; b.look(P.x, P.z, 2.8); if (o.gesture) b.gesture(o.gesture, 2.2); rest.set(kind, t + R.rest); all = 2.2; return b; } return false;
  }
  // ---------- news about you arrives ----------
  function gather() {
    settleDeeds(hero); const now = hear(hero, town); if (now.length) { fresh.push(...now); G.saveSoon = true; } const r = rename(hero, town); if (r) named = r.now; onNews?.(now, r);
  }
  // somebody who hasn't told you what they think of it yet: { who, id, text, once }
  function tells(p) {
    if (!hero || !p.manner || p.still) return null; const said = hero.story?.said || {}, l = linesFor(hero, town, p.manner).filter(x => fitsIn(p, x) && !said['fame.' + p.id + '.' + x.deed]); if (!l.length) return null; const big = l.sort((a, b) => b.size * (b.mood === 'dark' ? 1.4 : 1) + b.own * .5 - a.size * (a.mood === 'dark' ? 1.4 : 1) - a.own * .5 || b.t - a.t)[0], same = l.filter(x => x.deed === big.deed && x.own === big.own); return { who: p.id, id: 'fame.' + p.id + '.' + big.deed, once: true, text: fill(same[p.id.length % same.length].text, hero, town) };
  }
  // ---------- two who talk to each other ----------
  function chatter(dt, quiet) {
    if (talk) {
      const [a, b] = talk.two; talk.t -= dt; if (!out(a) || !out(b) || a.walking || b.walking || quiet) { talk = null; wait = 8; return; } a.look(b.root.position.x, b.root.position.z); b.look(a.root.position.x, a.root.position.z);
      if (Math.min(far(a), far(b)) < 3.1) { bubbles.hush(a.id); bubbles.hush(b.id); a.look(P.x, P.z, 4); b.look(P.x, P.z, 4); a.busyWith = b.busyWith = null; if (talk.about && Math.random() < .7) speak(b, pick(['Shh. Behind you.', 'Oh! Hey. We were just talking about nets.', 'Nothing. We weren’t saying anything.']), { loud: true }); talk = null; wait = 22; return; }          // they stop, and look at you
      if (talk.t > 0) return; const l = talk.lines.shift(); if (!l) { if (FUNNY.includes(talk.last?.[1]) && talk.two[1 - talk.last[0]].p.manner !== 'sour') talk.two[1 - talk.last[0]].gesture('laugh'); a.busyWith = b.busyWith = null; talk = null; wait = 9 + Math.random() * 8; return; } talk.last = l; speak(talk.two[l[0]], l[1], { loud: true }); talk.t = 2 + l[1].length * .055; return;
    }
    if ((wait -= dt) > 0 || quiet || bubbles.size) return; wait = 3; const list = bodies.list.filter(b => out(b) && !b.walking && far(b) > 4 && far(b) < 17 && b.p.manner && b.p.manner !== 'kid'); for (const a of list) for (const b of list) { if (a === b || Math.hypot(a.root.position.x - b.root.position.x, a.root.position.z - b.root.position.z) > 3.4) continue; const say = about(a, b); if (say.lines.some(([who, t]) => !fitsIn(who ? b : a, t)) || say.about && [a, b].some(x => (x.p.mute || []).includes(say.about))) return; talk = { two: [a, b], t: 0, ...say }; a.busyWith = b.busyWith = talk; return; }
  }
  // half of the time they talk about you
  function about(a, b) {
    const deeds = hero ? known(hero, town).filter(d => d.home?.length) : [], own = gossip.filter(g => !g.when || g.fits?.(hero)); if (deeds.length && Math.random() < .6) { const d = pick(deeds.slice(-4)), l = linesFor(hero, town, a.p.manner).filter(x => x.deed === d.id); const crew = fill('{crew}', hero, town);
      const open = { gate: 'Were you up on the wall that night?', crabs: 'You see the pile of crabs out west?', thieves: 'The road’s clear. I walked it myself.', brasscap: 'You feel the ground go, the other day?', captain: 'Hank walked in the door. I saw it.', mistralune: 'The forest’s dark at night now.', orren: 'The gate. Somebody beat the GATE.', millTaken: 'Bev’s sail didn’t walk off by itself.', joanTold: 'Joan hasn’t opened the door in days.', joanKept: 'Dale’s nets are still hanging there.', fell: 'I heard they were dead again.' }[d.id]; if (open && l.length) return { about: d.id, lines: [[0, open], [1, d.mood === 'dark' ? 'I know. I don’t want to talk about it.' : `I know. That was ${crew}.`], [0, d.mood === 'dark' ? 'Somebody should.' : pick(['Quiet, not so loud. They’re around here somewhere.', 'My sister doesn’t believe me.', 'I’m going to be telling that one for a while.'])]] }; }
    return { about: null, lines: (own.length && Math.random() < .6 ? pick(own).lines : pick(SMALLTALK)).map(l => [...l]) };
  }
  // ---------- every frame ----------
  const me = {
    get level() { return level(); }, get cold() { return grim(); }, get named() { return named; }, react, speak, tells, gather, spotOf, forget() { talk = null; }, hold(s) { all = Math.max(all, s); bubbles.hush(); },
    meet(h) { hero = h; const f = fameOf(h), v = f.visits ??= {}, w = v[town] ||= { n: 0 }; seen.lvl = w.lvl || h.lvl; seen.weapon = w.weapon; seen.diedThen = w.died || 0; seen.gone = w.t ? (Date.now() - w.t) / 1000 : 0; w.n++; seen.first = true; me.note(); order.length = 0; if (seen.gone > 86400) order.push('back'); if ((f.counts.died || 0) > seen.diedThen && w.n > 1) order.unshift('risen'); if (h.lvl >= seen.lvl + 2) order.push('grown'); if (seen.weapon && h.eq?.weapon && h.eq.weapon.name !== seen.weapon) order.push('blade'); gather(); },
    note() { const f = fameOf(hero), w = f.visits[town]; w.t = Date.now(); w.lvl = hero.lvl; w.died = f.counts.died || 0; w.weapon = hero.eq?.weapon?.name || null; },
    update(dt, quiet, inside) {
      if (!hero) return; seen.t = (seen.t || 0) + dt; all -= dt; const dx = P.x - seen.x, dz = P.z - seen.z; speed += ((dt ? Math.hypot(dx, dz) / dt : 0) - speed) * Math.min(1, dt * 8); seen.x = P.x; seen.z = P.z; seen.still = speed < .3 ? seen.still + dt : 0; const air = lift.air ?? null, y = air ?? lift.heroY, ground = H.heightAt(P.x, P.z, lift.hero.under), high = y - ground;
      if ((news -= dt) < 0) { news = 3; gather(); }
      chatter(dt, quiet);
      // in the air, and where he lands
      if (air !== null) { seen.air += dt; seen.top = Math.max(seen.top ?? y, y); } else { if (seen.air > .1) { const deep = (seen.top ?? y) - y; if (ground < -.6 || (G.open?.jump.baths || 0) > (seen.baths || 0)) { seen.baths = G.open?.jump.baths || 0; seen.wet = 40; count(hero, 'harborJump'); if (!quiet) react('splash', { sure: true, loud: true }); } else if (!quiet && deep < 2.4) react('hop'); if (!quiet && lift.heroY > ground + .5) react('climb'); } seen.air = 0; seen.top = null; }
      if (ground < -.6) seen.wet = 40; else seen.wet = Math.max(0, seen.wet - dt);
      if ((think -= dt) > 0) return; think = .2; const L = level(), sour = grim(), reach = 4.5 + L * 1.6;
      let close = null; for (const b of bodies.list) { if (!out(b)) continue; const d = far(b); if (d < .95 && speed > 2.2 && !b.bumped) { b.bumped = 1; count(hero, 'bump'); if (!quiet && react('bump', { sure: true, loud: true })) b.gesture(b.p.child ? null : 'duck', .5); } else if (d > 1.7) b.bumped = 0; if (!b.busyWith) b.hold > 0 ? b.look(P.x, P.z, b.hold) : b.look(null) /* walking by is no reason to stare (the owner, Dec 30). Only who says something to you looks at you */; if (d < reach && (!close || d < far(close))) close = b; }
      if (quiet || all > 0) return;
      // a town that just found a name for you says it out loud, and the closest ones wave
      if (named && !inside && !sour) { const n = named, l = bodies.list.filter(b => out(b) && far(b) < 13 && !b.p.child).sort((a, b) => far(a) - far(b)); if (l.length) { named = null; speak(l[0], pick(CREW_WORDS.named).replaceAll('{crew}', n), { loud: true }); l.slice(0, 4).forEach((b, i) => { b.look(P.x, P.z, 3.4); setTimeout(() => b.gesture(i % 2 ? 'cheer' : 'wave', 2.4), 200 + i * 350); }); all = 5; return; } }
      if (order.length && react(order[0], { sure: true })) { order.shift(); return; }
      if (st.hp < st.maxHp * .35 && react('hurt', { sure: true })) return; if (seen.wet > 0 && ground > 0 && react('wet', { sure: true })) return; if (speed > 7.5 && react('rush')) return; if (seen.still > 9 && close && far(close) < 2.4 && react('stare', { sure: true })) { seen.still = -20; return; } if (inside && react('inHouse')) return; if (clock?.night() && !inside && react('late')) return;
      // something about you they haven't said in passing yet, or just hello
      if (!close || far(close) > 5 || (greeted.get(close.id) || 0) > seen.t) return; greeted.set(close.id, seen.t + 75 + Math.random() * 60);
      if (sour && close.p.manner !== 'kid') { react('away'); return; } const l = linesFor(hero, town, close.p.manner).filter(x => fitsIn(close, x) && x.text.length < 95 && !close.told?.has(x.id)); if (l.length && Math.random() < .55) { const x = pick(l); (close.told ??= new Set()).add(x.id); if (speak(close, x.text)) close.look(P.x, P.z, 2.8); all = 3; return; } const by = REACTIONS.hello.by; let text = null; for (let i = L; i >= 0 && !text; i--) if (i === L || Math.random() < .5) text = lineOf(by[i] || [], close); if (speak(close, text)) { close.look(P.x, P.z, 2.8); if (L > 0 && close.p.manner !== 'sour') close.gesture('wave', 1.6); all = 3; }
    },
  };
  return me;
}
