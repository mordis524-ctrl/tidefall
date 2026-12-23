// TELL ME A LIE: what the cards say. A true card is something this hero really did (read from the save); every card also has two lies to tell instead.
// Merry's own claims are about the hero too: she counted. When she lies, she counted wrong on purpose.
const n = v => Math.round(v || 0).toLocaleString('en-US'), hours = h => Math.max(1, Math.round((h.playTime || 0) / 3600));
const DONE = h => Object.values(h.quests || {}).filter(q => q?.out || q?.done).length;
const DEEDS = [
  { if: h => h.kills > 20, say: h => `I've beaten ${n(h.kills)} monsters.`, lies: [h => `I've beaten ${n(h.kills)} monsters. With a spoon.`, h => `I've beaten ${n(h.kills * 3 + 11)} monsters, and one apologized.`] },
  { if: h => h.gold > 50, say: h => `I'm carrying ${n(h.gold)} gold right now.`, lies: [h => `I've never owned a coin. It's all buttons.`, h => `I'm carrying ${n(h.gold * 4 + 60)} gold, and it itches.`] },
  { if: h => h.lvl > 1, say: h => `I'm level ${h.lvl}.`, lies: [h => `I was level ${h.lvl + 9} once. I sold some.`, h => `I'm level ${h.lvl}, but I was born level four.`] },
  { if: h => h.bossKills > 0, say: h => `I've beaten ${n(h.bossKills)} ${h.bossKills === 1 ? 'boss' : 'bosses'}.`, lies: [() => 'A boss once asked me for directions.', h => `I've beaten ${n(h.bossKills * 2 + 3)} bosses, two of them by accident.`] },
  { if: h => h.playTime > 3600, say: h => `I've been on the road for ${hours(h)} ${hours(h) === 1 ? 'hour' : 'hours'}.`, lies: [() => 'I got here five minutes ago. Is it always this dark?', h => `I've been on the road for ${hours(h) * 7} years. I moisturize.`] },
  { if: h => DONE(h) > 0, say: h => `I've finished ${n(DONE(h))} ${DONE(h) === 1 ? 'story' : 'stories'} for people in this land.`, lies: [() => 'Nobody in this land has ever asked me for anything.', () => 'I only help people whose names start with Q.'] },
  { if: h => h.pots === 0, say: () => "I'm out of potions.", lies: [() => 'I have nineteen potions, in my left boot.', () => "I don't use potions. I use soup."] },
  { if: h => h.pots > 0, say: h => `I've got ${n(h.pots)} ${h.pots === 1 ? 'potion' : 'potions'} on me.`, lies: [() => 'My potions are cherry juice.', () => 'I gave all my potions to a crab.'] },
  { if: () => true, say: h => `My name is ${h.name}.`, lies: [() => 'My name is Merry Copperluck.', h => `My real name is ${[...h.name].reverse().join('')}. Don't tell anyone.`] },
  { if: h => h.cls === 'warrior', say: () => 'I fight up close.', lies: [() => 'I have never been in a fight. This is my brother’s sword.', () => 'I knit, mostly.'] },
  { if: h => h.cls !== 'warrior', say: () => "I'd rather not fight up close.", lies: [() => 'I wrestle on weekends.', () => 'I bit a crab once. He started it.'] },
  { if: h => (h.inv?.length || 0) > 2, say: h => `There are ${h.inv.length} things in my bag.`, lies: [() => 'There is a smaller bag in my bag, and I live in it.', h => `There are ${h.inv.length * 5} things in my bag, and one of them is warm.`] },
];
export function deck(hero, random = Math.random, count = 3) {
  const all = DEEDS.filter(d => d.if(hero)), out = []; while (out.length < count && all.length) { const [d] = all.splice(Math.floor(random() * all.length), 1); out.push({ truth: d.say(hero), lies: d.lies.map(f => f(hero)) }); } return out;
}
const COUNTS = [
  { if: h => h.kills > 20, v: h => h.kills, say: v => `${n(v)} monsters. That's your number. I count.` },
  { if: h => h.gold > 50, v: h => h.gold, say: v => `You came in here with ${n(v)} gold. It's the way you walk.` },
  { if: h => h.lvl > 3, v: h => h.lvl, say: v => `Level ${v}. I can see it in your elbows.`, small: true },
  { if: h => (h.fairChance?.best || 0) > 0, v: h => h.fairChance.best, say: v => `The most leaves you ever had in one hand was ${n(v)}.` },
  { if: h => (h.inv?.length || 0) > 3, v: h => h.inv.length, say: v => `${v} things in your bag. One of them rattles.`, small: true },
  { if: () => true, v: h => h.name.length, say: v => `Your name has ${v} letters in it. I had to know.`, small: true },
  { if: h => hours(h) > 1, v: hours, say: v => `You've been out there for ${v} hours. You should sit down more.`, small: true },
];
const CLAIMS = [   // [true, false] about this very room
  ['There are three crabs in my band.', 'There are four crabs in my band. One is shy.'], ['Nine lamps, three of them lit. Always.', 'Nine lamps, and tonight four of them are lit.'],
  ['A snail flies in about one race out of fifty.', 'A snail flies in about one race out of ten.'], ['The odds on my wall are true.', 'My frog can’t blink.'],
];
export function claim(hero, lies, random = Math.random) {
  const list = COUNTS.filter(c => c.if(hero)); if (random() < .28) return CLAIMS[Math.floor(random() * CLAIMS.length)][lies ? 1 : 0];
  const c = list[Math.floor(random() * list.length)], v = c.v(hero); if (!lies) return c.say(v);
  const off = c.small ? 1 + Math.floor(random() * 2) : Math.max(3, Math.round(v * (.08 + random() * .3))); return c.say(Math.max(1, v + (random() < .5 ? -off : off)));
}
export const MERRY = {
  first: ['Sit, sit, sit. Everybody gets five hundred leaves the first time. They aren’t worth a thing. That’s the beauty of them.'],
  known: ['You! Sit, sit, sit. You know my cards. Well, this is my HOUSE. Five hundred leaves, because it’s your first time in it. They aren’t worth a thing, and that’s the beauty of them.'],   // he knows her from Applebell Green
  hello: ['Look who the tide left on my floor.', 'Back again. The lamps asked about you.', 'Odds that you’d come tonight: five in eight. I took the other side.'],
  lamps: ['Three are lit. Six are sulking. Turn one.', 'They hate losing. So do I. We’re a lot alike, the lamps and me.'], please: ['Oh, manners! The nearest one likes that. It’s telling the truth, two times in three.'],
  lit: ['Would you look at that.', 'Warm, isn’t it?', 'She’s been waiting for somebody to do that.'], dark: ['Dark. And proud of it.', 'That one’s been dark since Tuesday.', 'Ooh. No. Sorry. No.'], three: ['All three. ALL THREE! Somebody wake the crabs!'], stop: ['Wise. Boring, but wise.', 'And there goes a person who will own a house someday.'],
  derby: ['Five snails, one table, no hurry. You may talk to one of them.', 'They hear everything. Mind what you say about their mothers.'], fly: ['IT’S FLYING. IT’S FLYING! Hats off! One hundred leaves for everybody in the room!'], won: ['Paid. With pleasure, and some pain.', 'I knew it. I said nothing, but I knew it.'], lost: ['The snail did its best. Well. It did something.', 'Next time look it in the eye. The other eye.'],
  lie: ['You tell me one. I tell you one. The frog keeps score, and he isn’t neutral.'], caught: ['Lie! Lie, lie, lie. It was in your eyebrows.', 'No. No, you didn’t.'], swallowed: ['Really? Well. Good for you.', 'I believe that. I believe that completely.'], doubted: ['Lie! ... It isn’t? Oh, that’s much worse.'],
  mecaught: ['...It was the frog, wasn’t it.', 'I’ll have a word with that frog.'], metrue: ['True! Every word! I’m hurt.'], mefooled: ['Ha! Made that up while I was saying it.'], mefair: ['See? I can be honest. It doesn’t suit me.'], youwin: ['You’re a terrible person, and I’d like you to come every night.'], iwin: ['Mine! Don’t be sad. I’ve had more practice than you’ve had dinners.'], tie: ['A draw. Take your leaves back. The frog is disgusted.'],
  soup: ['Empty pockets? Then it’s soup. House rule. It’s good soup.'], full: ['Soup’s for people with no leaves. You could spill some.'],
};
export const line = (key, random = Math.random) => { const l = MERRY[key]; return l[Math.floor(random() * l.length)]; };
