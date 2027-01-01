// WATER MENUS, what the graphics card does. Two programs:
//   RINGS  the slope of the water, from everything that was dropped in. Small (a third of the window) and read smoothly, so many rings cost next to nothing
//   WATER  the screen: 0 nothing (the game shows through), 1 the title with its shore, 2 water seen from above. `turn` lets B spread over A from where he pressed
// Pixels count from the top left, in css pixels, like the mouse.
export const DROPS = 24;
export const VERTEX = `in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; precision highp int;
uniform vec2 R; uniform float D,T,L; uniform vec4 turn; uniform int A,B; uniform float shore; out vec4 o;
vec2 h2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
float h1(vec2 p){return h2(p).x;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
int which(vec2 c,out float e){ e=-1e5; if(turn.w<.5) return B; float r=length(c-turn.xy)+(noise(c/L*5.)-.5)*L*.05; e=turn.z-r; return e>0.?B:A; }
`;
export const RINGS = HEAD + `
uniform vec4 drop[${DROPS}]; uniform int many;          // x, y, age in seconds, power
void main(){ vec2 c=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D); float e; int s=which(c,e);
 float y0=shore*R.y, d=clamp((c.y-y0)/(R.y-y0),0.,1.); bool t=s==1;
 vec2 sq=t?vec2(1.,mix(3.4,1.9,d)):vec2(1.); float size=L*(t?.021:.028), speed=L*(t?.2:.27); vec2 g=vec2(0.);
 for(int i=0;i<${DROPS};i++){ if(i>=many) break; vec4 q=drop[i]; vec2 v=(c-q.xy)*sq; float r=length(v)+.001,f=r-q.z*speed,w=size*(1.+q.z*.9); if(f>w*2.6||f<-w*6.) continue;
  float env=exp(-f*f/(w*w)*(f>0.?1.:.16))*exp(-q.z*1.15)*smoothstep(4.5,3.,q.z); g+=v/r*cos(f/size*2.5)*env*q.w/(1.+r/L*1.3); }
 o=vec4(g,0.,1.); }`;
// the last picture of the game for a land without one of its own, a little lighter: water under an open sky
export const COPY = `precision highp float; uniform sampler2D map; uniform float lift; out vec4 o; void main(){ vec3 c=texture(map,gl_FragCoord.xy/vec2(1024.,576.)).rgb; o=vec4(c*(1.+.18*lift),1.); }`;
export const WATER = HEAD + `
uniform sampler2D pTitle,pLand,rings; uniform vec2 titleSize,landSize; uniform float keep,shade,upside; uniform vec3 deepA,deepB;
vec2 slope(vec2 c){ return texture(rings,vec2(c.x,R.y-c.y)/R).xy; }
vec3 title(vec2 c){ float y0=shore*R.y, sh=y0+(fbm(vec2(c.x/L*3.,2.))-.5)*L*.035;
 float s=max(R.x/titleSize.x,y0/titleSize.y); vec2 off=vec2((R.x/s-titleSize.x)*keep,titleSize.y-y0/s);          // the picture ends at the water and covers everything above it
 #define PIC(q) vec2(((q).x/s-off.x)/titleSize.x,((q).y/s+off.y)/titleSize.y)
 if(c.y<sh){ vec3 a=texture(pTitle,PIC(c)).rgb; a=mix(a,a*vec3(.93,.97,1.06),.3); return a*mix(.72,1.,smoothstep(0.,L*.03,sh-c.y)); }
 float d=max((c.y-y0)/(R.y-y0),0.); vec2 g=slope(c)*1.15;
 float z=1./(d+.12); vec2 q=vec2((c.x-R.x*.5)/L*z*1.5,z*5.);
 vec2 w=vec2(noise(q*vec2(2.,1.6)+vec2(T*.22,T*.55))-.5,noise(q*vec2(1.3,2.6)-vec2(T*.15,-T*.4)+7.)-.5), n=w*.42+g;
 vec2 m=vec2(c.x+n.x*L*.07,2.*y0-c.y+n.y*L*.13); m.y=min(m.y,y0-2.);
 vec3 rf=textureLod(pTitle,clamp(PIC(vec2(m.x,y0-(y0-m.y)*.82)),.002,.998),.8+d*2.2+log2(titleSize.x/1800.)).rgb;
 vec3 deep=mix(vec3(.06,.55,.66),vec3(.02,.27,.47),smoothstep(0.,1.,d)), a=mix(rf,deep,mix(.16,.62,smoothstep(0.,.9,d)));
 float up=dot(n,normalize(vec2(-.35,-1.))); a+=vec3(.75,.95,1.)*pow(max(up*1.5,0.),2.)*.62; a-=vec3(.10,.10,.07)*max(-up*1.6,0.);
 float foam=smoothstep(L*.016,0.,c.y-sh-L*.005*sin(T*.9+c.x/L*9.)); return mix(a,vec3(.93,1.,.98),foam*.75); }
vec3 water(vec2 c){ vec2 p=c/L, g=slope(c)*1.25;
 vec2 w=vec2(fbm(p*2.1+vec2(T*.05,T*.03))-.47,fbm(p*2.1+vec2(4.-T*.04,T*.045))-.47), n=w*.55+g;
 // we look down: the land stands on its head in it
 float s=max(R.x/landSize.x,R.y/landSize.y); vec2 q=vec2((c.x+(landSize.x*s-R.x)*.5)/s/landSize.x,1.-(c.y+(landSize.y*s-R.y)*.15)/s/landSize.y)+n*vec2(.031,.10)*vec2(1.,.436/1.4*landSize.x/landSize.y); q=clamp(q,.003,.997); q.y=mix(q.y,1.-q.y,upside);
 float b=log2(max(landSize.x/1400.,.25)); vec3 rf=mix(textureLod(pLand,q,1.1+b).rgb,textureLod(pLand,q,3.5+b).rgb,.25);
 rf=mix(vec3(dot(rf,vec3(.3,.6,.1))),rf,1.26); float depth=fbm(p*1.3+3.+w);
 vec3 a=mix(pow(max(rf,0.),vec3(1.28))*vec3(.95,.99,1.05),mix(deepA,deepB,depth),.25);
 float ca=abs(noise(p*6.+w*2.+T*.12)-noise(p*6.+5.3-w*2.-T*.1)); a+=vec3(.35,.5,.42)*pow(1.-ca,6.)*.06;          // light on the bottom, soft and slow
 float up=dot(n,normalize(vec2(-.6,-1.))); a+=vec3(.85,1.,1.)*pow(max(up*1.35,0.),2.)*.7; a-=vec3(.16,.13,.08)*max(-up*1.5,0.);
 return mix(a,deepA*vec3(.5,.72,.64),smoothstep(shade+.35,shade-.4,c.x/R.x)*.47); }          // darker where the words stand
void main(){ vec2 c=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D); float e; int s=which(c,e); float rim=turn.w>.5?exp(-abs(e)/L*22.):0.;
 if(s==0){ float k=rim*rim*.7; o=vec4(vec3(.62,.86,.9)*k,k*.6); return; }          // premultiplied: a bright edge runs ahead over the game
 vec3 a=s==1?title(c):water(c); a+=rim*rim*vec3(.55,.8,.85)*.62; a+=(h1(gl_FragCoord.xy)-.5)/255.; o=vec4(a,1.); }`;
