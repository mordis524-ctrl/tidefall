// Checks Tidestones and stonewords: node tools/check-stones.mjs
import {wordOn,stoneStats,combine,blend,takeOffer,canBlend,ensureStones,giveStone} from '../js/stones/stoneRules.js';
import {STONEWORD_ORDER,STONEWORDS,wordText,wordNumbers} from '../js/data/stonewords.js';
import {createStoneCombat} from '../js/stones/stoneCombat.js';
let bad=0;const ok=(w,y,m='')=>{console.log(y?'ok  ':'BAD ',w,m);if(!y)bad++;};let q=99;const rng=()=>((q=q*16807%2147483647)-1)/2147483646;
const W=(...s)=>({slot:'weapon',sockets:s.length,stones:s});
ok('three-stone word in four sockets',wordOn(W('ember:3','ember:2','swift:5','fury:5'))?.id==='wildfire');
ok('also in the last three',wordOn(W('fury:5','ember:3','ember:2','swift:5'))?.at===1);
ok('weakest stone sets the level',wordOn(W('ember:3','ember:2','swift:5'))?.level===2);
ok('stones apart make no word',!wordOn(W('storm:1','fury:1','echo:1')));
ok('one word, the longest',wordOn(W('storm:1','storm:1','echo:1','fury:1'))?.id==='stormcallersCrown');
for(const id of STONEWORD_ORDER){for(let l=1;l<=5;l++)if(/undefined|NaN/.test(wordText(id,l)))ok(id+l,false,wordText(id,l));console.log('     ',wordText(id,1),'|',wordText(id,5));}
// power of a build: a warrior's plain hits on something that lives, one damage each, 1.8 for a crit
const power=(...s)=>{const t=stoneStats(W(...s)),storm=t.storm*.5;return (1+(.05+t.crit)*.8)/(1+.05*.8)*(1+t.ember+t.venom+storm);};
const same=power('venom:5','venom:5','venom:5','venom:5'),mix=power('venom:5','ember:5','fury:5','storm:5');ok('a mix beats four of the same by 15 to 30%',mix/same>1.15&&mix/same<1.32,`same ${same.toFixed(2)} mix ${mix.toFixed(2)} = +${Math.round((mix/same-1)*100)}%`);
const h={};ensureStones(h);let songs=0,longest=0,run=0;for(let i=0;i<4000;i++){giveStone(h,'ember:1',3);const r=combine(h,'ember:1',rng);if(r.song){songs++;run=0;}else longest=Math.max(longest,++run);h.stones.pouch={};}
ok('a cut sings about 1 in 8, certain by the 12th',songs/4000>.12&&songs/4000<.2&&longest<=11,(songs/4000).toFixed(3)+' longest '+longest);
for(const k of ['ember:2','frost:2','gold:2'])giveStone(h,k);ok('blend offers three, one rank up',canBlend(h,['ember:2','frost:2','gold:2'])&&blend(h,['ember:2','frost:2','gold:2'],rng).every(k=>k.endsWith(':3')));const o=h.stones.offer;ok('no second roll while an offer waits',!blend(h,['ember:2','frost:2','gold:2'],rng));takeOffer(h,o[1]);ok('one taken, offer gone',!h.stones.offer&&h.stones.pouch[o[1]]===1&&Object.keys(h.stones.pouch).length===1);
// the second verses, in a small pretend fight
const play=(stones,soul,run)=>{const foes=Array.from({length:6},(_,i)=>({id:i,x:i*.8,z:1,hp:1e9,dead:false,slow:true})),log={},st={dmg:100,hp:100,maxHp:1000,eq:{weapon:W(...stones)},spin:0};const sung=[];
  const c=createStoneCombat({st,rng,origin:()=>({x:0,z:0}),targets:()=>foes.filter(f=>!f.dead).map(f=>({ref:f,x:f.x,z:f.z})),alive:f=>!f.dead,slowed:()=>true,hit(f,n){log.hit=(log.hit||0)+n;},push(f,n){log.push=(log.push||0)+1;},heal(n){log.heal=(log.heal||0)+n;},slow(){log.slow=(log.slow||0)+1;},freeze(){log.freeze=(log.freeze||0)+1;},soul:()=>soul,verse:id=>sung.push(id),look:{},toast(){},sfx(){}});
  run(c,st,foes);for(let i=0;i<120;i++)c.tick(.05);return {log,sung:[...new Set(sung)]};};
const V={thunderspin:[['storm:3','echo:3'],'captain',(c,st)=>{st.spin=5;}],frostbiteEdge:[['frost:3','fury:3','frost:3'],'iceTroll',(c,st,f)=>{c.onHit(f[0],100,true);c.onKill(f[0]);f[0].dead=true;}],wildfire:[['ember:3','ember:3','swift:3'],'emberTyrant',(c,st,f)=>{for(const e of f)c.onHit(e,100,false);}],
  undertow:[['tide:3','leech:3','bulwark:3'],'heartOfTide',(c)=>{c.tick(.05);c.onHurt(200);}],stormcallersCrown:[['storm:3','storm:3','echo:3','fury:3'],'captain',c=>c.onCast('R',{})]};
for(const id in V){const [s,soul,run]=V[id],a=play(s,soul,run),b=play(s,null,run);ok(id+' sings only with its soul',a.sung[0]===id&&!b.sung.length,JSON.stringify(a.log));}
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0);
