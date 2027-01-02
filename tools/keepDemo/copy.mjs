// THE SMALL DEMO AS A WEBSITE OF ITS OWN (docs/KEEPDEMO.md): the folder keep/ of this project, https://mordis524-ctrl.github.io/tidefall/keep/ . Only the files the Keep needs, no password, and nothing in it
// can open another place. It stays as it is until somebody makes it again, whatever the other chats change in the game.
//   1. rm -f /tmp/keep.txt; FILES=/tmp/keep.txt node tools/keepDemo/after.mjs; FILES=/tmp/keep.txt Q='?keepdemo&nocard&seed=11' MOST=1500 node tools/deep/walk.mjs main     (writes down every file that was asked for)
//   2. ESBUILD=<folder with node_modules/esbuild> node tools/keepDemo/copy.mjs /tmp/keep.txt [folder, else keep/]
//   3. REPO=<that folder> Q=? node tools/keepDemo/after.mjs        plays the copy itself. Must say OK
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), list = process.argv[2], to = path.resolve(process.argv[3] || path.join(ROOT, 'keep')); if (!list) throw Error('node copy.mjs <files.txt> [folder]');
const { transformSync } = createRequire(path.resolve(process.env.ESBUILD || ROOT, 'x.js'))('esbuild');
const ALWAYS = ['assets/icons', 'assets/art/menus', 'assets/fonts', 'assets/audio/sfx', 'assets/ui/still', 'assets/models/blender/crew', ...['levy', 'carvingKnife', 'struckTwice', 'unpaidToll'].map(n => `assets/models/armory/${n}.glb`)], NEVER = /^(docs|tools|keep|\.git)\//, at = f => path.join(ROOT, f), want = new Set();
const walk = d => /\.glb$/.test(d) ? [d] : fs.existsSync(at(d)) ? fs.readdirSync(at(d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]) : [];
const add = f => { f = path.posix.normalize(f); if (want.has(f) || NEVER.test(f) || !fs.existsSync(at(f)) || !fs.statSync(at(f)).isFile()) return; want.add(f); if (!/\.(js|css)$/.test(f)) return; const s = fs.readFileSync(at(f), 'utf8'), dir = path.posix.dirname(f);
  if (f.endsWith('.css')) { for (const m of s.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) if (!/^(data:|#|https?:)/.test(m[1])) add(path.posix.join(dir, m[1])); return; }
  for (const m of s.matchAll(/(?:^|[;\n}])\s*(?:import|export)\b[^'"`;()]*?from\s*['"](\.[^'"]+)['"]|(?:^|[;\n}])\s*import\s*['"](\.[^'"]+)['"]/g)) add(path.posix.join(dir, m[1] || m[2])); };
add('index.html'); fs.readFileSync(list, 'utf8').split('\n').filter(Boolean).forEach(add); ALWAYS.flatMap(walk).forEach(add); for (const m of fs.readFileSync(at('index.html'), 'utf8').matchAll(/(?:href|src)="([^":]+\.(?:css|js|webp|png))"/g)) add(m[1]);
fs.rmSync(to, { recursive: true, force: true }); let size = 0; const swap = (s, a, b) => { if (!s.includes(a)) throw Error('looks different: ' + a); return s.replaceAll(a, b); };
for (const f of [...want].sort()) {
  const out = path.join(to, f); fs.mkdirSync(path.dirname(out), { recursive: true }); let b = fs.readFileSync(at(f));
  if (f.endsWith('.js')) { let s = b.toString(); if (f === 'js/lock.js') s = swap(s, 'export const LOCKED = true', 'export const LOCKED = false'); b = Buffer.from(transformSync(s, { loader: 'js', minifyWhitespace: true, minifySyntax: false, target: 'es2022', charset: 'utf8', legalComments: 'none' }).code); }          // without the comments: they tell the story's secrets
  else if (f.endsWith('.css')) b = Buffer.from(b.toString().replace(/\/\*[\s\S]*?\*\//g, ''));
  else if (f === 'index.html') { let s = b.toString().replace(/<!--[\s\S]*?-->/g, ''); s = swap(s, '<head>', '<head>\n<script>globalThis.tfOnlyKeep=true</script>'); s = swap(s, '<title>Tidefall</title>', '<title>Evershore: The Drowned Keep</title>'); s = swap(s, 'A demo of Halfstorm, an island that is half storm and half bloom.', 'The Drowned Keep, a small demo.');
    s = s.replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Evershore: Isles of Discovery. The Drowned Keep, a small demo with two boss fights. Play it in your browser on a computer."').replaceAll('assets/art/logo-night.webp', 'assets/art/logo-evershore.webp').replaceAll('alt="Tidefall"', 'alt="Evershore"').replace(/<h1>Tidefall<\/h1>/g, '<h1>Evershore</h1>').replace(/<script>([\s\S]*?)<\/script>/g, (m, js) => `<script>${js.replace(/\/\*[\s\S]*?\*\//g, '')}</script>`); b = Buffer.from(s); }
  fs.writeFileSync(out, b); size += b.length;
}
console.log(`${want.size} files, ${(size / 1048576).toFixed(0)} MB in ${to}`);
