// THE SOUL BOARD, how everything on it is painted: night sky and still water, the person under the water, the flame around the face, the threads.
// No changing number is ever written into this code: what changes is a uniform (AGENTS.md, "Speed").
const NOISE = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 vnd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),e=h21(i+vec2(1,1));return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
`;
// Rings on the water: xz = where, z = how old in seconds, w = how strong. The slope of the surface at a spot.
export const RINGS = 8;
const WATER = `
uniform vec4 uRing[${RINGS}];uniform float uTime,uCalm;
vec2 slope(vec2 p,float far){
  vec2 g=vec2(0.);float k=uCalm/(1.+far*.035);
  g+=vnd(p*.55+vec2(uTime*.05,-uTime*.04)).yz*.014*k;g+=vnd(p*1.9+vec2(-uTime*.10,uTime*.08)).yz*.007*k;g+=vnd(p*vec2(3.1,5.5)+vec2(uTime*.16,uTime*.12)).yz*.0032*k*k;
  for(int i=0;i<${RINGS};i++){vec4 r=uRing[i];if(r.w<=0.)continue;vec2 d=p-r.xy;float l=length(d)+1e-3,x=l-r.z*1.55;float e=exp(-x*x*2.2)*r.w/(1.+l*.55)*exp(-r.z*.42);g+=d/l*cos(x*8.5)*e*.34;}
  return g;}
`;
const SKY = `
uniform float uNight,uPx;
vec3 layer(vec3 d,float n,float keep,float size,float glow){
  vec3 c=floor(d*n),r=h33(c);if(r.x>keep)return vec3(0.);vec3 s=normalize((c+.32+.36*h33(c+7.7))/n);float q=length(s-d),R=max(size*(.55+r.y*.9),uPx*.62),b=smoothstep(R*1.25,R*.25,q);
  float tw=.72+.28*sin(uTime*(.5+r.z*1.7)+r.y*40.);vec3 t=mix(vec3(1.,.80,.60),vec3(.66,.84,1.),smoothstep(.15,.6,r.z));t=mix(t,vec3(1.),.45);
  return t*(b*min(1.,size*(.55+r.y*.9)/R*1.4)+glow*exp(-q*q/(R*R*24.))*smoothstep(.27/n,.06/n,q))*tw*(.35+.95*r.y*r.y);}
vec3 sky(vec3 d,float blur){
  float y=max(d.y,0.);vec3 c=mix(vec3(.0042,.0165,.0225),vec3(.0012,.0036,.0072),smoothstep(0.,.20,y));c=mix(c,vec3(.0006,.0013,.0030),smoothstep(.16,.7,y));
  c+=vec3(.010,.034,.038)*exp(-y*30.)*.8;
  float a=uTime*.0016;vec3 e=vec3(d.x*cos(a)-d.z*sin(a),d.y,d.x*sin(a)+d.z*cos(a));
  // the river of stars: a band that leans across the sky, torn by dark dust
  vec3 n=normalize(vec3(.74,.60,.30)),t1=normalize(cross(n,vec3(0.,0.,1.))),t2=cross(n,t1);float m=dot(e,n)+.06;vec2 q=vec2(dot(e,t1)*2.3+m*.7,dot(e,t2)*2.3+m*2.4);float f=fbm(q*1.9+3.),g=fbm(q*4.3+11.),band=exp(-m*m*13.);
  float dust=smoothstep(.38,.62,fbm(q*vec2(2.6,6.)+31.))*exp(-m*m*40.);c+=(band*vec3(.0070,.0185,.0310)*(.15+4.2*f*f*f)+vec3(.030,.040,.050)*g*g*exp(-m*m*42.)*1.7)*(1.-.88*dust);
  if(blur<.99){vec3 s=layer(e,15.,.16,.0020,.05)+layer(e.zxy,34.,.17,.0013,0.)*.9+layer(e.yzx,70.,mix(.05,.42,band),.0008,0.)*.8;c+=s*(1.-blur)*(1.-.75*band*dust);}
  return c*uNight;}
`;
export const SCREEN_VERT = `varying vec3 vRay;uniform mat4 uUnProj,uCamW;void main(){vec4 a=uUnProj*vec4(position.xy,1.,1.);vRay=(uCamW*vec4(a.xyz/a.w,0.)).xyz;gl_Position=vec4(position.xy,1.,1.);}`;
export const WATER_FRAG = `precision highp float;varying vec3 vRay;uniform vec3 uEye,uStarA,uStarB,uStarC;uniform float uStarK;${NOISE}${WATER}${SKY}
float seg(vec3 o,vec3 d,vec3 a,vec3 b){vec3 u=b-a;float uu=max(dot(u,u),1e-4),s=.5,t=0.;for(int i=0;i<6;i++){t=max(0.,dot(a+u*s-o,d));s=clamp(dot(o+d*t-a,u)/uu,0.,1.);}
  float l=length(o+d*t-a-u*s),w=mix(.008,.034,s*s);return (exp(-l*l/(w*w))*1.5+.30*exp(-l*l/(w*w*20.)))*s*s;}
void main(){
  vec3 d=normalize(vRay),c;
  if(d.y>=-.0006){c=sky(d,0.);if(uStarK>0.)c+=uStarC*seg(uEye,d,uStarA,uStarB)*uStarK;}
  else{float t=uEye.y/-d.y;vec3 P=uEye+d*t;vec2 g=slope(P.xz,t);vec3 n=normalize(vec3(-g.x,1.,-g.y)),r=reflect(d,n);r.y=abs(r.y);
    float fr=.42+.58*pow(1.-clamp(dot(-d,n),0.,1.),3.),far=smoothstep(26.,90.,t);
    vec3 s=sky(normalize(r),.10+.25*far);c=s*fr*vec3(.88,.98,1.02);
    if(uStarK>0.)c+=uStarC*(seg(P,normalize(r),uStarA,uStarB)*.6+seg(uEye,d,uStarA,uStarB))*uStarK;
    c+=vec3(.0003,.0013,.0019);c+=vec3(.05,.13,.16)*max(0.,dot(g,vec2(.25,-.95)))*.16*(1.-far);
    c=mix(c,sky(vec3(d.x,.002,d.z),1.),smoothstep(30.,130.,t));}
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.;}`;

// ---------- the person under the water ----------
export const BODY_VERT = `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const BODY_FRAG = `precision highp float;varying vec2 vUv;varying vec3 vW;uniform sampler2D uMap,uBump;uniform vec3 uEye,uCol;uniform vec2 uSize;uniform float uClear,uNext,uFront,uSee,uFlame,uTop,uLod;${NOISE}${WATER}
void main(){
  vec3 d=vW-uEye;vec3 P=uEye+d*(uEye.y/max(uEye.y-vW.y,.001));vec2 g=slope(P.xz,8.);float deep=-vW.y;
  vec2 uv=vUv+vec2(g.x,g.y*.6)*min(deep,1.4)*.15/uSize;uv.x+=sin(uTime*.55+vUv.y*4.2)*.0045+sin(uTime*.31+vUv.y*9.)*.002;
  float down=1.-vUv.y,front=smoothstep(uFront+.05,uFront-.16,down),k=mix(uClear,uNext,front),b=1.-k;
  float R=b*b*.034+b*.008,lod=uLod-.6+b*4.1;vec4 s=vec4(0.);
  for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(f)*R*vec2(uSize.y/uSize.x,1.);s+=texture2D(uMap,uv+o,lod);}
  s/=14.;if(s.a<.004)discard;vec3 al=s.rgb/s.a;
  vec3 n=texture2D(uBump,uv,uLod+b*5.2).rgb*2.-1.;n=normalize(n+vec3(0.,0.,.001));
  // its only light is its own flame, above the water
  vec3 L=vec3((.5-vUv.x)*uSize.x,uFlame-vW.y,.62);float l=length(L);L/=l;float dif=max(0.,dot(n,L)),fall=1./(1.+l*l*.16);
  float ca=vn(vUv*uSize*vec2(5.,2.6)+vec2(uTime*.35,uTime*.5)),cb=vn(vUv*uSize*vec2(5.6,3.)-vec2(uTime*.3,-uTime*.42));float net=pow(1.-abs(ca-cb),14.)*max(0.,n.y*.6+.4)*exp(-deep*.55);
  vec3 lit=al*(vec3(.17,.235,.27)*(1.+.5*n.y)+(uCol*.55+vec3(.62,.56,.50))*dif*fall*2.5+uCol*net*.6);
  float gr=dot(al,vec3(.3,.5,.2));vec3 ghost=mix(vec3(.030,.115,.150),uCol*.55,.45)*(.10+2.1*sqrt(gr))*(.30+1.5*dif)*(.35+1.2*fall)+al*(.05+.30*dif)*fall;
  float murk=clamp(b*.95+deep*.03,0.,1.);vec3 c=mix(lit,ghost,murk);
  float line=exp(-pow((down-uFront)*13.,2.))*step(.001,uNext-uClear+.0005)*step(uFront,1.15);c+=(uCol*.9+.25)*line*(.25+dif)*1.5;
  float a=mix(s.a,s.a*s.a*(3.-2.*s.a),min(1.,b*1.6))*uSee*mix(.88,.97,k);a*=mix(smoothstep(1.04,.40,down),1.,k);c*=mix(vec3(1.),vec3(.42,.60,.70),smoothstep(.25,1.1,down)*.75);
  gl_FragColor=vec4(c,a);
  #include <colorspace_fragment>
}`;

// ---------- its light on the water ----------
export const POOL_VERT = `varying vec2 vP;varying vec3 vW;uniform float uR;void main(){vP=position.xz;vec4 w=modelMatrix*vec4(position*uR,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const POOL_FRAG = `precision highp float;varying vec2 vP;varying vec3 vW;uniform vec3 uCol;uniform float uOn,uSeed;${NOISE}${WATER}
void main(){vec2 g=slope(vW.xz,8.);vec2 p=vP+g*1.4;float r=length(p);if(r>1.)discard;float a=exp(-r*r*6.)*.17+exp(-r*r*70.)*.55;
  float w=0.;for(int i=0;i<2;i++){float t=fract(uTime*.115+uSeed+float(i)*.5),x=(r-t*.92)*26.;w+=exp(-x*x)*(1.-t)*smoothstep(0.,.12,t);}
  float gl=max(0.,-g.y*1.2+.012)*18.*exp(-r*r*5.);gl_FragColor=vec4(uCol*(a+w*.13+gl*.35)*uOn*(1.-smoothstep(.8,1.,r)),1.);}`;

// ---------- the flame and the face ----------
export const FLAME_VERT = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const FLAME_FRAG = `precision highp float;varying vec2 vUv;uniform sampler2D uFlame,uFace,uRamp;uniform float uRow,uTall,uLit,uHot,uDim,uGone,uTime,uSeed,uPop,uShown;uniform vec3 uCol;${NOISE}
vec3 toS(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(.41667))-.055,step(.0031308,c));}
vec3 ramp(float v){vec3 c=texture2D(uRamp,vec2(v*.96875+.015625,uRow)).rgb;return c;}
vec2 fl(vec2 p,float row){p=clamp(p,.002,.998);vec2 a=vec2(p.x*.5,(p.y+row)*.5);return vec2(texture2D(uFlame,a).r,texture2D(uFlame,a+vec2(.5,0.)).r);}
void main(){
  const vec2 C=vec2(.5,.408);vec2 q=vUv-C;float r=length(q),R=.25;float out1=smoothstep(R*1.02,R*1.75,r),up=smoothstep(-.12,.30,q.y);
  // it burns: the tongues are pulled about by air that rises, the more the further out they are
  float t=uTime*1.25+uSeed*9.;vec2 nq=vec2(vUv.x*5.2,vUv.y*3.6-t);vec2 n=vec2(vn(nq)-.5,vn(nq*1.27+9.)-.5)+.5*vec2(vn(nq*2.6+3.)-.5,vn(nq*2.4+21.)-.5);
  vec2 p=vUv+n*vec2(.075,.060)*out1*(.35+.75*up);
  vec2 A=fl(p,1.),B=fl(p,0.);vec2 f=mix(A,B,uTall);float breathe=.94+.06*sin(uTime*2.1+uSeed*20.);
  float born=smoothstep(0.,.35,uLit*1.65-r*.9-vn(vUv*9.-t)*.35);float al=f.y*born;
  vec3 c=vec3(0.);float a=0.;
  // inside the ring: dark water with a breath of its color, then the face
  float inside=smoothstep(R*1.03,R*.985,r);vec3 bg=mix(uCol*.10+vec3(.003,.010,.016),uCol*.42,exp(-pow(length(q-vec2(0.,.05))/.17,2.))*.62);c=bg;a=inside*uShown;
  vec2 fu=(q-vec2(0.,uPop))/(R*2.12)+.5;vec4 face=vec4(0.);if(all(greaterThan(fu,vec2(0.)))&&all(lessThan(fu,vec2(1.))))face=texture2D(uFace,fu,-.4);
  float edge=smoothstep(0.,.03,1.-fu.y);face.a*=edge*uShown;vec3 fc=face.rgb*(.94+.10*uHot);
  float shade=smoothstep(R*.55,R*1.05,r)*smoothstep(.10,-.22,q.y);fc=mix(fc,fc*mix(vec3(1.),uCol,.6)*.55,shade);
  c=mix(c,fc,face.a*inside);
  vec3 fire=ramp(clamp(f.x*(breathe+uHot*.35),0.,1.));fire*=1.05+uHot*.8;
  c=mix(c,fire,al);a=max(a,al);
  // whatever stands taller than the ring stands in front of it: a hat, horns, a bell
  float ang=abs(q.x)/max(q.y,.001),over=smoothstep(R*.80,R*.96,r)*smoothstep(1.05,.62,ang)*step(0.,q.y)*face.a;c=mix(c,fc,over);a=max(a,over);
  float halo=exp(-pow(max(0.,r-R*.98)/.085,2.))*.30*born*(1.-a);vec3 hc=toS(uCol)*halo*(.8+uHot);
  gl_FragColor=vec4((toS(c)*a+hc)*uDim,max(a,halo*.3))*uGone;}`;

// ---------- threads of light ----------
export const THREAD_VERT = `attribute vec3 next;attribute float side,s;varying float vS,vQ;uniform float uWide,uFlip,uAspect;void main(){vec3 a=position,b=next;a.y*=uFlip;b.y*=uFlip;vec4 p=projectionMatrix*viewMatrix*vec4(a,1.),q=projectionMatrix*viewMatrix*vec4(b,1.);
  vec2 d=normalize((q.xy/q.w-p.xy/p.w)*vec2(uAspect,1.)+1e-6);vec2 n=vec2(-d.y,d.x);p.xy+=n*side*uWide*vec2(1./uAspect,1.)*p.w*(.6+4./p.w*.4);vS=s;vQ=side;gl_Position=p;}`;
export const THREAD_FRAG = `precision highp float;varying float vS,vQ;uniform vec3 uA,uB;uniform float uTime,uGrow,uOn,uSee,uLen,uSeed,uKeep;float h(float p){p=fract(p*.1031);p*=p+33.33;return fract(p*(p+p));}
void main(){
  float e=smoothstep(0.,.05,vS)*smoothstep(1.,.95,vS),wob=(.16+.22*uOn)*e;float ph=vS*uLen*3.4-uTime*(.35+.9*uOn);
  float y1=vQ-sin(ph)*wob,y2=vQ+sin(ph)*wob,w=.030+.012*uOn;float a1=exp(-y1*y1/(w*w)),a2=exp(-y2*y2/(w*w));vec3 A=uA*.8+.2,B=uB*.8+.2;
  vec3 c=A*a1+B*a2+(mix(uA,uB,vS))*exp(-vQ*vQ*9.)*(.10+.22*uOn);
  // beads of light hang on it like dew on a web, and some of them travel
  float n=floor(uLen*3.),x=vS*n,i=floor(x),f=(fract(x)-.5)/n*uLen,r=.045+.04*h(i+uSeed);float bead=exp(-(f*f/(r*r)*1.+vQ*vQ/(.16*.16)))*step(.35,h(i*3.1+uSeed));c+=(mix(uA,uB,vS)*.35+.65)*bead*(.55+.45*sin(uTime*1.3+i*2.4));
  for(int k=0;k<3;k++){float q=fract(uTime*(.10+.10*uOn)+float(k)/3.+uSeed),z=(vS-(k==1?1.-q:q))*uLen;c+=(k==1?B:A)*exp(-z*z*22.)*exp(-vQ*vQ*16.)*(.5+.9*uOn)*sin(q*3.1416);}
  float tip=exp(-pow((vS-uGrow)*uLen*3.,2.))*step(uGrow,.999);c=c*step(vS,uGrow)+vec3(1.)*tip*exp(-vQ*vQ*6.)*1.6;
  c*=mix(1.,smoothstep(.72,.12,uKeep>0.?vS:1.-vS),abs(uKeep));gl_FragColor=vec4(c*uSee,1.);}`;

// ---------- sparks and drops ----------
export const DOT_VERT = `attribute float size,kind;attribute vec4 tint;varying vec4 vT;varying float vK;uniform float uScale;void main(){vT=tint;vK=kind;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(size*uScale/-p.z,220.);}`;
export const DOT_FRAG = `precision highp float;varying vec4 vT;varying float vK;uniform sampler2D uDrop;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;
  if(vK<.5){gl_FragColor=vec4(vT.rgb*vT.a*(exp(-r*18.)*1.6+exp(-r*4.)*.35)*(1.-r),0.);}
  else{ // a memory: the same drop as on the page
    vec4 m=texture2D(uDrop,vec2((p.x*.5)/.64+.5,.5-p.y*.5/.80));if(abs(p.x)>.64||abs(p.y)>.80)m=vec4(0.);float halo=exp(-r*4.5)*.5*(1.-r);gl_FragColor=vec4((m.rgb*m.a*1.12+vT.rgb*halo*(1.-m.a))*vT.a,m.a*vT.a);}
}`;
