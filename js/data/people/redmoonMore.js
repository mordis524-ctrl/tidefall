// MORE PEOPLE OF THE REDMOON COAST: everyone who joined after the first quests. Same shapes as redmoon.js, which puts both lists together.
import {AT} from '../quests/redmoon/places.js';
const pick=(id,a)=>({picked:[id,a]}),end=(id,out='done')=>({quest:[id,out]});
const LIGHTS='redmoon.lights';
export const MORE=[
  {id:'hazel',name:'Hazel Thrupp',job:'Thrupp’s: we sell what you need',at:AT.breakwater,face:.2,look:{model:'heroF',hair:'#4a2f24',dye:{main:'teal',trim:'snow',metal:'sunGold'},scale:1.14,prop:'lampBoat'},
    spots:[{when:end(LIGHTS,'shop'),at:[26,50.4]},{when:end(LIGHTS,'rope'),at:[26,50.4]},{when:end(LIGHTS,'answer'),at:[26,50.4]},{when:end(LIGHTS),at:[26,50.4]}],
    voice:{pitch:232,sway:.2,pace:8.6,size:.98,breath:.1,buzz:'round',bounce:.1},lines:[
      {id:'hazel.told',once:true,weight:2,when:pick('redmoon.lastParcel','told'),text:'I sent the next parcel, too. I can’t knit, so it’s socks. I wrote “sorry” on it. A stone came down, and it was a really big one.'},
      {id:'hazel.usual',once:true,weight:2,when:pick('redmoon.lastParcel','usual'),text:'First one’s finished. It’s got a hole in it. I didn’t put the hole there, it just moved in.'},
      {id:'hazel.asked',once:true,weight:2,when:pick('redmoon.lastParcel','asked'),text:'I’ve been putting a question on every parcel now. She doesn’t always answer. This week I asked if she likes the color. I think that was a yes.'},
      {id:'hazel.a',when:end(LIGHTS),text:'Soap, string, and one left boot, two coppers. Don’t ask me who wants one left boot. Someone will.'},
      {id:'hazel.b',when:{quest:[LIGHTS,'new']},text:'We’re closed. …I’m closed. I’m just out here.'}]}
];
