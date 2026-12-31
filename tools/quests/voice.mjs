// DOES IT SOUND LIKE A PERSON?   node tools/quests/voice.mjs [words in a scene or person id, e.g. hw. or gus]
// Finds the habits docs/WRITING.md forbids, in every line of Halfstorm and Hoist. It can only find what can be counted: a line without a mark is not yet a good line. Read it out loud.
globalThis.location = { search: process.env.Q || '?evershore' }; const root = new URL('../../', import.meta.url), get = p => import(new URL(p, root)), only = process.argv[2];
const H = await get('js/data/quests/hoist/index.js'), A = await get('js/data/town/hoist.js'), B = await get('js/data/town/halfstorm.js'), out = [];
for (const s of H.SCENES) for (const l of s.lines || []) if (l.who !== 'hero') out.push([s.id, l.who, l.text]);
for (const p of [...A.PEOPLE, ...B.PEOPLE]) for (const l of p.lines || []) out.push(['line', p.id, l.text || l]);
{ const { TESS: T } = await get('js/data/evershore.js'); for (const t of [...T.scene, T.after]) out.push(['ev.tess', 'tess', t]); }
{ const S = await get('js/data/tessSword.js'); for (const [k, who] of [['GATE', 'tess'], ['IKE', 'ike'], ['PATTY', 'patty'], ['TESS', 'tess'], ['DONE', 'tess'], ['CELL', 'hank']]) for (const t of S[k].scene ? [...S[k].scene, S[k].after] : S[k]) out.push(['sword.' + k, who, t]); for (const l of S.HOME) out.push(['sword.HOME', l.who, l.text]); out.push(['sword.ARLO', 'arlo', S.ARLO.join(' ')], ['sword.WAITS', 'tess', S.NOTES.waits]); }
const RULES = [
  ['chopped', t => { const s = t.split(/(?<=[.!?…])\s+/).filter(Boolean), short = s.map(x => x.split(/\s+/).length < 5); let run = 0; for (const x of short) { run = x ? run + 1 : 0; if (run > 1) return true; } return s.length > 2 && short.filter(Boolean).length / s.length >= .5; }],
  ['ends on a punch line', t => { const s = t.split(/(?<=[.!?…])\s+/); return s.length > 2 && s.at(-1).split(/\s+/).length <= 5 && !/\?$/.test(s.at(-1)); }],
  ['not this, that', t => /\b(it|that|this|he|she|they)(’s| is| was|’re)? ?(not|isn’t|wasn’t) (just |about |only )?[^.?!]{2,40}[.,;] (it|that|he|she|they)(’s| is| was|’re)\b/i.test(t)],
  ['takes it back for a laugh', t => /(\. |^)(Not much|Not really|Kind of|Mostly|Probably|Maybe|I think|Okay\. Okay!|A lot)\.(\s|$)/.test(t)],
  ['odd exact number', t => /\b(eleven|thirteen|seventeen|forty-\w+|seventy-\w+|two hundred and \w+|nine points|nine more)\b/i.test(t)],
  ['tired word', t => /\b(hum|hums|whisper|hush|testament|tapestry|shiver|somehow|the thing is|here’s the thing|the kind of|the way you)\b/i.test(t)],
  ['same sentence start three times', t => { const w = t.split(/(?<=[.!?…])\s+/).map(x => x.split(/\s+/)[0]); return w.some((x, i) => i > 1 && x === w[i - 1] && x === w[i - 2]); }],
];
let marked = 0; const sum = {}; for (const [where, who, t] of out) { if (only && !where.startsWith(only) && who !== only) continue; const hit = RULES.filter(([, f]) => f(t)).map(([n]) => n); if (!hit.length) continue; marked++; for (const h of hit) sum[h] = (sum[h] || 0) + 1; if (only) console.log(`${where} ${who}  [${hit.join(', ')}]\n   ${t}`); }
console.log(out.length, 'lines,', marked, 'with a mark:', Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · '));
