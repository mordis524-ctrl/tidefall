// DEMO: fights that build up. Numbers and words only; the code is js/demo/camps.js (camps that call for help) and js/demo/brawl.js (the big ones).
// The owner likes about 40 at once if it runs smoothly, a mix of near, far and hard to kill. It grows with the player: 3 and 4 at the first
// camps, 8 to 12 in the middle, one real horde. Hordes don't level faster: `xp` is the share of the usual experience and gold.

// The camps of the Vale (ids as in js/zones/bellwake.js): foes = who sits there, more = who comes running when `left` or fewer still stand.
// The three guards of the old bells keep their posts. `level` = steps over the hero (0 = his own level).
export const CAMPS={
  0:{foes:'sailor sailor sailor',more:['sailor sailor','sailor sailor archer'],left:1},          // on Hattie's chairs: the first fight of the game
  1:{foes:'sailor sailor archer',more:['sailor sailor sailor']},
  2:{foes:'sailor crab sailor',more:['sailor sailor sailor']},
  3:{foes:'skeleton sailor sailor archer',more:['skeleton skeleton skeleton skeleton']},
  4:{foes:'crab crab sailor',more:['sailor sailor sailor sailor archer']},
  5:{foes:'skeleton archer skeleton sailor',more:['skeleton skeleton skeleton','crab sailor sailor']},
  6:{foes:'sailor sailor crab archer',more:['sailor sailor sailor sailor']},
  7:{foes:'skeleton sailor archer archer',more:['skeleton skeleton skeleton crab']},
  10:{foes:'skeleton sailor archer crab',more:['skeleton skeleton skeleton sailor sailor','archer archer crab']},
  11:{foes:'crab crab archer sailor',more:['sailor sailor sailor sailor sailor']},
  12:{foes:'frostTitan sailor archer',more:['sailor sailor sailor sailor']},
  13:{foes:'skeleton archer skeleton sailor',more:['skeleton skeleton skeleton skeleton skeleton archer']},
  14:{foes:'crab archer crab archer',more:['sailor sailor sailor sailor sailor']},
  17:{foes:'skeleton crab archer sailor',more:['skeleton skeleton skeleton skeleton skeleton skeleton']}
};
export const CAMP_XP=.8;            // each enemy of a camp pays this share (there are more of them than in the normal game)
export const HELP={from:[11,14],hold:.35};   // meters: where help comes running from, always out of the picture's far side

// THE BOSUN'S PARTY at Saffron Mill. A wave comes when `next` or fewer still stand, or after `wait` seconds.
export const BOSUN={at:[86,52],r:15,xp:.4,soft:{hp:.6,dmg:.5},   // soft: guests of a long party. There are many, and they fall like it
  waves:[
    {foes:{sailor:6},next:2,wait:14,say:'You’re not on MY list either!'},
    {foes:{sailor:6,archer:2},next:3,wait:15,say:'Hold my cup! No, YOU hold my cup!'},
    {foes:{skeleton:8,crab:2},next:4,wait:16,say:'Who invited the skeletons? Never mind! GET ’EM!'},
    {foes:{sailor:12,archer:3},next:6,wait:18,say:'EVERYBODY! Off your chairs! Bring the chairs!'},
    {foes:{skeleton:10,sailor:8,crab:2},next:6,wait:22,say:'That’s it. NOBODY goes to supper!'}],
  boss:{type:'sailor',name:'The Bosun',scale:1.62,hp:15,dmg:1.5,speed:.92,say:'Fine! I’ll do it MYSELF!',with:{sailor:5}}};
// THE KEEP: the champions' room on somebody's first evening. Bots of all classes at level 4: a careful Warrior lost 3.7 of his own health there.
// THE NEW KEEP (switch `demoKeep`; owner, Dec 24 and 25: regular enemies die too fast, but don't make the Warrior too weak: "a bit of a challenge,
// but fun to get to the boss"). With 1.3 he killed a sailor of his level in one blow from level 5 on, now it takes two. Tuned with bots of all five classes.
import {NEW} from '../newLooks.js';
export const DEMO_ELITES=NEW.demoKeep?{elite:{hp:.85,dmg:.85},normal:{hp:.95,dmg:.8}}:{elite:{hp:.66,dmg:.72},normal:{hp:.85,dmg:.7}};
// A little help for the class most people pick first: he stands in the middle of everything, and with one or two abilities he was the weakest of the
// five (bots, Dec 24). guard = the share of every hit he still feels, hit = what his own hits are worth. He needed 100 seconds for the champions'
// room, everybody else 30. Only against small enemies and champions: the Captain gets `boss`, no bonus on hits (the owner, Dec 24, 10:57 am: bosses are
// "Elden Ring light", not too easy).
export const HELP_CLASS=NEW.demoKeep?{warrior:{guard:.78,hit:1.15,boss:.9}}:{warrior:{guard:.68,hit:1.3,boss:.74}};
// THE CAPTAIN IN THE DEMO: health and damage. 1 = as he is. The owner turns this after he has played him; to try it on a link: &captain=1.3
export const CAPTAIN={hp:1,dmg:1};
{const v=parseFloat(new URLSearchParams(typeof location!=='undefined'?location.search:'').get('captain'));if(v>=.5&&v<=3)CAPTAIN.hp=CAPTAIN.dmg=v;}
// What a hit on the hero, and one of his own, is worth in the demo. Used alone and with a friend (js/demo/coop.js).
export const guardShare=(cls,boss)=>{const h=HELP_CLASS[cls];return boss?(h?.boss??1)*CAPTAIN.dmg:h?.guard??1;};
export const hitShare=(cls,e)=>e?.def?.boss?1/CAPTAIN.hp:HELP_CLASS[cls]?.hit??1;
