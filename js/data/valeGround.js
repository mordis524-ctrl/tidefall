// BELLWAKE'S PAINTED GROUND (switch valeGround): colors only. Code: js/kit/groundStrokes.js, js/bellwake/brush.js.
// base = most of it, deep = hollows and the feet of the blades, light and tip = where the sun lies
export const PX=16;          // pixels per meter of a painted square (12 before)
export const MEADOWS={
  orchard:{base:'#4fa863',deep:'#1f6f63',mid:'#3f9560',light:'#8fcf5c',tip:'#d8f089',bloom:['#ff9ec4','#fff1d6','#ffd45e']},
  honey:{base:'#9aa845',deep:'#5a6d3a',mid:'#8a9a3e',light:'#dcc552',tip:'#ffee95',bloom:['#ff8a4a','#fff3cf','#ffd23f']},
  reef:{base:'#35a08e',deep:'#1d5f80',mid:'#2c8f88',light:'#69cfae',tip:'#c4f7d2',bloom:['#ffb7e4','#c9a6ff','#fff0c4']},
  hollow:{base:'#4c86ac',deep:'#3f5aa0',mid:'#477fae',light:'#6cc4b8',tip:'#c4f7dc',bloom:['#ff9fd6','#9ff2ff','#e6d2ff']},
  crown:{base:'#6b7fb4',deep:'#474a90',mid:'#6379b0',light:'#96bcc6',tip:'#dcf3e2',bloom:['#ffb3dc','#fff1f5','#ffe58a']},
};
export const TRACK={shade:'#3b2350',edge:'#a3685a',base:'#cf9676',light:'#f2c9a2',stones:['#c9a68e','#b795a0','#dcbd98','#a88a9c'],stoneLight:'#ffe9c4'};
export const LAMP='#ffb95a';
// how full the forest is: a tree stands only where the soft noise is above `from`. Groups with clearings between them, not an even forest.
export const GROVES={size:19,from:.40};
// the petals keep their painted color in the new light; the soft shade under trees and bushes
export const PETALS=[1.2,1.2,1.3];
export const SHADE={color:'#1b2a5c',strength:.62};
// the round places where the roads meet: rim and floor
export const ROUND={rim:'#a3685a',floor:'#e2b08a'};
// LOOKS (switch roundPaving): the same places paved: rings of worn stones around a flower of glass, moss in the gaps, petals blown together
export const PAVING={joint:'#855a62',stones:['#dcb592','#cfa38d','#e6c5a0','#c59a94','#d6b3a6','#e0bb8e'],light:'#ffe9c6',shade:'#8f6270',
  moss:['#4f9a5c','#7fbf5e'],petals:['#ff9ec4','#ffd9e2','#fff1d6'],flower:['#2f9d98','#66d0c0','#ffd978','#fff3cf'],rim:'#6d4a5a'};
export const BROOK={damp:'#2a4a5a',sand:'#cda884',foam:'#e9fff4',edge:'#7fe6d6',shallow:'#46cbc9',mid:'#26a5b8',deep:'#1f7fa6',light:'#a6f4ea',stones:['#8a86a8','#a99ab0','#c4ab9c']};
