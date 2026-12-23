// TROUBLE at the camps of Bellwake: two enemy crews already fighting each other, or a traveler trapped between them.
// Rare on purpose, so it stays a surprise. Code: js/bellwake/quarrel.js
export const TROUBLE={
  quarrel:.07,traveler:.06,        // chance each time a camp is set up (guards of the bells never)
  notice:5.5,                      // metres: they are busy, so you can come closer than usual
  tell:19,                         // metres at which you hear them
  stays:12,                        // seconds the traveler stands about before he moves on (only when you don't look)
  gift:{gold:[34,52],stones:1,potions:1},
  lines:{
    quarrel:['Two crews are fighting over one campfire','Somebody took the last pie. Now everybody is fighting','They are too busy with each other to see you'],
    traveler:['“Somebody! Anybody! Preferably somebody big!”','“I only asked for directions!”','“Take the hat! Not the hat! Take the shoes!”']
  },
  thanks:['“You’re my favorite person. Don’t tell my mother.”','“I had them right where I wanted them. Here, for your trouble.”','“Still got the hat. Good day. Great day. Take this.”']
};
