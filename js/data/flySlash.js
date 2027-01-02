// NOLAN'S SLASH THROWS A CRESCENT (switch `flySlash`; the owner, Jan 1, 2027, 11:07 pm: "feels weak ... a short, bright flying crescent off the blade. Same damage, but it reaches farther, with a heavier hit and sound", the spin "a little bigger and brighter").
// The swing hits right away as before. Whoever stands farther away is hit when the crescent reaches him, once, for the same damage. Rules: js/game/heroMoves.js. Look: js/fx/flySlashFx.js, `flyCrescent` in js/data/animations.js.
export const FLY_SLASH = {
  range: 9, wide: 2.6, speed: 25,          // meters it flies (the swing alone reaches 3.4), how wide it cuts, meters a second
  weight: 'heavy',                         // how both hits feel (js/data/hitFeel.js). Before: medium. Heavy also makes a normal enemy flinch for a moment, never an elite or a boss
  sounds: [['nightDash', { volume: 1.5, pitch: .82 }], ['slam', { volume: .5, pitch: 1.25 }]],          // over the old one: a blade cutting the air, and a low push
};
export const BIG_SPIN = { radius: 1.14, glow: 1.3, thickness: 1.2 };          // times what it was. The hits reach as far as the light does
