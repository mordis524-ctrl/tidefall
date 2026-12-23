// START ISLAND: the sea. Clear over the sand, turquoise in the shallows, blue farther out; slow painted ripples, foam that
// follows the shore, the stones and the posts, and a thin sheet of water that runs up the beach and back.
import * as T from 'three';
import { PLAN, PAINT } from '../data/startIsland.js';
import { heightAt, look } from './shape.js';
import { painted, own, pictures, landMaps, landGLSL, shown } from './paint.js';

// How far up the beach the water reaches here right now, in metres past the resting line. The ground uses it for its wet edge.
export const shoreGLSL = `float tide(vec2 p){return .34+.36*sin(now*.62+sin(p.x*.17)*1.5+p.y*.05)+.13*sin(p.x*.62+now*.21)+.08*sin(p.x*1.7-p.y*1.3);}\n`;
export const swell = (x, z, t) => .055 * Math.sin(x * .33 + t * .9) + .045 * Math.sin(z * .41 - t * 1.05 + x * .12);
export const boatHull = { value: new T.Vector4(0, 0, 0, 0) };   // middle x, z, half width, half length: no water inside

export function makeSea(ctx, { solids }) {
  // fine squares near the island, wide ones out to the horizon
  const L = []; for (let i = -56; i <= 56; i++) L.push(i * .75); for (const s of [54, 72, 100, 150, 230, 360, 560]) { L.push(s); L.unshift(-s); }
  const n = L.length, pos = new Float32Array(n * n * 3), idx = [], W = PLAN.water;
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 3) { const x = L[i], z = L[j], c = Math.abs(x) < 40 && Math.abs(z) < 38 ? look('coast', x, z) : -9; pos.set([x, c > -.6 && c < 3 ? Math.max(W, heightAt(x, z) + .03) : W, z], k); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, x = L[i], z = L[j]; if (Math.abs(x) < 38 && Math.abs(z) < 36 && look('coast', x, z) > 4 && look('coast', x + .75, z + .75) > 4) continue; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx);
  const S = PAINT.sea, c = k => ({ value: shown(S[k]) });
  const m = painted({ name: 'sea', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    uniforms: { ...pictures(), ...landMaps(solids), boatHull, wFilm: c('film'), wShal: c('shallow'), wMid: c('mid'), wDeep: c('deep'), wFar: c('far'), wFoam: c('foam'), wGlint: c('glint'), shadeC: { value: shown(PAINT.shade) } },
    vertexHead: landGLSL, vertex: `{ float cs=(abs(position.x)<39.&&abs(position.z)<37.)?texture2D(fieldA,landUv(position.xz)).r:-9.;float k=smoothstep(-.6,-3.,cs)*(1.-smoothstep(70.,200.,length(position.xz)));
      transformed.y+=k*(.055*sin(position.x*.33+now*.9)+.045*sin(position.z*.41-now*1.05+position.x*.12)); }`,
    head: `uniform sampler2D ground;uniform vec4 boatHull;uniform vec3 wFilm,wShal,wMid,wDeep,wFar,wFoam,wGlint,shadeC;\n${landGLSL}${shoreGLSL}`,
    code: `vec2 q=at.xz;vec2 inHull=(q-boatHull.xy)/max(boatHull.zw,vec2(.01));if(dot(inHull,inHull)<1.)discard;
      bool near=abs(q.x)<39.5&&abs(q.y)<37.5;vec4 F=near?texture2D(fieldA,landUv(q)):vec4(-9.);vec4 G=near?texture2D(fieldB,landUv(q)):vec4(3.);
      float edgeBox=smoothstep(39.,33.,abs(q.x))*smoothstep(38.,32.,q.y)*smoothstep(-36.,-31.,q.y);float cs=mix(-9.,F.r,edgeBox);
      float dist=length(cameraPosition-at),line=tide(q),sd=line-cs;if(sd<0.)discard;             // sd = metres of water from its edge
      float far=smoothstep(40.,170.,dist);
      vec2 w1=q*vec2(.050,.115)+vec2(now*.012,-now*.016),w2=q*vec2(.105,.235)+vec2(-now*.019,now*.021);
      float n1=texture2D(ground,w1).b,n2=texture2D(ground,w2).b,n3=texture2D(ground,q*.16+vec2(now*.02,now*.013)).b,s1=texture2D(ground,q*vec2(.055,.13)+vec2(now*.009+n1*.10,-now*.012)).r;
      float dep=max(0.,-cs)+(n1-.5)*1.3+(n2-.5)*.6;
      c=mix(wFilm,wShal,smoothstep(.2,1.9,dep));c=mix(c,wMid,smoothstep(1.6,4.8,dep));c=mix(c,wDeep,smoothstep(4.6,10.5,dep+(n3-.5)*1.5+smoothstep(20.,60.,length(q))*6.));c=mix(c,wFar,smoothstep(60.,240.,dist)*.65);
      // brushed ripples: light on the backs, deeper color between them
      float rip=n1*.45+n2*.35+s1*.20;c+=vec3(.10,.15,.13)*smoothstep(.55,.68,rip)*(1.-.6*far);c*=1.-.13*smoothstep(.47,.34,rip);
      // a net of light over the shallow sand
      float net=smoothstep(.055,.0,abs(texture2D(ground,q*.12+vec2(now*.013,-now*.008)).b-texture2D(ground,q*.14+vec2(-now*.011,now*.012)+.4).b));c+=vec3(.20,.22,.16)*net*smoothstep(5.,1.2,dep)*smoothstep(.15,.9,sd);
      // sparks of morning sun
      float gl=smoothstep(.60,.72,texture2D(ground,q*vec2(.10,.27)+vec2(now*.02,-now*.03)).r)*smoothstep(.55,.70,n2*.6+n1*.4)*smoothstep(1.5,4.,sd);c+=wGlint*gl*.42*(1.-far*.6);
      a=mix(.42,.95,smoothstep(.0,2.6,dep));a=max(a,far);
      // foam: the running edge, two older lines behind it, rings round stones and posts
      float f1=texture2D(ground,q*.27+vec2(now*.015,0.)).b,f2=texture2D(ground,q*.55-vec2(0.,now*.02)).b,lace=f1*.55+f2*.45;
      float e=smoothstep(.62+.5*(f1-.4),.10,sd+(f2-.5)*.26);float open=smoothstep(.40,.62,lace);
      float r1=sd-1.15-.40*sin(now*.62+1.1+q.x*.1)-(f1-.5)*1.1,r2=sd-2.75-.55*sin(now*.5+q.x*.13+2.)-(f1-.5)*1.7;
      float roll=smoothstep(.20,.03,abs(r1))*smoothstep(.36,.56,f2)*.85+smoothstep(.17,.02,abs(r2))*smoothstep(.44,.62,lace)*.6;
      float veil=smoothstep(1.15,.1,sd)*smoothstep(.50,.66,lace)*.42;
      float sr=G.g+(f1-.5)*.55;float ring=smoothstep(.34,.10,sr+(f2-.5)*.3)+smoothstep(.12,.02,abs(sr-.62-.12*sin(now*.9)))*smoothstep(.46,.60,lace)*.6;
      vec2 hr=(q-boatHull.xy)/max(boatHull.zw+vec2(.0),vec2(.01));float hull=length(hr);float bow=smoothstep(1.26+.2*(f1-.5),1.03,hull)*step(.02,boatHull.z);
      float foam=clamp(max(max(e*(.55+.45*open),roll+veil),max(ring*(.5+.5*open),bow*(.35+.65*open))),0.,1.)*(1.-far);
      c=mix(c,wFoam,foam*.95);a=max(a,foam*.96);a*=smoothstep(.0,.07,sd);
      c=mix(c*mix(shadeC,vec3(1.),.45),c,sunny);` });
  const o = own(new T.Mesh(g, m)); o.renderOrder = 2; o.frustumCulled = false; o.name = 'islandSea'; ctx.scene.add(o); return o;
}
