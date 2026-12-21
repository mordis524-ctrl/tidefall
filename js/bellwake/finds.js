import {finds,pads} from '../data/valeFinds.js';
import {dist} from '../zones/bellwake.js';
import {makeFind} from './findLooks.js';

export function discoveries({scene,player,toast,banner,sfx,reward},state,build=makeFind){
  const live=new Map(),found=state.finds=new Set();
  let hint=null,step=0,previous=-1,still=0,anchor=null,north=false;
  function reset(){
    if(state.won)found.clear();
    hint=null;step=still=0;previous=-1;anchor=null;north=false;
  }
  function solve(id,x,z,d,dt){
    if(id==='steps'){
      const i=pads.findIndex(a=>dist(x,z,a)<1.1);
      if(i!==previous&&i!==-1){
        step=i===step?step+1:i===0?1:0;
        sfx(step?'coin':'telegraph');
        if(step<3)toast(step?'Honeycomb · '+step+' of 3':'Start again at one light');
      }
      previous=i;return step===3;
    }
    if(id==='lotus'){
      if(d>1.18){still=0;anchor=null;return false;}
      if(!anchor||dist(x,z,anchor)>.12){still=0;anchor=[x,z];}
      still+=dt;return still>=2;
    }
    if(id==='arch'){
      if(z<-.95&&Math.abs(x)<1.5)north=true;
      if(Math.abs(x)>1.7)north=false;
      return north&&z>.85;
    }
    return d<(id==='foxes'?.93:2.35);
  }
  function update(t,dt){
    const {x,z}=player.position;
    for(const site of finds){
      const {id,at}=site,d=dist(x,z,at);
      let m=live.get(id);
      if(d>33&&m){m.dispose();live.delete(id);}
      if(d>6&&hint===id){hint=null;step=still=0;previous=-1;anchor=null;north=false;}
      if(d>30)continue;
      if(!m){m=build(site);live.set(id,m);scene.add(m.root);}
      m.update(t,found.has(id),id==='lotus'?still:step);
      if(found.has(id)||d>5.6)continue;
      if(site.hint&&hint!==id){hint=id;toast(site.hint);}
      if(!solve(id,x-at[0],z-at[1],d,dt))continue;
      found.add(id);banner(site.name);toast(site.line);sfx('reveal3');
      if(site.gift)reward(site.gift,x,z);
    }
  }
  return {update,reset};
}
