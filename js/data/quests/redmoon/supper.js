// MAIN QUEST 6: SUPPER AT THE BRASS LINE. Both sides at one table. In the middle of the soup, somebody cuts a strand of the rope.
// Shapes: js/quests/rules.js. The knife from main quest 1 comes back: what you said about it then decides who gets the blame now.
import {AT} from './places.js';
const KN='redmoon.knife',S='redmoon.strand',C='redmoon.cook';
const girl={picked:[KN,'girl']},mine={picked:[KN,'mine']},thole={not:{any:[girl,mine]}},stood={picked:[S,'stood']},cover={picked:[S,'cover']},named={picked:[S,'named']};
export const QUEST={
  id:'redmoon.supper',name:'Supper at the Brass Line',giver:'bet',land:'redmoon',kind:'main',level:23,
  topic:'About supper',
  tale:'One table, laid straight across the line that nobody steps on.',
  needs:{quest:['redmoon.holdUntil','done']},
  steps:{
    start:{note:'Bet Lowe is counting chairs.',at:'bet',talk:'sup.bet',next:'table'},
    table:{note:'Come to supper, at step sixty-one.',at:AT.tideLine,talk:'sup.table',next:'cut'},
    cut:{note:'Somebody has cut a strand of the rope. It happened up on Upper Row, by the guard post.',at:AT.cut,talk:'sup.cut',next:'boat'},
    boat:{note:'There was one empty chair at that table. Try the ugly rowboat by the breakwater.',at:'thole',talk:'sup.boat',next:'back'},
    back:{note:'Go back to the table. They’re all still sitting there.',at:AT.tideLine,talk:'sup.back',
      next:[{when:stood,to:'stood'},{when:cover,to:'covered'},{to:'named'}]}
  },
  end:{
    stood:{memory:'Sergeant Thole cut the rope, and he stood up in front of everyone and said so. Nobody had told him to. Tomorrow, you ask the moon.',reward:{gold:220,xp:900}},
    covered:{memory:'You said that you’d cut the rope. Ottavia Crane knows every hand on it, and she let you say it. Tomorrow, you ask the moon.',reward:{gold:220,xp:900}},
    named:{memory:'You told them that it was Sergeant Thole. Quill took him his supper. Tomorrow, you ask the moon.',reward:{gold:220,xp:900}}
  },
  trace:'The long table stays at step sixty-one, across the brass line, and there’s always somebody sitting at it. The rope has a frayed place on Upper Row until main quest 7.'
};
export const SCENES=[
  {id:'sup.bet',lines:[
    {who:'bet',text:'We’re having supper. All of us, both sides. It was Ottavia’s idea. Or it was mine. We said it at the same time, and then we both took it back.'},
    {who:'bet',text:'We’re putting the table across the brass line, so nobody has to sit on the wrong side of it. You’re in the middle. Nobody else would.'}],
   choices:[
    {text:'Who’s cooking?',to:'sup.cook'},
    {text:'Give me a moment first.',do:{stay:true}}]},
  {id:'sup.cook',lines:[
    {who:'bet',text:'That’s the first fight we had. You say. They’ll take it from you.'}],
   choices:[
    {text:'Big Constance.',do:{pick:[C,'constance']},to:'sup.cook.yes'},
    {text:'Corvin Hale. There’s always soup.',do:{pick:[C,'corvin']},to:'sup.cook.yes'},
    {text:'Everybody brings one thing.',do:{pick:[C,'all']},to:'sup.cook.yes'}]},
  {id:'sup.cook.yes',lines:[{who:'bet',text:'Hm. That might even work. Bring something to sit on.'}]},

  // ---- the table ----
  {id:'sup.table',lines:[
    {who:null,text:'The table’s forty feet long, and no two parts of it match. Half of the city sits uphill, half of it sits downhill, and all of them have turned their chairs a little bit away.'},
    {who:null,when:{picked:[C,'constance']},text:'Big Constance walks up and down behind them with a ladle. Nobody has complained about anything yet.'},
    {who:null,when:{picked:[C,'corvin']},text:'There’s soup. There’s a truly amazing amount of soup. Corvin Hale keeps saying that it’s still good.'},
    {who:null,when:{picked:[C,'all']},text:'Everybody brought one thing. There are nineteen pots of beans, and a cake that has come up out of the harbor by itself, on a plate.'},
    {who:null,text:'Ottavia Crane walked down here with one hand on the rope, all the way from the tower, so that she never had to let go of it.'}],
   choices:[
    {text:'(Pass the bread.)',to:'sup.bread'},
    {text:'Somebody say something.',to:'sup.speech'}]},
  {id:'sup.bread',lines:[
    {who:null,text:'You pass it to the left. It crosses the brass line. Forty people watch a loaf of bread go over, and nothing happens to it.'}],next:'sup.talk'},
  {id:'sup.speech',lines:[
    {who:'quill',text:'I had a speech. I read it again on the way here. It’s all about how awful you are. I don’t think I’ll do it.'}],next:'sup.talk'},
  {id:'sup.talk',lines:[
    {who:'bet',text:'I’d let her out the way we hauled her in. A hand’s width every hour. Slowly.'},
    {who:'crane',text:'And when the water’s back up to here? Where do three thousand people sleep, Bet?'},
    {who:'bet',text:'At mine.'}],
   choices:[{text:'(Nobody’s chewing.)',to:'sup.beds'}]},
  {id:'sup.beds',lines:[
    {who:'bet',text:'The barns are cleared out. There are beds in them. I’ve made up those beds every spring for thirty years, in case you ever said yes.'},
    {who:'crane',text:'…You never told me that.'},
    {who:'bet',text:'You never asked. And I was shouting.'}],
   choices:[{text:'(Look at Crane.)',to:'sup.mama'}]},
  {id:'sup.mama',lines:[
    {who:'crane',text:'Then tell me this one. Amos Thole’s little girl can see her mother’s light from her bed. What do I say to her?'},
    {who:null,text:'Bet doesn’t have an answer for that. People look around for the sergeant. There’s a plate for him, and a chair. There’s nobody on it.'},
    {who:null,text:'Then every cup on the table rings at once. The rope jumps in Crane’s hand like something that’s been stung, and far up the hill, a long red thread comes whipping down over the roofs.'},
    {who:'crane',text:'That was a strand. Somebody’s cut it.'}]},

  // ---- the cut ----
  {id:'sup.cut',lines:[
    {who:null,text:'The rope has three strands, each of them as thick as your arm. One’s been cut. Next to it is the start of a second cut, about as deep as a fingernail. It just stops.'}],
   choices:[
    {text:'Look at the ground.',to:'sup.cut.apple'},
    {text:'Look at the crowd.',to:'sup.cut.crowd'}]},
  {id:'sup.cut.apple',lines:[
    {who:null,text:'There’s a piece of red thread. There’s an apple core. It’s still white.'}],next:'sup.cut.crowd'},
  {id:'sup.cut.crowd',lines:[
    {who:null,when:girl,text:'“It’s that girl’s knife,” somebody says. “The one with the red thread. We were all there. Somebody SAID it was hers.” They look at Quill. And then they look at you.'},
    {who:'quill',when:girl,text:'…Hers.'},
    {who:null,when:mine,text:'“That’s the knife with the red thread,” says a guard, slowly. “You said it was yours. We were all there.” You reach into your bag. The knife isn’t in it.'},
    {who:null,when:thole,text:'Red thread. They were all there, that day, when the sergeant went as red as his coat. Nobody says one word. All of his men are looking at their shoes.'}],
   choices:[
    {text:'It wasn’t her knife. I was wrong.',when:girl,to:'sup.cut.wrong'},
    {text:'Give me an hour.',when:mine,to:'sup.cut.hour'},
    {text:'(Go and find him.)',to:'sup.cut.go'}]},
  {id:'sup.cut.wrong',lines:[
    {who:'quill',text:'Oh, NOW you’re good with faces.'},
    {who:null,text:'She sits down on the steps. She’s shaking a little. Linnet sits down next to her, and for once doesn’t say anything.'}],next:'sup.cut.go'},
  {id:'sup.cut.hour',lines:[
    {who:'crane',text:'It wasn’t them. Let them go. …I said, let them go.'}],next:'sup.cut.go'},
  {id:'sup.cut.go',lines:[{who:null,text:'You think of a chair with nobody on it.'}]},

  // ---- Thole ----
  {id:'sup.boat',lines:[
    {who:null,text:'He’s sitting in his boat. It’s still tied up. He’s got a small knife, and he’s peeling an apple, and the peel just goes on and on.'},
    {who:'thole',text:'I’m told that somebody cut the rope.'},
    {who:null,text:'He hears himself.'},
    {who:'thole',text:'…No. It was me.'}],
   choices:[{text:'Why?',to:'sup.boat.why'}]},
  {id:'sup.boat.why',lines:[
    {who:'thole',text:'I thought, if it only broke. If nobody had to decide it. Then it wouldn’t be anybody’s fault, and she could go.'},
    {who:'thole',text:'I turn her around, and she turns back. Eight years. She isn’t mad at me. She just always liked to sit facing front.'}],
   choices:[{text:'And your daughter?',to:'sup.boat.girl'}]},
  {id:'sup.boat.girl',lines:[
    {who:'thole',text:'She asked me, “Papa, why do you keep turning Mama around?” I said, so that she can see us. And she said, “She knows what we look like.”'},
    {who:null,text:'The peel breaks.'},
    {who:'thole',text:'It hummed at me. When I put the knife on it. The way you’d hum to a horse. I couldn’t do the second one.'}],
   choices:[
    {text:'They’re blaming Quill for it.',when:girl,to:'sup.boat.quill'},
    {text:'You took the knife out of my bag.',when:mine,to:'sup.boat.bag'},
    {text:'(Sit down in the boat.)',to:'sup.boat.choose'}]},
  {id:'sup.boat.quill',lines:[
    {who:null,text:'He stands up so fast that the boat nearly goes over.'},
    {who:'thole',text:'The GIRL? But she’s never even… No. No, that won’t do. That won’t do at all.'}],next:'sup.boat.choose'},
  {id:'sup.boat.bag',lines:[
    {who:'thole',text:'I did. I’m sorry. I’ve been a guard for twenty years, and I’ve never stolen a thing. You were looking at the moon.'}],next:'sup.boat.choose'},
  {id:'sup.boat.choose',lines:[
    {who:'thole',text:'So. What are you going to do?'}],
   choices:[
    {text:'Come up with me, and tell them yourself.',do:{pick:[S,'stood']},to:'sup.boat.stood'},
    {text:'Stay here. I’ll say it was me.',do:{pick:[S,'cover']},to:'sup.boat.cover'},
    {text:'I can’t keep this quiet, Sergeant.',do:{pick:[S,'named']},to:'sup.boat.named'}]},
  {id:'sup.boat.stood',lines:[
    {who:null,text:'He puts the apple down. He buttons up his coat, all the way, and wipes his boots. He gets out of the boat like a man going to be married.'}]},
  {id:'sup.boat.cover',lines:[
    {who:'thole',text:'You’d do that? What for? …Nobody’s ever done my shift for me.'}]},
  {id:'sup.boat.named',lines:[
    {who:'thole',text:'No. You shouldn’t. I’d have told you the same. …Would you leave the lamp? It’s nearly time for me to say good night.'}]},

  // ---- back at the table ----
  {id:'sup.back',lines:[
    {who:null,when:stood,text:'He walks up to the table in his red coat, and takes off his hat. You can hear the water running down the steps.'},
    {who:'thole',when:stood,text:'I’m told that…'},
    {who:null,when:stood,text:'He stops. He starts again.'},
    {who:'thole',when:stood,text:'I did it. Nobody told me to.'},
    {who:null,when:cover,text:'You tell them that it was you. You say it well. You even give a reason. Nobody moves.'},
    {who:'crane',when:cover,text:'No.'},
    {who:'crane',when:cover,text:'I know every hand on this rope. I knew that one when it jumped. It’s held on for twenty years, and it’s never pulled in anger, not once.'},
    {who:null,when:named,text:'You tell them. Two guards get up from their chairs. They’d obviously rather not.'},
    {who:'quill',when:named,text:'SIT DOWN! What are you going to do, arrest him? You’ve all been telling that man what to do for twenty years! Did anyone ever ask him ONE thing?'}],
   choices:[{text:'(Wait.)',to:'sup.back.chair'}]},
  {id:'sup.back.chair',lines:[
    {who:null,when:stood,text:'Ottavia Crane looks at him for a long time. Then she pulls out the empty chair, the one beside hers.'},
    {who:'crane',when:stood,text:'Your supper’s getting cold, Amos.'},
    {who:null,when:cover,text:'She looks at the empty plate. She looks at you.'},
    {who:'crane',when:cover,text:'But thank you. …Somebody take him something to eat. He’ll be at his boat. Don’t tell him who sent it.'},
    {who:null,when:named,text:'The guards sit down. Quill fills a bowl, and takes the good end of the bread, and goes off down to the harbor with it. She forgets to bring her speech.'}],
   choices:[{text:'So what happens to the rope?',to:'sup.when'}]},
  {id:'sup.when',lines:[
    {who:'crane',text:'It’s only two strands now. It’ll hold for a day. So it’s no use asking whether anymore. Somebody has to say when.'},
    {who:'bet',text:'It can’t be me. My mother’s out there. And it can’t be you, you’d never get it out.'},
    {who:null,text:'Both of them look at you. After a moment, so does everybody else.'}],
   choices:[{text:'Me? I’m not even from here.',to:'sup.you'}]},
  {id:'sup.you',lines:[
    {who:'bet',text:'That’s why. None of those lights is yours.'},
    {who:'crane',text:'And it’s your hand that she squeezed. You ask her what she wants. Tomorrow. We’ll all be there, everybody who’s ever pulled.'},
    {who:null,text:'Then Bet Lowe picks up the pot, reaches across the brass line, and pours Ottavia Crane a cup of coffee.'}]}
];
export const CHOICES={[C]:{answers:['constance','corvin','all'],at:'sup.cook'},[S]:{answers:['stood','cover','named'],at:'sup.boat.choose'}};
