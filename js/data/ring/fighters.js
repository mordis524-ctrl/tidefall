// WHO FIGHTS IN THE BIG RING. Order = the order on the board. How each one thinks: js/ring/brains.js · how they move: js/ring/bodies.js
//   bells  1 to 3, how dangerous       hits = plain blows of this hero they take (abilities count for more), so a fight is as long for everybody
//   card   their joke or story, two lines, read out by Adelaide        colors = [paper, ink] of what they say, and their name on the screen
//   blow   share of the hero's health per blow       wind = seconds of warning       title = what goes on your chair once you've beaten them
export const FIGHTERS=[
  {id:'peg',short:'Peg',name:'Peg Tully',called:'Two Pans',bells:1,hits:185,size:1.15,height:2.9,pace:3.0,near:2.1,
    card:['She came down to bring her husband his lunch.','He’d already lost. The lunch was still warm. She finished both.'],
    how:'Hits from the front ring off her pans. Go around, or wait until she’s rung her own bell.',
    colors:['#ffe3cf','#8a2f1a'],says:{start:'Mind the apron, dear.',hit:['DONG!','That’s lunch!','Hot! Hot! Hot!'],hurt:['Ooh, that’s cold.','Not the bun!'],won:'You’ve got to EAT more, that’s all it is.',lost:'Well! I haven’t slept that well in years.'},
    blow:{slapR:.08,slapL:.08,clang:.17,flip:.1},title:'Knows Which Pan Is Hot'},
  {id:'quick',short:'Quick',name:'Bartholomew Quick',called:'The Dancing Master',bells:1,hits:160,size:.8,height:2.5,pace:4.2,near:4.4,
    card:['Every fight is a waltz, he says. He counts it out loud.','He’s lost nineteen times. He’s never once lost the beat.'],
    how:'He steps, he steps, and on three he comes. Listen to him count. Sometimes there’s a two and a half.',
    colors:['#ffd9ee','#7a1650'],says:{start:'May I have this one?',hit:['Three!','And turn!','Lovely!'],hurt:['Off the beat!','My tails!'],won:'You’ve got two left feet, and I got both of them.',lost:'You lead beautifully.'},
    blow:{lunge:.075,spin:.07},title:'Leads'},
  {id:'goat',short:'Humphrey',name:'Humphrey',called:'Nobody Knows How He Got In',bells:1,hits:200,size:1.2,height:2.2,pace:3.4,near:5,
    card:['Somebody entered a goat by mistake in the spring.','He’s won eleven. Nobody has managed to get him out.'],
    how:'He runs straight, and he doesn’t brake. The wall does.',
    colors:['#fff0cf','#5a3a1c'],says:{start:'…',hit:['Mehh.','MEHHH!'],hurt:['Meh?','…Mehh.'],won:'Mehhh.',lost:'(He’s eating the bell.)'},
    blow:{charge:.095,kick:.08},title:'Friend of Humphrey'},
  {id:'pinn',short:'Ottoline',name:'Ottoline Pinn',called:'Has Your Measurements',bells:2,hits:160,size:.85,height:2.6,pace:3.6,near:6.4,
    card:['She made every coat in this room, and she remembers every one.','You’ve put on a little, she says. She’d like to take you in.'],
    how:'Watch the red thread. When she pulls it tight, don’t be standing on it.',
    colors:['#dff2ea','#1a4a44'],says:{start:'Arms out, please. This won’t take long.',hit:['A little tuck there.','Hold STILL.','And one at the hip.'],hurt:['My good thread!','That seam was straight!'],won:'There. Fits like a floor.',lost:'I’ll let it out. …I’ll let ALL of it out.'},
    blow:{fan:.06,dash:.08,pull:.11,poke:.075},title:'Impossible to Take In'},
  {id:'bollard',short:'Bollard',name:'Bollard',called:'Still Attached',bells:3,hits:215,size:1.7,height:4.0,pace:2.0,near:3.4,
    card:['He moored ships for thirty years. One of them sailed without letting go of him.','He was gone for a week. He brought it back.'],
    how:'It’s heavy. When it comes down, it stays down for a moment. That’s your moment.',
    colors:['#d8e6ea','#1c3a44'],says:{start:'Hold this.',hit:['TIE UP!','STAY!','Hnnh.'],hurt:['Hm.','Like weather.'],won:'You’re moored.',lost:'…Cast off, then.'},
    blow:{slam:.2,whirl:.1,stomp:.11,haul:.08},title:'Cast Off by Bollard'},
  {id:'ashgrove',short:'Ashgrove',name:'The Late Mr. Ashgrove',called:'Early, for Once',bells:3,hits:175,size:.95,height:3.4,pace:1.6,near:3.4,
    card:['He was an undertaker, until he came to a fight here and arrived a little late.','Since then he’s been early for everybody else’s.'],
    how:'When he goes out, look for the green light. It’s always behind you.',
    colors:['#dcd8ea','#1e1830'],says:{start:'Good evening. No, don’t get up.',hit:['There, there.','Mind the step.','So soon?'],hurt:['How forward.','I felt that. How odd.'],won:'I’ve kept a very nice spot for you. By the wall. It gets the evening light.',lost:'No hurry. I’ll wait.'},
    blow:{sweep:.16,thrust:.14,dig:.12},title:'Not Yet'},
  {id:'nobody',short:'Nobody',name:'Nobody in Particular',called:'Nobody',bells:3,hits:190,size:1.4,height:4.2,pace:2.5,near:3.2,
    card:['The armor came up with the tide one evening, standing.','They asked who was in it. That’s what’s on the list, so that’s who you’re fighting.'],
    how:'Left, right, and then it waits. The third one is late on purpose.',
    colors:['#cff5ea','#0f3a3a'],says:{start:'…',hit:['.','…'],hurt:['?','…'],won:'… …',lost:'(The light goes dim. Then it bows.)'},
    blow:{chop:.075,back:.075,fall:.16,tide:.1,apart:.08},title:'Beaten by Nobody'},
];
export const FIGHTER=Object.fromEntries(FIGHTERS.map(f=>[f.id,f]));
// How long each of them warns. id: {move: seconds}
export const WIND={peg:{slapR:.75,slapL:.42,clang:1.15,flip:.95},quick:{lunge:.62,spin:.8},goat:{charge:1.0,kick:.55},pinn:{fan:.8,dash:.9,pull:.85,poke:.6},bollard:{slam:1.25,whirl:1.2,stomp:.8,haul:1.0},ashgrove:{sweep:.95,thrust:.8,dig:1.05},nobody:{chop:.85,back:.55,fall:1.45,tide:1.15}};
