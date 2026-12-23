// THE PEOPLE IN THE TOWER. Same shape as js/data/people/ (js/quests/rules.js, A PERSON), but with `floor` instead of `at`: the floor puts them in their place.
const pick=(id,a)=>({picked:[id,a]});
export const PEOPLE=[
  {id:'underhill',name:'Mrs. Underhill',job:'Has a ledger',floor:0,look:{model:'heroF',hair:'#e8e4dc',dye:{main:'teal',trim:'snow',metal:'slate'},scale:1.08,prop:'kettle'},
    voice:{pitch:178,sway:.12,pace:6,size:1.06,breath:.16,buzz:'round',bounce:.06},lines:[
      {id:'underhill.done',once:true,weight:3,when:{picked:['tower.wall']},text:'I looked, this morning. It’s a little bit taller on the left. That’s you.'},
      {id:'underhill.blank',once:true,weight:2,when:pick('tower.stone','blank'),text:'I had to put something in the ledger, dear. I’ve put “Somebody.” There’s nine of you now.'},
      {id:'underhill.b',when:{level:20},text:'They all ask me what’s up there. I tell them that I do the door.'},
      {id:'underhill.a',text:'Mind the pile. That one’s been waiting for someone since the spring.'}]},
  {id:'bristle',name:'Mr. Bristle',job:'Keeper of the first floor',floor:1,look:{model:null,body:'bristle',scale:.55,prop:'broom'},
    voice:{pitch:262,sway:.08,pace:7,size:.8,breath:.1,buzz:'soft',bounce:.1},lines:[
      {id:'bristle.top',once:true,weight:3,when:{picked:['tower.wall']},text:'I’ve been stepped on by somebody who got to the TOP. I haven’t brushed it off.'},
      {id:'bristle.a',text:'Good evening. Left, right. Thank you.'}]},
  {id:'plumb',name:'Judge Plumb',job:'Keeper of the third floor',floor:3,look:{model:'heroMRobe',hair:'#f0ece4',dye:{main:'ink',trim:'snow',metal:'sunGold'},scale:1.3,prop:'gavel'},
    voice:{pitch:96,sway:.05,pace:5,size:1.4,breath:.12,buzz:'reed',bounce:.02},lines:[{id:'plumb.a',text:'I’ve never told a lie. I’ve told that to everybody.'}]},
  {id:'brack',name:'Uncle Brack',job:'Bakes one cake a year',floor:4,look:{model:null,body:'ogreCook',scale:2.1,prop:'apron'},
    voice:{pitch:78,sway:.18,pace:6,size:1.7,breath:.26,buzz:'round',bounce:.08},lines:[{id:'brack.a',text:'I write everything down now. In capitals. I’ve got a new pencil.'}]},
  {id:'nettle',name:'Nettle',job:'Does the coats',floor:4,look:{model:null,body:'smallMonster',scale:.6,prop:'coats'},
    voice:{pitch:250,sway:.14,pace:7,size:.74,breath:.22,buzz:'soft',bounce:.08},lines:[{id:'nettle.a',text:'I’ve still got one of the candles. I light it sometimes. Only for a second.'}]},
  {id:'crumb',name:'Crumb',job:'Is wearing the crown',floor:4,look:{model:null,body:'smallMonster',scale:.62,prop:'paperCrown'},
    voice:{pitch:280,sway:.3,pace:9.4,size:.76,breath:.08,buzz:'reed',bounce:.24},lines:[{id:'crumb.a',text:'She lets me wear it on weekends!'}]},
  {id:'fidget',name:'Fidget',job:'By the snacks',floor:4,look:{model:null,body:'smallMonster',scale:.58,prop:'bowl'},
    voice:{pitch:230,sway:.2,pace:8.6,size:.8,breath:.1,buzz:'reed',bounce:.14},lines:[{id:'fidget.a',text:'I’m not eating. This is a different bowl.'}]},
  {id:'flitter',name:'Miss Flitter',job:'Hanging from the lamp',floor:4,look:{model:null,body:'bat',scale:.6},
    voice:{pitch:330,sway:.24,pace:8,size:.7,breath:.18,buzz:'soft',bounce:.2},lines:[{id:'flitter.a',text:'Lovely to see you. You’re upside down again.'}]},
  {id:'harold',name:'Harold',job:'Takes up four chairs',floor:4,look:{model:null,body:'hillGiant',scale:3},
    voice:{pitch:60,sway:.12,pace:4.4,size:2.1,breath:.4,buzz:'soft',bounce:.04},lines:[{id:'harold.a',text:'I brought TWO presents this time. One’s for next year, in case I forget.'}]},
  {id:'clack',name:'Granny Clack',job:'Knits, with all eight',floor:4,look:{model:null,body:'spider',scale:1.1,prop:'knitting'},
    voice:{pitch:190,sway:.1,pace:7.6,size:.96,breath:.12,buzz:'reed',bounce:.06},lines:[{id:'clack.a',text:'Hold out your hands, dear. Five on each? Goodness. What do you do with them all?'}]},
  {id:'ledge',name:'Mr. Ledge',job:'Counts the presents',floor:4,look:{model:null,body:'smallGhost',scale:1,prop:'list'},
    voice:{pitch:148,sway:.04,pace:6.4,size:1,breath:.34,buzz:'reed',bounce:0},lines:[{id:'ledge.a',text:'Forty. It comes out at forty. I slept so well.'}]},
  {id:'alden',name:'Alden Underhill',job:'Sitting down',floor:6,look:{model:'heroM',hair:'#e6e2da',dye:{main:'sunflower',trim:'bark',metal:'slate'},scale:1.16,prop:'teacup'},
    voice:{pitch:112,sway:.16,pace:5.4,size:1.16,breath:.24,buzz:'round',bounce:.06},lines:[{id:'alden.a',text:'You’ve missed a good one. It was nearly all orange. There’s another one tomorrow.'}]},
  {id:'understudy',name:'The Understudy',job:'You, but neater',floor:9,look:{model:'hero',scale:1},voice:{like:'hero',sway:.02,bounce:0},
    lines:[{id:'understudy.a',text:'I did it differently today. I came in from the LEFT.'}]},
  {id:'no',name:'No',job:'A door',floor:10,look:{model:null,body:'blackDoor',scale:2.4},voice:{pitch:70,sway:.02,pace:3.6,size:1.9,breath:.2,buzz:'reed',bounce:0},
    lines:[{id:'no.a',text:'No. …I mean, hello.'}]}
];
