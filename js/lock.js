// THE LOCK (the owner, Dec 23, 11:05 am): while so much is being built, the live game asks for a password before anything loads.
// Only the password's fingerprint is in this public repo. It keeps visitors and friends out, not somebody who reads the code.
// On your own machine (localhost, 127.0.0.1) and in tests it is always open. A browser that knew the word once is remembered.
//   LOCKED = false     opens the game for everybody again
//   ?pass=the+word     the word can also be in the link
//   a Redmoon test link (js/land/gate.js) opens this door too
//   a new password: node -e "import('./js/lock.js').then(m=>console.log(m.fingerprint(m.plain('new word'))))" and put it in MARK
export const LOCKED = true;
const MARK = '1i3vkxmiwbl', KEEP = 'tf_door_word';
const host = globalThis.location?.hostname ?? 'localhost', params = new URLSearchParams(globalThis.location?.search || '');

export const home = ['localhost', '127.0.0.1', '[::1]', ''].includes(host);
export const plain = text => String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '');   // spaces, dashes and capitals don't matter
export function fingerprint(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
// true when `word` (or the one this browser remembers) fits; a word that fits is remembered
export function knows(word, mark, keep) {
  const fits = w => !!w && fingerprint(plain(w)) === mark;
  try { if (fits(word)) { localStorage.setItem(keep, plain(word)); return true; } return fits(localStorage.getItem(keep)); } catch { return fits(word); }
}

// Waits here until somebody may come in.
export async function door() {
  if (!LOCKED || home || knows(params.get('pass'), MARK, KEEP) || (await import('./land/gate.js')).knowsKey()) return;
  const load = document.getElementById('load'), box = document.createElement('div'); if (load) load.hidden = true; box.id = 'door';
  box.innerHTML = `<style>
#door{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;overflow:auto;color:#eafcff;font:18px/1.5 Nunito,system-ui,sans-serif;
 background:radial-gradient(circle at 78% 20%,#ffe9b8 0 34px,#ffd98a55 36px,#0000 150px),radial-gradient(120% 60% at 50% 112%,#2fa7a0 0,#0000 70%),linear-gradient(#141a44,#2b2a6e 45%,#1c5a78 78%,#0f3650)}
#door form{width:min(420px,100%);text-align:center;padding:34px 26px 28px;border-radius:26px;background:linear-gradient(#123a5ce6,#0b2442e6);border:2px solid #7fe0cf;box-shadow:0 0 0 5px #0a1c36,0 18px 60px #050a1ecc,inset 0 1px 26px #7fe0cf33}
#door h1{margin:0;font:700 46px/1 Fraunces,Georgia,serif;color:#ffd98a;text-shadow:0 3px 0 #0a1c36}#door p{margin:14px 0 20px}
#door label{display:block;margin:0 0 6px;font-weight:700}#door input{width:100%;box-sizing:border-box;padding:13px 16px;border-radius:14px;border:2px solid #4d9fb0;background:#071a30;color:#fff;font:inherit;text-align:center}
#door input:focus-visible,#door button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}#door button{margin-top:14px;width:100%;padding:13px;border-radius:14px;border:2px solid #0a1c36;background:linear-gradient(#ffe6a6,#f0b445);color:#2a1a08;font:700 19px Nunito,system-ui,sans-serif;cursor:pointer}
#door output{display:block;min-height:1.5em;margin-top:12px;color:#ffc9a8}</style>
<form><h1>Tidefall</h1><p>We’re building something new, and it isn’t ready for visitors yet.</p><label for="doorWord">Password</label><input id="doorWord" type="text" autocomplete="off" autocapitalize="none" spellcheck="false"><button>Come in</button><output></output></form>`;
  document.body.append(box); const input = box.querySelector('input'), say = box.querySelector('output'); input.focus();
  await new Promise(done => box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (knows(input.value, MARK, KEEP)) done(); else { say.textContent = 'That’s not it. Try again?'; input.select(); } }));
  box.remove(); if (load) load.hidden = false;
}
