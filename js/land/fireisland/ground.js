// THE FIRE ISLAND, the ground: squares of 40 m, each fine near the hero and coarser far away (the light on them always comes from the same fine picture of the slopes, so nobody sees the change).
// What lies where (sand, grass, glass, pale crust, ways) is one small picture, its edges are worked out by the noise close by. The hole and the edge of the land are cut exactly, their rock is stone.js.
import * as THREE from 'three';
import { GROUND, ROCK, CLOUDS } from '../../data/land/fireisland/colors.js';
import { paint, cols, names, mouthsOf, col } from './paint.js';
import { grain } from '../bloom/ground.js';
const SIDE = 40, STEP = 1.25, N = SIDE / STEP, LODS = [1, 2, 4, 8];
function index(step) { const I = [], W = N + 1, at = (i, j) => j * W + i, E = []; for (let j = 0; j < N; j += step) for (let i = 0; i < N; i += step) { const a = at(i, j), b = at(i + step, j), c = at(i, j + step), d = at(i + step, j + step); I.push(a, c, b, b, c, d); }
  const low = W * W; const rim = []; for (let i = 0; i <= N; i++) rim.push(at(i, 0)); for (let j = 1; j <= N; j++) rim.push(at(N, j)); for (let i = N - 1; i >= 0; i--) rim.push(at(i, N)); for (let j = N - 1; j > 0; j--) rim.push(at(0, j)); const R = rim.length; for (let k = 0; k < R; k += step) { const q = (k + step) % R; I.push(rim[k], rim[q], low + k, rim[q], low + q, low + k); } return { I, rim }; }          // a hem hangs down all around, so no gap shows between fine and coarse
export function createGround({ land, H, root, clock, kind, hole = null, edge = null, skip = () => false, light = null }) {
  const [x0, z0, x1, z1] = land.bounds, S = 1024, px = new Uint8Array(S * S * 4), more = new Uint8Array(S * S * 4); let p = 0;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++, p += 4) { const k = kind(x0 + (x1 - x0) * (i + .5) / S, z0 + (z1 - z0) * (j + .5) / S); px[p] = k.grass * 255; px[p + 1] = k.path * 255; px[p + 2] = k.glass * 255; px[p + 3] = k.crust * 255; more[p] = (k.wet || 0) * 255; more[p + 1] = (k.hot || 0) * 255; more[p + 2] = (k.plank || 0) * 255; more[p + 3] = 255; }
  const tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  // which way the ground leans, from the grid the walking uses
  const g = H.bedGrid || H.ground, nx = H.nx, nz = H.nz, lean = new Uint8Array(nx * nz * 4); for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const a = g[k - (i ? 1 : 0)], b = g[k + (i < nx - 1 ? 1 : 0)], c = g[k - (j ? nx : 0)], d = g[k + (j < nz - 1 ? nx : 0)], u = (a - b) / (2 * H.step), v = (c - d) / (2 * H.step), l = Math.hypot(u, 1, v); lean[k * 4] = (u / l * .5 + .5) * 255; lean[k * 4 + 1] = (v / l * .5 + .5) * 255; lean[k * 4 + 3] = 255; }
  const M = mouthsOf(land.tunnels), box = { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) }, G = grain(), C = { ...cols(GROUND), ...cols({ rpale: ROCK.pale, rbody: ROCK.body, rdeep: ROCK.deep }) };
  const mat = paint('ground-' + land.id, { holes: M, uniforms: { ...C, what: { value: tex(px, S, S) }, more: { value: tex(more, S, S) }, lean: { value: tex(lean, nx, nz) }, grain: { value: G }, box, shT: clock, ...(light?.uniforms || {}) },
    head: `uniform float shT; ${CLOUDS} uniform sampler2D what,more,lean,grain; uniform vec4 box; uniform vec3 ${names(C)}; vec3 fLean=vec3(0.,1.,0.),fSheen=vec3(0.); ${edge ? edge.glsl : ''} ${light?.head || ''}`,
    body: `${hole ? `if(distance(p.xz,vec2(${hole.at[0].toFixed(2)},${hole.at[1].toFixed(2)}))<${hole.r.toFixed(2)}) discard;` : ''} ${edge ? 'if(fEdge(p.xz)<.4) discard;' : ''}
      vec2 u=(p.xz-box.xy)/box.zw; vec4 le=texture2D(lean,u); vec3 up=vec3(le.r*2.-1.,0.,le.g*2.-1.); up.y=sqrt(max(.0025,1.-dot(up.xz,up.xz))); fLean=up;
      float near=1.-smoothstep(18.,46.,reach),g1=texture2D(grain,p.xz/3.1).r,g2=texture2D(grain,p.zx/11.3).g,g0=texture2D(grain,p.xz/.9).r,a1=ff(p.xz/2.6),a2=ff(p.xz/9.+4.);
      vec2 wob=(vec2(ff(p.xz/1.9),ff(p.zx/1.9+7.))-.5)*2.2; vec4 w=texture2D(what,(p.xz+wob-box.xy)/box.zw),q=texture2D(more,(p.xz+wob*.5-box.xy)/box.zw);
      // sand: cream, combed by the wind, a few shells and stones close by
      c=mix(c_sand,c_sandLit,smoothstep(.45,.75,a2)*.7); c=mix(c,c_sandDark,smoothstep(.58,.80,a1)*.35); c*=1.+.05*sin(p.x*1.7+p.z*4.2+3.*a2+2.2*sin(p.x*.4))*near+(g1-.5)*.16;
      // grass: soft lawns with lighter tops
      float gr=smoothstep(.34,.62,w.r+(a1-.5)*.5+(g1-.5)*.3); vec3 gc=mix(c_grass,c_grassLit,smoothstep(.40,.72,a2+.3*(a1-.5))); gc=mix(gc,c_grassDark,smoothstep(.56,.80,a1)*.55); gc*=1.+(g1-.5)*.55+(g0-.5)*.5*near; c=mix(c,gc,gr);
      // the pale crust of the hot steps
      float cr=smoothstep(.35,.60,w.a); vec3 cc=mix(c_crust,c_crustDark,smoothstep(.5,.8,a1)*.5+.35*smoothstep(.93,.75,up.y)); float ripple=sin(p.y*17.+a1*5.); cc*=1.+.05*ripple*smoothstep(.995,.95,up.y); cc=mix(cc,c_crustEdge,.55*smoothstep(.55,.85,ff(p.xz/5.+p.y*.3))*smoothstep(.97,.80,up.y)); c=mix(c,cc,cr);
      // glass: where sand and lava met
      float gl=smoothstep(.40,.56,w.b+(a1-.5)*.35); float cell=fc(p.xz/1.7); vec3 vc=mix(c_glass,c_glassLit,.5*smoothstep(.4,.8,a1)+.5*smoothstep(.92,.6,up.y)); vc*=mix(.82+.22*smoothstep(.0,.12,cell),1.,smoothstep(.8,.5,up.y)); { float sw=smoothstep(.75,.45,up.y),sk=ff(vec2((p.x+p.z)*.55,p.y*.05)),sf=fn(vec2((p.x-p.z)*2.6,p.y*.12)); vc=mix(vc,mix(c_glass*.9,c_glassLit*1.25,smoothstep(.35,.72,sk))+vec3(.10,.11,.20)*smoothstep(.72,.95,sf),sw); vec3 V2=normalize(cameraPosition-fW); float f2=pow(1.-abs(dot(V2,up)),2.); fSheen=(c_glassLit*(.20+.34*smoothstep(.35,.75,sk))+vec3(.16,.20,.34)*(f2*.5+.6*smoothstep(.70,.95,sf)))*sw*smoothstep(.40,.56,w.b+(a1-.5)*.35); } vec3 V=normalize(cameraPosition-fW); float fr=pow(1.-max(0.,dot(V,up)),3.); vc=mix(vc,vec3(.62,.76,1.),.45*fr); c=mix(c,vc,gl);
      // ways: trodden, paler in the middle, with flat stones in the towns
      float pa=smoothstep(.36,.62,w.g+(a1-.5)*.35); vec3 pc=mix(c_path,c_pathLit,smoothstep(.55,.95,w.g)*.7+.3*(a1-.5)); pc=mix(pc,c_pathEdge,(1.-smoothstep(.45,.80,w.g+(a1-.5)*.3))*.16); pc*=1.+(g1-.5)*.25; c=mix(c,pc,pa*(1.-.4*cr));
      float pl=smoothstep(.45,.6,q.b); if(pl>0.){ float ce=fc(p.xz/1.45),id=fh(floor(p.xz/1.45)); vec3 st=mix(vec3(.80,.72,.66),vec3(.95,.88,.78),id)*(.86+.2*a1); st*=mix(.62,1.,smoothstep(.02,.10,ce)); c=mix(c,st,pl*.9); }
      // wet and green at the water, scorched at the lava
      c=mix(c,c*c_wet*1.1,.65*smoothstep(.2,.8,q.r)); c=mix(c,c_burnt,.80*smoothstep(.35,.85,q.g+(a1-.5)*.5));
      float steep=smoothstep(.80,.66,up.y+(a1-.5)*.12); vec3 rk=mix(c_rpale,c_rbody,smoothstep(.3,.7,ff(vec2((p.x+p.z)*.35,p.y*.5)))); rk=mix(rk,c_rdeep,.5*smoothstep(.55,.8,ff(vec2((p.x-p.z)*.8,p.y*.16)))); rk=mix(rk,c_glass*1.15,gl); c=mix(c,rk,steep*(1.-cr*.8));
      c*=mix(vec3(1.),vec3(.62,.70,.94),.75*tfCloud(p.xz));
      ${light?.body || ''}`,
    glow: 'fGlow+=fSheen;',
    normal: 'normal=normalize((viewMatrix*vec4(normalize(fLean+vec3(fn(fP.xz*2.3)-.5,0.,fn(fP.zx*2.3+5.)-.5)*.14),0.)).xyz);' });
  const idx = LODS.map(index), ibo = idx.map(q => new THREE.BufferAttribute(new Uint16Array(q.I), 1)), rim = idx[0].rim, tiles = [], W = N + 1, bed = H.bed;
  for (let tz = z0; tz < z1; tz += SIDE) for (let tx = x0; tx < x1; tx += SIDE) { if (skip(tx, tz, SIDE)) continue; const P = new Float32Array((W * W + rim.length) * 3), Q = new Float32Array(P.length); let lo = 1e9, hi = -1e9;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = tx + i * STEP, z = tz + j * STEP, k = (j * W + i) * 3, y = edge ? edge.bed(x, z) : bed(x, z); P[k] = x; P[k + 1] = y; P[k + 2] = z; Q[k + 1] = 1; if (y < lo) lo = y; if (y > hi) hi = y; } rim.forEach((r, n) => { const k = (W * W + n) * 3; P[k] = P[r * 3]; P[k + 1] = P[r * 3 + 1] - 2.2; P[k + 2] = P[r * 3 + 2]; Q[k + 1] = 1; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); geo.setIndex(ibo[2]); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(tx + SIDE / 2, (lo + hi) / 2, tz + SIDE / 2), Math.hypot(SIDE * .71, (hi - lo) / 2 + 2)); geo.boundingBox = new THREE.Box3(new THREE.Vector3(tx, lo - 2, tz), new THREE.Vector3(tx + SIDE, hi, tz + SIDE));
    const o = new THREE.Mesh(geo, mat); o.receiveShadow = o.castShadow = true; o.matrixAutoUpdate = false; o.userData.painted = true; o.name = 'fi:ground'; root.add(o); tiles.push({ o, x: tx + SIDE / 2, z: tz + SIDE / 2, y: (lo + hi) / 2, lod: 2 }); }
  return { mat, tiles, frame(cam, dt, t) { const B = base_(root); for (const q of tiles) { const d = Math.hypot(cam.position.x - q.x, cam.position.z - q.z, (cam.position.y + B - q.y) * .7) - SIDE * .7, l = d < 34 ? 0 : d < 100 ? 1 : d < 240 ? 2 : 3; if (l !== q.lod) { q.lod = l; q.o.geometry.setIndex(ibo[l]); } } } };
}
const base_ = root => -root.position.y;
