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
      {id:'josiah.a',when:{quest:[KNOT,'hold']},text:'Evening. Not yet, is it? No, no. I’m fine. I was only asking.'}]}
];
