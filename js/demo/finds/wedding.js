// DEMO: a small wedding comes along beside the road. Stand still and it goes around your boots; run through it and everybody digs in, and they
// have to start again. Either way they marry in the end, and the bouquet is for you.
import * as T from 'three';
import {mold,crowd,shape,shadeUnder,pool,smooth,ease} from './tools.js';
import {bed,flora,ringOf,MOSS} from './beds.js';

const GUESTS=12,S=1.65;                                            // everything in here is built and moved in units of 1.65 m
export function make(env,site){
  const all_=new T.Group(),root=new T.Group(),[ax,az]=site.at;all_.position.set(ax,0,az);root.scale.setScalar(S);
  // along the north side of the road from the east, then up to the arch
  const way=k=>[5.6*(1-k),k>0?-1.1*k*k:0],head=k=>{const [a,b]=way(k-.01),[c,d]=way(k+.01);return Math.atan2(c-a,d-b);};
  all_.add(root,bed([.6,-.3],[7,4.1],MOSS,({light,petals,path})=>{path([[9,.2],[5,-.1],[2,-.9],[0,-2]],1.3);light(0,-.6,5,'#ffd9a0');petals(0,-.2,3.4,2.4,150,['#ff9ab8','#fff3dc','#ffc3d3']);petals(5,0,3.4,.7,50,['#ff9ab8','#fff3dc']);}),
    flora([...ringOf(.4,-.6,6.3,3.6,1.75,5.3,24,['rose','sun','rose'],.45),['rose','bush',-2.6,-3.1,.8],['rose','bush',2.6,-3.3,.85],['sun','tuft',-5.6,1.3,1.2],['rose','tuft',-4.9,2.1,1.1]]));
  const [ex,ez]=way(1),CANDLES=[];for(let i=0;i<4;i++)for(const k of [-1,1])CANDLES.push([ex+k*(1.42+.03*i),ez+.35+i*.5,.2+.09*(i%2)]);
  const stage=mold(({put,limb,tube,lathe,r})=>{
    // the arch: two reeds bent together, full of flowers
    tube(['#2f7a5b','#a8dc62'],[[ex-1.05,0,ez-.5],[ex-1.0,1.0,ez-.55],[ex,1.75,ez-.6],[ex+1.0,1.0,ez-.55],[ex+1.05,0,ez-.5]],.06,24,8);
    for(let i=0;i<34;i++){const a=i/33*Math.PI,q=1.03+.1*Math.sin(i*2.4),c=[['#ff5c86','#ffc3d3'],['#fff1dc','#ffffff'],['#ffb347','#ffe9a0'],['#2f8a5b','#a8dc62']][i%4];put('ball',c,ex-Math.cos(a)*q,.1+Math.sin(a)*1.62,ez-.52+.12*Math.sin(i*1.9),.12+r()*.07,.1+r()*.05,.12);}
    // a shell to stand on, a carpet of petals, two rows of candles
    lathe(['#d98a9a','#fff0e0'],[[.62,0],[.6,.07],[.42,.13],[0,.15]],ex,0,ez-.35,1,18);for(let i=0;i<7;i++)put('box','#ff9aa8',ex+(i-3)*.14,.12-Math.abs(i-3)*.016,ez-.15,.03,.03,.42,0,(i-3)*.22);
    for(let i=0;i<44;i++){const x=ex,z=ez+.2+r()*2.1;put('disc',['#ff8fa4','#fff1dc','#ffc3d3'][i%3],x+(r()-.5)*.9,.02+i*.0004,z+(r()-.5)*.4,.05+r()*.05,1,.08+r()*.03,0,r()*6);}
    // the feast: a leaf on four pebbles, and a cake that is higher than any guest
    const tx=ex+2.25,tz=ez-.35;for(const [u,v] of [[-.5,-.25],[.5,-.25],[-.5,.25],[.5,.25]])put('ball',['#6f6b8c','#c2bbd2'],tx+u,.1,tz+v,.11,.12,.11);put('ball',['#2f7a5b','#a8dc62'],tx,.24,tz,.86,.045,.5);
    lathe(['#ff9ab0','#fff6ea'],[[.3,0],[.3,.16],[.21,.17],[.21,.31],[.12,.32],[.12,.44],[0,.46]],tx,.28,tz,1,18);for(let i=0;i<9;i++){const a=i*.698;put('bead','#e0506f',tx+Math.sin(a)*.27,.46,tz+Math.cos(a)*.27,.032);}put('ball','#ffd56e',tx,.77,tz,.05);
    for(const [u,c] of [[-.6,'#5fc9e8'],[-.45,'#ff8fa4'],[.55,'#ffd56e'],[.66,'#5fc9e8']])lathe([c,'#ffffff'],[[.05,0],[.015,.03],[.015,.08],[.055,.15],[.05,.15]],tx+u,.27,tz+.1,1,10);
    for(const [x,z,h] of CANDLES){lathe(['#b8762a','#ffd978'],[[0,0],[.13,.005],[.145,.035],[.1,.03],[.07,.05],[0,.05]],x,0,z,1,14);lathe(['#d98f62','#ffeccb'],[[.062,.04],[.056,h*.55],[.066,h*.7],[.054,h*.9],[.05,h],[0,h-.015]],x,0,z,1,12);}   // wax on a little gold dish
  },{line:.01}),flames=mold(({put})=>{for(const [x,z,h] of CANDLES){put('ball','#ff8420',x,h+.075,z,.042,.085,.042);put('cone','#ff9a2c',x,h+.16,z,.03,.11,.03);put('ball','#ffe48c',x,h+.055,z+.02,.026,.048,.03);}},{glow:true});
  root.add(shadeUnder(3.4,2.4,ex,ez-.4),stage,flames,pool('#ffb060',4.4,3.6,ex,ez+.4,.34),...[-1,1].map(k=>pool('#ffa040',1.1,2.5,ex+k*1.45,ez+1.1,.5)));   // two soft pools under the two rows
  // one guest: round, flat, on eight feet, with claws held up
  const crab=(c,extra)=>shape(k=>{const {put,limb}=k;put('ball',c,0,.13,0,.2,.115,.15);put('ball',['#ffd9b8','#fff3e0'],0,.09,.05,.15,.07,.12);
    for(const s of [-1,1]){for(let i=0;i<3;i++){limb(c[0],[s*.14,.11,-.07+i*.07],[s*.27,.13,-.1+i*.09],.018);limb(c[0],[s*.27,.13,-.1+i*.09],[s*.33,.0,-.12+i*.1],.016,.01);}limb(c[0],[s*.15,.14,.1],[s*.25,.2,.17],.026);put('ball',c,s*.27,.25,.19,.07,.085,.055,0,0,-s*.3);put('box','#5a1c34',s*.285,.31,.2,.014,.07,.03,0,0,-s*.3);
      limb(c[0],[s*.06,.2,.09],[s*.075,.3,.11],.012);put('bead','#fffbe8',s*.075,.315,.115,.035);put('bead','#22143a',s*.076,.32,.142,.02);}extra?.(k);});
  const RED=['#b8325c','#ff7a6a'],BLUE=['#2a5fb0','#6fc3f2'],GOLD=['#d9812f','#ffd870'];
  const guests=crowd(crab(RED,({put,limb})=>{limb('#8d5a48',[.27,.28,.2],[.27,.56,.2],.01);put('ball',['+#ff9a3a','+#ffe08a'],.27,.6,.2,.045,.055,.045);put('cone',['#2a9a94','#8ff0dc'],0,.29,-.02,.07,.13,.07);}),GUESTS);
  const bride=mold(({put})=>put('bead','#fff',0,0,0,.001)),veil=new T.Mesh(crab(['#e58fb0','#fff0f4'],({put,lathe,limb})=>{lathe(['#ffd3e4','#ffffff'],[[.15,-.02],[.14,.05],[.09,.13],[0,.16]],0,.16,-.09,1,16,-.3);put('ball',['#ffd3e4','#ffffff'],0,.05,-.33,.15,.05,.27);put('ball',['#ffd3e4','#ffffff'],0,.03,-.58,.2,.035,.2);for(let i=0;i<7;i++){const a=i*.9;put('ball',i%2?'#ff7fa6':'#fff3b0',Math.sin(a)*.1,.3,-.04+Math.cos(a)*.07,.035);}}),bride.material);
  const groom=new T.Mesh(crab(BLUE,({put})=>{put('rod',['#1d1533','#3b2f5c'],0,.25,-.01,.15,.022,.15);put('rod',['#1d1533','#4a3f70'],0,.34,-.01,.095,.18,.095);put('rod','#ff5c86',0,.275,-.01,.1,.035,.1);put('gem','#ff5c86',0,.13,.17,.06,.035,.02);}),bride.material);
  const vicar=new T.Mesh(crab(GOLD,({lathe,put,limb})=>{lathe(['#7a3fb0','#e0b0ff'],[[.2,0],[.22,.1],[.15,.24],[.09,.33],[.03,.42],[0,.44]],0,.12,-.1,1,14,-.35);put('box','#fff8e8',0,.17,.26,.15,.02,.1,.5);}),bride.material);
  vicar.position.set(ex,.14,ez-.42);vicar.scale.setScalar(1.25);
  const band=crowd(crab(GOLD,({limb,put})=>{limb(['#8d5a48','#ffce7a'],[0,.17,.17],[0,.24,.42],.02,.045);}),3);
  const bouquet=mold(({put,limb})=>{for(let i=0;i<9;i++){const a=i*2.4,q=.035*Math.sqrt(i);put('ball',['#ff5c86','#fff3f0','#ffd56e'][i%3],Math.sin(a)*q,.07,Math.cos(a)*q,.045);}put('cone',['#2f8a5b','#a8dc62'],0,-.03,0,.06,.16,.06,Math.PI);},{line:.008});
  root.add(guests,veil,groom,vicar,band,bouquet);
  const o=new T.Object3D(),all=[];                                                        // everybody who can walk, dig in and come back
  for(let i=0;i<GUESTS+2;i++)all.push({x:0,z:0,y:0,face:0,hide:0,wob:i*1.3,far:0,sx:0,sz:0});
  let k=0,step='march',at=0,calm=0,ran=0,note=0,beat=0,px=0,pz=0,heard=0;
  // where number i stands: 0 the bride, 1 the groom, then the guests two by two
  function place(i,t){
    if(step==='party'){const n=GUESTS+2,a=i/n*6.283+t*.55*(1),q=1.5+.1*Math.sin(t*3+i);return [ex+Math.sin(a)*q*1.2,ez+1.42+Math.cos(a)*q*.68,a+Math.PI];}
    if(i<2){const u=Math.min(1,k),[x,z]=way(u);const h=u>=1?Math.PI:head(u),w=i?-.27:.27;return [x+Math.cos(h)*w,z-Math.sin(h)*w,h+(u>=1?(i?-.9:.9):0)];}
    const row=Math.floor((i-2)/2),e=i%2?1:-1;if(k>=1)return [ex+e*(.98+.1*(row%2)),ez+.35+row*.36,Math.PI];
    const u=Math.max(-.6,k-.1-row*.075),[x,z]=way(u),h=head(u);return [x+Math.cos(h)*e*.32,z-Math.sin(h)*e*.32,h];
  }
  const settleAll=t=>all.forEach((c,i)=>{[c.x,c.z,c.face]=place(i,t);});
  settleAll(0);
  return {root:all_,
    settle(){step='party';k=1;settleAll(0);bouquet.visible=false;},
    reset(){if(step!=='party'){step='march';k=0;ran=0;settleAll(0);}},
    update(t,dt,{found,x,z,d}){
      x/=S;z/=S;const v=Math.hypot(x-px,z-pz)/Math.max(.001,dt);px=x;pz=z;at+=dt;let won=null;
      const hidden=all.reduce((s,c)=>s+c.hide,0)/all.length;
      // somebody runs into them: everybody digs in on the spot
      if(step!=='toss'&&step!=='kiss'&&v>1.2&&v<60&&all.some(c=>c.hide<.3&&Math.hypot(c.x-x,c.z-z)<.78)){
        calm=0;if(!all.some(c=>c.sx)){env.sound('eep');env.sound('scatter');if(step==='march')ran++;}
        for(const c of all)if(Math.hypot(c.x-x,c.z-z)<4.5){const a=Math.atan2(c.x-x,c.z-z)+Math.sin(c.wob)*.5;c.sx=c.x+Math.sin(a)*(1+.5*Math.sin(c.wob*3));c.sz=c.z+Math.cos(a)*(1+.5*Math.sin(c.wob*3));}
      }
      const spooked=all.some(c=>c.sx);
      if(spooked){calm+=(v<.5||all.every(c=>Math.hypot(c.x-x,c.z-z)>2.4))?dt:-dt*.5;if(calm>2){for(const c of all)c.sx=c.sz=0;calm=0;if(step==='march')k=Math.max(0,k-.25);env.sound('peep');}}
      if(step==='march'&&d<15&&!spooked&&hidden<.4){k=Math.min(1,k+dt*(k<.1?.09:.062));if(k>=1){step='kiss';at=0;}}
      if(step==='kiss'){
        if(at>1.7&&at-dt<=1.7){env.sound('kiss');env.bits.add(ax+ex*S,.7,az+ez*S,{n:12,colors:['#ff5c86','#ffc3d3'],up:1.6,out:.7,g:.6,life:1.6,size:.07,glow:1.5});env.bits.add(ax+ex*S,1.9,az+(ez-.4)*S,{n:34,colors:['#ff9ab0','#fff6ea','#ffd56e'],up:1.6,out:1.8,g:1.7,life:2.6,size:.08,flat:true});env.sound('cheers');}
        if(at>3&&d<13){step='toss';at=0;env.sound('hop');}
      }
      if(step==='toss'&&at>.95){step='party';at=0;if(!found){won=ran?{line:site.again}:{line:site.line};env.bits.add(ax+x*S,1.4,az+z*S,{n:14,colors:['#ff5c86','#fff3f0','#ffd56e'],up:2,out:1.2,g:3,life:1.2,size:.08,flat:true});}}
      // the band: our own small tune, quicker at the party. It stops when they hide
      beat-=dt;if(beat<=0&&d<13&&!spooked&&step!=='kiss'){beat=step==='party'?.21:.3;env.sound('tune',[note++,step==='party'?1:0,ran]);}
      all.forEach((c,i)=>{
        let [tx,tz,face]=place(i,t);const gone=!!c.sx;if(gone){tx=c.sx;tz=c.sz;}
        // around the boots of somebody who stands still
        const ux=tx-x,uz=tz-z,q=Math.hypot(ux,uz);if(!gone&&q<.95&&step!=='kiss'){const a=q>.05?Math.atan2(ux,uz):i;tx=x+Math.sin(a)*.95;tz=z+Math.cos(a)*.95;}
        const s=gone?4.4:step==='party'?1.7:1.5,mx=tx-c.x,mz=tz-c.z,m=Math.hypot(mx,mz),go=Math.min(m,s*dt);if(m>.002){c.x+=mx/m*go;c.z+=mz/m*go;}
        c.face=c.face+Math.atan2(Math.sin(face-c.face),Math.cos(face-c.face))*Math.min(1,dt*6);
        c.hide=ease(c.hide,gone&&m<.12?1:0,gone?9:3,dt);c.pace=ease(c.pace||0,Math.min(1,go/Math.max(.001,dt)/1),8,dt);
        const jump=step==='party'?Math.abs(Math.sin(t*7.5+i*.9))*.09:step==='kiss'&&at>1.7?Math.abs(Math.sin(t*9+i))*.12:0,size=(i<2?1.45:1.12+.12*Math.sin(i*2));
        o.position.set(c.x,-.42*c.hide+jump+.02*c.pace*Math.abs(Math.sin(t*16+i)),c.z);o.rotation.set(0,c.face+(step==='party'?0:.12*Math.sin(t*9+i)*c.pace),.09*Math.sin(t*16+c.wob)*c.pace,'YXZ');o.scale.setScalar(size);o.updateMatrix();
        if(i===0){veil.position.copy(o.position);veil.quaternion.copy(o.quaternion);veil.scale.copy(o.scale);}else if(i===1){groom.position.copy(o.position);groom.quaternion.copy(o.quaternion);groom.scale.copy(o.scale);if(step==='kiss'){const n=smooth(1.2,1.7,at)*(1-smooth(2.3,2.8,at));groom.position.x-=.1*n;veil.position.x+=.1*n;}}
        else guests.setMatrixAt(i-2,o.matrix);
      });guests.instanceMatrix.needsUpdate=true;
      for(let i=0;i<3;i++){o.position.set(ex-2.35-(i%2)*.35,.02+Math.abs(Math.sin(t*5+i))*(spooked?0:.05),ez+.1+i*.42);o.rotation.set(spooked?.35:-.12,1.1,.08*Math.sin(t*5+i));o.scale.setScalar(1.15);o.updateMatrix();band.setMatrixAt(i,o.matrix);}band.instanceMatrix.needsUpdate=true;
      vicar.rotation.y=.12*Math.sin(t*.9);vicar.rotation.x=.08*Math.max(0,Math.sin(t*2.2));
      if(step==='toss'){const f=Math.min(1,at/.95),b=all[0];bouquet.position.set(b.x+(x-b.x)*f,.45+(1.25-.45)*f+Math.sin(f*3.14)*1.7,b.z+(z-b.z)*f);bouquet.rotation.set(f*7,f*4,0);bouquet.scale.setScalar(1.6);}
      else{const b=all[0];bouquet.visible=step!=='party';bouquet.position.set(b.x+.02,.36-.42*b.hide,b.z-.3);bouquet.rotation.set(-.3,0,0);bouquet.scale.setScalar(1.25);}
      flames.visible=true;
      return won;
    }};
}
