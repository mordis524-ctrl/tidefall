// harness: serves a tidefall folder, three from node_modules, steps the game by hand
import { createRequire } from 'module'; const require=createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const MT={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
export async function open(dir,q,{w=960,h=540,seed=1,init,mbs=0}={}){let line=Promise.resolve();   // mbs: files arrive one after the other at this many MB a second, like on a real line
  const srv=http.createServer((r,s)=>{const f=path.join(dir,decodeURIComponent(r.url.split('?')[0]).replace(/\/$/,'/index.html'));
    fs.readFile(f,(e,b)=>{if(!e&&process.env.FILES)fs.appendFileSync(process.env.FILES,path.relative(dir,f)+'\n');/* FILES=<file>: every file the page asked for, one a line (tools/evershore/copy.mjs) */if(e){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':MT[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});if(!mbs)return s.end(b);line=line.then(()=>new Promise(r=>setTimeout(r,b.length/mbs/1048.576))).then(()=>s.end(b));});});
  await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});
  const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('response',r=>{if(r.status()===404)errs.push('404 '+new URL(r.url()).pathname);});
  p.on('pageerror',e=>errs.push('PAGE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'||/THREE|failed/i.test(m.text()))errs.push(m.type()+' '+m.text().slice(0,300));});
  await p.route('https://cdn.jsdelivr.net/**',r=>{const u=new URL(r.request().url());const f=u.pathname.replace(/^\/npm\/three@[\d.]+\//,(process.env.THREE_DIR||'/home/claude/cdn/node_modules/three')+'/');r.fulfill({body:fs.readFileSync(f),contentType:'text/javascript'});});
  await p.addInitScript(seed=>{let a=seed;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const real=performance.now.bind(performance);window.__real=real;let T=1000;performance.now=()=>T;let q=[];window.requestAnimationFrame=f=>q.push(f);window.cancelAnimationFrame=()=>{};
    window.__pump=(ms=33.333)=>{T+=ms;const l=q;q=[];for(const f of l)f(T);};
  },seed);
  await p.addInitScript(()=>{globalThis.tfNoOpeningFilm=true;});   // the opening film needs the real clock (tools/evershore/openingFilm.mjs): here New Hero goes straight to the island
  if(init)await p.addInitScript(init);
  await p.goto(`http://localhost:${port}/${q}`);
  await p.evaluate(async()=>{const c=await import(location.origin+'/js/core.js');window.C=c;const r=c.renderer,rr=r.render;window.__draw=true;r.render=function(...a){if(window.__draw)return rr.apply(r,a);};r.info.autoReset=false;});
  return {p,errs,close:async()=>{await b.close();srv.close();},
    // pump with real waits until the loading screen lifts
    load:async(max=120)=>{const t=Date.now();for(;;){const s=await p.evaluate(()=>{window.__draw=true;window.__pump(1);const l=document.getElementById('load');return !l||l.style.opacity==='0';});if(s)break;if(Date.now()-t>max*1000)throw Error('load timeout '+errs.join('\n'));await p.waitForTimeout(100);}await p.waitForTimeout(800);return (Date.now()-t)/1000;},
    step:(n,draw)=>p.evaluate(([n,draw])=>{window.__draw=draw;const R=C.renderer.info,out=[];for(let i=0;i<n;i++){R.reset();const t=__real();__pump();out.push([R.render.calls,R.render.triangles,+(__real()-t).toFixed(1),R.programs?.length]);}return out;},[n,draw]),
  };}
