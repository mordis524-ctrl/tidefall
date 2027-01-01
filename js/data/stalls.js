import { NEW } from './newLooks.js';   // noStones
// WHO KEEPS A SHOP IN A LAND, and what lies on the counter. The window is the one shop window of the game (js/smith/shopUi.js, css/shops.css):
// a land brings a face, a greeting and goods, never a window. Who they are: js/data/people/. Rules: js/smith/stallRules.js.
//   opens = 'smith' | 'gambler' | 'stones'   the same services as in town: same rules, same prices, nothing better
//           'wares'                          small things for a little gold. They never make a hero stronger, richer or luckier
//           'trade'                          a store that buys and sells: potions, two weapons a day, what you don't want (js/smith/tradeRules.js)
//   when  = words of js/story/facts.js: before that they don't sell yet          ask = what the hero says to see the goods
//   hello = greetings at the counter, next to what they say anyway               back = the button that closes the window
//   goods: { id, name, price, note = what they say about it, once = only one, when, after:[...] = what happens, one after the other }
//   pictures of goods: assets/art/stalls/<id>.webp, made with tools/atelier/stalls/goods.html
const done = id => ({ quest: [id, 'done'] });
export const STALLS = {
  // HOIST: `place` = only while they stand there (js/data/town/hoist.js). 'trade' = buys and sells, one shelf a day (js/smith/tradeRules.js)
  marge: { opens: 'trade', place: 'counter', ask: 'What have you got today?', back: 'Back outside', hello: [
    'If it’s on the shelf, it’s for sale. If it’s behind me, it’s my lunch.',
    'I’ll buy anything with an edge on it. I won’t ask who was holding it.',
    'Potions are fresh this week. Fresh for potions.'] },
  hank: { opens: 'smith', place: 'anvil', when: { beat: 'drownedKeep' }, ask: 'Can you look at my weapon?', back: 'Back outside', hello: [
    'For you, I put down whatever I’m holding.',
    'Let’s see. Oh, you’ve been hitting shells with this.',
    'Give it here. Tess, more coal. Please. I said please.'] },
  jo: { opens: 'smith', when: done('redmoon.holdUntil'), ask: 'Can you look at my weapon?', back: 'Back to the market', hello: [
    'Put it down here! Gently. Little Paul doesn’t mind, but Winifred’s asleep.',
    'You’ve been hitting things with this. GOOD. Let’s have a look at it!',
    'I did hooks all morning. Give me something with an edge on it, please.'] },
  marl: { opens: 'stones', when: NEW.noStones ? { done: 'never' } : done('redmoon.knot'), ask: 'Can you look at my stones?', back: 'Back to the market', hello: [
    'Stones on the table. Don’t talk over them.'] },
  merry: { opens: 'gambler', ask: 'Deal me three.', back: 'Not tonight', hello: [
    'Same three cards as always. I carried them up all those stairs, so be nice to them.',
    'Three to one you pick the middle one. Everybody picks the middle one.',
    'They’re honest cards. They’re the only honest ones in the family.'] },
  hazel: { opens: 'wares', when: done('redmoon.lights'), ask: 'What do you sell?', back: 'Back to the market', hello: [
    'We sell what you need. It’s on the sign. If you need something else, that’s a different shop.',
    'Go ahead, touch everything. Grandma would’ve said don’t.',
    'It’s all in the book. Two coppers in, one boot out.'],
    goods: [
      { id: 'soap', name: 'Soap', price: 3, note: '“It floats. I don’t know why that matters, but people ask.”', after: [
        'You smell like somebody’s favorite aunt. It lasts until the next cave.', 'You drop it. It’s very good at being dropped.', 'You’re the cleanest person who has ever fought a barrel.'] },
      { id: 'string', name: 'String', price: 2, note: '“You’ll need it. I don’t know what for. That’s what string is.”', after: [
        'You put it in your pocket. It ties itself to everything else in there.', 'More string. You could reach the first piece with it.', 'That’s a lot of string for somebody with no kite.'] },
      { id: 'leftBoot', name: 'One left boot', price: 2, once: true, note: '“Don’t ask me who wants one left boot. Someone will.”', after: [
        'It fits. Hazel doesn’t say anything, but she writes it down.'] },
      { id: 'rightBoot', name: 'One right boot', price: 60, once: true, needs: 'leftBoot', note: '“It was under the counter the whole time. You never asked.”', after: [
        'Now you have two boots, for over your boots. Hazel underlines it in the book. Twice.'] },
    ] },
  bet: { opens: 'wares', ask: 'What have you got in the crates?', back: 'Back to the market', hello: [
    'It’s lemons. You can ask what else there is, but it’s going to be lemons.',
    'Pick one that looks back at you. That’s how you know it’s awake.',
    'They’re small. They’re sour. They try. I’ve got cousins like that.'],
    goods: [
      { id: 'lemon', name: 'A lemon', price: 2, note: '“Four years on the tree, that one. Eat it slowly.”', after: [
        'You eat it. Your left eye closes, all by itself.', 'You eat it. Bet watches you do it. “Nobody ever eats them here,” she says. “It’s nice.”', 'You eat it. Nothing closes this time. You’re getting used to them, and that’s a little sad.'] },
      { id: 'marmalade', name: 'A spoon of marmalade', price: 12, note: '“From before. There’s one jar left, and it still thinks it’s summer. One spoon.”', after: [
        'It tastes like somebody opening a window.', 'It tastes like a morning. You had forgotten that they have a taste.', 'It tastes like being called in for breakfast.'] },
      { id: 'lemonBadge', name: 'A badge shaped like a lemon', price: 5, once: true, note: '“It’s mostly just a lemon. There’s a pin in it.”', after: [
        'You pin it on. It drips. You decide that you like it.'] },
    ] },
  tansy: { opens: 'wares', ask: 'Do you have any buttons?', back: 'Back to the market', hello: [
    'A button, dear? Hold still, let me look at you. …Three buttons.',
    'They all came off something nice. That’s what makes them sad, and that’s what makes them cheap.',
    'Take your time, dear. Nobody was ever in a hurry for a button until it was too late.'],
    goods: [
      { id: 'hornButton', name: 'A horn button', price: 3, note: '“Plain, and it stays on. I’ve known husbands you couldn’t say it about.”', after: [
        'You sew it on. Your coat closes all the way for the first time this year.', 'You sew it on next to the other one. They get along.', 'You’ve run out of holes, so you sew it on for looks.'] },
      { id: 'glassButton', name: 'A glass button', price: 8, note: '“Hold it up to the moon, dear. There you go. Now you’ve got two.”', after: [
        'It turns red, then green, then red. You nearly walk into the fountain.', 'You keep it in your hand for a while. It gets warm before you do.', 'You hold it up again. She’s still in there.'] },
      { id: 'lostButton', name: 'A button of yours', price: 4, when: done('redmoon.nobodyMissesIt'), note: '“This one fell off your coat, dear. Just now. While we were talking.”', after: [
        'You sew it back on. There’s a different one missing.', 'You sew that one back on, too. Tansy says you should really be more careful.', 'At this point it’s more of a rent.'] },
    ] },
  fishman: { opens: 'wares', ask: 'What’s fresh?', back: 'Back to the quay', hello: [
    'EVERYTHING’S FRESH! Some of it since YESTERDAY!',
    'LOOK at it! Go on, LOOK at it! That’s FREE! After that it’s four coppers!',
    'You look like a person with ROOM for a SQUID!'],
    goods: [
      { id: 'squid', name: 'A squid', price: 4, note: '“TEN ARMS! And not ONE of them ever helped me with the CART!”', after: [
        'You eat it on the spot. It’s the freshest thing that has ever held on to your sleeve.', 'It’s chewy. You’ll be done with it around the next town.', 'You and squid have an understanding now.'] },
      { id: 'fish', name: 'A whole fish', price: 6, note: '“It’s looking at you! It LIKES you! It looks at everybody like that!”', after: [
        'You carry it around for a while. Then a gull carries it around.', 'The same gull is waiting. It has brought a friend.', 'You hold it up without being asked. The gull nods. This is your life now.'] },
      { id: 'fishSoup', name: 'A cup of fish soup', price: 3, note: '“My WIFE makes it, and I SHOUT about it! Twenty years! It WORKS!”', after: [
        'It’s hot and it’s salty, and for a whole minute your feet are dry.', 'You drink it on the quay and watch the lamps. Nobody needs anything from you.', 'She puts an extra piece in, now. Nobody shouts about that.'] },
    ] },
};
