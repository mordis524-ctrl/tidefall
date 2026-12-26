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
  if(id==='hook')return hone(root);
  if(id==='carrionDebt')return debt(root,scene);
  return {update(){},dispose(){}};
}

// Two orbit positions. The skull has a matching inset on its reverse face.
// In flight the strips follow world-space history. At rest they curl upward in place.
function debt(root,scene){
  const eyes=root.getObjectByName('Eyes'), glow=eyes.material=eyes.material.clone();
  const geom=new T.BufferGeometry(), steps=16, count=steps*4;
  const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(count*2),2), indices=[];
  for(let i=0;i<count;i+=2){
    let j=i/2%steps;
    uv.setXY(i,-1,j/(steps-1));uv.setXY(i+1,1,j/(steps-1));
    if(j)indices.push(i-2,i-1,i,i,i-1,i+1);
  }
  geom.setAttribute('position',pos);geom.setAttribute('uv',uv);geom.setIndex(indices);
  const dash={value:0}, mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{dash,tint:{value:new T.Color('#19e3e5')}},
    vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float dash;uniform vec3 tint;
    void main(){float p=st.x, y=st.y, a=1.-abs(p);
      float l=abs(p)-.52, f=a*a+.32*exp(-90.*l*l);
      gl_FragColor=vec4(tint,(1.-y)*mix(f*.84,a*1.4,dash));
      #include <colorspace_fragment>
    }`});
  const strips=new T.Mesh(geom,mat);strips.frustumCulled=false;scene.add(strips);
  const trails=[0,1].map(()=>Array.from({length:steps},()=>new T.Vector3()));
  const at=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3(),along=new T.Vector3(),eye=new T.Vector3();
  // Extrude toward the camera plane. Keep the width finite on straight thrusts.
  const view=new T.Vector3(0,0,1);
  strips.onBeforeRender=(_,__,camera)=>{camera.getWorldDirection(view);};
  let t=0,life=0;
  return {update(dt,swinging){
    t+=dt;life=swinging?.155:Math.max(0,life-dt);
    dash.value=Math.min(1,life*12);glow.emissiveIntensity=1.14+.17*Math.sin(t*5);
    for(let n=0;n<2;n++){
      const path=trails[n],s=n*2-1;
      eye.set(-.06163+.02632*s,.32076-.00958*s,0).applyMatrix4(eyes.matrixWorld);
      const face=normal.set(0,0,1).transformDirection(eyes.matrixWorld).dot(view)>0?-1:1;
      eye.addScaledVector(normal,.057*face);
      if(t<=dt||path[0].distanceToSquared(eye)>1.6)for(const q of path)q.copy(eye);
      for(let j=steps-1;j>0;j--)path[j].lerp(path[j-1],Math.min(1,dt*90));
      path[0].copy(eye);
      for(let j=0;j<steps;j++){
        const u=j/(steps-1),k=n*steps*2+j*2,flow=t*3.5-u*7+n;
        v.set(.046*Math.sin(flow)*u+.04*u*s,.24*u,.043*u*Math.cos(flow)).add(eye);
        at.copy(v).lerp(path[j],dash.value);
        along.subVectors(path[Math.min(steps-1,j+1)],path[Math.max(0,j-1)]);
        if(along.lengthSq()<.00001||life<=0)along.set(0,1,0);
        v.crossVectors(view,along).normalize().multiplyScalar((life>0?.013:.029+.023*u)*(1-.5*u));
        pos.setXYZ(k,at.x-v.x,at.y-v.y,at.z-v.z);
        pos.setXYZ(k+1,at.x+v.x,at.y+v.y,at.z+v.z);
      }
    }
    pos.needsUpdate=true;
  },dispose(){strips.removeFromParent();mat.dispose();geom.dispose();glow.dispose();}};
}

// Limit the mirror flash on the aged flat. Only the sharpened lip and grind
// (the two non-black emissive tiles) carry the glancing highlight.
function hone(root){
  const blade=root.getObjectByName('Frame'), steel=blade.material=blade.material.clone();
  steel.customProgramCacheKey=()=> 'hook-grind';
  steel.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float polish=smoothstep(.012,.125,totalEmissiveRadiance.b);
      float flash=1.-abs(dot(normal,normalize(vViewPosition)));
      vec3 aged=outgoingLight/(1.+outgoingLight*7.4);
      outgoingLight=mix(aged,outgoingLight+vec3(.16,.18,.21)*flash,polish);
      #include <opaque_fragment>
    `);
  };
  return {update(){},dispose(){steel.dispose();}};
}
