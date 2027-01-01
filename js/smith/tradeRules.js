// BUYING AND SELLING AT A STORE (stall kind `trade`, js/data/stalls.js): rules only, no screen. Checked by tools/check-trade.mjs.
// So that gold has somewhere to go: potions, a plain Tidestone now and then, two weapons a day, and weapons you don't want can be sold instead of broken down. Never better than what drops.
// Saved on the hero: h.trade = { marge: { day: 3, had: ['w0'], back: [weapon, ...] } }
import { makeWeapon } from '../stones/weaponDrops.js';
import { ensureStones, giveStone } from '../stones/stoneRules.js';
import { know } from '../story/facts.js';
import { waiting } from '../tessSword/rules.js';   // TESSSWORD: no weapons for him before Tess has made his
import { NEW } from '../data/newLooks.js';   // noStones
export const TRADE = { sell: { common: 8, magic: 16, rare: 38, epic: 55, legendary: 120, named: 160 }, perLevel: .05, markup: 4, potion: 25, most: 9, stone: 90, back: 6 };
const dice = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const book = (h, who, day) => { const all = h.trade ??= {}, b = all[who] ??= { day, had: [], back: [] }; if (b.day !== day) { b.day = day; b.had = []; b.back = []; } return b; };
// what the town's vote does to prices (js/data/quests/hoist/vote.js): Vern gives it all away and it runs out, Ruth charges for everything
export const rates = h => ({ buy: know(h, { picked: ['hoist.vote', 'vern'] }) ? 1.15 : know(h, { picked: ['hoist.vote', 'ruth'] }) ? 1.25 : 1, sell: know(h, { picked: ['hoist.vote', 'ruth'] }) ? 1.25 : 1 });
export const sellPrice = (h, it) => Math.max(1, Math.round((TRADE.sell[it.rar] || 5) * (1 + TRADE.perLevel * ((it.ilvl || 1) - 1)) * rates(h).sell));
export function shelf(h, who, day, kinds) {
  const b = book(h, who, day), r = rates(h).buy, rng = dice(day * 97 + who.length * 13 + 5), lvl = Math.max(1, h.lvl || 1), list = [{ id: 'potion', kind: 'potion', name: 'A health potion', price: Math.round(TRADE.potion * r), note: '“It tastes like pond. It works.”' }];
  if (!waiting(h)) for (const [i, rar] of ['common', rng() < .4 ? 'rare' : 'magic'].entries()) { const it = makeWeapon(rng, { rar, kinds, level: Math.max(1, lvl - (i ? 0 : 1)) }); list.push({ id: 'w' + i, kind: 'weapon', it, name: it.name, price: Math.round(TRADE.sell[rar] * TRADE.markup * (1 + TRADE.perLevel * ((it.ilvl || 1) - 1)) * r), gone: b.had.includes('w' + i) }); }
  if (day % 2 && !NEW.noStones) { const id = ['fury', 'bulwark', 'swift', 'tide'][Math.floor(rng() * 4)]; list.push({ id: 's0', kind: 'stone', stone: { stone: id, rank: 1 }, price: Math.round(TRADE.stone * r), gone: b.had.includes('s0') }); }
  return list;
}
export function buyThing(h, who, day, kinds, id) {
  const g = shelf(h, who, day, kinds).find(x => x.id === id), b = book(h, who, day); if (!g) return { error: 'That isn’t for sale' }; if (g.gone) return { error: 'There was only one' }; if ((h.gold || 0) < g.price) return { error: `You need ${g.price} gold` };
  if (g.kind === 'potion') { if ((h.pots || 0) >= TRADE.most) return { error: 'You can’t carry any more of those' }; h.pots = (h.pots || 0) + 1; } if (g.kind === 'weapon') { if (h.inv.length >= 20) return { error: 'Your Bag is full' }; h.inv.push(g.it); } if (g.kind === 'stone') { ensureStones(h); giveStone(h, g.stone); }
  h.gold -= g.price; if (g.kind !== 'potion') b.had.push(id); return { good: g, price: g.price };
}
export function sellThing(h, who, day, it) {
  const i = h.inv.indexOf(it), b = book(h, who, day); if (i < 0) return { error: 'That isn’t in your Bag' }; if (it.kept) return { error: 'You wanted to keep that one' }; const price = sellPrice(h, it); h.inv.splice(i, 1); h.gold = (h.gold || 0) + price; b.back.unshift({ it, price }); b.back.length = Math.min(b.back.length, TRADE.back); return { price };
}
export const soldToday = (h, who, day) => book(h, who, day).back;
export function buyBack(h, who, day, it) { const b = book(h, who, day), i = b.back.findIndex(x => x.it === it); if (i < 0) return { error: 'It’s gone' }; if (waiting(h)) return { error: 'Tess is going to make you a sword' }; if (h.gold < b.back[i].price) return { error: `You need ${b.back[i].price} gold` }; if (h.inv.length >= 20) return { error: 'Your Bag is full' }; h.gold -= b.back[i].price; h.inv.push(it); b.back.splice(i, 1); return { it }; }
