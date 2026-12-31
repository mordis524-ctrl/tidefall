// THE SOUL BOARD, the symbols in its circles. In js/data/soulBoard.js every power and every upgrade names one: `icon`.
//   'splash'                a simple drawn one from this file: STAND-INS until the marble library is there (docs/SOUL_BOARD.md, "The symbols")
//   'marble/nightfall'      with a /: a finished picture, assets/icons/marble/nightfall.webp, glass and all
// They have no color of their own: `a` = the bright part, `b` = the darker one, `l` = a line. The soul's color comes from css/soulBoard.css.
const P = (d, c = 'a', t = '') => `<path class="${c}" d="${d}"${t ? ` transform="${t}"` : ''}/>`, O = (x, y, r, c = 'a') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`, at = (x, y, s, h, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${h}</g>`;
const drop = (x, y, s = 1, c = 'a') => at(x, y, s, P('M0 -9C5 -2 7 1 7 4A7 7 0 0 1 -7 4C-7 1 -5 -2 0 -9Z', c)), heart = (x, y, s = 1, c = 'a') => at(x, y, s, P('M0 10C-14 0 -11 -10 -5 -10C-2 -10 0 -8 0 -5C0 -8 2 -10 5 -10C11 -10 14 0 0 10Z', c));
const sword = (x, y, turn, s = 1) => at(x, y, s, P('M0 -28L4 -22L3.4 8L-3.4 8L-4 -22Z') + P('M0 -24L0 6', 'l') + P('M-10 8L10 8L10 12L-10 12Z', 'b') + P('M-2.4 12L2.4 12L2.4 22L-2.4 22Z', 'b') + O(0, 24, 3, 'b'), turn);
const star = (x, y, r = 12, c = 'a', turn = 0) => at(x, y, r / 10, P('M0 -10L2.7 -3.4L9.5 -3.1L4.2 1.2L5.9 8.1L0 4.3L-5.9 8.1L-4.2 1.2L-9.5 -3.1L-2.7 -3.4Z', c), turn), bell = (x, y, s = 1) => at(x, y, s, O(0, 15, 4, 'b') + P('M-16 12C-11 7 -12 -2 -10 -8C-8 -15 8 -15 10 -8C12 -2 11 7 16 12Z') + P('M-13 7L13 7', 'l') + O(0, -15, 3, 'b'));
const links = (x, y, turn, n, s = 1) => at(x, y, s, Array.from({ length: n }, (_, i) => `<ellipse class="n" cx="0" cy="${-i * 9}" rx="${i & 1 ? 2.4 : 5}" ry="6.4"/>`).join('') + P('M-7 4C-9 14 9 16 9 6L5 7C5 10 -3 10 -3 4Z'), turn), moon = (x, y, s = 1) => at(x, y, s, O(0, 0, 14) + O(-5, -4, 3, 'b') + O(5, 3, 4, 'b') + O(-4, 7, 2, 'b')), ribs = s => at(32, 32, s, P('M-2 -20L2 -20L2 18L-2 18Z') + [-14, -5, 4].map((v, i) => P(`M-2 ${v}C-16 ${v - 3} -${19 - i * 2} ${v + 6} -${13 - i * 2} ${v + 12}`, 'n') + P(`M2 ${v}C16 ${v - 3} ${19 - i * 2} ${v + 6} ${13 - i * 2} ${v + 12}`, 'n')).join(''));

const DRAWN = {
  // water: Nell
  splash: P('M9 46C15 37 17 29 13 18C22 24 25 32 26 37C28 27 29 18 32 9C35 18 36 27 38 37C39 32 42 24 51 18C47 29 49 37 55 46C46 56 18 56 9 46Z') + P('M20 47C26 51 38 51 44 47', 'l') + drop(22, 13, .5) + drop(43, 12, .5),
  splash_wide: P('M12 40C16 35 16 31 15 26C22 30 24 34 26 37C28 32 30 27 32 19C34 27 36 32 38 37C40 34 42 30 49 26C48 31 48 35 52 40C44 48 20 48 12 40Z') + P('M8 32C2 38 3 45 10 50', 'n') + P('M56 32C62 38 61 45 54 50', 'n') + P('M18 54C27 57 37 57 46 54', 'n'),
  splash_heavy: P('M15 57C23 50 24 40 22 29L42 29C40 40 41 50 49 57C40 61 24 61 15 57Z') + P('M29 36L28 50M36 36L37 50', 'l') + P('M20 25L17 14L27 5L41 7L47 17L42 27L30 30Z', 'b') + P('M27 5L31 15L20 25M31 15L47 17', 'l'),
  wave_heart: P('M5 53C5 26 20 9 40 11C54 12 60 24 55 33C52 25 44 22 38 26C28 32 31 47 59 53Z') + P('M12 48C13 31 22 19 36 17', 'l') + heart(45, 39, .95, 'h'),
  drop_heart: P('M32 5C44 20 52 29 52 40A20 20 0 0 1 12 40C12 29 20 20 32 5Z') + heart(32, 41, 1.15, 'h'),
  wave_teeth: P('M4 54C5 30 14 15 30 11L30 19L39 11L40 20L50 15L48 24L59 24L51 31L57 38L46 36C41 35 36 38 36 43C37 49 47 52 60 54Z') + P('M12 49C13 34 19 24 28 21', 'l'),
  wave_big: P('M3 59C1 28 15 5 40 5C55 6 63 19 57 32C54 22 46 18 39 22C28 29 32 50 61 59Z') + P('M9 54C9 30 18 14 35 11M18 55C18 37 23 25 31 20', 'l') + O(57, 38, 3) + O(49, 31, 2.4) + O(56, 47, 2),
  sword_wet: sword(33, 31, 40, 1.05) + P('M14 21C22 13 29 25 38 17C44 12 50 14 54 19', 'n') + drop(17, 38, .55) + drop(27, 52, .6) + drop(49, 45, .7),
  whirl: P('M58 25C56 9 28 4 13 16C0 28 10 46 28 46C43 46 48 33 39 26C31 20 20 25 23 33C25 38 32 37 33 33', 'n w') + P('M32 48L32 60M25 54L32 61L39 54', 'n'),
  // a bell and a chain: the Tollkeeper
  bell: bell(32, 32, 1.35) + P('M7 22C4 30 4 36 7 44M57 22C60 30 60 36 57 44', 'n'), bell_quick: bell(38, 32, 1.2) + P('M4 22L16 22M2 32L14 32M4 42L16 42', 'n'), bell_wide: bell(32, 32, .92) + P('M13 20C9 28 9 36 13 44M51 20C55 28 55 36 51 44M5 14C-1 26 -1 38 5 50M59 14C65 26 65 38 59 50', 'n'),
  chain: links(18, 46, 45, 5, 1.05), chain_three: links(12, 50, 10, 4, .9) + links(29, 50, 32, 4, .9) + links(47, 52, 52, 4, .9), slam: P('M25 5L39 5L39 28L49 28L32 45L15 28L25 28Z') + P('M6 52L20 48L27 56L36 48L44 56L58 50', 'n'),
  bell_drop: bell(32, 38, 1.2) + P('M20 4L20 13M32 2L32 11M44 4L44 13', 'n'), bell_twice: bell(22, 25, .95) + bell(43, 42, .95), bell_all: bell(32, 29, .95) + P('M10 40C0 52 64 52 54 40M4 46C-4 64 68 64 60 46', 'n'),
  // moon and stars: Mistralune
  sun: O(32, 32, 13) + Array.from({ length: 8 }, (_, i) => at(32, 32, 1, P('M-4 -18L0 -28L4 -18Z'), i * 45)).join(''), moon_full: at(32, 32, 1.6, O(0, 0, 14) + O(-5, -4, 3, 'b') + O(5, 3, 4, 'b') + O(-4, 7, 2, 'b')),
  star_back: star(23, 25, 17) + P('M46 18C60 26 58 48 38 50M45 42L36 50L46 57', 'n'), star_three: star(32, 15, 12) + star(14, 40, 12, 'a', -12) + star(50, 40, 12, 'a', 12), moon_drop: moon(38, 40, 1.2) + P('M22 28L8 10M31 21L23 5M17 40L4 29', 'n'),
  moon_broken: P('M28 11A21 21 0 0 0 28 53L23 41L30 33L23 24Z') + P('M37 11A21 21 0 0 1 53 28L42 30L34 23Z') + P('M54 35A21 21 0 0 1 38 53L34 43L43 36Z', 'b'), moon_roll: moon(39, 31, 1.25) + P('M4 54L60 54M6 22L17 22M3 32L15 32M6 42L17 42', 'n'),
  // iron and dark: Orren
  ribs_again: ribs(.72) + P('M12 14A27 27 0 0 1 56 20M57 8L57 21L44 21', 'n') + P('M52 50A27 27 0 0 1 8 44M7 56L7 43L20 43', 'n'), ribs_thorns: ribs(.8) + [[8, 14, -60], [5, 32, -90], [9, 50, -120], [56, 14, 60], [59, 32, 90], [55, 50, 120]].map(([x, y, r]) => at(x, y, 1, P('M-4 5L0 -7L4 5Z', 'b'), r)).join(''),
  blades_four: sword(27, 33, 45, .82) + sword(37, 33, -45, .82) + sword(20, 32, 12, .7) + sword(44, 32, -12, .7), blades_guard: P('M32 6L54 13C54 34 47 49 32 58C17 49 10 34 10 13Z', 'b') + sword(32, 32, 45, .72) + sword(32, 32, -45, .72),
  night: O(32, 32, 17, 'k') + Array.from({ length: 12 }, (_, i) => at(32, 32, 1, P(i & 1 ? 'M-2 -20L0 -25L2 -20Z' : 'M-3 -20L0 -31L3 -20Z'), i * 30)).join(''), slashes: [0, 1, 2].map(i => P('M8 52C24 44 40 28 50 6C46 32 30 50 8 52Z', i & 1 ? 'b' : 'a', `translate(${i * 9 - 8} ${i * 4 - 4})`)).join(''), eye_shut: P('M6 28C18 44 46 44 58 28', 'n w') + P('M14 38L8 47M25 42L22 53M39 42L42 53M50 38L56 47', 'n'),
  none: O(32, 32, 7),
};
export const isPicture = name => !!name?.includes('/');
export const urlOf = (name, base = '') => `${base}assets/icons/${name}.webp`;
export const symbol = (name, base = '') => isPicture(name) ? `<img src="${urlOf(name, base)}" alt="" draggable="false">` : `<svg viewBox="-4 -4 72 72" aria-hidden="true">${DRAWN[name] || DRAWN.none}</svg>`;
