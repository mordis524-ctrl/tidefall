// BOSS SIGNS (switch `bossSigns`): the painted warnings of the bosses, each with a picture of his own. Who has which, and the colors: js/data/bossSigns.js.
// One program for all pictures and all shapes (circle, line, cone, ring), so the loading screen prepares it once. js/fx/bossFx.js (footprint) and js/fx/giantFx.js (createMarks) ask here.
// Names of the uniforms are the same as in footprint. Local +z is the way it points. Nothing here decides who is hit.
import * as T from 'three';
import { ARTS, EDGE, PALE, SIGNS } from '../data/bossSigns.js';

const C = c => ({ value: new T.Color(c) }), V = value => ({ value });
// each picture: how far (x, y) is from its line, under 0 = in it. The picture is 2 wide and 2 tall, +y is its top
const PICTURES = `
  float box(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
  float starAt(vec2 p){const vec2 a=vec2(.809017,-.587785),b=vec2(-a.x,a.y);p.x=abs(p.x);p-=2.*max(dot(a,p),0.)*a;p-=2.*max(dot(b,p),0.)*b;p.x=abs(p.x);p.y-=.88;vec2 ba=.46*vec2(-a.y,a.x)-vec2(0.,1.);float h=clamp(dot(p,ba)/dot(ba,ba),0.,.88);return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y);}
  float anchorAt(vec2 p){p.x=abs(p.x);float s=box(p-vec2(0.,-.05),vec2(.075,.62));s=min(s,abs(length(p-vec2(0.,.74))-.15)-.055);s=min(s,box(p-vec2(0.,.36),vec2(.34,.06)));
    float arc=abs(length(p-vec2(0.,-.06))-.62)-.085;arc=max(arc,p.y+.20);s=min(s,arc);vec2 q=p-vec2(.60,-.20);q=vec2(q.x*.80+q.y*.60,-q.x*.60+q.y*.80);return min(s,max(abs(q.x)*.9+q.y*.55-.16,-q.y-.10));}
  float bellAt(vec2 p){float y=p.y,w=y>.0?.36*sqrt(max(0.,1.-pow(clamp(y/.62,0.,1.),2.4))):.36+.36*pow(clamp(-y/.52,0.,1.),2.2);float s=max(abs(p.x)-w,max(y-.62,-.52-y));s=min(s*.8,box(p-vec2(0.,-.55),vec2(.76,.055)));s=min(s,length(p-vec2(0.,-.72))-.13);return min(s,abs(length(p-vec2(0.,.72))-.11)-.045);}`;
const BODY = `
  float hh(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float nn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
  ${PICTURES}
  void main(){
    vec2 p=at+vec2(0.,back); float r=length(p),a=atan(p.x,p.y+.00001),d=radius-r,depth=radius,al=a*radius;          // d = meters inside the edge, al = meters along it
    if(kind==1){float s=breadth-abs(p.x),q=min(p.y,len-p.y);d=min(s,q);depth=min(breadth,len*.5);al=s<q?p.y:p.x;}
    if(kind==2){float s=sin(clamp(angle-abs(a),-1.5708,1.5708))*r;d=min(len-r,s);depth=angle<1.5708?len*sin(angle)/(1.+sin(angle)):len*.5;al=s<len-r?r:a*len;}
    if(kind==3){d=min(d,r-inner);depth=(radius-inner)*.5;al=a*r;}
    float px=max(fwidth(d),.003),w=max(edgeWide,px*1.4); if(d<-w*1.6)discard;
    // where the picture lies: once in a circle, in a row down a lane, side by side around a cone or a ring
    vec2 e=vec2(p.x*cos(turn)-p.y*sin(turn),p.x*sin(turn)+p.y*cos(turn))/radius; float size=radius;
    if(kind==1){float n=max(1.,floor(len/(breadth*2.4)+.5)),L=len/n;size=min(breadth,L*.5);e=-vec2(p.x,mod(p.y,L)-L*.5)/size;}          // whoever looks at the boss sees them the right way up
    if(kind>1){float A=kind==2?angle:3.14159265,mid=kind==2?len*.62:(radius+inner)*.5;size=kind==2?len*.33:(radius-inner)*.43;if(kind==2&&angle<1.2)size=min(size,mid*sin(angle)*.82);float n=max(1.,floor(2.*A*mid/(size*2.5))),c=2.*A/n,m=(floor((a+A)/c)+.5)*c-A,s=sin(m),q=cos(m);e=-vec2(p.x*q-p.y*s,p.x*s+p.y*q-mid)/size;}
    float k=progress,ink=smoothstep(-px,px,d),full=smoothstep(-px,px,depth*k-d),near=k*k,line_=0.,lit=0.; vec3 c; float al_=.0;
    float soft=max(px*1.6/size,.004);
    if(art==1){                                                                                                       // STAR: steps go down into a star shaped pit, deeper and deeper
      float s=starAt(e),in_=smoothstep(soft,-soft,s),deep=clamp(-s/.40,0.,1.),sunk=smoothstep(0.,.95,k)*1.08;
      vec2 g=p*2.1,i=floor(g),f=fract(g)-.5-.5*(vec2(hh(i),hh(i+7.))-.5);float speck=step(.66,hh(i+3.))*smoothstep(.15,.03,length(f))*(.55+.45*sin(time*5.+hh(i)*40.));
      c=mix(bed,fill,full*.55+.12*nn(p*1.3+time*.2));c=mix(c,line,speck*(1.-in_)*.9);
      float step_=fract(deep*4.-.02),wall=smoothstep(.0,.10,step_)*smoothstep(.34,.20,step_),there=step(deep,sunk);
      vec3 pit=mix(glow,fill*.7,smoothstep(0.,.75,deep));pit=mix(pit,line,wall*.75);pit=mix(pit,bed*.35,smoothstep(.55,1.,deep)*(1.-near*.6));
      c=mix(c,mix(glow*.9,pit,there),in_*(.55+.45*k));line_=smoothstep(.05+soft,.02,abs(s));al_=max(.60+.26*full,in_*.95);}
    if(art==2){                                                                                                       // SEA: black water runs in from the rope, foam at its front
      float wave=.16*sin(al*2.3+time*2.6)+.10*sin(al*5.1-time*3.7),front=depth*k*1.06+wave*(1.-k)-d;full=smoothstep(-px,px,front);
      float rip=nn(p*1.7+vec2(time*.5,-time*.35))+.5*nn(p*4.1-time*.6);c=mix(bed,fill,full*(.45+.55*rip));c=mix(c,glow,full*smoothstep(.10,.0,abs(rip-.78))*.20);
      float foam=smoothstep(.17,.0,abs(front-.06))*(1.-smoothstep(.97,1.,k));c=mix(c,glow,foam*.9);
      float s=anchorAt(e);line_=smoothstep(soft,-soft,s)*(.55+.45*k);al_=.58+.30*full+foam*.3;
      float twist=.5+.5*sin(al*17.+d*26.);lit=-.45*twist;}
    if(art==3){                                                                                                       // CAGE: dark bars, and the light between them gets stronger
      float n=kind==1?p.y/.62:a*max(6.,floor(radius*2.6))/6.2831853,bar=abs(fract(n)-.5),hw=kind==1?fwidth(p.y)/.62:fwidth(r)/max(r,.3)*2.;
      float b=smoothstep(.17+hw,.17-hw,bar); if(kind!=1){float ho=abs(fract((radius-r)/max(1.1,radius*.30))-.5);b=max(b,smoothstep(.07+px,.07-px,.5-ho)*step(.3,d));} b*=ink;
      float ray=.72+.28*nn(vec2(al*1.6,time*1.4));c=mix(bed*1.5,fill,(.22+.78*full)*ray);c=mix(c,glow,full*near*.55);c=mix(c,bed*.55,b);al_=max(.52+.36*full,b*.90);line_=b*smoothstep(.10,.16,bar)*.55;}
    if(art==4){                                                                                                       // BELL: his bell, and the sound that leaves it
      float s=bellAt(e),q=length(e),ring=smoothstep(.13,.0,abs(fract(q*2.2-time*.9)-.5)*.5)*smoothstep(.75,.95,q);c=mix(bed,fill,full*.72+.10*nn(p*2.));c=mix(c,glow,ring*(.20+.4*k));line_=smoothstep(soft,-soft,s)*(.5+.5*k);al_=.60+.28*full;
      float second=smoothstep(w*.55,w*.2,abs(d-w*2.4));line_=max(line_,second*.85);}
    if(art==5){                                                                                                       // ROCK: the ground breaks into slabs from the edge inward, blue light in the cracks
      vec2 g=p*.95,ci=floor(g),cf=fract(g),best=vec2(9.);float f1=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=vec2(float(i),float(j)),o=vec2(hh(ci+q),hh(ci+q+31.7));vec2 v=q+.15+.7*o-cf;float s=dot(v,v);if(s<f1){f1=s;best=v;id=hh(ci+q+5.1);}}
      float e1=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=vec2(float(i),float(j)),o=vec2(hh(ci+q),hh(ci+q+31.7));vec2 v=q+.15+.7*o-cf,w2=v-best;if(dot(w2,w2)>.0005)e1=min(e1,dot(.5*(best+v),normalize(w2)));}
      float gap=.030+.055*k,cr=smoothstep(gap+px,gap-px*.5,e1),lip=smoothstep(gap+.10,gap+.02,e1)*(1.-cr);vec3 slab=mix(bed,fill,(.30+.55*id)*(.35+.65*full))*(.90+.18*nn(p*3.1));
      c=mix(slab,slab*1.5+.05,lip*.6);c=mix(c,mix(bed*.5,glow,full*(.55+.45*k)),cr);al_=.62+.26*full;al_=max(al_,cr*(.6+.35*full));}
    c=mix(c,line,line_); al_=max(al_,line_*.96);
    float rim=smoothstep(w*1.05,w*.55,abs(d-w*.35));c=mix(c,line*(.88+.12*beat)*(1.+lit),rim);al_=max(al_,rim);
    float out_=smoothstep(-w*1.6,-w*.5,d)*(1.-ink);c=mix(c,bed*.3,out_*(1.-rim));al_=mix(al_,.55,out_*(1.-rim));          // a dark line outside, so it reads on bright grass too
    float last=smoothstep(pale.x,1.,k);c=mix(c,vec3(1.,.97,.88),last*pale.y*ink);
    gl_FragColor=vec4(c,clamp(al_,0.,1.)*opacity*min(1.,k*14.+.15)*dim);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const KIND = { circle: 0, line: 1, lane: 1, cone: 2, ring: 3 };
export const signOf = id => SIGNS[id] || null;
// o = { shape, radius, inner, len, half (radians), breadth (half its width), back (meters from the middle of the picture to where a lane begins), opacity }
export function signMaterial(id, o) {
  const s = SIGNS[id];
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    uniforms: { art: V(ARTS[s.art]), kind: V(KIND[o.shape] ?? 0), radius: V(o.radius || o.len || 1), inner: V(o.inner || 0), len: V(o.len || 1), breadth: V(o.breadth || .5), angle: V(o.half || .5), back: V(o.back || 0), turn: V(0),
      edgeWide: V(EDGE), pale: V(new T.Vector2(...PALE)), opacity: V(o.opacity ?? 1), dim: V(1), progress: V(0), beat: V(0), time: V(0), bed: C(s.bed), fill: C(s.fill), line: C(s.line), glow: C(s.glow) },
    vertexShader: 'varying vec2 at;void main(){at=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 at;uniform int art,kind;uniform float radius,inner,len,breadth,angle,back,turn,edgeWide,opacity,dim,progress,beat,time;uniform vec2 pale;uniform vec3 bed,fill,line,glow;${BODY}` });
}
// a circle has no front: its picture is turned the right way up for whoever looks, once, when it appears, and then it lies still
export function faceViewer(mesh) {
  const turn = mesh.material.uniforms?.turn; if (!turn || mesh.material.uniforms.kind.value !== 0) return; let done = false;
  mesh.onBeforeRender = (_, __, camera) => { if (done) return; done = true; const c = camera.matrixWorld.elements, m = mesh.matrixWorld.elements, cam = Math.atan2(-c[8], -c[10]), own = Math.atan2(m[8], m[10]); turn.value = cam - own; };
}
