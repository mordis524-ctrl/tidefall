// AFTER THE ASKING: how the land looks once the moon was let go, or held in a new way (hero.story: picked 'redmoon.moon' = 'free' or 'hold').
// Neither one is the good ending, so both have to be beautiful. js/land/moonState.js mixes these over the usual look. Colors only, nothing to walk on changes.
export const REDMOON_AFTER={
  free:{                                                    // evening whenever you visit, but now it's AN evening
    sky:{moon:{face:'#f7e3ba',seas:'#d8b684',rim:'#fff6de',glow:'#f0b060',rope:0},sky:{top:'#0d1650',high:'#23378a',mid:'#5a58b4',low:'#b8709a',horizon:'#f59a80',far:'#7a6ab8',warm:'#ffb884'},
      clouds:{dark:'#3a2a6a',body:'#a0608e',lit:'#ffc590',edge:'#fff0cc'},ring:{moonlit:'#ffe0b0'}},
    bay:{moonlit:'#ffe2a6',path:'#fff3d0',mid:'#11608a',shallow:'#1fa08a'},
    sun:{color:'#ffe3bc',strength:1.3},fill:{sky:'#9ab0ff',ground:'#8a74b0',strength:1.4},moonOnStone:'#ffe6b4',
    rope:null,tide:{high:.42,minutes:30},lamps:false,redRope:false},
  hold:{                                                    // she looks at the city now, on a loose rope of every color with a bow in it
    sky:{moon:{face:'#ff7a52',seas:'#c2354a',rim:'#ffd0a8',glow:'#ff6a4c',rope:2},sky:{horizon:'#ee6a72',warm:'#ffa070'}},
    bay:{moonlit:'#ff8462',path:'#ffc690'},sun:{color:'#ffc4a8',strength:1.2},moonOnStone:'#ff9a78',
    rope:{colors:['#e01f3d','#ffb23a','#3ab8a8','#f0e2c8','#7a5ad0','#e87aa8'],slack:1.8,swing:.16,bow:true},tide:null,lamps:true,redRope:true}
};
// The one minute of real sunrise, right after she turns around. Pink, not gold. seconds in, and out
// at = where it comes up (x, z): left of the moon, low over the open sea, between the unfinished tower and the gate
export const SUNRISE={at:[.407,.914],low:'#ff8fb2',high:'#ffd2dc',rise:13,stay:28,fade:19,sun:'#ffc2cf',strength:2.1};
