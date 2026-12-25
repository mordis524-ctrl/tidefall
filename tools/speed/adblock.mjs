// WOULD AN AD BLOCKER THROW AWAY A FILE OF THE GAME? Every file against the real lists (uBlock Origin, EasyList, EasyPrivacy), as the live site.
// Dec 24: js/ui/fullScreen.js was blocked by "||github.io/*/fullscreen.js" (a rule against scam pages) and the game never started.
// Run it when files are added or renamed.  Setup, anywhere outside the repo:
//   git clone --depth 1 https://github.com/uBlockOrigin/uAssets ua; git clone --depth 1 https://github.com/easylist/easylist el; npm i @ghostery/adblocker
//   LISTS=/that/folder node tools/speed/adblock.mjs
import fs from 'node:fs'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const dir = process.env.LISTS || '/tmp/fx', root = new URL('../..', import.meta.url).pathname, { FiltersEngine, Request } = createRequire(dir + '/')('@ghostery/adblocker');
const lists = execSync(`find ${dir}/ua/filters ${dir}/el/easylist ${dir}/el/easyprivacy ${dir}/el/fanboy-addon -name '*.txt'`).toString().trim().split('\n');
// only rules about addresses; rules with conditions this checker can't read would match everything
const rules = lists.map(f => fs.readFileSync(f, 'utf8')).join('\n').split('\n').filter(l => !/##|#@#|#\?#|header=|ipaddress=|method=|strict\dp|^!|^\[/.test(l)).join('\n');
const engine = FiltersEngine.parse(rules, { enableCompression: false, enableOptimizations: false, loadCosmeticFilters: false }), page = 'https://mordis524-ctrl.github.io/tidefall/';
const files = execSync(`git -C ${root} ls-files`).toString().trim().split('\n').filter(f => !/^(docs|tools)\//.test(f)); let bad = 0;
const type = f => /\.js$/.test(f) ? 'script' : /\.css$/.test(f) ? 'stylesheet' : /\.(png|jpe?g|webp|svg)$/.test(f) ? 'image' : /\.(mp3|ogg|wav)$/.test(f) ? 'media' : /woff2?$/.test(f) ? 'font' : 'xhr';
const test = (url, t) => { for (const u of [url, url.toLowerCase()]) { const r = engine.match(Request.fromRawDetails({ url: u, sourceUrl: page, type: t })); if (r.match && !r.exception) { bad++; console.log('BLOCKED', url, 'by', String(r.filter)); return; } } };
// the known bad name must be caught, or this check itself is broken
const n = bad; test(page + 'js/ui/fullScreen.js', 'script'); const works = bad > n; bad = n; console.log(works ? 'the check works: the old name is still caught' : 'THE CHECK DOES NOT WORK');
for (const f of files) test(page + f, type(f)); for (const q of ['', '?demo', '?demo&town', '?play&zone=drownedKeep']) test(page + q, 'document');
for (const u of ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', 'wss://0.peerjs.com/peerjs', 'https://0.peerjs.com/peerjs/id']) test(u, u.startsWith('wss') ? 'websocket' : /\.js$/.test(u) ? 'script' : 'xhr');
console.log(files.length, 'files,', lists.length, 'lists:', bad || !works ? bad + ' blocked' : 'all good'); process.exit(bad || !works ? 1 : 0);
