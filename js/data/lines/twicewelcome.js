// What the people of Twicewelcome (Bellwake) say once Else is free. How lines are picked: js/story/facts.js.
// once = said one time only. weight = goes first. Without a fitting line they say what stands in js/bellwake/story.js.
const inn={picked:['bellwake.else','inn']},road={picked:['bellwake.else','road']};
export const TWICEWELCOME=[
  {who:'pella',id:'pella.inn1',once:true,weight:2,when:inn,text:'She came down for breakfast! Sat on that very stool. Then she apologized to it for being heavy. She isn’t heavy, {name}. She’s just new.'},
  {who:'pella',id:'pella.inn2',when:{...inn,met:['pella',2]},text:'Every morning I hear feet on the stairs over the bakery. One pair. You have no idea how good one pair sounds.'},
  {who:'pella',id:'pella.road1',once:true,weight:2,when:road,text:'I saved her bun, like she asked. It’s gone hard as a cobble. I’m still not letting anyone else have it.'},
  {who:'pella',id:'pella.road2',when:{...road,met:['pella',2]},text:'A letter came! No words, just a pressed flower and a boot print. I hung it by the oven.'},
  {who:'pella',id:'pella.captain',once:true,weight:3,when:{beat:'drownedKeep',done:'bellwake.else'},text:'They say the bell at the Keep has gone quiet, and that you’re why. Sit. Eat. You look like you’ve been wet for a week.'},
  {who:'pella',id:'pella.rain',once:true,weight:3,when:{seen:'rainUp',done:'bellwake.else'},text:'Did it rain on you or under you the other day? My flour sack went up. Just up. I’ve stopped asking.'},
  {who:'wick',id:'wick.inn1',once:true,weight:2,when:inn,text:'The red shoes are wearing out at the heels already. From the inside AND the outside. I’ve never been so proud of a repair.'},
  {who:'wick',id:'wick.inn2',when:{...inn,met:['wick',2]},text:'She walks up and down the square, just to hear it. I leave my door open. It’s better than a clock.'},
  {who:'wick',id:'wick.road1',once:true,weight:2,when:road,text:'She sent the red shoes back from the east road. Not broken. She only wanted me to see how far they’d been.'},
  {who:'wick',id:'wick.road2',when:{...road,met:['wick',2]},text:'I stitched a map inside each toe, and she’s walking right off the edge of it. I’ll need a bigger shoe.'},
  {who:'wick',id:'wick.walk',once:true,weight:3,when:{seen:'lanternWalk',done:'bellwake.else'},text:'You saw the lantern folk? I found nine pairs of shoes on my step after that. Good leather. No footprints.'},
  {who:'nim',id:'nim.inn1',once:true,weight:2,when:inn,text:'“I hung up a coat today,” Else says. “On a hook. It was still there when I came back! Do you have any idea what that’s like?”'},
  {who:'nim',id:'nim.inn2',when:{...inn,met:['nim',2]},text:'“Knock twice, remember? I like the second one best. That’s the one that means you stayed.”'},
  {who:'nim',id:'nim.road1',once:true,weight:2,when:road,text:'Else is home for an hour, dusty to the knees. “There’s a hill out there nobody ever picked. I picked it. It’s a very good hill.”'},
  {who:'nim',id:'nim.road2',when:{...road,met:['nim',2]},text:'“I left you a blue lantern at the last bend,” Else says. “If you ever get lost, that’s me saying hello.”'},
  {who:'nim',id:'nim.stops',once:true,weight:3,when:{seen:'everyoneStops',done:'bellwake.else'},text:'Else goes very still. “Something big walked by while you were fighting. I know that step.” She won’t say any more.'},
];
