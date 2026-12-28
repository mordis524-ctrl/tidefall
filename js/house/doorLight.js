// DAYLIGHT IN AN OPEN DOOR: while the land outside is dark (js/house/dark.js) the way out stands in soft daylight, so one finds it from every corner of the room.
//   const pane = doorLight(house, { wall: 1, from: .4, to: 2.6, high: 3 });  group.add(pane)      wall = which one of house.walls. js/house/indoors.js turns it up and down
import * as T from 'three';
// It lies behind everything else that is drawn, so it never covers him while he walks through.
export function doorLight(house, door) {
  const w = house.walls[door.wall], x = w.along === 'x', way = Math.sign(w.at - ((x ? house.z[0] + house.z[1] : house.x[0] + house.x[1]) / 2)) || 1, long = door.to - door.from, mid = (door.from + door.to) / 2;
  const m = new T.Mesh(new T.PlaneGeometry(long, door.high), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, uniforms: { k: { value: 0 }, low: { value: new T.Color(house.daylight?.[0] || '#f3dca6') }, top: { value: new T.Color(house.daylight?.[1] || '#e6cfc0') } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=vec4(p.xy,p.w*.99999,p.w); }', fragmentShader: 'varying vec2 u; uniform float k; uniform vec3 low,top; void main(){ if(k<=0.) discard; gl_FragColor=vec4(mix(low,top,smoothstep(0.,1.,u.y)),k);\n#include <colorspace_fragment>\n}' }));
  m.position.set(x ? mid : w.at + way * .1, door.high / 2, x ? w.at + way * .1 : mid); if (!x) m.rotation.y = Math.PI / 2; m.name = 'doorLight'; m.userData.painted = true; m.userData.wall = door.wall; m.castShadow = m.receiveShadow = false; return m;
}
