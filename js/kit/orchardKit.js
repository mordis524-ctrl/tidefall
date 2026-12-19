import * as T from 'three';
import {part, paints } from './pieces.js';

const plum='#483452', gold='#ffbf42', roof='#258ba5';
export const ORCHARD_KIT={
  orchardLights(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const s of [-1,1]){
      part(ctx,'posts','pillar',plum,x+3*s,y+1.91,z,.135,3.82,.135,'edged');
      part(ctx,'glow','point',gold,x+3*s,y+3.97,z,.21,.36,.21,'light');
      ctx.circles.push({x:x+3*s,z,r:.18});
    }
    for(let i=-7;i<=7;i++){
      const u=x+i*.4,h=y+3.19+.01*i*i;
      part(ctx,'string','block',plum,u,h,z,.43,.047,.046,'stone',0,i*.05);
      if(i%2)continue;
      part(ctx,'string','pillar',plum,u,h-.1,z,.054,.22,.054);
      part(ctx,'glow','ball',i%4?'#ff8152':'#ffe57b',u,h-.35,z,.18,.24,.18,'light');
      part(ctx,'glow','halo','#ff6919',u,h-.35,z+.05,1.57,1.57,1,'halo');
    }
  },
  lilyPool(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    part(ctx,'water','disc','#228b94',x,y+.045,z,2.94,.07,1.94,'lake');
    for(let i=0;i<29;i++){
      const a=i*6.283/29;
      part(ctx,'rocks','lump',i%3?'#889396':'#b5bd80',x+2.91*Math.cos(a),y+.09,z+1.91*Math.sin(a),.43,.24,.33,'stone',-a);
    }
    for(let i=0;i<11;i++){
      const u=x+2.14*Math.sin(i*2.4),v=z+1.19*Math.cos(i*2.4);
      part(ctx,'pads','disc','#65cc59',u,y+.11,v,.33,.05,.28);
      if(i%2)for(let j=0;j<6;j++)part(ctx,'flowers','ball','#ff82bd',u+.11*Math.sin(j*1.047),y+.21,v+.11*Math.cos(j*1.047),.079,.15,.071,'stone',j*1.047,0,.55);
    }
    for(let i=-1;i<=1;i++)part(ctx,'ripples','ball','#afffff',x+i*.36,y+.11,z+i*.35,.52,.012,.042,'light');
    for(const s of [-1,1])ctx.circles.push({x:x+s*1.03,z,r:2.14});
  },
  haystack(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const [u,h] of [[-.67,.48],[.67,.48],[0,1.44]]){
      part(ctx,'hay','block','#fab532',x+u,y+h,z,1.29,.94,1.16,'edged');
      for(const s of [-1,1])part(ctx,'twine','block','#a45739',x+u+s*.37,y+h,z,.09,.99,1.22);
      for(let i=-2;i<=2;i++)part(ctx,'hay','block','#ffe077',x+u,y+h+i*.144,z+.59,.57,.042,.04,'stone',0,.06*i);
    }
    ctx.boxes.push({x0:x-1.34,x1:x+1.34,z0:z-.62,z1:z+.62});
  },
  petalBank(ctx,{x,z}){
    for(let i=0;i<33;i++){
      const u=x+Math.sin(i*2.4)*Math.sqrt(i)*.64,v=z+Math.cos(i*2.4)*1.3;
      const y=ctx.heightAt(u,v);
      part(ctx,'leaves','lump','#529751',u,y+.08,v,.36,.21,.27);
      for(let j=0;j<3;j++)part(ctx,'petals','lump',['#ffe27e','#ff769d','#ebe2ff'][i%3],
        u+.1*Math.sin(j*2.094),y+.3,v+.1*Math.cos(j*2.094),.13,.1,.12);
    }
  },
  orchardWall(ctx,{x,z,vertical=false,trim=0}){
    const y=ctx.heightAt(x,z);
    function block(u,h,w,b,d,col){
      // Stop masonry at the turret drum, including the coping stones.
      if(trim){
        const cut=Math.max(0,trim*u+w/2-.77);
        if(cut>=w)return;
        w-=cut;
        u-=trim*cut/2;
      }
      part(ctx,col===roof?'trim':'stone','block',col,x+(vertical?0:u),y+h,z+(vertical?u:0),vertical?d:w,b,vertical?w:d);
    }
    block(0,.85,4,1.8,.8,plum);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)
      block(i-1.5,.29+j*.57,.973,.54,.86,['#98788b','#bd9192','#d9ac99'][(i+j)%3]);
    block(0,1.8,4,.18,1.03,roof);
    for(const u of [-1.5,.5])block(u,2.12,.94,.48,.84,'#edbc9b');
    const half=trim?1.385:2;
    if(vertical)z-=trim*.615;else x-=trim*.615;
    const a=vertical?.5:half,b=vertical?half:.5;
    ctx.boxes.push({x0:x-a,x1:x+a,z0:z-b,z1:z+b});
  },
  bellTurret(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const [h,r,b,c] of [[1.4,1.24,2.9,'#bc827e'],[.3,1.32,.5,plum],[2.8,1.37,.38,plum],[3.45,.95,1,'#ffdb76'],[4,1.33,.24,gold]])
      part(ctx,c==='#ffdb76'?'bell':'stone','pillar',c,x,y+h,z,r,b,r,c==='#ffdb76'?'light':'edged');
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      part(ctx,'stone','block',plum,x+Math.cos(a),y+3.5,z+Math.sin(a),.16,1,.16);
    }
    for(let i=0;i<3;i++)part(ctx,'roof','cone',i===1?'#36bfbe':roof,x,y+4.6+i*.48,z,1.68-i*.45,1.35,1.68-i*.45,'edged');
    part(ctx,'finial','point',gold,x,y+6.4,z,.27,.56,.27,'light');
    ctx.circles.push({x,z,r:1.3});
  },
  strawTarget(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    part(ctx,'post','pillar',plum,x,y+.8,z,.17,1.6,.17);
    for(let i=0;i<4;i++)part(ctx,i%2?'red':'rings','disc',[plum,'#f95a43','#fff2bf','#dc3542'][i],x,y+1.48,z+i*.06,.84-i*.21,.28,.84-i*.21,'stone',0,0,Math.PI/2);
    ctx.boxes.push({x0:x-.82,x1:x+.82,z0:z-.2,z1:z+.3});
  },
  penBunny(ctx,{x,z}){
    const y=ctx.heightAt(x,z),fur='#fff0cd';
    part(ctx,'fur','ball',fur,x,y+.29,z,.34,.32,.45,'edged');
    part(ctx,'fur','ball',fur,x,y+.54,z+.24,.33,.28,.29,'edged');
    for(const s of [-1,1]){
      part(ctx,'fur','ball',fur,x+s*.17,y+.92,z+.2,.115,.36,.1,'edged',0,-s*.21);
      part(ctx,'ears','ball','#ff9b97',x+s*.17,y+.93,z+.27,.065,.26,.05,'stone',0,-s*.21);
      part(ctx,'eyes','ball',plum,x+s*.14,y+.57,z+.49,.046,.067,.04);
    }
    ctx.circles.push({x,z,r:.35});
  },
  villageLife(ctx,p){
    ORCHARD_KIT.swallows(ctx,p);
    ORCHARD_KIT.butterflies(ctx,p);
    ORCHARD_KIT.chimneySmoke(ctx,p);
  },
  swallows(ctx,p){ flock(ctx,p,0,4); },
  butterflies(ctx,p){ flock(ctx,p,4,10); },
  chimneySmoke(ctx,{x,z,colors}){
    const group=new T.Group();
    group.position.set(x,ctx.heightAt(x,z),z);
    ctx.scene.add(group);
    const materials={};
    const smoke=Array.from({length:6},(_,i)=>{
      const name=i%2?'wisps':'smoke';
      const puff=new T.Sprite(materials[name]??=new T.SpriteMaterial({map:paints.halo.map,
        color:colors?.[name]||colors?.all||'#ffe5d4',opacity:.36,depthWrite:false}));
      puff.userData.part=name;
      group.add(puff);
      return puff;
    });
    const tick=t=>smoke.forEach((o,i)=>{
      const u=(t*.34+i/6)%1;
      o.position.set(u*1.4,3.7+u*3,0);
      o.scale.setScalar(2.6*Math.sin(Math.PI*u));
    });
    ctx.handles['smoke'+group.id]=tick;
    tick(0);
  }
};

const wingShape=new T.ConeGeometry(.13,.41,3);
const wingPaint=new T.MeshBasicMaterial();
function flock(ctx,{x,z},start,count){
  const wing=new T.Object3D(),ground=ctx.heightAt(x,z);
  for(let parity=0;parity<2;parity++){
    const wings=new T.InstancedMesh(wingShape,wingPaint,count);
    wings.position.set(x,ground,z);
    wings.userData.part=parity?'flockB':'flockA';
    wings.instanceMatrix.setUsage(T.DynamicDrawUsage);
    wings.boundingSphere=new T.Sphere(new T.Vector3(-2,3.5,3),12);
    for(let j=0;j<count;j++)wings.setColorAt(j,new T.Color(start===0?plum:parity?'#ff4ea0':'#fff551'));
    ctx.scene.add(wings);
    const tick=t=>{
      for(let n=0;n<count/2;n++){
        const i=start+2*n+parity;
        const a=t*.64+i*3.7,k=i<4?1.2:.55,flap=1.57+Math.sin(12*t+i)*.85;
        const u=Math.sin(a)*(i<4?8:3)+i%5-4,h=(i<4?6:1.1)+.41*Math.sin(3*a),v=Math.cos(a)*2+2+i%3;
        wing.scale.setScalar(k);
        for(let j=0;j<2;j++){
          const side=j*2-1;
          wing.position.set(u+side*.15*k,h,v);
          wing.rotation.z=-side*flap;
          wing.updateMatrix();
          wings.setMatrixAt(2*n+j,wing.matrix);
        }
      }
      wings.instanceMatrix.needsUpdate=true;
    };
    ctx.handles['wings'+wings.id]=tick;
    tick(0);
  }
}
