// THE WORLD FROM HIGH UP (floors 6 and 12): one big ball around the room. Above its middle an evening sky, below it the sea, far down, with the islands on it.
//   const s = await highSky({ height: 90, own: [x, z, r] })   s.root   s.set({ day: 1 afternoon .. 0 night, lamps: 0..1 lit houses })   s.update(dt)
// Clouds in between are the tower's own (tower_clouds of the kit).
import * as T from 'three';
import { loadPiece } from '../kit/stairwater.js';
const c = h => new T.Color(h).convertLinearToSRGB();
export async function highSky({ height = 90, clouds = true, sun = [.55, .84], islands = [[-46, 60, 13], [70, 120, 20], [-110, -30, 26], [40, -96, 17], [150, 10, 24], [-70, 190, 30], [10, 280, 34]], town = .42 } = {}) {
  const root = new T.Group(), u = { time: { value: 0 }, day: { value: 1 }, lamps: { value: 0 }, high: { value: height }, mid: { value: new T.Vector2() }, sunAt: { value: new T.Vector2(...sun).normalize() }, town: { value: town }, isle: { value: Array.from({ length: 7 }, (_, i) => new T.Vector4(...(islands[i] || [0, 0, 0]), i * 1.7)) } };
  const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float time,day,lamps,high,town;uniform vec2 mid,sunAt;uniform vec4 isle[7];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(vec2 p){float a=0.,b=.5;for(int i=0;i<4;i++){a+=b*n(p);p=mat2(.8,.6,-.6,.8)*p*2.05+3.1;b*=.5;}return a/.94;}
vec3 mixd(vec3 night,vec3 dusk,vec3 dayc){return day>.5?mix(dusk,dayc,(day-.5)*2.):mix(night,dusk,day*2.);}
float round_(vec3 d){return atan(d.x*sunAt.y-d.z*sunAt.x,dot(d.xz,sunAt));}      // where one looks, counted from the sun: the seam of the painted sky is always behind one's back
vec3 sky(vec3 d){float e=max(d.y,0.),a=dot(normalize(d.xz),sunAt);vec3 low=mixd(vec3(.20,.17,.42),vec3(1.,.50,.33),vec3(1.,.76,.52)),mid2=mixd(vec3(.10,.10,.30),vec3(.80,.32,.50),vec3(.96,.60,.60)),top=mixd(vec3(.035,.04,.16),vec3(.26,.18,.50),vec3(.45,.42,.78));
 vec3 c=mix(low,mid2,smoothstep(0.,.22,e));c=mix(c,top,smoothstep(.14,.75,e));float el=mix(-.13,.17,day);vec3 S=normalize(vec3(sunAt.x,el,sunAt.y));float g=max(dot(d,S),0.);
 c+=vec3(1.,.62,.32)*(pow(g,9.)*.26+pow(g,60.)*.26)*smoothstep(.05,.35,day);c=mix(c,vec3(1.,.90,.58),smoothstep(.99755,.99785,g)*step(0.,d.y));
 vec2 q=vec2(round_(d)*3.2,d.y*9.);float cl=s(q*vec2(1.,1.5)+vec2(time*.012,0.)),band=smoothstep(.50,.66,cl+.10*(1.-smoothstep(0.,.5,e)))*smoothstep(.015,.08,d.y)*(1.-smoothstep(.45,.85,d.y));vec3 lit=mixd(vec3(.17,.15,.36),vec3(1.,.55,.50),vec3(1.,.86,.72)),sh=mixd(vec3(.09,.09,.25),vec3(.50,.24,.48),vec3(.78,.52,.66));
 c=mix(c,mix(sh,lit,smoothstep(.52,.74,s(q*vec2(1.,1.5)+vec2(time*.012,.22)))),band*.85);
 vec2 st=vec2(round_(d)*60.,d.y*60.);float r=h(floor(st));c+=vec3(1.,.95,.85)*step(.984,r)*smoothstep(.38,.0,length(fract(st)-.5))*(1.-smoothstep(.1,.42,day))*smoothstep(.05,.3,d.y)*(.6+.4*sin(time*2.+r*90.));return c;}
void main(){vec3 d=normalize(w-cameraPosition);vec3 c;if(d.y>-.004)c=sky(d);else{float t=high/-d.y;vec2 p=cameraPosition.xz-mid+d.xz*t;float far=smoothstep(140.,900.,t);
  float a=s(p*.05+time*.012),b=s(p*.16-time*.02);vec3 deep=mixd(vec3(.03,.06,.19),vec3(.22,.20,.48),vec3(.14,.38,.58)),light=mixd(vec3(.06,.12,.30),vec3(.42,.34,.62),vec3(.26,.56,.68));c=mix(deep,light,smoothstep(.25,.85,a*.55+b*.45));c=mix(c,mixd(vec3(.10,.10,.28),vec3(.98,.52,.46),vec3(1.,.74,.58)),(.5+.5*dot(normalize(d.xz),sunAt))*.42*smoothstep(.0,.3,day));
  vec2 dir=normalize(d.xz);float path=smoothstep(.90,.999,dot(dir,sunAt)),gl=smoothstep(.56,.70,s(vec2(p.x*.24,p.y*.5)*max(1.,150./high-.36)+vec2(time*.1,-time*.14)));c+=mixd(vec3(.1,.1,.3),vec3(1.,.48,.28),vec3(1.,.80,.50))*gl*(path*.8+.05)*smoothstep(0.,.3,day+.12);
  float wave=smoothstep(.035,.0,abs(fract(b*4.+a*2.-time*.03)-.5)-.0)*(1.-far);c+=wave*.16*light;
  for(int i=0;i<7;i++){vec4 I=isle[i];if(I.z<=0.)continue;vec2 q=p-I.xy;float an=atan(q.x,q.y),r=length(q)/(I.z*(1.+.17*sin(an*3.+I.w)+.09*sin(an*5.-I.w*2.)));if(r>1.7)continue;
   float foam=smoothstep(.10,.0,abs(r-1.10-.03*sin(time*.7+I.w)));c=mix(c,mixd(vec3(.10,.36,.40),vec3(.45,.55,.62),vec3(.42,.86,.80)),smoothstep(1.6,1.,r)*.6);c=mix(c,mixd(vec3(.4,.55,.7),vec3(1.,.8,.75),vec3(1.)),foam*.7);
   if(r<1.02){float g=s(q*.42+I.w);vec3 sand=mixd(vec3(.22,.22,.42),vec3(.86,.55,.48),vec3(.97,.83,.62)),gr=mixd(vec3(.08,.16,.26),vec3(.40,.38,.36),vec3(.42,.70,.42)),dk=mixd(vec3(.05,.10,.20),vec3(.26,.24,.34),vec3(.22,.50,.40));vec3 k=mix(sand,mix(gr,dk,smoothstep(.45,.62,g)),smoothstep(.95,.78,r+.12*(g-.5)));
     vec2 cell=q*town,id=floor(cell),f=fract(cell)-.5;float hs=step(town<.3?.44:.62,h(id+I.w))*step(length(id+.5)/town,I.z*.62);float box=hs*step(abs(f.x),.26)*step(abs(f.y),.2);k=mix(k,mixd(vec3(.16,.12,.26),vec3(.66,.30,.32),vec3(.90,.46,.34)),box);
     float when=h(id*3.1+I.w*7.),on=hs*smoothstep(when,when+.05,lamps*1.05);k+=vec3(1.,.70,.30)*on*(exp(-dot(f,f)*(town<.3?9.:14.))*(town<.3?1.7:.95));c=mix(c,k,smoothstep(1.02,.98,r));}
   float when=.05+.13*float(i);c+=vec3(1.,.62,.26)*exp(-r*r*2.6)*.22*smoothstep(when,when+.1,lamps);}
  c=mix(c,sky(vec3(d.x,.006,d.z)),far*.92);}
 gl_FragColor=vec4(c,1.);}` });
  const ball = new T.Mesh(new T.SphereGeometry(160, 32, 24), m); ball.renderOrder = -20; ball.frustumCulled = false; ball.userData.painted = true; root.add(ball); let mixer = null;
  if (clouds) { const p = await loadPiece('tower_clouds'), g = p.make(); g.position.y = -5.5; g.scale.set(1.5, 1, 1.5); g.traverse(o => { if (o.isMesh) { o.material = new T.MeshLambertMaterial({ color: '#ffe9e2', emissive: '#e88a90', emissiveIntensity: .42, vertexColors: false, fog: false }); o.castShadow = false; } }); root.add(g); mixer = new T.AnimationMixer(g); mixer.clipAction(p.clips[0]).play(); root.userData.clouds = g; }
  return { root, u, place(x, z) { u.mid.value.set(x, z); }, set(o) { for (const k in o) u[k].value = o[k]; }, update(dt) { u.time.value += dt; mixer?.update(dt); } };
}
