// GRAPHICS: final material layer shared by kit builders. Keep authored maps, AO,
// instance shading, creator swatches and existing shader hooks underneath the paint.
import * as T from 'three';
import { brush, edgeField } from './brush.js';
import { paintFor, PAINTS } from '../data/zoneLooks.js';
import { skyMat, sun, hemi, sunDir } from '../core.js';

export const breeze = { value:0 };
export function lightZone(scene, look) {
  if (!look) return;
  for (const [k,v] of Object.entries(look.sky)) skyMat.uniforms[k].value.set(v);
  scene.fog.color.set(look.fog.color); scene.fog.density=look.fog.density;
  hemi.color.set(look.fill.sky); hemi.groundColor.set(look.fill.ground); hemi.intensity=look.fill.strength;
  sun.color.set(look.sun.color); sun.intensity=look.sun.strength;
  sun.shadow.radius=look.sun.softness;
  if (look.sun.dir) sunDir.set(...look.sun.dir).normalize();   // ISLAND: a zone may pick where its sun stands
  const fill=new T.DirectionalLight(look.fill.bounce,look.fill.intensity);
  fill.position.set(6,7,30); scene.add(fill);
}

const ramp = new T.DataTexture(new Uint8Array([94,100,110,142,206,218,239,255]),8,1,T.RedFormat);
ramp.minFilter=ramp.magFilter=T.LinearFilter; ramp.needsUpdate=true;
const common = `
uniform sampler2D paintBrush, paintEdges;
uniform vec4 paintBounds;
uniform vec3 pigment, trimPaint, shinePaint, mossA, mossB;
uniform float emission, washTime, waveRate, brushScale;
varying vec3 paintWorld;
`;
const shade = `{
vec2 paper = (paintWorld.xz + paintWorld.y*vec2(.41,.85))*brushScale;
vec3 dab = texture2D(paintBrush,paper*.064).rgb;
float field = texture2D(paintBrush,paper*.013).r;
float wash = field*.56+dab.r*.29+dab.g*.15;
float edge = paintBounds.z>0. ? texture2D(paintEdges,(paintWorld.xz-paintBounds.xy)*paintBounds.zw).r : 0.;
float rimPaint = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
float grain = .78+.32*wash+.11*dab.g;
vec3 basePaint = outgoingLight;
#ifdef REPAINT
  float lightness = dot(basePaint,vec3(.25,.6,.15));
  basePaint = mix(pigment,trimPaint, smoothstep(.065,.48,lightness)*wash*.8)*(.34+1.45*lightness);
#else
  basePaint = mix(basePaint, mix(pigment,trimPaint,wash)*(.28+field),.05);
  basePaint *= .77+.41*smoothstep(.23,.73,wash);
#endif
#ifdef SEA_WASH
  float phase = washTime*waveRate;
  vec2 uvSea = paper*vec2(.042,.07);
  vec3 wave = texture2D(paintBrush,uvSea+vec2(phase*.008,0.)+.026*dab.rg).rgb;
  vec3 ripple = texture2D(paintBrush,uvSea*vec2(1.3,2.)+vec2(-phase*.01,phase*.007)+.021*wave.gr).rgb;
  float shallows = smoothstep(.2,1.,field*.65+wave.r*.42+edge*.54);
  basePaint = mix(pigment,trimPaint,shallows)*(.74+.32*wave.g);
  float lace = (1.-smoothstep(.02,.19,wave.b))*smoothstep(.38,.8,ripple.r);
  float foam = smoothstep(.68,.94,edge+.16*(ripple.g-.5)+.14*(wave.r-.5));
  float glint = smoothstep(.76,.93,ripple.g)*smoothstep(.55,.8,wave.r);
  basePaint += shinePaint*emission*(.23*lace+foam*(.16+.44*wave.g)+glint);
#elif defined(FROST_WASH)
  float vein = (1.-smoothstep(.015,.095,dab.b))*smoothstep(.35,.74,field);
  basePaint = mix(basePaint,trimPaint, .26*wash+.28*smoothstep(.59,.93,edge+.15*dab.g));
  basePaint += shinePaint*emission*(.23*vein+rimPaint+.09*smoothstep(.6,.92,dab.g)*(.5+.5*sin(washTime+paper.x)));
#else
  #ifdef MEADOW
    basePaint=mix(basePaint,mix(mossA,mossB,smoothstep(.21,.82,wash)),.79);
  #endif
  #ifdef VERGE
    float vergeBlend = smoothstep(.53,1.0,edge+(wash-.53)*.76+(dab.g-.5)*.36);
    basePaint=mix(basePaint,mix(mossA,mossB, .68*dab.r+.32*field),vergeBlend*.56);
  #endif
  basePaint += shinePaint*emission*rimPaint;
#endif
outgoingLight=basePaint*grain; }
`;

// Use luminance after vertex colours and textures so even a coloured map, emitter,
// particle sprite or procedural shader can be repainted without replacing its geometry.
export function paintOutput(material, paint) {
  const prior=material.onBeforeCompile, key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-pigment';
  material.onBeforeCompile=(sh,r)=>{
    prior.call(material,sh,r);
    Object.assign(sh.uniforms,channels(paint));
    sh.fragmentShader='uniform vec3 pigment,trimPaint,shinePaint; uniform float emission;\n'+sh.fragmentShader
      .replace(/}\s*$/, `
      float valueP = dot(gl_FragColor.rgb,vec3(.25,.6,.15));
      gl_FragColor.rgb = mix(pigment,trimPaint,smoothstep(.1,.8,valueP))*(.55+valueP*.5)
        + shinePaint*emission*smoothstep(.52,1.2,valueP);
    }`);
  };
}

function channels(p) {
  return {pigment:{value:new T.Color(p.main)}, trimPaint:{value:new T.Color(p.accent)},
    shinePaint:{value:new T.Color(p.glow)}, emission:{value:p.intensity}};
}

function finish(src,kind,paint,ctx,repaint) {
  const m=src.clone(), look=ctx.look;
  m.onBeforeCompile=src.onBeforeCompile;
  if(m.isShaderMaterial) m.uniforms={...src.uniforms};
  if (kind==='leaf' && (m.isMeshBasicMaterial || m.userData.unlit)) {
    const previous=m.onBeforeCompile;
    m.customProgramCacheKey=()=>src.customProgramCacheKey()+'-wind';
    m.onBeforeCompile=(sh,r)=>{
      previous.call(m,sh,r);
      Object.assign(sh.uniforms,{washTime:breeze,windPower:{value:look?.wind??1}});
      sh.vertexShader='uniform float washTime,windPower;\n'+sh.vertexShader.replace('#include <project_vertex>',`
        #ifdef USE_INSTANCING
          vec3 stem=instanceMatrix[3].xyz;
          transformed.x+=windPower*.065*sin(washTime*2.+stem.z+.7*stem.x)*(position.y+.5);
        #endif
        #include <project_vertex>`);
    };
    if(repaint) paintOutput(m,paint);
    return m;
  }
  if (!(m.isMeshStandardMaterial || m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) {
    if (repaint) paintOutput(m,paint);
    else return src;
    return m;
  }
  if (m.isMeshToonMaterial) m.gradientMap=ramp;
  const defines={sea:'SEA_WASH',ice:'FROST_WASH',floor:'VERGE',meadow:'VERGE'};
  if(defines[kind]) m.defines={...m.defines,[defines[kind]]:1};
  if(kind==='meadow') m.defines={...m.defines,MEADOW:1};
  if(repaint || kind==='ice') m.defines={...m.defines,REPAINT:1};
  const key=src.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-wash-'+kind;
  const verge=look?.verge || PAINTS.moss;
  m.onBeforeCompile=(sh,r)=>{
    src.onBeforeCompile(sh,r);
    const edges=ctx.field ??= edgeField(ctx.edges);
    Object.assign(sh.uniforms,channels(paint),{
      paintBrush:{value:brush()},paintEdges:{value:edges.map},paintBounds:{value:edges.bounds},
      washTime:breeze, waveRate:{value:paint.speed??1},brushScale:{value:paint.scale??1},
      mossA:{value:new T.Color(repaint && kind!=='floor'?paint.main:verge.main)},mossB:{value:new T.Color(repaint && kind!=='floor'?paint.accent:verge.accent)},
      windPower:{value:look?.wind??1},
    });
    sh.vertexShader='varying vec3 paintWorld; uniform float washTime,windPower;\n'+sh.vertexShader
      .replace('#include <project_vertex>',`
        vec4 localPaint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          localPaint=instanceMatrix*localPaint;
        #endif
        paintWorld=(modelMatrix*localPaint).xyz;
        ${kind==='leaf' ? `
          float sway=sin(washTime*2.2+paintWorld.x*.8+paintWorld.z*.48);
          transformed.x+=windPower*.085*sway*clamp(position.y+.5,.0,1.);
        ` : ''}
        #include <project_vertex>`);
    sh.fragmentShader=common+sh.fragmentShader.replace('#include <opaque_fragment>',shade+'\n#include <opaque_fragment>');
  };
  return m;
}

export function paintGroup(ctx,root,piece) {
  const look=ctx.look, preset=look?.pieces?.[piece.type];
  const cache=ctx.materials;
  root.traverse(o=>{
    if (o.userData.ol) return;
    const part=o.userData.part;
    const swatch=piece.colors?.[part] || piece.colors?.all;
    const override=piece.paint || (swatch ? {main:swatch,accent:swatch,glow:swatch} : preset?.[part] || preset?.all);
    if(o.isLight && override) {
      const p=paintFor(override); o.color.set(p.glow); o.intensity*=p.intensity;
    }
    if(!o.material || (!look && !override)) return;
    let kind=o.userData.finish || 'solid';
    if(kind==='floor' && o.geometry?.type!=='BoxGeometry') kind='solid';
    if(/^(leaves|flowers|ribbons|cloth|kelp)$/.test(part) || piece.type==='grassAndFlowers') kind='leaf';
    if(piece.type==='sea') kind='sea';
    if(piece.type==='coastTerrain') kind='meadow';
    if(part==='floor' || (piece.type==='townCobblestonePath' && o.geometry?.type==='BoxGeometry')) kind='floor';
    if(/^(ice|frost|crystals|snow|veins)$/.test(part) || /^(icicles|frozenLake|iceTerrain|snowDrift|frostPatches)/.test(piece.type)) kind='ice';
    const p=paintFor(override,kind==='sea'?look?.water:kind==='ice'?look?.ice:look?.surface);
    function apply(src) {
      const key=src.uuid+kind+JSON.stringify(override||null);
      if(!cache.has(key)) cache.set(key,finish(src,kind,p,ctx,!!override));
      return cache.get(key);
    }
    o.userData.painted=true;  // GRAPHICS: preserve the shader through the legacy final toon conversion.
    o.material=Array.isArray(o.material)?o.material.map(apply):apply(o.material);
  });
}
