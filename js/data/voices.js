// MUMBLE VOICES: the little sounds people make while their words appear (js/talk/mumble.js). One line per person.
// pitch = how high (Hz), sway = how much it goes up and down, pace = syllables a second, size = the size of the head the
// sound comes from (under 1 = small and bright, over 1 = big and dark), breath = air in the voice (0 to 1),
// buzz = 'soft' | 'reed' | 'round', bounce = extra lift on the first syllable of a word.
export const VOICES={
  pella:  {pitch:236,sway:.24,pace:8.4,size:.98,breath:.10,buzz:'round',bounce:.12},   // the baker: warm, always out of breath
  wick:   {pitch:118,sway:.12,pace:6.4,size:1.16,breath:.16,buzz:'reed',bounce:.03},    // the cobbler: low and dry
  nim:    {pitch:305,sway:.34,pace:9.6,size:.86,breath:.08,buzz:'soft',bounce:.2},     // the bell keeper: quick, like small bells
  else:   {pitch:352,sway:.3,pace:7.2,size:.8,breath:.26,buzz:'soft',bounce:.16},      // Else: light, and every step is new
  master: {pitch:98,sway:.16,pace:5.6,size:1.24,breath:.2,buzz:'round',bounce:.04},    // the Class Master: slow and deep
  smith:  {pitch:92,sway:.1,pace:5.9,size:1.3,breath:.12,buzz:'reed',bounce:.05},     // the blacksmith: low, few words
  gambler:{pitch:268,sway:.4,pace:9.2,size:.94,breath:.1,buzz:'round',bounce:.24},   // Merry Copperluck: always about to laugh
  minnow:{pitch:262,sway:.28,pace:8.4,size:.92,breath:.18,buzz:'round',bounce:.10},   // the girl at the fire: warm, a little careful
  darkWater:{pitch:132,sway:.08,pace:4.2,size:1.3,breath:.5,buzz:'soft',bounce:.02},   // the voice in the dark water: soft and sad
  hero:{pitch:168,sway:.14,pace:7,size:1.04,breath:.16,buzz:'soft',bounce:.05},
  wendell:{pitch:108,sway:.14,pace:5.8,size:1.2,breath:.2,buzz:'round',bounce:.04},  // the boatman: old, warm, in no hurry (the same numbers as in js/data/people/redmoon.js)
  letter: null,                                                                       // paper doesn't talk
  anyone: {pitch:190,sway:.2,pace:7.6,size:1,breath:.12,buzz:'round',bounce:.08}
};
export const SPEECH={
  volume:.55,           // the Voices slider starts here (saved per machine)
  longest:3.6,          // seconds: a longer line is mumbled faster at the end of its sentences, never longer than this
  comma:.11,stop:.2     // seconds of quiet
};
// Vowels as two throat tones (Hz) and how open the mouth is. A letter picks one, so the same word always sounds the same.
export const VOWELS={a:[760,1220,1],e:[520,1880,.85],i:[330,2280,.7],o:[500,890,.95],u:[350,760,.75]};
