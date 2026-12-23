// MAIN QUEST 2: THE LIGHTS DON'T LEAVE. The lamps on the bay, a shop that has been shut for nine weeks, and a customer nobody has ever seen.
// Shapes: js/quests/rules.js. On the bay the storyteller tells the rowing; the hero stands by the boat.
import {AT} from './places.js';
const P='redmoon.lastParcel',told={picked:[P,'told']},usual={picked:[P,'usual']},ask={picked:[P,'asked']};
export const QUEST={
  id:'redmoon.lights',name:'The Lights Don’t Leave',giver:'thole',land:'redmoon',kind:'main',level:20,
  topic:'About the lights',
  tale:'“One parcel, as usual. For Her Upstairs. Paid.”',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'The Bellwarden wants you to look at the lights on the bay. Sergeant Thole has a boat.',at:'thole',talk:'lights.thole',next:'boat'},
    boat:{note:'Meet Sergeant Thole at his rowboat, by the breakwater.',at:AT.landing,talk:'lights.row',next:'hazel'},
    hazel:{note:'Someone is standing at the end of the breakwater with a lamp that was never lit.',at:'hazel',talk:'lights.hazel',next:'shop'},
    shop:{note:'Look at the last order in the book at Thrupp’s, on the market.',at:AT.thrupps,talk:'lights.shop',next:'rope'},
    rope:{note:'The last parcel goes up the rope. Take it to the bell tower.',at:'crane',talk:'lights.crane',next:'answer'},
    answer:{note:'Wait by the gate for the next haul.',at:AT.gate,talk:'lights.answer',next:'end'},
    end:{note:'Tell Hazel what happened. She’s back on the breakwater.',at:'hazel',talk:'lights.end',
      next:[{when:told,to:'told'},{when:ask,to:'asked'},{to:'usual'}]}
  },
  end:{
    told:{memory:'You told the moon that Mrs. Thrupp had died. For one hour she didn’t pull at all. Hazel lit the lamp.',rep:{letgo:4},reward:{gold:140,xp:500}},
    usual:{memory:'The parcel went up as usual, and the moon paid as usual. Hazel is learning to knit.',rep:{holdon:4},reward:{gold:140,xp:500}},
    asked:{memory:'You asked the moon if it still hurts. She sent back the first bandage she was ever given, worn right through.',reward:{gold:140,xp:500}}
  },
  trace:'Thrupp’s opens its shutters, and Hazel has a stall on your island too. The lamp boats on the bay all point out to sea, always. told: one more lamp out there. usual: an unlit lamp boat stands in the shop window, and a parcel climbs the rope now and then. asked: one lamp boat on the bay has a scrap of pink wool around it.'
};
export const SCENES=[
  {id:'lights.thole',lines:[
    {who:'thole',text:'I’m told you’re to be shown the lights. I’m told I’m off duty until the next bell. I’m told I own a boat.'},
    {who:'thole',text:'It’s by the breakwater. Bring something warm.'}],
   choices:[
    {text:'Did the Bellwarden send you?',to:'lights.sent'},
    {text:'After you, Sergeant.',to:'lights.after'},
    {text:'Not right now.',do:{stay:true}}]},
  {id:'lights.sent',lines:[{who:'thole',text:'She said, “Show them.” That’s a long speech, for her.'}]},
  {id:'lights.after',lines:[{who:'thole',text:'No. After me. You don’t know which boat. It’s the ugly one.'}]},

  // ---- among the lamps ----
  {id:'lights.row',lines:[
    {who:null,text:'He rows the way he stands guard. The city slides back, and then there are lamps all around you. Hundreds of them, each on a boat no bigger than a loaf of bread.'},
    {who:null,text:'Every boat has a name painted on it. They bump into your oars and move off again, like polite people in a crowd.'},
    {who:'thole',text:'Those are the Carders. That’s old Mrs. Pike. That one’s a parrot. There was an argument about the parrot.'}],
   choices:[
    {text:'Why are they all facing the same way?',to:'lights.facing'},
    {text:'Which one is yours?',to:'lights.ada'}]},
  {id:'lights.facing',lines:[
    {who:null,text:'Not one of them points at the city. Hundreds of little boats, and every single bow is turned toward the open sea.'},
    {who:'thole',text:'It’s the wind. I’m told it’s the wind. Every spring we row out and turn them all around, so they can see us. By supper they’ve turned back.'}],
   choices:[
    {text:'Which one is yours?',to:'lights.ada'}]},
  {id:'lights.ada',lines:[
    {who:'thole',text:'Third one out from the wall. Ada. Eight years. She used to get seasick, you know. She got seasick in the bathtub.'},
    {who:null,text:'He turns the little boat so that it faces the city, and takes his hand away. It turns back around.'},
    {who:'thole',text:'…I say good night to her at every bell. I’m told it’s a comfort.'}],
   choices:[
    {text:'Is it?',to:'lights.isit'},
    {text:'(Take the other oar.)',to:'lights.oar'}]},
  {id:'lights.isit',lines:[
    {who:'thole',text:'Ask me something else.'},
    {who:'thole',text:'Ask me about her. End of the breakwater. She’s brought her lamp down every night for nine weeks, and carried it home again. I’m supposed to move her along. Nobody’s told me to yet.'}]},
  {id:'lights.oar',lines:[
    {who:null,text:'You row back together. He doesn’t need the help. He gives you the good oar.'},
    {who:'thole',text:'See her? End of the breakwater. She’s brought her lamp down every night for nine weeks, and carried it home again. I’m supposed to move her along. Nobody’s told me to yet.'}]},

  // ---- Hazel ----
  {id:'lights.hazel',lines:[
    {who:null,text:'A young woman stands at the very end of the stones, with a lamp boat under one arm. The lamp in it is new. It’s never been lit.'},
    {who:'hazel',text:'I’m only down here to check the price of oil.'},
    {who:null,text:'Nobody’s selling oil. Nobody’s here at all.'}],
   choices:[
    {text:'And how much is it?',to:'lights.price'},
    {text:'Who’s the boat for?',to:'lights.gran'}]},
  {id:'lights.price',lines:[
    {who:'hazel',text:'Three coppers. Grandma would have said two, and a button for luck.'},
    {who:'hazel',text:'…It’s for her. The boat. Nine weeks this Thursday. You’re supposed to light it the same night. Something in the shop always needs doing first.'}],
   next:'lights.order'},
  {id:'lights.gran',lines:[
    {who:'hazel',text:'My grandma. Nine weeks this Thursday. You’re supposed to light it the same night. Something in the shop always needs doing first.'}],
   next:'lights.order'},
  {id:'lights.order',lines:[
    {who:'hazel',text:'Hazel Thrupp. Thrupp’s, on the market. We’ve been shut since. There’s one order left in her book, that’s all it is. When it’s gone out, I’ll light this.'},
    {who:'hazel',text:'But I can’t find the customer. Forty years, and nobody’s ever seen her come in.'}],
   choices:[
    {text:'Show me the book.',to:'lights.show'},
    {text:'I hope you find her.',do:{stay:true}}]},
  {id:'lights.show',lines:[{who:'hazel',text:'Would you? I’ve read that page so often it’s stopped being words.'}]},

  // ---- the shop: who is Her Upstairs? ----
  {id:'lights.shop',lines:[
    {who:null,text:'Thrupp’s smells of soap and string. Everything has a price tag on it, and most of the prices have been argued with, in pencil.'},
    {who:null,text:'The order book lies open. “One parcel, as usual. For Her Upstairs. Paid.” You turn back a page. It says the same. So does the one before.'},
    {who:'hazel',text:'Every Thursday. Two thousand and eighty parcels, and she never complained about one. Everybody complains. I’ve had complaints about string.'}],
   choices:[
    {text:'Look at the last parcel.',to:'lights.parcel'},
    {text:'Look in the money drawer.',to:'lights.drawer'},
    {text:'I think I know who she is.',to:'lights.who'}]},
  {id:'lights.parcel',lines:[
    {who:null,text:'Brown paper, good string. Inside is some knitting: a thick red strip, very soft, as wide as your two hands. The needles are still in it.'},
    {who:null,text:'It isn’t a scarf. The first row is left open, so it can be sewn on to something. Something long.'},
    {who:'hazel',text:'She was always knitting. I said, “Grandma, who’s it for?” She said, “A regular.”'}],
   next:'lights.more'},
  {id:'lights.drawer',lines:[
    {who:null,text:'There’s no money in it. It’s full to the top with small white stones, round and smooth. They’re cold, and they shine a little.'},
    {who:'hazel',text:'She’d started putting pebbles in with the money, and writing “paid.” So I thought… well. You know what I thought. I was so nice to her about it.'}],
   next:'lights.more'},
  {id:'lights.more',lines:[
    {who:null,text:'The book is still open. Her Upstairs.'}],
   choices:[
    {text:'Look at the last parcel.',to:'lights.parcel'},
    {text:'Look in the money drawer.',to:'lights.drawer'},
    {text:'I think I know who she is.',to:'lights.who'}]},
  {id:'lights.who',lines:[
    {who:'hazel',text:'Who?'}],
   choices:[
    {text:'The Bellwarden.',to:'lights.who.crane'},
    {text:'Somebody on Upper Row.',to:'lights.who.row'},
    {text:'(Look up.)',to:'lights.moon'}]},
  {id:'lights.who.crane',lines:[
    {who:'hazel',text:'Ottavia Crane? She sent down for a broom once. She got a broom, and she paid for a broom.'}],
   next:'lights.more'},
  {id:'lights.who.row',lines:[
    {who:'hazel',text:'I knocked on every door up there. I got fourteen cups of tea and a cat.'}],
   next:'lights.more'},
  {id:'lights.moon',lines:[
    {who:null,text:'Through the shop window you can see the tower, and the red rope, and the moon with the rope around her.'},
    {who:null,text:'Hazel looks up, too. Then she looks at the strip of knitting in her hands. Red. Soft. As wide as a rope is thick.'},
    {who:'hazel',text:'To go underneath. Where it rubs.'}],
   choices:[
    {text:'And she’s been paying for it.',to:'lights.paid'}]},
  {id:'lights.paid',lines:[
    {who:null,text:'Hazel slides the drawer open again. She does it slowly, as if it might be rude to do it fast.'},
    {who:'hazel',text:'Two thousand and eighty. She never missed a week. …Grandma did her hour on the rope up by the tower. Thursdays. I used to tell her it was bad for her knees.'},
    {who:'hazel',text:'So there’s a customer. And her last parcel’s nine weeks late, and nobody’s told her why.'}],
   choices:[
    {text:'Then let’s write it on the paper.',to:'lights.note'}]},
  {id:'lights.note',lines:[
    {who:null,text:'Hazel finishes the row. She wraps it, and ties it, and holds a pencil over the brown paper for a long time.'},
    {who:'hazel',text:'Grandma would want the customer told. Or she’d want her not to worry. I really don’t know. What do I put?'}],
   choices:[
    {text:'“Mrs. Thrupp has died. This was for you.”',do:{pick:[P,'told']},to:'lights.put.told'},
    {text:'“As usual. Thrupp’s.”',do:{pick:[P,'usual']},to:'lights.put.usual'},
    {text:'“Does it still hurt?”',do:{pick:[P,'asked']},to:'lights.put.asked'}]},
  {id:'lights.put.told',lines:[{who:null,text:'She writes it in shop letters, very neat. At the end she adds, “We’re sorry for the delay.”'}]},
  {id:'lights.put.usual',lines:[{who:null,text:'She writes it in shop letters, very neat. She does the T the way her grandmother did it.'}]},
  {id:'lights.put.asked',lines:[
    {who:'hazel',text:'…Do you know, in forty years I don’t think we ever asked. That’s terrible service.'}]},

  // ---- up the rope ----
  {id:'lights.crane',lines:[
    {who:'crane',text:'That’s Thrupp’s string.'},
    {who:'crane',text:'There’s been a small tug on this line every Thursday, for as long as I’ve held it. I thought it was the baker. For nine weeks there hasn’t been one. I’ve been asking after the baker.'}],
   choices:[
    {text:'It goes under the rope. Where it rubs.',to:'lights.rubs'},
    {text:'I need to tie something to your rope.',to:'lights.law'}]},
  {id:'lights.rubs',lines:[
    {who:null,text:'Crane looks at her own hand. Across the palm, where the rope has been for fifty years, the skin is as hard as a heel.'},
    {who:'crane',text:'Fifty years of meetings about this rope. Not one of us thought of that.'}],
   next:'lights.climb'},
  {id:'lights.law',lines:[
    {who:'crane',text:'There’s a law against tying things to it. I wrote it.'},
    {who:null,text:'She finds something very interesting to look at on the other side of the court.'}],
   next:'lights.climb'},
  {id:'lights.climb',lines:[
    {who:null,text:'You tie the parcel on. For a moment it only hangs there. Then the rope hums, and the parcel starts to climb, a little at a time, like someone going upstairs with their arms full.'}]},

  // ---- the answer ----
  {id:'lights.answer',lines:[
    {who:null,when:told,text:'Three stamps. All over the city, hands close on the rope, and four thousand people lean back. And nothing pulls.'},
    {who:null,when:told,text:'Four thousand people sit down hard on wet stone, all the way to the harbor. Somewhere, a whole tray of rolls goes over.'},
    {who:null,when:told,text:'Nobody laughs. They sit there and look up. For one hour, for the first time in a hundred years, the rope hangs still.'},
    {who:null,when:usual,text:'Three stamps. The whole city leans back, and the moon pulls, the way she always does.'},
    {who:null,when:usual,text:'Then something bounces off the stones by your boot. It’s small and white and cold, and it shines a little.'},
    {who:null,when:usual,text:'Paid.'},
    {who:null,when:ask,text:'Three stamps. The whole city leans back. And when they stop, something is coming down the rope. It takes its time.'},
    {who:null,when:ask,text:'It’s a strip of red knitting, as wide as two hands, so old that it’s gone pink. In the middle, it’s worn right through.'},
    {who:null,when:ask,text:'It’s been folded. You wouldn’t think that something with no hands could fold.'}],
   choices:[
    {text:'(Go and find Hazel.)',to:'lights.answer.go'}]},
  {id:'lights.answer.go',lines:[
    {who:'crane',when:told,text:'Leave it. Nobody touches the rope until she’s ready. …Tell the baker I’m sorry I doubted him.'},
    {who:'crane',when:usual,text:'Does she… has she always PAID? …No. Don’t tell me. I’d have to write it down somewhere.'},
    {who:'crane',when:ask,text:'Take it to the girl. Quickly, please. I’m on duty, and I’d rather not have a face.'}]},

  // ---- the lamp ----
  {id:'lights.end',lines:[
    {who:'hazel',when:told,text:'I was in the shop. I sat down in the soap. She stopped for Grandma. The MOON stopped for my grandma.'},
    {who:null,when:told,text:'She lights the lamp, and sets the boat on the water, and gives it a push. It slips in between the others and turns to face the sea.'},
    {who:'hazel',when:told,text:'Three coppers for the oil, Grandma. I’ll put it in the book.'},
    {who:'hazel',when:usual,text:'Paid. It’s in the drawer with the others. So she got it. So it fits.'},
    {who:'hazel',when:usual,text:'I’m not lighting this. Not yet. There’s an order every Thursday, and I can’t knit, so I’d better start today.'},
    {who:null,when:usual,text:'She puts the lamp boat back under her arm. She holds it differently now. More like something she’s going to use.'},
    {who:'hazel',when:ask,text:'That’s her first one. Look at the edges, they’re awful. She was my age.'},
    {who:'hazel',when:ask,text:'She wore it until it was worn out. And then she kept it. You don’t keep a thing like that unless it helped.'},
    {who:null,when:ask,text:'She wraps the old strip around the little boat, tucks in the ends, and lights the lamp. It turns to face the sea, nice and warm.'}],
   choices:[
    {text:'What happens to the shop?',to:'lights.shopnow'}]},
  {id:'lights.shopnow',lines:[
    {who:'hazel',text:'It opens. Tomorrow. “We sell what you need.” That’s what it says over the door, and I’ve been closed for nine weeks. Imagine what people need by now.'},
    {who:'hazel',text:'You’ve got a boat. What do they need, where you’re from? Where the sun’s out?'}],
   choices:[
    {text:'Hats.',to:'lights.hats'},
    {text:'Come and find out.',to:'lights.come'}]},
  {id:'lights.hats',lines:[{who:'hazel',text:'Hats? Against WHAT? …No, don’t tell me. I’ll bring forty. If I’m wrong, I’ll put a button on them.'}]},
  {id:'lights.come',lines:[{who:'hazel',text:'I will. I’ll need a table, and a sign, and the price of everything. Two coppers for the ride. Grandma would have said one.'}]}
];
export const CHOICES={[P]:{answers:['told','usual','asked'],at:'lights.note'}};
