// Applebell Green. Local +Z faces the visitor. yaw is in radians.
import * as T from 'three';
import {outline} from '../core.js';
import {part,put,shapes,paints} from './pieces.js';
import {addGreenTree} from './greenTree.js';
import {addGroveTree} from './groveTree.js';
import {addLanternPost,addFlowerPlanter} from './townLook.js';
import {NEW} from '../data/newLooks.js';   // switches: groveTree, lanternPost, flowerPlanter
import {BUILDINGS} from '../data/town.js';

import { TOWN_PAINT } from '../data/zoneLooks.js';   // GRAPHICS
const {wood,oak,cream,gold,leaf,dark,slate,lit,rose,aqua,accents}=TOWN_PAINT;
const sides=[-1,1],tau=Math.PI*2;
// One small buffer for all lamp clusters. No new lights or per-frame allocations.
export function fireflies(ctx,x,z){   // LOOKSTD: shared with js/kit/townLook.js
  const anchors=ctx.handles.lampAnchors??=[];
  anchors.push([x,z]);
  if(anchors.length>1)return;
  const geometry=new T.BufferGeometry();
  const swarm=new T.Points(geometry,new T.PointsMaterial({
    color:'#ffeb80',map:paints.halo.map,size:.29,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false
  }));
  swarm.userData.part='glow';
  swarm.visible=false;
  swarm.frustumCulled=false;
  ctx.scene.add(swarm);
  ctx.handles.driftFireflies=t=>{
    const count=anchors.length*4;
    let positions=geometry.attributes.position;
    if(!positions||positions.count!==count){
      positions=new T.BufferAttribute(new Float32Array(count*3),3);
      geometry.setAttribute('position',positions);
    }
    for(let i=0;i<count;i++){
      const center=anchors[i>>2],a=t*.58+i*2.4;
      positions.setXYZ(i,center[0]+1.21*Math.sin(a),1+.63*Math.sin(a*1.7+i),
        center[1]+.93*Math.cos(a*.83+i));
    }
    positions.needsUpdate=true;
    swarm.visible=true;
  };
}

function piece(ctx,{x=0,z=0,yaw=0,tier=1,seed,size,ramp,village,verges,inlay},id){
  const ground=ctx.heightAt?.(x,z)??0, scale=BUILDINGS[id] ? .63+.15*tier : 1;
  const pavilion=tier===3&&['sanctuary','garden','kitchen','printshop'].includes(id);
  const c=Math.cos(yaw),s=Math.sin(yaw),accent=accents[id]||'#10b2b4';
  const pos=(u,v)=>[x+scale*(c*u+s*v),z+scale*(c*v-s*u)];
  function surface(key,col,h,finish){
    if(finish==='light'||finish==='halo'||finish==='shine'||finish==='glass')
      return id==='well'&&col===aqua?'water':'glow';
    switch(id){
      case 'well': return key==='disc'||key==='ring'?'stone':h>=2.9?'roof':h<2.6?'wood':'trim';
      case 'lampPost': return h>=2.9&&key==='cone'?'cap':col===wood||col===oak?'post':'trim';
      case 'smallTree': return 'leaves';
      case 'wishTree': return 'ribbons';
      case 'bench': return col===wood?'legs':'boards';
      case 'barrels': return col===slate?'bands':'wood';
      case 'crates': return col===wood?'frame':col===cream?'straps':'boards';
      case 'fenceSegment': return col===wood?'rails':col===gold?'caps':'posts';
      case 'signpost': return col===wood?'post':col===gold?'studs':'arrows';
      case 'cobblestonePath': return col==='#ada0a0'||col===TOWN_PAINT.lane[1]||col===TOWN_PAINT.lane[5]?'pavers':'stone';
      case 'flowerBed': return h<=.38?'planter':h<.54?'leaves':'flowers';
      case 'marketStall': return h>=2.2?'awning':col===wood||col===oak?'wood':'trim';
      case 'gate': return col===gold?'trim':'stone';
      default:
        if(col===wood||col===oak)return 'wood';
        if(col===gold)return 'trim';
        if((tier===1 && h>=2.2 && h<=2.56) || (h>2.9&&(col===accent||col?.isColor)))return 'roof';
        return 'walls';
    }
  }
  function draw(key,col,u,h,v,w,b,d,roll=0,turn=0,finish='stone',pitch=0){
    const [a,f]=pos(u,v);
    part(ctx,surface(key,col,h,finish),key,col,a,ground+h*scale,f,w*scale,b*scale,d*scale,finish,yaw+turn,roll,pitch);
  }
  function box(w,d,u=0,v=0){
    const [a,b]=pos(u,v),dx=scale*(Math.abs(c)*w+Math.abs(s)*d)/2,dz=scale*(Math.abs(s)*w+Math.abs(c)*d)/2;
    ctx.boxes.push({x0:a-dx,x1:a+dx,z0:b-dz,z1:b+dz});
  }
  function circle(r,u=0,v=0){
    const [a,b]=pos(u,v);
    ctx.circles.push({x:a,z:b,r:r*scale});
  }
  const block=(...a)=>draw('block',...a),round=(...a)=>draw('pillar',...a),
    gem=(...a)=>draw('point',...a),
    // Round shapes: smooth domes for anything big enough to see, faceted lumps for tiny bits (petals, berries) to keep it light.
    ball=(col,u,h,v,w,b,d,...rest)=>draw(Math.max(w,b,d)>=.24?'dome':'lump',col,u,h,v,w,b,d,...rest),
    edged=(col,u,h,v,w,b,d,roll=0)=>block(col,u,h,v,w,b,d,roll,0,'edged');
  const glow=(u,h,v,r,col)=>draw('halo',col,u,h,v,r,r,1,0,0,'halo',-Math.PI/2);
  function shade(u,v,w,d){
    if(!village)return;
    paints.townShade??=new T.MeshBasicMaterial({map:paints.halo.map,transparent:true,depthWrite:false,opacity:.56});
    draw('halo','#462547',u,.095,v,w,d,1,0,0,'townShade',-Math.PI/2);
  }
  function lantern(u,h,v,r=.3,col=lit){
    draw('ball',col,u,h,v,r,r*1.22,r,0,0,'light');
    for(const k of sides)round(gold,u,h+k*r,v,r*.78,r*.26,r*.78);
    gem(rose,u,h-r*1.51,v,r*.29,r*.44,r*.29);
    glow(u,h,v,r*6,'#ff8e27');
    if(village)glow(u,.11,v,9*r,'#ae6021');
  }
  function flowers(u,h,v,n=5){
    if(NEW.flowerPlanter){   // the look-standard planter, sized as a flower box (h = the middle of the old trough)
      const k=.72*scale,[a,b]=pos(u,v);
      addFlowerPlanter(ctx,{x:a,z:b,yaw,length:Math.max(1.1,n*.31/.72),size:k,lift:(h-.145)*scale,box:false,petals:false,shade:false});
      return;
    }
    block(oak,u,h,v,n*.31,.29,.49);
    block(cream,u,h+.16,v,n*.31+.08,.05,.57);          // clean rim along the planter top
    block('#5a3a3f',u,h+.17,v,n*.31-.06,.04,.41);       // soil
    for(let i=0;i<n;i++){
      const a=u+(i-(n-1)/2)*.3;
      ball(i%2?leaf:'#168b65',a,h+.19,v,.27,.25,.28);
      for(let j=0;j<5;j++){
        const t=tau*j/5;
        ball([rose,lit,cream,'#b47fff'][i%4],a+.11*Math.cos(t),h+.38+.09*Math.sin(t),v+.11+.08*Math.sin(t),.097,.105,.09);
      }
      ball(gold,a,h+.41,v+.13,.08,.08,.08);
    }
  }
  function flag(u,h,v){
    round(wood,u,h,v,.055,1.86,.055);
    gem(gold,u,h+1,v,.15,.29,.15);
    block(accent,u+.38,h+.47,v,.77,.58,.06);
    gem(lit,u+.37,h+.46,v+.04,.16,.21,.04,0,0,'light');
  }
  function stall(){
    edged(oak,0,.52,.73,4,1,1.2);
    edged(cream,0,1.06,.73,4.3,.15,1.32);
    for(const k of sides)block(wood,k*1.85,1.31,0,.18,2.62,.18);
    for(let i=-4;i<=4;i++){
      const col=i%2?cream:accent;
      block(col,i*.52,2.56,0,.53,.16,2.62,0,0,'stone',.19);
      ball(col,i*.52,2.24,1.26,.31,.32,.13);
    }
    lantern(-1.84,1.78,1.18);
    if(!village)return;
    shade(0,.64,8,5);
    // Contrast trim and a hanging trade pennant visible beyond the awning.
    block(gold,0,2.36,1.38,4.65,.08,.075);
    block(wood,2.35,2.46,.94,1.66,.09,.1);
    block(accent,2.75,1.88,.94,.78,1.12,.09);
    gem(accent,2.75,1.32,.94,.39,.38,.05);
    gem(cream,2.75,1.89,1,.27,.41,.04);
    gem(gold,2.75,1.89,1.05,.16,.26,.04,0,0,'light');
    if(id==='marketStall')return;
    for(const k of sides){
      block(wood,k*.78,1.21,1.05,1.35,.15,.64);
      for(let i=-1;i<=1;i++){
        const a=k*.78+i*.4, col=i===0?gold:accent;
        if(id==='garden'||id==='kitchen'){
          ball(i===0?lit:rose,a,1.47,1.16,.21,.22,.21);
          gem(leaf,a+.08,1.69,1.16,.13,.065,.09,.4);
        }else if(id==='forge'||id==='sanctuary'){
          gem(col,a,1.51,1.17,.21,i===0?.43:.29,.19,i*.28);
        }else{
          block(col,a,1.4,1.09,.36,.23,.52);
          block(cream,a,1.4,1.09,.08,.25,.54);
        }
      }
    }
  }
  function cottage(){
    edged(cream,0,1.51,0,4.9,3,3.76);
    for(const h of [.25,2.72])edged(wood,0,h,0,5.15,.35,4);
    edged(wood,0,1.12,1.93,1.24,2.25,.18);
    block(accent,0,1.08,2.04,.94,1.92,.08);
    gem(lit,0,1.49,2.1,.33,.4,.04,0,0,'light');
    round(oak,0,.12,2.13,1.1,.24,.62);
    for(const k of sides){
      for(const j of sides)block(wood,2.38*k,1.52,j*1.86,.27,3,.25);
      edged(wood,k*1.53,1.6,1.94,1.17,1.28,.15);
      for(const j of sides)block(lit,k*1.53+j*.235,1.62,2.03,.39,.97,.08,0,0,'light');
      if(village)draw('halo','#ff9835',k*1.53,1.62,2.12,2.7,2.7,1,0,0,'halo');
      flowers(1.53*k,.86,2.19,4);
      lantern(2.42*k,2.13,2.17,.24);
      if(pavilion)continue;
      // Stepped rows curl upward at the eaves.
      for(let j=0;j<5;j++){
        const a=(j+.5)*.58,b=4.76-a*.62;
        edged(j%2?new T.Color(accent).multiplyScalar(.76):accent,k*a,b,0,.82,.21,4.8+j*.07,-k*.56);
        for(const end of sides)block(gold,k*a,b,end*(2.41+j*.035),.78,.28,.14,-k*.56);
      }
      for(let j=0;j<5;j++)block(wood,k*(.25+j*.49),3.58-j*.15,0,.5,1.44-j*.3,3.88);
    }
    if(pavilion){
      for(let j=0;j<3;j++)round([wood,accent,gold][j],0,3.08+j*.21,0,3.46-j*.13,.29,2.94-j*.11);
      for(let i=0;i<20;i++){
        const t=i*tau/20,u=3.12*Math.cos(t),v=2.54*Math.sin(t);
        ball(i%2?cream:accent,u,3.06,v,.53,.38,.48);
        if(i%4===1)lantern(u,2.42,v,.23);
      }
    }else edged(gold,0,4.82,0,.31,.33,5.1);
    if(tier===3){
      flag(-2.45,4.05,-1.67);
      for(const k of sides){
        block(accent,k*2.36,1.27,2.06,.48,1.86,.11);
        gem(gold,k*2.36,.94,2.15,.19,.34,.06);
      }
    }
  }
  function tree(big){
    if(!big&&NEW.groveTree){   // far rows behind the wall get fewer leaves
      addGroveTree(ctx,{x,z,yaw,seed,size,ramp,density:Math.abs(x)>24||Math.abs(z)>27?.6:1});return;
    }
    if(!big){addGreenTree(ctx,{x,z,y:ground,yaw,seed});circle(.47);return;}
    wishWillow();circle(1.5);
  }
  // WISH TREE: a lilac and silver weeping willow (the one glowing tree in town). Same painted leaf sprays as the
  // green trees (js/kit/greenTree.js), but long strands hang almost to the ground, hung with wish ribbons,
  // lanterns and glowing wish orbs, so it reads differently from the round pink blossom trees.
  function wishWillow(){
    let state=(Math.round(x*100)*7919+Math.round(z*100)*31+911)|0;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
    const leafCol=['#5a3aa8','#8b62e0','#bb98ff','#f1e4ff'];
    const W=1.25,Hh=1.18;   // trunk spread and height relative to the green-tree skeleton
    const leaf=(u,h,v,k,col,turn,roll,pitch)=>{const [a,f]=pos(u,v);
      put(ctx,'greenSpray',col,a,ground+h*scale,f,k*scale,k*scale*(.85+rand()*.3),scale,'greenLeaves',yaw+turn,roll,pitch,'leaves');};
    {const [a,f]=pos(0,0);
      put(ctx,'greenTrunk',0xffffff,a,ground,f,W*scale,Hh*scale,W*scale,'greenBark',yaw,0,0,'trunk');
      put(ctx,'greenTrunkHull',0xffffff,a,ground,f,W*scale,Hh*scale,W*scale,'ink',yaw,0,0,'trunk');}
    // Umbrella crown: a dark core mass with sprays over it, lighter on top.
    const top=3.75;
    for(let i=0;i<5;i++){const a=i*tau/5;const [cx,cz]=[.8*Math.cos(a),.8*Math.sin(a)];
      const [aa,ff]=pos(cx,cz);put(ctx,'greenCrown',leafCol[0],aa,ground+(top-.1)*scale,ff,.85*scale,.42*scale,.85*scale,'greenMass',yaw+a,0,0,'leaves');}
    for(let i=0;i<150;i++){
      const a=rand()*tau,r=Math.sqrt(rand())*1.75,rise=rand();
      const h=top+.55*(1-(r/1.75)**2)+(rise-.5)*.5;
      leaf(r*Math.cos(a),h,r*Math.sin(a),.55+rand()*.35,leafCol[rise<.25?1:rise<.7?2:3],rand()*tau,rand()*tau,-.5-rand()*.8);
    }
    // Weeping strands: from the crown rim down to about knee height, curving slightly outward.
    const tips=[];
    for(let s=0;s<22;s++){
      const a=s*tau/22+rand()*.18,r0=1.55+rand()*.45,len=2.1+rand()*.9,n=10;
      for(let j=0;j<n;j++){
        const t=j/(n-1),r=r0+.75*Math.sqrt(t),h=top-.1-len*t;
        const col=leafCol[t<.3?1:t<.65?2:3];
        leaf(r*Math.cos(a)+(rand()-.5)*.12,h,r*Math.sin(a)+(rand()-.5)*.12,.42+(1-t)*.2,col,-a+Math.PI/2+(rand()-.5)*.8,(rand()-.5)*.6,-.08-(rand()*.25));
      }
      tips.push([a,r0+.75,top-.1-len]);
    }
    // Wish ribbons on some strands, lanterns and glowing wish orbs.
    tips.forEach(([a,r,h],i)=>{
      const u=r*Math.cos(a),v=r*Math.sin(a);
      if(i%3===0){const col=[aqua,gold,rose][(i/3)%3|0];
        block(col,u*.93,h+.9,v*.93,.07,1.4,.025,0,-a);
        gem(col,u*.93,h+.15,v*.93,.08,.16,.05,0,-a);}
      else if(i%3===1)lantern(u*.96,h+.35,v*.96,.22,i%2?lit:aqua);
      else{draw('dome',i%4?aqua:gold,u*.97,h+.75,v*.97,.13,.13,.13,0,0,'light');glow(u*.97,h+.75,v*.97,.9,i%4?'#5ef8ff':'#ffcf55');}
    });
    // Root ring with gems, as before.
    round(wood,0,.15,0,1.56,.29,1.56);
    for(let j=0;j<tier*4;j++){
      const a=j*tau/(tier*4);
      gem(j%2?gold:aqua,1.41*Math.cos(a),.46,1.41*Math.sin(a),.21,.53,.21,0,0,'light');
    }
    glow(0,1.4,0,3.4,'#a98cff');
    if(tier===3)for(let i=0;i<18;i++){
      const a=i*tau/18;
      lantern(2.97*Math.cos(a),4.2+.62*Math.sin(3*a),2.97*Math.sin(a),.26,i%3?lit:aqua);
    }
  }
  function lane(){
    // Local sequence keeps scenery independent of gameplay and other pieces.
    let state=Math.round(x*100)*7919+Math.round(z*100)+173;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
    const colors=TOWN_PAINT.lane;
    for(let j=-2;j<=2;j++){
      const seam=(j%2?.51:.97)+rand()*.28-.14;
      const cuts=[-1.45,seam-1.45,seam-.47+rand()*.15,...(j%2?[1.02]:[]),1.45];
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i];
        block(colors[Math.floor(rand()*colors.length)],(a+b)/2,.025,j*.57,
          b-a-.043,.054+rand()*.012,.515,0,(rand()-.5)*.047);
      }
    }
    for(const [dx,dz] of verges){
      // GRAPHICS: only blend exposed pavers. The kit already knows which edges join a road.
      if(ctx.look) for(let i=-3;i<=3;i++) ctx.edges.push(pos(dx*1.55+dz*i*.48,dz*1.55+dx*i*.48));
      const t=rand()*2-1;
      for(let i=-1;i<=1;i++){
        const offset=t+i*.29, dist=1.56+rand()*.37;
        const a=dx*dist+dz*offset,b=dz*dist-dx*offset;
        ball(i?'#89bd49':'#39965b',a,.045,b,.25,.14+rand()*.09,.24);
        if(!i){
          const col=[rose,cream,'#b58bff'][Math.floor(rand()*3)];
          for(let k=0;k<3;k++)ball(col,a+.105*Math.cos(k*tau/3),.24,b+.105*Math.sin(k*tau/3),.1,.09,.1);
          ball(lit,a,.31,b,.074,.07,.074);
        }
      }
      round('#d5ab87',dx*1.62-dz*t,.024,dz*1.62+dx*t,.21,.056,.15);
    }
    if(!inlay)return;
    const teal='#167e86';
    if(inlay==='star'){
      for(const [r,h,col] of [[1.19,.071,wood],[1.12,.084,gold],[1.03,.097,teal]])
        draw('disc',col,0,h,0,r,.016,r);
      for(let i=0;i<8;i++){
        const t=i*tau/8;
        gem(i%2?gold:cream,.55*Math.sin(t),.111,.55*Math.cos(t),.18,.021,i%2?.22:.44,0,t);
      }
      round(aqua,0,.135,0,.21,.025,.21,0,0,'light');
    }else for(const k of sides){
      block(teal,k*.21,.076,0,.61,.024,.18,0,-k*.57);
      block(gold,k*.21,.078,.18,.51,.024,.082,0,-k*.57);
    }
  }

  function portal(){
    const r=1.65+tier*.35;
    for(const k of sides){
      box(1.2,1.55,r*k);
      edged(slate,r*k,1,0,1.16,2,1.44);
      for(const h of [.23,1.9])edged(gold,r*k,h,0,1.42,.26,1.68);
      lantern(r*k,1.22,.91);
      if(tier>1)draw('shard',aqua,r*k,2,0,.56,tier*.89,.56,0,0,'shine');
      if(tier===3)flag(r*k,3,.73);
    }
    for(let i=-8;i<=8;i++){
      const t=i*Math.PI/16,u=r*Math.sin(t),h=2+r*Math.cos(t);
      edged(i%2?accent:slate,u,h,0,r*.207,.76,1.17,-t);
      gem(aqua,u,h,.62,.14,.25,.08,-t,0,'light');
      if(tier===3&&i%2===0)draw('shard',accent,u,h,0,.35,1.65,.34,-t,0,'shine');
    }
    draw('ring',aqua,0,2,0,r-.47,r-.47,.9,0,0,'light');
    draw('ball',accent,0,2,0,r-.46,r-.46,.12,0,0,'glass');
    glow(0,2,0,5,'#005cff');
    if(tier===3){
      for(let i=-1;i<=1;i++){
        draw('cone',i?accent:'#188889',i*.72,1.76,.33,.87,i?1.24:2.04,.48);
        draw('cone',cream,i*.72,i?2.18:2.47,.33,.33,i ? .46 : .76,.22);
      }
      ball(lit,.84,3.23,.3,.31,.31,.21,0,0,'light');
    }
    // Unique portal keystone uses the core hull, which skips instanced meshes.
    const crown=new T.Mesh(shapes.point,paints.shine);
    crown.position.set(x+.76*s*scale,ground+(2+r)*scale,z+.76*c*scale);
    crown.scale.set(.6*scale,scale,.6*scale);
    crown.userData.part='glow';
    outline(crown);
    ctx.scene.add(crown);
  }

  function shop(){
    const landmark=tier===3;
    if(tier===1){stall();box(4.1,1.83,0,.49)}
    else{cottage();box(5,4.28,0,.18)}
    const h=tier===1?2.88:pavilion?3.91:4.94;
    switch(id){
      case 'sanctuary':
        for(const k of sides)block(wood,1.5+k*.44,1.16,1.58,.05,2,.05);
        block(accent,1.5,.34,1.58,1.14,.13,.55);
        for(const k of sides)ball(accent,k*.38,h+.38,0,landmark?2.01:.8,landmark?2.14:.86,landmark?2.05:.85);
        round(wood,0,h+(landmark?2.54:1.27),0,.14,1,.14,-.24);
        ball(leaf,.62,h+(landmark?2.68:1.4),0,.72,.22,.39,.29);
        if(landmark){
          ball(dark,0,h+.29,1.87,.92,1,.21);
          for(const k of sides)draw('cone',cream,k*.34,h+.82,2.16,.21,.53,.21);
          ball(cream,0,h+.34,2.19,.59,.56,.46);
          for(const k of sides)ball(dark,k*.22,h+.4,2.6,.074,.11,.07);
          ball(rose,0,h+.23,2.65,.12,.09,.07);
        }
        break;
      case 'hall':{
        if(landmark){
          edged(cream,0,h+.17,0,2,2.92,2);
          draw('cone',accent,0,h+2.55,0,1.76,2.26,1.76,0,.79,'edged');
          ball(gold,0,h+3.69,0,.27,.27,.27);
          draw('ring',gold,0,h+.56,1.08,.86,.86,.96);
          draw('ball',lit,0,h+.56,1.08,.83,.83,.1,0,0,'light');
          block(dark,.18,h+.71,1.21,.1,.56,.06,-.89);
          block(dark,-.18,h+.83,1.21,.1,.76,.06,.57);
        }
        const y=landmark?h-.45:h+.55,v=landmark?2.26:0;
        round(gold,0,y-.41,v,.64,.18,.56);
        round(oak,0,y-.11,v,.22,.54,.22);
        round(gold,0,y+.36,v,.65,.78,.64,Math.PI);
        for(const k of sides)draw('ring',gold,k*.59,y+.44,v,.37,.36,.95);
        break;
      }
      case 'forge':{
        const u=1.2,b=h+(landmark?1.2:0);
        for(let i=0;i<5;i++)edged(i%2?wood:slate,u,b-i*.54,-.43,1.34,.56,1.43);
        edged(dark,u,b+.28,-.43,1.66,.35,1.69);
        for(let i=-2;i<=2;i++){
          const size=landmark?2.65:1.4;
          gem(i%2?'#ff6017':gold,u+i*.29,b+.73,-.43,.34,size*(.53-.09*Math.abs(i)),.37,-i*.36,0,'light');
          if(landmark)for(const k of sides)gem(i%2?gold:accent,k*(1.07+i*.23),h+.71+i*.24,1.32,.36,1.13,.29,-k*1.01);
        }
        glow(u,b+.76,-.43,4,'#ff6111');
        edged(slate,-.78,h+.36,0,1.74,.56,.89);
        edged(dark,-.78,h,0,.85,.51,.68);
        draw('cone',slate,-1.97,h+.37,0,.34,.84,.34,1.57);
        break;
      }
      case 'atelier':
        for(const k of sides){
          block(gold,k*.37,h+.89,0,.18,2.34,.18,k*.39);
          draw('ring',gold,k*.76,h+.02,0,.44,.43,1.36);
        }
        gem(rose,0,h+.97,.22,.24,.31,.19);
        if(tier>1){
          draw('ring',gold,0,2.94,2.6,.82,1.16,1.21);
          draw('ball',aqua,0,2.94,2.6,.78,1.14,.14,0,0,'light');
        }
        if(landmark)for(let j=0;j<9;j++){
          const t=tau*j/9;
          ball(j%2?accent:'#2f8fbd',1.09*Math.cos(t),h-.58,1.06*Math.sin(t),.77,.81,.73);
          gem(lit,1.68*Math.cos(t),h-.63,1.7*Math.sin(t),.16,.33,.16);
        }
        break;
      case 'garden':{
        const r=landmark?2.37:1.06;
        draw('ball',aqua,0,h-.28,0,r,r,r,0,0,'glass');
        for(let i=0;i<4;i++)draw('ring',gold,0,h-.28,0,r,r,.57,0,i*Math.PI/4);
        for(let i=0;i<8;i++){
          const t=tau*i/8;
          ball(i%2?leaf:'#229561',r*Math.cos(t),h-.32,r*Math.sin(t),.63,.51,.64);
        }
        for(const k of sides){
          ball(rose,k*.61,h+r+.42,0,.48,.85,.2,-k*.61);
          ball(gold,k*.5,h+r-.21,0,.43,.49,.22);
        }
        ball(wood,0,h+r+.18,0,.16,.62,.21);
        flowers(0,.32,2.49,8);
        box(2.5,.5,0,2.49);
        break;
      }
      case 'kitchen':
        for(let i=0;i<(landmark?2:1);i++){
          const r=(landmark?2.42:1.15)-i*.73,b=h+i*1.03;
          round(oak,0,b,0,r,1.14,r);
          round(cream,0,b+.36,0,r+.07,.48,r+.07);
          for(let j=0;j<14;j++){
            const t=j*tau/14;
            ball(cream,r*Math.cos(t),b+.23,r*Math.sin(t),.25,.34,.26);
            ball(rose,.84*r*Math.cos(t),b+.67,.84*r*Math.sin(t),.18,.22,.19);
          }
        }
        ball('#e32149',0,h+(landmark?2:1),0,.52,.56,.52);
        ball(leaf,.26,h+(landmark?2.54:1.54),0,.43,.14,.21,.36);
        break;
      case 'printshop':{
        const r=landmark?2.48:1.24,b=h+(landmark?1.23:.58);
        if(landmark){
          round(cream,0,h,0,1.26,3,1.26);
          draw('cone',accent,0,h+2.21,0,1.66,1.68,1.66);
        }
        for(let i=0;i<4;i++){
          const t=i*tau/4+.58;
          block(wood,-r*.5*Math.sin(t),b+r*.5*Math.cos(t),1.79,.13,r,.16,t);
          block(i%2?cream:accent,-r*.68*Math.sin(t),b+r*.68*Math.cos(t),1.91,r*.32,r*.68,.11,t);
        }
        ball(rose,0,b,2.04,.31,.31,.25);
        for(let j=-2;j<=2;j++)block([rose,gold,aqua,leaf,'#aa69ff'][j+2],j*.41,1.12,tier===1?1.41:2.32,.39,1.16,.08);
        break;
      }
    }
    if(tier>1){
      flowers(-2.63,.19,1.55,4);
      if(tier===3)flowers(2.63,.19,1.55,4);
    }
  }
  switch(id){
    case 'gate':portal();break;
    case 'wishTree':tree(true);break;
    case 'smallTree':tree(false);break;
    case 'marketStall':stall();flowers(0,1.23,1);box(4.1,1.83,0,.49);break;
    case 'flowerBed':
      if(NEW.flowerPlanter){addFlowerPlanter(ctx,{x,z,yaw,seed});break;}
      flowers(0,.21,0,9);box(2.8,.51);break;
    case 'lampPost':
      if(NEW.lanternPost){addLanternPost(ctx,{x,z,yaw,seed,village});break;}
      round(wood,0,1.48,0,.15,3,.15);
      round(slate,0,.26,0,.31,.51,.31);
      round(gold,0,.52,0,.24,.09,.24);
      edged(oak,.22,2.95,0,.96,.14,.18);   // arm ends inside the lamp shade (did poke out past it)
      block(wood,.2,2.68,0,.1,.5,.11,Math.PI/4);   // brace from the post up to the underside of the arm
      if(village)fireflies(ctx,x,z);
      shade(0,0,2.2,1.8);
      lantern(.73,2.33,0,.44);
      draw('cone',accent,.73,2.93,0,.55,.36,.55,0,0,'edged');
      draw('ball',gold,.73,3.12,0,.085,.105,.085);
      circle(.31);break;
    case 'bench':
      for(const k of sides)block(wood,k,.38,0,.26,.8,.86);
      for(let j=-1;j<=1;j++)block(oak,0,.82,j*.31,2.87,.14,.28);
      edged(oak,0,1.25,-.39,2.87,.69,.14);box(2.89,1);break;
    case 'well':
      // Smooth stone drum with a light band of stones, a cream rim and calm water.
      draw('disc','#8d7fa3',0,.5,0,1.4,1,1.4);
      draw('disc','#a597ba',0,.62,0,1.43,.16,1.43);
      draw('disc',aqua,0,.99,0,1.22,.04,1.22,0,0,'light');
      draw('ring',cream,0,1.03,0,1.36,1.36,2.2,0,0,'stone',-Math.PI/2);
      for(const k of sides){
        block(wood,k*1.1,1.84,0,.19,2.24,.19);
        edged(accent,k*.74,2.97,0,1.92,.21,2.18,-k*.51);
      }
      block(gold,0,3.5,0,.22,.18,2.3);                    // roof ridge
      round(oak,0,2.1,0,.09,.5,.09);                       // rope
      round(wood,0,1.75,0,.24,.3,.24);                     // bucket
      lantern(0,2.6,.9,.22);circle(1.39);break;
    case 'fenceSegment':
      for(const k of sides){
        edged(oak,k*1.4,.74,0,.29,1.48,.31);
        draw('cone',gold,k*1.4,1.57,0,.28,.34,.28);
        block(wood,0,.83+k*.31,0,2.8,.19,.21);
      }
      box(3.1,.33);break;
    case 'cobblestonePath':
      if(verges){lane();break;}
      for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)
        block(['#ceac91','#ada0a0','#e1c4a1'][(i+j+3)%3],i*.96,.025,j*.57,.91,.06,.51);
      break;
    case 'signpost':
      round(wood,0,1,0,.12,2,.12);
      for(const k of sides){
        edged(k===1?oak:accent,k*.24,1.48+k*.32,0,1.76,.49,.16,k*.09);
        gem(gold,k*1.11,1.48+k*.32,0,.34,.25,.1);
      }
      circle(.19);break;
    case 'crates':
      for(const [a,b] of [[-.69,.66],[.69,.66],[0,1.98]]){
        edged(oak,a,b,0,1.31,1.31,1.31);
        for(const k of sides){
          block(wood,a+k*.51,b,0,.13,1.36,1.36);
          block(cream,a,b,.68,.11,1.54,.05,k*.74);
        }
      }
      box(2.72,1.36);break;
    case 'barrels':
      for(const k of sides){
        round(oak,k*.67,.78,0,.66,1.56,.66);
        for(const j of sides)round(slate,k*.67,.78+j*.53,0,.69,.17,.69);
        circle(.67,k*.67);
      }
      break;
    default:shop();
  }
}

export const TOWN_PROPS={
  lampPost:'Lamp post',marketStall:'Market stall',bench:'Bench',well:'Well',
  fenceSegment:'Fence',cobblestonePath:'Cobblestones',flowerBed:'Flower bed',
  signpost:'Signpost',crates:'Crates',barrels:'Barrels',smallTree:'Small tree'
};
export const TOWN_KIT=Object.fromEntries(
  [...Object.keys(BUILDINGS),...Object.keys(TOWN_PROPS)].map(id=>[id,(ctx,opts)=>piece(ctx,opts,id)])
);
