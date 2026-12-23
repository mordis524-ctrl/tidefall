// START ISLAND: painted flames for the beach fire and the forge, and the ring under the hero.
import * as T from 'three';
import { time, toLinear, pictures, own } from './paint.js';

// Each flame is three upright cards: broad deep orange behind, a brighter tongue, a pale heart. They lick upward and break into sparks.
export function makeFlames(ctx, list) {
  if (!list.length) return null;
  const g = new T.PlaneGeometry(1, 1).translate(0, .5, 0), n = list.length * 3, o = new T.InstancedMesh(g, null, n), M = new T.Matrix4(), a = new Float32Array(n * 2);
  list.forEach(([x, y, z, h], i) => { for (let k = 0; k < 3; k++) { M.makeScale(h * [1.05, .82, .5][k], h * [1.0, .86, .56][k], 1).setPosition(x + [0, .05, -.03][k] * h, y, z + k * .05); o.setMatrixAt(i * 3 + k, M); a.set([k, i * 3.7 + k * 1.9], (i * 3 + k) * 2); } });
  g.setAttribute('lay', new T.InstancedBufferAttribute(a, 2));
  o.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { now: time, ...pictures() },
    // cards lean back to the camera, like the grass
    vertexShader: `attribute vec2 lay;varying vec2 u;varying vec2 l;void main(){u=uv;l=lay;vec4 b=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])),v=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1]*1.6,viewMatrix[2][1]));
      vec3 p=b.xyz+r*position.x*length(instanceMatrix[0].xyz)+v*position.y*length(instanceMatrix[1].xyz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float now;uniform sampler2D water;varying vec2 u;varying vec2 l;${toLinear}
      void main(){float t=now*1.05+l.y;vec2 q=vec2(u.x-.5,u.y);
        float n=texture2D(water,vec2(q.x*.34+l.y*.13,q.y*.30-t*.42)).r-.5,m=texture2D(water,vec2(q.x*.75-l.y*.21,q.y*.62-t*.80)).r-.5;
        q.x+=(n*.62+m*.30)*q.y*(.55+.9*q.y)+.04*sin(t*5.+q.y*7.)*q.y;
        float three=.10*cos(q.x*19.+l.y+n*5.)*smoothstep(.15,.7,q.y);                 // splits into tongues
        float w=.37*pow(max(0.,1.-q.y),.62)*smoothstep(-.10,.20,q.y+.05)+three*(1.-q.y);float d=(w-abs(q.x))/.37;float body=d+m*.30*q.y;
        float al=smoothstep(.02,.12,body);if(al<.01)discard;
        float heat=clamp(body*1.25+(1.-q.y)*.42-.18+l.x*.13+m*.25,0.,1.);
        vec3 c=mix(vec3(.80,.10,.22),vec3(.99,.33,.09),smoothstep(.05,.36,heat));c=mix(c,vec3(1.,.66,.16),smoothstep(.34,.62,heat));c=mix(c,vec3(1.,.93,.56),smoothstep(.64,.92,heat));
        gl_FragColor=vec4(toLinear(c)*1.12,al*mix(.80,.96,l.x*.5)*smoothstep(0.,.07,u.y));\n#include <colorspace_fragment>\n}` });
  own(o, { receive: false }); o.frustumCulled = false; o.renderOrder = 5; ctx.scene.add(o);
  // sparks
  const N = 11, sg = new T.CircleGeometry(.028, 5), s = new T.InstancedMesh(sg, null, list.length * N), seed = new Float32Array(list.length * N * 2); list.forEach(([x, y, z, h], i) => { for (let k = 0; k < N; k++) { M.makeScale(h, h, h).setPosition(x, y, z); s.setMatrixAt(i * N + k, M); seed.set([k / N, (k * .618) % 1], (i * N + k) * 2); } });
  sg.setAttribute('seed', new T.InstancedBufferAttribute(seed, 2));
  s.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now: time }, vertexShader: `attribute vec2 seed;uniform float now;varying float k;void main(){k=fract(now*(.32+.3*seed.y)+seed.x*3.1);vec4 b=instanceMatrix*vec4(0.,0.,0.,1.);float h=length(instanceMatrix[0].xyz);b.xyz+=h*vec3((seed.y-.5)*.5+.16*sin(now*2.+seed.x*20.)*k,.35+k*1.15,.12*sin(seed.x*30.));vec4 p=viewMatrix*b;p.xy+=position.xy*h*(1.-k)*1.3;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying float k;${toLinear}void main(){gl_FragColor=vec4(toLinear(mix(vec3(1.,.90,.5),vec3(1.,.36,.12),k))*1.2,1.-k*k);\n#include <colorspace_fragment>\n}` });
  own(s, { receive: false }); s.frustumCulled = false; s.renderOrder = 5; ctx.scene.add(s); return o;
}

// On this bright ground the plain foot ring was lost: here it is pearl with a deep blue edge, and it is measured half a metre
// nearer to the camera, so grass, shells and low stones never cover it. The hero's own boots still do.
export function heroRing(scene) {
  let ring = null; scene.traverse(o => { if (o.name === 'footRing' && !ring) ring = o; }); if (!ring) return;
  ring.geometry = new T.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2); ring.position.y = .07; ring.renderOrder = 6; ring.userData.painted = true;
  ring.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now: time }, vertexShader: 'varying vec2 u;void main(){u=uv*2.1-1.05;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;p.xyz*=1.-.62/length(p.xyz);vec4 q=projectionMatrix*p;gl_Position.z=q.z/q.w*gl_Position.w;}',
    fragmentShader: `uniform float now;varying vec2 u;${toLinear}void main(){float r=length(u);float line=smoothstep(.045,.018,abs(r-.70)),dark=smoothstep(.15,.03,abs(r-.70)),pool=smoothstep(.72,.1,r)*.16;float shine=.88+.12*sin(atan(u.y,u.x)*2.+now*1.4);
      vec3 c=mix(vec3(.05,.20,.42),vec3(.90,1.,1.)*shine,line);float a=max(line*.98,dark*.62);a=max(a,pool);gl_FragColor=vec4(toLinear(mix(vec3(.05,.20,.42),c,step(pool,a-.001))),a);\n#include <colorspace_fragment>\n}` });
}
