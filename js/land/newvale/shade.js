// THE NEW BELLWAKE VALE: the shadows of the clouds, traveling over the whole land, broad cool and warm patches, and the blue air over deep drops. One rule for the ground, the grass, the flowers and the rock.
// Same names as js/land/bloom/shade.js, so the Dandledown's small flowers and grass (coverNear.js) work here: a land brings its own rule as `land.shadeGLSL`.
import { GLOOM as G } from '../../data/land/newvale/colors.js';
import { ORISON as O } from '../../data/land/newvale/orison.js'; import { NEW } from '../../data/newLooks.js';
const rgb = h => { const n = parseInt(h.slice(1), 16), l = v => { v /= 255; return (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).toFixed(4); }; return `vec3(${l(n >> 16)},${l(n >> 8 & 255)},${l(n & 255)})`; };
// tfGiant = Orison's shadow (switch `newOrison`): from the point on the land straight toward the sun, up to his height, and is that under him? His body dark, the built wing nearly as dark, the real one lets warm light through.
// Two ovals and two bows worked out in the shader: no picture is read, and far from him it costs one comparison. q = sideways and forward on him, in his own size
const GIANT = `
uniform vec4 shO,shOd; uniform float shOk;
vec3 tfGiant(vec3 at){ if(shOk<=0.) return vec3(1.); vec2 w=at.xz+shL.xz*((shO.y-at.y)/max(.2,shL.y))-shO.xz; vec2 q=vec2(w.x*shOd.y-w.y*shOd.x,w.x*shOd.x+w.y*shOd.y)*shO.w; if(abs(q.x)>.62||abs(q.y)>.36) return vec3(1.);
  const float s=${O.shadow.soft.toFixed(3)}; float body=1.-smoothstep(1.-s*6.,1.+s*7.,length((q-vec2(0.,.0))/vec2(.088,.205))); float a=abs(q.x),side=q.x>0.?shOd.z:shOd.w; a/=max(.6,cos(side)); float r=clamp(a/.545,0.,1.),chord=(q.x>0.?.100:.092)*pow(max(0.,1.-pow(abs(r*1.55-.92),2.6)),.55)+.012,mid=q.x>0.?mix(.02,-.085,r):mix(.015,.0,r);
  float wing=(1.-smoothstep(chord-s*.35,chord+s*.75,abs(q.y-mid)))*(1.-smoothstep(.545-s*.3,.545+s*.9,a)); vec3 leaf=mix(vec3(1.),mix(${rgb(O.shadow.dark)},${rgb(O.shadow.leaf)},q.x>0.?smoothstep(.11,.27,a):0.),wing); return mix(vec3(1.),min(leaf,mix(vec3(1.),${rgb(O.shadow.dark)},body)),shOk); }
`;
// tfGloom = how much of the bad place around the castle there is at a point: it creeps down the cliffs in tongues. tfAshen takes the life out of a color there
export const SHADE = `
uniform float shT,shK[14]; uniform vec4 shP[14]; uniform vec3 shL; uniform float shY,shD;
const vec3 tfAir=vec3(.50,.52,.88); float tfDeep(float y){ return shD*.34*smoothstep(6.,46.,shY-y); }
float tfCloud(vec2 p){ vec2 q=p+vec2(shT*1.1,shT*.5); q+=20.*vec2(sin(q.y*.015+1.),sin(q.x*.012+2.)); float s=sin(q.x*.019+.6)*sin(q.y*.023+1.9)+.45*sin(q.x*.043+q.y*.031)*sin(q.y*.052-q.x*.015); return smoothstep(.10,.46,s); }
float tfGloom(vec3 at){ return smoothstep(${G.from.toFixed(1)},${G.full.toFixed(1)},at.y+2.6*sin(at.x*.09+1.3*sin(at.z*.07))+1.7*sin(at.z*.17+at.x*.05)); }
vec3 tfAshen(vec3 c,float g){ return mix(c,vec3(dot(c,vec3(.36,.5,.14))),g*${G.fade.toFixed(2)}); }
${NEW.newOrison ? GIANT : ''}vec3 tfShade(vec3 at){ vec2 p=at.xz; float m=sin(p.x*.061+1.9*sin(p.y*.031+1.))*sin(p.y*.073+1.7*sin(p.x*.029+2.))+.45*sin(p.x*.19+p.y*.09+2.*sin(p.y*.11))*sin(p.y*.21-p.x*.06); vec3 lawn=mix(vec3(.80,.92,1.),vec3(1.14,1.06,.86),smoothstep(-.65,.65,m));
  vec3 c=lawn*mix(vec3(1.05,1.03,.97),vec3(.66,.67,.92),.78*tfCloud(p)); ${NEW.newOrison ? 'c*=tfGiant(at); ' : ''}return mix(c,${rgb(G.light)}*2.9*mix(vec3(1.),c,.35),tfGloom(at)); }
`;
// the same for the small flowers and the grass (js/land/bloom/coverNear.js): around the castle the heads are dark and heavy
export const COVER = 'float bad=tfGloom(instanceMatrix[3].xyz); if(head) vTint.rgb*=mix(vec3(1.),vec3(.46,.27,.34),bad); else vTint.rgb*=mix(1.,.85,bad);';
