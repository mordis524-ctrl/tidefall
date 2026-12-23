// Quick slow motion while the words of a rare event land. The world slows, never stops, and comes back to full speed.
// Alone only: with a friend, both worlds must keep the same time.
const LOW=.22,IN=.07,OUT=.22;
let t=0,hold=0;
export const slowMotion=seconds=>{t=0;hold=seconds;};
export function pace(dt,shared){
  if(!hold)return dt;
  if(shared||(t+=dt)>=hold+OUT){hold=0;return dt;}
  const k=t<IN?t/IN:t<hold?1:1-(t-hold)/OUT;
  return dt*(1-(1-LOW)*k*k*(3-2*k));
}
