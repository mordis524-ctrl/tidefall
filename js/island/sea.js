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
export const hullTurn = { value: new T.Vector2(1, 0) };           // which way it points (cosine and sine of its turn)

export function makeSea(ctx, { solids }) {
  // fine squares near the island, wide ones out to the horizon
  const L = []; for (let i = -56; i <= 56; i++) L.push(i * .75); for (const s of [54, 72, 100, 150, 230, 360, 560]) { L.push(s); L.unshift(-s); }
  const n = L.length, pos = new Float32Array(n * n * 3), idx = [], W = PLAN.water;
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 3) { const x = L[i], z = L[j], c = Math.abs(x) < 40 && Math.abs(z) < 38 ? look('coast', x, z) : -9; pos.set([x, c > -.6 && c < 3 ? Math.max(W, heightAt(x, z) + .03) : W, z], k); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, x = L[i], z = L[j]; if (Math.abs(x) < 38 && Math.abs(z) < 36 && look('coast', x, z) > 4 && look('coast', x + .75, z + .75) > 4) continue; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx);
  const S = PAINT.sea, c = k => ({ value: shown(S[k]) });
  const m = painted({ name: 'sea', transparent: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    uniforms: { ...pictures(), ...landMaps(solids), boatHull, hullTurn, wFilm: c('film'), wShal: c('shallow'), wMid: c('mid'), wDeep: c('deep'), wFar: c('far'), wFoam: c('foam'), wGlint: c('glint'), shadeC: { value: shown(PAINT.shade) } },
    vertexHead: landGLSL, vertex: `{ float cs=(abs(position.x)<39.&&abs(position.z)<37.)?texture2D(fieldA,landUv(position.xz)).r:-9.;float k=smoothstep(-.6,-3.,cs)*(1.-smoothstep(70.,200.,length(position.xz)));
      transformed.y+=k*(.055*sin(position.x*.33+now*.9)+.045*sin(position.z*.41-now*1.05+position.x*.12)); }`,
    head: `uniform sampler2D ground,water;uniform vec4 boatHull;uniform vec2 hullTurn;uniform vec3 wFilm,wShal,wMid,wDeep,wFar,wFoam,wGlint,shadeC;\n${landGLSL}${shoreGLSL}`,
    code: `vec2 q=at.xz;vec2 fromHull=q-boatHull.xy;fromHull=vec2(fromHull.x*hullTurn.x-fromHull.y*hullTurn.y,fromHull.x*hullTurn.y+fromHull.y*hullTurn.x);vec2 inHull=fromHull/max(boatHull.zw,vec2(.01));if(dot(inHull,inHull)<1.)discard;
      bool near=abs(q.x)<39.5&&abs(q.y)<37.5;vec4 F=near?texture2D(fieldA,landUv(q)):vec4(-9.);vec4 G=near?texture2D(fieldB,landUv(q)):vec4(3.);
      float edgeBox=smoothstep(39.,33.,abs(q.x))*smoothstep(38.,32.,q.y)*smoothstep(-36.,-31.,q.y);float cs=mix(-9.,F.r,edgeBox);
      float dist=length(cameraPosition-at),line=tide(q),sd=line-cs;if(sd<0.)discard;             // sd = metres of water from its edge
      float far=smoothstep(40.,170.,dist);
      vec2 w1=q*vec2(.050,.115)+vec2(now*.012,-now*.016),w2=q*vec2(.105,.235)+vec2(-now*.019,now*.021);
      float n1=texture2D(water,w1).r,n2=texture2D(water,w2).r,n3=texture2D(water,q*.16+vec2(now*.02,now*.013)).r;
      float dep=max(0.,-cs)+(n1-.5)*1.3+(n2-.5)*.6;
      c=mix(wFilm,wShal,smoothstep(.1,1.5,dep));c=mix(c,wMid,smoothstep(1.4,4.6,dep));c=mix(c,wDeep,smoothstep(4.2,10.5,dep+(n3-.5)*1.5+smoothstep(20.,60.,length(q))*6.));c=mix(c,wFar,smoothstep(60.,240.,dist)*.65);
      // painted ripples: a lighter back, a deeper fold in front of it
      float rip=n1*.55+n2*.45;c+=vec3(.05,.10,.10)*smoothstep(.54,.66,rip)*(1.-.6*far);c*=1.-.15*smoothstep(.48,.34,rip);
      // a faint net of light over the shallow sand
      vec2 wob=vec2(n2-.5,n3-.5)*.10;float net=texture2D(water,q*.085+wob+vec2(now*.006,-now*.004)).g;c+=vec3(.12,.15,.11)*smoothstep(.25,.8,net)*smoothstep(4.4,1.2,dep)*smoothstep(.5,1.5,sd);
      // short glints lying along the ripples
      float gl=texture2D(water,q*vec2(.075,.12)+vec2(now*.012,-now*.018)).b*smoothstep(.50,.66,n2*.6+n1*.4)*smoothstep(2.,4.5,sd);c+=wGlint*gl*.21*(1.-far*.7);
      a=mix(.34,.95,smoothstep(.0,2.5,dep));a=max(a,far);
      // foam. One soft running edge, broken into lace behind it; a second, thinner thread of lace farther out; rings round stones and posts
      float t1=texture2D(water,q*.17+wob*.6+vec2(now*.010,0.)).g,t2=texture2D(water,q*.31-wob*.5-vec2(0.,now*.012)).g,lace=max(t1,t2*.7);
      float rim=smoothstep(.17+.10*n3,.02,sd);float body=exp(-max(sd-.05,0.)*(1.9+1.3*n1));float edge=rim*.92+(1.-rim)*body*smoothstep(.22,.85,lace)*.85;
      // two waves behind the first one: they come in, thin out and break into lace; each stretch of beach has its own beat
      float r1=(sd-1.55-.55*sin(now*.55+q.x*.12+1.)-(n1-.5)*1.5)/.30,r2=(sd-3.35-.60*sin(now*.43+q.x*.09+3.4)-(n2-.5)*2.2)/.34;
      float roll=max((exp(-r1*r1)*.95+exp(-max(r1,0.)*.62)*step(0.,r1)*.42*smoothstep(.45,.9,lace))*(.45+.55*smoothstep(.16,.62,lace)),exp(-r2*r2)*smoothstep(.22,.72,lace)*.62)*smoothstep(.25,.9,sd);
      roll*=.55+.45*smoothstep(.30,.62,texture2D(water,q*.031+vec2(now*.004,0.)).r+.10);
      float sr=G.g+(n3-.5)*.26;float ring=exp(-max(sr,0.)*5.2)*(.62+.38*smoothstep(.15,.7,lace))+exp(-pow((sr-.70-.16*sin(now*.9+q.x*.4))/.11,2.))*smoothstep(.22,.7,lace)*.62;ring*=smoothstep(.02,.35,sd);
      vec2 hr=fromHull/max(boatHull.zw,vec2(.01));float hull=length(hr),bow=exp(-max(hull-1.02,0.)*13.)*step(.02,boatHull.z)*(.35+.65*smoothstep(.2,.8,lace));
      float foam=clamp(max(max(edge,roll),max(ring,bow)),0.,1.)*(1.-far);
      c=min(c,vec3(.93,.97,.96));c=mix(c,wFoam,foam*.94);a=max(a,foam*.95);a*=smoothstep(.0,.06,sd);
      c=mix(c*mix(shadeC,vec3(1.),.45),c,sunny);` });
  const o = own(new T.Mesh(g, m)); o.renderOrder = 2; o.frustumCulled = false; o.name = 'islandSea'; ctx.scene.add(o); return o;
}
