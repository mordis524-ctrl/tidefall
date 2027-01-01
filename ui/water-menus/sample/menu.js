// Evershore menu sample. One menu, several looks: a look is only a scene in the shader plus the little bits that float on it.
// Every touch is a "drop" {x, y, t, power}. Water turns a drop into rings, the volcano turns it into heat in the cracks.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = 28, SCENE = { title: 0, water: 1, fire: 2 };
const cv = $('#gl'), bits = $('#bits'), ctx = bits.getContext('2d');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let W = 1, H = 1, dpr = 1, drops = [], look = 'water', page = 'title', from = 'title', sel = null;
let scene = 0, old = 0, turn = { x: 0, y: 0, t: -99 };
const now = () => performance.now() / 1000;

// ---------- the shader ----------
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;
uniform vec2 R;      // size in css pixels
uniform float D;     // device pixels per css pixel
uniform float T,L;   // time, length of the short side
out vec4 o;
vec2 h2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
float h1(vec2 p){return h2(p).x;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
// the cracks of the glass never change, so they are drawn once into a picture: r = distance to a big crack, g = to a small one, ba = which piece this is
const CRACK = HEAD + `
vec4 vor(vec2 x){vec2 n=floor(x),f=fract(x),mg,mr,id;float md=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),c=g+.12+.76*h2(n+g)-f;float d=dot(c,c);if(d<md){md=d;mr=c;mg=g;id=n+g;}}
 md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),c=g+.12+.76*h2(n+g)-f;if(dot(mr-c,mr-c)>1e-5)md=min(md,dot(.5*(mr+c),normalize(c-mr)));}
 return vec4(md,0,id);}
void main(){vec2 p=gl_FragCoord.xy/D/L;vec2 w=p+.035*(vec2(fbm(p*5.),fbm(p*5.+9.))-.5)+.007*(vec2(noise(p*22.),noise(p*22.+5.))-.5);
 vec4 a=vor(w*4.7+3.),b=vor(w*12.+21.);o=vec4(sqrt(clamp(a.x,0.,1.)),sqrt(clamp(b.x,0.,1.)),h2(a.zw));}`;
const MAIN = HEAD + `
uniform sampler2D pTitle,pSky,pFire,crack;
uniform vec4 drop[${N}];          // x, y (css pixels from the top left), age, power
uniform vec4 turn;                // where the change starts, how far its edge is, 1 = running
uniform int A,B;                  // the old scene, the new one
uniform float line;               // title: where the water starts, 0 top to 1 bottom
uniform vec2 hot;                 // the chosen word
const float TA=1800./1000.,SA=1400./436.,FA=1200./900.;

// rings: the slope of the water at p. k squeezes up and down for water seen from the side
vec2 rings(vec2 p,vec2 sq,float size,float speed){vec2 g=vec2(0);
 for(int i=0;i<${N};i++){vec4 d=drop[i];if(d.w<=0.||d.z>4.5)continue;vec2 v=(p-d.xy)*sq;float r=length(v)+.001,f=r-d.z*speed;
  float w=size*(1.+d.z*.9);if(f>w*2.6||f<-w*6.)continue;
  float env=exp(-f*f/(w*w)*(f>0.?1.:.16))*exp(-d.z*1.15)*smoothstep(4.5,3.,d.z);
  g+=v/r*cos(f/size*2.5)*env*d.w/(1.+r/L*1.3);}
 return g;}

vec3 title(vec2 c){vec2 u=c/R;float y0=line*R.y;
 float sh=y0+(fbm(vec2(c.x/L*3.,2.))-.5)*L*.035;
 float s=max(R.x/1800.,y0/1000.);           // the picture ends at the water and covers everything above it
 vec2 off=vec2((R.x/s-1800.)*.545,1000.-y0/s);
 #define PIC(q) vec2(((q).x/s-(R.x/s-1800.)*.545)/1800.,((q).y/s+off.y)/1000.)
 if(c.y<sh){vec3 a=texture(pTitle,PIC(c)).rgb;a=mix(a,a*vec3(.93,.97,1.06),.3);
  return a*mix(.72,1.,smoothstep(0.,L*.03,sh-c.y));}
 float d=(c.y-y0)/(R.y-y0);d=max(d,0.);
 float sq=mix(3.4,1.9,d);                  // rings lie flat on the water
 vec2 g=rings(c,vec2(1,sq),L*.021,L*.2)*1.15;
 float z=1./(d+.12);vec2 q=vec2((c.x-R.x*.5)/L*z*1.5,z*5.);
 vec2 w=vec2(noise(q*vec2(2.,1.6)+vec2(T*.22,T*.55))-.5,noise(q*vec2(1.3,2.6)-vec2(T*.15,-T*.4)+7.)-.5);
 vec2 n=w*.42+g;
 vec2 m=vec2(c.x+n.x*L*.07,2.*y0-c.y*1.0+n.y*L*.13);m.y=min(m.y,y0-2.);
 float blur=.8+d*2.2;
 vec2 pu=PIC(vec2(m.x,y0-(y0-m.y)*.82));
 vec3 rf=textureLod(pTitle,clamp(pu,.002,.998),blur).rgb;
 vec3 deep=mix(vec3(.06,.55,.66),vec3(.02,.27,.47),smoothstep(0.,1.,d));
 vec3 a=mix(rf,deep,mix(.16,.62,smoothstep(0.,.9,d)));
 float up=dot(n,normalize(vec2(-.35,-1.)));
 a+=vec3(.75,.95,1.)*pow(max(up*1.5,0.),2.)*.62;a-=vec3(.10,.10,.07)*max(-up*1.6,0.);
 float foam=smoothstep(L*.016,0.,c.y-sh-L*.005*sin(T*.9+c.x/L*9.));a=mix(a,vec3(.93,1.,.98),foam*.75);
 return a;}

vec3 water(vec2 c){vec2 p=c/L;
 vec2 g=rings(c,vec2(1),L*.028,L*.27)*1.25;
 vec2 w=vec2(fbm(p*2.1+vec2(T*.05,T*.03))-.47,fbm(p*2.1+vec2(4.-T*.04,T*.045))-.47);
 vec2 n=w*.55+g;
 // we look down: sky and dandelions stand on their heads in it
 vec3 rf;
 if(R.x>R.y){float s=max(R.x/1400.,R.y/436.);vec2 q=vec2((c.x+(1400.*s-R.x)*.33)/s/1400.,1.-c.y/s/436.)+n*vec2(.031,.10);q=clamp(q,.003,.997);
  rf=mix(textureLod(pSky,q,1.1).rgb,textureLod(pSky,q,3.5).rgb,.25);}
 else{float s=R.y/1000.;vec2 q=vec2((c.x+(1800.*s-R.x)*.545)/s/1800.,.985-c.y/s/1000.)+n*vec2(.030,.054);q=clamp(q,.003,.997);
  rf=mix(textureLod(pTitle,q,1.).rgb,textureLod(pTitle,q,3.5).rgb,.25);}
 rf=mix(vec3(dot(rf,vec3(.3,.6,.1))),rf,1.25);
 float depth=fbm(p*1.3+3.+w);
 vec3 deep=mix(vec3(.02,.34,.66),vec3(.06,.60,.84),depth);
 vec3 a=mix(pow(max(rf,0.),vec3(1.5))*vec3(.94,.98,1.06),deep,.33);
 // light on the bottom, soft and slow
 float ca=abs(noise(p*6.+w*2.+T*.12)-noise(p*6.+5.3-w*2.-T*.1));a+=vec3(.35,.5,.42)*pow(1.-ca,9.)*.13;
 float up=dot(n,normalize(vec2(-.6,-1.)));
 a+=vec3(.85,1.,1.)*pow(max(up*1.35,0.),2.)*.7;a-=vec3(.16,.13,.08)*max(-up*1.5,0.);
 float side=R.x>R.y?smoothstep(.75,.0,c.x/R.x):.75;a=mix(a,vec3(.01,.24,.42),side*.42);
 return a;}

vec3 fire(vec2 c){vec2 p=c/L;vec2 cu=vec2(c.x,R.y-c.y)/R;vec4 k=texture(crack,cu);
 float big=k.r*k.r,fin=k.g*k.g;vec2 id=k.ba-.5;
 // heat: every touch runs outward along the cracks, then cools
 float heat=0.,flash=0.;
 for(int i=0;i<${N};i++){vec4 d=drop[i];if(d.w<=0.||d.z>5.)continue;float r=length(c-d.xy)/L;
  float reach=.05+.30*(1.-exp(-d.z*3.2))*min(d.w,1.6);float e=reach-r+id.x*.07;
  heat+=smoothstep(-.02,.09,e)*exp(-d.z*.95)*d.w;flash+=exp(-abs(e)*26.)*exp(-d.z*2.6)*d.w;}
 float word=exp(-pow(length((c-hot)*vec2(.34,1.))/L/.085,2.));heat+=word*(.62+.1*sin(T*1.7));
 heat=min(heat,1.9);
 // every piece of glass is tilted a little, so each mirrors the fire fall from another side
 float s=max(R.x/1200.,R.y/900.);vec2 q=vec2((c.x+(1200.*s-R.x)*.62)/s/1200.,c.y/s/900.);
 q+=id*vec2(.20,.16)*(1.+heat*.12);q.x+=.006*sin(p.y*40.+id.x*20.);
 vec3 rf=textureLod(pFire,clamp(q,.003,.997),1.6).rgb;rf=mix(rf,vec3(.42,.20,.46)*(.35+.65*rf.b),smoothstep(.12,.4,rf.b-rf.r));
 float lum=dot(rf,vec3(.3,.5,.2));
 vec3 glass=mix(vec3(.050,.032,.075),vec3(.115,.070,.155),.5+id.y);
 vec3 a=glass+rf*rf*vec3(.36,.24,.34)*(.75+id.x*.8)+vec3(1.,.42,.1)*pow(max(rf.r-rf.b,0.),2.)*.55;
 float facet=dot(normalize(vec2(id.x,id.y)+.001),normalize(vec2(-.5,-1.)));a*=.9+.24*facet;
 a+=vec3(.55,.48,.72)*smoothstep(.055,.012,big)*max(facet,0.)*.22;          // cut edges catch the light
 a*=smoothstep(0.,.022,big)*.75+.25;
 // the glow
 float base=.10+.08*sin(T*.6+id.y*9.+p.x*3.);
 float hb=max(heat,base*.75);
 float core=smoothstep(.030*min(hb,1.2)+.004,0.,big)*smoothstep(.02,.35,hb);
 float core2=smoothstep(.040,0.,fin)*smoothstep(.45,1.2,heat)*.85;
 float halo=exp(-big*(20.-7.*min(heat,1.4)))*hb*hb;
 vec3 hotc=mix(vec3(1.,.20,.03),vec3(1.,.86,.42),clamp(heat*.75,0.,1.));
 a+=vec3(1.,.27,.05)*halo*.52;a+=vec3(1.,.25,.06)*word*(.16+.04*sin(T*1.7));a+=vec3(1.,.5,.15)*flash*exp(-big*16.)*.5;
 a=mix(a,hotc*1.15,clamp(core,0.,1.));a=mix(a,vec3(1.,.50,.12),clamp(core2,0.,1.)*.8);
 float side=R.x>R.y?smoothstep(.8,.1,c.x/R.x):.7;a*=1.-.18*side;
 return a;}

vec3 pick(int s,vec2 c){return s==0?title(c):s==1?water(c):fire(c);}
void main(){vec2 c=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D);
 int s=B;float rim=0.;
 if(turn.w>.5){float r=length(c-turn.xy);
  if(B==2||A==2){vec4 k=texture(crack,vec2(c.x,R.y-c.y)/R);r+=(k.b-.5)*L*.34;}else r+=(noise(c/L*5.)-.5)*L*.05;
  float e=turn.z-r;s=e>0.?B:A;rim=exp(-abs(e)/L*(B==2?34.:22.));}
 vec3 a=pick(s,c);
 a+=rim*(B==2?vec3(1.,.45,.1):vec3(.55,.8,.85))*.75;
 a+=(h1(gl_FragCoord.xy)-.5)/255.;o=vec4(a,1);}`;

// ---------- pictures and programs ----------
let P, Q, buf, crackTex, fb, loc = {}, ready = false;
const build = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
const U = (p, n) => (loc[n + (p === Q ? '2' : '')] ??= gl.getUniformLocation(p, n));
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function start() {
  const imgs = await Promise.all([PICS.title, PICS.sky, PICS.fire].map(load));
  P = build(MAIN); Q = build(CRACK);
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  imgs.forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.MIRRORED_REPEAT); });
  gl.activeTexture(gl.TEXTURE3); crackTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, crackTex); fb = gl.createFramebuffer();
  ready = true; size(); $$('.screen.on').forEach(() => choose(first(), false)); requestAnimationFrame(frame);
}
function size() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const d2 = Math.min(devicePixelRatio || 1, 2); bits.width = W * d2; bits.height = H * d2; ctx.setTransform(d2, 0, 0, d2, 0, 0);
  if (ready) { gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, crackTex, 0); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(Q); gl.uniform2f(U(Q, 'R'), W, H); gl.uniform1f(U(Q, 'D'), dpr); gl.uniform1f(U(Q, 'L'), short()); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  seeds = Array.from({ length: 8 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, a: Math.random() * 6.3, va: 0, s: .75 + Math.random() * .6 }));
}
const short = () => Math.max(Math.min(W, H), 340);

// ---------- what floats on top: dandelion seeds on the water, sparks over the fire ----------
let box = null;             // where the words are: nothing floats there
let seeds = [], sparks = [], last = now();
function drop(x, y, power = 1) {
  drops.push({ x, y, t: now(), power }); if (drops.length > N) drops.shift();
  if (scene === 2) for (let i = 0; i < 5 * power; i++) sparks.push({ x: x + (Math.random() - .5) * 46, y: y + (Math.random() - .5) * 16, vx: (Math.random() - .5) * 46, vy: -30 - Math.random() * 95, t: 0, l: .7 + Math.random() * 1.1, s: .8 + Math.random() * 1.7 });
  if (sparks.length > 130) sparks.splice(0, sparks.length - 130);
}
function drawBits(t, dt, show) {
  ctx.clearRect(0, 0, W, H); const L = short();
  if (scene === 1 && show > 0) { ctx.globalAlpha = show; ctx.lineCap = 'round';
    for (const s of seeds) {
      for (const d of drops) { const a = t - d.t, dx = s.x - d.x, dy = s.y - d.y, r = Math.hypot(dx, dy) + 1, f = r - a * L * .27; if (a < 3 && Math.abs(f) < L * .05) { const k = d.power * Math.exp(-a * 1.1) * 190 * dt / (1 + r / L); s.vx += dx / r * k; s.vy += dy / r * k; s.va += k * .012 * (dx > 0 ? 1 : -1); } }
      if (!calm) { s.vx += Math.sin(t * .3 + s.s * 9) * 2 * dt; s.vy += Math.cos(t * .23 + s.s * 7) * 2 * dt; } if (box && s.x > box[0] - 20 && s.x < box[2] && s.y > box[1] - 24 && s.y < box[3]) { if (box[2] - s.x < box[3] - s.y) s.vx += 40 * dt; else s.vy += 40 * dt; } const q = Math.exp(-dt * .9); s.vx *= q; s.vy *= q; s.va *= q; s.x = (s.x + s.vx * dt + W + 80) % (W + 40) - 40; s.y = (s.y + s.vy * dt + H + 80) % (H + 40) - 40; s.a += (s.va + (calm ? 0 : .05)) * dt;
      const z = s.s * L * .034; ctx.save(); ctx.translate(s.x, s.y); ctx.fillStyle = '#02395433'; ctx.beginPath(); ctx.ellipse(3, 6, z * .95, z * .8, 0, 0, 7); ctx.fill(); ctx.rotate(s.a);
      ctx.strokeStyle = '#ffffffd8'; ctx.lineWidth = 1.1; ctx.beginPath(); for (let i = 0; i < 17; i++) { const a = -2.75 + i * .344, e = z * (i % 2 ? .82 : 1); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a) * e * .5, Math.sin(a) * e * .62, Math.cos(a) * e, Math.sin(a) * e); } ctx.stroke();
      ctx.strokeStyle = '#f3e3bd'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, z * .72); ctx.stroke(); ctx.fillStyle = '#9a6b3c'; ctx.beginPath(); ctx.ellipse(0, z * .86, z * .07, z * .19, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = 1; }
  if (sparks.length) { ctx.globalCompositeOperation = 'lighter';
    for (const s of sparks) { s.t += dt; s.vx += Math.sin(s.t * 7 + s.s * 9) * 60 * dt; s.vy += 12 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const k = 1 - s.t / s.l; if (k <= 0) continue; ctx.fillStyle = `rgba(255,${90 + 130 * k | 0},${30 + 60 * k | 0},${k})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.s * (.5 + k * .7), 0, 7); ctx.fill(); }
    sparks = sparks.filter(s => s.t < s.l); ctx.globalCompositeOperation = 'source-over'; }
}

// ---------- one picture ----------
const data = new Float32Array(N * 4); let idle = 0, slow = 0, soft = 0;
function frame() {
  requestAnimationFrame(frame); const t = now(), dt = Math.min(t - last, .05); if (t - last > .034) slow++; else slow = Math.max(0, slow - .5); last = t;
  if (slow > 50 && !soft) { soft = 1; cv.width = Math.round(W * .75); cv.height = Math.round(H * .75); dpr = .75; sizeCrack(); }
  // one quiet ring under the chosen word, now and then
  if (!calm && sel && t - idle > 3.4) { idle = t; const [x, y] = mid(sel); if (scene !== 2) drop(x, y, .28); }
  data.fill(0); drops = drops.filter(d => t - d.t < 5); drops.forEach((d, i) => data.set([d.x, d.y, t - d.t, d.power], i * 4));
  const reach = (t - turn.t) * Math.hypot(W, H) * 1.15, on = reach < Math.hypot(W, H) * 1.35;
  gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P); gl.uniform2f(U(P, 'R'), W, H); gl.uniform1f(U(P, 'D'), dpr); gl.uniform1f(U(P, 'L'), short()); gl.uniform1f(U(P, 'T'), calm ? 3 : t % 3600);
  ['pTitle', 'pSky', 'pFire', 'crack'].forEach((n, i) => gl.uniform1i(U(P, n), i)); gl.uniform4fv(U(P, 'drop'), data); gl.uniform4f(U(P, 'turn'), turn.x, turn.y, reach, on ? 1 : 0); gl.uniform1i(U(P, 'A'), old); gl.uniform1i(U(P, 'B'), scene); gl.uniform1f(U(P, 'line'), W > H ? .7 : .57);
  const m = sel ? mid(sel) : [-999, -999]; gl.uniform2f(U(P, 'hot'), ...m); gl.drawArrays(gl.TRIANGLES, 0, 3);
  { const s = $('#' + page), a = s.querySelector('h1,h2').getBoundingClientRect(), b = s.querySelector('.rows')?.getBoundingClientRect() || s.querySelector('.list').getBoundingClientRect(); box = [a.left, a.top, Math.max(a.right, b.right) + 30, s.querySelector('.list').getBoundingClientRect().bottom + 16]; }
  drawBits(t, dt, on ? Math.min(1, Math.max(0, (t - turn.t - .35) * 2)) : 1);
}
function sizeCrack() { gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(Q); gl.uniform2f(U(Q, 'R'), W, H); gl.uniform1f(U(Q, 'D'), dpr); gl.uniform1f(U(Q, 'L'), short()); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

// ---------- the menu itself: the same for every look ----------
const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width * .46, r.top + r.height * .56]; };
const items = () => $$(`#${page} .list button, #${page} input`), first = () => $(`#${page} .list button`);
function choose(e, ring = true) { if (e === sel) return; sel?.classList.remove('sel'); sel = e; e?.classList.add('sel'); if (ring && e) { idle = now(); drop(...mid(e), .75); } }
function change(to, x, y) { if (to === scene) { drop(x, y, 1.5); return; } old = scene; scene = to; turn = { x, y, t: now() }; drop(x, y, 1.6); }
function go(to, x, y) {
  if (to === 'back') to = from; if (to === 'settings') from = page; page = to;
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === to)); $('#look').hidden = to === 'title'; document.body.classList.toggle('fire', to !== 'title' && look === 'fire');
  change(to === 'title' ? 0 : SCENE[look], x, y); choose(first(), false); idle = now() + .6;
}
function press(b, x, y) { choose(b, false); if (b.dataset.go) return go(b.dataset.go, x, y); if (b.id === 'pResume') { setLook(look === 'water' ? 'water' : 'fire', x, y); } drop(x, y, 1.6); setTimeout(() => drop(x, y, .8), 130); }
function setLook(l, x, y) { look = l; $('#lWater').setAttribute('aria-pressed', l === 'water'); $('#lFire').setAttribute('aria-pressed', l === 'fire'); document.body.classList.toggle('fire', l === 'fire'); change(SCENE[l], x, y); }

let drag = null, down = null;
const over = (x, y) => document.elementFromPoint(x, y)?.closest?.('.list button');
addEventListener('pointerdown', e => { if (e.target.closest('#look')) return; drag = down = { x: e.clientX, y: e.clientY }; if (e.target.matches('input')) return; const b = over(e.clientX, e.clientY); if (b) choose(b, false); drop(e.clientX, e.clientY, 1); });
addEventListener('pointermove', e => { const at = drag || (e.pointerType === 'mouse' ? (addEventListener.at ??= { x: e.clientX, y: e.clientY }) : null); if (!at) return;
  const b = over(e.clientX, e.clientY); if (b) choose(b, !drag); if (Math.hypot(e.clientX - at.x, e.clientY - at.y) > (drag ? 30 : 70)) { at.x = e.clientX; at.y = e.clientY; drop(e.clientX, e.clientY, drag ? .5 : .22); } });
addEventListener('pointerup', e => { const d = down; drag = down = null; if (!d || e.target.matches?.('input')) return; const b = over(e.clientX, e.clientY); if (b) press(b, e.clientX, e.clientY); });
addEventListener('pointercancel', () => drag = down = null);
addEventListener('click', e => { const b = e.target.closest?.('.list button'); if (b && e.detail === 0) press(b, ...mid(b)); });
$('#lWater').onclick = e => setLook('water', e.clientX || W, e.clientY || H); $('#lFire').onclick = e => setLook('fire', e.clientX || W, e.clientY || H);
addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (e.key === 'Escape' && page !== 'title') return go(page === 'settings' ? 'back' : 'title', W / 2, H / 2); if (!k || e.target.matches('input') && /Left|Right/.test(e.key)) return; e.preventDefault(); const l = items(), i = l.indexOf(document.activeElement.matches('input') ? document.activeElement : sel); const n = l[(i + k + l.length) % l.length]; n.focus({ preventScroll: true }); if (n.matches('button')) choose(n); else { choose(null); drop(...mid(n), .6); } });
addEventListener('focusin', e => { if (e.target.matches('.list button')) choose(e.target); });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', () => { soft = slow = 0; size(); });
$$('input').forEach(i => { const put = () => { i.style.setProperty('--p', i.value + '%'); i.parentNode.querySelector('span').textContent = i.value + '%'; }; put(); let lx = -99; i.oninput = () => { put(); const r = i.getBoundingClientRect(), x = r.left + 13 + (r.width - 26) * i.value / 100; if (Math.abs(x - lx) > 16) { lx = x; drop(x, r.top + r.height / 2, .55); } }; });
if (gl) start().catch(e => { console.error(e); document.body.style.background = `#1d6f97 url(${PICS.title}) center top/cover`; }); else document.body.style.background = `#1d6f97 url(${PICS.title}) center top/cover`;
window.sample = { drop, go, setLook };
}
