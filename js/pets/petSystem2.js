import {PETS,PET_RULES as rules} from '../data/pets.js';
import {stepPet} from './petSystem.js';
import {buildPetModel} from './petModels.js';

// Drop-in controller. Utility pets follow until role callbacks are available.
export function createPetSystem({scene,getPlayer,getEnemies,damageEnemy,groundY=()=>0}){
  let model,state,t=0;
  function despawn(){
    if(!model)return;
    scene.remove(model);
    model.userData.dispose();
    model=state=null;
  }
  function spawnPet(id,level=1,form='hatchling',colors){
    const next=buildPetModel(id,form,colors);
    despawn();
    const p=getPlayer().position;
    state={def:PETS[id],level:Math.min(rules.levelCap,Math.max(1,Math.floor(level))),
      x:p.x-rules.follow,z:p.z,yaw:0,cooldown:0,flash:0};
    model=next;
    model.position.set(state.x,groundY(state.x,state.z),state.z);
    scene.add(model);
    return model;
  }
  function update(dt){
    if(!model)return;
    t+=dt;
    const attacks=state.def.active.effect==='damage';
    stepPet(state,dt,getPlayer().position,attacks?getEnemies():[],damageEnemy);
    const {x,z,yaw,moving,flash}=state;
    const hop=moving?rules.hopHeight*Math.abs(Math.sin(t*rules.hopRate)):0;
    model.position.set(x,groundY(x,z)+hop,z);
    model.rotation.y=yaw;
    model.rotation.x=.32*flash/rules.flash;
    model.userData.idle(t);
  }
  return {spawnPet,update,despawn};
}
