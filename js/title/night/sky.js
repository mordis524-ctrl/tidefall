// NIGHT TITLE: the sky. The painted part (horizon glow, star band, star dust) is one picture, sky.webp, made by
// tools/atelier/title/sky.py. Live on top of it: the moon, thousands of small twinkling stars and a few thin clouds.
// Every shader is NaN-safe (the bloom would spread one bad pixel into black blocks).
import * as THREE from 'three';
import { mulberry32 } from '../../core.js';
import { U, noiseGLSL } from '../titleArt.js';
const col = h => new THREE.Color(h).convertLinearToSRGB();   // hand made shaders write screen colors as they are

// The picture covers -52..52 degrees sideways and -1..44 degrees up (the same numbers as in sky.py).
export const skyGLSL = `vec2 skyUv(vec3 d){float l=max(length(d.xz),1e-4);return vec2(atan(d.x,max(-d.z,1e-4))/1.81514+.5,(atan(d.y,l)+.017453)/.785398);}`;

export function makeSky(skyTex) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { sky: { value: skyTex } },
    vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D sky;varying vec3 vD;${skyGLSL}
      void main(){vec3 c=texture2D(sky,skyUv(vD)).rgb;float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)/200.,1.);}` });   // the grain hides color steps
  const o = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), m); o.renderOrder = -20; o.frustumCulled = false; return o;
}

const SKY_R = 560, DEG = Math.PI / 180;
// how far a spot is from the middle of the painted star band, in degrees (the same line as in sky.py)
function bandDist(az, el) { const a = az / DEG + 7.6, e = el / DEG - 9.2, c = Math.cos(17.5 * DEG), n = Math.sin(17.5 * DEG), s = a * c + e * n; return -a * n + e * c + .0042 * (s - 20) ** 2 - 1.2; }
// the big stars with spikes: [degrees sideways, degrees up, size 1 to 2, tint 0 blue .. 1 warm]; the rest are scattered
const BIG = [[26.5, 9.5, 2, .1], [4.2, 19.2, 1.5, .15], [-13.2, 9.6, 1.75, 1], [-28, 21, 1.35, .3], [13.5, 26.5, 1.8, .2], [30.5, 21.2, 1.4, .9], [-3.6, 27.5, 1.5, .05], [21, 30, 1.3, .8]];
export function makeStars(look, moonDir) {
  const rnd = mulberry32(2026), pos = [], sd = [], v = new THREE.Vector3(), n = look.stars.n, spots = Array.from({ length: 26 }, () => [(rnd() - .5) * 1.7, .1 + rnd() * .55]);
  for (let i = 0, guard = 0; i < n && guard < n * 30; guard++) {
    const B = BIG[i], big = i < look.stars.big; let az = (rnd() - .5) * 1.8, el = .03 + Math.pow(rnd(), .9) * .73;
    if (!B && !big && rnd() < .13) { const s = spots[Math.floor(rnd() * spots.length)]; az = s[0] + (rnd() + rnd() - 1) * .07; el = s[1] + (rnd() + rnd() - 1) * .05; }   // loose little groups
    if (B) { az = B[0] * DEG; el = B[1] * DEG; } else { const d = bandDist(az, el) / 5.5; if (rnd() > .42 + .75 * Math.exp(-d * d)) continue; if (big && el < .19) continue; }
    v.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    pos.push(v.x * SKY_R, v.y * SKY_R, v.z * SKY_R); sd.push(B ? B[2] : big ? 1 + rnd() * .22 : Math.pow(rnd(), 9) * .95, rnd(), B ? B[3] : rnd()); i++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(sd, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: U.time, px: U.px, k: { value: look.stars.bright } },
    vertexShader: `uniform float time,px;attribute vec3 sd;varying vec3 vC;varying float vB;
      void main(){float el=normalize(position).y;float tw=.70+.30*sin(time*(.6+sd.y*2.2)+sd.y*40.);
        vB=sd.x;vec3 t=sd.z<.35?mix(vec3(.45,.72,1.),vec3(.78,.90,1.),sd.z/.35):sd.z<.75?vec3(1.,.98,.95):mix(vec3(1.,.88,.66),vec3(1.,.66,.70),(sd.z-.75)*4.);
        vC=t*tw*smoothstep(.03,.17,el)*(.42+min(sd.x,1.)*.75);
        vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=max(px*(sd.x>1.25?.034*sd.x:sd.x>1.?.013:.0021+.0052*sd.x),1.25);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float k;varying vec3 vC;varying float vB;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);vec3 c;
        if(vB>1.25){float core=smoothstep(.075,.03,r);float halo=exp(-r*r*55.)*.9+exp(-r*7.)*.30*smoothstep(1.,.5,r);vec2 a=abs(q);
          float ray=(exp(-a.y*90.)*pow(max(1.-a.x,0.),3.5)+exp(-a.x*90.)*pow(max(1.-a.y,0.),3.5))*.95;vec2 e=abs(vec2(q.x+q.y,q.x-q.y))*.707;ray+=(exp(-e.y*120.)*pow(max(1.-e.x*2.2,0.),3.)+exp(-e.x*120.)*pow(max(1.-e.y*2.2,0.),3.))*.35;
          c=vec3(1.)*core+vC*(halo+ray);}
        else if(vB>1.)c=vC*(smoothstep(.34,.1,r)+exp(-r*4.5)*.5*smoothstep(1.,.6,r));
        else c=vC*smoothstep(1.,.1,r);
        gl_FragColor=vec4(c*k,1.);}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

// A big crescent, lit from the glowing side of the horizon. Its dark side still shows its seas and craters in soft blue light.
export function makeMoon(look, moonDir) {
  const R = Math.tan(THREE.MathUtils.degToRad(look.moonSize)) * SKY_R, S = 3, c = look.moon;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { lit: { value: col(c.lit) }, dark: { value: col(c.dark) }, seaC: { value: col(c.sea) }, rim: { value: col(c.rim) }, glow: { value: col(c.glow) }, sun: { value: new THREE.Vector3(...c.light).normalize() } },
    vertexShader: `varying vec2 vP;void main(){vP=(uv*2.-1.)*${S.toFixed(1)};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 lit,dark,seaC,rim,glow,sun;varying vec2 vP;${noiseGLSL}
      float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.)*.08;}
      float crater(vec2 p,vec2 c,float r){float d=length(p-c)/r;return smoothstep(1.15,.95,d)*smoothstep(.72,.95,d)*.9-smoothstep(.95,.6,d)*.35;}
      void main(){float r=length(vP);float aa=fwidth(r)+1e-4;float disc=1.-smoothstep(1.-aa,1.+aa,r);vec2 sd=normalize(sun.xy);float side=dot(vP/max(r,1e-3),sd);
        vec3 mc=dark;if(r<1.05){
        float z=sqrt(max(1.-r*r,0.));vec2 q=vP*(1.+.18*(1.-z));                    // the face bends away at the rim
        float sea=smoothstep(.45,.60,fb(q*1.35+vec2(2.3,5.1))+.10*smoothstep(.9,.1,length(q-vec2(.15,.22)))-.12*smoothstep(.5,1.,r));
        float cr=crater(q,vec2(.38,-.5),.15)+crater(q,vec2(-.12,-.68),.10)+crater(q,vec2(.58,.18),.09)+crater(q,vec2(-.62,-.22),.12)+crater(q,vec2(.12,.02),.07)+crater(q,vec2(.2,.62),.08)+crater(q,vec2(-.3,.5),.13)+crater(q,vec2(.62,-.16),.06);
        float grain=fb(q*7.)*.7+fb(q*15.+4.)*.3;float day=dot(vec3(vP,z),sun)+(grain-.5)*.05+cr*.02;
        vec3 night=mix(dark,seaC,sea*.9)*(.66+.70*grain)+cr*.028*rim;night+=rim*(.10+.22*max(side,0.))*pow(1.-z,2.5);        // earthlight, with a blue edge
        float d1=smoothstep(-.02,.20,day);vec3 bright=lit*(.86+.12*smoothstep(.03,.30,day))*(1.-.10*sea)*(.95+.10*grain);
        mc=night+rim*.55*smoothstep(-.34,.05,day)*(1.-d1);mc=mix(mc,bright,d1);}
        float o=max(r-1.,0.);float fade=smoothstep(${S.toFixed(1)},1.5,r);float s=.42+.58*smoothstep(-.7,.9,side);
        vec3 g=glow*(exp(-o*6.)*.42+exp(-o*1.6)*.20)*s+lit*exp(-o*16.)*.16*smoothstep(.1,.9,side);
        gl_FragColor=vec4(mix(g*fade,mc,disc),disc);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(R * S * 2, R * S * 2), m); o.position.copy(moonDir).normalize().multiplyScalar(SKY_R * .98); o.userData.r = SKY_R * .98; o.lookAt(0, 0, 0); o.renderOrder = 2; o.frustumCulled = false; return o;
}

// Clouds: painted puffs (clouds.webp, four in a column, made by tools/atelier/title/clouds.py), low and thin so the star band
// stays free; they take the color of the sky behind them. [which, degrees sideways, degrees up, width, speed, see-through]
const BANK = [[0, -33, .6, 230, .10, .9], [1, -14, .2, 150, .07, .75], [3, 28, .8, 230, .09, 1], [0, 46, 1.6, 250, .10, .9], [1, -51, 1.8, 240, .09, .9]];
export function makeClouds(look, tex, skyTex) {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; g.instanceCount = BANK.length;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(BANK.flatMap(([, az, el, w, sp]) => [az / 57.3, el / 57.3, w, sp / 57.3])), 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(BANK.flatMap(([i, , , , , o]) => [i, o])), 2));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, map: { value: tex }, sky: { value: skyTex }, op: { value: look.clouds.opacity } },
    vertexShader: `uniform float time;attribute vec4 a;attribute vec2 b;varying vec2 vU;varying float vO;varying vec3 vD;
      void main(){float az=a.x+time*a.w*.35;float R=540.;vec3 c=vec3(sin(az)*cos(a.y),sin(a.y),-cos(az)*cos(a.y))*R;vec3 r=vec3(cos(az),0.,sin(az));
        vec3 p=c+r*position.x*a.z+vec3(0.,1.,0.)*(position.y+.5)*a.z*.375;vU=vec2(uv.x,(3.-b.x+uv.y)/4.);vO=b.y;vD=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map,sky;uniform float op;varying vec2 vU;varying float vO;varying vec3 vD;${skyGLSL}
      void main(){vec4 c=texture2D(map,vU);vec3 s=texture2D(sky,skyUv(vD)).rgb;float l=dot(c.rgb,vec3(.3,.5,.2));gl_FragColor=vec4(mix(s*vec3(.80,.70,.88),min(s*1.04+vec3(.10,.09,.10),vec3(.96)),smoothstep(.25,.80,l)),c.a*op*vO);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return o;
}
