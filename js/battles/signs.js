// The six personalities as signs: one shape each, the same on the mat, on the buttons and beside the names. 100 x 100, the middle is 50, 50.
import { PERSONALITIES } from '../data/petBattles.js';
export const SHAPES = {
  star: 'M50 8Q54 8 57 15L65 33Q66 36 70 36L88 38Q98 40 90 48L77 60Q74 62 75 66L80 84Q82 94 72 89L54 79Q50 77 46 79L28 89Q18 94 20 84L25 66Q26 62 23 60L10 48Q2 40 12 38L30 36Q34 36 35 33L43 15Q46 8 50 8Z',
  moon: 'M60 10A42 42 0 1 0 90 66A35 35 0 0 1 60 10Z',
  eye: 'M6 50Q28 20 50 20Q72 20 94 50Q72 80 50 80Q28 80 6 50ZM50 32A18 18 0 1 0 50 68A18 18 0 1 0 50 32ZM50 41A9 9 0 1 1 50 59A9 9 0 1 1 50 41Z',
  mask: 'M8 32Q28 22 50 34Q72 22 92 32Q98 62 74 72Q58 76 50 58Q42 76 26 72Q2 62 8 32ZM22 44Q32 38 41 50Q30 58 22 44ZM78 44Q68 38 59 50Q70 58 78 44Z',
  heart: 'M50 90C-6 48 6 12 30 12C42 12 48 20 50 27C52 20 58 12 70 12C94 12 106 48 50 90Z',
  cloud: 'M26 78C2 78 2 48 22 46C20 24 48 16 56 32C74 24 88 40 82 52C100 56 96 78 78 78Z',
};
export const signSvg = (p, size = 26) => { const P = PERSONALITIES[p]; return `<svg class="pbSign" viewBox="-14 -14 128 128" width="${size}" height="${size}" role="img" aria-label="${P.name}"><circle cx="50" cy="50" r="60" fill="${P.color}" stroke="#07122e" stroke-width="8"/><path d="${SHAPES[P.shape]}" fill="#fffdf2" fill-rule="evenodd" stroke="#07122e" stroke-width="5" stroke-linejoin="round" transform="translate(12 12) scale(.76)"/></svg>`; };
// for canvases: draws the sign in a circle of radius r around x, y
export function drawSign(g, p, x, y, r, turn = 0) {
  const P = PERSONALITIES[p]; g.save(); g.translate(x, y); g.rotate(turn); g.scale(r / 60, r / 60); g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fillStyle = P.color; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a1636'; g.stroke();
  const q = g.createLinearGradient(0, -60, 0, 60); q.addColorStop(0, '#ffffff66'); q.addColorStop(.5, '#ffffff00'); q.addColorStop(1, '#00000033'); g.fillStyle = q; g.fill(); g.scale(.78, .78); g.translate(-50, -50); const s = new Path2D(SHAPES[P.shape]); g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(s); g.fillStyle = '#fff8e6'; g.fill(s, 'evenodd'); g.restore();
}

// What a pet is in the mood for, as the picture in its thought bubble: [words, drawing in 100 x 100, color]
export const MOODS = {
  hit: ['A big hit', '<path d="M50 4L60 30L88 18L74 45L98 58L70 64L76 94L50 76L24 94L30 64L2 58L26 45L12 18L40 30Z" fill="#ff7a4a"/><path d="M50 28L56 43L72 38L63 52L76 60L60 62L62 78L50 68L38 78L40 62L24 60L37 52L28 38L44 43Z" fill="#ffe28a" stroke="none"/>'],
  guard: ['A shield', '<path d="M8 56C8 28 28 14 50 14C72 14 92 28 92 56C78 48 66 48 57 56C54 50 46 50 43 56C34 48 22 48 8 56Z" fill="#c98a4a"/><path d="M50 14V6M50 52V84C50 96 34 96 34 84" fill="none" stroke-width="9" stroke-linecap="round"/>'],
  care: ['Feeling better', '<path d="M50 90C-6 48 6 12 30 12C42 12 48 20 50 27C52 20 58 12 70 12C94 12 106 48 50 90Z" fill="#ff8ab8"/><path d="M42 32H58V44H70V60H58V72H42V60H30V44H42Z" fill="#fff6e8" stroke="none"/>'],
  prank: ['Mischief', '<circle cx="50" cy="46" r="38" fill="#ffd95a"/><path d="M30 34L44 40M70 34L56 40" fill="none" stroke-width="7" stroke-linecap="round"/><path d="M28 54Q50 70 72 54L68 60C70 90 44 92 44 66" fill="#ff6a8a"/><path d="M28 54Q50 68 72 54" fill="none" stroke-width="6" stroke-linecap="round"/>'],
  swap: ['Changing places', '<path d="M10 40C14 14 58 6 74 28L86 20L84 54L52 48L64 38C52 24 30 26 26 42Z" fill="#7fe0d0"/><path d="M90 60C86 86 42 94 26 72L14 80L16 46L48 52L36 62C48 76 70 74 74 58Z" fill="#ffc46a"/>'],
  snack: ['A snack', '<path d="M50 34C70 18 94 34 88 62C84 84 64 96 50 88C36 96 16 84 12 62C6 34 30 18 50 34Z" fill="#ef4a62"/><path d="M50 34C48 20 56 8 70 6C70 20 62 30 50 34Z" fill="#7cc84a"/>'],
  plan: ['Up to something', '<path d="M50 6C24 6 14 28 22 46C27 56 34 60 34 70H66C66 60 73 56 78 46C86 28 76 6 50 6Z" fill="#ffe27a"/><path d="M36 78H64M40 88H60" fill="none" stroke-width="8" stroke-linecap="round"/>'],
  wait: ['Nothing at all', '<circle cx="18" cy="52" r="12" fill="#cfd8f4"/><circle cx="50" cy="52" r="12" fill="#cfd8f4"/><circle cx="82" cy="52" r="12" fill="#cfd8f4"/>'],
  hug: ['A long hug', '<path d="M50 90C-6 48 6 12 30 12C42 12 48 20 50 27C52 20 58 12 70 12C94 12 106 48 50 90Z" fill="#ff8ab8"/><path d="M4 66C20 40 40 44 52 56M96 66C80 40 60 44 48 56" fill="none" stroke-width="10" stroke-linecap="round"/>'],
  peek: ['Watching you', '<path d="M6 50Q28 20 50 20Q72 20 94 50Q72 80 50 80Q28 80 6 50Z" fill="#fff6e8"/><circle cx="50" cy="50" r="19" fill="#ffc23a"/><circle cx="50" cy="50" r="8" fill="#07122e" stroke="none"/>'],
  grand: ['The big one', '<path d="M50 4L62 34L95 36L69 56L78 88L50 70L22 88L31 56L5 36L38 34Z" fill="#ffd23f"/><circle cx="50" cy="50" r="9" fill="#fffbe0" stroke="none"/>'],
};
export const moodSvg = (m, size = 44) => `<svg viewBox="-6 -6 112 112" width="${size}" height="${size}" aria-hidden="true"><g stroke="#07122e" stroke-width="6" stroke-linejoin="round">${MOODS[m][1]}</g></svg>`;
