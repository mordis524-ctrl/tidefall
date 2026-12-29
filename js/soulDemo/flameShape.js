// THE SOUL FIGHT, the outline of a soul flame, once for the whole screen and the arena: the small one that pays for an ability, and the big one around a soul's picture.
// As a mask, never as an id in an SVG (docs/SOUL_DEMO.md, "Why the pictures were black"): the color is the element's own background, so one shape can have any color.
export const FLAME = { w: 64, h: 96, path: 'M35 2C37 19 57 33 58 59C58.500 80 47 94 32 94C17 94 5.500 80 6 61C6.500 48 14 41 17 28C22 33 24 38 24 44C31 33 36 20 35 2Z' };
export const AURA = { w: 100, h: 132, path: 'M52 3C55 19 70 25 77 39C80 35 81 30 80 23C92 39 97 60 97 82C97 109 76 129 50 129C24 129 3 109 3 82C3 63 9 49 19 36C20 43 23 47 28 49C33 35 48 27 52 3Z' };
export const mask = s => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${s.w} ${s.h}'><path d='${s.path}'/></svg>`)}")`;
