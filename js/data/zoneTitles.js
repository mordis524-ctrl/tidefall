// ZONE TITLES: the picture and lettering of each place (made by tools/atelier/zone_titles, saved in assets/art/titles/).
// Shown by js/zoneTitle/zoneTitle.js. A new place = a line here plus its three pictures: <id>.webp (the whole picture),
// <id>-light.webp (the same picture under a second light, seen through the moving beam), <id>-small.webp (the letters alone).
//   name    what a screen reader says        sky    colors behind the small lettering while a later visit loads, top to bottom
//   edge    fills the borders on very wide or tall screens
//   sound   a name from js/audio.js
//   link    scored 8 or under: shown only with &new=zoneTitles until its picture is better
//   bits    what drifts in front: look (petal, leaf, snow, ember, mote), how many, colors, up = it rises
//   art     wears the pictures of this name instead of its own id's
//   skip    a rule that leaves the picture out this time
import { NEW } from './newLooks.js';
import { PASS, hasNote } from './land/bloomPass.js';
export const ZONE_TITLES = {
  drownedKeep: { name: 'Drowned Keep', sky: ['#0b4a78', '#1795a8', '#0b5f7c'], edge: '#0d4f74', sound: 'wakeTide',
    bits: [{ look: 'mote', n: 20, up: true, colors: ['#fff3c4', '#b8fff2', '#ffe08a'] }] },
  iceCaverns: { name: 'Ice Caverns', sky: ['#1a1468', '#3f4cc4', '#1d1a7a'], edge: '#1a1566', sound: 'wakeFrost',
    bits: [{ look: 'snow', n: 34, colors: ['#ffffff', '#dff4ff'] }] },
  emberDepths: { name: 'Ember Depths', sky: ['#1d0a2c', '#7a1e34', '#2a0a26'], edge: '#2a0b28', sound: 'wakeFire',
    bits: [{ look: 'ember', n: 34, up: true, colors: ['#ffb43c', '#ff7a1e', '#ffe08a'] }] },
  bellwake: { name: 'Bellwake Vale', sky: ['#6a78d8', '#e79ac4', '#8a5aa8'], edge: '#7a5aa0', sound: 'soulChime',
    bits: [{ look: 'petal', n: 24, colors: ['#ff9fbe', '#ffd0dc', '#ff7fa8'] }] },
  newBellwake: { get art() { return NEW.halfstormCard ? 'halfstorm' : undefined; } /* HALFSTORMCARD: letters only (halfstorm-small.webp), so no big picture */, skip: () => NEW.evershore || NEW.halfstormCard /* the opening says the name itself, over the real land */, name: 'Halfstorm', sky: ['#241f4c', '#8f6ab0', '#e889a8'], edge: '#2a1048', sound: 'soulChime',   // NEWVALE: half storm, half bloom (tools/atelier/zone_titles/place_halfstorm.py). The files keep the zone's id
    bits: [{ look: 'petal', n: 24, colors: ['#ff9fbe', '#ffd0dc', '#ff7fa8'] }] },
  bloomland: { name: 'The Dandledown', sky: ['#1c6ed0', '#6cc0f0', '#5aa848'], edge: '#2f7a4a', sound: 'soulChime',
    skip: () => NEW.squeeze && hasNote(PASS.first),      // through the pass with real rock: the run goes on without a cut, and the same lettering comes in its film (js/land/bloom/arrive.js)
    bits: [{ look: 'mote', n: 26, up: true, colors: ['#ffffff', '#fff6d8', '#f0e4ff'] }] },
  applebellGreen: { name: 'Applebell Green', sky: ['#2f8fdc', '#8fd6ea', '#4f9a4a'], edge: '#3a8a6a', sound: 'soulChime',
    bits: [{ look: 'leaf', n: 9, colors: ['#8fd84a', '#cdee62', '#4fae3a'] }, { look: 'petal', n: 13, colors: ['#ffffff', '#ffd6e0', '#ffb8cc'] }] },
};
export const TITLE_TIME = {
  big: 4.2,        // seconds the first visit stays up at least (any key or click ends it as soon as the place is ready)
  linger: 1.5,     // seconds the small lettering stays over the game on later visits
  longest: 45,     // seconds after which it goes away even if something never finished loading
};
