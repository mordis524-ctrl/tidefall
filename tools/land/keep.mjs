// node tools/land/keep.mjs : writes js/data/land/redmoonKeep.js, every spot where somebody stands or a story happens, so nothing is built on it.
import fs from 'fs';
import { PEOPLE } from '../../js/data/people/redmoon.js';
import { CORNERS, PEOPLE as HANDLERS } from '../../js/data/petHandlers.js';
import { AT } from '../../js/data/quests/redmoon/places.js';
const all = new Map(), add = p => p && all.set(p.slice(0, 2).map(v => +v.toFixed(1)).join(), p.slice(0, 2).map(v => +v.toFixed(1)));
for (const k in AT) add(AT[k]); for (const c of Object.values(CORNERS)) add(c.mat); for (const p of [...PEOPLE, ...HANDLERS]) for (const s of [p, ...(p.spots || [])]) add(s.at);
const list = [...all.values()].filter(([x, z]) => Math.abs(x) < 200 && Math.abs(z) < 230).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
export const text = `// Written by tools/land/keep.mjs. Don't edit: run it again after somebody in the stories has moved.\n// Every spot where somebody stands or a story happens [x, z]. Nothing is built on them (js/data/land/redmoonFill.js).\nexport const KEEP = ${JSON.stringify(list)};\n`;
if (process.argv[1].endsWith('keep.mjs')) { fs.writeFileSync(new URL('../../js/data/land/redmoonKeep.js', import.meta.url), text); console.log(list.length, 'spots'); }
