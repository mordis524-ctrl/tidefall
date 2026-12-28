// THE GROTTO: soft glowing mushrooms, five of them giants, and a waterfall that comes down over the giants from cap to cap (grottoFall.js). Each one lights up where the water lands on it,
// the ones near the hero wake as he walks by and doze off slowly behind him. Shapes: grotto.glb (tools/atelier/newvale/grottoCaps.py). Where: js/data/land/newvale/grottoCaps.js. Colors: GROTTOLOOK in colors.js.
// The big ones are solid for the camera through CAPS (solid.js). Nobody runs into one: every foot stands behind the walking width.
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { GROTTOCAPS, HITS } from '../../data/land/newvale/grottoCaps.js';
import { GROTTOLOOK as L } from '../../data/land/newvale/colors.js';
import { LIGHT, caveColors, heroAt } from './cavePaint.js';
import { GLOW, glowUniforms, stir } from './grottoGlow.js';
import { fallingWater, mist, drops, spores } from './grottoFall.js';
import { createFallSound } from './fallSound.js';

const col = v => new THREE.Color(v), list = k => ({ value: L.kins.map(q => col(q[k])) }), names = o => Object.keys(o).join(',');
// parts: 0 cap, 1 gills, 2 stem, 3 ring and the leaves of the gills. giant = they carry the water
function capPaint(clock, giant) {
  const K = caveColors('grotto'), on = HITS.filter(h => h[2] >= 0);
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: giant ? { GIANT: '' } : {}, name: giant ? 'grotto giants' : 'grotto caps',
    uniforms: { ...K, ...glowUniforms(), hero: heroAt, tTime: clock, grain: { value: grain() }, deep: list('deep'), lit: list('lit'), dot_: list('dot'), gill: list('gill'), heart: list('heart'), stemA: { value: col(L.stem[0]) }, stemB: { value: col(L.stem[1]) }, ringC: { value: col(L.ring) }, rimC: { value: col(L.rim) },
      hA: { value: on.map(h => new THREE.Vector3(...h[0])) }, hB: { value: on.map(h => new THREE.Vector3(...h[1])) } },
    vertexShader: `attribute vec4 color; ${giant ? '' : 'attribute vec3 lit_; attribute float wake,kin;'} varying vec4 vK; varying vec3 vLit,vP,vU,vV; varying vec2 vF; varying float vWake,vKin; uniform float tTime;
      void main(){ vK=color; vF=uv; vec3 p=position;
      #ifdef GIANT
        vLit=vec3(.8,0.,0.); vWake=0.; vKin=floor(color.a*2.5+.5); vP=p; vU=normal;
      #else
        vLit=lit_; vWake=wake; vKin=kin; vec3 o=instanceMatrix[3].xyz; float a=tTime*.9+o.x*.8+o.z*1.1; p.y*=1.+.035*wake*sin(min(1.,wake)*3.14159); p.xz+=color.a*(.045+.05*wake)*vec2(sin(a)+.4*sin(a*2.1),cos(a*.83)); vP=(instanceMatrix*vec4(p,1.)).xyz; vU=normalize(mat3(instanceMatrix)*normal);
      #endif
        vec4 v=viewMatrix*modelMatrix*vec4(vP,1.); vV=v.xyz; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec4 vK; varying vec3 vLit,vP,vU,vV; varying vec2 vF; varying float vWake,vKin; uniform float tTime; uniform sampler2D grain; uniform vec3 deep[3],lit[3],dot_[3],gill[3],heart[3],stemA,stemB,ringC,rimC,${names(K)}; ${LIGHT}${GLOW}
      #ifdef GIANT
        uniform vec3 hA[${on.length}],hB[${on.length}];
      #endif
      vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
      float spots(vec2 p){ vec2 r=h2(floor(p)); float R=.09+.15*r.x*r.x; return smoothstep(R,R*.55,length(.25+.5*r-fract(p))); }          // a dot never leaves its own square, so one look is enough
      void main(){ int part=int(vK.g*255./8.),k=int(vKin+.5); vec3 U=normalize(vU); float ang=vF.x*6.28318,fine=step(vF.y,.5),r=vK.b,g=texture2D(grain,vP.xz*.23+vP.y*.17).g-.5; vec3 c,own=vec3(0.),V=normalize(cameraPosition-vP); float edge=1.-abs(dot(U,V)),wake=1.+1.25*vWake,breath=.90+.10*sin(tTime*.8+vP.x*.35+vP.z*.27);
        if(part==0){ vec2 q=r*vec2(cos(ang),sin(ang)); c=mix(lit[k],deep[k],smoothstep(.0,.95,r+.35*g)); c=mix(c,mix(lit[k],dot_[k],.35),.55*exp(-r*r*7.)); float s=spots(q*7.+float(k)*7.+.5)*smoothstep(.80,.15,r+.6*g)*fine; c=mix(c,dot_[k],s*.30);
          float fold=.5+.5*cos(ang*46.+3.*g); c*=1.-.16*fold*smoothstep(.55,1.,r)*fine; c*=1.+.30*g; own=mix(gill[k],lit[k],.3)*(.05+.34*smoothstep(.60,1.,r)*(.70+.30*fold)); own+=heart[k]*s*.42; }          // light from below shines through where the cap is thin, and small freckles of gold sit round the crown
        else if(part==1){ float w=fwidth(ang*42.)*.7,line=smoothstep(-.25-w,.45+w,cos(ang*42.)); line=mix(.62,line,fine*smoothstep(1.6,.4,w)); vec3 h=mix(heart[k],gill[k],smoothstep(.05,.80,r)); c=h*.55; own=h*mix(.30,1.,line)*(.52+.42*smoothstep(1.,.25,r))*(1.-.30*smoothstep(.93,1.,r)); }
        else if(part==2){ float up=r; c=mix(stemA,stemB,smoothstep(.0,.75,up)); c*=1.+.6*(texture2D(grain,vec2(vF.x*1.5,vP.y*.07)).g-.5); c*=.72+.28*smoothstep(1.,.35,edge); own=mix(gill[k],heart[k],.6)*(.05*up+.42*pow(up,6.)); }
        else { c=mix(ringC,stemB,.55)*.85; own=mix(heart[k],gill[k],smoothstep(.1,.9,r))*(.08+.34*vK.r); }
        float splash=0.,core=0.;
      #ifdef GIANT
        for(int i=0;i<${on.length};i++){ vec3 ab=hB[i]-hA[i],m=hA[i]+ab*clamp(dot(vP-hA[i],ab)/dot(ab,ab),0.,1.); float d=distance(vP,m),n=1.-abs(vP.y-m.y)/1.6; if(n<=0.||d>6.) continue; splash+=n*(exp(-d*.80)*1.05+pow(.5+.5*sin(d*5.2-tTime*5.),4.)*exp(-d*.55)*.60); core+=n*exp(-d*d*2.6); }          // the cap lights up where the water lands, and the light runs outward in rings
        if(part==0){ c*=.70; own+=mix(gill[k]*gill[k],heart[k],.30)*splash*1.40+mix(heart[k],vec3(1.),.35)*core*1.1; } else own*=1.25+.5*splash;
      #endif
        vec3 inn=tfCaveLight(c,vP,U,vLit.x*vK.r,vLit.y,vLit.z)*tfWay(vP,vLit.y)*1.15+c*tfGlow(vP+U*.7)*(.25+.35*vK.r); inn+=own*wake*breath; inn+=rimC*pow(edge,3.2)*(part==1?.04:.20)*(.5+.5*vLit.x);
        gl_FragColor=vec4(tfHaze(inn,length(vV)*.75,clamp(vLit.y+vLit.z,0.,1.)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
}
export function createGrotto(P, clock) {
  const out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), S = new THREE.Vector3(), paint = capPaint(clock, false), beds = [], add = (o, name) => { o.name = 'nv:grotto ' + name; o.userData.painted = true; o.matrixAutoUpdate = false; out.push(o); return o; };
  for (const [kind, all] of Object.entries(GROTTOCAPS)) { if (!all.length) continue; const n = all.length, g = P['thing_' + kind], wake = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); wake.setUsage(THREE.DynamicDrawUsage); g.setAttribute('lit_', new THREE.InstancedBufferAttribute(new Float32Array(all.flatMap(p => p.slice(5, 8))), 3)); g.setAttribute('kin', new THREE.InstancedBufferAttribute(new Float32Array(all.map(p => p[8])), 1)); g.setAttribute('wake', wake);
    const o = new THREE.InstancedMesh(g, paint, n); all.forEach(([x, y, z, a, s], i) => o.setMatrixAt(i, M.compose(at.set(x, y, z), q.setFromAxisAngle(up, a), S.setScalar(s)))); o.computeBoundingSphere(); o.boundingSphere.radius += 1; add(o, kind); beds.push({ wake, all }); }
  add(new THREE.Mesh(P.thing_giants, capPaint(clock, true)), 'giants');
  for (const [name, o] of [['water', fallingWater(P.thing_water, clock)], ['mist', mist(clock)], ['drops', drops(clock)], ['spores', spores(clock)]]) add(o, name);
  const sound = createFallSound();
  return { parts: out, sound, frame(dt, here, hero, cam) {          // here = he is in the grotto
    sound.update(dt, here, hero, cam); if (!here) return; let sx = 0, sy = 0, sz = 0, sum = 0; const rise = 1 - Math.exp(-dt * 4.5), fade = 1 - Math.exp(-dt * .55);
    for (const { wake, all } of beds) { const W = wake.array; let moved = false; for (let i = 0; i < all.length; i++) { const p = all[i], d = Math.hypot(p[0] - hero.x, (p[1] - hero.y) * .6, p[2] - hero.z), want = d > 6 ? 0 : d < 2 ? 1 : (6 - d) / 4, w = W[i]; if (want < .001 && w < .001) { if (w) { W[i] = 0; moved = true; } continue; } const v = w + (want - w) * (want > w ? rise : fade); if (v !== w) { W[i] = v; moved = true; } sum += v; sx += p[0] * v; sy += p[1] * v; sz += p[2] * v; } if (moved) wake.needsUpdate = true; }
    if (sum > .01) stir.value.set(sx / sum, sy / sum + .3, sz / sum, Math.min(.34, sum * .055)); else stir.value.w = 0; } };
}
