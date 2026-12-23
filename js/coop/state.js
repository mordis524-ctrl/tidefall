// CO-OP: the one shared switchboard. Solo play: `coop.on` is false and nothing here is ever called.
// js/coop/lobby.js fills in the connection before the world is built; js/game/coopGame.js and coopFoes.js fill in the rest.
//   on      this page is a co-op game        live   both players are in and the fight runs
//   host    this browser runs the enemies    guest  this browser shows what the host's browser says
//   friend  the other hero as this browser knows it (null while nobody is connected)
export const coop = {
  on: false, host: false, guest: false, live: false,
  zone: null,      // LAND: the open land the two play in (COOP.lands), null = the Keep
  code: '', name: 'Hero', seed: 0, strong: false, link: null, friend: null,
};
globalThis.tfCoop = coop;   // for automated checks
