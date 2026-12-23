// THE UNMISSED, 5: THE OTHER HALF. The end of the guild's story. The first thing they ever took, and why a city held on for a hundred years.
// Shapes: js/quests/rules.js. It needs main quest 5 (the first Bellwarden's order): the page that came to the tower was only half of one.
import {AT} from './places.js';
const O='redmoon.otherHalf',tower={picked:[O,'tower']},quiet={picked:[O,'quiet']};
export const QUEST={
  id:'redmoon.otherHalf',name:'The Other Half',giver:'tansy',land:'redmoon',kind:'guild',guild:'thieves',level:24,
  topic:'About the top shelf',
  tale:'“Item one. Half a page. Nobody asked.”',
  needs:{quest:['redmoon.mustStay','done'],any:[{quest:['redmoon.holdUntil','done']}]},
  steps:{
    start:{note:'Tansy is cleaning out the back room, from the bottom up. She’s got to the top shelf.',at:'tansy',talk:'half2.tansy',next:'shelf'},
    shelf:{note:'Get down the first thing that the Unmissed ever took.',at:AT.backRoom,talk:'half2.shelf',next:'decide'},
    decide:{note:'All of them are sitting around the table. Nobody has touched the page.',at:'tansy',talk:'half2.decide',next:[{when:tower,to:'crane'},{when:quiet,to:'crane'},{to:'last'}]},
    crane:{note:'Take the half page up to the tower.',at:'crane',talk:'half2.crane',next:'last'},
    last:{note:'Go back to Tansy.',at:'tansy',talk:'half2.last',next:[{when:tower,to:'owned'},{when:quiet,to:'returned'},{to:'kept'}]}
  },
  end:{
    owned:{memory:'You took the other half of the page up to the tower, and said who’d had it. There’s a line outside the door now. People want to ask for their things back.',reward:{gold:200,xp:900}},
    returned:{memory:'The other half of the page was back in its drawer, polished. Ottavia Crane sent down a button.',reward:{gold:200,xp:900}},
    kept:{memory:'The Unmissed kept the page. They took down the old rule, and painted a new one over the door. It’s one word. “ASK.”',reward:{gold:200,xp:900}}
  },
  trace:'THE HALL. owned: the door behind the button stall has a bell and a doormat and stands open, there’s a counter inside, and a short line of people waiting to describe things. returned: nothing to see from outside, but the top shelf has one clean square in the dust, and a white button on a nail. kept: ASK is painted over the door in letters that everyone walks past, and a child’s drawing of forty men and a smiling moon hangs in a frame in the middle of the room.'
};
export const SCENES=[
  {id:'half2.tansy',lines:[
    {who:'tansy',text:'I’m having a good clear-out, dear. We’ve gotten very dusty for people who don’t leave traces. I’ve done nine shelves. I can’t reach the last one. I don’t think that anyone ever has.'}],
   choices:[
    {text:'What’s on it?',to:'half2.tansy.one'},
    {text:'I’ll come back when it’s done.',do:{stay:true}}]},
  {id:'half2.tansy.one',lines:[{who:'tansy',text:'Item one. The first thing we ever took. It’s what the whole society comes from. It’s a legend, really! Nobody knows what it is.'}]},
  {id:'half2.shelf',lines:[
    {who:null,text:'There’s a flat box up there, and a card, in the handwriting of somebody who’d just learned how. “ITEM 1. HALF A PAGE. NOBODY ASKED.”'},
    {who:null,text:'It’s a drawing. A child did it, in charcoal. There’s a hill, and a tower, and a lot of small men on a long rope. You count them. There are forty, and one more. At the top there’s a moon. It’s smiling.'}],
   choices:[
    {text:'(Turn it over.)',to:'half2.shelf.back'}]},
  {id:'half2.shelf.back',lines:[
    {who:null,text:'There’s writing on the back. It’s only the bottom half of a page. The top’s been torn off, along a ruler, by someone who was trying to be neat.'},
    {who:null,text:'“…I’m going home to make coffee for all of you. When I get back, we’ll let her go together, nice and slowly, when I say when.”'}],
   choices:[
    {text:'(You know this handwriting.)',to:'half2.shelf.boy'}]},
  {id:'half2.shelf.boy',lines:[
    {who:null,text:'Thea Morrow sent her order up to the tower. Someone must have run up the steps with it, in the rain. Somebody small, on the biggest night there’d ever been. And he wanted to draw it. And paper was hard to come by.'},
    {who:null,text:'So he kept the half that he thought they didn’t need. And the other half got to the tower. “Hold until morning.”'}]},
  {id:'half2.decide',lines:[
    {who:'tansy',text:'We did that. WE did. A hundred years. They put it on the coins, dear. And we had the rest of it in a BOX.'},
    {who:'oddy',text:'He was a little boy.'},
    {who:'tansy',text:'He wrote “nobody asked.” How could they ask? They didn’t know there was another half! You can’t miss a thing if nobody tells you that it’s gone! …That’s the whole RULE. That’s what we’re built on. And it’s wrong.'}],
   choices:[
    {text:'(Take it up to the tower. Say who had it.)',do:{pick:[O,'tower']},to:'half2.do.tower'},
    {text:'(Put it back in the tower. Polished. No name.)',do:{pick:[O,'quiet']},to:'half2.do.quiet'},
    {text:'(Keep it. Change the rule.)',do:{pick:[O,'keep']},to:'half2.do.keep'}]},
  {id:'half2.do.tower',lines:[
    {who:'tansy',text:'With our NAME on it? We don’t have a… nobody even knows that we…'},
    {who:null,text:'She takes off her apron, and puts on a coat. It’s got all of its buttons. “I’ll come with you,” she says.'}]},
  {id:'half2.do.quiet',lines:[{who:'tansy',text:'If they miss it, it goes back. We polish it first. …How do you polish a page?'},{who:null,text:'In the end they iron it. All six of them hold a corner. It’s only got four.'}]},
  {id:'half2.do.keep',lines:[{who:null,text:'Nobody says anything for a while. Then one of the twins gets a brush, and the other one gets a chair. They paint out the old rule. It takes two coats.'},{who:'tansy',text:'What do we put, then?'},{who:'oddy',text:'What he should have done, poor lamb.'}]},
  {id:'half2.crane',lines:[
    {who:'crane',when:tower,text:'Half a page. For a DRAWING.'},
    {who:null,when:tower,text:'She holds it a long way from her face, and then very close to it. Tansy’s standing beside you, with her chin up, waiting to be arrested. She’s been practicing since the market.'},
    {who:'crane',when:tower,text:'He gave the moon a smile. Everybody else who was there that night drew her with teeth.'},
    {who:null,when:quiet,text:'It’s easy. It’s the easiest job you’ve ever done. She’s looking out over the bay. You slide it into the drawer, under the other half, and the torn edges fit.'},
    {who:'crane',when:quiet,text:'That drawer sticks. You have to lift it a little.'}],
   choices:[{text:'(Don’t move.)',to:'half2.crane.end'}]},
  {id:'half2.crane.end',lines:[
    {who:'crane',when:tower,text:'I ought to be angry. I’ve been looking for it. …My father used to say that there’d been a boy, with charcoal on his hands, who told everyone that there was more to it. They sent him to bed.'},
    {who:'crane',when:quiet,text:'I didn’t see anything. I’m an old woman. But if somebody were standing there, I’d tell them that it’s been beautifully ironed.'}]},
  {id:'half2.last',lines:[
    {who:'tansy',when:tower,text:'She SHOOK my HAND! In front of everybody! There’s a line outside my door, dear! There’s a man who wants to know if we’ve got his youth! I said, “Which shelf?”'},
    {who:'tansy',when:quiet,text:'This came down on the lemon cart. It’s a button. A white one. There wasn’t any note. …She’d have been a wonderful thief, that woman.'},
    {who:'tansy',when:{not:{any:[tower,quiet]}},text:'I asked the Fish Man today if I could have his knife. I just asked him! He said YES! I didn’t know where to look! It’s a terrible knife. I’m going to keep it forever.'},
    {who:null,text:'She reaches up, and takes the small brass key from around her neck. She hangs it on a hook, next to the coats, where any of you could take it.'}]}
];
export const CHOICES={[O]:{answers:['tower','quiet','keep'],at:'half2.decide'}};
