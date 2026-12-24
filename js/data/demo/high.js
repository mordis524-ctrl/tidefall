// DEMO: the high place at the south edge of Bellwake Vale: Lookout Hill. Ground and numbers, pure (looks: js/demo/places/high.js).
// The rules stay flat (x, z). highAt(x, z) = how high the ground is DRAWN there (js/land/lift.js raises everybody while a frame is drawn).
// The way up starts at the road, goes round the west side and climbs the south face in three long turns, so the Vale stays hidden
// behind the hill until the last step.
const WAY=[                                          // x, z, height
  [38,94,0],[43.5,101,.3],[45.5,111,2],[48,122,4.2],[56,131,5.8],[70,135,7.4],[86,135.5,9],[100,132,10.6],
  [106,124.5,12],[99.5,118.8,13.4],[86,121.5,15.2],[72,123,17.2],[60,120.5,19],[54.5,114,20.4],
  [61,109.4,21.8],[74,112,23.6],[87,111,25.2],[96.5,107.5,26.4],[95.5,101.5,27.4],[86,101.3,28.4],[76,102,29]];
export const TOP={x:71,z:102.2,rx:9.6,rz:4.7,h:29};  // the flat top
export const HALF=2.35;                              // half the width of the way
const FOOT=[[40.5,103],[42,113],[44.5,124],[53,135.5],[69,140],[87,140.5],[103,137],[112,126],[108,113],[103.5,102],[97,94.5],[84,92],[72,92.2],[61,93.5],[53,96.5],[48.5,101]];
export const HIGH_BOX=[32,84,120,148];               // x0, z0, x1, z1: outside it the ground is flat
export const HIGH_SPOT={at:[63.6,100.2],face:2.5};   // the Lookout sits here, on the bench, looking out over the Vale (face as in rotation.y)
export const EDGE={at:[71.5,99.4],r:2.1};            // step here for the view
export const HIGH_SITE={id:'high',name:'The Whole Vale',at:[76.4,98.9],
  line:'Somebody left the telescope pointed at the best picnic spot. And a few coins, for the view.',gift:{gold:[60,90],stones:1}};
export const HIGH_START=[41,97];                     // where the way leaves the road

function smooth(P,step){                             // a soft curve through the points (Catmull-Rom), a dot every `step` meters
  const out=[];
  for(let i=0;i<P.length-1;i++){
    const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
    for(let k=0;k<n;k++){const t=k/n;out.push(b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)));}
  }
  out.push(P.at(-1));return out;
}
export const way=smooth(WAY,.8);
const foot=smooth([...FOOT,FOOT[0]],1.6),shape=foot.map(p=>[p[0],p[1]]);
export {shape};
const inTop=(x,z,m=0)=>((x-TOP.x)/(TOP.rx+m))**2+((z-TOP.z)/(TOP.rz+m))**2<1;
function within(x,z){let c=false;for(let i=0,j=shape.length-1;i<shape.length;j=i++){const [a,b]=shape[i],[u,v]=shape[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;}return c;}
export function onWay(x,z){                          // meters to the middle of the way, and its height there
  let d=1e9,h=0;for(const p of way){const q=(p[0]-x)**2+(p[1]-z)**2;if(q<d){d=q;h=p[2];}}
  return {d:Math.sqrt(d),h};
}
export const footDist=(x,z)=>{let d=1e9;for(const [a,b] of shape)d=Math.min(d,(a-x)**2+(b-z)**2);return Math.sqrt(d);};
const near=(x,z)=>x>HIGH_BOX[0]&&x<HIGH_BOX[2]&&z>HIGH_BOX[1]&&z<HIGH_BOX[3];
export const onHill=(x,z)=>near(x,z)&&within(x,z);
// may somebody stand there? undefined = not on the hill, the Vale's own rules
export function highStand(x,z){
  if(!near(x,z))return undefined;
  const {d}=onWay(x,z);
  if(d<HALF||inTop(x,z,-.7))return !SOLID.some(([a,b,r])=>(a-x)**2+(b-z)**2<r*r);
  return within(x,z)?false:undefined;
}
// telescope, bench, lantern, the old tree: x, z, radius
export const SOLID=[[76.4,97.9,.7],[63.2,99.3,.95],[79.3,99.9,.55],[60.2,103.4,1.5]];

// The height of any spot: every dot of the way, the top and the foot of the hill pull at it, the nearest ones hardest.
const pulls=[...way.filter((p,i)=>i%2===0).map(p=>[p[0],p[1],p[2],1]),
  ...Array.from({length:64},(_,i)=>{const a=i*Math.PI/32;return [TOP.x+Math.cos(a)*TOP.rx*.94,TOP.z+Math.sin(a)*TOP.rz*.94,TOP.h,1];}),
  ...foot.filter((p,i)=>i%2===0).map(([x,z])=>[x,z,-.5,.8])];
export function highAt(x,z){
  if(!near(x,z))return 0;
  const {d,h}=onWay(x,z);if(!within(x,z))return d<HALF+1.6?h+.045:-.4;
  if(inTop(x,z))return TOP.h;
  let a=0,w=0;for(const [u,v,y,k] of pulls){const q=(u-x)**2+(v-z)**2+.05,m=k/(q*q*Math.sqrt(q));a+=y*m;w+=m;}
  let y=a/w;
  y+=(Math.sin(x*.9+z*.35)*Math.cos(z*.8-x*.2)*.7)*Math.min(1,Math.max(0,d-HALF)/3)*Math.min(1,y/4);
  const k=Math.min(1,Math.max(0,(HALF+.9-d)/.9));return y+(h-y)*k*k*(3-2*k);
}
const clear=[];for(let x=38;x<=112;x+=4.5)for(let z=90;z<=134;z+=4.5)if(within(x,z)||onWay(x,z).d<5)clear.push([x,z]);
clear.push([70,90.5],[78,90],[86,89.5],[62,91]);
export const HIGH_GROUND={clear,inside:(x,z)=>highStand(x,z)===true,stand:highStand};
