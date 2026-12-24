// DEMO: the way on foot from one spot to another, for the lights on the ground and for walking up to somebody. A coarse grid over what is
// walkable and free of colliders, searched when asked, at most twice a second; the answer is kept in between.
export function createWays({walkable,circles,step=1.5}){
  const free=(x,z,r=.55)=>{if(!walkable(x,z))return false;for(const c of circles)if((c.x-x)**2+(c.z-z)**2<(c.r+r)**2)return false;return true;};
  const clear=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=.5;d<l-.4;d+=.5)if(!free(a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,.47))return false;return true;};
  function find(a,b){
    if(clear(a,b))return [a,b];
    const K=(i,j)=>i*4096+j,o=[a[0],a[1]],I=(x,z)=>[Math.round((x-o[0])/step)+2048,Math.round((z-o[1])/step)+2048],P=(i,j)=>[(i-2048)*step+o[0],(j-2048)*step+o[1]];
    const s=I(...a),g=I(...b),open=[[0,...s]],from=new Map([[K(...s),-1]]),cost=new Map([[K(...s),0]]),done=new Set(),h=(i,j)=>Math.hypot(i-g[0],j-g[1]);let best=s,bh=h(...s),n=0;
    const push=x=>{open.push(x);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p;}};
    const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let m=i;for(const c of [2*i+1,2*i+2])if(c<open.length&&open[c][0]<open[m][0])m=c;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m;}}return t;};
    while(open.length&&n++<9000){const [,i,j]=pop(),k=K(i,j);if(done.has(k))continue;done.add(k);const hh=h(i,j);if(hh<bh){bh=hh;best=[i,j];}if(hh<1.5)break;
      for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const q=K(i+u,j+v);if(done.has(q))continue;const [x,z]=P(i+u,j+v);if(!free(x,z))continue;const c=cost.get(k)+Math.hypot(u,v);if(c<(cost.get(q)??1e9)){cost.set(q,c);from.set(q,k);push([c+h(i+u,j+v),i+u,j+v]);}}}
    const out=[];for(let k=K(...best);k!==-1;k=from.get(k))out.unshift(P(Math.floor(k/4096),k%4096));
    out[0]=a;if(bh<3)out.push(b);
    const way=[out[0]];for(let i=1;i<out.length;i++)if(i===out.length-1||!clear(way.at(-1),out[i+1]))way.push(out[i]);   // straight where he can see the next corner
    return way;
  }
  const kept=new Map();
  // who = whose question it is: each one keeps his last answer for half a second, or until the goal moves
  function ask(who,a,b,t=performance.now()){const k=kept.get(who);if(k&&t-k.t<600&&Math.hypot(k.b[0]-b[0],k.b[1]-b[1])<.6){const w=k.way;let i=1;while(i<w.length-1&&Math.hypot(w[i][0]-a[0],w[i][1]-a[1])<1.6)i++;return [a,...w.slice(i)];}
    const way=find(a,b);kept.set(who,{t,b:[...b],way});return way;}
  return {find,ask,free,clear};
}
