// The rock of the Dandledown, one paint for the cliffs you walk under and the mountains far away: broad layers of rose, coral, peach and cream, each a soft ledge
// with a lit upper edge and a shaded foot, broken into big blocks. Needs the picture `grain` (js/land/bloom/ground.js: green = blots, blue = brush) and the colors.
import * as THREE from 'three';
export const rockColors = land => Object.fromEntries(Object.entries(land.cliffs).map(([k, v]) => ['c_' + k, { value: new THREE.Color(v) }]));
export const ROCK = `
float tfH(float n){ return fract(sin(n*78.233+3.1)*43758.5453); }
vec3 tfTone(float h){ return h<.24?c_low:h<.58?c_body:h<.86?c_light:c_band; }
vec3 tfRock(vec3 at,vec3 up,float s){
  vec2 face=abs(up.xz); face/=max(.001,face.x+face.y); float wx=smoothstep(.35,.65,face.x),al=mix(at.x,at.z,step(.5,face.x)); vec3 q=at/s;
  float b1=mix(texture2D(grain,vec2(q.x*.075,q.y*.15)).b,texture2D(grain,vec2(q.z*.075,q.y*.15)).b,wx),b2=mix(texture2D(grain,vec2(q.x,q.y*1.2)*.13).g,texture2D(grain,vec2(q.z,q.y*1.2)*.13).g,wx),b3=mix(texture2D(grain,vec2(q.x*.021,q.y*.05)).g,texture2D(grain,vec2(q.z*.021,q.y*.05)).g,wx);
  float y=q.y+1.5*sin(q.x*.035+q.z*.027)+.35*sin(q.x*.21-q.z*.17+1.3),L=y*.27+.30*sin(y*.31)+.16*(b1-.5)+.9*(b3-.5),id=floor(L),f=fract(L),h=tfH(id);
  vec3 c=mix(tfTone(h),tfTone(tfH(id+1.)),smoothstep(.86,1.,f)); c=mix(c,c_body,.18);
  c*=mix(.74,1.05,smoothstep(0.,.30,f)); c+=c_band*.16*smoothstep(.62,.80,f)*(1.-smoothstep(.88,.98,f));
  c*=.86+.28*b1; c*=.90+.40*(b2-.5)+.1;
  float w=2.6+4.2*tfH(id+.5),sp=al/s/w+h*7.+.05*sin(y*2.1),cell=floor(sp),g=min(fract(sp),1.-fract(sp))*w,fine=1.-smoothstep(.10,.55,fwidth(al)/s);      // blocks, each a little lighter or darker
  c*=.92+.16*tfH(cell*1.7+id*4.1); c*=1.-.34*fine*(1.-smoothstep(.02,.15,g+.12*(b2-.5)))*smoothstep(.02,.2,f);
  return mix(c,c*c_shade*1.9,.42*(1.-smoothstep(.25,.62,b3+.10*b1))); }
`;
