// ITEMS IN 3D (Dec 22): the real weapon, Tidestone or egg floating out of a reward card, and the turning weapon in the Bag's
// hover card. Looks only. Code: js/items3d/. Every number and color for them is here.
export const ITEM_3D = {
  cards: true,   // 3D REWARD CARDS: false = the flat picture on the card, as before
  bag: true,     // 3D WEAPON IN THE BAG'S HOVER CARD: false = the small flat picture, as before
};
// To compare without changing anything: add &flat=cards, &flat=bag or &flat=all to a game link.
{
  const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('flat');
  if (q) for (const k of q === 'all' ? Object.keys(ITEM_3D) : q.split(',')) if (k in ITEM_3D) ITEM_3D[k] = false;
}

export const ITEM_LIGHT = {
  sky: '#fff6ea', ground: '#6a5a9c', fill: 1.15,          // soft light from everywhere
  key: '#fff1da', keyPower: 2, keyFrom: [-2.6, 3.6, 5],   // the main light, from the top left
  rimPower: 1.2, rimEdge: 2.8,      // edge light in the rarity color: strength, and how thin (higher = thinner)
  rimOn: { weapon: 1, stone: .4, egg: .38, gold: .5 },   // less of it on round and faceted things, so they keep their own colors
  shine: .45, shineSize: 34,         // the moving highlight on blades and gems: strength, tightness
  rich: 1.22,                        // color strength (1 = as painted)
  shells: 5, shellReach: .05,        // soft glow around glowing parts: layers, and how far it reaches (weapon lengths)
};
export const CARD_SHOW = {
  turn: .75,        // eggs and gold keep turning: speed, radians a second
  sway: .78, swayTime: 7.5,   // weapons and Tidestones: how far they swing either side of their best face (radians, .78 = 45 degrees), seconds for one swing there and back
  step: .9, drift: .06,       // each card starts its swing a little later (radians) and takes a little longer (share), so they never move as one
  tilt: -.42,       // how far a weapon leans, radians
  size: 1.02,       // a weapon's height on the card (1 = the card's own height)
  gem: .56, egg: .66, gold: .6,   // a Tidestone, an egg and the gold, in card heights
  goldView: .5,     // the gold is seen a little from above, radians
  lift: .035,       // how high it floats above the middle, in card heights
  bob: .014, bobTime: 3.4,   // gentle up and down: how far, seconds for one round
  rise: .85,        // seconds to float up out of the card
  spinIn: 6.283,    // the flourish: one full spin while it rises, radians
  wake: .2,         // seconds after the flip starts before it comes out (the card is past its edge then)
  lean: .35,        // how much it follows the pointer on a card
  maxPixels: 4.4e6, // drawing size limit on very large screens
};
// BAG'S HOVER CARD. Same swing. room = air around the weapon (1 = none). gap = pixels between the card and the Bag's own things. idleOff: seconds unused before the 3D view is put away; keep = weapons held ready
export const BAG_SHOW = { sway: .78, swayTime: 6.5, tilt: -1.3, stillTilt: 0, room: 1.14, gap: 12, idleOff: 20, keep: 3 };
// How strong each rarity glows on a card. halo = light behind the item, rim = edge light, rays = turning light rays,
// burst = the flash when it comes out, motes = small rising lights. The color itself is the rarity's own (RAR in js/data/items.js).
export const RARITY_GLOW = {
  common:    { halo: .34, rim: .6,  rays: 0,   burst: 0,   motes: 0 },
  magic:     { halo: .5,  rim: .9,  rays: 0,   burst: 0,   motes: 0 },
  rare:      { halo: .58, rim: 1,   rays: .16, burst: .35, motes: 6 },
  epic:      { halo: .66, rim: 1.1, rays: .26, burst: .5,  motes: 9 },
  legendary: { halo: .8,  rim: 1.3, rays: .5,  burst: 1,   motes: 16 },
  named:     { halo: .85, rim: 1.35, rays: .5, burst: 1,   motes: 16 },
};
// THE FLAT PICTURES of the Blender weapons (tools/item-pictures.mjs draws them from the models with the same light).
// yaw = turned aside, pitch = head or tip toward you (makes it bigger, by weapon type), ink = outline and edge = thin light line around it
// (shares of the picture), bloom = glow of the glowing parts, pixels and colors = the file.
export const ITEM_PICTURE = {
  size: 384, colors: 256, yaw: .5, fov: 38, pitch: { staff: .36, wand: .34, totem: .3, mace: .3, sword: .3, sword2h: .36, dagger: .3, other: .32 },
  rim: '#a9dcff', rimPower: .3, ink: .0062, inkColor: '#150a24', edge: .005, edgeColor: 'rgba(255,238,206,.5)', bloom: 1, bloomSize: .03,
};
