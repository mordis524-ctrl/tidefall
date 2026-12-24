// INTERFACE SIZE: the three choices in Settings, as a share of the size the screens were drawn in (Large = exactly that).
//   fight    everything on the picture while you play: health, abilities, status row, boss bar, map corner, messages
//   boss     a boss's health bar: its frame is full of small painted things that would vanish, so it shrinks only a little
//   window   the Bag and its tabs, conversations: they fill the picture anyway, so Medium keeps them whole (a blind judge read the smaller Bag
//            clearly worse, 6.7 against 7.7, and the owner has a hard time with small words)
//   panel    windows made in plain pixels: pause, settings, shops, travel, the map
// Used by js/ui/size.js, which hands them to css/uiSize.css.
export const UI_SIZES = {
  small: { name: 'Small', fight: .7, boss: .85, window: .84, panel: .81 },
  medium: { name: 'Medium', fight: .8, boss: .94, window: 1, panel: .87 },
  large: { name: 'Large', fight: 1, boss: 1, window: 1, panel: 1 },
};
export const UI_SIZE_FIRST = 'medium';   // for everybody who never picked one
export const UI_FLOOR = .62;             // window: one design unit never gets smaller than this many pixels because of the choice (the smallest words are 21 units: 13 px)
export const UI_GROW = 1.1;              // plain pixel windows may grow this much on screens bigger than 1920 x 1080 (never past Large)
