// NIGHT TITLE: the sea. One flat plane; the ripples, the moon path, the lighthouse glint and the foam along the rocks are drawn in
// its shader. shore_map.png says how far each spot is from the nearest rock. It writes no depth, so the mirrored castle and
// lighthouse can be laid on it afterwards (nightScene.js).
import * as THREE from 'three';
import { U } from '../titleArt.js';
import { fastNoiseGLSL } from './noise.js';
import { skyGLSL } from './sky.js';
import { beamGLSL } from './models.js';
const col = h => new THREE.Color(h).convertLinearToSRGB();
export function makeSea(look, shared, parts, skyTex, moonDir) {
  const s = look.sea, [x0, z0, x1, z1] = parts.places.shore;
  const m = new THREE.ShaderMaterial({ depthWrite: false,
    uniforms: { ...shared, time: U.time, sky: { value: skyTex }, shore: { value: parts.shore }, box: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) }, moonDir: { value: moonDir }, boatLamp: { value: new THREE.Vector3(...parts.places.boatLamp) },
      cDeep: { value: col(s.deep) }, cNear: { value: col(s.near) }, cShal: { value: col(s.shallow) }, cPath: { value: col(s.path) }, cFoam: { value: col(s.foam) }, skyK: { value: s.skyK }, seaK: { value: look.lamp.seaK } },
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time,skyK,seaK,fogDen;uniform sampler2D sky,shore;uniform vec4 box;uniform vec3 boatLamp,moonDir,cDeep,cNear,cShal,cPath,cFoam,fogC,fogL;varying vec3 vW;${fastNoiseGLSL}${skyGLSL}${beamGLSL}
      void main(){vec2 p=vW.xz;vec3 toC=cameraPosition-vW;float dist=length(toC);vec3 v=toC/max(dist,1e-3);float far=smoothstep(30.,220.,dist);
        // ripples: long and lazy, finer near the viewer; far away they melt together so nothing sparkles into noise
        float s1=vn(vec2(p.x*.16+time*.10,p.y*.42-time*.22)),s2=vn(vec2(p.x*.42-time*.16,p.y*1.15+time*.34)),s3=vn(vec2(p.x*1.1+time*.3,p.y*2.9-time*.6));
        float fine=1.-smoothstep(25.,120.,dist);float h=s1*.55+s2*.32+s3*.18*fine;
        vec2 sl=vec2(s1-.5+(s2-.5)*.6,(s2-.5)*.9+(s3-.5)*.7*fine)*mix(.17,.05,far);
        vec3 n=normalize(vec3(sl.x,1.,sl.y));vec3 r=reflect(-v,n);r.y=abs(r.y)+.01;
        float fr=pow(1.-max(dot(v,n),0.),4.);
        vec3 c=mix(cNear,cDeep,smoothstep(14.,90.,dist));c=mix(c,texture2D(sky,skyUv(r)).rgb,clamp(fr*1.05,0.,1.)*skyK);
        c+=vec3(.10,.17,.32)*smoothstep(.56,.72,h)*(.45+.55*fine);c*=.93+.14*smoothstep(.3,.7,s2);          // brushed light on the crests
        // shallows and foam
        vec2 u=(p-box.xy)/box.zw;float in01=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
        float sd=mix(8.,texture2D(shore,vec2(u.x,1.-u.y)).r*8.,in01);float w=vn(p*.7+vec2(time*.12,-time*.1)),w2=vn(p*2.2-vec2(time*.2,time*.12));
        c=mix(c,cShal,exp(-sd*.85)*.55);
        float d2=sd+(w-.5)*.9;float edge=smoothstep(.66+dist*.011,.18,d2+(w2-.5)*(.45+dist*.006))*smoothstep(.0,.05,sd);
        float roll=fract(d2*.42-time*.10);float ring=smoothstep(.0,.05,roll)*smoothstep(.20,.07,roll)*smoothstep(4.6,.9,sd)*smoothstep(.32,.60,w2+.12);
        float calm=mix(.10,1.,smoothstep(26.,46.,dist));   // right under the viewer only a breath of foam
        c=mix(c,cFoam*.92,clamp(edge*.95+ring*.62*calm,0.,1.)*(1.-.35*far)*mix(.45,1.,calm));
        // the moon path: broken silver running from under the moon to the viewer
        vec2 tp=p-cameraPosition.xz;float az=atan(tp.x,-tp.y)-atan(moonDir.x,-moonDir.z);
        float wid=mix(.072,.040,smoothstep(12.,170.,dist));float g=exp(-az*az/(wid*wid)),core=exp(-az*az/(wid*wid*.16));
        float gx=vn(vec2(p.x*.62+time*.24,p.y*2.1-time*.5)),gy=vn(vec2(p.x*1.7-time*.33,p.y*4.6+time*.8));
        float lod=smoothstep(60.,210.,dist);float br=mix(gx*.6+gy*.4,.56+(gx-.5)*.35,lod);
        float cut=mix(.70,.40,g);float shine=smoothstep(cut,cut+.09,br+core*.05);
        float nearK=mix(.84,1.,smoothstep(30.,110.,dist));   // calmer near the viewer, so the ripples stay visible
        c+=cPath*(shine*g*(.40+.30*core)+g*.05+core*lod*.04)*nearK*mix(1.,.45,lod);
        // the lighthouse beam gliding over the water: a warm sheen with sparks on the crests
        float br2=length(p-lamp.xz);float fan=beamFan(p,.07)*smoothstep(5.,16.,br2)*(1.-smoothstep(60.,150.,br2))*beamK*(.25+.75*smoothstep(18.,60.,dist));
        c+=vec3(1.,.74,.40)*fan*seaK*(.20+1.25*smoothstep(.55,.72,gx*.5+gy*.5));
        // the boat's lantern draws one thin warm line on the water
        vec2 bp=boatLamp.xz-cameraPosition.xz;float bl=length(bp),ba=atan(tp.x,-tp.y)-atan(bp.x,-bp.y),gap=bl-length(tp);
        c+=vec3(1.,.62,.24)*exp(-ba*ba/2.2e-5)*step(0.,gap)*exp(-max(gap,0.)*.035)*(.25+1.1*smoothstep(.42,.6,gx));
        float f=1.-exp(-fogDen*fogDen*dist*dist);c=mix(c,mix(fogL,fogC,smoothstep(-.42,.02,(p.x-cameraPosition.x)/max(cameraPosition.z-p.y,1.)))*.8+vec3(.16,.15,.12)*g,f*.92);
        c=mix(c,texture2D(sky,skyUv(normalize(vec3(-toC.x,.004*dist,-toC.z)))).rgb,smoothstep(230.,520.,dist));   // the far edge melts into the horizon
        gl_FragColor=vec4(max(c,vec3(0.)),1.);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(1500, 700).rotateX(-Math.PI / 2).translate(0, 0, -290), m); o.renderOrder = -10; o.frustumCulled = false; return o;
}
