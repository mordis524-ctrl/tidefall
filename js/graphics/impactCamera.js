// GRAPHICS: one light and one additive lens wash for the whole fight. Keep the
// light count stable to avoid recompiling every lit shader when a salvo arrives.
import * as T from 'three';
import { graphics } from './preferences.js';

export function impactCamera(scene,focus) {
  const lamp=new T.PointLight(0,0,16);
  const wash=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true, depthTest:false, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{glint:{value:lamp.color},strength:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(v,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform vec3 glint;uniform float strength;void main(){gl_FragColor=vec4(glint,strength*(.5+.4*dot(v,v)));}'
  }));
  wash.frustumCulled=false; wash.renderOrder=10000; wash.visible=false;
  wash.raycast=()=>{};
  scene.add(lamp,wash);
  let pending=null, current=null, age=0;
  function impact(settings,origin) {
    // Simultaneous hits share a single reaction, at the nearest real impact.
    // A heavier one (rank) always wins over a lighter one.
    const distance=focus.position.distanceToSquared(origin), rank=settings.rank??3;
    if(current && age<.12 && rank<(current.rank??3)) return;
    if(!pending || rank>pending.rank || rank===pending.rank && distance<pending.distance) pending={settings,origin,distance,rank};
  }
  function render(camera,dt,draw) {
    if(pending) {
      current=pending.settings;
      lamp.position.copy(pending.origin); lamp.position.y+=2;
      lamp.color.set(current.paint.glow);
      age=0; pending=null;
    } else if(current) {
      age+=dt;
      // Hold only the presented image. Input, collision and timers still advance.
      if(!graphics.reduceShake && age<current.hold && !api.show) return;
    } else {draw();wash.visible=false;return;}
    const s=current, f=Math.max(0,1-age/.33)**2;
    const pulse=Math.max(0,1-age/.19)**2;
    lamp.intensity=s.light*s.paint.intensity*pulse*(graphics.reduceFlash?.12:1);
    wash.visible=!graphics.reduceFlash && pulse>0;
    wash.material.uniforms.strength.value=s.flash*pulse;
    const zoom=camera.zoom;
    if(!graphics.reduceShake) {camera.zoom*=1+s.punch*f;camera.updateProjectionMatrix();}
    try { draw(); } finally {
      camera.zoom=zoom; camera.updateProjectionMatrix();
      if(!f) current=null;
    }
  }
  // under the loading screen: the warm-up's blows must not hold the picture, and the wash is drawn once, unseen
  const forget=()=>{pending=current=null;wash.material.uniforms.strength.value=0;wash.visible=true;};
  const drop=()=>{pending=current=null;lamp.intensity=0;wash.visible=false;};   // SCENE VIEWER: nothing left over from before
  const api={impact,render,forget,drop,show:false};   // show = draw also while a blow holds the picture (SCENE VIEWER)
  return api;
}
