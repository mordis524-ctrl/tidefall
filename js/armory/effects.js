import * as T from 'three';

// Make a per-equipped-copy material. The shared prototype and inventory thumbnail stay still.
function pulse(root) {
  const heart=root.getObjectByName('Heart'), left=root.getObjectByName('GillsL'), right=root.getObjectByName('GillsR');
  const veins=root.getObjectByName('Arteries'), phase={value:0};
  const blood=veins.material=veins.material.clone(), muscle=heart.material=heart.material.clone();
  blood.customProgramCacheKey=()=> 'pulse1';
  blood.onBeforeCompile=s=>{
    s.uniforms.beat=phase;
    s.vertexShader='varying float height;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nheight=position.y;');
    s.fragmentShader='varying float height; uniform float beat;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      float d=height+.065-beat;
      totalEmissiveRadiance*=.40+3.1*exp(-490.*d*d)+.75*exp(-1600.*(d+.098)*(d+.098));
    `);
  };
  let t=0,breath=0;
  return {update(dt) {
    breath+=dt;t=(t+dt)%.93;
    const bump=(a,b)=>Math.exp(-(((t-a)/b)**2)), k=bump(.13,.056)+.58*bump(.297,.066);
    heart.scale.set(1+.145*k,1+.10*k,1+.18*k);
    muscle.emissiveIntensity=.64+.98*k;
    phase.value=(t-.13)*.98;
    left.scale.x=right.scale.x=.96+.09*Math.cos(3.378*breath)-.12*k;
  },dispose(){blood.dispose();muscle.dispose();}};
}
export function awaken(id,root,scene){
  if(id==='secondPulse')return pulse(root);
  return {update(){},dispose(){}};
}
