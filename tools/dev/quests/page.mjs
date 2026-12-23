// node page.mjs : keeps ONE page open; commands by POST to 127.0.0.1:8899 {open|js|shot|play|key|quit}. Small pictures in memory (SMALL=1).
import {createRequire} from 'module';import http from 'http';import fs from 'fs';const require=createRequire('/home/claude/cdn/');const {chromium}=require('playwright-core');const dir='/home/claude/work/quests/';
const SMALL=process.env.SMALL!=='0',LOG=x=>fs.appendFileSync('/tmp/play.log',x+'\n');
let b,p,bad=[],url='';
async function fresh(){try{await b?.close();}catch{}
 b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--disable-dev-shm-usage','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-extensions']});
 p=await b.newPage({viewport:{width:1024,height:576}});p.setDefaultTimeout(60000);p.on('pageerror',e=>bad.push('ERR '+(e.stack||e.message).slice(0,500)));p.on('console',m=>['error','warning'].includes(m.type())&&!/404|GPU|GL Driver|swiftshader/i.test(m.text())&&bad.push(m.text().slice(0,300)));
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:'/home/claude/cdn/node_modules/three/'+r.request().url().split('three@0.170.0/')[1].split('?')[0],contentType:'text/javascript'}));
 if(SMALL)await p.addInitScript(()=>{const o=globalThis.createImageBitmap.bind(globalThis);globalThis.createImageBitmap=async(s,...a)=>{const opt=typeof a[0]==='object'?a[0]:{};if(a.length>1||!(s instanceof Blob))return o(s,...a);const m=await o(s,opt);if(m.width<512)return m;const r=await o(m,{resizeWidth:Math.round(m.width/4),resizeHeight:Math.round(m.height/4),imageOrientation:'none',premultiplyAlpha:opt.premultiplyAlpha||'none'});m.close();return r;};});}
async function open(u){url=u;bad=[];await p.goto('http://127.0.0.1:8791/'+u,{waitUntil:'load',timeout:120000});await p.waitForFunction('!document.getElementById("load")&&globalThis.tfLand',null,{timeout:200000});await p.addScriptTag({path:dir+'walk.js'});await p.addScriptTag({path:dir+'mouse.js'});return 'open';}
const W=ms=>p.waitForTimeout(ms);
const shot=n=>p.screenshot({path:dir+n+'.jpg',type:'jpeg',quality:85,timeout:120000});
// one turn (turn.sh gives 5 minutes): node page.mjs '<json {url,setup,js:[[code,name]],play:{quest,giver,want,...}}>' ; a story goes on where the last turn ended (/tmp/keep.<quest>.json)
const T0=Date.now(),left=()=>262-(Date.now()-T0)/1000;
const SAVE=`(()=>{const h=G_.G.hero,P=tfLand.player.position;return JSON.stringify({q:h.quests,t:h.questsTracked,s:h.story,g:h.guilds,r:h.rep,c:h.checkroom,at:[P.x,P.z]})})()`;
const LOAD=s=>`(async()=>{const d=${s},h=G_.G.hero;Object.assign(h.quests,d.q);h.questsTracked=d.t;Object.assign(h.story,d.s);Object.assign(h.guilds,d.g);Object.assign(h.rep,d.r);if(d.c)h.checkroom=d.c;tfLand.story.quests.refresh();tfLand.go(...d.at);await W(1500);})()`;
async function run({quest,giver,want={},shots=true,tag=quest}){const file='/tmp/keep.'+quest+'.json';let max=left();const keep={};if(fs.existsSync(file)){await p.evaluate(LOAD(fs.readFileSync(file,'utf8')));keep.step=1;}
  const log={push:LOG},t0=Date.now();let step=null,n=0,last=null,still=0,begun=!!keep.step,pics=0;await p.evaluate('fast(true)');
  while(left()>12){
    const w=want[step]||null,a=await p.evaluate(([g,w,l])=>mouseAim(g,w,l),[giver,w,still>2?Math.max(1.6,11-still*1.6):11]);const mine=a.q&&a.q[0]==='redmoon.'+quest,now=mine?a.q[1]:begun?'':'(not begun)';
    const out=await p.evaluate(q=>tfLand.story.quests.state().quests['redmoon.'+q]?.out,quest);if(out){log.push('END '+out+' '+a.at+' '+Math.round((Date.now()-t0)/1000)+'s');break;}
    if(a.q&&!mine&&begun){log.push('other quest tracked '+a.q);break;}
    if(mine){begun=true;keep.step=now;keep.at=a.at;}
    if(now!==step){step=now;log.push(Math.round((Date.now()-t0)/1000)+'s ['+step+'] '+a.at);}
    if(a.why?.startsWith('answer')||a.why?.startsWith('door')||a.why==='dead')log.push('   '+a.why);
    if(shots&&a.why==='next'&&pics!==step){pics=step;await p.evaluate('fast(false)');await W(1500);await shot(tag+'_'+step.replace(/\W/g,''));await p.evaluate('fast(true)');}
    if(a.do==='click'){await p.mouse.click(a.x,a.y);}
    else if(a.do==='fight'){if(!last?.why?.startsWith('foe')){log.push('   '+a.why);if(shots){await p.evaluate('fast(false)');await W(1200);await shot(tag+'_'+step.replace(/\W/g,'')+'_fight');await p.evaluate('fast(true)');}}await p.mouse.click(a.x,a.y);await p.keyboard.press('qwer'[n%4]);if(n%9===8)await p.keyboard.press('2');}
    else if(a.do==='done'){log.push('nothing to do '+JSON.stringify(a));break;}
    if(n%3===2&&!a.why?.startsWith('foe')&&!['next','duel'].includes(a.why)&&!a.why?.startsWith('answer'))fs.writeFileSync(file,await p.evaluate(SAVE));
    if(n%12===0)LOG('     '+Math.round((Date.now()-t0)/1000)+' '+a.do+' '+a.why+' at '+a.at+' aim '+(a.aim||'')+' '+Math.round(a.x)+','+Math.round(a.y));
    n++;const moved=!last||Math.hypot(a.at[0]-last.at[0],a.at[1]-last.at[1])>.15;
    if(!moved&&/walk|person|cannot/.test(a.why)){if(++still===9)log.push('   STUCK? '+JSON.stringify(a));if(still>40){log.push('GAVE UP');await p.evaluate('fast(false)');await shot(tag+'_stuck');break;}}else if(moved)still=Math.max(0,still-3);
    last=a;await W(/walk/.test(a.why)?700:/next/.test(a.why)?260:/answer/.test(a.why)?700:500);
  }
  await p.evaluate('fast(false)');fs.writeFileSync(file,await p.evaluate(SAVE));log.push('PLAY OVER '+quest);
}
await fresh();
const o=JSON.parse(process.argv[2]);try{await open(o.url||'?play&zone=redmoon&lvl=20');await p.evaluate(`import('/js/game/index.js').then(m=>{globalThis.G_=m;})`);if(o.setup&&!(o.play&&fs.existsSync('/tmp/keep.'+o.play.quest+'.json')))await p.evaluate(o.setup);
 for(const [js,name] of o.js||[]){if(left()<8){LOG('no time for '+(name||js.slice(0,40)));continue;}const r=js?await p.evaluate(js):undefined;if(r!==undefined)LOG((name||'')+' '+JSON.stringify(r).slice(0,3000));if(name)await shot(name);}
 if(o.play)await run(o.play);}catch(e){LOG('LOST '+e.message.slice(0,400));}
const e=[...new Set(bad)].filter(x=>!/color. has value|AudioContext/.test(x));if(e.length)LOG('BAD '+e.slice(0,6).join('\n'));LOG('TURN OVER '+Math.round((Date.now()-T0)/1000)+'s');try{await b.close();}catch{}process.exit();
