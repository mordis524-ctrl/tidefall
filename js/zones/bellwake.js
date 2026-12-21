// All positions are x,z. North is up. The shallows are wadeable up to the white surf.
export const radius=132, grotto=[-202,0], den=[0,-104], landing=[0,104];
export function inside(x,z){
  return Math.hypot(x-grotto[0],z)<17 || Math.hypot(x,z)<radius+3*Math.sin(x*.09)*Math.cos(z*.12);
}
export const vale={id:'bellwake',name:'Bellwake Vale',shape:'bellwake',openVale:inside,
  size:radius,playerStart:landing,bossSpawn:den,boss:'orison',enemySpawns:[],pieces:[]};

export const posts=[
  [0,104,'Petal Ferry'],[0,0,'Threewinds'],[-86,42,'Cider Hill'],[86,42,'Saffron Mill'],
  [-86,-53,'Whisper Shell'],[86,-53,'Jellyfish Strand'],[0,-78,'The High Roost']
];
// Quadratic trails and their control points. The brook branches east into a pearl lagoon.
export const roads=[
  [0,104,-19,58,0,0], [0,104,-66,93,-86,42],[0,104,66,93,86,42],
  [-86,42,-47,-1,0,0],[86,42,47,-1,0,0],[-86,42,-113,-8,-86,-53],
  [86,42,113,-8,86,-53],[-86,-53,-26,-49,0,0],[86,-53,26,-49,0,0],
  [-86,-53,-55,-91,0,-78],[86,-53,55,-91,0,-78],[0,0,17,-43,0,-78],
  [0,-78,0,-88,0,-104]
];
export const brook=[[-151,5,-63,47,-23,24],[-23,24,26,-6,47,-12],[47,-12,104,-27,144,10]];
export function along([x,z,c,d,u,v],t){
  const s=1-t;return [s*s*x+2*t*s*c+t*t*u,s*s*z+2*t*s*d+t*t*v];
}
export const dist=(x,z,[a,b])=>Math.hypot(x-a,z-b);
export function region(x,z){
  if(x<-154)return 'hollow';
  if(z<-70&&Math.abs(x)<45)return 'crown';
  if(z<-10&&x<-26)return 'hollow';
  if(z<0&&x>28)return 'reef';
  if(x>28)return 'honey';
  return 'orchard';
}
export const regions={
  // turf, shade, sunlit grass, canopy depths to highlights, wildflowers
  orchard:['#73b976','#399382','#b0d86e','#803d70','#df5989','#ff96ad','#ffdcbb','#fff0bc'],
  honey:['#acbd5b','#649655','#e2d565','#a54447','#ec7433','#ffb730','#fff279','#ff703e'],
  reef:['#5ac1aa','#398da1','#7edbc4','#414b98','#785aca','#ca8bef','#ffc7ee','#ffcb61'],
  hollow:['#6895ad','#5166a3','#80c4ba','#27568b','#1797b1','#43dcca','#caf7b3','#ffa2d6'],
  crown:['#89a3c3','#666bac','#a4cfcb','#774990','#ce6bba','#ffb6de','#fff0df','#fff591']
};
export const paint={
  bark:'#63384b',grain:'#9e5351',cut:'#efae6e',shadow:'#372552',ink:'#34243d',
  stone:'#656085',slate:'#9389ac',chalk:'#f7d9b5',sun:'#ffde77',gold:'#d9812f',
  light:'#fff6bc',sea:'#2784a3',pool:'#26b7c2',shallows:'#63e5d5',foam:'#d0fff1',
  moss:'#387868',reed:'#77bf60',wood:'#b3583f',roof:'#256778',tile:'#3ca9a3',
  road:'#e8b87a',rut:'#c88957',dust:'#ffd996',rose:'#fa6679',aqua:'#62fff3',violet:'#aa88fc',
  glow:'#ffac42',glass:'#4dd7dd',paper:'#ffe7be',mist:'#f7baaa',danger:'#ff334f',edge:'#fff199'
};
export function stream(seed){
  let n=seed|0;return ()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296;
}
