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

function flash({group, texture, s}, color = s.edge) {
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
  const echo = ribbon(ctx, s.radius*s.echoScale, s.span*.8, s.echoWidth);
  echo.position.y = -.18;
  echo.rotation.y = -.17;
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

const drawings = { slash, spin, impact, potion, dodge, warCry, wave, fire, ice, bolt, trail, heal, smoke, volley, wind, pillar, orb };
const defaults = Object.fromEntries(SLOTS.map(([slot,,id]) => [slot,id]));
const library = new Map(ANIMATIONS.map(a => [a.id,a]));

export function combatFx(addFx, texture) {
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
    const group = new THREE.Group();
    group.position.copy(origin);
    group.rotation.y = facing;
    const update = drawings[animation.draw]({group,s,origin,facing,actor,texture,sparks,shake});
    const height = group.position.y-origin.y;
    addFx(group,s.duration,(_,k) => {
      if (actor?.done) { group.visible = false; return; }   // a projectile that already hit stops drawing
      if (actor) {
        group.position.copy(actor.position);
        group.position.y += height;
      }
      update(k,k*s.duration);
    });
  }

  // Contact sparks belong to the hit feedback in main, independent of the equipped swing.
  function strike(origin, target) {
    play(choices.basic ?? defaults.basic,{origin,facing:Math.atan2(target.x-origin.x,target.z-origin.z)});
  }

  function cast(slot, player, ability, facing=player.rotation.y) {
    const id = choices[slot] ?? defaults[slot];
    const overrides = {};
    if (id === defaults[slot]) {
      if (slot === 'W' || slot === 'Space') overrides.duration = ability.durationSeconds;
      if (slot === 'E' || slot === 'R') overrides.radius = ability.radiusM;
    }
    play(id,{origin:player.position, facing, overrides,
      actor:slot === 'W' || slot === 'Space' ? player : null});
  }

  // Restore the exact camera position after drawing, so aiming and camera smoothing stay independent.
  function render(camera,dt,draw) {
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
  return {cast,strike,play,render};
}
