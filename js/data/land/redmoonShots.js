// WHERE THE CAMERA LOOKS WHILE A STORY TELLS OF SOMETHING FAR AWAY: the moon, the bay, the whole hill. (js/land/story.js, js/land/views.js)
// 'scene' or 'scene/3' (the line's place in the quest file, from 0) -> {from, to, seconds}: true heights, from = the eye, to = what it looks at.
// room = inside that room, meters from its middle; piece = a part of the room that is only shown for this. false = back to the people who talk.
// A picture stays until the next one, or until the talk is over. go = what happens in the world at that moment:
//   free, hold   the moon turns over to how she is afterward (js/land/moonState.js)
//   sail         the lamps of the bay leave, one behind the other        dawn   the one minute of sunrise
const HILL=[3,20,34],BAY=[-20,36,-39];
export const SHOTS={
  // the fighters: on your back in the ring, there is something to see
  'down.ceiling':{room:'countHouse',piece:'count_ceiling',from:[1.3,.7,3.2],to:[2.1,7.6,.2],seconds:3},
  'down.nine':false,
  'down.winner.sun/1':{room:'countHouse',piece:'count_ceiling',from:[1.3,.7,3.2],to:[2.1,7.6,.2],seconds:3},
  // main 2: out among the lamps, and the city from there
  'lights.row':{from:[34,3.4,150],to:[-2,17,20],seconds:5},
  // main 4: a hill that isn't a hill
  'moor.pasture':{from:[-64.5,37.4,-120.5],to:[-71,39.6,-156],seconds:4},
  'moor.caught':{from:[-67.5,43.5,-149.5],to:[-70.4,42.2,-156],seconds:1.6},
  'moor.walk':{from:[-66,36.4,-134],to:[-71,39.8,-156],seconds:4},
  'moor.last/1':{from:[-67.8,38.6,-145],to:[-71.2,42.4,-156],seconds:3},
  'moor.no':{from:[-64.5,37.4,-120.5],to:[-71,39.6,-156],seconds:5},'moor.baa':{from:[-66,37.4,-140],to:[-71,39,-156],seconds:5},
  // main 4: everything, from Bald Tor; then the moon, close
  'moor.tor':{from:[74,46.5,-157],to:[-2,20,40],seconds:4},
  'moor.tor/1':{from:[74,46.5,-157],to:[96,82,-4],seconds:4},
  'moor.tor.parcel':{from:[76,47.5,-158],to:[98,88,-4],seconds:3},
  'moor.tor.parcel/2':{from:[74,48,-157],to:[-2,16,20],seconds:4},
  'moor.tor.turn/1':{from:[76,47.5,-158],to:[98,88,-4],seconds:3},
  // main 7: the Hitch from above, with his one last loop, and how he comes undone
  'when.loop':{from:[7,42,-25],to:[3,31,-43],seconds:2.5},
  'when.loop.open':{from:[1,44,-24],to:[3,31,-43],seconds:5},
  // main 7: she goes
  'when.free.open/2':{from:[-8,38,-20],to:[13,84,130],seconds:4},
  'when.free.moon/1':{from:[-8,38.6,-20],to:[13,86,130],seconds:6,go:'free'},
  'when.boats':{from:[24,13,97],to:[62,2,190],seconds:5,go:'sail'},
  'when.boats.dawn':{from:[-18,37,-39],to:[10,29,118],seconds:8,go:'dawn'},
  // main 7: she stays
  'when.hold.bow/1':{from:[2,57,-27],to:[-.2,60,-44.8],seconds:4,go:'hold'},
  'when.hold.ask/2':{from:[-8,38,-20],to:[13,84,130],seconds:5},
  'when.turned':{from:BAY,to:[14,6,190],seconds:4},
  'when.turned.wave/1':{from:[26,5,150],to:HILL,seconds:9},
  // main 8: one look back
  'way.home':{from:[25,4.5,132],to:HILL,seconds:5}
};
