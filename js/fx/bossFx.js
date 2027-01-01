// Local +Z is the aim direction. All resources belong to the effect group;
// the normal combatFx teardown releases them, including instance buffers.
import * as T from 'three';
import { NEW } from '../data/newLooks.js';
import { faceViewer, signMaterial } from './bossSigns.js';          // BOSS SIGNS

const tau = 2 * Math.PI;
const sat = x => Math.min(1, Math.max(0, x));
const ease = x => 1 - (1 - sat(x)) ** 3;
const pulse = x => Math.sin(Math.PI * sat(x));
const frac = x => x - Math.floor(x);
const tint = (rgb, power = 1) => new T.Color(...rgb).multiplyScalar(power);
const countOf = n => Math.max(1, Math.min(2048, Math.round(n)));
const envelope = k => Math.min(1, k * 12, (1 - k) * 9);

function paint(group, geometry, color, options = {}, count = 0) {
  const mat = new T.MeshBasicMaterial({
    color, transparent: true, depthWrite: false, forceSinglePass: true, ...options
  });
  const mesh = count ? new T.InstancedMesh(geometry, mat, count) : new T.Mesh(geometry, mat);
  mesh.frustumCulled = false;
  group.add(mesh);
  return mesh;
}

// A single material and geometry per layer, with no per-particle allocation in update.
function batch(group, geo, color, count, options, order = 0) {
  const n = countOf(count), m = paint(group, geo, color, options, n);
  const pose = new T.Object3D();
  m.renderOrder = order;
  m.visible = false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (opacity, place) => {
    m.visible = opacity > .001;
    if (!m.visible) return;
    m.material.opacity = sat(opacity);
    for (let i = 0; i < n; i++) {
      place(pose, i, i * tau / n);
      pose.updateMatrix();
      m.setMatrixAt(i, pose.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
}

function star(points = 4) {
  const path = new T.Shape();
  for (let i = 0; i < 2 * points; i++) {
    const a = i * Math.PI / points, r = i % 2 ? (points === 4 ? .23 : .48) : 1;
    path[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
  }
  return new T.ShapeGeometry(path);
}

function halo({group, s, texture}, color = s.paintGlow ?? s.color) {
  const m = paint(group, new T.PlaneGeometry(), tint(color, s.glow),
    {map: texture, blending: T.AdditiveBlending, side: T.DoubleSide});
  m.rotation.x = -.93;
  return (r, y, strength, z = 0) => {
    m.position.set(0, y, z);
    m.scale.setScalar(r);
    m.material.opacity = sat(strength*s.haloStrength);
  };
}

function rim({group, s}, radius, y = .14, color = s.edge) {
  const w = Math.min(.48, s.thickness / radius);
  const m = paint(group, new T.RingGeometry(1 - w, 1, 96).rotateX(-Math.PI / 2),
    tint(color, s.glow), {side: T.DoubleSide});
  m.position.y = y;
  return (r, alpha, tilt = 0) => {
    m.rotation.z = tilt;
    m.scale.setScalar(Math.max(.001, r));
    m.material.opacity = sat(alpha);
  };
}

// Signed distances give the line and cone the same high-contrast border
// and inward countdown as the circular footprints. No texture per warning.
function footprint({group, s}, mode = 'warning') {
  const shape = mode === 'crust' ? 'ring' : s.shape || 'circle';
  const long = shape === 'line' || shape === 'cone';
  const extent = long ? Math.max(s.length, s.width) : s.radius;
  const uniforms = {
    kind: {value: ['circle','line','cone','ring'].indexOf(shape)},
    mode: {value: ['warning','mark','safe','crust'].indexOf(mode)},
    edge: {value: tint(s.edge, s.glow)}, ink: {value: tint(s.shadow)},
    ice: {value: tint(s.color, s.glow)}, opacity: {value: s.opacity},
    radius: {value: s.radius}, inner: {value: 0}, len: {value: s.length || 1},
    breadth: {value: (s.width || 1) / 2}, angle: {value: (s.span || 1) / 2},
    width: {value: s.thickness}, ticks: {value: s.ticks || 1},
    beat: {value: 0}, progress: {value: 0},
    hot: {value: tint(s.hot || s.edge)}, heat: {value: s.hot ? 1 : 0}   // hot = the color a warning turns as the blow comes nearer
  };
  const signed = NEW.bossSigns && s.sign && mode === 'warning' && signMaterial(s.sign, { shape, radius: s.radius, len: s.length, half: (s.span || 1) / 2, breadth: (s.width || 1) / 2, opacity: Math.min(1, s.opacity * 1.12) });
  if (signed) for (const n of ['inner', 'progress', 'beat']) uniforms[n] = signed.uniforms[n];
  const material = signed || new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: `varying vec2 p;
      void main(){
        p=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec2 p;
      uniform vec3 edge,ink,ice,hot; uniform float heat;
      uniform int kind,mode;
      uniform float progress,beat,radius,len,breadth,angle,width,inner,ticks,opacity;
      void main(){
        float r=length(p), a=atan(p.x,p.y+.00001);
        float d=radius-r, depth=radius;
        if(kind==1){
          d=min(breadth-abs(p.x),min(p.y,len-p.y));
          depth=min(breadth,len*.5);
        }
        if(kind==2){
          d=min(len-r,p.y*sin(angle)-abs(p.x)*cos(angle));
          depth=len*sin(angle)/(1.+sin(angle));
        }
        if(kind==3){d=min(d,r-inner);depth=(radius-inner)*.5;}
        float aa=max(fwidth(d),.003);
        float w=max(width,aa);
        if(d < -w*2.5) discard;
        float fill=smoothstep(-aa,aa,depth*progress-d);
        float inside=smoothstep(-aa,aa,d);
        float border=1.-smoothstep(.33*w,.67*w+aa,abs(d));
        float tooth=pow(max(0.,cos(a*ticks)),14.);
        float inset=1.-smoothstep(.1*w,.36*w+aa,abs(d-w*2.3));
        // warm from the start at the rim, and all of it when the blow lands: it can't be taken for a pattern on the floor
        float near=heat*progress*progress, warmth=heat*(.82+.18*smoothstep(.1,.6,progress));
        vec3 rimCol=mix(edge,hot,warmth), body=mix(ice,hot*.72,heat*.6+near*.4);
        vec3 col=mix(ink,body,.045+fill*(.62+.2*near));
        float alpha=opacity*(.5+.5*fill);
        if(mode==1){
          col=ink;
          alpha=opacity*(.3+.7*smoothstep(-aa,aa,radius*progress-r));
        }
        if(mode==2){
          col=mix(ink,ice,.42+beat*.18);
          alpha=opacity;
          vec2 q=abs(p)/radius;
          float crossMark=max(min(.39-q.x,.095-q.y),min(.39-q.y,.095-q.x));
          if(crossMark>0.){col=edge;alpha=1.;}
        }
        if(mode==3){
          col=mix(ice,edge,.15+.13*sin(41.*a+4.*r+beat)+.09*sin(13.*r-23.*a));
          alpha=opacity;
        }
        float shadow=1.-smoothstep(w,2.5*w,abs(d));
        col=mix(ink,col,inside*(1.-.68*shadow));
        alpha=mix(alpha*inside,.95,shadow);
        float detail=max(border,inset*(.3+.7*tooth));
        col=mix(col,(mode==0?rimCol:edge)*(.76+.24*beat),detail);
        gl_FragColor=vec4(col,max(alpha,detail));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const side = 2 * extent + 2, cuts = s.drape ? Math.min(90, Math.ceil(side * 5)) : 1;   // drape(x, z) = how much higher the ground is there (raised stones): the warning lies on top of them
  const plane = new T.Mesh(new T.PlaneGeometry(side, side, cuts, cuts).rotateX(-Math.PI / 2), material);
  if (s.drape) { const q = plane.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, s.drape(q.getX(i), q.getZ(i))); }
  plane.position.y = .147;
  plane.renderOrder = 2;
  group.add(plane); if (signed) faceViewer(plane);
  return (k, t, inner = s.innerRadius || 0) => {
    uniforms.inner.value = inner;
    uniforms.progress.value = k; if (signed) signed.uniforms.time.value = t;
    uniforms.beat.value = .5 + .5 * Math.sin(t * (s.pulse || s.speed || 1));
  };
}

function spray({group, s}) {
  const bits = batch(group, new T.OctahedronGeometry(), tint(s.color, s.glow), s.count);
  const snow = batch(group, star(), tint(s.edge, s.glow), Math.ceil(s.count/2));
  return k => {
    snow(1-k,(o,i,a)=>{
      const r=s.spread*ease(k)*(.7+.4*frac(i*.37));
      o.position.set(r*Math.sin(a),s.lift*pulse(k)*.46+.18,r*Math.cos(a));
      o.rotation.set(-.94,0,a+k*4);
      o.scale.setScalar(s.shardSize*(1-k));
    });
    bits(1 - k*k, (o,i,a) => {
      const r = s.spread * (.4 + .6 * frac(i * .618)) * ease(k);
      o.position.set(r*Math.sin(a), .14+s.lift*pulse(k)*(.5+.5*frac(i*.37)), r*Math.cos(a));
      o.rotation.set(i+k*6, a, i*4+k*9);
      o.scale.set(1, 1+i%4, .75).multiplyScalar(s.shardSize*(1-k));
    });
  };
}

function mist({group, s, texture}) {
  const fog = batch(group, new T.PlaneGeometry(), tint(s.mistColor, s.glow), s.puffs,
    {map:texture, side:T.DoubleSide});
  return (r, y, t, alpha) => fog(alpha*s.opacity, (o,i,a) => {
    const spin = t*s.drift+i*7;
    const d = r + Math.cos(spin)*s.puffSize*.19;
    o.position.set(d*Math.sin(a), .19+y*(.58+.42*Math.sin(spin)), d*Math.cos(a));
    o.rotation.set(-.88,0,spin);
    o.scale.setScalar(s.puffSize*(1+.29*Math.sin(i*5+t)));
  });
}

// Flat faces, a saturated foot and a bright refracted tip. Use the same
// profile for the central spire and all of the outlying peaks.
function crystal({group,s}, n = 1, block = false) {
  const sides = Math.min(16, Math.max(4, Math.round(s.facets)));
  const geo = new T.LatheGeometry([[0,0],[.83,0],[1,.18],[.81,block?.9:.66],[block?.63:0,1],[0,1]]
    .map(([x,y])=>new T.Vector2(x,y)), sides).toNonIndexed();
  const pos = geo.attributes.position, colors = [];
  const c = tint(s.color), e = tint(s.edge), base = tint(s.shadow);
  const shade = new T.Color();
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i), face=Math.floor(i/30);
    shade.copy(base).lerp(c,.36+y*.64).lerp(e, y**6*.49)
      .multiplyScalar(s.glow*(face%2?.42:.89));
    colors.push(shade.r,shade.g,shade.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return batch(group,geo,0xffffff,n,{vertexColors:true,side:T.FrontSide});
}

// Each branch is made of aligned segments. Lay a wider navy line under
// the luminous core so it stays visible across snow and glacial rock.
function veins({group,s}, trail = false) {
  const paths = [];
  function line(x,z,u,v,birth,width) {
    paths.push({x:(x+u)/2,z:(z+v)/2,len:Math.hypot(u-x,v-z),yaw:Math.atan2(u-x,v-z),birth,width});
  }
  if(trail){
    const n=countOf(s.branches);
    for(let i=0;i<n;i++){
      const z=i*s.length/n, side=i%2?1:-1;
      line(0,z,0,z+s.length/n,i/n,1.6);
      line(0,z,side*s.width*(.34+.16*Math.sin(i*2)),z+s.length/n,i/n,.78);
    }
  } else {
    const steps=Math.min(32,countOf(s.segments)), n=Math.min(Math.floor(1536/steps),countOf(s.count));
    for(let i=0;i<n;i++){
      let x=0,z=0;
      for(let j=1;j<=steps;j++){
        const a=i*tau/n+.14*Math.sin(i*7+j*3.7), r=s.radius*j/steps*(.83+.17*Math.cos(i*4));
        const u=r*Math.sin(a),v=r*Math.cos(a);
        line(x,z,u,v,(j-1)/steps,1.2-.79*j/steps);
        if(j%3===0)line(u,v,u+.19*s.radius*Math.sin(a+.84),v+.19*s.radius*Math.cos(a+.84),j/steps,.43);
        x=u;z=v;
      }
    }
  }
  // Keep the core above its shadow even when the trail points toward the camera.
  const layers=[s.shadow,s.color,s.edge].map((color,i)=>batch(group,new T.BoxGeometry(),tint(color,i?s.glow:1),paths.length,{},i-2));
  return (progress,alpha) => layers.forEach((draw,j)=>draw(alpha,(o,i)=>{
    const p=paths[i], l=sat((progress-p.birth)*(trail?s.branches:s.segments));
    const delta=(l-1)*p.len*.5;
    o.position.set(p.x+delta*Math.sin(p.yaw),.145+.012*j,p.z+delta*Math.cos(p.yaw));
    o.rotation.y=p.yaw;
    o.scale.set(s.thickness*p.width*(j===0?4.2:j===1?2.08:.71),.01,(p.len+s.thickness)*l);
  }));
}

function iceFrostCreep(ctx){
  const {group,s,origin}=ctx;
  if(s.target){
    const dx=s.target.x-origin.x,dz=s.target.z-origin.z;
    group.rotation.y=Math.atan2(dx,dz);
    s.length=Math.hypot(dx,dz);
  }
  const frost=veins(ctx,true), light=halo(ctx);
  const flakes=batch(group,star(),tint(s.edge,s.glow),s.count);
  return (k,t)=>{
    const f=sat(k/s.travel), alpha=sat((1-k)*6);
    frost(f,alpha);
    light(s.width*2,.24,alpha,f*s.length);
    flakes(alpha,(o,i)=>{
      const u=frac(i*.618), life=sat((f-u)*8);
      o.position.set(s.width*.47*Math.sin(i*7),.22+.36*life,u*s.length);
      o.rotation.set(-.99,0,t*2+i);
      o.scale.setScalar(life*s.size*(1+.7*Math.sin(i+11*t)));
    });
  };
}

function encase(ctx, block = false){
  const {s}=ctx, spire=crystal(ctx,1,block), shards=spray(ctx), light=halo(ctx);
  const ring=rim(ctx,s.radius);
  return k=>{
    const rise=ease(k/s.rise), shatter=sat((k-s.breakAt)/(1-s.breakAt));
    const size=rise*(1-ease(shatter*3));
    spire((s.opacity??.81)*size,o=>{
      o.position.y=.06;
      o.scale.set(s.radius,s.height*size,s.radius);
    });
    light(s.radius*4,s.height*.44*size,.59*size+pulse(shatter));
    ring(s.radius*(rise+shatter),1-shatter);
    if(k>=s.breakAt)shards(shatter);
  };
}

function orbit(ctx,dizzy){
  const {group,s,actor}=ctx, light=halo(ctx);
  // An explicit head anchor wins. Otherwise find the existing ice mace core once.
  let anchor=s.anchor || actor?.mace?.mace?.userData.core;
  if(!dizzy && !anchor)actor?.traverse?.(o=>{if(o.userData.core?.isObject3D)anchor=o.userData.core;});
  const ring=rim(ctx,s.radius,0,s.color);
  const glyph=new T.Shape();
  glyph.moveTo(0,1);glyph.lineTo(.74,0);glyph.lineTo(.12,-1);glyph.lineTo(.12,-.16);
  glyph.lineTo(.44,0);glyph.lineTo(0,.54);glyph.lineTo(-.44,0);glyph.lineTo(-.12,-.16);
  glyph.lineTo(-.12,-1);glyph.lineTo(-.74,0);glyph.closePath();
  const draw=batch(group,dizzy?star(5):new T.ShapeGeometry(glyph),tint(dizzy?s.color:s.edge,s.glow),s.count,{side:T.DoubleSide});
  const spark=batch(group,star(),tint(s.edge,s.glow),s.count);
  return (k,t)=>{
    if(!dizzy && anchor?.isObject3D)anchor.getWorldPosition(group.position);
    else group.position.y=(actor?.position.y??ctx.origin.y)+s.height;
    const alpha=envelope(k), r=s.radius*(dizzy?1:1-.24*k);
    ring(r,alpha*.84,s.tilt);
    light(r*2.6,0,alpha*(dizzy?.23:.71));
    for(const layer of [0,1]) (layer?spark:draw)(alpha,(o,i,a)=>{
      const b=a+t*s.speed-layer*.31;
      o.position.set(Math.sin(b)*r,Math.sin(b)*r*s.tilt,Math.cos(b)*r);
      o.rotation.set(-.89,0,dizzy?t*2:Math.sin(b)*.42);
      o.scale.setScalar(s.size*(layer?.34:1)*(.88+.12*Math.sin(i+t*8)));
    });
  };
}

function iceCrack(ctx){
  const {s,shake}=ctx, cracks=veins(ctx), fog=mist(ctx), light=halo(ctx);
  shake(s.shake,s.shakeDuration);
  return (k,t)=>{
    const r=ease(k/s.burst);
    cracks(r,1-k*k);
    fog(s.radius*ease(k)*.86,s.lift*pulse(k),t,pulse(k));
    light(s.radius*1.6,.35,1-r);
  };
}

function iceMistRing(ctx){
  const {s,group}=ctx, fog=mist(ctx), front=rim(ctx,s.maxRadius);
  const flakes=batch(group,star(),tint(s.edge,s.glow),s.count);
  // The wave ends at its specified radius, even if the caller changes speed.
  s.duration=s.maxRadius/Math.max(.01,s.speed);
  return (k,t)=>{
    const r=s.maxRadius*k, alpha=envelope(k);
    front(r,alpha);
    fog(r,s.height,t,alpha);
    flakes(alpha,(o,i,a)=>{
      const f=frac(i*.362+t*s.drift*.45);
      o.position.set(r*Math.sin(a),s.height*f,r*Math.cos(a));
      o.rotation.set(-.85,0,i+t);
      o.scale.setScalar(s.size*pulse(f));
    });
  };
}

function falling(ctx, glacier){
  const {s,shake}=ctx, ice=crystal(ctx,glacier?s.peaks:1);
  const shards=spray(ctx), light=halo(ctx), wave=rim(ctx,s.wave||s.splash);
  const fog=glacier?mist(ctx):null;
  let impacted=false;
  return (k,t)=>{
    const f=sat(k/s.fall), y=s.altitude*(1-f*f);
    const p=sat((k-s.fall)/(1-s.fall)), fade=glacier?sat((1-k)/(1-s.meltAt)):1-ease(p*6);
    if(glacier && !impacted && k>=s.fall){
      impacted=true;
      shake(s.shake,s.shakeDuration);
    }
    ice(.93*fade,(o,i,a)=>{
      const r=i?s.radius*.68:0;
      o.position.set(Math.sin(a)*r,y+(glacier?0:s.height*fade),Math.cos(a)*r);
      o.rotation.set(glacier?0:Math.PI,a,i?-.34:0,'YXZ');
      const w=s.radius*(glacier?(i?.43:.76):1);
      o.scale.set(w,s.height*(i?.58+.17*Math.sin(i*7):1)*fade,w);
    });
    const q=sat(p*(glacier?2.4:1));
    light(s.radius*4+s.spread,.19,.48*f*fade+pulse(q));
    wave((s.wave||s.splash)*ease(q),1-q);
    if(impacted || k>=s.fall)shards(q);
    if(fog)fog(s.radius*(.65+ease(p)),s.lift*.52,t,pulse(Math.sqrt(p)));
  };
}

function iceChunk(ctx){
  const {s}=ctx, ice=crystal(ctx,1,true), light=halo(ctx);
  const cracks=veins(ctx), pool=rim(ctx,s.puddle,.13,s.color);
  // Grow branching fissures down the front facets before the block subsides.
  const cuts=batch(ctx.group,new T.BoxGeometry(),tint(s.edge,s.glow),s.count);
  return k=>{
    const melt=sat((k-s.meltAt)/(1-s.meltAt)), h=s.height*(1-melt);
    ice(.88*(1-melt),o=>o.scale.set(s.radius,h,s.radius));
    light(s.radius*3.2,h*.46,.68*(1-melt));
    pool(s.radius+(s.puddle-s.radius)*melt,1-melt);
    const split=sat((k-s.crackStart)/(s.meltAt-s.crackStart));
    cuts(split*(1-melt),(o,i)=>{
      const side=i%2?1:-1, f=i/s.count;
      o.position.set(side*.14*s.radius,(.88-.69*f)*h,s.radius*(.8+.2*f));
      o.rotation.z=side*.88;
      o.scale.set(s.thickness,.49*s.radius*sat((split-f)*s.count),.08);
    });
    cracks(sat(k/s.meltAt),1-melt);
  };
}

function shimmer(ctx,safe){
  const {group,s}=ctx, light=halo(ctx,s.color);
  const base=safe?footprint(ctx,'safe'):rim(ctx,s.radius);
  const motes=batch(group,star(),tint(s.edge,s.glow),s.count);
  return (k,t)=>{
    const alpha=envelope(k), beat=.78+.22*Math.sin(t*s.pulse);
    if(safe)base(k,t);else base(s.radius*beat,alpha*beat);
    light(s.radius*(safe?2.2:3.2),safe?.22:s.height*.52,s.opacity*alpha*beat);
    motes(alpha,(o,i,a)=>{
      const f=frac(i*.618+t*(s.speed||.55)), r=s.radius*(safe?.94:.76+.18*Math.sin(i));
      o.position.set(r*Math.sin(a+t*.6),.2+f*s.height,r*Math.cos(a+t*.6));
      o.rotation.set(-.92,0,i+t);
      o.scale.setScalar(s.size*pulse(f)*(1+.5*Math.cos(i+t*5)));
    });
  };
}

function blizzardCrust(ctx){
  const {group,s,actor}=ctx, ground=footprint(ctx,'crust');
  const snow=batch(group,new T.OctahedronGeometry(),tint(s.edge,s.glow),s.count);
  const teeth=batch(group,new T.ConeGeometry(1,1,4),tint(s.color,s.glow),s.teeth);
  return (k,t)=>{
    // play() shallow-copies settings. A callback or actor field permits a
    // continuously shrinking boundary without rebuilding a single instance.
    const inner=typeof s.innerRadius==='function'?s.innerRadius(t):actor?.userData?.innerRadius??s.innerRadius;
    const r=Math.max(0,Math.min(s.radius,inner));
    ground(k,t,r);
    teeth(s.opacity,(o,i,a)=>{
      const h=s.height*(.12+.25*frac(i*.39));
      o.position.set((r+.17)*Math.sin(a),h*.5,(r+.17)*Math.cos(a));
      o.rotation.set(.34,a,0,'YXZ');
      o.scale.set(s.thickness,h,s.thickness);
    });
    snow(envelope(k),(o,i,a)=>{
      const f=frac(i*.47+t*s.speed*.56), d=r+(s.radius-r)*frac(i*.618);
      const b=a+t*s.speed*(.54+.26*frac(i*.41));
      o.position.set(d*Math.sin(b),s.height*(1-f),d*Math.cos(b));
      o.rotation.set(0,b,-.28);
      o.scale.set(2.8,.61,.61).multiplyScalar(s.size*pulse(f));
    });
  };
}

function arenaTint({group,s}){
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,
    uniforms:{wash:{value:tint(s.color)},strength:{value:0}},
    vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform vec3 wash;uniform float strength;
      void main(){gl_FragColor=vec4(wash,strength);
        #include <colorspace_fragment>
      }`
  }));
  m.frustumCulled=false;
  m.renderOrder=-100; // after opaque arena, before warnings and transparent spells
  group.add(m);
  s.duration=Math.max(.001,s.fadeIn+s.hold+s.fadeOut);
  return (_,t)=>{
    m.material.uniforms.strength.value=s.strength*Math.min(1,t/Math.max(.001,s.fadeIn),
      (s.duration-t)/Math.max(.001,s.fadeOut));
  };
}

export const bossFx={
  bossTelegraph:ctx=>footprint(ctx), iceFrostCreep, iceSpike:ctx=>encase(ctx),
  iceHammerRunes:ctx=>orbit(ctx,false), iceCrack, iceMistRing,
  icicleMark:ctx=>footprint(ctx,'mark'), icicleBurst:ctx=>falling(ctx,false),
  iceChunk, glacierDrop:ctx=>falling(ctx,true), safeCircle:ctx=>shimmer(ctx,true),
  frozenSolid:ctx=>encase(ctx,true), blizzardCrust, freeHitShine:ctx=>shimmer(ctx,false),
  bossDizzy:ctx=>orbit(ctx,true), arenaTint
};

// Shared helpers, reused by other bosses' looks (js/fx/captainFx.js) so every boss shares one style.
export { paint, batch, halo, rim, spray, mist, veins, star, tint, sat, ease, pulse, frac, envelope, countOf };
