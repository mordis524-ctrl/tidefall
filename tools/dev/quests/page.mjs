// PLAYS QUESTS WITH THE REAL MOUSE. One browser visit: node page.mjs '<json>'  (go.sh waits for a turn first)
//   {url, keep:'main', small:true, setup:'js', js:[[code,'picture name']], play:{quest,giver,want,shots} or a list of them, after:[[code,name]]}
//   keep   the hero of this story: /tmp/keep.<keep>.json (without it: the name of the first quest). A story goes on where the last visit ended.
//   want   {step:'words of the answer he should give'}  (a pattern; without it he picks by chance). '*' = on every step
//   pics   {'scene/line': milliseconds}  a picture of that line, so many milliseconds after it began (for what the camera shows meanwhile)
//   seek   {'quest/step':[x,z]}  where he looks around on a step without a light on the ground (guide:false)
//   real   true = not a quick test hero but a saved one, who comes through the front door (localStorage), and at the end the page is loaded again to
//          see what he still knows. lvl = his level
//   setup  runs only when there is no kept hero yet. small:false = the real pictures of the models, for looking at them closely
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';const require=createRequire('/home/claude/cdn/');const {chromium}=require('playwright-core');
const dir=path.dirname(fileURLToPath(import.meta.url))+'/',out=process.env.OUT||'/home/claude/work/play/',PORT=process.env.PORT||8791,LIMIT=+process.env.LIMIT||338;
const LOGFILE=process.env.LOG||'/tmp/play.log',LOG=x=>{fs.appendFileSync(LOGFILE,x+'\n');},o=JSON.parse(process.argv[2]),SMALL=o.small!==false;fs.mkdirSync(out,{recursive:true});
let b,p,bad=[];const T0=Date.now(),left=()=>LIMIT-(Date.now()-T0)/1000,W=ms=>p.waitForTimeout(ms);
async function fresh(){
 b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--disable-dev-shm-usage','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
 p=await b.newPage({viewport:{width:o.w||1024,height:o.h||576}});p.setDefaultTimeout(60000);p.on('pageerror',e=>bad.push('ERR '+(e.stack||e.message).slice(0,500)));p.on('console',m=>['error','warning'].includes(m.type())&&!/404|ERR_FAILED|GPU|GL Driver|swiftshader/i.test(m.text())&&bad.push(m.text().slice(0,300)));
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:'/home/claude/cdn/node_modules/three/'+r.request().url().split('three@0.170.0/')[1].split('?')[0],contentType:'text/javascript'}));
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.route('**/js/game/start.js*',async r=>{const f=await r.fetch();let t=await f.text();const a=t;t=t.replace('if(!hidden)lens.render(','if(!hidden&&globalThis.__draw!==false)lens.render(').replace('Math.min(clock.getDelta(),.05)','Math.min(clock.getDelta()*(globalThis.__rate||1),.05)');if(t===a)LOG('start.js has changed: page.mjs cannot run fast');r.fulfill({response:f,body:t});});
 if(SMALL)await p.addInitScript(()=>{const o=globalThis.createImageBitmap.bind(globalThis);globalThis.createImageBitmap=async(s,...a)=>{const opt=typeof a[0]==='object'?a[0]:{};if(a.length>1||!(s instanceof Blob))return o(s,...a);const m=await o(s,opt);if(m.width<512)return m;const r=await o(m,{resizeWidth:Math.round(m.width/4),resizeHeight:Math.round(m.height/4),imageOrientation:'none',premultiplyAlpha:opt.premultiplyAlpha||'none'});m.close();return r;};});}
async function open(u){await p.goto('http://127.0.0.1:'+PORT+'/'+u,{waitUntil:'load',timeout:120000});for(let i=0;i<200;i++){if(await p.evaluate('!document.getElementById("load")&&!!globalThis.tfLand?.story?.quests'))break;if(i>15&&bad.some(x=>x.startsWith('ERR'))&&!await p.evaluate('!!globalThis.tfLand'))throw new Error('the page does not start');await W(1000);}for(const f of ['walk.js','dungeon.js','mouse.js'])await p.addScriptTag({path:dir+f});await p.evaluate(`import('/js/game/index.js').then(m=>{globalThis.G_=m;})`);await p.evaluate(s=>{globalThis.seek=s;},o.seek||{});for(let i=0;i<20&&await p.evaluate('!!tfLand.story.film?.playing');i++){await W(700);await p.keyboard.press('Escape');}LOG('ready after '+Math.round((Date.now()-T0)/1000)+'s');}
const shot=n=>p.screenshot({path:out+n+'.jpg',type:'jpeg',quality:85,timeout:120000}).catch(e=>LOG('no picture '+n));
const slow=async f=>{await p.evaluate('fast(false)');await W(1300);await f();await p.evaluate('fast(true)');};
const SAVE=`(()=>{const h=G_.G.hero,P=tfLand.player.position,s=G_.st;return JSON.stringify({q:h.quests,t:h.questsTracked,s:h.story,g:h.guilds,r:h.rep,c:h.checkroom,f:h.favors,gold:s.gold,xp:s.xp,lvl:s.lvl,next:s.next,at:[P.x,P.z]})})()`;
const LOAD=s=>`(async()=>{const d=${s},h=G_.G.hero;Object.assign(h.quests,d.q);h.questsTracked=d.t;Object.assign(h.story,d.s);Object.assign(h.guilds,d.g);Object.assign(h.rep,d.r);if(d.c)h.checkroom=d.c;if(d.f)h.favors=d.f;for(const k of ['gold','xp','lvl','next'])if(d[k]!==undefined)G_.st[k]=d[k];tfLand.story.quests.refresh();tfLand.go(...d.at);await W(1500);})()`;
const list=[].concat(o.play||[]),FILE='/tmp/keep.'+(o.keep||list[0]?.quest||'none')+'.json',keep=async()=>fs.writeFileSync(FILE,await p.evaluate(SAVE));
async function run({quest,giver,want={},shots=true,tag=quest}){
  const id='redmoon.'+quest,t0=Date.now(),s0=await p.evaluate(`({gold:G_.st.gold,xp:G_.st.xp,lvl:G_.st.lvl,rep:{...G_.G.hero.rep}})`),S=()=>Math.round((Date.now()-t0)/1000)+'s';let step=null,n=0,taken=new Set(),last=null,still=0,pics='',scene='',lost=0;
  LOG('==== '+quest+' '+JSON.stringify(s0));await p.evaluate('fast(true)');
  while(left()>14){
    const r=await p.evaluate(q=>tfLand.story.quests.state().quests[q]||null,id);
    if(r?.out){await p.waitForTimeout(900);const e=await p.evaluate(`({gold:G_.st.gold,xp:G_.st.xp,lvl:G_.st.lvl,rep:{...G_.G.hero.rep},guilds:G_.G.hero.guilds,moment:document.getElementById('qMoment')?.innerText})`);LOG('END '+r.out+' '+S()+' '+JSON.stringify(e));if(shots)await slow(()=>shot(tag+'_end'));await keep();return true;}
    if(r)await p.evaluate(q=>{const h=G_.G.hero;if(h.questsTracked!==q){h.questsTracked=q;tfLand.story.quests.refresh();}},id);
    const now=r?r.step:'(not begun)',w=want[now]||want['*']||null,a=await p.evaluate(([g,w,l])=>mouseAim(g,w,l),[r?null:giver,w,still>2?Math.max(1.6,11-still*1.6):11]);
    if(now!==step){step=now;still=0;LOG(S()+' ['+step+'] '+a.at+' | '+await p.evaluate(`document.getElementById('qTrack')?.innerText.replace(/\\s+/g,' ')`));}
    if(a.scene&&a.scene!==scene){scene=a.scene;LOG('   talk '+scene);}
    if(/^(answer|door|button)/.test(a.why||''))LOG('   '+a.why+(a.all?'  of '+a.all.join(' / '):''));
    if(a.why==='dead'){LOG('   HE DIED '+a.at);if(++lost>5)break;}
    {const key=a.scene+'/'+a.line,ms=o.pics?.[key];if(ms!==undefined&&!taken.has(key)){taken.add(key);await p.evaluate('fast(false)');for(let i=0,l=[].concat(ms);i<l.length;i++){await W(l[i]);await shot(tag+'~'+key.replace(/\W/g,'_')+(i||''));}await p.evaluate('fast(true)');continue;}}
    if(shots&&a.why==='next'&&pics!==step){pics=step;await slow(()=>shot(tag+'_'+step.replace(/\W/g,'')));continue;}
    if(a.do==='click')await p.mouse.click(a.x,a.y);
    else if(a.do==='fight'){if(last?.do!=='fight'){LOG('   '+a.why);await p.evaluate('fast(true,1.5)');if(shots)await slow(()=>shot(tag+'_'+step.replace(/\W/g,'')+'_fight'));}await p.mouse.click(a.x,a.y);await p.keyboard.press('qwer'[n%4]);if(n%9===8)await p.keyboard.press('2');}
    else if(a.do==='done'){if(++still>12){LOG('NOTHING TO DO '+JSON.stringify(a));await slow(()=>shot(tag+'_nothing'));break;}await W(400);continue;}
    if(last?.do==='fight'&&a.do!=='fight')await p.evaluate('fast(true)');
    if(n%4===2&&!a.foe&&!['next','duel'].includes(a.why)&&!a.why?.startsWith('answer'))await keep();
    if(n%15===0)LOG('     '+S()+' '+a.do+' '+a.why+' at '+a.at+' hp '+a.hp+' aim '+(a.aim||'')+' '+Math.round(a.x)+','+Math.round(a.y));
    n++;const moved=!last||Math.hypot(a.at[0]-last.at[0],a.at[1]-last.at[1])>.15;
    if(!moved&&/walk|person|cannot|duel/.test(a.why)){if(++still===9){LOG('   STUCK? '+JSON.stringify(a));if(shots)await slow(()=>shot(tag+'_'+step.replace(/\W/g,'')+'_stuck'));}if(still>32){LOG('GAVE UP');await slow(()=>shot(tag+'_gaveup'));break;}}else if(moved)still=Math.max(0,still-3);
    last=a;await W(/walk/.test(a.why)?650:/next/.test(a.why)?230:/answer/.test(a.why)?600:450);
  }
  await p.evaluate('fast(false)');await keep();LOG('NOT OVER YET '+quest+' at '+step);return false;
}
const born=async()=>{await p.goto('http://127.0.0.1:'+PORT+'/AGENTS.md');return p.evaluate(async([kept,lvl])=>{const m=await import('/js/save.js'),h=m.newHero({name:'Tester',cls:'warrior'});h.zone='redmoon';h.lvl=lvl;h.maxHp=900;if(kept){const d=JSON.parse(kept);h.quests=d.q;h.questsTracked=d.t;h.story=d.s;h.guilds=d.g;h.rep=d.r;if(d.c)h.checkroom=d.c;if(d.f)h.favors=d.f;h.gold=d.gold||0;}m.saveHero(h);return h.id;},[fs.existsSync(FILE)?fs.readFileSync(FILE,'utf8'):null,o.lvl||20]);};
const KNOWS=`(()=>{const h=G_.G.hero,q=tfLand.story.quests;return {quick:G_.G.quickHero,gold:G_.st.gold,lvl:G_.st.lvl,xp:G_.st.xp,done:Object.values(h.quests).filter(x=>x.out).length,open:Object.entries(h.quests).filter(([,x])=>!x.out).map(([k,x])=>k+'/'+x.step),picks:Object.keys(h.story.picks).length,guilds:h.guilds,tracker:document.getElementById('qTrack').innerText.replace(/\s+/g,' '),goal:q.goal(),moon:tfLand.moon.state,at:tfLand.player.position.toArray().map(Math.round)}})()`;
let who=null;fs.writeFileSync(LOGFILE,'');
try{await fresh();if(o.real){who=await born();await open('?zone=redmoon&travel='+who);}else await open(o.url||'?play&zone=redmoon&lvl=20');
 if(list.length&&fs.existsSync(FILE))await p.evaluate(LOAD(fs.readFileSync(FILE,'utf8')));else if(o.setup)await p.evaluate(o.setup);
 const say=async l=>{for(const [js,name] of l||[]){if(left()<8){LOG('no time for '+(name||js.slice(0,40)));continue;}const r=js?await p.evaluate(js):undefined;if(r!==undefined)LOG((name||'')+' '+JSON.stringify(r).slice(0,3000));if(name)await shot(name);}};
 await say(o.js);for(const x of list)if(!await run(x))break;await say(o.after);
 if(who&&left()>70){LOG('BEFORE '+JSON.stringify(await p.evaluate(KNOWS)));await p.evaluate('G_.saveNow()');await open('?zone=redmoon&travel='+who);await W(1500);LOG('AFTER  '+JSON.stringify(await p.evaluate(KNOWS)));await shot('loaded_'+(o.keep||'none'));}
}catch(e){LOG('LOST '+e.message.slice(0,600));}
const e=[...new Set(bad)].filter(x=>!/color. has value|AudioContext/.test(x));if(e.length)LOG('BAD '+e.slice(0,8).join('\n'));LOG('VISIT OVER '+Math.round((Date.now()-T0)/1000)+'s');try{await b.close();}catch{}process.exit();
