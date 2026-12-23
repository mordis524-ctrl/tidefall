// THE CLASS MASTER: a robed elder in town (zone field `classMaster: [x, z]`, js/zones/applebellGreen.js). Walk up to
// talk (or Pause -> Class Master in town). Below level 20 they give a hint; at 20 the hero picks a branch, at 40 the
// branch evolves (js/looks/evolution.js), and later the branch can be switched for gold. Rendering and UI only;
// the rules are in js/looks/heroLooks.js.
//   createMasterNpc({ scene, pos, groundY, circles })   -> { update(dt, ready), near(player) }
//   renderClassMaster(box, hero, { town, gold, pick(branchId), evolve(), close() })
import * as THREE from 'three';
import { createPuppet } from './puppet.js';
import { LINE_RULES, lineOf, formOf, formAt } from '../data/classLines.js';
import { LINES } from '../data/lines/index.js';
import { speak } from '../talk/mumble.js';
import { heard, lineFor, say as sayLine } from '../story/facts.js';
import { nextStep, branchQuote } from './heroLooks.js';
import { drawIcon } from '../ui/icons.js';   // ICONS: the marker's sparkle

const MASTER_LOOK = { model: 'heroMRobe', hair: '#f2efe6', dye: { main: 'violet', trim: 'snow', metal: 'sunGold' }, weapon: 'moonstaff' };
const TALK_RADIUS = 1.9;
export const article = word => (/^[AEIOU]/i.test(word) ? 'an' : 'a');

// Sparkle (or "!" when the hero has a step waiting) and the name, drawn into one small canvas sprite. Bright sky blue with a
// thick dark navy outline so it reads on the warm, golden town (the old gold "!" blended in).
function markerTexture(ready) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 176;
  const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const glyph = (text, font, fill, glow, y) => {
    g.font = font;
    g.shadowColor = glow; g.shadowBlur = 22; g.lineWidth = 16; g.strokeStyle = '#0b1a3a'; g.strokeText(text, 128, y);   // soft glow + navy outline
    g.shadowBlur = 0; g.lineWidth = 7; g.strokeStyle = '#06112a'; g.strokeText(text, 128, y);
    g.fillStyle = fill; g.fillText(text, 128, y);
  };
  if (ready) glyph('!', '900 92px Georgia', '#3cb4ff', '#7fd4ff', 62);
  else drawIcon(g, 'sparkle', { x: 128, y: 62, size: 78, ink: '#a9dcff', halo: '#06112a', haloWidth: 12, glow: '#5aa8ff', glowBlur: 22, tint: 1 });
  g.font = '700 30px Georgia'; g.lineWidth = 6; g.strokeStyle = '#10142a'; g.strokeText('Class Master', 128, 146);
  g.fillStyle = '#fff6dc'; g.fillText('Class Master', 128, 146);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createMasterNpc({ scene, pos, groundY, circles }) {
  const [x, z] = pos, root = new THREE.Group();
  root.position.set(x, groundY(x, z), z); root.rotation.y = Math.atan2(-x, 8 - z) * .6;   // turned toward the plaza
  const body = createPuppet(MASTER_LOOK); body.root.scale.setScalar(1.04); root.add(body.root);
  const tex = [markerTexture(false), markerTexture(true)];
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex[0], transparent: true, depthWrite: false, toneMapped: false }));
  mark.scale.set(2.6, 1.7875, 1); mark.position.y = 3.05; root.add(mark);
  // a soft rune circle on the ground
  const rune = new THREE.Mesh(new THREE.RingGeometry(.75, .82, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    color: new THREE.Color(.4, .75, 1.35), transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending }));
  rune.position.y = .04; root.add(rune);
  scene.add(root);
  circles?.push({ x, z, r: .45 });
  let t = 0;
  return {
    root,
    update(dt, ready) {
      t += dt; body.update(dt);
      mark.material.map = tex[ready ? 1 : 0];
      mark.position.y = 3.05 + Math.sin(t * 2) * .07;
      mark.material.opacity = ready ? 1 : .9;
      rune.material.opacity = (ready ? .6 : .35) + .1 * Math.sin(t * 1.5);
      rune.rotation.y = t * .3;
    },
    near(p) { return Math.hypot(p.position.x - root.position.x, p.position.z - root.position.z) < TALK_RADIUS; },
  };
}

// The Class Master screen. The 3D hero stands in the middle (hero stage, framed by #cmFrame in index.html) and the two branch forms
// stand beside them (puppets placed by js/looks/looksGame.js). Cards under each side say what that path gives.
export function renderClassMaster(box, h, { town, pick, evolve }) {
  const line = lineOf(h.cls), form = formOf(h), step = nextStep(h), names = Object.values(line.branches).map(b => b.name);
  const say = {
    locked: `Come back when you are stronger. At level ${LINE_RULES.advanceLevel} your ${line.name} may walk the path of the ${names.join(' or the ')}.`,
    advance: `You have grown strong, ${h.name}. Choose your path: ${names.join(' or ')}. The first choice is free.`,
    wait: `Your path is set, ${form.title}. At level ${LINE_RULES.evolveLevel} I can awaken your true form. ${LINE_RULES.repickGold > 0 ? `You may also change paths for ${LINE_RULES.repickGold} gold.` : 'You may also change paths whenever you wish.'}`,
    evolve: `Your power has peaked, ${form.title}. Are you ready to evolve?`,
    final: `You have reached your final form. If your heart wants another path, ${LINE_RULES.repickGold > 0 ? `it costs ${LINE_RULES.repickGold} gold` : 'you need only ask'}.`,
  }[step];
  box.innerHTML = `<div class="cmTalk"><b>Class Master</b><p></p></div><div class="cmCards"></div>
    <button type="button" class="cmClose">${step === 'locked' ? 'Farewell' : 'Come back later'}</button>`;
  // STORY: now and then the Class Master has heard about something you did (js/data/lines/applebell.js), once each
  const news = town && lineFor(LINES, h, 'master', { zone: 'applebellGreen' });
  box.querySelector('.cmTalk p').textContent = news ? sayLine(news, h) + ' ' + say : say;
  if (news) heard(h, news);
  const talk = box.querySelector('.cmTalk p'), words = talk.textContent; talk.style.minHeight = '3em';
  speak(words, 'master', { onLetters: n => { talk.textContent = words.slice(0, n); } });
  const cards = box.querySelector('.cmCards');
  for (const [id, b] of Object.entries(line.branches)) {
    const mine = h.line.branch === id, q = branchQuote(h, id, town);
    const shows = sideForm(h, id);
    const card = document.createElement('div'); card.className = 'cmCard' + (mine ? ' on' : '');
    card.innerHTML = `<b></b><small></small><p class="blurb"></p>
      ${kitLine(shows)}
      <button type="button"></button>`;
    card.querySelector('b').textContent = shows.title;
    card.querySelector('small').textContent = `Lv ${LINE_RULES.advanceLevel} ${b.advanced.title} → Lv ${LINE_RULES.evolveLevel} ${b.evolved.title}`;
    card.querySelector('.blurb').textContent = b.blurb;
    const btn = card.querySelector('button');
    if (mine && step === 'evolve') { btn.textContent = `Evolve into ${b.evolved.title}`; btn.onclick = () => evolve(); btn.classList.add('go'); }
    else if (mine) { btn.textContent = 'Your path'; btn.disabled = true; }
    else if (step === 'locked') { btn.textContent = `Level ${LINE_RULES.advanceLevel}`; btn.disabled = true; }
    else if (!q) { btn.textContent = 'In town only'; btn.disabled = true; }
    else {
      btn.textContent = !q.free ? `Switch for ${q.cost} gold` : h.line.branch ? `Switch to the ${b.name} path` : `Become ${article(b.advanced.title)} ${b.advanced.title}`;
      btn.disabled = (h.gold || 0) < q.cost;
      if (q.free) btn.classList.add('go');
      btn.onclick = () => pick(id);
    }
    cards.append(card);
  }
}

// POLISH: only say what a path really changes; nothing is shown for parts that aren't designed yet.
function kitLine(f) {
  const bits = [];
  if (f.ultimate?.name) bits.push(`<span>New ultimate:</span> ${f.ultimate.name}`);
  if (f.kit) bits.push('<span>Skills:</span> changed by this path');
  return bits.length ? `<p class="kit">${bits.join('<br>')}</p>` : '';
}

// Which form a branch's side shows: your own branch shows its next form (evolved if you can evolve), the other
// branch shows the form you would switch to (same stage, at least advanced).
export function sideForm(h, branch) {
  const st = h.line.stage || 0;
  if (h.line.branch === branch) return formAt(h.cls, branch, nextStep(h) === 'evolve' ? 2 : Math.max(1, st));
  return formAt(h.cls, branch, Math.max(1, st));
}
