import { open } from '/home/claude/tf-hush/tools/atelier/boss/harness.mjs';
const patch = (f, b) => f === '/js/music.js' ? b.toString().replace('export function holdMusic(on) {', "export function holdMusic(on) { (globalThis.__m ??= []).push([globalThis.tfScene?.active ? 'scene' : 'fight', globalThis.tfBossTest?.brain?.boss?.phase, on ? 'music off' : 'music on']);") : b;
const g = await open('/home/claude/tf-hush', '?bossTest=hush&cls=warrior&lvl=10', { w: 320, h: 180, patch }), ev = (f, a) => g.p.evaluate(f, a);
await g.load(240); for (let i = 0; i < 300 && !await ev(() => tfScene.active); i++) await g.step(1, false); await g.step(8, false);
console.log('entrance', JSON.stringify(await ev(() => window.__m)));
await ev(() => { tfBossTest.brain.test.setPhase(1); tfScene.skip(true); }); await g.step(60, false); for (const n of [2, 3]) { await ev(n => tfBossTest.brain.test.setPhase(n), n); await g.step(30, false); console.log('phase', n, JSON.stringify(await ev(() => window.__m.at(-1)))); }
await g.p.mouse.click(100, 100);
console.log(JSON.stringify(await ev(async () => {
  dispatchEvent(new Event('pointerdown')); const A = await import('/js/audio.js'), c = A.audioContext(), out = A.mixOut(); await c.resume(); const o = c.createOscillator(), an = c.createAnalyser(), v = c.createGain(); v.gain.value = .5; o.connect(v); v.connect(out); an.fftSize = 1024; out.connect(an); o.start(); const buf = new Float32Array(1024), rows = [], t0 = c.currentTime;
  const steps = [[.75, 0], [1.5, .8], [1.78, 0], [2.98, 1], [3.5, 0], [3.72, .8], [4, 0], [4.48, 1], [5, 0], [5.22, .8], [5.5, 0], [5.98, 1]]; let i = 0, next = 0;
  while (c.currentTime - t0 < 6.4) { const t = c.currentTime - t0; while (i < steps.length && t >= steps[i][0]) A.quietWorld([[0, steps[i++][1]]]); an.getFloatTimeDomainData(buf); let e = 0; for (const x of buf) e += x * x; if (t >= next) { rows.push(t.toFixed(1) + 's ' + Math.max(-120, 10 * Math.log10(e / 1024 * 8 + 1e-14)).toFixed(0)); next += .2; } await new Promise(r => setTimeout(r, 15)); }
  return rows; }))); console.log(g.errs.filter(e => e.startsWith('PAGE'))); await g.close();
