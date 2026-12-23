// THE DEMO QUEST, only for quest-test.html (never in the game). A small example of every shape in js/quests/rules.js:
// a talk with a locked answer, waiting at a place, a talk that turns into a fight, a choice that counts, two endings, and
// a neighbor who has something new to say about what you did.
export const PEOPLE=[
  {id:'demo.tamsin',name:'Tamsin',job:'Lamplighter',at:[-3.4,-2.6],face:.5,voice:{pitch:205,sway:.2,pace:6.6,size:1.04,breath:.22,buzz:'reed',bounce:.06},
    look:{model:'heroFRobe',hair:'#e8dccb',dye:{main:'wine',trim:'cream',metal:'sunGold'}},
    lines:[
      {id:'demo.tamsin.dark',when:{quest:['demo.lamp','dark']},once:true,text:'I slept until noon, {name}. I had forgotten there was a noon.'},
      {id:'demo.tamsin.lit',when:{quest:['demo.lamp','lit']},once:true,text:'Three more boats last night. I made them all soup. I am running out of bowls.'},
      {id:'demo.tamsin.any',text:'Mind the top step. It has been loose since before you were born.'}]},
  {id:'demo.sailor',name:'The wet man',job:'Nobody knows',color:'#2c7f86',when:{any:[{quest:['demo.lamp','visitor']},{quest:['demo.lamp','tell']},{quest:['demo.lamp','lit']}]},at:[3.2,-4.4],face:-.4,voice:{pitch:92,sway:.08,pace:4.6,size:1.3,breath:.5,buzz:'soft',bounce:0},look:{model:'sailor'},
    lines:[{id:'demo.sailor.any',text:'...bright. It is still so bright.'}]},
  {id:'demo.oriel',name:'Oriel',job:'Sells hats',at:[7.4,.2],face:-1,voice:{pitch:262,sway:.34,pace:9.2,size:.92,breath:.08,buzz:'round',bounce:.18},
    look:{model:'heroRanger',hair:'#3a2416',dye:{main:'teal',trim:'cream',metal:'sunGold'}},
    lines:[
      {id:'demo.oriel.dark',when:{quest:['demo.lamp','dark']},once:true,text:'Her window is dark. First time in nine years. I put a candle in mine, just in case.'},
      {id:'demo.oriel.lit',when:{quest:['demo.lamp','lit']},once:true,text:'Tamsin is humming. Loudly. At four in the morning. What did you SAY to her?'},
      {id:'demo.oriel.new',once:true,text:'Two hats left. One is haunted. I will not say which, but it is the green one.'},
      {id:'demo.oriel.any',text:'If the hat hums, put it back.'}]}
];
export const QUESTS=[{
  id:'demo.lamp',name:'A Light Left On',giver:'demo.tamsin',land:'demo',kind:'side',guild:null,level:1,needs:{},
  tale:'Tamsin has kept one lamp burning for nine years. Now something comes to look at it.',
  steps:{
    start:{note:'Tamsin says something climbs up from the water at night and stands under her lamp.',at:'demo.tamsin',talk:'demo.lamp.ask'},
    wait:{note:'Wait under the lamp and see who comes.',at:[1.2,-4.6],next:'visitor',
      meanwhile:{'demo.tamsin':'It comes when the street is quiet. So you will want to stop talking to me.'}},
    visitor:{note:'A man is standing in the light, dripping. He has not hurt anyone. Talk to him.',at:'demo.sailor',talk:'demo.lamp.sailor',
      meanwhile:{'demo.tamsin':'Is that him? He looks cold. Is it rude to say he looks cold?'}},
    tell:{note:'He was in the boat with her sister. Tamsin is waiting for an answer, and you are the one who has it.',at:'demo.tamsin',talk:'demo.lamp.tell'}
  },
  end:{
    dark:{memory:'You told Tamsin the truth. She blew out the lamp, and the wet man went home with the tide.',rep:{letgo:20},reward:{gold:60,xp:120}},
    lit:{memory:'You told Tamsin that boats steer by her light. She never asked about her sister again, and the lamp still burns.',rep:{holdon:20},reward:{gold:60,xp:120}}
  }
}];
const T='demo.tamsin',S='demo.sailor';
export const SCENES=[
  {id:'demo.lamp.ask',lines:[
    {who:T,text:'You look like someone who has been awake too long. Good. Stand here and be awake with me.'},
    {who:T,text:'Nine years I have lit that lamp. My sister took a boat out past the rocks, and I said I would leave a light on.'},
    {who:T,text:'Three nights now, something wet has come up the steps and stood under it. It does not knock. It just looks up.'}],
   choices:[
    {text:'What does it look like?',to:'demo.lamp.look'},
    {text:'The flame is leaning toward the sea. There is no wind.',when:{cls:'mage'},to:'demo.lamp.flame'},
    {text:'I know this work. Go to bed, I will mind the light.',when:{member:'keepers'},do:{step:'wait'}},
    {text:'I will wait for it tonight.',do:{step:'wait'}}]},
  {id:'demo.lamp.look',lines:[
    {who:T,text:'Like a coat somebody forgot in the sea. With the somebody still in it.'},
    {who:T,text:'I am not scared of it. I am scared of what it came to say. There is a difference, at my age.'}],
   choices:[
    {text:'Then I will hear it first.',do:{step:'wait'}},
    {text:'What if it is your sister?',to:'demo.lamp.sister'},
    {text:'Not tonight. I need to think.',do:{stay:true}}]},
  {id:'demo.lamp.sister',lines:[
    {who:T,text:'Then she is late, she is dripping on my steps, and I will make her soup.'},
    {who:T,text:'Go on. Before I start hoping. It gives me a headache.'}],
   choices:[{text:'I will find out.',do:{step:'wait'}}]},
  {id:'demo.lamp.flame',lines:[
    {who:T,text:'You saw that too? Every night, the same way. Like it is trying to read something far off.'},
    {who:null,text:'The little flame bends toward the water, and for a moment it is a very old kind of blue.'}],
   choices:[{text:'I will wait here and see who it is looking at.',do:{step:'wait'}}]},
  {id:'demo.lamp.sailor',lines:[
    {who:null,text:'He has been wet for years. He is not looking at you. He is looking at the lamp, the way you look at a door.'},
    {who:S,text:'She said... when you see the light. Tell the light.'},
    {who:'hero',text:'Tell it what?'},
    {who:S,text:'One seat left in the small boat. She put me in it. Tell the light... she was not afraid.'},
    {who:null,text:'Behind him, the water moves. He was not the only thing out there that could see a lamp.'}],
   choices:[
    {text:'Stand behind me. You have waited long enough.',do:{fight:{foe:'crab',n:3,at:[4.6,-6.2]},step:'tell'}},
    {text:'You should be the one to tell her.',to:'demo.lamp.cannot'}]},
  {id:'demo.lamp.cannot',lines:[
    {who:S,text:'I tried. Three nights. I get as far as the step... and it is so bright.'}],
   choices:[{text:'Then I will. After I deal with what is behind you.',do:{fight:{foe:'crab',n:3,at:[4.6,-6.2]},step:'tell'}}]},
  {id:'demo.lamp.tell',lines:[
    {who:T,text:'I heard fighting, and then I heard nothing. I put the kettle on. I did not know what else to do.'},
    {who:T,text:'So. Was it her?'}],
   choices:[
    {text:'No. But she gave him her seat in the boat, and she was not afraid.',do:{pick:['demo.lamp','told'],end:'dark'},to:'demo.lamp.dark'},
    {text:'No. It was a sailor who found his way home by your light. Keep it lit.',do:{pick:['demo.lamp','kept'],end:'lit'},to:'demo.lamp.lit'}]},
  {id:'demo.lamp.dark',lines:[
    {who:T,text:'Of course she did. She once gave away my bed. I was in it.'},
    {who:null,text:'Tamsin climbs up, cups her hand behind the flame, and blows. On the steps below, someone lets out a very long breath.'},
    {who:T,text:'There. Go to sleep, you silly girl. I am going to do the same.'}]},
  {id:'demo.lamp.lit',lines:[
    {who:T,text:'By mine? He found his way by mine?'},
    {who:null,text:'She fills the lamp to the very top. You see her almost ask you something else. Then she trims the wick instead.'},
    {who:T,text:'Well. Then it had better be bright.'}]}
];
