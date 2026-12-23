// WHO'S IN THE CHECKROOM, as recipes. Numbers are on the same scale as js/data/enemies.js (before levels are added). size = height in meters.
//   hits (the two big ones) = at least so many plain blows of the hero who's there, however strong he is.
//   tell = what you see and hear before it lands, wind = for how many seconds. trick = what a player learns after two or three of them.
// Nobody down here is evil. They were all told, “Hold this for a second.”
export const FOES={
  hangerOn:{name:'Hanger-On',size:1.5,hp:26,spd:[3.2,4],dmg:3,count:'3 to 5',
    looks:'A coat with nobody in it. It hurries along on its hem, with both sleeves out.',
    does:[{id:'grab',wind:.7,tell:'Throws both sleeves up, and its buttons light up',what:'Leaps 3 m and hangs on to you. It hardly hurts. Every coat on you takes 12 percent of your speed, up to four of them'}],
    trick:'Dodge once and all of them fly off, and lie on the floor for 2 seconds. Two of them on you is a nuisance. Four, and a Porter’s coming, is a problem.',falls:'It folds itself up, neatly.'},
  insideOut:{name:'Inside-Out',size:1.3,hp:38,spd:[2.6,3],dmg:9,count:'2 to 3',
    looks:'A big black umbrella that hops on its handle. Open, it’s a shield. Closed, it’s a spear.',
    does:[{id:'poke',wind:.8,tell:'Snaps shut and leans back',what:'A straight jab, 5 m long, 1 m wide'},{id:'spin',wind:1,tell:'Opens, and the drops on it start to run outward',what:'Spins toward you for 2 s, pushes, throws drops in a ring of 3 m'}],
    trick:'Open, it lets nothing through from the front. Hit it hard from behind, or with anything that pushes, and it turns inside out. Then it stands there, so embarrassed that everything counts double for 4 seconds.',falls:'It closes with a click, and leans on the nearest wall.'},
  porter:{name:'Porter',size:2.3,hp:120,spd:[1.4,1.7],dmg:14,kbMul:.3,count:'1 to 3',
    looks:'A tall, bent man of gray dust, with seven trunks in his arms, one on top of the other. You never see his face, only his cap.',
    does:[{id:'bump',wind:1,tell:'The top trunk starts to wobble',what:'Walks 4 m straight ahead with all of it. Knocks you down'},{id:'hold',wind:1.2,tell:'“Would you hold this for a second?” He holds one out',what:'If you’re within 2 m in front of him, you’re holding a trunk. You’re slow, and you can’t fight. Put it down (1 second), or throw it: 8 m, hits like a falling crate'}],
    trick:'Hit the trunks, not the man. Each one that falls makes him lighter. When his arms are empty the fight is over: he looks at his hands, says “Oh. Thank you,” and walks out. That’s how he’s meant to be beaten. (Beating him the usual way works, too, and takes twice as long.)',falls:'He goes up the stairs, stretching his back. You can hear it crack.'},
  moth:{name:'Moth, Size Large',size:1.1,hp:22,spd:[3.6,4.4],dmg:4,flies:true,count:'1 to 3',
    looks:'A moth as big as a dog, with a fur collar that isn’t hers.',
    does:[{id:'gnaw',wind:0,tell:'Lands on the red rope. It starts to twitch, and dust falls from the cleat',what:'After 8 seconds the rope slips off, and that gate drops'},{id:'dust',wind:.8,tell:'Beats her wings twice, slowly',what:'A cone of dust, 4 m: you’re slower for 2 s'}],
    trick:'She doesn’t care about you. She likes rope first, then lamps, then coats. Light one of the lamps and she goes there. If a coat is hanging on you, she’ll eat it.',falls:'A small puff of dust, and a button.'},
  looseEnds:{name:'Loose Ends',size:.7,hp:18,spd:[4.6,5.4],dmg:7,pair:true,count:'one pair',
    looks:'Two balls of string on tiny legs, one at each end of the same piece of string.',
    does:[{id:'trip',wind:.6,tell:'They look at each other, and the string goes tight with a “ping”',what:'Both run past you, one on the left, one on the right. The string between them is 5 m long, at ankle height: you fall down. Jump or dodge over it'}],
    trick:'They trip everybody. If a Porter’s in the way, he goes down, and all seven trunks with him. Beat one, and the other one rolls itself up and lies still.',falls:'A bow.'},

  headPorter:{name:'The Head Porter',size:3.4,hp:1500,hits:200,boss:'mini',seconds:75,
    looks:'The biggest of them. On his back there’s a whole room: a wall with wallpaper, a bed, a lamp that still works, a cat on the bed (stuffed, it’s all right). He has a small brass badge, and he’s very proud of it.',
    teaches:'That you can put things down. The Big Hoist asks for the same thing, later and bigger.',
    does:[{id:'shift',wind:1.1,tell:'Bends his knees, and the lamp on his back swings to one side',what:'Drops his shoulder: a slam 3.2 m around, on the side the lamp swings to'},
      {id:'hand',wind:1.2,tell:'“Hold this.” He pulls something out of the pile behind him',what:'Throws you a crate. If it hits you, you’re holding it. If you’re already holding one, you go down. Throw it back: that takes a piece off his room'},
      {id:'roll',wind:1.6,tell:'He blows a whistle. One of the three shelves starts to shake',what:'That shelf rolls across the whole room. The gap in it is lit. From half health on: two, one after the other'}],
    phases:['The room on his back is complete','At 60 percent the wall falls off. He gets faster. The lamp lies on the floor and still burns','At 25 percent there’s only the bed left. He stops, and holds it out to you with both hands: “Hold this.” If you TAKE it, the fight is over. If you hit him instead, it goes on to the end'],
    falls:'He stands up straight. It takes a while, there’s so much of him. His cap touches the ceiling. “A hundred years,” he says. “And it was only a bed.”'},

  onHold:{name:'Everything on Hold',size:9,hp:5200,hits:220,boss:'final',seconds:180,
    looks:'No monster. A crane with four arms that turns around a high desk, and on each arm something that a family once couldn’t carry: a wardrobe, a bathtub, a piano, a clock. Up at the desk sits Mr. Latch, with all the ropes in his hands, being very sorry. A barrel organ plays the same eight bars, over and over.',
    health:'The bar is the four loads, a quarter each. Mr. Latch can’t be hurt, and he’s never aimed at. A load that’s beaten comes off its rope and lands in one piece, with a tag on it: PICKED UP.',
    does:[{id:'drop',wind:1.1,tell:'A round shadow, and “Mind your head, please”',what:'The load falls, 2.6 to 2.9 m around. Then it lies there for 3.5 seconds: that’s when you hit it'},
      {id:'swing',wind:1,tell:'The arm creaks and swings back',what:'The load sweeps a quarter of the room at knee height. Jump it or dodge through it'},
      {id:'sort',wind:1.4,tell:'He rings the bell on his desk. Lines on the floor light up like shelves',what:'Three strips across the room come up out of the floor and go back: stand between them'},
      {id:'please',wind:1.2,tell:'“Would somebody hold this?”',what:'From phase 2: lowers a crate on a rope to whoever’s nearest. You’re holding it. Throw it at a load that’s still up there, and that load comes down early'}],
    phases:['ONE ARM at a time. The organ plays slowly','TWO ARMS, and after the second load is off he forgets his manners: “MIND your HEAD!” Then he says sorry','THE LAST ROPE. All four loads are down. He has one rope left, and he throws you the end of it: “HOLD this!” You’re holding it before you can think. He pulls you toward the desk, where there’s a big drawer with your name on it. Pull back and he pulls harder: the rope gets shorter, it turns redder, and it costs you health. There’s no strength in the game that wins this. LET GO (the key for picking up and putting down, once)'],
    after:'He falls backward off his chair with all that rope in his arms. Everything that was still hanging comes down around the two of you, in a big slow ring, and nothing gets hit. The organ stops in the middle of a bar. It’s the first time you’ve noticed how quiet it is.',
    help:'Nobody has let go after 12 seconds: the rope starts to creak, and Tibby shouts from the door, “LET GO of it!” After 25 seconds it slips out of your hands by itself, and you’ve won, with a very small amount of health.'}
};
// What he says through the brass horns on the walls while you walk through. One at a time, never during a fight's loudest moments.
export const HORNS={
  small:['Please keep to the aisles.','If something takes hold of you, it’s only being friendly.','That’s not a door, that’s a wardrobe. That one’s a door.'],
  heavy:['Please don’t stand under the piano.','I said PLEASE.','That was the Hendersons’. They’ll be so upset. In the morning.'],
  animals:['Tibby, have you had your soup?','She’s had her soup.'],
  longTerm:['Long-term is for things that people weren’t quite sure about.','Nobody ever says “long-term.” They say “just for now,” and then they look at the floor.'],
  underT:['There’s nothing in there. Please come out of there.','…Please.'],
  hoist:['Mind your head, please.','I’m so sorry about this.','I PROMISED them.','It’s only until morning!','Would somebody hold this?','Sorry! Sorry. Mind your head.']
};
export const BARKS={
  porter:['Would you hold this for a second?','Where do you want it?','It’s not heavy. It’s just been a while.','Oh. Thank you.'],
  headPorter:['Hold this.','Careful. That’s somebody’s.','I’ve got it. I’ve got it. I’ve GOT it.','A hundred years. And it was only a bed.']
};
