// The glowing bay: small lights in the water wake up wherever it moves, so every wave that rolls in draws a green line.
// shore(x, z) = metres out from the beach (below 0 = land). Colors: js/data/land/*Bay.js. Writes finished screen colors.
import * as T from 'three';
import { noiseGLSL } from '../title/titleArt.js';
const col=h=>new T.Color(h).convertLinearToSRGB();
export function createBay(L,{shore,box,sky,size=1300,ripples=6}){
  const [x0,z0,x1,z1]=box,N=512,data=new Float32Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)data[j*N+i]=Math.max(-8,Math.min(90,shore(x0+(x1-x0)*(i+.5)/N,z0+(z1-z0)*(j+.5)/N)));
  const half=new Uint16Array(N*N);for(let i=0;i<half.length;i++)half[i]=T.DataUtils.toHalfFloat(data[i]);
  const map=new T.DataTexture(half,N,N,T.RedFormat,T.HalfFloatType);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const rings=Array.from({length:ripples},()=>new T.Vector4(0,0,-99,0));   // x, z, when, how strong
  const u={time:{value:0},map:{value:map},box:{value:new T.Vector4(x0,z0,x1-x0,z1-z0)},dome:{value:sky?.texture||null},moon:{value:sky?.moon||new T.Vector3(0,.3,1).normalize()},rings:{value:rings},
    speed:{value:L.waves},glowK:{value:L.glowK},sparks:{value:L.sparks},...Object.fromEntries(['deep','mid','shallow','glow','foam','moonlit','path'].map(k=>['c_'+k,{value:col(L[k])}]))};
  const m=new T.ShaderMaterial({uniforms:u,defines:{TF_TRUE:'',RINGS:ripples},
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float time,speed,glowK,sparks;uniform sampler2D map,dome;uniform vec4 box;uniform vec3 moon,c_deep,c_mid,c_shallow,c_glow,c_foam,c_moonlit,c_path;uniform vec4 rings[RINGS];varying vec3 vW;${noiseGLSL}
      vec2 domeUv(vec3 d){return vec2(atan(d.x,-d.z)/6.28318+.5,(asin(clamp(d.y,-1.,1.))+.1396)/1.7104);}
      // a net of light on the bottom: the distance to the nearest two of a few drifting points
      float net(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+37.));o=.5+.42*sin(time*.55+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
      const mat2 TURN=mat2(.80,.60,-.60,.80);float soft(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*vn(p);p=TURN*p*2.07+7.3;w*=.5;}return a/.9375;}
      void main(){vec2 p=vW.xz;vec3 toC=cameraPosition-vW;float dist=length(toC);vec3 v=toC/max(dist,1e-3);float fine=1.-smoothstep(30.,130.,dist),far=smoothstep(40.,260.,dist);
        vec2 b=(p-box.xy)/box.zw;float sd=texture2D(map,clamp(b,.002,.998)).r;sd+=max(0.,max(max(-b.x,b.x-1.)*box.z,max(-b.y,b.y-1.)*box.w));
        float w1=vn(p*.11+vec2(time*.05,-time*.07)),w2=vn(p*.37+vec2(-time*.11,time*.09)),w3=soft(TURN*p*1.1+vec2(time*.24,time*.17));
        float s=sd+(w1-.5)*5.+(w2-.5)*1.5;
        // the water itself
        vec3 c=mix(c_shallow,c_mid,smoothstep(.5,13.,s));c=mix(c,c_deep,smoothstep(9.,46.,s));c*=.86+.26*w2;
        float n1=net(p*.55+vec2(w2,w3)*1.3),light=smoothstep(.16,.0,n1)*fine;c+=c_glow*light*.13*smoothstep(14.,1.,s);
        // sky, stars and the red moon in it
        vec2 sl=vec2(w2-.5+(w3-.5)*.5*fine,(w1-.5)*.7+(w3-.5)*.6*fine)*mix(.30,.07,far);vec3 r=reflect(-v,normalize(vec3(sl.x,1.,sl.y)));r.y=abs(r.y)+.004;
        float fr=.06+.94*pow(1.-max(v.y,0.),4.);c=mix(c,texture2D(dome,domeUv(normalize(r))).rgb,clamp(fr,0.,1.)*.86);
        float az=dot(normalize(vec2(-v.x,-v.z)+1e-4),normalize(moon.xz)),run=smoothstep(.955,1.,az)*smoothstep(.95,.35,v.y);
        float br=vn(vec2(p.x*.9+time*.2,p.y*2.3-time*.5))*.6+vn(vec2(p.x*2.6-time*.3,p.y*5.1+time*.7))*.4;br=mix(br,.55+(br-.5)*.3,far);
        c+=mix(c_moonlit,c_path,run)*smoothstep(mix(.80,.44,run),mix(.90,.62,run),br)*run*.95+c_moonlit*run*.16;
        {vec2 q=vec2(p.x*1.3+time*.08+w2*2.,p.y*6.5-time*.5);float g1=soft(q);c=mix(c,mix(c_moonlit,c_path,smoothstep(.62,.78,g1)),smoothstep(.60,.72,g1)*smoothstep(.42,.62,w1)*fine*.50*smoothstep(4.,14.,s));}   // the moon's red, broken on the ripples
        // the lines of light that roll in, thick and slow, tearing into lace near the beach
        vec2 lp=p+vec2(soft(p*.8+time*.06),soft(p*.8+9.-time*.05))*1.5;float cell=net(lp*1.05),cell2=net(lp*2.3+4.);float lace=clamp(smoothstep(.22,.02,cell)*.75+smoothstep(.20,.02,cell2)*.45+(soft(p*1.9)-.5)*.5,0.,1.),G=0.,F=0.;
        for(int k=0;k<3;k++){float phase=fract(time*speed*.42+float(k)/3.),at=mix(21.,-.6,phase),q=s-at;                 // one line on its way to the sand
          float on=smoothstep(0.,.18,phase)*smoothstep(1.,.93,phase);float crest=exp(-q*q/(.10+.22*phase)),tail=smoothstep(4.6*phase+1.2,0.,q)*step(0.,q);
          G+=on*(crest*(.42+.60*lace)+tail*tail*lace*.46);F+=on*crest*(.25+.75*lace)*smoothstep(.35,1.,phase);}
        float edge=smoothstep(.95,.0,sd+(w2-.5)*.8+.25*sin(time*.6+p.x*.2));edge*=smoothstep(-2.,-.6,sd);G+=edge*(.35+.5*lace);F+=edge*(.3+.7*lace);
        for(int i=0;i<RINGS;i++){vec4 o=rings[i];float age=time-o.z;if(age>0.&&age<2.6){float d=length(p-o.xy),q=d-age*2.1;G+=o.w*exp(-q*q*9.)*(1.-age/2.6)*1.3+o.w*exp(-d*d*1.6)*max(0.,1.-age*1.6);}}
        float glowing=clamp(G,0.,1.6)*glowK;c=mix(c,c*vec3(.55,1.,.80),clamp(glowing,0.,.8));c+=c_glow*glowing*mix(.56,.62,far);c=mix(c,c_foam,clamp(F,0.,1.)*.46);
        // sleeping sparks that blink awake
        vec2 g=p*1.25,id=floor(g);float rr=h21(id+3.);float spark=smoothstep(.17,.0,length(fract(g)-.5-.3*(vec2(h21(id+1.),h21(id+2.))-.5)))*step(.80,rr)*pow(max(sin(time*(.4+rr*.9)+rr*60.),0.),6.);
        c+=c_glow*spark*fine*sparks*smoothstep(40.,4.,s)*1.2;
        c=mix(c,texture2D(dome,domeUv(normalize(vec3(-v.x,.012,-v.z)))).rgb,smoothstep(230.,620.,dist)*.9);
        gl_FragColor=vec4(clamp(c,0.,3.),1.);}`});
  const g=new T.PlaneGeometry(size,size).rotateX(-Math.PI/2).translate((x0+x1)/2,L.level,z0+size*.42);
  const root=new T.Mesh(g,m);root.frustumCulled=false;root.name='landBay';root.renderOrder=-10;let next=0;
  return {root,uniforms:u,update(t){u.time.value=t;},touch(x,z,k=1){rings[next].set(x,z,u.time.value,k);next=(next+1)%ripples;}};
}
