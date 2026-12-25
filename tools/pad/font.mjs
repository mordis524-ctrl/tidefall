// Makes assets/fonts/padKeys.ttf from the shapes in js/ui/padIcons.js.   node tools/pad/font.mjs   (needs python3 with fontTools)
import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const { SHAPES, NAMES, FIRST } = await import('../../js/ui/padIcons.js');
const file = path.join(os.tmpdir(), 'padKeys.json'), here = new URL('.', import.meta.url).pathname;
fs.writeFileSync(file, JSON.stringify({ first: FIRST, glyphs: NAMES.map(n => [n, SHAPES[n]]) }));
console.log(execFileSync('python3', [here + 'font.py', file, here + '../../assets/fonts/padKeys.ttf']).toString());
