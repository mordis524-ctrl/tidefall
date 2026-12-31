// THE FLAME OF A SOUL, floating over the head of whoever can join: small, in the soul's own color, with a soft light around. Also what she turns into when she comes along. One flat picture that faces the camera, painted by the graphics card.
//   const f = createFlame(scene, FLAMES.blue);   f.show(k)   f.at(x, y, z)   f.size = 1   f.step(dt, cam)          y = as the picture is drawn. Put it into something the lift leaves alone
import * as THREE from 'three';
import { RAMP_AT } from '../data/soulBoard.js';

export function createFlame(parent, color) {
  const N = 64, c = document.createElement('canvas'); c.width = N; c.height = 1; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, N, 0); color.ramp.forEach((h, i) => q.addColorStop(RAMP_AT[i], h)); g.fillStyle = q; g.fillRect(0, 0, N, 1); const ramp = new THREE.CanvasTexture(c); ramp.colorSpace = THREE.SRGBColorSpace;
  const u = { time: { value: 0 }, a: { value: 0 }, ramp: { value: ramp }, glow: { value: new THREE.Color(color.glow) } };
  // two layers: the flame itself writes depth (or the lens of a talk blurs it into the sky behind it), the soft light around it doesn't
  const geo = new THREE.PlaneGeometry(2.4, 2.4), layer = solid => new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, defines: { SOLID: solid ? 1 : 0 }, transparent: true, depthWrite: solid, toneMapped: false, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float time,a;uniform sampler2D ramp;uniform vec3 glow;varying vec2 p;float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
      // a drop: round below, drawn out to a tip above that leans and licks
      float body(vec2 q,float s){float up=clamp((q.y+.5)/1.35,0.,1.);q.x+=(ns(vec2(q.y*2.6-time*2.3,3.))-.5)*.42*up*up+.05*sin(time*2.1+q.y*3.)*up;float w=s*(q.y<0.?sqrt(max(0.,1.-q.y*q.y/.25)):pow(max(0.,1.-q.y/.92),.80)*(1.+.12*sin(q.y*7.-time*5.)));return w-abs(q.x);}
      void main(){vec2 q=p;float d=body(q,.40),lick=body(q*vec2(1.,1.)+vec2(.24,.20),.17),lick2=body(q*vec2(1.,1.12)+vec2(-.26,.12),.15);d=max(d,max(lick,lick2));
        float in_=smoothstep(0.,.05,d),rim=smoothstep(.10,.02,d)*in_,heart=body((q+vec2(0.,.16))*1.75,.40),v=.30+.38*smoothstep(0.,.30,d)+.14*(ns(vec2(q.x*5.,q.y*3.-time*3.))-.5);v=mix(v,.96,smoothstep(0.,.16,heart));v=mix(v,.16,rim*.85);
        float l=length(q*vec2(1.,.9)),halo=pow(max(0.,1.-l/1.15),2.4)*.55;vec3 col=mix(glow,texture2D(ramp,vec2(clamp(v,.01,.99),.5)).rgb,in_);float k=a*max(in_,halo);if(SOLID==1?(in_<.45||a<.35):k<.004)discard;gl_FragColor=vec4(col,k);
        #include <colorspace_fragment>
      }` })), m = new THREE.Group(); [layer(false), layer(true)].forEach((o, i) => { o.renderOrder = 6 + i; o.frustumCulled = false; o.raycast = () => {}; o.userData.painted = o.userData.noOutline = o.userData.ol = o.userData.keep = o.userData.company = true; m.add(o); });
  m.visible = false; parent.add(m); let want = 0;
  return { m, size: 1, show(k) { want = k; }, at(x, y, z) { m.position.set(x, y, z); }, step(dt, cam) { u.time.value += dt; u.a.value += (want - u.a.value) * (1 - Math.exp(-dt * 7)); m.visible = u.a.value > .01; if (m.visible) { m.quaternion.copy(cam.quaternion); m.scale.setScalar(this.size); } } };
}
