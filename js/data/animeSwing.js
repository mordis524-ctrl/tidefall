// ANIME (switch `animeSwing`): the new Warrior's third hit with two strong poses and a very quick cut between them (the owner, Dec 26: fast, "anime realistic").
// The poses and their times: tools/blender-heroes/rig/solar_anime.py (clip ani_light3 in assets/models/open/solar_moves.json). What the game adds (js/openCamera/body.js):
export const ANIME = {
  plant: .18, go: .14,                     // his legs stay in the lunge until this long after the blow, then take this long to run again (plant = MOVE.freeBig, js/data/openCombat.js)
  stretch: .32, from: 14, full: 34,        // the blade is drawn up to this share longer; begins at `from`, whole at `full` (how quickly it turns, radians a second)
};
