// THE FIRST WALK INTO STAIRWATER: one long camera move. The moon, then along her rope over the roofs to the bell tower, then back
// down the whole hill to the hero on the quay. Keys: [second, x, height, z, yaw, up]. yaw: degrees, 0 north, 180 south, turning right.
// up: degrees above the horizon. The last key is replaced by the usual camera, so the game takes over without a cut.
export const ARRIVAL={
  id:'redmoon.arrival',seconds:23,title:{at:15.2,name:'Stairwater',under:'Redmoon Coast'},
  black:1.6,                                                       // fades in from black
  keys:[
    [0,   64,50, 34, 138,54],                                      // stars, and the broken land hanging in them
    [3.2, 60,50, 30, 160,34],
    [6.2, 54,50, 22, 172,21],                                      // the moon, and what is tied around her
    [8.0, 50,51, 16, 184,27],
    [10.0,46,52,  8, 246,43],                                      // up the rope, over the roofs
    [12.2,41,53,  0, 304,24],
    [14.0,34,54,  2, 326,8],                                       // the tower it is tied to
    [16.4,18,52, 34, 350,-14],                                     // and then the city, falling away below
    [18.7, 8,47, 98, 358,-23],                                     // the whole hill, with the Lantern Steps down the middle
    [20.7,12,37,125, 360,-31],                                     // the harbor and the green water
    [23,  20.5,14,124, 360,-52]
  ],
  hum:[3.2,8],creak:[9.2,12.4]                                      // when her low note and the rope are heard
};
