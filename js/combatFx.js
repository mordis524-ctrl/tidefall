import { bossMoveFx } from './fx/bossMoveFx.js';
import { surge, rupture, keepHeroVisible } from './fx/impact.js';   // GRAPHICS
import { paintFor } from './data/zoneLooks.js';
import { graphics } from './graphics/preferences.js';   // GRAPHICS
import { bossFx } from './fx/bossFx.js';
import { captainFx } from './fx/captainFx.js';
import { tollFx } from './fx/tollFx.js';
import { hushFx } from './fx/hushFx.js';
import { crabFx } from './fx/crabFx.js';
import { fireFx } from './fx/fireFx.js';
import { vesperFx } from './fx/vesperFx.js';
import { valeGiantFx } from './fx/valeGiantFx.js';   // GIANTS
import { unfinFx } from './fx/unfinishedFx.js';
import { auraFx } from './fx/auraFx.js';
import { comboFx } from './fx/comboFx.js';   // COMBO
import { riseFx } from './fx/riseFx.js';   // NEAR: the new Warrior's slash
import { ultimateFx } from './fx/ultimates.js';   // ULTIMATES
import { skillFx } from './fx/skillFx.js';   // SKILLS
import { NEW } from './data/newLooks.js';
import { ULTIMATES } from './data/ultimates.js';
import * as THREE from 'three';
import { ANIMATIONS, SLOTS, readAnimations } from './data/animations.js';

const tau = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));
const pulse = k => Math.sin(Math.PI * clamp(k));
const ease = k => 1 - (1 - clamp(k)) ** 3;
const tint = (color, glow = 1) => new THREE.Color(...color).multiplyScalar(glow);

function mesh(group, geometry, color = 0xffffff, options = {}, count = 0) {
  const material = new THREE.MeshBasicMaterial({
    color, transparent: true, depthWrite: false, forceSinglePass: true, ...options
  });
  const result = count ? new THREE.InstancedMesh(geometry, material, count) : new THREE.Mesh(geometry, material);
  group.add(result);
  return result;
}

// Each family of fragments is a single draw. Reuse one transform while updating its instances.
function batch(group, geometry, count, color, options) {
  const instances = mesh(group, geometry, color, options, count);
  instances.frustumCulled = false;
  instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const pose = new THREE.Object3D();
  return (opacity, place) => {
    instances.material.opacity = opacity;
    for (let i = 0; i < count; i++) {
      place(pose, i, i * tau / count);
      pose.updateMatrix();
      instances.setMatrixAt(i, pose.matrix);
    }
    instances.instanceMatrix.needsUpdate = true;
  };
}

function flash({group, texture, s}, color = s.paintGlow ?? s.edge) {
  const light = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture, color: tint(color, s.glow), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  light.position.y = .9;
  group.add(light);
  return (size, alpha) => {
    light.scale.setScalar(size);
    light.material.opacity = alpha;
  };
}

function ribbon({group, s}, radius, span, width, rise = s.rise) {
  const positions = [], colors = [], indices = [];
  const steps = 40, edgeColor = tint(s.edge,s.glow), body = tint(s.color,s.glow);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const angle = (u - .5) * span;
    const taper = Math.sin(u * Math.PI) ** .65;
    const edge = radius * (.84 + .16 * u);
    for (const inset of [1, .14, 0]) {
      const r = edge - inset * width * taper;
      positions.push(Math.sin(angle) * r, (u - .5) * rise, Math.cos(angle) * r);
      const color = inset === 0 ? edgeColor : body;
      const brightness = inset === 1 ? .09 : .35 + .65 * u;
      colors.push(color.r * brightness, color.g * brightness, color.b * brightness);
    }
    if (i > 0) {
      for (let j = i * 3; j <= i * 3 + 1; j++) {
        indices.push(j - 3, j, j + 1, j - 3, j + 1, j - 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  return mesh(group, geometry, undefined, {vertexColors: true, side: THREE.DoubleSide});
}

function slash(ctx) {
  const {group, s, facing} = ctx;
  group.position.y += s.height;
  ribbon(ctx, s.radius, s.span, s.radius*s.thickness);
  for (let i = 1; i <= (s.echoes ?? 1); i++) {   // echo ribbons; higher levels add more
    const echo = ribbon(ctx, s.radius*s.echoScale**i, s.span*(.88-.08*i), s.echoWidth);
    echo.position.y = -.18*i;
    echo.rotation.y = -.17*i;
  }
  return k => {
    group.rotation.y = facing + s.sweep*(k-.5);
    group.scale.setScalar(.76 + .24*ease(k));
    for (const arc of group.children) arc.material.opacity = 1-k*k;
  };
}

function spin(ctx) {
  const {group, s, actor} = ctx;
  for (let i = 0; i < s.count; i++) {
    const arc = ribbon(ctx, s.radius-s.inset*i, s.span, s.thickness);
    arc.rotation.y = i*tau/s.count;
    arc.position.y = s.height+i*s.spacing;
  }
  return (k,t) => {
    group.rotation.y = actor ? actor.rotation.y : t*s.speed;
    const strength = Math.min(1,k*14,(1-k)*10);
    group.scale.setScalar(.73+strength*.27);
    for (const arc of group.children) arc.material.opacity = s.opacity*strength;
  };
}

function impact(ctx) {
  const {group, s, origin} = ctx;
  ctx.sparks(origin, s.burst);
  group.position.y += s.height;
  group.rotation.y = 0;
  const arc = ribbon(ctx,s.radius,s.span/s.count,s.thickness);
  group.remove(arc);
  const arcs = new THREE.InstancedMesh(arc.geometry, arc.material, s.count);
  group.add(arcs);
  const shards = mesh(group, new THREE.OctahedronGeometry(), tint(s.color,s.glow), {}, s.count);
  const pose = new THREE.Object3D();
  for (let i = 0; i < s.count; i++) {
    const a = i*tau/s.count;
    arcs.setMatrixAt(i, pose.matrix.makeRotationY(a));
    const r = s.radius*(.48+.22*Math.sin(i*7));
    pose.position.set(Math.sin(a)*r,.1,Math.cos(a)*r);
    pose.rotation.set(1.42,a,0,'YXZ');
    pose.scale.set(s.shardWidth,s.shardLength*(i%2 ? .52 : 1),s.shardWidth);
    pose.updateMatrix();
    shards.setMatrixAt(i,pose.matrix);
  }
  return k => {
    const size = .12+.88*ease(k);
    group.scale.set(size,1,size);
    shards.position.y = pulse(k)*s.lift;
    arcs.material.opacity = shards.material.opacity = 1-k*k;
  };
}

function potion({group,s,sparks,origin}) {
  sparks(origin,s.burst);
  const ring = mesh(group,new THREE.RingGeometry(1-s.thickness,1,48).rotateX(-Math.PI/2),
    tint(s.color,s.glow),{toneMapped:false,side:THREE.DoubleSide});
  group.position.y = s.height;
  return k => {
    ring.scale.setScalar(s.start+(s.radius-s.start)*k);
    ring.material.opacity = 1-k;
  };
}

function dodge({s,actor,origin,sparks}) {
  return () => {
    if (Math.random() < s.chance) sparks(actor?.position ?? origin,s.burst);
  };
}

// Gradient from a translucent inner skirt to a narrow, white-hot lip.
function crest({group,s}) {
  const geo = new THREE.RingGeometry(1-s.thickness,1,72,4).rotateX(-Math.PI/2);
  const colors = [];
  for (let j=0; j<=4; j++) {
    const color = tint(j===3 ? s.edge : s.color,s.glow);
    for (let i=0; i<=72; i++) colors.push(color.r,color.g,color.b,[0,.18,.55,1,.1][j]);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  const ring = mesh(group,geo,undefined,{vertexColors:true,side:THREE.DoubleSide});
  ring.position.y = .18;
  return k => {
    ring.scale.setScalar(s.radius*ease(k));
    ring.material.opacity = 1-k*k;
  };
}

function warCry(ctx) {
  const {group,s,texture,shake} = ctx;
  const front = crest(ctx), echo = crest(ctx), light = flash(ctx);
  const dust = batch(group,new THREE.PlaneGeometry(),s.dustCount,tint(s.dust),{map:texture});
  const chips = batch(group,new THREE.OctahedronGeometry(),s.count,tint(s.debris));
  shake(s.radius*s.shakePerMetre,s.shakeDuration);
  return (k,t) => {
    front(k);
    echo(clamp((t-s.echoDelay)/(s.duration-s.echoDelay)));
    const f = clamp(t/s.flashDuration);
    light(s.flashSize*(.5+f),1-f);
    dust(.8*pulse(k),(p,i,a) => {
      const r = s.radius*ease(k)*(.84+.12*Math.sin(i*4));
      p.position.set(r*Math.sin(a),.2+k,r*Math.cos(a));
      p.rotation.x = -.8;
      p.scale.setScalar(s.dustSize*(.7+k));
    });
    chips(1-k*k,(p,i,a) => {
      const r = s.radius*ease(k)*(.67+.26*Math.cos(i*5));
      p.position.set(r*Math.sin(a),.1+s.lift*pulse(k)*(.64+.35*Math.sin(i*7)),r*Math.cos(a));
      p.rotation.set(a+k*9,a,k*4);
      p.scale.set(s.size,s.size*(1+i%3),s.size).multiplyScalar(1-k);
    });
  };
}

function wave(ctx) {
  const {s} = ctx;
  const rings = Array.from({length:s.count},() => crest(ctx));
  return (_,t) => rings.forEach((ring,i) => ring(clamp((t-i*s.delay)/(s.duration-i*s.delay))));
}

function fire(ctx) {
  const {s,group} = ctx;
  const flames = batch(group,new THREE.ConeGeometry(1,1,6),s.count,tint(s.color,s.glow));
  const sparks = batch(group,new THREE.OctahedronGeometry(),s.count,tint(s.edge,s.glow));
  const light = flash(ctx);
  return k => {
    const heat = pulse(Math.sqrt(k)), r = s.radius*ease(k);
    light(r,heat);
    flames(1-k*k,(p,i,a) => {
      const size = s.size*heat;
      const reach = r*(.6+.3*Math.sin(i*11));
      p.position.set(reach*Math.sin(a),heat*s.lift*.38,reach*Math.cos(a));
      p.rotation.set(.7-k*.65,a,.18*Math.cos(i),'YXZ');
      p.scale.set(size,s.length*heat*(1+.4*Math.cos(i*9)),size);
    });
    sparks(1-k,(p,i,a) => {
      p.position.set(r*Math.sin(a),s.lift*pulse(k)*(1+.5*Math.sin(i*5)),r*Math.cos(a));
      p.scale.setScalar(s.size*.25*(1-k));
    });
  };
}

function ice({s,group}) {
  const crystal = new THREE.OctahedronGeometry();
  const shades = [], normal = crystal.attributes.normal;
  for (let i=0; i<normal.count; i++) {
    const c = tint(normal.getX(i)>0 ? s.color : s.edge,s.glow*(normal.getY(i)>0 ? 1 : .25));
    shades.push(c.r,c.g,c.b);
  }
  crystal.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  const shards = batch(group,crystal,s.count,undefined,{vertexColors:true});
  return k => shards(1-k**4,(p,i,a) => {
    const split = clamp((k-.38)/.62), size = ease(k*4)*(1-split**2);
    const r = s.radius*(.42+.2*Math.sin(i*11)+split*.44);
    p.position.set(r*Math.sin(a),s.lift*(size+pulse(split)),r*Math.cos(a));
    p.scale.set(s.thickness,s.length*(.6+.3*Math.cos(i*9)),s.thickness).multiplyScalar(size);
    p.rotation.set(.32+split*1.9,a,0,'YXZ');
  });
}

function bolt(ctx) {
  const {s,group} = ctx;
  const light = flash(ctx);
  const segments = 8;
  const paths = [];
  for (let b=0; b<s.count; b++) {
    let start = new THREE.Vector3();
    for (let j=1; j<=segments; j++) {
      const end = new THREE.Vector3(s.spread*(.28*Math.sin(j*11+b*2)+Math.sin(b*4)*j/segments),
        s.length*j/segments, s.spread*Math.sin(b*7+j)*.34);
      const axis = end.clone().sub(start);
      paths.push({center:start.clone().lerp(end,.5),length:axis.length(),
        rotation:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize())});
      start = end;
    }
  }
  const bolts = batch(group,new THREE.BoxGeometry(),paths.length,tint(s.edge,s.glow));
  const glow = batch(group,new THREE.BoxGeometry(),paths.length,tint(s.color,s.glow),{blending:THREE.AdditiveBlending});
  function trace(width) {
    return (p,i) => {
      const line = paths[i];
      p.position.copy(line.center);
      p.quaternion.copy(line.rotation);
      p.scale.set(width,line.length+width,width);
    };
  }
  return k => {
    const strength = (1-k)*(.7+.3*Math.cos(k*24));
    bolts(strength,trace(s.thickness));
    glow(strength*.38,trace(s.thickness*4));
    light(s.flashSize,strength);
  };
}

function trail(ctx) {
  const {s} = ctx;
  const arcs = [1,-1].map(sign => ribbon(ctx,s.radius,s.span,s.thickness,sign*s.rise));
  return (_,t) => arcs.forEach((arc,i) => {
    const k = clamp((t-i*s.delay)/(s.duration-i*s.delay));
    arc.rotation.y = (i ? -1 : 1)*s.sweep*(k-.5);
    arc.position.y = s.rise*.5;
    arc.material.opacity = pulse(k);
  });
}

function heal(ctx) {
  const {s,group} = ctx;
  const light = flash(ctx,s.color);
  const crosses = batch(group,new THREE.BoxGeometry(),s.count*2,tint(s.edge,s.glow));
  return k => {
    light(s.flashSize,pulse(k));
    crosses(pulse(k),(p,i) => {
      const n = Math.floor(i/2), a = n*tau/s.count;
      p.position.set(s.radius*Math.sin(a),s.lift*(k+.16*Math.sin(n*7)),s.radius*Math.cos(a));
      p.rotation.set(-.8,0,i%2 ? Math.PI/2 : 0);
      p.scale.set(s.size*.32,s.size,s.size*.28).multiplyScalar(pulse(k)*2);
    });
  };
}

function smoke({s,group}) {
  const clouds = batch(group,new THREE.IcosahedronGeometry(1,1),s.count,tint(s.color));
  const motes = batch(group,new THREE.OctahedronGeometry(),s.count,tint(s.edge,s.glow));
  return (k,t) => {
    group.rotation.y = s.speed*t;
    clouds(pulse(k)*.9,(p,i,a) => {
      const r = s.radius*(.55+.35*Math.sin(i*13))*ease(k);
      p.position.set(r*Math.sin(a),s.lift*k*(1+.35*Math.sin(a*3)),r*Math.cos(a));
      p.scale.setScalar(s.size*pulse(k)*(.95+.2*Math.cos(i)));
    });
    motes(pulse(k),(p,i,a) => {
      p.position.set(s.radius*Math.sin(a),s.lift*(k+.35*Math.sin(i*5)),s.radius*Math.cos(a));
      p.scale.set(s.size*.08,s.size*.24,s.size*.08);
    });
  };
}

function volley({s,group}) {
  const shafts = batch(group,new THREE.BoxGeometry(),s.count,tint(s.color,s.glow));
  const tips = batch(group,new THREE.ConeGeometry(1,1,4),s.count,tint(s.edge,s.glow));
  return (k,t) => {
    function arrows(tip) {
      return (p,i) => {
        const time = t-i*s.delay, h = Math.max(0,s.height-time*s.speed);
        const offset = tip ? 0 : s.length*.5, r = s.radius*Math.sqrt((i+.5)/s.count);
        const w = time < 0 ? 0 : s.thickness;
        p.position.set(r*Math.sin(i*2.4)+(h+offset)*.55,h+offset,r*Math.cos(i*2.4));
        p.rotation.z = Math.PI-Math.atan(.55);
        if (tip) p.scale.set(w*4,w*9,w*4);
        else p.scale.set(w,time<0 ? 0 : s.length*1.15,w);
      };
    }
    const opacity = clamp((1-k)*6);
    shafts(opacity,arrows(false));
    tips(opacity,arrows(true));
  };
}

function wind(ctx) {
  const {s,group} = ctx;
  const arc = ribbon(ctx,s.radius,s.span,s.thickness);
  group.remove(arc);
  const spiral = new THREE.InstancedMesh(arc.geometry,arc.material,s.count);
  const pose = new THREE.Object3D();
  for (let i=0; i<s.count; i++) {
    const size = .42+.58*i/s.count;
    pose.scale.set(size,1,size);
    pose.rotation.y = i*2.4;
    pose.position.y = s.height*(i+.5)/s.count;
    pose.updateMatrix();
    spiral.setMatrixAt(i,pose.matrix);
  }
  group.add(spiral);
  return (k,t) => {
    group.rotation.y = s.speed*t;
    group.scale.setScalar(pulse(k)**.5);
    spiral.material.opacity = pulse(k);
  };
}

function pillar(ctx) {
  const {group,s} = ctx;
  const light = flash(ctx);
  const beam = mesh(group,new THREE.CylinderGeometry(s.radius*.6,s.radius,s.height,24),
    tint(s.color,s.glow),{blending:THREE.AdditiveBlending});
  beam.position.y = s.height/2;
  const rays = batch(group,new THREE.BoxGeometry(),s.count,tint(s.edge,s.glow));
  return k => {
    const power = pulse(k)**.6;
    beam.material.opacity = power*.42;
    light(s.flashSize,power);
    rays(power,(p,i,a) => {
      const r = s.radius*power;
      p.position.set(r*Math.sin(a),s.height/2,r*Math.cos(a));
      p.scale.set(s.thickness*power,s.height,s.thickness*power);
    });
  };
}

// A flying projectile: glowing core, halo and a fading trail. The ability engine moves it (as the actor); this only draws it.
function orb(ctx) {
  const {s,group} = ctx;
  group.rotation.y = 0;
  const core = mesh(group,new THREE.IcosahedronGeometry(1,1),tint(s.edge,s.glow),{toneMapped:false});
  core.position.y = s.height;
  const halo = flash(ctx,s.color);
  const trail = batch(group,new THREE.IcosahedronGeometry(1,0),s.count,tint(s.color,s.glow),{toneMapped:false,blending:THREE.AdditiveBlending});
  const seen = [];
  return (k,t) => {
    seen.unshift([group.position.x,group.position.z]);
    if (seen.length > s.count+1) seen.length = s.count+1;
    core.scale.setScalar(s.size*(1+.12*Math.sin(t*30)));
    core.rotation.set(t*s.spin,t*s.spin*.7,0);
    halo(s.size*s.flashSize,.85);
    trail(.75,(p,i) => {
      const [x,z] = seen[Math.min(seen.length-1,i+1)], f = 1-i/s.count;
      p.position.set(x-group.position.x,s.height,z-group.position.z);
      p.scale.setScalar(s.size*.75*f);
    });
  };
}

// Small fixed-random helper so every cast scatters its stars the same way for the same index.
const hash = n => { const x = Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); };

// A puffy five-point star: bright face, warmer sides.
function starGeometry(s) {
  const shape = new THREE.Shape();
  for (let i=0; i<10; i++) {
    const a = i*Math.PI/5, r = i%2 ? .45 : 1;
    shape[i ? 'lineTo' : 'moveTo'](Math.sin(a)*r, Math.cos(a)*r);
  }
  const geo = new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:1});
  geo.center();
  const normal = geo.attributes.normal, shades = [];
  for (let i=0; i<normal.count; i++) {
    const c = tint(Math.abs(normal.getZ(i)) > .7 ? s.edge : s.color, s.glow);
    shades.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  return geo;
}

// Glowing dots with their own brightness each (additive, so dark = invisible).
function glowPoints(group, texture, count, size) {
  const pos = new Float32Array(count*3), col = new Float32Array(count*3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const points = new THREE.Points(geo,new THREE.PointsMaterial({map:texture, size, vertexColors:true,
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false}));
  points.frustumCulled = false;
  group.add(points);
  return {pos, col, done() { geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; }};
}

// Star Volley: real stars fall at a slant across the area, each with a twinkling trail and a little star burst where it lands.
// count = stars, radius = area, fall = seconds in the air, burstTime = seconds of the landing burst.
function stars(ctx) {
  const {s,group,texture} = ctx;
  group.rotation.y = 0;
  const n = s.count, T = s.trail, B = s.burst;
  const geo = starGeometry(s);
  const mat = {vertexColors:true, blending:THREE.AdditiveBlending, toneMapped:false};
  const big = mesh(group,geo,0xffffff,mat,n), small = mesh(group,geo,0xffffff,mat,n*B);
  for (const m of [big,small]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  const trail = glowPoints(group,texture,n*T,s.size*1.1);
  const flashes = glowPoints(group,texture,n,s.size*4);
  const span = Math.max(0,s.duration-s.fall-s.burstTime);
  const plan = Array.from({length:n},(_,i) => {
    const a = hash(i)*tau, r = s.radius*Math.sqrt(hash(i+50));
    return {start: n>1 ? span*i/(n-1)+hash(i+9)*.06 : 0, x:Math.sin(a)*r, z:Math.cos(a)*r, spin:hash(i+3)*tau};
  });
  const pose = new THREE.Object3D(), color = new THREE.Color(), dark = new THREE.Color(0,0,0);
  // Where star i is at time t: starts high and up-wind, slides down a slanted line to its landing spot.
  const at = (p,t) => { const f = clamp((t-p.start)/s.fall), h = s.height*(1-f*f); return [p.x-h*s.slant, h+.15, p.z-h*s.slant*.4]; };
  return (_,t) => {
    plan.forEach((p,i) => {
      const f = (t-p.start)/s.fall, landed = (t-p.start-s.fall)/s.burstTime;
      // The falling star
      const [x,y,z] = at(p,t);
      pose.position.set(x,y,z);
      pose.rotation.set(-1.05,0,p.spin+t*7);
      pose.scale.setScalar(f>=0 && f<1 ? s.size*(1+.08*Math.sin(t*30+i)) : 0);
      pose.updateMatrix(); big.setMatrixAt(i,pose.matrix);
      // Trail: dots along the path a moment behind the star, twinkling and fading toward the tail
      for (let j=0; j<T; j++) {
        const tj = t-(j+1)*s.trailGap, live = tj>=p.start && tj<=p.start+s.fall;
        const [tx,ty,tz] = at(p,tj), k = i*T+j, wob = .12*(j+1)/T;
        trail.pos.set([tx+Math.sin(j*2.3+i)*wob, ty, tz+Math.cos(j*1.7+i)*wob],k*3);
        const b = live ? (1-j/T)*(.55+.45*Math.sin(t*40+j*2.1+i)) : 0;
        trail.col.set([s.edge[0]*b*.7,s.edge[1]*b*.6,s.edge[2]*b*.4],k*3);
      }
      // Landing flash and burst of little stars
      const lb = landed>=0 && landed<1 ? 1-landed : 0;
      flashes.pos.set([p.x,.5,p.z],i*3);
      const fb = lb*lb;
      flashes.col.set([s.color[0]*fb*.6,s.color[1]*fb*.6,s.color[2]*fb*.6],i*3);
      for (let j=0; j<B; j++) {
        const a = j*tau/B+hash(i)*2, e = ease(landed), k = i*B+j;
        pose.position.set(p.x+Math.sin(a)*e*s.burstSpread, .3+pulse(landed)*s.burstSpread*.45*(.7+.3*hash(j+i)), p.z+Math.cos(a)*e*s.burstSpread);
        pose.rotation.set(-1.05,0,a+t*9);
        pose.scale.setScalar(lb ? s.size*.32*lb : 0);
        pose.updateMatrix(); small.setMatrixAt(k,pose.matrix);
        small.setColorAt(k,lb ? color.setScalar(.4+.6*lb) : dark);
      }
    });
    big.instanceMatrix.needsUpdate = small.instanceMatrix.needsUpdate = true;
    if (small.instanceColor) small.instanceColor.needsUpdate = true;
    trail.done(); flashes.done();
  };
}

// One flower petal along +Y with its face toward +Z: cupped across, tip curling outward, darker at the base.
function petalGeometry(length, width, base, tip, cup = .35) {
  const U = 10, V = 6, positions = [], colors = [], indices = [];
  for (let i=0; i<=U; i++) {
    const u = i/U, w = width*Math.sin(Math.PI*Math.min(1,u**.75*1.02))*(.35+.65*Math.sin(Math.PI*u*.5+.3));
    for (let j=0; j<=V; j++) {
      const v = j/V*2-1;
      positions.push(v*w*.5, u*length, -cup*v*v*w*.5+.18*length*u*u);
      const k = Math.min(1,u*1.3)*(1-.25*Math.abs(v));
      colors.push(base[0]+(tip[0]-base[0])*k, base[1]+(tip[1]-base[1])*k, base[2]+(tip[2]-base[2])*k);
      if (i && j) { const a = i*(V+1)+j; indices.push(a-V-2,a-1,a, a-V-2,a,a-V-1); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  return geo;
}

// Wildheart Bloom: a big flower rises out of the ground, opens its petals, then the petals come loose and drift up.
// radius = flower size; grow / open / drift are the fractions of the duration where each part starts.
function bloom(ctx) {
  const {s,group,texture} = ctx;
  group.rotation.y = 0;
  const L = s.radius*s.petal;
  const flower = new THREE.Group(); group.add(flower);
  const layers = [
    {count:s.leaves, length:L*1.15, width:L*.42, base:s.leafBase, tip:s.leafTip, open:1.45, rise:false},
    {count:s.petals, length:L, width:L*.62, base:s.petalBase, tip:s.petalTip, open:1.15, rise:true},
    {count:s.innerPetals, length:L*.68, width:L*.5, base:s.petalBase, tip:s.innerTip, open:.75, rise:true},
  ];
  const parts = [];
  layers.forEach((layer,li) => {
    const geo = petalGeometry(layer.length,layer.width,layer.base,layer.tip);
    for (let i=0; i<layer.count; i++) {
      const pivot = new THREE.Group(), angle = (i+li*.5)*tau/layer.count;
      pivot.rotation.y = angle;
      const petal = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide,
        transparent:true, depthWrite:false}));
      pivot.add(petal); flower.add(pivot);
      parts.push({pivot, petal, layer, li, angle, delay:hash(i*3+li)*.35, wob:hash(i+li*9)});
    }
  });
  const heart = mesh(flower,new THREE.IcosahedronGeometry(1,1),tint(s.heart,s.glow),{toneMapped:false});
  const light = flash(ctx,s.heart);
  const pollen = glowPoints(group,texture,s.pollen,.35);
  return k => {
    const grow = ease(k/s.open), opening = ease((k-s.open)/(s.drift-s.open)), late = clamp((k-s.drift)/(1-s.drift));
    flower.position.y = -L*.9*(1-grow);
    flower.scale.setScalar(.25+.75*grow);
    heart.scale.setScalar(L*.2*grow*(1-late*.7));
    heart.position.y = L*.12;
    heart.material.opacity = 1-late;
    light(L*1.4*(.4+.6*opening),.35*pulse(clamp(k/s.drift*.9))+.1*(1-late));
    for (const p of parts) {
      const {pivot,petal,layer} = p;
      // Closed bud points up; open tips lean outward.
      const tilt = .12+(layer.open-.12)*opening;
      pivot.position.set(0,0,0);
      petal.rotation.set(tilt,0,0);
      petal.position.set(0,0,0);
      let alpha = Math.min(1,grow*1.5);
      if (layer.rise) {
        const f = clamp((late-p.delay)/(1-p.delay));
        if (f > 0) {
          // Loose petal: drifts up and out, sways, turns over and fades.
          const r = L*(.5+1.1*f), sway = Math.sin(f*7+p.wob*6)*.6*f;
          pivot.position.set(Math.sin(p.angle)*r*.8, s.lift*f**1.1, Math.cos(p.angle)*r*.8);
          petal.rotation.set(tilt+f*2.2, sway, sway*1.4);
          petal.scale.setScalar(1-.45*f);
          alpha *= 1-f*f;
        } else petal.scale.setScalar(1);
      } else alpha *= 1-late;
      petal.material.opacity = alpha;
    }
    for (let i=0; i<s.pollen; i++) {
      const f = (k*1.6+hash(i))%1, a = hash(i+7)*tau, r = L*(.2+.8*hash(i+2))*opening;
      pollen.pos.set([Math.sin(a)*r, .3+f*s.lift*.8, Math.cos(a)*r],i*3);
      const b = opening*pulse(f)*(1-late*.5);
      pollen.col.set([s.heart[0]*b*.5,s.heart[1]*b*.5,s.heart[2]*b*.5],i*3);
    }
    pollen.done();
  };
}

const drawings = { slash, spin, impact, potion, dodge, warCry, wave, fire, ice, bolt, trail, heal, smoke, volley, wind, pillar, orb, stars, bloom };
Object.assign(drawings, {surge,rupture}, bossFx, captainFx, tollFx, hushFx, fireFx, auraFx, comboFx, riseFx, ultimateFx, vesperFx, valeGiantFx);
Object.assign(drawings, skillFx);   // SKILLS: the effects that match the marble buttons
Object.assign(drawings, bossMoveFx);   // THE NEW KEEP: moves that make you move
Object.assign(drawings, unfinFx);   // THE UNFINISHED
Object.assign(drawings, crabFx);   // the Lighthouse Crab
const defaults = Object.fromEntries(SLOTS.map(([slot,,id]) => [slot,id]));
const library = new Map(ANIMATIONS.map(a => [a.id,a]));

const WARNS = /^(bossTelegraph|icicleMark|safeCircle|sandWarn|rollLane|blackIce|unfMark|unfFlight|vesperRoad|bellMark|thread|dryStone)$/;
export function combatFx(addFx, texture, impact=()=>{}, focus=null) {
  const choices = readAnimations();
  let shakeTime = 0, shakeLife = 0, amplitude = 0;
  function shake(amount, duration) {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    amplitude = amount;
    shakeTime = shakeLife = duration;
  }

  function sparks(origin, s) {
    const pos = new Float32Array(s.count*3);
    const velocity = [];
    for (let i=0; i<s.count; i++) {
      pos.set([origin.x,s.height,origin.z],i*3);
      const speed = s.speed[0]+Math.random()*(s.speed[1]-s.speed[0]);
      velocity.push(new THREE.Vector3(Math.random()*2-1,.5+Math.random()*1.5,Math.random()*2-1).multiplyScalar(speed));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const points = new THREE.Points(geo,new THREE.PointsMaterial({
      map:texture, color:tint(s.color), size:s.size, transparent:true, depthWrite:false,
      blending:THREE.AdditiveBlending, toneMapped:false
    }));
    points.frustumCulled = false;
    addFx(points,s.duration,(_,k,dt) => {
      velocity.forEach((v,i) => {
        v.y -= s.gravity*dt;
        pos[i*3] += v.x*dt;
        pos[i*3+1] += v.y*dt;
        pos[i*3+2] += v.z*dt;
      });
      geo.attributes.position.needsUpdate = true;
      points.material.opacity = 1-k;
    });
  }

  function play(id, {origin, facing=0, actor, level=1, overrides={}}) {
    const animation = library.get(id) ?? ANIMATIONS.find(x => x.id === id);   // Lab-made animations are added later
    if (!animation) return;
    const s = {...animation.settings,...animation.levels?.[level],...overrides};
    // GRAPHICS: the same paint contract works for older library drawings as well.
    if(s.paint) {
      const paint=s.paint=paintFor(s.paint);
      const rgb=c=>new THREE.Color(c).toArray();
      s.color=rgb(paint.main); s.edge=rgb(paint.accent); s.paintGlow=rgb(paint.glow); s.glow=paint.intensity;
      s.shadow=s.color.map(v=>v*.09);
      for(const name of ['petalBase','leafBase','sail']) if(Array.isArray(s[name])) s[name]=s.color;
      for(const name of ['petalTip','leafTip','innerTip','sparkle']) if(Array.isArray(s[name])) s[name]=s.edge;
      for(const name of ['heart','lantern','highlight','light','hot','mistColor','foam','sparkColor'])
        if(Array.isArray(s[name])) s[name]=rgb(paint.glow);
      if(s.extraSparks) s.extraSparks={...s.extraSparks,color:rgb(paint.glow)};
    }
    if (s.linger) s.duration += s.linger;   // SKILLS: stays a moment after its projectile is gone (the vine whip pulls back)
    const group = new THREE.Group();
    if (WARNS.test(animation.draw)) group.userData.ui = true;   // PHOTO: the warnings on the ground are signs for the player, not part of the scene
    group.position.copy(origin);
    group.rotation.y = facing;
    const update = drawings[animation.draw]({group,s,origin,facing,actor,texture,sparks,shake,focus,play:(other,overrides)=>play(other,{origin,overrides}),impact:(settings,at)=>{shake(settings.shake,settings.shakeDuration);impact(settings,at);}});
    if(focus && s.clearHero) keepHeroVisible(group,focus);
    // Level extras (set in an animation's levels): extraSparks = one more spark burst (negative gravity floats up);
    // also = other looks played with it, e.g. a shockwave ring (inherit scales their radius from this look's radius).
    if (s.extraSparks && graphics.high) sparks(origin, s.extraSparks);
    for (const x of s.also ?? []) play(x.id, {origin, facing, actor, overrides: {...(s.paint?{paint:s.paint}:{}),...x.overrides, ...(x.inherit ? {radius: s.radius*x.inherit} : {})}});
    const height = group.position.y-origin.y;
    addFx(group,s.duration,(_,k) => {
      if (actor?.done && !s.linger) { group.visible = false; return; }   // a projectile that already hit stops drawing
      if (actor) {
        group.position.copy(actor.position);
        group.position.y += height;
      }
      update(k,k*s.duration);
    });
  }

  // Contact sparks belong to the hit feedback in main, independent of the equipped swing.
  function strike(origin, target, level = 1, overrides) {
    play(choices.basic ?? defaults.basic,{origin,level,overrides,facing:Math.atan2(target.x-origin.x,target.z-origin.z)});
  }

  function cast(slot, player, ability, facing=player.rotation.y) {
    const id = choices[slot] ?? defaults[slot];
    const overrides = {};
    if (id === defaults[slot]) {
      if (slot === 'W' || slot === 'Space') overrides.duration = ability.durationSeconds;
      if (slot === 'E' || slot === 'R') overrides.radius = ability.radiusM;
    }
    // ability rank 0-3 shows as look level 1-4 (bigger and brighter as the skill is ranked up)
    play(id,{origin:player.position, facing, overrides, level: (ability?.rank ?? 0) + 1,
      actor:slot === 'W' || slot === 'Space' ? player : null});
  }

  // Restore the exact camera position after drawing, so aiming and camera smoothing stay independent.
  function render(camera,dt,draw) {
    if (graphics.reduceShake) shakeTime=0;
    if (shakeTime<=0) return draw();
    const {x,y} = camera.position;
    shakeTime = Math.max(0,shakeTime-dt);
    const strength = amplitude*(shakeTime/shakeLife)**2;
    camera.position.x += Math.sin(shakeTime*106)*strength;
    camera.position.y += Math.cos(shakeTime*83)*strength;
    draw();
    camera.position.x = x;
    camera.position.y = y;
    camera.updateMatrixWorld();
  }
  // Every look one hero can bring up by himself: whatever his abilities name, and the ones that belong to his keys. A town draws only these (js/game/warmFight.js)
  function looksOf(kit) {
    const ids = new Set([...Object.values(defaults), ...Object.values(choices)]), has = id => library.has(id) || ANIMATIONS.some(a => a.id === id), known = new Set();
    for (const a of Array.isArray(kit) ? Object.values(kit[0] || {}) : Object.values(kit)) { const u = ULTIMATES[a?.id] || ULTIMATES[a?.effect]; if (u) { ids.add('ultGather').add('ultDusk'); read(u); } }
    function read(v) { if (typeof v === 'string') { if (has(v)) ids.add(v); } else if (v && typeof v === 'object' && !known.has(v)) { known.add(v); for (const k in v) read(v[k]); } }
    read(kit);
    for (const id of ids) for (const x of ANIMATIONS.find(a => a.id === id)?.settings?.also ?? []) ids.add(x.id); return ids;
  }
  // SPEED: one look per way of drawing (js/game/warmFight.js draws each of them once under the loading screen). kit = only what this hero's abilities use
  const samples = kit => { const mine = kit && looksOf(kit), seen = new Map(); for (const a of ANIMATIONS) { if (mine && !mine.has(a.id)) continue; if (!NEW.skillEffects && a.draw in skillFx || !NEW.nearWarrior && a.draw in riseFx) continue; /* SKILLS: switched off = not drawn */ const k = a.draw + !!a.settings.clearHero; if (!seen.has(k)) seen.set(k, a.id); } return [...seen.values()]; };
  const feel = (settings, at) => { if (shakeTime <= 0 || settings.shake >= amplitude * (shakeTime / shakeLife) ** 2) shake(settings.shake, settings.shakeDuration); impact(settings, at); };   // HITFEEL: camera and light only
  const calm = () => { shakeTime = 0; };   // SCENE VIEWER
  return {cast,strike,play,render,samples,impact:feel,calm};
}
