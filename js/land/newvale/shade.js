// THE NEW BELLWAKE VALE: the shadows of the clouds, traveling over the whole land, broad cool and warm patches, and the blue air over deep drops. One rule for the ground, the grass, the flowers and the rock.
// Same names as js/land/bloom/shade.js, so the Dandledown's small flowers and grass (coverNear.js) work here: a land brings its own rule as `land.shadeGLSL`.
export const SHADE = `
uniform float shT,shK[14]; uniform vec4 shP[14]; uniform vec3 shL; uniform float shY,shD;
const vec3 tfAir=vec3(.50,.52,.88); float tfDeep(float y){ return shD*.34*smoothstep(6.,46.,shY-y); }
float tfCloud(vec2 p){ vec2 q=p+vec2(shT*1.1,shT*.5); q+=20.*vec2(sin(q.y*.015+1.),sin(q.x*.012+2.)); float s=sin(q.x*.019+.6)*sin(q.y*.023+1.9)+.45*sin(q.x*.043+q.y*.031)*sin(q.y*.052-q.x*.015); return smoothstep(.10,.46,s); }
vec3 tfShade(vec3 at){ vec2 p=at.xz; float m=sin(p.x*.061+1.9*sin(p.y*.031+1.))*sin(p.y*.073+1.7*sin(p.x*.029+2.))+.45*sin(p.x*.19+p.y*.09+2.*sin(p.y*.11))*sin(p.y*.21-p.x*.06); vec3 lawn=mix(vec3(.80,.92,1.),vec3(1.14,1.06,.86),smoothstep(-.65,.65,m));
  return lawn*mix(vec3(1.05,1.03,.97),vec3(.66,.67,.92),.78*tfCloud(p)); }
`;
