// CO-OP: the one shared switchboard. Solo play: `coop.on` is false and nothing here is ever called.
// js/coop/lobby.js fills in the connection before the world is built; js/game/coopGame.js and coopFoes.js fill in the rest.
//   on      this page is a co-op game        live   both players are in and the fight runs
//   host    this browser runs the enemies    guest  this browser shows what the host's browser says
//   friend  the other hero as this browser knows it (null while nobody is connected)
//   demo    DEMO: real heroes of the demo (js/demo/coop.js)    heroId = which one    lift = the level both fight with (0 = each his own)
//   tier    STORY: the host's difficulty, as the friend's browser heard it (js/game/coopGame.js)
//   token   the host's right to the code    moving   both are on their way to the next place (js/coop/gate.js)
export const coop = {
  on: false, host: false, guest: false, live: false,
  code: '', name: 'Hero', seed: 0, strong: false, link: null, friend: null, demo: false, heroId: null, lift: 0, token: '', moving: false, tier: null,
};
globalThis.tfCoop = coop;   // for automated checks
