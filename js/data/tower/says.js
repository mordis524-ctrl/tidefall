// FLOOR 3: THE HONEST ROOM. What the five call out, just before they do it. `true` is what the four honest ones say, `lie` is how it sounds from the liar:
// he says it, and does another move from this list. The tell is one word. Don't explain it anywhere.
export const FIGHTERS=[
  {id:'loud',name:'Bertram',how:'Shouts, and is proud of it'},
  {id:'sorry',name:'Odile',how:'Is sorry about every blow'},
  {id:'bored',name:'Knox',how:'Has done this a thousand times'},
  {id:'keen',name:'Pippa',how:'It’s her first week'},
  {id:'formal',name:'The Count of Six',how:'Speaks as if it were in writing'}
];
export const SAYS={
  swing:{loud:{true:'BIG SWING! FROM THE LEFT!',lie:'BIG SWING! HONESTLY!'},sorry:{true:'I’m going to swing at you. Sorry.',lie:'Honestly, I’m going to swing. Sorry.'},bored:{true:'Swing.',lie:'Swing. Honestly.'},keen:{true:'Swinging! I’m swinging! Now!',lie:'Honestly swinging! Now!'},formal:{true:'I shall now swing.',lie:'I shall, honestly, now swing.'}},
  charge:{loud:{true:'I’M COMING STRAIGHT AT YOU!',lie:'STRAIGHT AT YOU! HONESTLY!'},sorry:{true:'I’ll be running at you. Do move.',lie:'I’ll be running at you, honestly.'},bored:{true:'Running.',lie:'Honestly? Running.'},keen:{true:'Here I come! In a line!',lie:'Here I come! In a line, honestly!'},formal:{true:'Kindly expect me at once.',lie:'Kindly, honestly, expect me at once.'}},
  leap:{loud:{true:'LOOK UP!',lie:'LOOK UP! NO, HONESTLY!'},sorry:{true:'I’m about to land on you. I’m so sorry.',lie:'I’ll land on you, honestly. So sorry.'},bored:{true:'Jump.',lie:'Honestly, jump.'},keen:{true:'Jumping! I’ve practiced this one!',lie:'Honestly, I’ve practiced this jump!'},formal:{true:'I shall arrive from above.',lie:'I shall honestly arrive from above.'}},
  throw:{loud:{true:'CATCH!',lie:'CATCH! HONESTLY, CATCH!'},sorry:{true:'This is going to leave my hand.',lie:'Honestly, it’s going to leave my hand.'},bored:{true:'Throwing it.',lie:'Throwing it, honestly.'},keen:{true:'It’s going to fly right at you!',lie:'It’s going to fly at you, honestly!'},formal:{true:'Please find this enclosed.',lie:'Please find this honestly enclosed.'}},
  rest:{loud:{true:'I NEED A MINUTE!',lie:'I HONESTLY NEED A MINUTE!'},sorry:{true:'I’m not doing anything right now.',lie:'I’m honestly not doing anything.'},bored:{true:'Break.',lie:'Break. Honestly.'},keen:{true:'I forgot what comes next!',lie:'I honestly forgot what comes next!'},formal:{true:'I shall now pause.',lie:'I shall honestly now pause.'}}
};
export const HECKLES=['He said he would!','You can’t say he didn’t tell you!','That’s what he SAID!','I believed him.','Is that in the record?'];
