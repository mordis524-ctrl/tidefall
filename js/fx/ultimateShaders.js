// The painted surfaces of the ultimates: floor pictures, walls of light, the banner, the last lightning column, flower petals
// and the dark moment. Used only by js/fx/ultimates.js.
// Colors here are screen colors. rgb = light laid on top, alpha = how much of the floor below is covered.
export const GLOW = /* glsl */`
uniform float t, power; uniform vec3 mainC, hot, dark; uniform sampler2D ink;
// Zones with a painted look (js/data/zoneLooks.js) draw in screen colors; the others in plain light, turned into screen colors at the end.
vec4 show(vec4 c){ if (linearToOutputTexel(vec4(.5)).r > .6) return c; return vec4(pow(max(c.rgb, 0.), vec3(2.2)) * 1.25, 1. - pow(1. - clamp(c.a, 0., 1.), 2.2)); }
float ease3(float x){ x = 1. - clamp(x, 0., 1.); return 1. - x * x * x; }
float band(float x, float at, float w){ x = (x - at) / w; return exp(-x * x); }
`;
const plain = /* glsl */`varying vec2 q; varying float up; void main(){ q = uv; up = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

// ---------- floor pictures ----------
// p = meters from the middle, r = distance, k = r / R. cue and beat come from the drawing (0 to 1).
// kinds: 0 War Cry, 1 storm floor, 3 last strike, 4 eclipse, 5 meadow, 6 night sky and star mark, 7 grave
export const FLOOR = {
  vertex: /* glsl */`uniform float size; varying vec2 p; void main(){ p = position.xz * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * size, position.y, position.z * size, 1.); }`,
  fragment: /* glsl */`
  uniform sampler2D land; uniform int kind; uniform float R, size, life, cue, beat; uniform vec3 blood; varying vec2 p;
  vec3 tex(vec2 u){ return texture2D(ink, u).rgb; }
  vec2 turn(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  float cracks(vec2 u, float w){ vec3 b = tex(u); return 1. - smoothstep(w * .35, w, b.b + .09 * (b.g - .5)); }
  float h1(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
  float star5(vec2 v, float s){ float a = atan(v.x, -v.y), n = 6.28318 / 5.; a = abs(mod(a + n * .5, n) - n * .5); float l = length(v); vec2 e = l * vec2(cos(a), sin(a)); vec2 A = vec2(s, 0.), B = s * .42 * vec2(cos(n * .5), sin(n * .5)), d = B - A; return ((e.x - A.x) * d.y - (e.y - A.y) * d.x) / length(d); }
  void main(){
    float r = length(p), k = r / R, a = atan(p.x, p.y); if (r > size) discard;
    vec3 g = vec3(0.); float cover = 0.; vec3 low = dark;
    float wob = (tex(p * .03).r - .5), solid = smoothstep(.3, .75, texture2D(land, p / size * .5 + .5).r);   // solid = 1 on the floor, 0 over water and edges
    if (kind == 0) {                                     // WAR CRY: a golden shock, sun rays, cracks that glow and cool
      float front = cue * 1.02, d = (front - k) * R, gone = 1. - smoothstep(.28, .8, t);
      float veins = cracks(p * .047, .15), fine = cracks(p * .093 + .37, .13);
      float reach = smoothstep(front + .01, front - .1, k) * (1. - smoothstep(.55, 1., k + wob * .6)), cool = 1. - smoothstep(.7, life, t);
      float line = max(veins, fine * .55 * smoothstep(.7, .3, k)) * reach * solid;
      float rays = pow(.5 + .5 * cos(a * 14. + wob * 2.), 12.) * smoothstep(.1, .22, k) * smoothstep(front + .02, front - .25, k) * (1. - k);
      g += hot * band(d, .12, .2) * gone * 1.1 + mainC * smoothstep(0., .3, d) * exp(-d * .75) * gone * .75;
      g += mix(mainC * vec3(1., .5, .35), hot, exp(-t * 2.6)) * line * cool * 1.15 + mainC * rays * (1. - smoothstep(.25, 1.5, t)) * .7;
      float glowIn = reach * cool * exp(-k * 2.2) * .22; g += mainC * glowIn;
      cover = clamp((max(cracks(p * .047, .3), 0.) * reach * .62 * solid + smoothstep(.6, .0, d) * step(0., d) * .3 * gone) * cool, 0., .8);
    } else if (kind == 1) {                              // STORM: the ground under it goes dark, lightning crawls over it, scorched after
      float edge = 1. - smoothstep(.9, 1.02, k + wob * .16), out_ = 1. - smoothstep(life - 1., life, t);
      float jump = floor(t * 13.) * .37; vec2 u = turn(p, jump * .2) * .052 + vec2(jump, jump * 1.7);
      float crawl = cracks(u, .11) * solid * smoothstep(.35, .7, tex(p * .06 + jump).r + .1) * (.6 + beat * 1.2);
      float rim = band(k, .965 + wob * .05, .018) + .35 * band(k, .93, .05);
      float live = cue * (1. - smoothstep(life - 1.7, life - 1.2, t));
      g += (hot * crawl * edge * 1.1 + mainC * (rim * (.65 + .6 * beat) + .12 * edge + beat * .3 * edge * (1. - k * .5))) * live;
      cover = edge * cue * mix(.74, .5 * smoothstep(.25, .7, tex(p * .07).r + (.75 - k) * .4), 1. - live) * out_ * mix(.35, 1., solid);
    } else if (kind == 3) {                              // LAST STRIKE: a white hot star of cracks, a ring running out, violet embers
      float d = (cue * 1.05 - k) * R, v = cracks(p * .04 + .21, .2) * smoothstep(1.05, .1, k + wob * .5) * smoothstep(-.1, .3, d) * solid;
      float forks = pow(.5 + .5 * cos(a * 9. + tex(vec2(k * .5, .3)).r * 5.), 26.) * (1. - k) * smoothstep(0., .3, d);
      g += hot * band(d, .15, .22) * (1. - smoothstep(.15, .5, t)) * 1.1 + mix(mainC, hot, exp(-t * 5.)) * max(v, forks * exp(-t * 3.)) * (1. - smoothstep(.35, life, t)) * 1.3 + hot * exp(-r * 1.6) * exp(-t * 7.) * .7;
      cover = clamp((v * .7 + .5 * smoothstep(.5, .1, k + wob * .5)) * (1. - smoothstep(.5, life, t)), 0., .85) * step(0., d + .4) * solid;
    } else if (kind == 4) {                              // ECLIPSE: black floor, silver rim with a bright side, a few stars; red at the end
      float in_ = 1. - smoothstep(.95, .985, k), out_ = 1. - smoothstep(life - .55, life, t), open_ = smoothstep(cue * 1.03, cue * 1.03 - .08, k);
      float side = pow(.5 + .5 * cos(a - 2.5 - t * .5), 3.), rim = band(k, .965, .014) * (.35 + 1.3 * side) + band(k, .965, .06) * (.12 + .55 * side);
      vec2 c = floor(p * 2.6), f = fract(p * 2.6) - .5; float h = h1(c), tw = step(.86, h) * (.5 + .5 * sin(t * 7. + h * 60.)) * smoothstep(.16, .0, length(f + (h1(c + 3.) - .5) * .5));
      float veil = tex(turn(p, t * .5 + k * 1.4) * .045).r; vec3 edge_ = mix(hot, blood, clamp(beat * 1.6, 0., 1.));
      g += edge_ * rim * open_ * out_ + (mainC * tw * .9 + mainC * .16 * smoothstep(.45, .8, veil) * k) * in_ * out_ * open_ * (1. - beat) + blood * beat * in_ * (.05 + .62 * pow(k, 6.) + .3 * smoothstep(.5, .75, veil));
      cover = in_ * open_ * out_ * mix(.6, .93, solid);
    } else if (kind == 5) {                              // MEADOW: light runs out, small flowers open where it passed
      float d = (cue - k) * R, out_ = 1. - smoothstep(life - 1.1, life - .1, t), wave = band(d, .15, .3) * (1. - cue * .75), grass = solid * smoothstep(.0, .6, d) * (1. - smoothstep(.72, 1., k + wob * .7));
      vec2 q2 = turn(p, .4) * 1.15, c = floor(q2), f = fract(q2) - .5 - (vec2(h1(c), h1(c + 7.)) - .5) * .5; float h = h1(c + 13.), sz = (.2 + .13 * h) * ease3((d - .3) * .7), fa = atan(f.x, f.y) + h * 6., fl = length(f);
      float petals = 1. - smoothstep(-.02, .02, fl - sz * (.62 + .38 * abs(cos(fa * 2.5)))), eye = 1. - smoothstep(-.015, .015, fl - sz * .3), pick = solid * step(.36, h) * step(.01, sz) * step(k + wob * .4, .92);
      vec3 pet = h > .75 ? vec3(1., .93, .8) : h > .55 ? vec3(1., .62, .8) : vec3(.78, .66, 1.);
      float shade = .55 + .45 * smoothstep(.0, 1., fl / max(sz, .01));
      low = mix(mix(dark, mainC * .62, .35 + .75 * tex(p * .11).r), mix(pet * shade, vec3(1., .78, .3), eye), petals * pick);
      cover = max(grass * .74, petals * pick * .96) * out_; g += hot * wave * 1.1 + mainC * grass * .16 * out_ + (.1 * mainC + .2 * hot * exp(-r * .5)) * exp(-max(d, 0.) * .3) * step(0., d) * out_;
      float bud = (1. - step(.001, cue)) * smoothstep(.62, .1, k + wob * .5) * smoothstep(0., .4, t); g += mainC * bud * .4;
    } else if (kind == 6) {                              // NIGHT SKY over the area; then a star burned into the floor
      float in_ = 1. - smoothstep(.93, 1.01, k + wob * .1); vec2 c = floor(p * 2.2), f = fract(p * 2.2) - .5; float h = h1(c), tw = step(.72, h) * (.45 + .55 * sin(t * 6. + h * 70.)) * smoothstep(.13, .0, length(f + (h1(c + 3.) - .5) * .5));
      float rim = band(k, .955, .016) + .3 * band(k, .93, .05);
      g += (mainC * rim * .9 + hot * tw * in_ + vec3(.12, .16, .5) * in_ * tex(turn(p, t * .1) * .05).r * .5) * cue; cover = in_ * cue * mix(.4, .66, solid);
      if (beat > 0.) { float s5 = star5(turn(p, .2), R * .74 * ease3(beat * 5.)), wide = 1. - smoothstep(0., .5, s5), line = band(s5, -.16, .13), cool = 1. - smoothstep(.5, 1.6, beat), v = cracks(p * .055, .14) * (1. - smoothstep(.0, .3, s5));
        g += (hot * line * 1.1 + mix(mainC, hot, exp(-beat * 4.)) * (v * 1. + wide * .34 * exp(-beat * 1.4))) * cool; cover = max(cover, max(wide * .55, band(s5, .1, .12) * .5) * cool * solid); }
    } else {                                             // GRAVE: a rune ring, the ground torn open in green, fog
      float d = (cue * 1.03 - k) * R, out_ = 1. - smoothstep(life - 1., life, t), open_ = smoothstep(-.05, .4, d), v = solid * cracks(p * .05 + .11, .24) * open_ * (1. - smoothstep(.75, .98, k + wob * .4));
      float ang = (a + t * .22) * 16. / 6.28318, cell = floor(ang), fa = fract(ang) - .5, h = h1(vec2(cell, 4.)), rr = (k - .875) * R; vec2 e = vec2(fa * 6.28318 / 16. * r, rr);
      float mark = min(abs(e.x), abs(abs(e.x + e.y * (h - .5) * 1.6) - .13)); mark = min(mark, max(abs(e.y + (h - .5) * .3), abs(e.x) - .2)); float rune = (1. - smoothstep(.02, .055, mark)) * step(abs(e.y), .26) * step(abs(e.x), .24);
      float ring = band(k, .955, .009) + band(k, .795, .008) + rune * .9 + .25 * band(k, .875, .08);
      float fog = smoothstep(.4, .8, tex(turn(p, t * .35) * .05).r) * (1. - k * .6);
      g += (hot * ring * .8 * (.7 + .3 * sin(t * 6. + cell)) + mix(mainC, hot, .35 + .65 * exp(-t * 3.)) * v * 1.05 + mainC * fog * .3 * step(k, 1.)) * open_ * out_ + hot * band(d, .1, .2) * (1. - smoothstep(.2, .5, t));
      cover = clamp(max(cracks(p * .05 + .11, .42) * .85, .5) * open_ * (1. - smoothstep(.94, 1., k)) * out_ * mix(.4, 1., solid), 0., .9);
    }
    gl_FragColor = show(vec4((low * cover + g) * power, cover * power));
  }` };

// ---------- walls of light ----------
export const WALL = { vertex: /* glsl */`varying vec2 q; varying float up, near; void main(){ q = uv; up = position.y; vec4 v = modelViewMatrix * vec4(position, 1.), m = modelViewMatrix * vec4(0., position.y, 0., 1.); near = v.z - m.z; gl_Position = projectionMatrix * v; }`, fragment: /* glsl */`
  uniform float fade, flame; varying vec2 q; varying float up, near;
  void main(){
    float v = up, x = q.x; vec3 a = texture2D(ink, vec2(x * 7., v * .28 - t * (flame > .5 ? 1.1 : .5))).rgb, b = texture2D(ink, vec2(x * 16., v * .5 - t * 1.6)).rgb;
    float body, lip;
    if (flame > .5) { float n = a.r * .65 + b.r * .35, h = v * 1.25 + (.5 - n) * 1.5; body = 1. - smoothstep(.12, .78, h); lip = band(h, .42, .13) * .75 + exp(-v * 7.) * .6; }
    else { float s = .42 + .58 * smoothstep(.3, .75, a.g * .6 + b.g * .4); body = pow(1. - v, 1.7) * s * .72; lip = exp(-v * 13.) * 1.05 + band(v, .5 * a.r + .2, .035) * .2 * (1. - v); }
    float see = mix(1., .3, smoothstep(-.6, 1.6, near));   // the side toward the camera stays thin, so nothing hides behind it
    vec3 c = mainC * body + hot * lip; gl_FragColor = show(vec4(c * fade * see, clamp(body * .34, 0., 1.) * fade * see));
  }` };
export const COLUMN = { vertex: /* glsl */`varying vec2 q; varying float up, side; void main(){ q = uv; up = position.y; vec3 n = normalize(normalMatrix * vec3(position.x, 0., position.z)); side = 1. - abs(n.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`, fragment: /* glsl */`
  uniform float fade; varying vec2 q; varying float up, side;
  void main(){ float x = abs(fract(q.x * 2.) - .5) * 2.; vec3 a = texture2D(ink, vec2(q.x * 3., up * .7 + t * 5.)).rgb;
    float edge = smoothstep(.28, .75, a.g + .25 * (1. - up)); float core = 1. - smoothstep(.1, .75, side); vec3 c = mix(mainC, hot, clamp(core * .8 + edge * .5, 0., 1.)) * (.55 + .45 * core); gl_FragColor = show(vec4(c * fade, .88 * fade)); }` };

// ---------- the banner of light ----------
export const BANNER = {
  vertex: /* glsl */`uniform vec2 span; uniform float t, up, gone; varying vec2 q; varying float fold;
  void main(){ q = uv; float hang = (1. - q.y); vec3 v = vec3(position.x * span.x, (q.y * span.y) * up + .1 + gone * 1.1, 0.);
    float w = sin(q.x * 4. + t * 5.2 - q.y * 3.) * .5 + sin(q.x * 7. - t * 3.7 + q.y * 5.) * .3; fold = w; v.z = w * .26 * (.35 + hang) - .25 * q.y; v.x += sin(q.y * 4. + t * 2.6) * .07 * hang;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(v, 1.); }`,
  fragment: /* glsl */`uniform sampler2D sign; uniform vec3 cloth, trim, glow; uniform vec2 span; uniform float up, gone; varying vec2 q; varying float fold;
  void main(){
    vec2 m = vec2((q.x - .5) * span.x, q.y * span.y); float half_ = span.x * .5 - .16, tail = .95 - abs(m.x) * .62;      // two tails at the bottom
    float in_ = smoothstep(.0, .03, half_ - abs(m.x)) * smoothstep(.0, .03, m.y - 1.15 + tail * .9) * smoothstep(.0, .03, span.y - .22 - m.y);
    float d = min(min(half_ - abs(m.x), span.y - .22 - m.y), (m.y - 1.15 + tail * .9) * .8), hem = band(d, .13, .055) + .45 * band(d, .3, .025);
    float pole = band(abs(m.x) - span.x * .5 + .07, 0., .05) + band(m.y, span.y - .12, .07) * step(abs(m.x), span.x * .5);
    vec2 e = vec2(m.x / (half_ * 1.62) + .5, (m.y - span.y * .4) / (span.x * .82) + .02); float s = (e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1.) ? texture2D(sign, e).r : 0.;
    vec3 ink_ = texture2D(ink, m * .13).rgb; float shade = .72 + .3 * fold + .25 * (ink_.g - .5) + .2 * q.y;
    float leave = smoothstep(gone * 1.35 - .3, gone * 1.35, ink_.r * .8 + (1. - q.y) * .35) , burn = gone > 0. ? band(ink_.r * .8 + (1. - q.y) * .35, gone * 1.35 - .08, .07) : 0.;
    vec3 c = mix(cloth * shade, trim, clamp(hem, 0., 1.)); c = mix(c, glow, s); float al = in_ * .84;
    vec3 light = (trim * pole * 1.1 + glow * s * .35 * in_ + cloth * .12 * in_ + trim * burn * in_ * 1.2);
    al *= leave; gl_FragColor = show(vec4((c * al + light * leave + trim * burn * in_) * power, al * power)); if (gl_FragColor.a + light.r < .004) discard;
  }` };

// ---------- flower petals ----------
// who = turn, row (0 leaves, 1 outer, 2 inner), delay, seed. shape = length, width, how far it opens, comes loose (0 or 1)
export const PETAL = {
  vertex: /* glsl */`attribute vec4 who, shape; uniform float t, open, grow, late; varying vec2 q; varying float row, gone, lit, seed;
  void main(){
    q = uv; row = who.y; seed = who.w; float u = uv.y, L = shape.x * (.12 + .88 * smoothstep(who.z * .5, 1., grow)), loose = clamp((late - who.z) / (1. - who.z), 0., 1.);
    float w = shape.y * sin(3.14159 * min(1., pow(u, .8) * 1.01)) * (.55 + .45 * sin(3.14159 * u * .62)) ;
    float o = clamp(open * 1.08 - who.z * .16 * (1. - open), 0., 1.); if (row < .5) o = max(o, smoothstep(.35, 1., grow) * .92);   // the leaves fold down first, the bud stands alone
    float tilt = .1 + (shape.z - .1) * o + .035 * sin(t * 3. + who.w * 6.);
    float bend = (row < .5 ? .5 : .62) * o - .55 * (1. - o);                                   // closed petals curl in, open ones curl out and up at the tip
    float ang = tilt + bend * u * .55 - .9 * o * u * u * .5, y = 0., z = 0.;                      // walk along the petal
    float s = u * L; y = cos(ang) * s; z = sin(ang) * s; if (row > .5) { y *= 1. - .34 * (1. - o); z = mix(sin(3.14159 * pow(u, .62)) * L * .27, z, o); }   // a round bud, not a spear
    float cup = (row < .5 ? .1 : .2) * (1. - .4 * o); y += cup * uv.x * uv.x * w * (.4 + .6 * o); z -= cup * uv.x * uv.x * w * (1. - o);
    vec3 v = vec3(uv.x * w * (1. + (row > .5 ? .12 : 0.) * (1. - o)), y + .06 + row * .05, z + .16 * row * (1. - o));
    v.y += loose * shape.w * (1.2 + 1.6 * who.w) * loose * 1.6; gone = loose;
    float c = cos(who.x + loose * .5), n = sin(who.x + loose * .5); v = vec3(c * v.x + n * v.z, v.y, -n * v.x + c * v.z);
    lit = .62 + .38 * smoothstep(-1., 1., cos(who.x + 2.4) * o + .3) + .12 * uv.x * sin(who.x);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(v, 1.); }`,
  fragment: /* glsl */`uniform vec3 low[3], high[3]; uniform float open; varying vec2 q; varying float row, gone, lit, seed;
  void main(){
    int i = int(row + .5); vec3 a = i == 0 ? low[0] : i == 1 ? low[1] : low[2], b = i == 0 ? high[0] : i == 1 ? high[1] : high[2];
    float x = abs(q.x), u = q.y; vec3 n = texture2D(ink, vec2(q.x * .12 + seed, u * .3 + seed * 3.)).rgb;
    float vein = band(x, 0., .045) * (1. - u * .7) + .5 * smoothstep(.75, 1., sin((x * 1.1 - u * 1.5) * 24.) * .5 + .5) * (1. - u) * .6;
    vec3 c = mix(a, b, smoothstep(.02, .85, u + .22 * (n.g - .5) + .12 * x)); c = mix(c, a * (i == 0 ? 1.7 : .8), vein * .45); c += (i == 0 ? .1 : .2) * smoothstep(.8, .98, x) * vec3(1., .92, .85);
    c *= lit * (.86 + .28 * n.r); c += hot * .32 * exp(-u * 4.5) * open; float line = smoothstep(.93, .99, x) * .35; c *= 1. - line;
    if (gone > 0. && n.r * .75 + .25 * u < gone * 1.05) discard;
    c += b * .7 * step(.001, gone) * (1. - smoothstep(0., .1, n.r * .75 + .25 * u - gone * 1.05));
    gl_FragColor = show(vec4(c, power)); }` };

// ---------- the dark moment ----------
export const SKY = { vertex: 'varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(q, 0., 1.); }', fragment: /* glsl */`
  uniform vec3 shade, spot; uniform float dim, clear; varying vec2 q;
  void main(){ float d = length((q - spot.xy) * vec2(spot.z, 1.)), a = dim * (.3 + .7 * smoothstep(clear * .35, clear * 2.6, d)); gl_FragColor = show(vec4(shade * a, a)); }` };
