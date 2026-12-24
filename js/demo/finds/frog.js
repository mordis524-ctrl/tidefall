// DEMO: an old mossy frog as big as a cart. It does everything you do: strike and its tongue shoots out, jump aside and it hops, stand still and
// it closes its eyes. Then it wants to go first. Three right answers, and it yawns: somebody left something in there.
import * as T from 'three';
import {mold,shadeUnder,pool,halo,smooth,ease} from './tools.js';
import {bed,flora,ringOf,MOSS as BED} from './beds.js';

const CUES=['tongue','hop','doze'];
export function make(env,site){
  const root=new T.Group(),[ax,az]=site.at;root.position.set(ax,0,az);
  const MOSS=['#1f5a52','#8fce62'],STONE=['#4f4c7a','#b9b0d0'],body=new T.Group(),head=new T.Group();
  const trunk=mold(({put,lathe,r})=>{
    put('ball',MOSS,0,.72,-.35,1.55,.95,1.45);put('ball',['#c9b98a','#fff0c8'],0,.52,.5,1.25,.5,.75);
    for(const s of [-1,1]){put('ball',MOSS,s*1.35,.55,-.7,.62,.62,.95);put('ball',MOSS,s*1.55,.14,.05,.5,.16,.62,0,s*.3);for(let i=-1;i<=1;i++)put('ball',['#2a6b58','#b9e07a'],s*1.6+i*.22,.08,.62,.13,.08,.2,0,i*.3);put('ball',MOSS,s*.95,.42,.75,.3,.44,.3);for(let i=-1;i<=1;i++)put('ball',['#2a6b58','#b9e07a'],s*1.0+i*.17,.07,1.12,.11,.07,.18,0,i*.3);}
    // slabs of stone, grass and three toadstools on its back: it has been sitting here for a long time
    for(let i=0;i<15;i++){const a=i*2.4,q=.35+r()*.95,x=Math.sin(a)*q,z=-.55+Math.cos(a)*q*.8,y=.72+.95*Math.sqrt(Math.max(.05,1-(x/1.55)**2-((z+.35)/1.45)**2));put('rock',i%3?STONE:['#3a7a4a','#c4e070'],x,y-.04,z,.2+r()*.13,.1,.18+r()*.1,r(),r()*3);}
    for(const [x,z,s] of [[-.5,-1.05,.3],[-.2,-1.25,.2],[-.75,-1.2,.17]]){const y=1.45-Math.abs(z+.6)*.5;lathe(['#e6d2c0','#fff8ea'],[[.2,0],[.15,.5],[.17,.9]],x,y,z,s*1.2,10);lathe(['#b8325c','#ff8a7a'],[[.8,0],[.78,.12],[.5,.42],[0,.6]],x,y+s*.95,z,s*1.1,16);}
  },{line:.024,cast:true});
  // the lower lip with the dark mouth in it, and the upper half of the head that opens like a lid
  const mouth=mold(({put})=>{put('ball',['#c9b98a','#fff0c8'],0,.86,.62,1.2,.2,.78);put('ball',['#7a2048','#c8416a'],0,.93,.6,1.08,.16,.68);for(let i=0;i<5;i++)put('ball',['#c8416a','#ff8fa4'],(i-2)*.3,.98,.72-Math.abs(i-2)*.06,.17,.08,.24);},{line:.02});
  head.position.set(0,.98,-.12);const skull=mold(({put,limb,r})=>{
    put('ball',MOSS,0,.12,.62,1.22,.42,.86);put('ball',['#2a6b58','#a8d86a'],0,.32,.42,.85,.32,.62);for(const s of [-1,1]){put('ball',MOSS,s*.62,.52,.42,.4,.4,.38);put('bead','#17443f',s*.17,.36,1.36,.05,.03,.04);}
    for(let i=0;i<9;i++){const a=i*2.4,q=.2+r()*.5;put('ball',i%2?STONE:['#3a7a4a','#c4e070'],Math.sin(a)*q,.53-q*.12,.5+Math.cos(a)*q*.7,.09,.05,.09);}
  },{line:.024});
  const balls=mold(({put})=>{for(const s of [-1,1]){put('ball',['#ffb03a','#ffe79a'],s*.64,.56,.56,.33,.33,.3);put('ball','#1d1533',s*.65,.57,.8,.2,.075,.09);put('bead','#ffffff',s*.65-.07,.64,.845,.035);}});
  const lids=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.64,.56,.54);g.add(mold(({put})=>put('half',['#2a6b58','#b9e07a'],0,0,0,.375,.375,.36),{line:.012}));return g;});
  head.add(skull,balls,...lids);
  const tongue=mold(({put,limb})=>{limb(['#c8416a','#ff9ab0'],[0,0,0],[0,0,1],.16,.12);put('ball',['#c8416a','#ff9ab0'],0,0,1,.22,.13,.18);});tongue.position.set(0,1.02,.95);
  body.add(trunk,mouth,head,tongue);
  // three lily buds in the grass before it: one opens for every right answer
  // one to its left, one to its right, and the last one right on top of its head
  const SPOT=[[-2.45,.04,2.05],[2.45,.04,2.05],[0,.62,.5]],pads=mold(({put,limb,r})=>{
    // wet stones, reeds and small lily leaves in its pond
    for(const [x,z,s] of [[-1.9,-.2,.34],[2.0,-.1,.38],[-3.7,.7,.4],[3.8,.9,.34],[1.2,3.3,.26],[-1.4,3.35,.3],[.0,1.75,.2]])put('rock',['#5a5488','#cfc6de'],x,.05,z,s*1.2,s*.6,s);
    for(const [x,z,q] of [[-1.35,2.75,.3],[1.5,2.6,.26],[-3.4,1.7,.28],[3.3,2.2,.3],[.7,2.95,.2]]){put('rod',['#1f6f63','#5fbf66'],x,.04,z,q,.03,q);}
    for(const [x,z] of [[-4.0,-.1],[4.1,-.2],[-3.9,2.4]])for(let i=0;i<6;i++){const u=x+(r()-.5)*.6,v=z+(r()-.5)*.3,h=.9+r()*.8,l=(r()-.5)*.6;limb(['#2f8a5b','#d6f28a'],[u,0,v],[u+l,h,v],.06,.018);if(i%3===0)put('ball',['#a8482f','#f0a060'],u+l,h+.08,v,.07,.18,.07);}
    for(const [x,,z] of SPOT.slice(0,2)){put('rod',['#1f6f63','#2f8a5b'],x,.03,z,.72,.04,.72);put('rod',['#2f8a5b','#8fce62'],x,.05,z,.63,.04,.63);}});
  const buds=SPOT.map(at=>{const g=new T.Group(),shut=mold(({put})=>{put('cone',['#b8325c','#ffb4c6'],0,.2,0,.17,.4,.17);for(let k=0;k<4;k++)put('ball',['#2f8a5b','#a8dc62'],Math.sin(k*1.57)*.11,.1,Math.cos(k*1.57)*.11,.08,.12,.05,0,k*1.57);put('bead','+#ffd9a0',0,.4,0,.035,.05,.035);for(let k=0;k<4;k++)put('bead','+#ffb8d0',Math.sin(k*1.57+.78)*.085,.25,Math.cos(k*1.57+.78)*.085,.014,.075,.014);}),open=mold(({put})=>{for(let k=0;k<8;k++)put('ball',['#ff6f96','#fff0f4'],Math.sin(k*.785)*.25,.13,Math.cos(k*.785)*.25,.1,.05,.2,-.55,k*.785);for(let k=0;k<6;k++)put('ball',['#ff8fae','#ffffff'],Math.sin(k*1.047+.4)*.13,.2,Math.cos(k*1.047+.4)*.13,.075,.05,.14,-.9,k*1.047+.4);put('ball',['+#ffb03a','+#fff0a8'],0,.22,0,.1);},{line:.012});g.add(shut,open);g.position.set(...at);return {g,shut,open,k:0};});
  const next=halo('#ff9ab8',2.4,.9),ring=pool('#ff8fae',2.9,2.9,0,0,.9,.07);
  const shine=pool('#ffd08a',3.6,3,0,1.3,.5);
  head.add(buds[2].g);root.add(bed([0,.7],[6.2,4.7],BED,({pond,light})=>{pond(0,1.35,4.3,2.55);light(0,1.6,4.6,'#fff0b0');},site),flora([...ringOf(0,.4,5.4,4.2,1.25,5.03,22,['rose','sky','sun'],.45),['sky','tuft',-4.4,3.6,1.1],['rose','tuft',4.5,3.5,1.1]]),shadeUnder(6.2,5,0,-.1),body,pads,buds[0].g,buds[1].g,shine,next,ring);const spot=new T.Vector3();
  let step='nap',at=0,tong=0,hop=0,shut=1,open=0,right=0,seen=new Set(),cue=0,wait=0,no=0,dodged=false,doze=0,swell=0,won=false,wake=0,count=0,flash=0;
  const over=()=>[ax,2.35,az+.6];
  const act=k=>{if(k==='tongue'){tong=.42;env.sound('tongue');}else if(k==='hop'){hop=.62;env.sound('boing');}else{doze=1.25;env.sound('hum');}};
  function did(k,far){                                                                     // he struck, jumped aside or stood still
    if(!root.visible||won)return;const p=env.player.position;if(!far&&Math.hypot(p.x-ax,p.z-az)>8.5)return;
    if(step==='copy'){wait=Math.max(wait,.35);later.push([.28,k]);if(k!=='doze'){seen.add(k);count++;}else seen.add(k);}
    else if(step==='lead'&&at>.35){
      if(k===CUES[right]){const b=buds[right];right++;b.k=.001;flash=1;env.sound('right',right);b.g.getWorldPosition(spot);env.bits.add(spot.x,spot.y+.3,spot.z,{n:12,colors:['#ffb4c6','#fff0f4','#ffe08a'],up:2.2,out:1.1,g:4,life:.9,size:.07,glow:1.4});at=0;wait=1.15;if(right===3){step='yawn';at=0;}}
      else if(k!=='doze'){no=.7;env.sound('wrong');wait=1.1;}
    }else if(step==='done'){later.push([.28,k]);}
  }
  const later=[];let struck=-9,now=0;env.hit(()=>{struck=now;did('tongue');});
  // a shot that arrives belongs to the strike it already saw; one from further away counts by itself
  const shot=()=>{const old=now-struck<1.6;struck=now;if(!old)did('tongue',true);};
  return {root,dbg:()=>step==='lead'&&at>.7&&at<3?CUES[right]:'',   // for automated checks: what it is asking for
    solid:[{x:ax,z:az-.3,r:1.72}],prop:{prop:true,x:ax,z:az-.3,r:1.95,hit:shot},
    settle(){step='done';right=3;open=.0;won=true;buds.forEach(b=>b.k=1);won=false;},
    reset(){if(step!=='done'){step='nap';right=0;seen.clear();count=0;buds.forEach(b=>b.k=0);}},
    click(p){const q=env.player.position;if(Math.hypot(p.x-ax,p.z-az)>2.1)return false;if(Math.hypot(q.x-ax,q.z-az)>(env.shoots()?7.4:4.6)){env.game.moveTo.set(ax,0,az+3.6);env.game.G.moving=true;env.st.target=null;return true;}env.stop();env.swing(ax,az);return true;},
    update(t,dt,{found,x,z,d}){
      let win=false;at+=dt;now=t;const jumping=!!(env.st.dodge||env.st.jump);if(jumping&&!dodged)did('hop');dodged=jumping;
      if(env.still()>1.5&&env.still()-dt<=1.5)did('doze');
      for(let i=later.length-1;i>=0;i--){later[i][0]-=dt;if(later[i][0]<=0){act(later[i][1]);later.splice(i,1);}}
      wait-=dt;
      if(step==='nap'){if(d<8){step='copy';at=0;env.sound('croak');swell=1;}}
      else if(step==='copy'){
        if(d>17){step='nap';}
        if(count>=2&&!later.length&&wait<=0&&at>2.2){step='lead';at=0;wait=2.1;env.say(site.asks,over,{voice:'smith',seconds:3});env.sound('croak');swell=1;}
      }else if(step==='lead'){
        if(wait<=0){act(CUES[right]);at=0;wait=3.4;}
        if(d>17){step='nap';right=0;count=0;seen.clear();buds.forEach(b=>b.k=0);}
      }else if(step==='yawn'){
        // a yawn that has been coming for a hundred years
        open=at<1?ease(open,.25,4,dt):at<3.2?ease(open,1,3.2,dt):ease(open,0,5,dt);if(at>1&&at-dt<=1)env.sound('yawn');
        if(at>2&&at-dt<=2){env.sound('pop');env.bits.add(ax,1.2,az+1.2,{n:20,colors:['#ffe08a','#d8fff6','#ff9ab0'],up:3.6,out:1.6,g:6,life:1,size:.09,glow:1.4});if(!found)win=true;}
        if(at>4.4){step='done';at=0;}
      }else if(d<9&&d>8.8)swell=.6;
      tong=Math.max(0,tong-dt);hop=Math.max(0,hop-dt);doze=Math.max(0,doze-dt);no=Math.max(0,no-dt);swell=Math.max(0,swell-dt*1.4);flash=Math.max(0,flash-dt*1.5);
      const asleep=step==='nap'||doze>.12||(step==='done'&&env.still()>9);shut=ease(shut,asleep?1:(t*.27)%1<.03?1:.12,asleep?9:16,dt);
      lids.forEach(l=>{l.rotation.x=-1.45+1.62*shut;});
      const k=hop>0?1-hop/.62:0,h=hop>0?Math.sin(k*3.14)*.95:0,land=hop>0&&hop<.1?1:0;if(land&&hop+dt>=.1){env.shake(.12);env.sound('thump');env.bits.add(ax,.1,az+1,{n:10,colors:['#a8dc62','#c9b98a'],up:1.4,out:2.6,g:6,life:.5,size:.08,ring:1.3});}
      const breathe=.018*Math.sin(t*1.6),sq=hop>0?(k<.15?-.14*(k/.15):k>.85?-.12:.08):0;body.position.y=h;body.scale.set(1-sq*.5,1+breathe+sq,1-sq*.5);
      body.rotation.y=no>0?Math.sin(no*22)*.16:ease(body.rotation.y,step==='nap'?0:Math.max(-.5,Math.min(.5,Math.atan2(x,Math.max(1,z)))),3,dt);
      const reach=tong>0?Math.sin((1-tong/.42)*3.14):0;tongue.visible=reach>.02||open>.3;tongue.scale.set(1,1,.35+reach*2.6);tongue.rotation.x=.1-.16*reach;
      const talk=Math.max(open,reach*.3,swell*.12*Math.abs(Math.sin(t*14)));head.rotation.x=-1.0*talk+(doze>.1?.06:0);mouth.scale.y=1;
      shine.visible=open>.3||flash>0;
      buds.forEach((b,i)=>{if(b.k>0)b.k=Math.min(1,b.k+dt*2.2);b.shut.visible=b.k<.35;b.open.visible=!b.shut.visible;const s=b.k<.35?1+.09*Math.sin(t*2.4+i*2)+(step==='lead'&&i===right?.18*Math.abs(Math.sin(t*4)):0):.75+.5*smooth(.35,1,b.k)-.12*smooth(.8,1,b.k);b.g.scale.setScalar(s*1.6);b.g.rotation.z=.06*Math.sin(t*1.3+i*2);});
      {const b=(step==='copy'||step==='lead')&&buds[right];next.visible=!!b;ring.visible=!!b&&right<2;if(b){b.g.getWorldPosition(spot);next.position.set(spot.x-ax,spot.y+.35,spot.z-az);next.scale.setScalar(2.1+.7*Math.sin(t*4));ring.position.set(spot.x-ax,.09,spot.z-az);}}
      return win;
    }};
}
