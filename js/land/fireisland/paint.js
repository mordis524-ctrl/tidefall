// THE FIRE ISLAND, what all its paints share: noise, its holes in the rock where caves begin, the light that falls through the great wave. Colors: js/data/land/fireisland/colors.js.
import * as THREE from 'three';
export const col = v => ({ value: new THREE.Color(v) }), cols = (o, pre = 'c_') => Object.fromEntries(Object.entries(o).map(([k, v]) => [pre + k, col(v)])), names = o => Object.keys(o).join(',');
export const END = '\n#include <colorspace_fragment>\n';
export const NOISE = `
float fh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float fn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y); }
float ff(vec2 p){ return fn(p)*.55+fn(p*2.1+5.)*.30+fn(p*4.3+1.)*.15; }
float f3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 q=i.xy+i.z*vec2(37.,17.),r=q+vec2(37.,17.); return mix(mix(mix(fh(q),fh(q+vec2(1,0)),f.x),mix(fh(q+vec2(0,1)),fh(q+vec2(1,1)),f.x),f.y),mix(mix(fh(r),fh(r+vec2(1,0)),f.x),mix(fh(r+vec2(0,1)),fh(r+vec2(1,1)),f.x),f.y),f.z); }
float fc(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 o=vec2(x,y),q=o+vec2(fh(i+o),fh(i+o+71.))-f; float d=dot(q,q); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return sqrt(b)-sqrt(a); }`;          // fc = cells, 0 on the line between two
// the mouths of the caves: the rock in front of them isn't drawn. at = x, floor, z, half width; way = direction in, height, how deep
export const mouthsOf = tunnels => { const L = []; for (const t of tunnels) { const P = t.pts, one = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); L.push({ id: t.id, at: new THREE.Vector4(a[0], a[2], a[1], a[3] - .15), way: new THREE.Vector4(dx / l, dz / l, a[4] + .2, t.hole || 7.5) }); }; one(P[0], P[1]); if (!t.cap) one(P.at(-1), P.at(-2)); } return L; };
export const holeUniforms = M => ({ mouthAt: { value: M.map(m => m.at) }, mouthWay: { value: M.map(m => m.way) } });
export const holeGLSL = n => `uniform vec4 mouthAt[${n}],mouthWay[${n}];
bool tfHole(vec3 p){ float lie=abs(normalize(cross(dFdx(p),dFdy(p))).y); for(int i=0;i<${n};i++){ vec2 d=p.xz-mouthAt[i].xz,w=mouthWay[i].xy; float s=dot(d,w); if(s<.35||s>mouthWay[i].w) continue; float o=abs(dot(d,vec2(-w.y,w.x)))/mouthAt[i].w,y=(p.y-mouthAt[i].y)/mouthWay[i].z; if(lie>.72&&p.y-mouthAt[i].y<1.) continue; if(y>-.004&&y<1.&&o<pow(sqrt(max(0.,1.-min(1.,max(0.,y)/1.08)*min(1.,max(0.,y)/1.08))),.72)) return true; } return false; }`;
// a lit material whose color is worked out by `body` (GLSL, writes vec3 c; it knows p = the spot in true meters, n = where it faces, reach = how far away). glow = light of its own
export function paint(name, { uniforms = {}, head = '', body, glow = '', side = THREE.FrontSide, map = null, attrs = '', carry = '', holes = null, normal = '', transparent = false }) {
  const m = new THREE.MeshLambertMaterial({ side, map, transparent }); m.name = 'fi ' + name; m.customProgramCacheKey = () => 'tf-fire-' + name;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, uniforms, holes ? holeUniforms(holes) : {});
    sh.vertexShader = `varying vec3 fP,fN,fW; ${attrs}\n` + sh.vertexShader.replace('#include <project_vertex>', `vec4 fq=vec4(transformed,1.); vec3 fm=objectNormal;
#ifdef USE_INSTANCING
 fq=instanceMatrix*fq; fm=mat3(instanceMatrix)*fm;
#endif
 fq=modelMatrix*fq; fW=fq.xyz; fP=fq.xyz+vec3(0.,tfBase,0.); fN=normalize(mat3(modelMatrix)*fm); ${carry}\n#include <project_vertex>`).replace('void main() {', 'uniform float tfBase;\nvoid main() {');
    sh.fragmentShader = `varying vec3 fP,fN,fW; ${NOISE}\n${holes ? holeGLSL(holes.length) : ''}\n${head}\nvec3 fGlow=vec3(0.);\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>\n{ vec3 p=fP,n=normalize(fN); ${side === THREE.DoubleSide ? 'if(!gl_FrontFacing) n=-n;' : ''} float reach=distance(cameraPosition,fW); ${holes ? 'if(tfHole(p)) discard;' : ''} vec3 c=diffuseColor.rgb; ${body}\n diffuseColor.rgb=c; ${glow} }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=fGlow;\n#include <opaque_fragment>'); sh.uniforms.tfBase = base; };
  return m;
}
export const base = { value: 0 };          // how much the whole land is lowered while it is drawn (js/land/lift.js): shader code gets true heights back with it
export const hero = { value: new THREE.Vector3() };          // where he is, in true meters
