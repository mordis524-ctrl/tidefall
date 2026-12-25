// node tools/check-stories.mjs : the boss stories word for word, how long they take, and what a hero remembers. No browser.
import { BOSS_STORIES, TELLING } from '../js/data/bossStories.js';
import { ENEMIES } from '../js/data/enemies.js';
let bad = 0; const ok = (yes, what) => { console.log(yes ? 'ok  ' : 'BAD ', what); if (!yes) bad++; };
const WORDS = {   // as the owner wrote them, Dec 24
  captain: "He could have saved himself. He had a boat, and there was still time. But his crew was below deck, so he went back down for them. That was a hundred years ago. Every night, he still sets the table for thirty. He never understood why nobody ate.",
  tollkeeper: "His job was to ring the bell if the sea ever came. One night, it did. He rang it until it cracked, and hundreds of people got out because of him. But nobody came back to tell him he could stop. So he's still ringing.",
  hush: "She wasn't born. Somebody made her, and the first thing she ever did was laugh. He didn't like that. So he took her voice and gave her a blade instead. One night, she slaughtered a village. They never heard her coming.",
  unfinished: "Somebody ordered a suit of armor, and wouldn't say who it was for. The smith worked on it for years. One night, before it was done, it stood up on its own. There was nobody inside. It's been watching people ever since, trying to learn how to be one.",
  orren: "The king had one perfect evening, and he told Orren to make it last. So Orren stole the songs of the birds that wake up the sun. No songs, no morning. He's been holding that evening in place ever since. The king never even thanked him.",
};
ok(Object.keys(BOSS_STORIES).join() === Object.keys(WORDS).join(), 'five stories: ' + Object.keys(BOSS_STORIES).join(', '));
const secs = t => Math.max(1.7, t.split(/\s+/).length / 2.5 + .55);   // the same as js/ui/spoken.js
for (const [id, s] of Object.entries(BOSS_STORIES)) {
  ok(s.parts.join(' ').replaceAll('’', "'") === WORDS[id], s.name + ': word for word'); ok(ENEMIES[id]?.name === s.name, s.name + ' is a boss of the game');
  const t = s.parts.reduce((n, p) => n + secs(p), 0); ok(t >= 15 && t <= 23, `on the screen for ${t.toFixed(1)} seconds`);
}
globalThis.document = undefined; const src = await import('node:fs').then(f => f.readFileSync(new URL('../js/stories/bossStories.js', import.meta.url), 'utf8').replace(/^import .*spoken.*$/m, 'const say=()=>({}),speaking=()=>null;').replace("'../data/bossStories.js'", `'${new URL('../js/data/bossStories.js', import.meta.url)}'`));
const R = await import('data:text/javascript,' + encodeURIComponent(src));
{ const h = {}; ok(R.owe(h, 'captain') && !R.owe(h, 'captain') && !R.owe(h, 'iceTroll'), 'owed once, and only for bosses who have one'); const s = JSON.parse(JSON.stringify(h)); R.openStories(s); ok(s.bossStories.due[0] === 'captain' && !R.toldStories(s).length, 'he left before the end: still owed after saving'); R.done(s, 'captain'); ok(!R.owe(s, 'captain') && R.toldStories(s).join() === 'captain', 'told: never by itself again, but in the menu'); }
for (const junk of [null, 5, [], { told: 3, due: 'x' }, { due: ['nobody'] }]) { const h = { bossStories: junk }; R.openStories(h); ok(!h.bossStories.due.length && !R.toldStories(h).length, 'a broken save (' + JSON.stringify(junk) + ') breaks nothing'); }
ok(TELLING.inDemo === false, 'not in the demo until its voice is found');
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
