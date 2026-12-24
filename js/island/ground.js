// START ISLAND: the painted ground. One mesh; sand, wet sand, turf, paths and stone are drawn in its shader from the distances
// in js/island/shape.js, so every edge is a brushed line and never a polygon.
import * as T from 'three';
import { PLAN, PAINT } from '../data/startIsland.js';
import { heightAt, stand, look } from './shape.js';
import { painted, own, pictures, picture, landMaps, landGLSL, shown } from './paint.js';
import { shoreGLSL } from './sea.js';
import { mulberry32 } from '../core.js';

const list = (o, keys) => Object.fromEntries(keys.map(([k, v]) => [k, { value: shown(v) }]));
const P = PAINT;
export function makeGround(ctx, { solids }) {
  const W = 78, N = 208, g = new T.PlaneGeometry(W, W, N, N).rotateX(-Math.PI / 2).translate(0, 0, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = painted({ name: 'ground', uniforms: { ...pictures(), ...landMaps(solids), ...list(null, [['sSun', P.sand.sun], ['sMid', P.sand.mid], ['sLow', P.sand.low], ['sWet', P.sand.wet], ['sFilm', P.sand.film], ['tLow', P.turf.low], ['tMid', P.turf.mid], ['tSun', P.turf.sun], ['tTip', P.turf.tip],
    ['pSun', P.path.sun], ['pMid', P.path.mid], ['pLow', P.path.low], ['kLow', P.stone.low], ['kMid', P.stone.mid], ['kSun', P.stone.sun], ['bLow', P.bank.low], ['bMid', P.bank.mid], ['shadeC', P.shade]]) },
    head: `uniform sampler2D ground,stones;uniform vec3 sSun,sMid,sLow,sWet,sFilm,tLow,tMid,tSun,tTip,pSun,pMid,pLow,kLow,kMid,kSun,bLow,bMid,shadeC;\n${landGLSL}${shoreGLSL}
      vec3 ramp3(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}`,
    code: `vec2 q=at.xz;vec4 F=texture2D(fieldA,landUv(q));vec4 G=texture2D(fieldB,landUv(q));
      vec3 d1=texture2D(ground,q*.19).rgb,d2=texture2D(ground,vec2(q.y,-q.x)*.083+.37).rgb,d3=texture2D(ground,q*.31+vec2(.13,.71)).rgb;
      float big=texture2D(ground,q*.021+.2).b,mid=texture2D(ground,q*.067+.6).b,lit=clamp(dot(up,normalize(vec3(-.56,.62,.46)))*1.25,0.,1.2);
      // sand: ripples and dabs over broad warm and rosy patches
      float s=.60+(d1.r-.5)*.62+(d2.r-.5)*.34+(big-.5)*.55+(mid-.5)*.30+(lit-.80)*1.1;
      vec3 sand=ramp3(sLow,sMid,sSun,clamp(s,0.,1.));sand=mix(sand,sand*vec3(1.03,.93,1.02)+vec3(.02,0.,.05),smoothstep(.62,.30,big)*.5);
      sand+=vec3(.07,.06,.03)*smoothstep(.80,.95,d1.r);
      // the tide line: dark damp sand, a mirror film where a wave has just run back, a thin line of weed and froth it left
      float line=tide(q),cc=F.r+(mid-.5)*.8;
      float wet=1.-smoothstep(line+.25,line+1.15+.5*mid,cc);float film=(1.-smoothstep(line-.1,line+.55,F.r))*smoothstep(-1.9,-.3,F.r);
      vec3 damp=ramp3(sWet*.86,sWet,mix(sWet,sMid,.5),clamp(s,0.,1.));sand=mix(sand,damp,wet*.86);sand=mix(sand,sFilm,film*(.24+.18*d2.b));sand=mix(sand,sand*vec3(.62,.98,.96)+vec3(0.,.10,.10),smoothstep(line+.05,line-1.1,F.r)*.85);
      float wrack=smoothstep(.16,.0,abs(cc-2.25-.35*sin(q.x*.5)-(d3.b-.5)*.8))*smoothstep(.50,.70,d3.g);sand=mix(sand,vec3(.72,.50,.44),wrack*.42);
      // turf
      float t=.42+(d1.g-.42)*.95+(d3.g-.42)*.35+(big-.5)*.75+(mid-.5)*.45+(lit-.80)*.8;
      vec3 turf=t<.5?mix(tLow,tMid,clamp(t*2.,0.,1.)):mix(tMid,tSun,clamp(t*2.-1.,0.,1.));turf=mix(turf,tTip,smoothstep(.86,1.25,t)*.75);
      float edge=F.g+(d1.g-.42)*.55+(mid-.5)*.55;float grass=smoothstep(-.05,.13,edge);
      // the bank under the turf: shaded sand, the rock's own purple on the stony side
      float stony=1.-smoothstep(${PLAN.rocky[0].toFixed(2)},${PLAN.rocky[1].toFixed(2)},at.z+1.2*sin(at.x));
      vec3 under=mix(sand,ramp3(bLow,bMid,sMid,clamp(s*.9,0.,1.)),.42*smoothstep(-1.15,-.15,F.g));under=mix(under,ramp3(kLow,kMid,kSun,clamp(s*.8,0.,1.)),stony*.75);
      c=mix(under,turf,grass);c*=1.-.24*smoothstep(-.75,-.05,F.g)*(1.-grass)*(1.-stony);
      // paths: warm sand trodden into the grass, flat stones laid in it, moss in the joints
      float pe=F.b+(d3.b-.5)*.55+(d1.g-.42)*.38;float path=smoothstep(.10,-.16,pe)*grass;float lip=smoothstep(.34,.05,pe)*grass*(1.-path);
      vec3 S=texture2D(stones,q*.145).rgb;vec3 way=ramp3(pLow,pMid,pSun,clamp(.56+(d1.r-.5)*.7+(mid-.5)*.5,0.,1.));
      vec3 slab=ramp3(kLow,kMid,kSun,clamp(.30+S.g*.42+(S.b-.5)*1.15+(d2.r-.5)*.25,0.,1.));slab=mix(slab,slab*vec3(1.10,1.0,.90)+vec3(.05,.02,0.),step(.55,S.g));
      float laid=S.r*smoothstep(-.12,-.34,pe+(S.g-.5)*.34);way=mix(way*mix(1.,.80,smoothstep(-.02,-.3,pe)),slab,laid);way=mix(way,turf*.92,smoothstep(.55,.2,S.r)*smoothstep(.45,.62,d3.b)*step(pe,-.2)*.7);
      c=mix(c,way,path);c*=1.-.26*lip;
      // rock under the knoll's face
      float face=smoothstep(-.75,-.45,F.a)*smoothstep(.12,-.05,F.a);c=mix(c,ramp3(kLow*.8,kLow,kMid,clamp(s,0.,1.)),face);
      c*=mix(vec3(.70,.63,.83),vec3(1.),smoothstep(-.15,.75,G.r+.25*(mid-.5)));          // where stones and props meet the ground
      sunny=mix(sunny,leafyShadow(vec2(d1.g,d3.g)*1.1,vec2(d3.b,d1.b),.0165),clamp(grass*(1.-face),0.,1.));float onGreen=clamp(grass*(1.-path)*(1.-face),0.,1.);sunny=max(sunny,sunSpots(q,1.));c=mix(sandShade(c,mix(shadeC,vec3(.70,.70,.83),path),sunny),leafShade(c,sunny),onGreen);a=1.;` });
  const o = own(new T.Mesh(g, m)); o.name = 'islandGround'; ctx.scene.add(o); return o;
}

// Shells, starfish, pebbles, weed and twigs, painted, lying on the sand. Most of them along the tide line.
export function makeShells(ctx, { free, seed = 7 }) {
  // They wash up in heaps: a dozen or so, most along the tide line, each with one or two big finds and a scatter of small ones
  const rnd = mulberry32(seed), g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), spots = [], heaps = [], fits = (x, z) => look('coast', x, z) > .9 && look('lawn', x, z) < -.7 && free(x, z, .25);
  for (let i = 0; i < 9000 && heaps.length < 15; i++) { const x = -29 + rnd() * 57, z = 1 + rnd() * 23, c = look('coast', x, z); if (!fits(x, z) || (heaps.length < 11 ? c > 3 : c < 4)) continue; if (heaps.every(h => Math.hypot(h[0] - x, h[1] - z) > 5.2)) heaps.push([x, z, c]); }
  heaps.forEach(([hx, hz, c], h) => {
    const lead = [0,1,2,3,12,4,13,5][h % 8], small = [[7,14,7],[14,8,7],[7,7,14],[8,14,14]][h % 4], count = 7 + Math.floor(rnd() * 7);
    for (let i = 0, tries = 0; i < count && tries < 80; tries++) { const q = i ? .35 + 1.75 * Math.pow(rnd(), 1.3) : 0, a = rnd() * 6.28, x = hx + Math.cos(a) * q * 1.5, z = hz + Math.sin(a) * q * .7; if (!fits(x, z) || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < .34)) continue; spots.push([x, z, i === 0 ? lead : i === 1 ? (c < 3 ? 9 + h % 2 : 11) : i < 5 ? [0,2,5,6,1,12][Math.floor(rnd() * 6)] : small[i % 3], i === 0 ? 1.35 : i < 5 ? .85 : .75]); i++; }
  });
  const o = new T.InstancedMesh(g, null, spots.length), d = new T.Object3D(), up = new T.Vector3(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), cell = new Float32Array(spots.length);
  spots.forEach(([x, z, k, big], i) => {
    const e = .3, s = big * [.46,.42,.40,.62,.58,.44,.46,.62,.66,.70,.62,1.0,.42,.54,.62,.9][k] * (.8 + rnd() * .5);
    up.set(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize(); q.setFromUnitVectors(Y, up);
    d.position.set(x, heightAt(x, z) + .035, z); d.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(Y, k === 9 || k === 10 ? (rnd() - .5) * .8 : rnd() * 6.28)); d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); cell[i] = k;
  });
  g.setAttribute('cell', new T.InstancedBufferAttribute(cell, 1));
  o.material = painted({ name: 'shells', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { art: { value: picture('shells.webp', { wrap: false }) }, shadeC: { value: shown(P.shade) } },
    vertexHead: 'attribute float cell;varying vec2 vCell;\n', vertex: 'vCell=(vec2(mod(cell,4.),3.-floor(cell/4.))+uv*.98+.01)/4.;', head: 'uniform sampler2D art;uniform vec3 shadeC;varying vec2 vCell;\n',
    code: 'vec4 t=texture2D(art,vCell);if(t.a<.03)discard;c=t.rgb*1.02;c=mix(c*shadeC,c,sunny);a=t.a;' });
  own(o); o.renderOrder = 1; ctx.scene.add(o); return o;
}
// The compass laid into the middle of the green
export function makePlaza(ctx) {
  const { at: [x, z], r } = PLAN.plaza, o = new T.Mesh(new T.CircleGeometry(r * .93, 48).rotateX(-Math.PI / 2), painted({ name: 'plaza', transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...pictures(), art: { value: picture('plaza.webp', { wrap: false }) }, shadeC: { value: shown(P.shade) } },
    vertexHead: 'varying vec2 vArt;\n', vertex: 'vArt=uv;', head: 'uniform sampler2D art,ground;uniform vec3 shadeC;varying vec2 vArt;\n',
    code: 'vec4 t=texture2D(art,vArt);vec3 d=texture2D(ground,at.xz*.19).rgb;if(t.a<.04)discard;c=t.rgb*(.90+.22*d.r)*vec3(1.03,1.,.97);c*=1.-.35*smoothstep(.475,.497,length(vArt-.5));c=mix(c*shadeC,c,sunny);a=t.a;' }));
  own(o); o.position.set(x, .055, z); ctx.scene.add(o); return o;
}
