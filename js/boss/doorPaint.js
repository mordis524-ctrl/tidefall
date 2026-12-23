// THE BOSS DOOR'S PAINT: worn edges, wood grain, chipped stone and one warm light on the brass, drawn over the door's color picture.
// The model's picture is only a set of color ramps (one row per material, tools/atelier/boss_door.py), so the detail is worked out from
// the shape itself: how far every spot is from the nearest hard edge. Colors and strengths: DOOR.paint in js/data/bossEntrances.js.
import * as THREE from 'three';
import { OUTLINE_COL, toonOf } from '../core.js';
import { DOOR } from '../data/bossEntrances.js';

const keyOf = (p, i) => Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500);

// Splits the shape into single triangles and gives each corner its distance to the triangle's hard edges (soft edges count as far away).
// Also returns the shape for the ink line: the same corners with one shared direction each, so the line never tears open.
export function prepare(geometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone(), p = g.attributes.position, n = p.count, ids = [], id = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const k = keyOf(p, i); if (!id.has(k)) id.set(k, id.size); ids.push(id.get(k)); }
  const faces = [], edges = new Map(), sum = Array.from({ length: id.size }, () => new THREE.Vector3());
  for (let t = 0; t < n; t += 3) {
    a.fromBufferAttribute(p, t); b.fromBufferAttribute(p, t + 1); c.fromBufferAttribute(p, t + 2); const N = u.subVectors(b, a).cross(v.subVectors(c, a)).clone(), twice = N.length() || 1e-9; N.divideScalar(twice);
    const L = [b.distanceTo(c), c.distanceTo(a), a.distanceTo(b)]; faces.push({ N, high: L.map(l => twice / (l || 1e-9)) });
    for (let j = 0; j < 3; j++) { const x = ids[t + (j + 1) % 3], y = ids[t + (j + 2) % 3], k = x < y ? x + '_' + y : y + '_' + x; if (!edges.has(k)) edges.set(k, []); edges.get(k).push([t / 3, j]); }
    for (let j = 0; j < 3; j++) sum[ids[t + j]].add(N);   // one vote per face, however big it is
  }
  const far = new Float32Array(n * 3).fill(9);
  for (const list of edges.values()) {
    const hard = list.length !== 2 || faces[list[0][0]].N.dot(faces[list[1][0]].N) < .92; if (!hard) continue;
    for (const [f, j] of list) for (let k = 0; k < 3; k++) far[(f * 3 + k) * 3 + j] = k === j ? faces[f].high[j] : 0;
  }
  g.setAttribute('edgeFar', new THREE.BufferAttribute(far, 3)); g.setAttribute('own', p.clone());   // own = where a corner lies in its own piece: the paint stays put when pieces are drawn as one
  const line = new THREE.BufferGeometry(), dir = new Float32Array(n * 3); line.setAttribute('position', p.clone());
  for (let i = 0; i < n; i++) { const s = sum[ids[i]], l = s.length() || 1; dir[i * 3] = s.x / l; dir[i * 3 + 1] = s.y / l; dir[i * 3 + 2] = s.z / l; } line.setAttribute('normal', new THREE.BufferAttribute(dir, 3));
  return { painted: g, line };
}
export const inkLine = thick => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { th: { value: thick }, col: { value: OUTLINE_COL } },
  vertexShader: 'uniform float th; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*th,1.); }', fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor=vec4(col,1.); }' });

const NOISE = `float dh(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}
  float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// his: the same paint for Vesperlock's body, whose picture has seven rows in another order (tools/atelier/vesperlock.py)
export function doorPaint(source, tint, his) {
  const C = DOOR.paint, m = toonOf(source).clone(); if (tint) m.color.multiply(new THREE.Color(tint)); m.emissiveMap = m.map; m.emissive.set(C.lift);
  m.onBeforeCompile = sh => {
    for (const k of ['brass', 'key', 'stoneWear', 'woodWear', 'dust']) sh.uniforms['d_' + k] = { value: new THREE.Color(...C[k]) };
    sh.vertexShader = 'attribute vec3 edgeFar,own; varying vec3 dE,dP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n dE=edgeFar; dP=own;');
    sh.fragmentShader = `varying vec3 dE,dP; uniform vec3 d_brass,d_key,d_stoneWear,d_woodWear,d_dust; ${NOISE}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { float row=${his ? 'floor(vMapUv.y*7.)+2.' : 'floor(vMapUv.y*9.)'}, far=min(dE.x,min(dE.y,dE.z));
        ${his ? 'if(row==3.) row=4.;' : ''} float big=dn(dP*2.3), mid=dn(dP*7.), fine=dn(dP*23.); vec3 K=normalize(vec3(-.5,.62,.6)); float lit=max(0.,dot(normalize(normal),K));
        if(row>7.5){                                                     // brass: rubbed bright on the edges, dull in the corners, one warm light
          float wear=1.-smoothstep(.0,.035+.05*mid,far); outgoingLight*=.72+.2*mid; outgoingLight+=d_brass*(.05+.3*pow(lit,1.8)+.55*pow(lit,12.))*(.86+.26*fine);
          outgoingLight+=d_key*wear*(.08+.4*lit)*smoothstep(.3,.65,mid+.2*fine);
        } else if(row<1.5){                                              // stone: chipped light edges, soft stains, small pits, dust on top faces
          float chip=.016+.062*smoothstep(.45,.9,mid)+.018*fine, wear=1.-smoothstep(chip*.55,chip,far); outgoingLight*=(.5+.4*big+.22*mid)*vec3(.8,.86,1.22); outgoingLight+=vec3(.028,.036,.12)*(.6+.8*big); outgoingLight*=1.-.35*smoothstep(.7,.78,dn(dP*15.+3.));
          outgoingLight=mix(outgoingLight,d_stoneWear*(.3+.62*lit+.2*fine),wear*.72); outgoingLight+=d_dust*.35*smoothstep(.55,.9,dn(dP*1.7+7.))*(.3+lit); outgoingLight+=d_key*.02*pow(lit,2.);
        } else if(row<3.5||row>6.5||(row>4.5&&row<5.5)){                                     // wood and lacquer: long grain, knots, bare wood along the edges
          float bend=dn(vec3(dP.x*2.2,dP.y*.55,dP.z))*1.6, g1=dn(vec3(dP.x*21.+bend*5.,dP.y*.9,dP.z*6.)), g2=dn(vec3(dP.x*64.+bend*9.,dP.y*2.4,dP.z*9.)); float line=smoothstep(.52,.72,g1);
          outgoingLight*=(.6+.36*g2); outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.6,.1))),outgoingLight,1.45); outgoingLight=mix(outgoingLight,outgoingLight*.42,line*.7); outgoingLight+=d_woodWear*.04*smoothstep(.6,.9,g2)*(.5+lit);
          float wear=1.-smoothstep(.01,.03+.07*smoothstep(.4,.85,mid),far); outgoingLight=mix(outgoingLight,d_woodWear*(.5+.7*lit)*(.75+.5*g2),wear*.55); outgoingLight+=d_key*.03*pow(lit,3.);
        }
        ${his ? '' : 'outgoingLight*=mix(.5,1.,smoothstep(-.1,1.1,dP.y+.3*mid));'}       // darker where it meets the ground
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => his ? 'bossDoorHim' : 'bossDoor'; return m;
}
