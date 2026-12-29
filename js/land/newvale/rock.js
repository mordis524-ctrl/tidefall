// THE NEW BELLWAKE VALE, its rock: one paint for the pieces of cliff, the loose rocks and the steep ground between them, so no seam shows where one ends and the other begins.
// The hewn stone is the Dandledown's (js/land/bloom/rock.js: a picture with relief, laid on from three sides), the colors are Bellwake's: rose and plum with cream bands and violet shade (ROCK in colors.js).
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { ROCK as BASE, STONE, CALM, stoneSkin } from '../bloom/rock.js';
import { shadeUniforms, shadeFor } from '../bloom/shade.js';
import { ROCK } from '../../data/land/newvale/colors.js';
import { SOFTCLIFFS, SOFTGLSL, SOFTEND, SOFTVERTEX, TAG, softUniforms } from '../softCliffs.js';          // SOFTCLIFFS

const COLORS = ['low', 'body', 'light', 'band', 'shade', 'moss', 'wet'], uniforms = Object.fromEntries(COLORS.map(k => ['c_' + k, { value: new THREE.Color(ROCK[k]) }]));
const swap = (s, a, b) => { if (!s.includes(a)) throw Error('rock.js: the Dandledown\'s rock has changed: ' + a); return s.replace(a, b); };
// shade is violet here, not rose, and the layers are thicker, because the walls are three times as high
export const VALEROCK = `uniform vec3 ${Object.keys(uniforms).join(',')};\n${BASE}${STONE}${swap(CALM, 'vec3(.84,.57,.55)', 'vec3(.60,.50,.78)')}
vec3 tfWall(vec3 at,vec3 U,float tone,float reach){ vec3 c=tfCalm(at*vec3(1.,.62,1.),U,tone,reach); float w=(at.y+1.8*sin(at.x*.045+1.4*sin(at.z*.031))+1.4*sin(at.z*.057+1.))/9.5,f=abs(fract(w)-.5)*2.; c=mix(c,c_band*(.62+.5*tone),.42*smoothstep(.80,.93,f)*smoothstep(.95,.3,abs(U.y)));          // a cream band every nine meters or so
  c=mix(c,c*c_wet*1.5,.75*smoothstep(3.4,.3,at.y+1.4*(tone-.5))); return c; }          // dark and wet at the sea
`;
export const rockColors = own => { for (const k of COLORS) if (own[k]) uniforms['c_' + k].value.set(own[k]); };          // HOMEISLAND: another land in the same paint, other colors
export const rockUniforms = () => ({ ...uniforms, ...shadeUniforms, grain: { value: grain() }, stone: { value: stoneSkin() } });
// For pieces made in Blender. Corners: red = open to the sky, green = grass on it. soil = the painting of the whole land: grass on a rock has the color of the ground right there.
// ends, inw = how far the neighbors left and right are turned, and which way the wall looks (js/land/newvale/cliffs.js); loose rocks have neither
const ENDS = `#include <beginnormal_vertex>
  float tfEnd=0.; { float to=position.x<0.?ends.x:ends.y; if(to<8.){ tfEnd=smoothstep(${SOFTCLIFFS ? '.34,.50' : '.02,.46'},abs(position.x))*(1.-color.g); float wide=length(instanceMatrix[0].xyz),flat_=sqrt(max(0.,1.-objectNormal.y*objectNormal.y)); objectNormal=normalize(mix(objectNormal,vec3(sin(to*.5)*wide*flat_,objectNormal.y,cos(to*.5)*flat_),tfEnd)); } }`;
// SPEED: from here to there (meters) the fine piece of cliff turns into the simple one, one dot after the other, so nobody sees a wall change
export const SWAP = [38, 50];
const swapGLSL = near => `{ float tfG=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),tfS=smoothstep(${SWAP[0].toFixed(1)},${SWAP[1].toFixed(1)},length(vViewPosition)); if(tfG${near ? '<' : '>='}tfS) discard; }`;
export function rockPaint(land, soil, kind) {          // kind: 'near' = instanced pieces of cliff, 'far' = many of them in one shape, 'loose' = rocks
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide /* the pieces are open behind: from the side one would look through them into the sky */ }), [x0, z0, x1, z1] = land.bounds, near = kind === 'near', wall = kind !== 'loose'; m.name = 'valeRock'; m.userData.late = 2;          /* SPEED: js/graphics/drawOrder.js */ m.customProgramCacheKey = () => 'tf-newvale-rock-' + kind + TAG;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, rockUniforms(), softUniforms(land), { soil: { value: soil }, field: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) } });
    sh.vertexShader = `${near ? SOFTVERTEX : ''}attribute vec4 color; ${wall ? 'attribute vec2 inw;' : 'attribute float bald;'} ${near ? 'attribute vec2 ends;' : ''} varying vec4 vK; varying vec3 vP,vU; varying vec2 vIn;\n` + (near ? sh.vertexShader.replace('#include <beginnormal_vertex>', ENDS) : sh.vertexShader).replace('#include <begin_vertex>', `#include <begin_vertex>
      vK=color; ${wall ? '' : 'vK.g*=1.-bald;'} ${near ? SOFTEND : ''} vIn=${wall ? 'inw' : 'vec2(0.)'}; vP=transformed; vU=${near ? 'objectNormal; vK.r=mix(vK.r,.78,.7*tfEnd)' : 'normal'};
      #ifdef USE_INSTANCING
        vP=(instanceMatrix*vec4(transformed,1.)).xyz; { mat3 I=mat3(instanceMatrix); vU=I*(${near ? 'objectNormal' : 'normal'}/vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2]))); }
      #endif`);
    sh.fragmentShader = `${shadeFor(land)} varying vec4 vK; varying vec3 vP,vU; varying vec2 vIn; uniform sampler2D soil,grain; uniform vec4 field;\n${VALEROCK}${SOFTGLSL}\n` + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (wall ? swapGLSL(near) : '')).replace('#include <map_fragment>', `
      { vec3 U=normalize(vU); float reach=length(vViewPosition),tone=tfSkinFar(vP${wall ? '' : '*1.5'},U,reach),away=smoothstep(45.,140.,reach); vec3 c=tfWall(vP,U,tone,reach);
        vec2 tq=mix(vec2(vP.x+vP.z,vP.y*1.15),vP.xz,step(.55,abs(U.y))); float b=texture2D(grain,tq*.31).g,bl=texture2D(grain,tq*.6).r,g=smoothstep(.38,.60,vK.g+.55*(b-.5)+.35*(bl-.5)); vec2 sq=(vP.xz-vIn*1.9-field.xy)/field.zw; vec3 lawn=textureLod(soil,vec2(sq.x,1.-sq.y),2.).rgb*(.80+.9*(bl-.5)+.55*(b-.5)+.24*U.y);
        lawn=mix(c_moss*(.7+.6*bl),lawn,smoothstep(0.,.05,lawn.g-lawn.r)); g*=smoothstep(4.6,6.4,vP.y+(b-.5)*3.);          // turf only where grass can grow: down at the sea a rock is bare
        ${SOFTCLIFFS ? `{ vec2 n=${wall ? 'vIn' : 'vec2(0.)'}; ${wall ? '{ float h=length(U.xz); if(h>.3&&dot(U.xz,vIn)<.45*h) n=U.xz/h; }' : ''} vec2 fq=(vP.xz+n*1.9-field.xy)/field.zw; vec3 under=textureLod(soil,vec2(fq.x,1.-fq.y),1.5).rgb; c=tfSettle(c,vP,n,under,c_band,tone,${wall ? '1.' : '0.'},U,vK); }` : ''}
        c=mix(c*(1.-.45*smoothstep(.0,.5,g)*(1.-g)),lawn*.92,g); diffuseColor.rgb=c*tfShade(vP)*mix(mix(vec3(.40,.37,.56),vec3(1.05),vK.r),vec3(.90),${wall ? 'away*.7' : '0.'})*(1.+.14*g); if(!gl_FrontFacing) diffuseColor.rgb*=.80; diffuseColor.rgb=tfAshen(diffuseColor.rgb,.9*tfGloom(vP)); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal*=faceDirection;          // the back of a piece takes the light like its front, or it would be a black slit in the wall\n{ vec3 lean=(viewMatrix*vec4(tfLean3,0.)).xyz; normal=normalize(normal+lean*.55*(1.-vK.g)); }')
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,tfAir,tfDeep(vP.y)*.30);\n#include <opaque_fragment>'); };
  return m;
}
