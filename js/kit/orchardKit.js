import * as T from 'three';
import { put, paints } from './pieces.js';

const plum='#483452', gold='#ffbf42', roof='#258ba5';
export const ORCHARD_KIT={
  orchardWall(ctx,{x,z,vertical=false}){
    const y=ctx.heightAt(x,z);
    function block(u,h,w,b,d,col){
      put(ctx,'block',col,x+(vertical?0:u),y+h,z+(vertical?u:0),vertical?d:w,b,vertical?w:d);
    }
    block(0,.85,4,1.8,.8,plum);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)
      block(i-1.5,.29+j*.57,.973,.54,.86,['#98788b','#bd9192','#d9ac99'][(i+j)%3]);
    block(0,1.8,4,.18,1.03,roof);
    for(const u of [-1.5,.5])block(u,2.12,.94,.48,.84,'#edbc9b');
    const a=vertical?.5:2,b=vertical?2:.5;
    ctx.boxes.push({x0:x-a,x1:x+a,z0:z-b,z1:z+b});
  },
  bellTurret(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const [h,r,b,c] of [[1.4,1.24,2.9,'#bc827e'],[.3,1.32,.5,plum],[2.8,1.37,.38,plum],[3.45,.95,1,'#ffdb76'],[4,1.33,.24,gold]])
      put(ctx,'pillar',c,x,y+h,z,r,b,r,c==='#ffdb76'?'light':'edged');
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      put(ctx,'block',plum,x+Math.cos(a),y+3.5,z+Math.sin(a),.16,1,.16);
    }
    for(let i=0;i<3;i++)put(ctx,'cone',i===1?'#36bfbe':roof,x,y+4.6+i*.48,z,1.68-i*.45,1.35,1.68-i*.45,'edged');
    put(ctx,'point',gold,x,y+6.4,z,.27,.56,.27,'light');
    ctx.circles.push({x,z,r:1.3});
  },
  strawTarget(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    put(ctx,'pillar',plum,x,y+.8,z,.17,1.6,.17);
    for(let i=0;i<4;i++)put(ctx,'disc',[plum,'#f95a43','#fff2bf','#dc3542'][i],x,y+1.48,z+i*.06,.84-i*.21,.28,.84-i*.21,'stone',0,0,Math.PI/2);
    ctx.boxes.push({x0:x-.82,x1:x+.82,z0:z-.2,z1:z+.3});
  },
  penBunny(ctx,{x,z}){
    const y=ctx.heightAt(x,z),fur='#fff0cd';
    put(ctx,'ball',fur,x,y+.29,z,.34,.32,.45,'edged');
    put(ctx,'ball',fur,x,y+.54,z+.24,.33,.28,.29,'edged');
    for(const s of [-1,1]){
      put(ctx,'ball',fur,x+s*.17,y+.92,z+.2,.115,.36,.1,'edged',0,-s*.21);
      put(ctx,'ball','#ff9b97',x+s*.17,y+.93,z+.27,.065,.26,.05,'stone',0,-s*.21);
      put(ctx,'ball',plum,x+s*.14,y+.57,z+.49,.046,.067,.04);
    }
    ctx.circles.push({x,z,r:.35});
  },
  villageLife(ctx,{x,z}){
    const group=new T.Group();
    group.position.set(x,ctx.heightAt(x,z),z);
    ctx.scene.add(group);
    // One moving batch for the whole flock. Its flight envelope is fixed.
    const wings=new T.InstancedMesh(new T.ConeGeometry(.13,.41,3),new T.MeshBasicMaterial(),28);
    wings.instanceMatrix.setUsage(T.DynamicDrawUsage);
    wings.boundingSphere=new T.Sphere(new T.Vector3(-2,3.5,3),12);
    const wing=new T.Object3D();
    for(let i=0;i<28;i++)wings.setColorAt(i,new T.Color(i<8?plum:i%4<2?'#fff551':'#ff4ea0'));
    group.add(wings);
    const mist=new T.SpriteMaterial({map:paints.halo.map,color:'#ffe5d4',opacity:.36,depthWrite:false});
    const smoke=Array.from({length:6},()=>{const puff=new T.Sprite(mist);group.add(puff);return puff;});
    ctx.handles['villageLife'+group.id]=t=>{
      for(let i=0;i<14;i++){
        const a=t*.64+i*3.7,k=i<4?1.2:.55,flap=1.57+Math.sin(12*t+i)*.85;
        const u=Math.sin(a)*(i<4?8:3)+i%5-4,h=(i<4?6:1.1)+.41*Math.sin(3*a),v=Math.cos(a)*2+2+i%3;
        wing.scale.setScalar(k);
        for(let j=0;j<2;j++){
          const side=j*2-1;
          wing.position.set(u+side*.15*k,h,v);
          wing.rotation.z=-side*flap;
          wing.updateMatrix();
          wings.setMatrixAt(2*i+j,wing.matrix);
        }
      }
      wings.instanceMatrix.needsUpdate=true;
      smoke.forEach((o,i)=>{
        const u=(t*.34+i/6)%1;
        o.position.set(u*1.4,3.7+u*3,0);
        o.scale.setScalar(2.6*Math.sin(Math.PI*u));
      });
    };
    ctx.handles['villageLife'+group.id](0);
  }
};
