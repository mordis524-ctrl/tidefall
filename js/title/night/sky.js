// NIGHT TITLE: the sky. The painted part (color, milky way, faint star dust) is drawn once into a texture when the title opens;
// after that only the moon, the bright twinkling stars and the clouds are drawn each frame. Every shader is NaN-safe
// (the bloom would spread one bad pixel into black blocks).
import * as THREE from 'three';
import { mulberry32 } from '../../core.js';
import { U, noiseGLSL } from '../titleArt.js';
const col = h => new THREE.Color(h).convertLinearToSRGB();   // hand made shaders write screen colors as they are

// The painted sky covers the half of the world in front of the camera: u = -70..70 degrees sideways, v = -10..60 degrees up.
export const skyGLSL = `vec2 skyUv(vec3 d){float l=max(length(d.xz),1e-4);return vec2(atan(d.x,max(-d.z,1e-4))/2.4435+.5,(atan(d.y,l)+.1745)/1.2217);}`;
export function paintSky(renderer, look, moonDir) {
  const s = look.sky, rt = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, depthBuffer: false });
  rt.texture.wrapS = rt.texture.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { moonDir: { value: moonDir }, axis: { value: new THREE.Vector3(...s.milkyAxis).normalize() }, milkyK: { value: s.milkyK },
      ...Object.fromEntries(['horizon', 'horizonMoon', 'low', 'mid', 'high', 'top', 'violet', 'teal', 'milky', 'milkyWarm'].map(k => ['c_' + k, { value: col(s[k]) }])), glow: { value: col(look.moon.glow) } },
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 vU;uniform vec3 moonDir,axis,c_horizon,c_horizonMoon,c_low,c_mid,c_high,c_top,c_violet,c_teal,c_milky,c_milkyWarm,glow;uniform float milkyK;${noiseGLSL}
      float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*vn(p);p=p*2.03+vec2(17.3,9.1);w*=.5;}return a;}
      void main(){float az=(vU.x-.5)*2.4435,el=vU.y*1.2217-.1745;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
        float h=max(d.y,0.),md=max(dot(d,moonDir),0.);float near=pow(max(dot(normalize(vec2(d.x,d.z)),normalize(moonDir.xz)),0.),7.);
        float w=(fb(vec2(az*2.2,el*3.)+3.)-.5)*.10;float e=h+w*smoothstep(.0,.25,h);
        vec3 c=mix(mix(c_horizon,c_horizonMoon,near*.8),c_low,smoothstep(.0,.10,e));
        c=mix(c,c_mid,smoothstep(.06,.26,e));c=mix(c,c_high,smoothstep(.2,.48,e));c=mix(c,c_top,smoothstep(.42,.85,e));
        // big soft washes of violet and teal, like wet paint
        float n1=fb(vec2(az*1.7+4.,el*2.6)),n2=fb(vec2(az*2.1-7.,el*3.1+5.));
        c=mix(c,c_violet,smoothstep(.46,.72,n1)*.5*smoothstep(.04,.2,h));c=mix(c,c_teal,smoothstep(.5,.75,n2)*.42*smoothstep(.02,.15,h));
        // the milky way: a tilted river of light with a rosy heart, torn by dark lanes
        float b=dot(d,axis);vec2 q=vec2(az*4.+b*2.,el*4.);float r1=fb(q),r2=fb(q*2.3+11.);b+=(r1-.5)*.16;
        float river=exp(-b*b/.020)*(.35+1.1*smoothstep(.32,.75,r2))+exp(-b*b/.10)*.22;
        float lane=smoothstep(.50,.66,fb(q*1.6+vec2(5.,2.)))*exp(-b*b/.006);river*=1.-.72*lane;river*=smoothstep(.03,.22,h);
        c+=mix(c_milky,c_milkyWarm,smoothstep(.55,.8,r1)*.8)*river*milkyK*(1.-.55*pow(md,40.));
        // star dust
        for(int L=0;L<3;L++){float sc=L==0?210.:L==1?330.:520.;vec2 g=vec2(az*cos(el*.6),el)*sc;vec2 id=floor(g);float rr=h21(id+float(L)*31.);
          float den=(L==2?.06:.012)*(1.+river*4.);if(rr>1.-den){vec2 o=vec2(h21(id+3.1),h21(id+7.7))*.5+.25;float dd=length(fract(g)-o);
            c+=mix(vec3(.75,.85,1.),vec3(1.,.88,.8),h21(id+5.5))*smoothstep(.34,.0,dd)*(.12+.30*h21(id+9.))*smoothstep(.03,.25,h)*(1.-pow(md,60.));}}
        c+=glow*(pow(md,8.)*.07+pow(md,60.)*.13+pow(md,420.)*.16);
        gl_FragColor=vec4(max(c,vec3(0.)),1.);}` });
  const sc = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); quad.frustumCulled = false; sc.add(quad);
  const old = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(rt); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(old); renderer.toneMapping = tm;
  quad.geometry.dispose(); m.dispose(); return rt;
}

export function makeSky(skyTex) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { sky: { value: skyTex } },
    vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D sky;varying vec3 vD;${skyGLSL}
      void main(){vec3 c=texture2D(sky,skyUv(vD)).rgb;float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)/200.,1.);}` });   // the grain hides color steps
  const o = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), m); o.renderOrder = -20; o.frustumCulled = false; return o;
}

const SKY_R = 560;
export function makeStars(look, moonDir) {
  const rnd = mulberry32(2026), axis = new THREE.Vector3(...look.sky.milkyAxis).normalize(), pos = [], sd = [], v = new THREE.Vector3(), moon = new THREE.Vector3().copy(moonDir), n = look.stars.n;
  for (let i = 0, guard = 0; i < n && guard < n * 30; guard++) {
    const az = (rnd() - .5) * 2.3, el = .03 + Math.pow(rnd(), .85) * .95; v.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    const b = Math.abs(v.dot(axis)); if (rnd() > .42 + .75 * Math.exp(-b * b / .03)) continue;
    if (v.dot(moon) > .9905) continue;
    const big = i < look.stars.big; if (big && el < .14) continue;
    pos.push(v.x * SKY_R, v.y * SKY_R, v.z * SKY_R); sd.push(big ? 1 + rnd() * .8 : Math.pow(rnd(), 3.2) * .8, rnd(), rnd()); i++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(sd, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: U.time, px: U.px, k: { value: look.stars.bright } },
    vertexShader: `uniform float time,px;attribute vec3 sd;varying vec3 vC;varying float vB;
      void main(){float el=normalize(position).y;float tw=.62+.38*sin(time*(.8+sd.y*2.4)+sd.z*40.);
        vB=sd.x;vC=mix(vec3(.70,.83,1.),sd.y>.72?vec3(1.,.80,.66):vec3(1.,.97,.92),sd.z)*tw*smoothstep(.02,.2,el)*(.45+sd.x*.75);
        vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=max(px*(sd.x>1.?.0135*sd.x:.0026+.0034*sd.x),1.4);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float k;varying vec3 vC;varying float vB;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a;
        if(vB>1.){float core=smoothstep(.2,.0,r),halo=pow(max(1.-r,0.),3.)*.35;float ray=(smoothstep(.05,.0,abs(q.x))*pow(max(1.-abs(q.y),0.),2.5)+smoothstep(.05,.0,abs(q.y))*pow(max(1.-abs(q.x),0.),2.5))*.75;a=core+halo+ray;}
        else a=smoothstep(1.,.1,r);
        gl_FragColor=vec4(vC*a*k,1.);}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

export function makeMoon(look, moonDir) {
  const R = Math.tan(THREE.MathUtils.degToRad(look.moonSize)) * SKY_R, S = 5, c = look.moon;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { face: { value: col(c.face) }, seaC: { value: col(c.sea) }, glow: { value: col(c.glow) }, ring: { value: col(c.ring) } },
    vertexShader: `varying vec2 vP;void main(){vP=(uv*2.-1.)*${S.toFixed(1)};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 face,seaC,glow,ring;varying vec2 vP;${noiseGLSL}
      float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.)*.08;}
      float crater(vec2 p,vec2 c,float r){float d=length(p-c)/r;return smoothstep(1.15,.95,d)*smoothstep(.72,.95,d)*.9-smoothstep(.95,.6,d)*.35;}
      void main(){float r=length(vP);float aa=fwidth(r)+1e-4;float disc=1.-smoothstep(1.-aa,1.+aa,r);
        vec3 mc=face;if(r<1.05){
        float z=sqrt(max(1.-r*r,0.));vec2 q=vP*(1.+.18*(1.-z));                    // the face bends away at the rim
        float sea=smoothstep(.47,.60,fb(q*1.35+vec2(2.3,5.1))+.10*smoothstep(.9,.1,length(q-vec2(-.25,.28)))-.14*smoothstep(.5,1.,r));
        float cr=crater(q,vec2(.38,-.5),.15)+crater(q,vec2(-.12,-.68),.10)+crater(q,vec2(.58,.18),.09)+crater(q,vec2(-.62,-.22),.12)+crater(q,vec2(.12,.02),.07)+crater(q,vec2(.2,.62),.08);
        mc=mix(face,seaC,sea*.85);mc*=.90+.10*fb(q*6.);mc+=cr*.026;mc*=mix(.80,1.,smoothstep(0.,.5,z));mc*=.99;}
        float o=max(r-1.,0.);float fade=smoothstep(${S.toFixed(1)},1.6,r);
        vec3 g=glow*(exp(-o*3.4)*.42+exp(-o*.95)*.17)+ring*exp(-(r-2.35)*(r-2.35)/.0784)*.055;
        gl_FragColor=vec4(mix(g*fade,mc,disc),disc);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(R * S * 2, R * S * 2), m); o.position.copy(moonDir).normalize().multiplyScalar(SKY_R * .98); o.userData.r = SKY_R * .98; o.lookAt(0, 0, 0); o.renderOrder = 2; o.frustumCulled = false; return o;
}

// Clouds: painted puffs (assets/models/blender/title/clouds.webp, four in a column, made by tools/atelier/title/clouds.py). [which, degrees sideways, degrees up, width, speed, see-through]
const BANK = [[0, -34, 3.2, 250, .10, .8], [1, -13, 1.6, 170, .07, .7], [2, 9, 2.0, 230, .08, .75], [3, 27, 3.6, 260, .09, .85], [0, 47, 5.5, 280, .10, .8], [1, -52, 6, 260, .09, .8], [3, -23, 9.5, 130, .16, .5], [2, 17, 12.5, 150, .15, .42]];
export function makeClouds(look, tex) {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; g.instanceCount = BANK.length;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(BANK.flatMap(([, az, el, w, sp]) => [az / 57.3, el / 57.3, w, sp / 57.3])), 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(BANK.flatMap(([i, , , , , o]) => [i, o])), 2));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, map: { value: tex }, op: { value: look.clouds.opacity } },
    vertexShader: `uniform float time;attribute vec4 a;attribute vec2 b;varying vec2 vU;varying float vO;
      void main(){float az=a.x+time*a.w*.35;float R=540.;vec3 c=vec3(sin(az)*cos(a.y),sin(a.y),-cos(az)*cos(a.y))*R;vec3 r=vec3(cos(az),0.,sin(az));
        vec3 p=c+r*position.x*a.z+vec3(0.,1.,0.)*(position.y+.5)*a.z*.375;vU=vec2(uv.x,(3.-b.x+uv.y)/4.);vO=b.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map;uniform float op;varying vec2 vU;varying float vO;void main(){vec4 c=texture2D(map,vU);gl_FragColor=vec4(c.rgb,c.a*op*vO);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return o;
}
