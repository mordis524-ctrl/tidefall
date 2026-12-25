// THE CONNECTION TEST PAGE on networks that really can't reach each other: two browsers, each in a network of its own (Linux network namespaces, needs root).
//   BOT_MODULES=<folder with playwright> PEER_DIR=<folder with peer> BOT_CHROME=<chrome> node tools/coop/connection.mjs [pictures folder]
// Needs `ip`, `iptables` and `turnserver` (apt-get install iproute2 iptables coturn). Both networks see the middle (page, matchmaking, relay); whether they see each other is what changes.
import { execSync, spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const req = createRequire(path.join(process.env.BOT_MODULES, 'x.js')), { chromium } = req('playwright'), { PeerServer } = createRequire(path.join(process.env.PEER_DIR, 'x.js'))('peer'), root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), pics = process.argv[2];
const sh = c => execSync(c, { stdio: ['ignore', 'pipe', 'pipe'] }).toString(), quiet = c => { try { sh(c); } catch (e) { /* not there */ } };
const clean = () => { for (const n of [1, 2]) { quiet(`ip netns del tf${n}`); quiet(`ip link del tfv${n}`); } quiet('iptables -D FORWARD -i tfv+ -o tfv+ -j DROP'); };
clean(); sh('sysctl -w net.ipv4.ip_forward=1');
for (const n of [1, 2]) sh(`ip netns add tf${n} && ip link add tfv${n} type veth peer name eth0 netns tf${n} && ip addr add 10.77.${n}.1/24 dev tfv${n} && ip link set tfv${n} up && ip -n tf${n} addr add 10.77.${n}.2/24 dev eth0 && ip -n tf${n} link set eth0 up && ip -n tf${n} link set lo up && ip -n tf${n} route add default via 10.77.${n}.1`);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf' };
http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); })).listen(9920, '0.0.0.0');
PeerServer({ host: '0.0.0.0', port: 9921, path: '/' });
const relay = full => spawn('turnserver', [...(full ? [] : ['-S']), '-n', '--no-cli', '--no-tls', '--no-dtls', '-a', '-u', 'test:test', '-r', 'tf', '-p', '3478', '-L', '10.77.1.1', '-L', '10.77.2.1', '-E', '10.77.1.1', '-E', '10.77.2.1', '--log-file', 'stdout'], { stdio: 'ignore' });
let bad = 0; const ok = (n, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + n, y ? '' : m); };
const open = async n => { const wrap = `/tmp/tf-chrome-${n}.sh`; fs.writeFileSync(wrap, `#!/bin/sh\nexec ip netns exec tf${n} "${process.env.BOT_CHROME}" "$@"\n`, { mode: 0o755 });
  const b = await chromium.launch({ executablePath: wrap, args: ['--no-sandbox', '--no-proxy-server', '--disable-features=WebRtcHideLocalIpsWithMdns'] }), p = await b.newPage({ viewport: { width: 1000, height: 1300 } }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return { b, p }; };
const A = await open(1), B = await open(2), url = n => `http://10.77.${n}.1:9920/connection-test.html?peer=10.77.${n}.1:9921&stun=10.77.${n}.1:3478&turn=10.77.${n}.1:3478`;
async function round(name, want, { block, turn }) {
  quiet('iptables -D FORWARD -i tfv+ -o tfv+ -j DROP'); if (block) sh('iptables -I FORWARD -i tfv+ -o tfv+ -j DROP'); const t = relay(turn);   // without the relay it still tells everybody their own address await new Promise(r => setTimeout(r, 800));
  await Promise.all([A.p.goto(url(1)), B.p.goto(url(2))]); await A.p.click('#host'); await A.p.waitForFunction(() => /^[A-Z]{5}$/.test(document.getElementById('mine').textContent), null, { timeout: 40000 });
  if (pics && block && turn) await A.p.screenshot({ path: pics + '/waiting.png' });
  await B.p.fill('#code', await A.p.textContent('#mine')); await B.p.click('#join');
  for (const [who, p] of [['host', A.p], ['friend', B.p]]) { await p.waitForFunction(() => !document.getElementById('verdict').hidden, null, { timeout: 70000 }).catch(() => {}); const v = await p.textContent('#verdict h2'), rep = await p.evaluate(() => tfCheck.report()); ok(`${name}, ${who}: ${v}`, v === want, rep); ok('  the game, as it is today: ' + (block ? 'no' : 'yes'), rep.includes('The game: ' + (block ? 'no' : 'yes')), rep); ok('  no address in the result', !/\d+\.\d+\.\d+\.\d+/.test(rep), rep); if (who === 'friend') console.log(rep.replace(/^/gm, '        ')); if (pics) await p.screenshot({ path: `${pics}/${name.replace(/\W+/g, '-')}-${who}.png`, fullPage: true }); }
  t.kill();
}
try {
  await round('open networks', 'Direct works. The relay works too.', { block: false, turn: true });
  await round('direct blocked', 'The relay works. Direct doesn’t.', { block: true, turn: true });
  await round('direct blocked, no relay', 'Neither works.', { block: true, turn: false });
  await round('no relay', 'Direct works. The relay doesn’t.', { block: false, turn: false });
  await B.p.goto(url(2)); await B.p.fill('#code', 'ZZZZZ'); await B.p.click('#join'); await B.p.waitForFunction(() => /Nobody has that code/.test(document.getElementById('say').textContent), null, { timeout: 60000 }).then(() => ok('a wrong code says so', true), async () => ok('a wrong code says so', false, await B.p.textContent('main')));
} catch (e) { ok('ran to the end', false, e.message); }
ok('no page errors', !A.p.errs.length && !B.p.errs.length, [...A.p.errs, ...B.p.errs].join('\n')); await A.b.close(); await B.b.close(); clean(); console.log(bad ? bad + ' wrong' : 'all good'); process.exit(bad ? 1 : 0);
