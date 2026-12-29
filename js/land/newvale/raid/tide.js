// THE SEA AROUND THEM: soft, thin ripples that open around everybody who stands in the water, and nothing else. No lights in front of their eyes, no foam, no footprints, no drops (the owner, Dec 28).
//   tide.update(clock, crew)      crew = [{ e, kind, tall, ph, low }]. One draw. At true heights, the sea is 0.
import * as THREE from 'three';
const RINGS = 18;
export function createTide({ root, H }) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Z = new THREE.Vector3(), time = { value: 0 }, g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), k = new THREE.InstancedBufferAttribute(new Float32Array(RINGS * 2), 2); k.setUsage(THREE.DynamicDrawUsage); g.setAttribute('k', k);
  const rings = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time }, vertexShader: 'attribute vec2 k; varying vec2 p,q; void main(){ p=uv*2.-1.; q=k; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p,q; uniform float t;
      float ring(float r,float u){ return smoothstep(.10,.0,abs(r-.22-.72*u))*(1.-u)*smoothstep(.0,.15,u); }
      void main(){ float r=length(p),u=fract(t*.26+q.y); float al=(ring(r,u)+ring(r,fract(u+.5)))*q.x*.30*smoothstep(1.,.75,r); if(al<.01) discard; gl_FragColor=vec4(vec3(.72,.86,.96),al);
      #include <colorspace_fragment>
      }` }), RINGS); rings.name = 'nv:raidRings'; rings.userData.painted = true; rings.frustumCulled = false; rings.renderOrder = 4; rings.count = 0; root.add(rings);
  return {
    rings, clear() { rings.count = 0; },
    update(clock, crew) {
      time.value = clock; let n = 0; for (const c of crew) {
        const e = c.e; if (e.dead || !e.g.visible || n >= RINGS) continue; const p = e.g.position, y = H.groundAt(p.x, p.z), up = y + c.tall - (c.low || 0); if (y > -.03 || up < .05) continue;
        const w = c.kind === 'hauler' ? 4.2 : c.kind === 'cook' ? 3.2 : 2.6; M.compose(V.set(p.x, .035, p.z), Q.identity(), Z.set(w, 1, w)); rings.setMatrixAt(n, M); k.setXY(n, Math.min(1, up / .4) * Math.min(1, -y * 5), c.ph); n++;
      }
      rings.count = n; rings.instanceMatrix.needsUpdate = k.needsUpdate = true;
    },
  };
}
