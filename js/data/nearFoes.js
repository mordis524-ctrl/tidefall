// HOW THE FOES OF THE DANDLEDOWN ARE PAINTED FOR THE CAMERA BEHIND THE HERO (switch nearFoes, js/fx/nearFoes.js).
// The thick black line was made for a camera high above. From close by it scribbles over petals, whiskers and chins.
//   giants: no line at all. The form is in the paint (a second picture: tools/atelier/bloomland/clockmane_near.py) and in this light
//     shade   from the side away from the sun to the side in it: [where, how bright] in soft steps instead of four hard ones
//     glow    how much of his paint shines by itself (the old look: .104)
//     gain    his paint times this, before the light: keeps cream and yellow from turning white in the sun
//     edge    a darker warm band where the body turns away: [starts, full, how much], its color, and how much of it petals keep
//     rim     how much of the game's bright edge light he takes
//     knee    brightness above this is held back, so highlights keep their color
//   small: a thinner line in the dark tone of the body's own colors. near / far = how wide (1 = the black one), depth = how dark
export const NEAR_FOES = {
  giants: {
    clockmane: { pic: 'assets/models/blender/bloomland/clockmane_near.webp', shade: [[0, .34], [.38, .46], [.62, .82], [1, 1]], glow: .055, gain: .80, edge: [.42, .02, .50], edgeColor: [.52, .20, .10], rim: .10, knee: .62, color: 1.08, face: [.24, .36],
      seed: { middle: [0, 2.46, 1.10], from: .62, to: 1.42, root: '#e79a3c', half: '#cdb6d8', tip: '#fff6e4', web: '#a78fc0', under: '#c9a9b4', shade: .30, strong: .92, crown: .9, most: 260, sink: .36 } },   // seed: his white mane, from the middle outward, like the big dandelion clocks around him. crown: stars farther out than this become painted seeds, at most so many, sink = how deep their stalks go in, web = the color between their hairs, under = the puffs below them. face: asleep he looks at the sun; from down here one saw only his chin, so neck and head bow a little (radians)
    pickmenot: {},                                                     // only the line goes
  },
  small: { near: .62, far: 1, from: 9, to: 22, depth: .20, warm: [.42, .16, .16],
    shade: [[0, .36], [.36, .48], [.66, .84], [1, 1]], brush: .55, drawn: .92, calm: [.93, .86, .80], own: .13, edge: [.45, .04, .38], edgeColor: [.55, .28, .22] },   // the paint: soft steps, brush strokes at half strength, or nearly all of it (drawn) for the picture made for close by (calm = the color between them), a little light of its own, a darker warm band at the edge   // from, to = metres from the camera between near and far
};
