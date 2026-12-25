// The painted ground of the Dandledown by daylight: turf with a fine grain near the camera, and cliffs in layers of coral, peach and cream with
// grass hanging over their lips. One program for every square, only the picture differs. Colors: js/data/land/bloomColors.js (cliffs).
import * as THREE from 'three';
import { roll } from '../paint.js';

function picture(S, draw) { const c = document.createElement('canvas'); c.width = c.height = S; draw(c.getContext('2d'), S); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
// red = blades of grass, green = soft blots, blue = brushed rock. All tile without a seam.
const grain = () => picture(512, (g, S) => {
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over';
  const wrap = (x, y, r, fn) => { for (const a of x < r ? [0, S] : x > S - r ? [0, -S] : [0]) for (const b of y < r ? [0, S] : y > S - r ? [0, -S] : [0]) fn(x + a, y + b); };
  g.globalCompositeOperation = 'lighter';
  const c2 = document.createElement('canvas'); c2.width = c2.height = S; const layers = [['#f00', 2600], ['#0f0', 260], ['#00f', 900]].map(([col, n], L) => {
    const h = c2.cloneNode().getContext('2d'); h.canvas.width = h.canvas.height = S; h.fillStyle = '#808080'; h.fillRect(0, 0, S, S);
    for (let i = 0; i < n; i++) { const x = roll(i, L, 1) * S, y = roll(i, L, 2) * S, v = roll(i, L, 3) < .5 ? 255 : 30; h.fillStyle = h.strokeStyle = `rgba(${v},${v},${v},${L === 1 ? .10 : .34})`;
      if (L === 0) { const l = 9 + 15 * roll(i, L, 4), a = (roll(i, L, 5) - .5) * 1.1; wrap(x, y, 26, (u, w) => { h.lineWidth = 2.4; h.lineCap = 'round'; h.beginPath(); h.moveTo(u, w); h.quadraticCurveTo(u + Math.sin(a) * l * .4, w - l * .6, u + Math.sin(a) * l, w - Math.cos(a) * l); h.stroke(); }); }
      else if (L === 1) { const r = 18 + 50 * roll(i, L, 4); wrap(x, y, r, (u, w) => { h.beginPath(); h.ellipse(u, w, r, r * .6, roll(i, L, 5) * 3, 0, 7); h.fill(); }); }
      else { const l = 14 + 60 * roll(i, L, 4), t = 2 + 7 * roll(i, L, 6); wrap(x, y, l, (u, w) => { h.beginPath(); h.ellipse(u, w, l, t, (roll(i, L, 5) - .5) * .24, 0, 7); h.fill(); }); } }
    return h.getImageData(0, 0, S, S).data;
  });
  const out = g.createImageData(S, S); for (let k = 0; k < S * S; k++) { for (let L = 0; L < 3; L++) out.data[k * 4 + L] = layers[L][k * 4]; out.data[k * 4 + 3] = 255; } g.globalCompositeOperation = 'source-over'; g.putImageData(out, 0, 0);
});
export function groundPaint(land, clock) {
  const map2 = grain(), C = Object.fromEntries(Object.entries(land.cliffs).map(([k, v]) => ['c_' + k, { value: new THREE.Color(v) }]));
  return map => {
    const m = new THREE.MeshLambertMaterial({ map }); m.customProgramCacheKey = () => 'tf-bloom-ground';
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, C, { grain: { value: map2 }, bTime: clock });
      sh.vertexShader = 'attribute float form; varying float tfForm; varying vec3 tfAt,tfUp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position; tfUp=normal; tfForm=form;');
      sh.fragmentShader = `varying float tfForm; varying vec3 tfAt,tfUp; uniform sampler2D grain; uniform float bTime; uniform vec3 ${Object.keys(C).join(',')};\n` + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 up=normalize(tfUp); float g1=texture2D(grain,tfAt.xz/3.1).r,g2=texture2D(grain,tfAt.zx/11.3).g,wind=0.;
        { float green=smoothstep(-.12,.06,diffuseColor.g-diffuseColor.r);                              // blades on grass, a fine sand on the paths
          diffuseColor.rgb*=1.+(g1-.5)*mix(.18,.62,green)+(g2-.5)*.8;
          wind=smoothstep(.55,1.,sin(tfAt.x*.09-bTime*1.1+sin(tfAt.z*.07)*2.)*.5+.5)*green; diffuseColor.rgb*=1.+.10*wind; }    // gusts running over the hills
        diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.60,.86),smoothstep(0.,-.8,tfForm)*.75); diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.10,.86),smoothstep(0.,.7,tfForm));
        { float shade=smoothstep(.50,.60,texture2D(grain,tfAt.xz/230.+vec2(bTime*.0035,bTime*.001)).g+.5*(texture2D(grain,tfAt.zx/97.+bTime*.004).g-.5)); diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.76,.98),shade*.7); }      // shadows of clouds, traveling
        float lip=.045*sin(tfAt.x*1.7+tfAt.z*1.3)+.05*sin(tfAt.x*4.1-tfAt.z*3.3)+.10*(g1-.5);
        float steep=1.-smoothstep(.69,.72,up.y+lip*.7);
        if(steep>0.){
          vec2 face=abs(up.xz); face/=max(.001,face.x+face.y); float wx=smoothstep(.35,.65,face.x), along=mix(tfAt.x,tfAt.z,step(.5,face.x)), y=tfAt.y+.8*sin(tfAt.x*.09+tfAt.z*.06)+.3*sin(tfAt.x*.33-tfAt.z*.29+1.3);
          float b1=mix(texture2D(grain,vec2(tfAt.x*.10,y*.16)).b,texture2D(grain,vec2(tfAt.z*.10,y*.16)).b,wx), b2=mix(texture2D(grain,vec2(tfAt.x,y*1.3)*.29).g,texture2D(grain,vec2(tfAt.z,y*1.3)*.29).g,wx);
          float L=y*.46+.30*sin(y*.9)+.22*(b1-.5),id=floor(L),f=fract(L),h1=fract(sin(id*78.233+3.1)*43758.5453);                      // layers: coral, peach and cream, each a ledge with a lit lip and a shaded foot
          vec3 rock=h1<.30?c_low:h1<.62?c_body:h1<.86?c_light:c_band; rock*=.90+.20*b1+.24*(b2-.5);
          rock*=mix(.62,1.,smoothstep(0.,.10,f))*mix(.92,1.06,f); rock=mix(rock,rock*1.12+.10*c_band,smoothstep(.84,.90,f)*(1.-smoothstep(.97,1.,f)));
          float wide=.16+.10*h1,split=along*wide+h1*7.+.05*sin(y*2.6),cell=floor(split),gap=abs(fract(split)-.5),r1=fract(sin(cell*12.98+id*4.1)*43758.5);      // blocks of different size and light
          rock*=.93+.14*r1; rock*=1.-.45*smoothstep(.75,1.,steep)*smoothstep(.47,.492,gap)*(1.-smoothstep(.03,.12,fwidth(split)))*smoothstep(.02,.12,f);
                  // on a soft slope the layers fade out, or they draw dark lines over the grass
          float hang=smoothstep(.55,.66,up.y+.34*(b2-.5)+.6*lip); rock=mix(rock,c_moss*(.60+.5*g1)*mix(.7,1.,smoothstep(.53,.62,up.y+.10*(b2-.5)+.6*lip)),hang);       // grass hanging over the lip
          rock=mix(rock,vec3(.80,.90,1.),smoothstep(-6.,-34.,tfAt.y)*.85);                                        // down where the clouds are
          diffuseColor.rgb=mix(diffuseColor.rgb,rock,steep); }`);
    };
    return m;
  };
}
