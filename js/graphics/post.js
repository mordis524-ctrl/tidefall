// GRAPHICS: gameplay only. The title owns its own composer. For painted zones
// match its screen-space buffers and finish with a copy/grade (no second OETF).
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import './softShade.js';
import { graphics } from './preferences.js';
import { NEW } from '../data/newLooks.js';
import { SHARP } from '../data/sharpness.js';

const fragmentShader=`
uniform sampler2D tDiffuse, zMap, glowMap;
uniform vec2 planes, pixel;
uniform vec3 shade, light;
uniform float contrast, saturation, ao, aoFar, rays, glow, wide;
varying vec2 vUv;
float metres(vec2 p) {
  float d=texture2D(zMap,p).r;
  return planes.x*planes.y / max(planes.x,planes.y-d*(planes.y-planes.x));
}
// Opposite tap pairs cancel the slope of a plane. Ignore large discontinuities.
float contact(vec2 p,float z,vec2 stepUV) {
  vec2 dz=z-vec2(metres(p+stepUV),metres(p-stepUV));
  ${NEW.noEcho ? `float s=clamp(z/20.,.12,1.);          // NO ECHO: these widths were measured for the camera high above. Close up, a man in front of the ground is no contact: he threw a pale copy of himself around him
  vec2 w=1.-smoothstep(vec2(.45*s),vec2(1.35*s),abs(dz));` : 'vec2 w=1.-smoothstep(vec2(.45),vec2(1.35),abs(dz));'}
  return clamp(dot(clamp(dz*4.,-1.,1.),w)-.045,0.,1.);
}
// SPEED: the glow is laid over the picture here, not in a pass of its own (see createGlow below)
vec3 seen(vec2 p){vec3 c=texture2D(tDiffuse,p).rgb;if(glow>0.){vec4 g=texture2D(glowMap,p);c+=g.rgb*g.a;}return c;}
bool broken(vec3 c){float s=c.r+c.g+c.b;return !(s<1e4&&s>-1e4);}
void main(){
  vec3 c=seen(vUv);
  // One broken pixel stays one pixel, and takes the color beside it. With smooth edges the rim of a ring or a glow can break single ones.
  if(broken(c)){
    vec3 n=vec3(0.);float k=0.;
    for(int i=0;i<8;i++){
      vec2 o=i<4?vec2(i<2?1.:-1.,mod(float(i),2.)*2.-1.):i<6?vec2(i==4?1.5:-1.5,0.):vec2(0.,i==6?1.5:-1.5);
      vec3 q=seen(vUv+pixel*o);if(!broken(q)){n+=q;k+=1.;}
    }
    c=k>0.?n/k:shade;
  }
  float z=metres(vUv);
  if(ao>0.){
    vec2 tap=pixel*wide*clamp(90./z,2.,10.);   // wide: 1 on the screen, more in a saved picture with more dots (js/photo/shoot.js)
    vec2 at=(floor(vUv/pixel)+.5)*pixel;   // SHARPNESS: the middle of a dot that was really worked out, or a softer picture gets fine stripes
    float occlusion=contact(at,z,tap*vec2(1.,0.))+contact(at,z,tap*vec2(0.,1.))
      +contact(at,z,tap*vec2(1.45,1.45))+contact(at,z,tap*vec2(1.45,-1.45));
    c*=1.-ao*.20*occlusion*(1.-smoothstep(aoFar,aoFar*2.,z));   // BLOOM: a look may say from how far on the contact shade rests (aoFar, meters): on far mountains it draws ink lines
  }
  float l=dot(c,vec3(.24,.67,.09));
  c=mix(vec3(l),c,saturation);
  c=(c-.5)*contrast+.5;
  c+=shade*(1.-smoothstep(.05,.48,l))*.052 + light*smoothstep(.52,1.,l)*.028;
  if(rays>0.){
    vec2 delta=vec2(-.23,1.35)-vUv;
    float shaft=0.;
    for(int i=1;i<=6;i++){
      vec2 q=vUv+delta*(float(i)*.043);
      shaft+=smoothstep(13.,22.,metres(q))*(1.-smoothstep(.94,1.04,q.y));
    }
    c+=light*(shaft/6.)*rays*(1.-vUv.x)*vUv.y;
  }
  // A cool wash recedes behind the play plane. Keep the near corners quieter.
  c=mix(c,shade,.09*smoothstep(19.,32.,z));
  vec2 d=vUv-.5;
  c*=1.-.14*smoothstep(.1,.5,dot(d,d));
  gl_FragColor=vec4(c,1.);
}`;

// SPEED (Dec 29): the bloom's last step laid the finished glow over the big picture. That picture has four samples for every dot, so this one step made the graphics card load all of them, write all of them and
// boil them down again, colors and depth, a second time in every picture (at 2560 x 1305: about 300 MB moved for nothing). The color pass right after it reads the picture anyway: it adds the glow itself now, the same sum.
function foldGlow(bloom){
  const render=bloom.render,blend=bloom.blendMaterial,quad=bloom.fsQuad,draw=quad.render;
  quad.render=function(r){if(this.material!==blend||bloom.renderToScreen)draw.call(this,r);};
  bloom.render=function(renderer,write,read,...more){   // and nobody turns back to the big picture either: that alone would boil it down once more
    const set=renderer.setRenderTarget;let done=false;
    renderer.setRenderTarget=function(rt,...a){if(rt===read&&!done&&!bloom.renderToScreen){done=true;return;}return set.call(renderer,rt,...a);};
    try{render.call(bloom,renderer,write,read,...more);}finally{renderer.setRenderTarget=set;}
  };
}
export function gamePost(renderer,scene,camera,look) {
  const composer=new EffectComposer(renderer);
  // HERO MARK: a stencil beside the depth, so his outline knows where he is (js/fx/heroMark.js). No extra pass.
  // SPEED: with smooth edges the picture is copied out of its 4-sample buffer twice a frame. three.js would copy the stencil too, and on Windows (Direct3D)
  // Chrome does that on the processor, dot by dot: 40 ms a picture at 2560 x 1305. Nobody reads that copy: the mark is finished within the first pass.
  for(const rt of [composer.renderTarget1,composer.renderTarget2]){rt.stencilBuffer=NEW.heroMark;if(NEW.demoFix)rt.resolveStencilBuffer=false;}
  composer.addPass(new RenderPass(scene,camera));
  const bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),look?.bloom??.6,.55,look ? .94 : .88);
  // One broken (NaN) pixel would spread through the glow's blur and turn the whole world black: drop it before the blur.
  const high0=bloom.materialHighPassFilter;
  high0.fragmentShader=high0.fragmentShader.replace('float v = luminance','float whole=texel.r+texel.g+texel.b; if(!(whole<1e4&&whole>-1e4))texel=vec4(0.,0.,0.,1.);\n\t\t\tfloat v = luminance');
  if(look)foldGlow(bloom);
  composer.addPass(bloom);
  let grade;
  if(look) {
    for(const rt of [composer.renderTarget1,composer.renderTarget2]) {
      rt.isXRRenderTarget=true;
      rt.texture.colorSpace=renderer.outputColorSpace;
    }
    const rt=composer.readBuffer;
    rt.depthTexture=new T.DepthTexture(rt.width,rt.height);
    if(NEW.heroMark){rt.depthTexture.format=T.DepthStencilFormat;rt.depthTexture.type=T.UnsignedInt248Type;}
    grade=new ShaderPass({
      uniforms:{tDiffuse:{value:null},zMap:{value:null},glowMap:{value:bloom.renderTargetsHorizontal[0].texture},glow:{value:0},planes:{value:new T.Vector2()},pixel:{value:new T.Vector2()},
        ao:{value:0},wide:{value:1},aoFar:{value:look.aoFar??1e6},rays:{value:0},shade:{value:new T.Color(look.grade.shadows)},
        light:{value:new T.Color(look.grade.highlights)},saturation:{value:look.grade.saturation},contrast:{value:look.grade.contrast}},
      vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader
    });
    grade.needsSwap=false; // bloom blends in place. The same depth attachment survives through grade.
    grade.uniforms.zMap.value=rt.depthTexture;
    composer.addPass(grade);
  } else composer.addPass(new OutputPass());
  let high, share=1;   // share: SHARPNESS (js/game/sharpen.js), 1 = every dot
  // LOOKS: smooth edges. The canvas has its own, but the picture is drawn into these buffers first, and they had none.
  const smooth=()=>{const n=NEW.smoothEdges&&graphics.high&&grade?4:0;for(const rt of [composer.renderTarget1,composer.renderTarget2])if(rt.samples!==n){rt.samples=n;rt.dispose();}};
  function resize() {
    high=graphics.high;smooth();
    const full=Math.min(renderer.getPixelRatio(),high?1.5:1);
    composer.setPixelRatio((NEW.autoSharp?Math.min(full,Math.sqrt(SHARP.most/(innerWidth*innerHeight))):full)*share);
    composer.setSize(innerWidth,innerHeight);
    if(grade) grade.uniforms.pixel.value.set(1/Math.floor(composer.readBuffer.width),1/Math.floor(composer.readBuffer.height));
    bloom.enabled=high;if(grade)grade.uniforms.glow.value=high?1:0;
  }
  // closeUp (OPENING): the soft contact shade is measured for the high play camera; up close it draws ghost edges, so it rests
  // SPEED: on Low the glow is off, and its seven effects were built when somebody chose High in the middle of play. warm(true) = one picture with the glow working for nothing, behind the loading screen (js/game/warmFight.js)
  const out={closeUp:false,warm(on){if(!high)bloom.enabled=on;},outside(v){composer.insertPass(v.pass,1);out.veil=v;},over:null/* BIGTALK: what is drawn over the finished picture (js/talk/stage/index.js) */,veil:null/* HOUSES: what is not in the house he is in (js/house/dark.js) */,setSize:resize,
    // PHOTO (js/photo/shoot.js): draws into w x h dots, whatever the window and the sharpness say. big = how many times more dots that is than the screen's picture: the glow and the contact shade grow with it.
    // picture(0) = back to the window
    picture(w,h,big=1){if(!w){if(grade)grade.uniforms.wide.value=1;resize();return;}composer.setPixelRatio(1);composer.setSize(w,h);bloom.setSize(Math.round(w/big),Math.round(h/big));
      if(grade){grade.uniforms.pixel.value.set(1/w,1/h);grade.uniforms.wide.value=big;grade.uniforms.glowMap.value=bloom.renderTargetsHorizontal[0].texture;}},share(k){if(k!==share){share=k;resize();}},get dots(){return [composer.readBuffer.width,composer.readBuffer.height];},render(){
    if(high!==graphics.high) resize();
    if(grade) {
      grade.uniforms.planes.value.set(camera.near,camera.far);
      grade.uniforms.ao.value=high&&!out.closeUp?look.ao:0;
      grade.uniforms.rays.value=high?look.rays*(1-(out.veil?.now||0)):0;
    }
    const shadow=renderer.shadowMap.type;
    if(look) renderer.shadowMap.type=T.PCFShadowMap;
    try { out.veil?.before();composer.render();out.over?.(); } finally { out.veil?.after();renderer.shadowMap.type=shadow; }
  }};
  return out;
}
