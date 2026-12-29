// THE TEST BAG (`&gear=all` on a test link): the hero starts with every weapon his class can hold, so weapons are compared by swapping them in the Bag instead of by a link each.
// The owner, Dec 26: "just put every weapon in the inventory so I could just switch them out". EVERY NEW WEAPON TO TRY GETS A ROW HERE, plainest first: early weapons may be plain, the way up is the point.
// [item, rarity]. The rarity is only for the frame and the damage, nothing is decided by it. After these come the class's ordinary weapons and its oranges. Rules: js/testBag.js
export const TEST_BAG = {
  // the first ten: ChatGPT's swords of Dec 29
  warrior: [["Tess's First", 'common'], ["Lion's Tooth", 'magic'], ['The Carving Knife', 'magic'], ['Black Petal', 'rare'], ['Struck Twice', 'rare'], ['Moon Antler', 'rare'], ['Unpaid Toll', 'legendary'], ['Stolen Morning', 'legendary'], ['Honey Stinger', 'legendary'], ['Drillhead', 'named'],
    ['Levy', 'common'], ['Hook', 'magic'], ['Court', 'rare'], ['Walking Kiln', 'legendary'], ['Second Pulse', 'named'], ['Riftbound', 'named']],
  rogue: [['Amethyst Reaver', 'named'], ['Amethyst Reaver', 'named']],
  mage: [['Voidreaper', 'named']],
  summoner: [["Carrion's Debt", 'named'], ['Voidreaper', 'named']],   // the Debt is made for his Necromancer: &cls=necromancer
};
