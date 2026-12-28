// "REPORT A PROBLEM": a window that writes down what a tester can't know (where, which hero, which computer, which errors) and copies it.
//   openReport({ why })      from the pause menu, Settings, or by itself when the picture dies (js/report/errorLog.js)
//   reportFacts(f)           the game hands over f() = [[name, text], ...] (js/game/start.js). Without it the window still works.
// It imports nothing of the game, so it opens even when the game never started. Words: js/data/report.js.
import { REPORT as W } from '../data/report.js';

let facts = null, box = null, ui = null, fps = 0, from = null;
export const reportFacts = f => { facts = f; };
export const reportOpen = () => !!box?.classList.contains('on');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const ago = t => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? s + ' s ago' : Math.round(s / 60) + ' min ago'; };

function computer() {
  const u = navigator.userAgent, os = /Windows/.test(u) ? 'Windows' : /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone or iPad' : /Mac/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'Chromebook' : 'Linux', b = u.match(/(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/g) || [];
  const last = b.find(x => /Edg|OPR|Firefox/.test(x)) || b[0] || '', name = { Edg: 'Edge', OPR: 'Opera', Version: 'Safari' }[last.split('/')[0]] || last.split('/')[0];
  return `${os}, ${name} ${last.split('/')[1] || ''}, screen ${innerWidth} x ${innerHeight}` + (devicePixelRatio !== 1 ? ` (x${+devicePixelRatio.toFixed(2)})` : '') + (navigator.hardwareConcurrency ? `, ${navigator.hardwareConcurrency} cores` : '');
}
export function reportText(said = '') {
  const E = globalThis.tfErrors || { list: [], since: Date.now() }; let own = [];
  try { own = facts?.() || []; } catch (e) { own = [['Game', 'could not say: ' + e.message]]; }
  const rows = [['What happened', said.trim() || '(nothing written)'], ['When', new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) + ', on this page for ' + Math.max(1, Math.round((Date.now() - E.since) / 60000)) + ' min'],
    ...(facts ? own : [['Game', 'did not start']]), ['Computer', computer()], ...(fps ? [['Speed right now', fps + ' FPS']] : []), ['Game from', new Date(document.lastModified).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })]];
  const errors = E.list.length ? E.list.map((e, i) => `${i + 1}. ${e.text}${e.where ? ' [' + e.where + ']' : ''}, ${e.times > 1 ? e.times + ' times, last ' : ''}${ago(e.last)}`).join('\n') : W.none;
  return document.title.toUpperCase() + ' PROBLEM REPORT\n' + rows.map(([a, b]) => a + ': ' + b).join('\n') + '\nErrors: ' + (E.list.length ? '\n' : '') + errors;
}

function build() {
  box = el('div', 'screen dim'); box.id = 'report'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'reportTitle');
  const panel = el('div', 'panel'), title = el('h2', '', W.title), text = el('p'), ask = el('label', 'lbl', W.ask), said = el('textarea'), more = el('details'), inside = el('pre'), say = el('p', 'rpSay'), row = el('div', 'row');
  const [copy, share, again, close] = ['copy', 'share', 'again', 'close'].map(k => { const b = el('button', k === 'copy' ? '' : 'alt', W[k]); b.type = 'button'; b.dataset.do = k; return b; });
  title.id = 'reportTitle'; said.id = 'reportSaid'; ask.htmlFor = 'reportSaid'; said.rows = 3; said.maxLength = 600; said.placeholder = W.hint; say.setAttribute('role', 'status'); inside.tabIndex = 0;
  more.append(el('summary', '', W.inside), inside); row.append(copy, share, again, close); panel.append(title, text, ask, said, more, say, row); box.append(panel); document.body.append(box);
  const fresh = () => { inside.textContent = reportText(said.value); };
  said.addEventListener('input', fresh); more.addEventListener('toggle', fresh);
  copy.onclick = async () => {
    fresh(); let ok = false; try { await navigator.clipboard.writeText(inside.textContent); ok = true; } catch { /* then by hand */ }
    if (!ok) { more.open = true; getSelection().selectAllChildren(inside); try { ok = document.execCommand('copy'); } catch { /* no */ } }
    say.textContent = ok ? W.copied : W.byHand;
  };
  share.onclick = () => { fresh(); navigator.share({ title: document.title, text: inside.textContent }).catch(() => {}); };
  again.onclick = () => location.reload(); close.onclick = closeReport;
  for (const t of ['pointerdown', 'mousedown', 'wheel']) box.addEventListener(t, e => e.stopPropagation());
  ui = { text, said, say, share, again, close, fresh, more };
}
export function closeReport() { if (!reportOpen()) return; box.classList.remove('on'); from?.focus?.({ preventScroll: true }); from = null; }
export function openReport({ why } = {}) {
  if (!box) build(); if (reportOpen()) return; from = document.activeElement;
  ui.text.textContent = W.why[why] || W.text; ui.say.textContent = ''; ui.more.open = false; ui.again.hidden = !why; ui.share.hidden = !(navigator.share && matchMedia('(pointer:coarse)').matches);
  ui.fresh(); box.classList.add('on'); ui.said.focus({ preventScroll: true });
  let n = 0, t0 = 0; const count = t => { if (!t0) t0 = t; else n++; if (t - t0 < 1000) requestAnimationFrame(count); else { fps = Math.round(n * 1000 / (t - t0)); if (reportOpen()) ui.fresh(); } }; requestAnimationFrame(count);
}
// The game's own keys rest while it is open, so writing "w" doesn't cast anything. Escape closes only this window.
addEventListener('keydown', e => { if (!reportOpen()) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); closeReport(); } }, true);
