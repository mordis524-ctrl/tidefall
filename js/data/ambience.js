// The quiet sounds of Bellwake Vale: birds, wind and water. Every number is here, the sounds are made in js/audio/ambience.js.
// Switch: valeSounds (js/data/newLooks.js). They follow the Volume slider. Hear them: tools/ambience-check.mjs writes a sound file.
export const AMBIENCE = {
  all: .8,                                        // everything below together
  // loudness of each layer when it is at its fullest
  beds: { wind: .26, leaves: .07, brook: .17, sea: .3, fall: .23 },
  // meters from the player: full up to the first number, gone at the second
  reach: { brook: [4, 28], sea: [6, 50], fall: [5, 42] },
  gust: { every: [5, 11], low: .45, high: 1 },    // the wind swells and falls, seconds between two swells
  swell: { every: [5.5, 8.5], low: .3, high: 1 }, // one wave rolling in on the shore
  // how windy it is in each part of the Vale (names: region() in js/zones/bellwake.js), and who sings there
  places: {
    orchard: { wind: .8,  birds: ['song', 'song', 'twoNote', 'trill'], every: [2.4, 7] },
    honey:   { wind: .9,  birds: ['twoNote', 'trill', 'song'],         every: [3, 8] },
    reef:    { wind: 1,   birds: ['trill', 'twoNote'],                 every: [4, 10] },
    hollow:  { wind: .7,  birds: ['coo', 'coo', 'twoNote'],            every: [5, 12] },
    crown:   { wind: 1.25, birds: ['coo', 'trill'],                     every: [6, 13] },
    hill:    { wind: 1.25, birds: ['twoNote', 'trill'],                 every: [6, 13] },   // outside the round Vale: Lookout Hill
    cave:    { wind: .15, birds: [],                                   every: [9, 9], brook: .35 },
  },
  birds: { song: .1, twoNote: .085, trill: .065, coo: .15 },
  answer: .35,                                    // how often another bird answers from the other side
  fight: { beds: .45, calmAfter: 5 },             // enemies are awake near you: the birds stop, the rest steps back, and it takes this many seconds to trust the peace again
  near: 24,                                       // meters: closer enemies than this count as a fight
};
