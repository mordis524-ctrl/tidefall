// NOW AND THEN a camp is already busy: two crews fight each other, or a traveler is trapped between them.
// Nobody wins until a hero steps in: their blows cost nothing. Come close or hit one and all of them turn on you.
// Free the traveler and you get paid. Numbers and words: `trouble` in js/data/trouble.js. Test: ?camp=quarrel or ?camp=traveler
import {TROUBLE as Q} from '../data/trouble.js';
import {resident} from './residents.js';
import {stir} from './calm.js';
import {stand} from '../zones/bellwake.js';

const test=new URLSearchParams(location.search).get('camp');
let last='';
export function pickTrouble(c){
  if(c.title)return '';                                                                // the guards of the bells stay at their posts
  let kind=test;
  if(!kind){const n=Math.random();kind=n<Q.quarrel?'quarrel':n<Q.quarrel+Q.traveler?'traveler':'';}
  if(kind&&kind===last&&!test)kind='';                                                 // never the same surprise twice in a row
  if(kind)last=kind;
  return kind;
}
export function trouble(kind,group,camp,env){
  let told=false,person=null,thanked=0,said=false,t=0;
  // the campfire keeps its place: the traveler is cornered beside it
  if(kind==='traveler'){const at=[[0,3.4],[3.2,1.6],[-3.2,1.6],[0,-3.4]].map(([a,b])=>[camp.x+a,camp.z+b]).find(([x,z])=>[[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([a,b])=>stand(x+a,z+b)));if(at)camp={...camp,x:at[0],z:at[1]};}
  const {player,scene}=env,far=()=>Math.hypot(player.position.x-camp.x,player.position.z-camp.z);
  if(kind==='traveler'){
    person=resident({job:'cobbler',name:'Traveler',color:'#d8a13c'});person.root.position.set(camp.x,0,camp.z+.1);scene.add(person.root);
  }
  // two sides face each other across the camp, or everybody faces the one in the middle
  const half=Math.ceil(group.length/2);
  group.forEach((e,i)=>{
    const c=e.calm;if(!c)return;
    const side=i<half?-1:1,row=side<0?i:i-half,n=side<0?half:group.length-half;
    const a=i*Math.PI*2/group.length+.8,ranged=!!e.def.ranged;
    c.home=person?[camp.x+Math.sin(a)*(ranged?3.2:1.9),camp.z+Math.cos(a)*(ranged?3.2:1.9)]
                 :[camp.x+side*(ranged?2.7:1.05),camp.z+(row-(n-1)/2)*1.7];
    const foe=person?null:group[side<0?half+row%(group.length-half):row%half];
    let next=.4+i*.37,lunge=0,hurt=0;c.struck=()=>{hurt=1;};
    e.g.position.x=c.home[0];e.g.position.z=c.home[1];
    c.step=(en,p,dt)=>{
      const to=foe?foe.g.position:person.root.position,pos=en.g.position,dx=to.x-pos.x,dz=to.z-pos.z,l=Math.hypot(dx,dz)||1;
      en.face=Math.atan2(dx,dz);
      if(en.hp<c.seenHp||en.stun>0){stir(c.group,.1);return false;}
      if(Math.hypot(player.position.x-pos.x,player.position.z-pos.z)<Q.notice){stir(c.group,.6);return false;}
      if((next-=dt)<=0){
        next=1.05+Math.random()*1.1;lunge=1;en.swing=.25;
        if(foe&&!ranged){foe.calm?.struck?.();if(far()<20)env.puff((pos.x+to.x)/2,(pos.z+to.z)/2);}
      }
      lunge=Math.max(0,lunge-dt*3.2);hurt=Math.max(0,hurt-dt*3.6);
      const push=(ranged?-.12:.42)*Math.sin(lunge*Math.PI)-.36*Math.sin(hurt*Math.PI);
      p.x=c.home[0]+dx/l*push;p.z=c.home[1]+dz/l*push;
      return false;
    };
  });
  return {
    update(dt){
      t+=dt;
      if(person){
        person.update(dt);const r=person.root,free=thanked||group.every(e=>e.dead);
        const look=free?player:group.reduce((a,b)=>b.dead?a:Math.hypot(b.g.position.x-r.position.x,b.g.position.z-r.position.z)<Math.hypot(a.g.position.x-r.position.x,a.g.position.z-r.position.z)?b:a).g;
        const want=Math.atan2(look.position.x-r.position.x,look.position.z-r.position.z);
        r.rotation.y+=Math.atan2(Math.sin(want-r.rotation.y),Math.cos(want-r.rotation.y))*Math.min(1,dt*6);
        // ducks and trembles while they are at it, one happy hop when it is over
        const hop=thanked?Math.max(0,Math.sin(Math.min(1,(t-thanked)*1.6)*Math.PI))*.55:0;
        r.position.y=hop;r.rotation.x=free?0:.2;r.position.x=camp.x+(free?0:.03*Math.sin(t*31));
      }
      if(thanked&&!said&&t-thanked>1.9){said=true;env.toast(Q.thanks[camp.id%Q.thanks.length]);}
      if(!told&&far()<Q.tell&&group.some(e=>!e.dead&&e.calm)){told=true;env.toast(Q.lines[kind][camp.id%Q.lines[kind].length]);}
    },
    // the last of them fell
    won(){
      if(!person||thanked)return;
      thanked=t;env.sfx('sparkles');env.reward(Q.gift,camp.x,camp.z+1);
    },
    // true when the traveler has gone on his way unseen
    done:()=>!person||!!thanked&&(t-thanked>Q.stays&&far()>17||far()>40),
    stop(){person?.root.removeFromParent();person=null;}
  };
}
