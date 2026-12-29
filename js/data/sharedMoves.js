// SHARED MOVES (heroes-test.html only, the game itself doesn't read this): one set of moves, the Warrior's, for every hero. The code: js/sharedMoves/.
// WHICH WEAPONS A HERO MAY HOLD is not in here but where it has always been: `weapons` in js/data/classes.js. A hero knows every move all the same: give a class a
// new kind of weapon there, and she can fight with it at once. What a weapon does decides the weapon, not the hero:
//   blade = the Warrior's three hits   cast, shoot = the hero's own arm move from far away, his legs go on running
export const STYLE = { sword: 'blade', sword2h: 'blade', axe: 'blade', mace: 'blade', dagger: 'blade', staff: 'cast', totem: 'cast', wand: 'cast', bow: 'shoot' };          // by type (TYPE_OF in js/data/grips.js)
export const SHARED = ['heroRogue', 'heroRanger', 'heroStarweaver', 'heroSummoner', 'heroMage', 'heroNolan'];          // bodies (js/models.js) that get his moves fitted. heroSolar is the master
// how the numbers of the Warrior's hits (js/data/openCombat.js) become each hero's own. Damage in a second stays what the class has today: his beat is .48 s, hers is in js/data/classes.js
export const FAR = {
  hit: { cast: .13, shoot: .09 },          // the shot leaves this long after the button: when the hand is there
  cone: 60, lock: 22,                      // soft aim: enemies this many degrees to each side
};
export const ARMS_OWN = { gait: 1, air: .75 };          // with a staff or a bow: this much of her own arms stays while the master's walk and jump move the rest, or the staff would swing like a sword
