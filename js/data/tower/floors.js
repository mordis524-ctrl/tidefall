// THE TOWER NOBODY FINISHED: its floors, for whoever builds them. The words people say are in talk.js and party.js, the people in people.js.
// A FLOOR { n, id, name, keeper, kind:'gate'|'fight'|'room'|'rest'|'door'|'build', line (one line for the map), talk:{when:sceneId or a list}, signals, carry, rules, trace }
//   talk     which scene opens at which moment. A list = one after the other, a new one each time.
//   signals  what a choice can tell the floor: do:{signal:'name'}. The floor hears it, the talk goes on. Everything else in `do` is as in js/quests/rules.js.
//   carry    the thing you take along from this floor. You need them all on the twelfth.
//   rules    plain words, in the order to build them. Numbers are first guesses.
// For the whole tower: you keep your floor when you leave. A floor without a fight can't be lost. Every floor has a window, and your island gets smaller in it.
// Every floor has something for a second player to do. What stands where: rooms.js. Not written yet: 2, 5, 8, 11.
export const FLOORS=[
  {n:0,id:'foot',name:'The Foot of It',keeper:'sill',kind:'rest',line:'A ledger, a kettle, and a pile of stones',
    talk:{first:'tower.foot',again:'tower.foot.again',down:['tower.foot.down1','tower.foot.down3','tower.foot.down4','tower.foot.down7','tower.foot.down9','tower.foot.down10'],letter:'tower.foot.letter',finished:'tower.foot.top'},signals:['stone','cookie'],carry:'stone',
    rules:[
      'Mrs. Sill sits at a small table at the door, outside. The first talk ends with a stone in your arms: signal `stone`. You carry it on your back from then on, and everybody can see it.',
      'The choice about the name on the stone is kept for good (tower.stone: mine, other or blank). It’s used at the very top, and on the wall that other players walk past.',
      'Signal `cookie`: something is put in your pocket. It isn’t in the bag and nobody mentions it. It’s for floor 6.',
      '`down` has one short scene for the first time you come back from a floor (1, 3, 4, 7, 9, 10, in that order). For floor 6 it’s `letter`. If you did several floors at once, only the highest one.',
      '`letter` opens once, if you come back down after floor 6 with the answer. `finished` opens once, after floor 12.'],
    trace:'From far away the tower looks finished. From close up you see that every stone has a name scratched into it.'},

  {n:1,id:'doormat',name:'The Doormat',keeper:'bristle',kind:'gate',line:'Please wipe your feet',
    talk:{enter:'tower.mat',rude:'tower.mat.rude',wiped:'tower.mat.wiped',won:'tower.mat.won',lost:'tower.mat.lost',again:'tower.mat.again'},signals:['fight'],carry:'mat',
    rules:[
      'One small round hall, one door at the far end, one doormat in front of it, one very small keeper beside it. Your boots leave wet footprints on the clean floor from the stairs to where you stand.',
      'To wipe your feet: stand on the mat and step left, right, left, right, six times. He counts under his breath and nods. Then the door opens. That’s the whole floor. It takes ten seconds.',
      'If you walk past the mat to the door, scene `rude` opens once. If you do it again, or choose `fight`, he fights.',
      'The fight: he has as much health as a small boss. Every blow takes 60 percent of yours. He says “Excuse me” a full second before each one, and always hits exactly where you’re standing then. Three moves: the broom (a wide half circle), the shake (he shakes out the mat, a cone of dust that pushes), the bump (he runs at you with his head down).',
      'If you lose: no death. You wake up on the stairs outside with a blanket and a cup of tea, and scene `lost`.',
      'If you win: he sits down, straightens his cap, and the door is STILL closed. You have to wipe your feet anyway. That’s the joke, so don’t skip it.',
      'Two players: both have to wipe their feet. If only one does, the door opens just wide enough for one, and shuts.',
      'You take the mat along either way. He insists.'],
    trace:'On every later visit there’s one more small hook by the door, with a pair of slippers in your size.'},

  {n:3,id:'honest',name:'The Honest Room',keeper:'plumb',kind:'fight',line:'Everyone here tells you what they’re about to do. Nearly everyone',
    talk:{enter:'tower.honest',won:'tower.honest.won',lost:'tower.honest.lost'},signals:['begin'],carry:'sign',
    rules:[
      'A courtroom with a very straight floor. The keeper sits up high and doesn’t fight. Five fighters stand in a row and give their word.',
      'Before every move a fighter calls out what he’s going to do (SAYS in this folder), 0.9 seconds before it starts. No red circles on the floor in this room: the words are the warning. Show the words big, over the head, with a different color per fighter.',
      'Four of them always do what they say. One, chosen by chance each time, does another move than the one he calls out. Never the opposite, just another one from the same list.',
      'The tell: the liar’s lines have the word “honestly” in them. Nobody explains this. The others never say it. (SAYS has both versions of every line.)',
      'Each fighter does only two moves at the same time with the others; the rest wait and heckle, so that you can hear who’s talking.',
      'If you beat the liar first, the other four put down their weapons, and the floor is won. If you beat somebody honest, the rest hit 15 percent harder, because that was unfair.',
      'Two players: the words over a fighter’s head are only seen by the player he isn’t aiming at. You have to tell each other.',
      'You take the sign from the wall: IT’S TRUE.'],
    trace:'The liar’s chair in the courtroom has a cushion. He gets asked back every time.'},

  {n:4,id:'birthday',name:'Somebody’s Birthday',keeper:'brack',kind:'room',line:'Forty monsters, one cake, and nobody knows whose it is',
    talk:{enter:'tower.party',calendar:'tower.party.calendar',presents:'tower.party.presents',mittens:'tower.party.mittens',hooks:'tower.party.hooks',asked:'tower.party.asked',out:'tower.party.out',right:'tower.party.right',again:'tower.party.again',
      guests:['tower.party.nettle','tower.party.crumb','tower.party.fidget','tower.party.flitter','tower.party.harold','tower.party.clack','tower.party.ledge'],
      wrong:['tower.party.wrong.crumb','tower.party.wrong.fidget','tower.party.wrong.flitter','tower.party.wrong.harold','tower.party.wrong.any']},
    signals:['take','asked'],carry:'cake',
    rules:[
      'One big warm room, no fight. Forty monsters: seven who talk (`guests`), the cook, and thirty-two who each have one line (MURMURS in party.js) that floats up when you brush past.',
      'Talk to the cook. He bakes one cake every year for a birthday that he wrote on the calendar, and he can’t read his own writing: he doesn’t know whose it is. Nobody else knows, either. Everyone thinks somebody else does.',
      'You may talk about anything but that. Every guest has the answer “Is it your birthday?” in the list, and it’s a trap: the whole room gasps, the music stops, one candle goes out (signal `asked`, scene `asked`). The reason is said by the cook: whoever it is would find out that they’d been forgotten.',
      'Eight candles, one minute each. The clock starts when you pick up the cake for the first time (signal `take`), not before. So you can look around as long as you like.',
      'You carry the cake with both hands and walk. If you run or jump, a candle goes out. Set it down in front of somebody: that’s your answer. A wrong one costs a candle and gets a line (scene `wrong.` + the id, or `wrong.any` for the other thirty-two).',
      'All candles out: it goes dark, scene `out`, the cook lights eight new ones. You start over with everything you’ve learned. You can’t lose.',
      'THE CLUES. 1: the calendar (NO NUTS. PUT THE TABLE LOW). So it’s somebody small who doesn’t eat nuts. 2: the parcel with the mittens (small, red, three fingers each). So it’s somebody with hands, and three fingers. 3: the presents. Mr. Ledge counts everybody who ever had one, also the eaten one, the one in the sea and the one on Harold’s table: forty guests, thirty-nine presents. So somebody never thought of bringing one, because it couldn’t have anything to do with them. 4: the coat hooks: forty guests, thirty-nine coats.',
      'WHO FITS. Crumb: small, three fingers, no nuts, but he brought a present (a spoon). He also wears the paper crown, which is a trap: he found it on the floor. Fidget: small, three fingers, but he’s eating nuts. Flitter: small, no nuts, but she has wings and no hands. Harold: three fingers, no nuts, but he’s as big as a barn. All three have nothing in the pile, and all three tell you why. NETTLE, who does the coats: everything fits. She’s the only one who does, so it can be solved without guessing.',
      'Nettle is easy to overlook on purpose. Put her by the door, half behind the coats. Everybody else is lit by the candles, she isn’t. You walk past her on the way in, and she takes your coat.',
      'Every clue you’ve found is drawn as a small picture on a napkin in the corner of the screen. No words, no arrows, no “solved”.',
      'Two players: one carries the cake, the other shields the candles with a hat. With a second person beside it you’re allowed to walk faster.',
      'After the first time it’s always a party in here. Nettle sits at the head of the table, somebody else does the coats, and the forty-first chair is yours.'],
    trace:'Next to the door there’s a new hook, lower than the others.'},

  {n:6,id:'landing',name:'The Landing',keeper:'alden',kind:'rest',line:'A bench, a view, and a man who gave up',
    talk:{enter:'tower.landing',sat:'tower.landing.sat',again:'tower.landing.again'},signals:['sit','letter'],carry:'plank',
    rules:[
      'No test. A wide stone landing without a wall on one side, a bench, a small stove, a row of beans in a box, and the whole world to look at.',
      'If you sit down (signal `sit`), the sun starts to go down, for real, for ninety seconds. No timer on the screen, no reward, and nothing asks you to stay. If you stay to the end, `sat` opens, and you’re rested (full health, and the long wait of your ultimate is over).',
      'The cookie from Mrs. Sill comes out of your pocket here. He sends something back: signal `letter`. If you take it down, `letter` opens at the foot of the tower.',
      'This is the only floor where the way up is wide open the whole time.',
      'Two players: the bench is exactly long enough for three.',
      'You take one board of the bench along. He’s been meaning to fix that one.'],
    trace:'On later visits he’s added a cushion where you sat.'},

  {n:7,id:'downhill',name:'Downhill',keeper:'anatole',kind:'fight',line:'The floor is a tray, and somebody’s carrying it',
    talk:{enter:'tower.tray',flights:['tower.tray.one','tower.tray.two','tower.tray.three'],spilled:'tower.tray.spilled',won:'tower.tray.won',again:'tower.tray.again'},signals:['begin'],carry:null,
    rules:[
      'You’re standing on a silver tray, 24 m across. Underneath, somebody enormous is carrying it up the stairs on one hand. You only ever see his fingertips at the edge, and you hear him breathing.',
      'The tray tips toward whatever’s heavy. Everything that isn’t you slides that way: enemies, sugar, the teapot. What you knock over slides, too, and piles up at the bottom, and that makes it worse. The numbers: TRAY in rooms.js.',
      'Four flights of stairs, forty seconds each. Between two of them he stops for five seconds, gets his breath, and says something (`flights`).',
      'Fight on the high side. What you beat stays there as a weight and pulls the tray back. What you knock over the rim weighs nothing anymore.',
      'Each flight has its own guests: 1 peas, 2 peas and two dumplings, 3 one leftover and peas, 4 everything, and the stairs turn: the tray leans a little by itself, first left, then right.',
      'If it’s tipped all the way for three seconds, everything slides off. You land in a napkin and only that flight starts over (scene `spilled`).',
      'At the top he puts the tray down, very gently, in front of the door to the next floor. Table nine.',
      'You take nothing along from here. He gives you the bill.'],
    trace:'On later visits there’s a small chair on the tray, screwed down.'},

  {n:9,id:'understudy',name:'The Understudy',keeper:'understudy',kind:'fight',line:'It knows all of your lines',
    talk:{enter:'tower.study',half:'tower.study.half',won:'tower.study.won',lost:'tower.study.lost'},signals:['begin','dance'],carry:'glove',
    rules:[
      'An empty stage, one lamp, rows of empty seats. Out of the wings steps you: same class, same skills, same weapon, same colors, a little too neat.',
      'It has your numbers plus 20 percent. At the start it’s better than you, and it should feel like that.',
      'It learns nothing. It plays back how you fight: the order in which you used your skills in your last three fights, with the same pauses, over and over. If nothing is saved yet: the plain order Q, W, E, R. If you change what you do, it doesn’t. So whoever keeps doing the same thing loses, and whoever tries something new wins.',
      'A help for anyone who doesn’t see it: a small prompt box at the edge of the stage lights up with the key of its next skill, one second before. It’s easy to overlook.',
      'At half health it stops in the middle of a move and scene `half` opens. It’s run out of lines. After that it repeats its last move, more and more slowly.',
      'At the end you don’t kill it. It sits down on the edge of the stage. If you ask how it would do it (signal `dance`): it does something that’s in no skill list. Make one animation just for this, silly and good.',
      'Two players: two understudies, and each one plays the OTHER player’s part.',
      'You take one glove along. It’s your size.'],
    trace:'On later visits there’s somebody in the third row. It’s the understudy, with popcorn, waiting to see what you’ll do.'},

  {n:10,id:'no',name:'No',keeper:'no',kind:'door',line:'A door with one word on it',
    talk:{enter:'tower.no',pushed:'tower.no.pushed',minded:'tower.no.minded',stayed:'tower.no.stayed',waited:'tower.no.waited',broke:'tower.no.broke',picked:'tower.no.picked',board:'tower.no.board'},signals:['pushed','minded','stayed','picked'],carry:'no',
    rules:[
      'A bare gray room and a big black door. In the middle of it hangs a brass sign: NO. It only ever says that one word, but it says it in many ways. Record at least eight.',
      'SIX WAYS THROUGH, and all of them are fine. BREAK it: it has a great deal of health and doesn’t fight back, about three minutes of hitting. It says “No” at every tenth blow, more and more quietly. PICK it: only offered to rogues and the Unmissed. ASK the question to which “No” is the right answer (signal `minded`). Find out that it was never locked, and PUSH (signal `pushed`). STAY with it (signal `stayed`). WAIT: stand still for three minutes without a word or a blow.',
      'The talk is a list of questions. Every answer is “No.” Two of the questions are the way in.',
      'Behind it: a tiny room with a chair and a chalkboard, and on it, in strokes of chalk, how everybody before you got through. Real numbers from all players, when the server can do it. Until then, the numbers in js/data/tower/talk.js.',
      'Two players: everyone talks to it separately. It opens when both have an answer, and they don’t have to be the same.',
      'You take the sign along. If you broke the door, it’s bent.'],
    trace:'On later visits the door is ajar.'},

  {n:12,id:'stair',name:'The Last Stair',keeper:'bristle',kind:'build',line:'It isn’t there',
    talk:{enter:'tower.stair',stone:'tower.stair.stone',short:'tower.stair.short',top:'tower.top',mine:'tower.top.name'},signals:['wiped','lay'],carry:null,
    rules:[
      'No walls anymore, only wind. The floor stops, and 14 m further on it starts again, a bit higher. In between there are seven places for a step (`steps` in rooms.js, each 30 cm higher than the last). You have six things from the floors, and your stone.',
      'You put a thing down in the air, and it stays there and becomes a step. Any order, but each one behaves as it did below. THE MAT: soft, safe, you can rest on it. THE SIGN “IT’S TRUE”: looks solid and isn’t. It holds only while nobody’s looking at it, so walk over it backward. THE CAKE: holds once. THE PLANK: long, reaches over a gap, and sags in the middle. THE GLOVE: holds out its hand and pulls you up, if you use a skill that you haven’t used in this tower yet. THE “NO”: doesn’t want to. Stand in front of it and wait, and then it does.',
      'Gusts every seven seconds, always from the same side, with leaves that show them half a second early. If you fall, you land on the last whole stair. Nothing’s lost, and the things come back to you.',
      'After six steps it’s one short. That’s always so. You can use your stone as the seventh, and then you’d have nothing to lay at the top: scene `stone` opens and lets you take it back.',
      'If you call down for help, or wait for a while, scene `short` opens: the keeper of the first floor has come all the way up. He lies down. Wipe your feet first: left, right, six times, as on floor one. Then step on him, very carefully.',
      'At the top: no boss, no chest, no music until the stone is in. A wall that isn’t finished, a trowel, a bucket of wet mortar. Signal `lay` puts your stone in. It gets the name you chose at the foot. Then one more step grows out of the wall, by itself, upward.',
      'Two players: one builds and one climbs, and then the other way around. Both lay a stone, side by side.'],
    trace:'From below, from everywhere in the world, the tower’s a tiny bit taller.'}
];
