// The island's ground (js/island/shape.js) as plain numbers for the Python scripts:  node tools/atelier/isle/dump.mjs <raw folder>
import fs from 'fs'; import { fields, BOX, curve } from '../../../js/island/shape.js'; import { PLAN } from '../../../js/data/startIsland.js';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true }); const f = fields();
for (const k of ['h', 'coast', 'lawn', 'path', 'knoll']) fs.writeFileSync(`${out}/f_${k}.f32`, Buffer.from(f[k].buffer));
fs.writeFileSync(`${out}/plan.json`, JSON.stringify({ PLAN, BOX, nx: f.nx, nz: f.nz }));
