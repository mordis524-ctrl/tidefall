// Low-health warning: red pulse around the screen edges, a heartbeat, and a glowing potion button.
// Starts below LOW_HP of max health and gets stronger (and faster) the closer you are to dying.
import { sfx } from './audio.js';

const LOW_HP = .3;
const veil = document.getElementById('lowhp');
const potBtn = document.getElementById('aP');
let beatT = 0, phase = 0;

export function updLowHealth(st, dt) {
  const frac = st.maxHp > 0 ? st.hp / st.maxHp : 1;
  const danger = st.dead ? 0 : Math.max(0, Math.min(1, (LOW_HP - frac) / LOW_HP)); // 0 = fine, 1 = almost dead
  if (danger <= 0) {
    veil.style.opacity = 0; potBtn.classList.remove('urgent'); beatT = 0; return;
  }
  const bpm = 70 + danger * 60;             // heart speeds up as health drops
  const period = 60 / bpm;
  phase = (phase + dt / period) % 1;
  // Two quick thumps per beat, matching the heartbeat sound.
  const pulse = Math.max(Math.exp(-phase * 14), .7 * Math.exp(-Math.abs(phase - .22) * 14));
  veil.style.opacity = (.35 + .45 * danger) * (.55 + .45 * pulse);
  beatT -= dt;
  if (beatT <= 0) { sfx('heartbeat'); beatT = period; phase = 0; }
  potBtn.classList.toggle('urgent', st.pots > 0);
}
