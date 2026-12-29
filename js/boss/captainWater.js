// THE FLOOR AS A TABLECLOTH OF WATER (switch `newCaptain`): it runs out over the floor with a hem of lace, pulls tight in folds, and becomes a wave with the same lace along its top. Looks only, the rules: js/boss/captainOwn.js.
//   lee = [[across, 0..1], ...]: where a candle parts it
//   createCloth(scene, half)   L.floor({ x, z, reach 0..1, tight 0..1, gone, dir }, dt)   L.wave(s, dir, k, dt)   L.hide()      dir = [x, z], the way the wave rolls. s = how far, from the middle of the room
import * as THREE from 'three';
import { LOOK, OWN } from '../data/captainOwn.js';

const W = LOOK.water, NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
  LACE = 'float lace(float u,float d){float c=fract(u)-.5,s=.20*sqrt(max(0.,1.-4.*c*c));float e=d+s;if(e<0.)return -1.;float hole=smoothstep(.045,.075,length(vec2(c*.62,d-.05)))*smoothstep(.028,.05,length(vec2(abs(c)*.62-.21,d-.21)))*smoothstep(.028,.05,length(vec2(c*.62,d-.27)));float hem=step(abs(d-.42),.030);return max(hem,step(d,.36)*hole);}';          // u = along the hem (one bow each), d = in from the edge
export function createCloth(scene, half) {
  const c = h => ({ value: new THREE.Color(h) }), cols = { deep: c(W.deep), body: c(W.body), top: c(W.top), laceC: c(W.lace) };
  const FU = { t: { value: 0 }, at: { value: new THREE.Vector2() }, dir: { value: new THREE.Vector2(0, 1) }, reach: { value: 0 }, tight: { value: 0 }, gone: { value: -99 }, dim: { value: 1 }, ...cols };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2, 24, 24).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: FU, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p; uniform float t,reach,tight,gone,dim; uniform vec2 at,dir; uniform vec3 deep,body,top,laceC; ${NOISE} ${LACE}
      void main(){ vec2 q=p-at; float l=length(q), an=atan(q.x,q.y), R=reach*${(half * 2.4).toFixed(1)}; float wall=${half.toFixed(1)}-max(abs(p.x),abs(p.y)); float d=min(R-l+.35*n(vec2(an*5.,t))*(1.-tight),wall); if(d<-.2||dot(p,dir)<gone) discard;
        float bows=wall<R-l?(abs(p.x)>abs(p.y)?p.y:p.x)*.9:an*(6.+floor(R*.9)); float L=lace(bows,d*.70-.24); if(L<0.) discard;
        // folds: when he pulls, straight lines run through the cloth to his hand
        float w=n(p*.9+vec2(t*.4,-t*.5))*.6+n(p*2.3-vec2(t*.6,t*.2))*.4, f=sin(an*34.+3.*n(vec2(l*.25,an*3.)))*.5+.5; float s=mix(w,f*.75+.2*w,tight*smoothstep(.4,3.,l));
        vec3 k=mix(deep,body,smoothstep(.25,.85,s)); k=mix(k,top,.55*smoothstep(.70,.82,s)*(1.-smoothstep(.86,.95,s))); k=mix(k,laceC,L*.92); float a=mix(.60,.90,L)*smoothstep(-.2,.05,d); a=mix(a,a*1.1,tight); gl_FragColor=vec4(k,min(.94,a)*dim);
        #include <colorspace_fragment>
      }` })); floor.renderOrder = 1; floor.position.y = .05; floor.visible = false; floor.name = 'captainCloth';
  // the wave from the side: up its back, over the top, down the hollow front. [along its way, height] at height 1
  const line = new THREE.CatmullRomCurve3([[-1.35, 0], [-.95, .22], [-.55, .55], [-.12, .86], [.30, 1.0], [.66, .97], [.90, .84], [.86, .70], [.58, .62], [.34, .42], [.30, .20], [.52, 0]].map(([a, b]) => new THREE.Vector3(a, b, 0))).getPoints(26), NX = 96, P = [], U = [], I = [], wide = half * 2;
  for (let i = 0; i <= NX; i++) line.forEach((v, j) => { P.push((i / NX - .5) * wide, v.y, v.x); U.push((i / NX - .5) * wide, j / 26); }); for (let i = 0; i < NX; i++) for (let j = 0; j < 26; j++) { const o = i * 27 + j; I.push(o, o + 27, o + 1, o + 1, o + 27, o + 28); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const VU = { t: { value: 0 }, high: { value: OWN.cloth.high }, k: { value: 0 }, lee: { value: Array.from({ length: 6 }, () => new THREE.Vector2(0, 0)) }, ...cols }, wave = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: true, side: THREE.DoubleSide, toneMapped: false, uniforms: VU,
    vertexShader: `uniform float t,high,k; uniform vec2 lee[6]; varying vec2 v; varying vec3 w; varying float f; ${NOISE} void main(){ v=uv; float x=position.x; f=sin(x*1.55+1.4*sin(x*.5+t*.8))*.5+.5; float up=position.y, H=high*k*(.86+.20*n(vec2(x*.45,t*1.1))); for(int i=0;i<6;i++){ float d=abs(x-lee[i].x); H*=1.-lee[i].y*(1.-smoothstep(.85,1.55,d)); H*=1.+lee[i].y*.22*smoothstep(1.1,1.7,d)*(1.-smoothstep(1.7,2.6,d)); }          // it parts at a candle and closes again behind it
  vec3 p=vec3(x,up*H,position.z*(.55+.45*k)*1.35+(f-.5)*.62*(1.-up*.55)); vec4 q=modelViewMatrix*vec4(p,1.); w=q.xyz; gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform float t,k; uniform vec3 deep,body,top,laceC; varying vec2 v; varying vec3 w; varying float f; ${NOISE} ${LACE}
      void main(){ float j=v.y, front=smoothstep(.62,.68,j), streak=n(vec2(v.x*3.2,j*5.-t*3.))*.6+n(vec2(v.x*8.,j*9.-t*5.))*.4; vec3 c=mix(deep,body,clamp(.18+.70*f*(1.-.45*front)+.35*(streak-.5)+.18*smoothstep(.2,.55,j),0.,1.)); c=mix(c,top,.65*smoothstep(.66,.78,streak));
        float d=(.655-j)*4.2, L=max(0.,lace(v.x*.95,d)); if(j>.40&&j<.70){ c=mix(c,laceC,L); }          // the hem hangs over the top
        float foam=smoothstep(.10+.10*n(vec2(v.x*2.,t*2.)),.0,min(j,1.-j)); c=mix(c,top,foam); gl_FragColor=vec4(c,min(1.,k*3.)*mix(.93,1.,L));
        #include <colorspace_fragment>
      }` })); wave.renderOrder = 2; wave.frustumCulled = false; wave.visible = false; wave.name = 'captainWave';
  for (const m of [floor, wave]) { m.userData.painted = m.userData.noOutline = true; scene.add(m); }
  return {
    meshes: [floor, wave],
    floor({ x = 0, z = 0, reach, tight = 0, gone = -99, dim = 1, dir = [0, 1] }, dt) { FU.t.value += dt; FU.at.value.set(x, z); FU.reach.value = reach; FU.tight.value = tight; FU.gone.value = gone; FU.dim.value = dim; FU.dir.value.set(...dir); floor.visible = reach > 0 && dim > .01 && gone < half * 1.5; },
    wave(s, dir, k, dt, lee) { VU.lee.value.forEach((q, i) => lee?.[i] ? q.set(...lee[i]) : q.set(0, 0)); VU.t.value += dt; VU.k.value = k; wave.visible = k > .02; wave.position.set(dir[0] * s, .02, dir[1] * s); wave.rotation.y = Math.atan2(dir[0], dir[1]); },
    hide() { floor.visible = wave.visible = false; },
  };
}
