// STRANGE THINGS: rare events in the open world (js/strange/). Every odd, time and gift is here.
// At each tick of the event clock (js/bellwake/events.js, every 4 to 6 minutes) the dice in js/strange/dice.js decide:
// usually a common event, now and then one of these. Something this hero hasn't seen comes first within its kind.
export const ODDS={strange:1/25,rare:1/100,once:1/400};
// What the screen shouts (js/strange/callout.js). Common events and the quiet secrets never shout.
export const SHOUT={strange:['Rare','Event'],rare:['Ultra','Rare','Event'],once:['Legendary','Rare','Event']};
export const THINGS={
  rainUp:{kind:'strange',seconds:40,
    // what comes up out of the ground: how many, and what you get for catching one
    buried:[
      {what:'coins',n:5,gift:{gold:[9,15],coins:4}},
      {what:'gem',n:1,gift:{stones:1},line:'A Tidestone, still wet on the wrong side.'},
      {what:'boot',n:1,line:'A boot. Left foot. Somebody is walking home crooked.'},
      {what:'fish',n:1,gift:{potions:1},line:'One very offended fish. It slaps your hand and swims off, up.'}],
    from:3,until:31,          // seconds in which things come up
    near:[2.4,8.5],           // metres from the hero
    rise:.5,reach:1.7,high:2.6},   // metres per second; how close and how high you can still grab it
  honestThief:{kind:'strange',seconds:26,
    share:.1,least:40,        // takes a tenth of your gold, and only comes if you have this much
    pays:2,after:2400,        // pays back this many times as much, once you have played this many seconds more
    waves:.5,                 // once you are square: how often he just comes by to wave
    note:n=>[`Received: ${n} gold.`,'Reason: urgent.','Will return it. Honest.'],
    back:n=>[`Enclosed: ${n} gold.`,'It was for my sister’s boat. It floats now.','Told you.'],
    again:'He waves, checks that his pockets are empty, and waves again.'},
  lanternWalk:{kind:'rare',seconds:58,
    walkers:9,gap:1.95,speed:1.5,length:44,
    stay:7,within:3.4,        // walk this long beside the last or the first one
    last:{dye:'emberGlow',gift:{gold:[60,90]},line:'The last one stops, looks at you for a long time, and gives you the lantern.'},
    first:{dye:'moonsilver',gift:{gold:[120,160],stones:2},line:'The first one nods at the dark place between the roots.'}},
  everyoneStops:{kind:'once',seconds:15,
    crowd:3,                  // waits for a fight with at least this many
    bow:5,                    // seconds of bowing before the first footprint
    steps:8,every:.86,stride:5.2,wide:1.9}   // the footprints: how many, seconds between, metres
};
