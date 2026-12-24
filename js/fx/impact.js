// GRAPHICS: independent of actors, attack rules and damage. All distances in metres.
import * as T from 'three';
import { batch, halo, mist, rim, spray, veins, sat, ease, star, tint } from './bossFx.js';
import { graphics } from '../graphics/preferences.js';

function palette(ctx) {
  const {s}=ctx, p=s.paint;
  const color=new T.Color(p.main), edge=new T.Color(p.accent);
  return {...ctx,s:{...s, color:color.toArray(), edge:edge.toArray(), glow:p.intensity,
    shadow:color.clone().multiplyScalar(.048).toArray(), mistColor:color.multiplyScalar(.31).lerp(edge,.15).toArray(),
    haloStrength:.7,puffSize:s.radius*.42,drift:.64,opacity:s.smoke}};
}

// Danger covers the entire arena EXCEPT the actual shelters. No fake
// local warning under the ice model. One program for up to eight shelters.
function blanket({group,origin,s}) {
  const holes=(s.safe||[]).map(q=>new T.Vector2(q.x-origin.x,q.z-origin.z));
  const n=Math.min(8,holes.length);while(holes.length<8)holes.push(new T.Vector2());
  const uniforms={holes:{value:holes.slice(0,8)},n:{value:n},safeR:{value:s.safeRadius??0},progress:{value:0},
    base:{value:tint(s.color)},edge:{value:tint(s.edge,s.glow)}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float progress,safeR;uniform vec3 base,edge;
      uniform vec2 holes[8]; uniform int n;
      void main(){
        for(int i=0;i<8;i++) if(i<n&&distance(p,holes[i])<safeR) discard;
        float wave=pow(.5+.5*cos(length(p)*2.8+progress*28.),8.);
        float frost=smoothstep(.78,1.,progress);
        gl_FragColor=vec4(mix(base,edge,.38*wave),.19+.18*progress+.15*wave+.1*frost);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const sheet=new T.Mesh(new T.PlaneGeometry(s.radius*4,s.radius*4).rotateX(-Math.PI/2),mat);
  sheet.position.y=.108; group.add(sheet);
  return k=>uniforms.progress.value=k;
}

export function surge(source) {
  const ctx=palette(source), {group,s}=ctx, fog=s.blanket?blanket(ctx):null;
  const glow=halo(ctx,new T.Color(s.paint.glow).toArray());
  const fire=batch(group,star(),tint(s.edge,s.glow),graphics.high?s.count:5);
  return (k,t)=>{
    fog?.(k);
    glow(Math.min(6,s.radius*1.7),.38,.14+.46*k*k);
    fire(.32+.68*k,(o,i,a)=>{
      const f=(i*.618+t*.74)%1, theta=a+t*1.8, r=s.radius*(.91-.39*f);
      o.position.set(r*Math.sin(theta),.18+(s.blanket?1-f:f)*s.height,r*Math.cos(theta));
      o.rotation.set(-.9,0,-theta);
      o.scale.set(.085,.24,.085).multiplyScalar((.6+k)*Math.sin(Math.PI*f));
    });
  };
}

export function rupture(source) {
  const ctx=palette(source), {group,s,impact,origin}=ctx;
  // Keep the impact above transparent floor overlays (the Forge uses orders 1 and 2).
  group.renderOrder=3;
  const crown=s.crown ? batch(group,new T.ConeGeometry(1,1,5).translate(0,.5,0),
    tint(s.edge,s.glow),s.crown,{blending:T.AdditiveBlending}) : null;
  const shock=rim(ctx,s.radius,.26), echo=rim(ctx,s.radius,.31,s.color);
  const light=halo(ctx,new T.Color(s.paint.glow).toArray());
  const dust=graphics.high?mist(ctx):null;
  const shards=spray({...ctx,s:{...s,spread:s.radius*.9,count:graphics.high?s.count:6}});
  const cracks=veins({...ctx,s:{...s,count:s.cracks,radius:s.radius*.87}});
  // The contact marks sit just above the tile fill.
  if(s.crown) group.position.y+=.07;
  const scorch=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:ctx.texture,color:tint(s.shadow),depthWrite:false,transparent:true}));
  scorch.position.y=.128;group.add(scorch);
  impact(s,origin);
  return (k,t)=>{
    const age=sat(t/.68), expand=ease(age);
    crown?.(.88*(1-age),(o,i,a)=>{
      const d=s.radius*(.19+.29*expand), h=s.lift*(.65+.25*Math.sin(7*i))*Math.sin(Math.PI*Math.sqrt(age));
      o.position.set(d*Math.sin(a),.26,d*Math.cos(a));
      o.rotation.set(.42+age*.35,a,0,'YXZ');
      o.scale.set(.28*(1-age),h,.34*(1-age));
    });
    shock(s.radius*expand,(1-age)**2);
    const tail=sat((t-.09)/.74);
    echo(s.radius*ease(tail),.78*(1-tail));
    light(s.radius*(.68+expand),.39,(graphics.reduceFlash?.15:1)*(1-sat(t/.36))**2);
    shards(sat(t/1.02));
    dust?.(s.radius*(.36+.44*k),.38+1.6*k,t,Math.min(1,t*4)*(1-k)**2);
    scorch.scale.setScalar(s.radius*.97*expand); scorch.material.opacity=.86*(1-k);
    cracks(ease(t/.42),(.44+.56*(1-age))*(1-k*k));
  };
}

// GRAPHICS: soften large translucent foreground spells where they cover the
// hero. Project the actual position so camera movement and zoom stay aligned.
export function keepHeroVisible(group,position) {
  group.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshBasicMaterial || !m.transparent) return;
    m.onBeforeCompile=sh=>{
      sh.uniforms.heroPosition={value:position};
      sh.vertexShader='uniform vec3 heroPosition; varying vec3 focusDelta;\n'+sh.vertexShader
        .replace('#include <project_vertex>',`#include <project_vertex>
          vec4 focusPoint=projectionMatrix*viewMatrix*vec4(heroPosition+vec3(0.,.93,0.),1.);
          vec2 focal=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          focusDelta=vec3((gl_Position.xy*focusPoint.w-focusPoint.xy*gl_Position.w)/focal,gl_Position.w);`);
      sh.fragmentShader='varying vec3 focusDelta;\n'+sh.fragmentShader
        .replace('#include <opaque_fragment>',`
          vec2 screenOffset=focusDelta.xy/max(.01,focusDelta.z);
          diffuseColor.a*=.09+.91*smoothstep(.48,1.16,length(screenOffset*vec2(1.,.79)));
          #include <opaque_fragment>`);
    };
  });
}
