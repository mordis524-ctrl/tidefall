// DEMO: the waterfall in the west of the Vale and the short cave behind it. Ground and numbers, pure (looks: js/demo/places/fall.js, cave.js).
// The cave is a pocket of its own far south of the round Vale. Its floor goes down with real heights, like Lookout Hill (js/demo/places/hills.js).
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return [Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t];};
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;}return c;};

// ---- the waterfall ----
export const FALL={lip:[-115.6,12.7],top:9.6,wide:6.6,mouth:[-115.6,12.7],out:[-108.8,14.8],   // out = where you land when you come back
  ledge:[[-105.5,15.2],[-109.4,14.6],[-112.5,14.15],[-116.6,14]],half:1.35};
export const CLIFF=[[-107.6,13],[-107.4,7],[-111,.5],[-119,-3],[-130,-2],[-138,6],[-140,19],[-135,28.5],[-127,29],[-122.2,25.5],[-120.8,20],[-120.4,15.4],[-119.6,12.8],[-113,12.4]];
export const POOL={at:[-115.4,16.4],rx:5.1,rz:3.5};
export const FALL_BOX=[-144,-8,-100,34];
const onLedge=(x,z)=>{for(let i=1;i<FALL.ledge.length;i++)if(seg(x,z,FALL.ledge[i-1],FALL.ledge[i])[0]<FALL.half)return true;return Math.hypot(x-FALL.mouth[0],z-FALL.mouth[1])<1.9;};
const inPool=(x,z)=>((x-POOL.at[0])/POOL.rx)**2+((z-POOL.at[1])/POOL.rz)**2<1;
export const inCliff=(x,z)=>inPoly(x,z,CLIFF);

// ---- the cave: a way with a height and a half width, and round rooms on it ----
export const CAVE_BOX=[32,160,120,286];                // x0, z0, x1, z1
export const DEEP=-14;                                 // height of the shore and the lake
export const WAY=[                                     // x, z, height, half width
  [45,277,0,1.7],[45.5,270,-.5,1.5],[49.5,264,-1.2,1.45],[56,262.5,-2,1.45],[62,265,-2.8,1.45],[68,261.5,-3.6,1.5],[70.5,254,-4.3,2.2],
  [69.5,246,-5,3],[63,240.5,-5.8,1.6],[56.5,238,-6.4,1.9],[53,233.5,-6.8,1.8],[56,228,-7.2,1.5],[62.5,226,-7.4,1.6],[70,226.5,-7.6,1.7],[76.5,224,-7.9,1.6]];
export const ROOMS=[{at:[70,247.5],r:6.2,h:-4.8,id:'fight'},{at:[54.6,235.6],r:3.6,h:-6.7,id:'gap'}];
export const STONES=[[58.4,227.1],[60.6,226],[62.8,226.7],[65,225.7],[67.1,226.8],[69.2,226],[71.4,226.6]];   // stepping stones, each with its own note
export const BROOK2={from:56.8,to:72.7};               // between these x the way is water with stones in it
export const SLIDE=[[77.5,223,-8],[82,217.5,-9.4],[82.5,211.5,-11.4],[78,207,-13.2],[74.5,204.5,DEEP]];
export const LAKE={at:[76,184],rx:33,rz:18.5};         // the water. The shore lies along its south side
export const SHORE=[[50,201.5],[58,204.8],[67,206.2],[76,206.6],[86,206],[96,203.6],[104,199]];
export const SHORE_HALF=3.4;
export const JETTY=[[62,204],[63.4,196.2]];              // a root you can walk out on
export const LOOK={at:[74.5,201],r:8};                   // where the big picture opens the first time
export const COOK_SPOT={at:[95.4,205.6],face:-.55};    // the Cook hides here, beside a small fire
export const CAVE_START=[45,275.6],CAVE_BACK=[45,279.2],CAVE_OUT=[105,197.8];   // where you arrive, the way back, the quick way out
export const GAP={at:[52,235.4],down:[41.5,229]};      // stand here and look down there
export const FIGHT={at:[70,247.5],wake:9.5,reach:8.2,foes:['skeleton','crab','crab','skeleton','archer'],tier:2};
export const FALL_SITE={id:'fall',name:'Behind the Falling Water',at:FALL.mouth,line:'Every waterfall should have a cave behind it. This one does.',gift:{gold:[30,45],potions:1}};
export const LAKE_SITE={id:'lake',name:'The Tree in the Lake',at:FALL.mouth,line:'Up there it hangs. Down there it stands. The lake has the better version.',gift:{gold:[70,100],stones:2}};

const near=(b,x,z)=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3];
export const inCave=(x,z)=>near(CAVE_BOX,x,z);
// Where the floor is: [meters to its edge (below 0 = on it), height]
export function caveFloor(x,z,root=true){              // root = with the root you can walk out on (not part of the ground)
  let d=1e9,h=0,w=0;const take=(e,y)=>{d=Math.min(d,e);const k=Math.exp(-3*e);h+=y*k;w+=k;};   // where two parts meet their heights melt together
  for(let i=1;i<WAY.length;i++){const a=WAY[i-1],b=WAY[i],[q,t]=seg(x,z,a,b);take(q-(a[3]+(b[3]-a[3])*t),a[2]+(b[2]-a[2])*t);}
  for(const r of ROOMS)take(Math.hypot(x-r.at[0],z-r.at[1])-r.r,r.h);
  for(let i=1;i<SLIDE.length;i++){const a=SLIDE[i-1],b=SLIDE[i],[q,t]=seg(x,z,a,b);take(q-1.7,a[2]+(b[2]-a[2])*t);}
  for(let i=1;i<SHORE.length;i++)take(seg(x,z,SHORE[i-1],SHORE[i])[0]-SHORE_HALF,DEEP);
  if(root)take(seg(x,z,...JETTY)[0]-1.15,DEEP);
  return [d,w>1e-30?h/w:z<215?DEEP:0];
}
export const inLake=(x,z,m=0)=>((x-LAKE.at[0])/(LAKE.rx+m))**2+((z-LAKE.at[1])/(LAKE.rz+m))**2<1;
const slide=(x,z)=>{let d=1e9;for(let i=1;i<SLIDE.length;i++)d=Math.min(d,seg(x,z,SLIDE[i-1],SLIDE[i])[0]);return d;};
export const onSlide=(x,z)=>slide(x,z)<1.7&&z<221.8&&z>205.8;

export const play={sliding:false};                     // set by js/demo/places/cave.js while the hero goes down the slide
// may somebody stand there? undefined = the Vale decides
export function caveStand(x,z){
  if(near(CAVE_BOX,x,z)){
    if(x>BROOK2.from&&x<BROOK2.to&&z>222&&z<231)return STONES.some(([a,b])=>Math.hypot(a-x,b-z)<1.5);
    if(onSlide(x,z))return play.sliding;                 // one way only
    return caveFloor(x,z)[0]<-.35;
  }
  if(near(FALL_BOX,x,z)){if(onLedge(x,z))return true;if(inCliff(x,z)||inPool(x,z))return false;}
  return undefined;
}
const clear=[];for(let x=-140;x<=-104;x+=4.5)for(let z=-4;z<=31;z+=4.5)if(inCliff(x,z)||inCliff(x+2,z+2)||inCliff(x-2,z-2))clear.push([x,z]);
clear.push([-105,15],[-101.5,14.5],[-109,17],[-112,28],[-108,26]);
export const CAVE_GROUND={clear,inside:(x,z)=>caveStand(x,z)===true,stand:caveStand};
