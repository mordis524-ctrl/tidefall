// THE EVENING CLASS: ABSENT. A pupil went out for chalk. That was nineteen years ago, or eleven minutes, depending on who you ask.
// Shapes: js/quests/rules.js. The clue to her luck stands in the first scene: she never finishes the word.
import {AT} from './places.js';
const KNOWN={met:['gambler',1]};   // he has been at her table in Applebell Green (js/game/shops.js)
const M='redmoon.merry',went={picked:[M,'went']},sent={picked:[M,'sent']},kept={picked:[M,'kept']};
export const QUEST={
  id:'redmoon.absent',name:'Absent',giver:'dill',land:'redmoon',kind:'guild',guild:'mages',level:21,
  topic:'About the empty seat',
  tale:'She only went out for chalk.',
  needs:{member:'mages',quest:['redmoon.lights','done']},
  steps:{
    start:{note:'Professor Dill is reading out the names.',at:'dill',talk:'chalk.names',next:'otto'},
    otto:{note:'Find the pupil who went out for chalk. Otto is trying very hard not to tell you something.',at:'otto',talk:'chalk.otto',next:'merry'},
    merry:{note:'She runs a dice game out on the fish pier.',at:'merry',talk:'chalk.merry',next:'back'},
    back:{note:'Go back to Professor Dill.',at:'dill',talk:'chalk.back',next:'boat'},
    boat:{note:'Merry Copperluck wants to roll you for something.',at:'merry',talk:'chalk.boat',next:[{when:went,to:'went'},{when:sent,to:'sent'},{to:'kept'}]}
  },
  end:{
    went:{memory:'Merry Copperluck brought the chalk. She had no excuse, and the Professor excused her. She’s been losing ever since.',reward:{gold:150,xp:550}},
    sent:{memory:'You brought Professor Dill the chalk. She still hasn’t finished the word. Merry Copperluck still can’t lose.',reward:{gold:150,xp:550}},
    kept:{memory:'You told Professor Dill you hadn’t found her. She asked if Merry was eating.',reward:{gold:150,xp:550}}
  },
  trace:'Merry has a table with two dice on your island and one in the market. went: a new stick of chalk lies on Dill’s desk, and Merry loses in small, happy ways. sent: the new chalk is there, still in its paper. kept: her stub of chalk gets smaller with every visit.'
};
export const SCENES=[
  {id:'chalk.names',lines:[
    {who:null,text:'Professor Dill reads out forty names, and forty people say “Here.” Then she gets to the last line. She starts to write “Absent.” She stops after the A.'},
    {who:'dill',text:'She went out for chalk. She’s been gone for eleven minutes.'},
    {who:'otto',text:'Nineteen years.'},
    {who:'dill',text:'Eleven minutes of class time, Otto.'}],
   choices:[
    {text:'What was she like?',to:'chalk.like'},
    {text:'Do you want me to go and look?',to:'chalk.look'},
    {text:'(Study your slate.)',do:{stay:true}}]},
  {id:'chalk.like',lines:[
    {who:'dill',text:'Quick. Lazy. She’d bet you what you were about to say, and then you’d say it, out of politeness.'}],
   next:'chalk.look'},
  {id:'chalk.look',lines:[
    {who:null,text:'She holds up her chalk. It’s about as big as a pea.'},
    {who:'dill',text:'I do need it quite soon.'}]},
  {id:'chalk.otto',lines:[
    {who:'otto',text:'I don’t know where she is. Nobody in the class knows where she is. We all agreed.'}],
   choices:[
    {text:'Where is she, Otto?',to:'chalk.otto.pier'},
    {text:'Why did you all agree?',to:'chalk.otto.why'}]},
  {id:'chalk.otto.pier',lines:[
    {who:'otto',text:'The fish pier. She’s got dice. She’s got a really good coat. Don’t tell the Professor. If she knows, she’ll have to finish writing it.'}]},
  {id:'chalk.otto.why',lines:[
    {who:'otto',text:'Because if the Professor knows, she’ll have to finish writing it. And then Merry’s absent. Right now she’s only A.'},
    {who:'otto',text:'…She’s on the fish pier. She’s got dice. I never said that.'}]},

  // ---- Merry ----
  {id:'chalk.merry',lines:[
    {who:null,when:{not:KNOWN},text:'A woman in a very good coat sits on a barrel, rolling two dice from hand to hand.'},
    {who:null,when:KNOWN,text:'It’s Merry Copperluck, on a barrel, rolling two dice from hand to hand. The coat is better than the one she wears in Applebell Green.'},
    {who:'merry',when:KNOWN,text:'You! HERE! I had you at twelve to one against. Those are a LOT of stairs. All right, let me think.'},
    {who:'merry',text:'Four to one you say “Good evening.” Nine to one you say my name. Even money you just stand there, and right now you’re costing me a fortune.'}],
   choices:[
    {text:'Good evening. (4 to 1)',do:{give:{gold:4}},to:'chalk.bet.evening'},
    {text:'Merry Copperluck. (9 to 1)',do:{give:{gold:9}},to:'chalk.bet.name'},
    {text:'You went out for chalk. (no odds)',to:'chalk.bet.chalk'}]},
  {id:'chalk.bet.evening',lines:[
    {who:'merry',text:'And I pay! I always pay. It just hardly ever comes up.'}],next:'chalk.roll'},
  {id:'chalk.bet.name',lines:[
    {who:'merry',when:{not:KNOWN},text:'Nine! Who’s been talking? …I bet it was Otto. I’d give you even money it was Otto.'},
    {who:'merry',when:KNOWN,text:'Nine! And I should have seen it coming. You’ve sat at my table. Of course you know my name.'}],next:'chalk.roll'},
  {id:'chalk.bet.chalk',lines:[
    {who:null,text:'The dice stop.'},
    {who:'merry',text:'I didn’t have a price on that one.'}],next:'chalk.roll'},
  {id:'chalk.roll',lines:[
    {who:'merry',text:'One throw. If you win, I’ll answer anything you like. If I win, you owe me a favor.'}],
   choices:[{text:'(Roll.)',to:'chalk.rolled'}]},
  {id:'chalk.rolled',lines:[
    {who:null,text:'You throw a ten. She throws without looking. Twelve.'},
    {who:'merry',text:'Sorry. I haven’t lost in nineteen years. Do you know how dull that is? I know how every evening ends. I bet on a snail once, to get some excitement. It flew.'}],
   choices:[
    {text:'My favor: turn out your pockets.',to:'chalk.pockets'},
    {text:'Where does luck like that come from?',to:'chalk.luck'}]},
  {id:'chalk.luck',lines:[
    {who:'merry',text:'I was born with it. I think. It started right about when I… huh.'},
    {who:null,text:'Her hand has gone to her coat pocket. She doesn’t seem to know it’s there.'}],
   choices:[{text:'What’s in the pocket?',to:'chalk.pockets'}]},
  {id:'chalk.pockets',lines:[
    {who:null,text:'String. A lemon badge. And a new stick of chalk, in paper that’s gone as soft as cloth.'},
    {who:'merry',text:'I bought it. I had it in my hand. There was a game by the door, and I thought, one throw.'},
    {who:'merry',text:'Then I was late. Then I was so late that I needed a reason. And the longer I took, the better it had to be. I’ve never thought of one that’s good enough for nineteen years.'}],
   choices:[
    {text:'The Professor never marked you absent.',to:'chalk.a'}]},
  {id:'chalk.a',lines:[
    {who:null,text:'You tell her about the word. How the Professor writes the A, every night, and stops.'},
    {who:'merry',text:'That’s the first thing she ever taught us. Luck’s just a spell nobody’s finished. As long as nobody finishes it, it can still turn out any way it likes.'},
    {who:null,text:'She looks at the dice in her hand as if they belonged to somebody else.'},
    {who:'merry',text:'That was never my luck. She’s been holding the door open for me for nineteen years, and I’ve been winning hats with it.'}],
   choices:[
    {text:'Then go. No reason. Just bring the chalk.',do:{pick:[M,'went']},to:'chalk.went'},
    {text:'Give me the chalk. I’ll take it to her.',do:{pick:[M,'sent']},to:'chalk.sent'},
    {text:'Keep your luck. I never found you.',do:{pick:[M,'kept']},to:'chalk.kept'}]},
  {id:'chalk.went',lines:[
    {who:'merry',text:'With nothing? Walk in there with nothing? What are the odds on… I don’t know. I really don’t know. Oh, that’s horrible. It’s wonderful. Give me a minute.'}]},
  {id:'chalk.sent',lines:[
    {who:'merry',text:'Tell her I was held up. Tell her… no. Don’t tell her anything. She’d only grade it.'}]},
  {id:'chalk.kept',lines:[
    {who:'merry',text:'You’d lie to the Professor? For me? …Eight to one she can tell. I’m sorry. I can’t help it.'}]},

  // ---- back in class ----
  {id:'chalk.back',lines:[
    {who:null,when:went,text:'Merry gets as far as the doorway. She’s a grown woman in a very good coat, and she’s forgotten what to do with her hands.'},
    {who:'dill',when:went,text:'You’re late, Miss Copperluck. Do you have a reason?'},
    {who:'merry',when:went,text:'No, Professor.'},
    {who:null,when:sent,text:'The Professor takes the chalk out of its soft old paper, and smells it.'},
    {who:'dill',when:sent,text:'That’s the good kind. That’s the kind I asked for.'},
    {who:'dill',when:kept,text:'You didn’t find her.'},
    {who:null,when:kept,text:'She looks at your face for exactly as long as she needs to.'}],
   choices:[{text:'(Say nothing.)',to:'chalk.back.end'}]},
  {id:'chalk.back.end',lines:[
    {who:null,when:went,text:'The Professor picks up her pencil and goes to the last line. She crosses out the A. She writes another word, the whole word, and turns the book so Merry can read it. “Excused.”'},
    {who:'dill',when:went,text:'Eleven minutes. Don’t make a habit of it.'},
    {who:null,when:went,text:'Outside, Merry throws the dice on the step. A two and a one. She laughs so hard that she has to hold on to the door.'},
    {who:'dill',when:sent,text:'Is she eating?'},
    {who:null,when:sent,text:'She opens the book at the last line. She looks at the A. She doesn’t finish it. She goes over it once more, so that it won’t fade.'},
    {who:'dill',when:kept,text:'I see. Four out of ten, and that’s for loyalty. …Is she eating?'}]},

  // ---- a seat on the boat ----
  {id:'chalk.boat',lines:[
    {who:'merry',when:went,text:'I’ve just lost my coat to Otto. He has no mercy at all. I’ve never been so happy. I was sure I had him, and I didn’t! I DIDN’T!'},
    {who:'merry',when:sent,text:'She didn’t finish it, did she? I can feel it. I threw nine twelves in a row while you were gone.'},
    {who:'merry',when:kept,text:'She knew. Of course she knew. Did she ask if I was eating? She always used to ask that.'},
    {who:'merry',text:'I can’t stay on this pier. There’s not a sailor here I don’t owe a fair game. One throw, for a seat on your boat.'}],
   choices:[{text:'(Roll.)',to:'chalk.boat.roll'}]},
  {id:'chalk.boat.roll',lines:[
    {who:null,when:went,text:'You throw a four. She blows on the dice, shakes them for a very long time, and throws a three.'},
    {who:'merry',when:went,text:'You win! …Wait. What did you win?'},
    {who:null,when:{not:went},text:'You throw a three. She throws a twelve. She picks up one of her dice, turns it over, and puts it back down.'},
    {who:'merry',when:{not:went},text:'Look at that. You win. I’ll get my coat. If I’m going to have the Professor’s luck, I might as well be giving some of it away.'}]}
];
export const CHOICES={[M]:{answers:['went','sent','kept'],at:'chalk.a'}};
