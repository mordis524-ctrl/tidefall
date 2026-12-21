import * as T from 'three';
import {sculpture} from './carve.js';
import {song} from './orisonKit.js';
const p=song.colors;

// The same articulated body circles the vale, sleeps at the roost and fights.
export function bellwhale(){
  const body=sculpture((o,line)=>{
    o('puff',p.deep,0,0,.25,1.91,1.49,2.61);
    o('puff',p.belly,0,-.35,.53,1.85,1.18,2.57);
    o('puff',p.back,0,.24,.49,2,1.36,2.52);
    o('puff',p.ridge,0,.83,.2,1.66,.92,2.13);
    o('puff',p.deep,0,.09,-1.44,1.32,1.03,1.84);
    o('puff',p.back,0,.22,-1.45,1.35,1.02,1.86);
    for(const u of [-1,1]){
      // High brows, amber irises, a painted cheek curl and twin ivory whiskers.
      o('puff',p.deep,u*1.27,.56,2.02,.56,.59,.47);
      o('puff','+'+p.eye,u*1.31,.61,2.13,.47,.46,.44);
      o('puff',p.pupil,u*1.36,.68,2.32,.33,.35,.33);
      o('bud','+'+p.pearl,u*1.31,.86,2.57,.126);
      o('bud',p.coral,u*1.48,.12,2.01,.35,.13,.29);
      o('gem',p.trim,u*1.36,1.08,1.83,.76,.19,.24,0,0,u*.32);
      line(p.trim,[u*.68,-.09,2.74],[u*1.92,-.14,2.86],.066);
      line(p.trim,[u*1.92,-.14,2.86],[u*2.51,.36,2.43],.061);
      o('gem','+'+p.fin,u*2.51,.39,2.43,.13,.25,.13);
      for(let j=0;j<5;j++){
        const x=u*(1.65-j*.17),z=1-j*.72;
        o('bud',j%2?p.trim:p.fin,x,1.02,z,.32,.16,.32);
        o('bud',p.pearl,x*.77,1.33,z,.11,.09,.13);
      }
      // Coral crown with gilded branches.
      line(p.metal,[u*.65,1.21,.86],[u*1.34,2.24,.26],.17);
      line(p.trim,[u*1.34,2.24,.26],[u*1.41,2.8,-.4],.1);
      line(p.trim,[u*1.27,2.13,.32],[u*1.94,2.59,.2],.09);
      o('gem',p.coral,u*1.97,2.65,.17,.16,.44,.16,0,0,-u*.51);
    }
    o('hoop',p.trim,0,2.23,.89,.81,.81,.81,-.55);
    o('gem','+'+p.fin,0,2.21,.96,.37,.72,.37,-.55);
    for(let j=0;j<5;j++)o('gem',j%2?p.fin:p.coral,0,1.63-j*.15,-j*.62,.24,.69,.5,-.49);
    for(let i=-3;i<=3;i++)o('bud',p.deep,i*.19,-.18+.015*i*i,2.91-.017*i*i,.15,.054,.08);
  });
  const fins=[-1,1].map(u=>{
    const f=sculpture((o,line)=>{
      for(let i=0;i<5;i++){
        const l=1.86-i*.21;
        o('puff',i%2?p.ridge:p.back,u*l*.77,0,-.48*i,l,.28,.55,0,u*.23,-u*.11);
        o('gem',i%2?p.trim:p.fin,u*l*1.55,-.15,-.48*i-.29,.75,.19,.33,0,u*.38);
      }
      line(p.trim,[0,.16,.34],[u*3.39,-.19,-.19],.088);
      line(p.metal,[u*3.07,-.12,-.19],[u*3.07,-.81,-.19],.042);
      o('cap',p.trim,u*3.07,-1,-.19,.32,.49,.32);
      o('bud','+'+p.fin,u*3.07,-1.28,-.19,.12);
    });
    f.position.set(u*1.34,.12,.52);body.add(f);return f;
  });
  const tail=sculpture(o=>{
    o('puff',p.ridge,0,.16,-.72,.79,.74,1.35,-.25);
    for(const u of [-1,1]){
      o('puff',p.fin,u*.97,.64,-1.81,1.43,.34,.59,0,u*.47);
      o('gem',p.back,u*1.13,.82,-1.74,1.12,.33,.47,0,u*.47);
      o('gem',p.trim,u*2.09,.78,-2.35,.57,.17,.26,0,u*.52);
    }
  });
  tail.position.z=-2.42;body.add(tail);
  function move(t,low,casting){
    body.position.y=(low?1.39:2.31)+.24*Math.sin(t*2.21);
    body.rotation.x=(casting?-.19:0)+.061*Math.sin(t*2.3);
    body.rotation.z=.056*Math.sin(t*1.6);
    tail.rotation.y=.37*Math.sin(t*2.5);tail.rotation.x=.23*Math.sin(t*3.3);
    fins.forEach((f,i)=>{f.rotation.z=(i?1:-1)*(.37*Math.sin(t*3)+(casting?.45:0));});
  }
  return {body,move};
}
