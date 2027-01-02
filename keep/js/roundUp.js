export const roundUp=v=>Math.ceil(v-1e-6);export const healOf=(v,hp,max)=>Math.max(0,Math.min(roundUp(max-hp),roundUp(v)));
