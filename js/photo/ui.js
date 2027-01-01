// WHAT NEVER GOES INTO A SAVED PICTURE (docs/PHOTO.md): signs, names, bars, rings and arrows that float in the world. Everything made of html is left out by itself,
// because only the 3D picture is saved.
//   uiOnly(thing)     once, where a sign of its own is made: stays on the screen, never in a picture
//   o.userData.ui     the same for things that come and go (only directly in the scene)
// This file is tiny and imports nothing, so everybody may use it.
export const notInPictures = new Set();
export const uiOnly = o => { notInPictures.add(o); return o; };
export const plainInk = new WeakMap();          // an outline that was colored (js/elites.js) -> the ordinary line it had before
