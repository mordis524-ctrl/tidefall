// The rock of the Dandledown, one paint for the cliffs you walk under and the mountains far away: broad layers of rose, coral, peach and cream, each a soft ledge
// with a lit upper edge and a shaded foot, hewn into blocks and smaller cuts that catch the light on top. Needs the picture `grain` (js/land/bloom/ground.js: green = blots, blue = brush) and the colors.
import * as THREE from 'three';
export const rockColors = land => Object.fromEntries(Object.entries(land.cliffs).map(([k, v]) => ['c_' + k, { value: new THREE.Color(v) }]));
export const ROCK = `
float tfH(float n){ return fract(sin(n*78.233+3.1)*43758.5453); }
vec3 tfTone(float h){ return h<.24?c_low:h<.58?c_body:h<.86?c_light:c_band; }
vec2 tfP2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
vec4 tfHewn(vec2 p){ vec2 i=floor(p),f=fract(p),b=vec2(0.),id=vec2(0.); float m=8.,n=8.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),r=g+.08+.84*tfP2(i+g)-f; float d=dot(r,r); if(d<m){ n=m; m=d; b=r; id=i+g; } else if(d<n) n=d; } return vec4(b,tfP2(id+3.7).x,sqrt(n)-sqrt(m)); }      // one face of the stone: where in it, its own dice, how near its edge
vec3 tfRock(vec3 at,vec3 up,float s){
  vec2 face=abs(up.xz); face/=max(.001,face.x+face.y); float al=mix(at.x,at.z,smoothstep(.42,.58,face.x)); vec3 q=at/s; float u=al/s;
  float b2=texture2D(grain,vec2(u,q.y*1.1)*.17).g,b3=texture2D(grain,vec2(u*.021,q.y*.05)).g,b1=texture2D(grain,vec2(u,q.y)*.37).g;
  float y=q.y+1.4*sin(q.x*.035+q.z*.027)+.30*sin(q.x*.21-q.z*.17+1.3),L=y*.30+.26*sin(y*.31)+.22*(b2-.5)+.8*(b3-.5),id=floor(L),f=fract(L),h=tfH(id);
  vec3 c=mix(tfTone(h),tfTone(tfH(id+1.)),smoothstep(.90,1.,f)); c=mix(c,c_body,.22);
  float far=smoothstep(.12,.7,fwidth(u)); vec4 A=tfHewn(vec2(u*.36+id*3.3,y*.62+.25*sin(u*.6))),B=tfHewn(vec2(u*1.05,y*1.55)+7.);                                  // big blocks, and smaller cuts in them
  float big=.90+.20*A.z-.20*A.y,small=mix(.95+.12*B.z-.12*B.y,1.,far); c*=big*small; c*=1.-.26*(1.-smoothstep(.0,.075+far*.1,A.w))*(1.-far*.6); c*=1.-.12*(1.-smoothstep(.0,.07,B.w))*(1.-far);
  c+=c_band*.10*smoothstep(.05,.45,-A.y)*smoothstep(.06,.2,A.w);
  c*=mix(.70,1.04,smoothstep(0.,.26,f)); c+=c_band*.15*smoothstep(.66,.84,f)*(1.-smoothstep(.90,.99,f)); c*=.86+.30*b1;
  return mix(c,c*c_shade*1.9,.40*(1.-smoothstep(.25,.62,b3+.12*b2))); }
`;
