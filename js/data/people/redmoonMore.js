// MORE PEOPLE OF THE REDMOON COAST: everyone who joined after the first quests. Same shapes as redmoon.js, which puts both lists together.
import {AT} from '../quests/redmoon/places.js';
const pick=(id,a)=>({picked:[id,a]}),end=(id,out='done')=>({quest:[id,out]});
const LIGHTS='redmoon.lights',KNOT='redmoon.knot';
export const MORE=[
  {id:'hazel',name:'Hazel Thrupp',job:'Thrupp’s: we sell what you need',at:AT.breakwater,face:.2,look:{model:'heroF',hair:'#4a2f24',dye:{main:'teal',trim:'snow',metal:'sunGold'},scale:1.14,prop:'lampBoat'},
    spots:[{when:end(LIGHTS,'shop'),at:[26,50.4]},{when:end(LIGHTS,'rope'),at:[26,50.4]},{when:end(LIGHTS,'answer'),at:[26,50.4]},{when:end(LIGHTS),at:[26,50.4]}],
    voice:{pitch:232,sway:.2,pace:8.6,size:.98,breath:.1,buzz:'round',bounce:.1},lines:[
      {id:'hazel.told',once:true,weight:2,when:pick('redmoon.lastParcel','told'),text:'I sent the next parcel, too. I can’t knit, so it’s socks. I wrote “sorry” on it. A stone came down, and it was a really big one.'},
      {id:'hazel.usual',once:true,weight:2,when:pick('redmoon.lastParcel','usual'),text:'First one’s finished. It’s got a hole in it. I didn’t put the hole there, it just moved in.'},
      {id:'hazel.asked',once:true,weight:2,when:pick('redmoon.lastParcel','asked'),text:'I’ve been putting a question on every parcel now. She doesn’t always answer. This week I asked if she likes the color. I think that was a yes.'},
      {id:'hazel.a',when:end(LIGHTS),text:'Soap, string, and one left boot, two coppers. Don’t ask me who wants one left boot. Someone will.'},
      {id:'hazel.b',when:{quest:[LIGHTS,'new']},text:'We’re closed. …I’m closed. I’m just out here.'}]},
  {id:'marl',name:'Marl Dunnock',job:'Stonecutter',at:AT.yard,face:.4,look:{model:'heroWarrior',hair:'#3d3530',dye:{main:'slate',trim:'bark',metal:'slate'},scale:1.32,prop:'hammer'},
    spots:[{when:end(KNOT,'holding'),at:[-5,60.6]},{when:end(KNOT,'tap'),at:[-26,-42]},{when:end(KNOT,'shaft'),at:[-33.6,-40.6]},{when:end(KNOT,'foreman'),at:[-33.6,-40.6]},{when:end(KNOT,'tell'),at:[-33.6,-40.6]},{when:end(KNOT,'wedge'),at:[-33.6,-40.6]}],
    voice:{pitch:128,sway:.06,pace:5.2,size:1.26,breath:.12,buzz:'reed',bounce:.02},lines:[
      {id:'marl.no',once:true,weight:2,when:{...end(KNOT),...pick('redmoon.letter','no')},text:'You told me the word wasn’t in there. You could have made it easy on yourself. I liked that. Don’t let it go to your head, it echoes.'},
      {id:'marl.yes',once:true,weight:2,when:{...end(KNOT),...pick('redmoon.letter','yes')},text:'I still have the letter. I wrote “sorry” in it myself, at the end. It reads better.'},
      {id:'marl.tried',once:true,weight:2,when:{...end(KNOT),...pick('redmoon.letter','tried')},text:'I held that letter up to the light. The word she crossed out was “sorry.” She’d spelled it right and everything.'},
      {id:'marl.a',when:end(KNOT),text:'Hear that? No, you wouldn’t. That gray one’s lying. Leave it where it is.'},
      {id:'marl.b',when:{quest:[KNOT,'new']},text:'I don’t do towers. I do troughs. Nobody laughs at a trough.'}]},
  {id:'josiah',name:'Josiah',job:'First shift',at:[-37.4,-41.4],face:.6,when:{any:[end(KNOT,'foreman'),{quest:[KNOT,'hold']}]},look:{model:'sailor',scale:1.08,prop:'redSash'},
    voice:{pitch:120,sway:.12,pace:5.6,size:1.2,breath:.34,buzz:'soft',bounce:.04},lines:[
      {id:'josiah.a',when:{quest:[KNOT,'hold']},text:'Evening. Not yet, is it? No, no. I’m fine. I was only asking.'}]},
  // ---- the Evening Class ----
  {id:'dill',name:'Professor Dill',job:'The Evening Class',at:AT.lateRoom,face:.3,look:{model:'heroFRobe',hair:'#dcd8d2',dye:{main:'violet',trim:'ink',metal:'moonsilver'},scale:1.12,prop:'chalk'},
    voice:{pitch:206,sway:.08,pace:6.8,size:1,breath:.16,buzz:'reed',bounce:.02},lines:[
      {id:'dill.went',once:true,weight:2,when:pick('redmoon.merry','went'),text:'He writes to me. He’s lost eleven games, two hats and a boot. The spelling’s much better.'},
      {id:'dill.sent',once:true,weight:2,when:pick('redmoon.merry','sent'),text:'I haven’t used the new chalk yet. I’m saving it. Don’t ask me for what, I’ll only make up something clever.'},
      {id:'dill.kept',once:true,weight:2,when:pick('redmoon.merry','kept'),text:'I can write quite small, you know. This will last me another year, if I leave out the vowels.'},
      {id:'dill.home',when:{member:'mages'},text:'Sit up. You’re sitting? Then sit up more.'},
      {id:'dill.a',text:'Is that a question? It didn’t go up at the end.'}]},
  {id:'otto',name:'Otto',job:'Front bench',at:[-22.6,15.8],face:.4,look:{model:'heroMRobe',hair:'#c78f4a',dye:{main:'royal',trim:'sunflower',metal:'slate'},scale:.82,prop:'scarf'},
    voice:{pitch:334,sway:.2,pace:8.8,size:.78,breath:.08,buzz:'soft',bounce:.14},lines:[
      {id:'otto.coat',once:true,weight:2,when:pick('redmoon.merry','went'),text:'I won his coat. It’s got eleven pockets. I’ve only found nine so far, and I can’t find the way out of one of them.'},
      {id:'otto.member',when:{member:'mages'},text:'My great-grandfather had this seat. And he left a note in it. It says, “Bring a cushion.”'},
      {id:'otto.a',text:'I know the answer to that. Ask me the question.'}]},
  {id:'merry',name:'Merry Copperluck',job:'Gambler',at:AT.dicePier,face:-.3,look:{model:'heroRogue',hair:'#b5512c',dye:{main:'crimson',trim:'sunGold',metal:'sunGold'},scale:1.24,prop:'dice'},
    voice:{pitch:150,sway:.26,pace:7.8,size:1.08,breath:.14,buzz:'round',bounce:.12},lines:[
      {id:'merry.went',once:true,weight:2,when:end('redmoon.absent','went'),text:'I bet on rain, and it didn’t rain! I bet on heads, and it was tails! I had NO idea! How do you people stand it? It’s marvelous!'},
      {id:'merry.luck',once:true,weight:2,when:{...end('redmoon.absent'),not:pick('redmoon.merry','went')},text:'I rolled a twelve just now, and I thanked her for it, out loud. A gull looked at me. I don’t care. You should always say thank you.'},
      {id:'merry.a',text:'Three to one you walk away. Two to one you come back.'}]},
  // ---- the Ninth Count ----
  {id:'constance',name:'Big Constance',job:'The Ninth Count. Also cooks',at:AT.countHouse,face:.2,look:{model:'heroWarrior',hair:'#8a5a3a',dye:{main:'ember',trim:'snow',metal:'bark'},scale:1.42,prop:'ladle'},
    voice:{pitch:138,sway:.2,pace:6.2,size:1.34,breath:.14,buzz:'round',bounce:.1},lines:[
      {id:'constance.hand',once:true,weight:2,when:pick('redmoon.nine','hand'),text:'The boy from the second row held his hand up at supper yesterday. He only wanted the salt. Eleven people passed it.'},
      {id:'constance.soup',once:true,weight:2,when:pick('redmoon.nine','soup'),text:'They all do it now. Everyone who gets knocked down asks about the soup. I’ve had to start making it better.'},
      {id:'constance.stay',once:true,weight:2,when:pick('redmoon.nine','stay'),text:'I lay down in there again last night, after everyone went home. I should fix the eyebrows. …No. I don’t think I will.'},
      {id:'constance.up',once:true,weight:2,when:pick('redmoon.nine','up'),text:'That boot you pulled yourself up on was mine. I’m not saying anything. I’m saying I stood still.'},
      {id:'constance.won',once:true,weight:2,when:pick('redmoon.nine','won'),text:'People keep asking me what it was like. I tell them the truth. It was lovely. I could see the whole ceiling.'},
      {id:'constance.b',when:{member:'fighters'},text:'You’ve got the bad chair. Lean left. Your other left.'},
      {id:'constance.a',text:'Onions. They don’t chop themselves. I’ve asked them to.'}]}
];
