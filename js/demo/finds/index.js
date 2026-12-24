// DEMO: things to find in the Vale (data: js/data/demo/finds.js, one file per find in this folder).
// A find file exports  make(env,site) -> { root, update(t,dt,{found,d}) -> true the moment it is found, dispose() }   d = meters to the hero
export function createFinds(){return {update(){},reset(){},pins:()=>[]};}
