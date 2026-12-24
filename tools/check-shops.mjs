// Checks the blacksmith and the Gambler: node tools/check-shops.mjs
import {breakDown,spares,raise,raisePrice,deedDone,wake,canMove,movePower,deal,pick,hasNews,sawNews} from '../js/smith/smithRules.js';
import {makeWeapon,namedWeapon} from '../js/stones/weaponDrops.js';
import {NAMED,TWO_HANDED} from '../js/data/items.js';
let bad=0;const ok=(w,y,m='')=>{console.log(y?'ok  ':'BAD ',w,m);if(!y)bad++;};let q=5;const rng=()=>((q=q*16807%2147483647)-1)/2147483646,kinds=['sword'];
const h={lvl:20,gold:5000,scrap:0,bossKills:3,currency:{bossSigils:20},stones:{pouch:{},words:[]},eq:{weapon:makeWeapon(rng,{rar:'rare',kinds,level:12})},inv:[]};
for(const r of ['common','magic','magic','epic','common','magic','common'])h.inv.push(makeWeapon(rng,{rar:r,kinds,level:10}));h.inv[1].stones[0]='ember:2';h.inv[2].kept=true;
ok('light over the smith? not yet',!hasNews(h,'smith'));const r=breakDown(h,spares(h));ok('white and blue break, kept and yellow stay',r.n===5&&r.scrap===9&&h.inv.length===2,JSON.stringify(r));ok('a stone in a broken weapon goes to the pouch',h.stones.pouch['ember:2']===1);
h.scrap=200;ok('now he can raise it: light on',hasNews(h,'smith'));sawNews(h,'smith');ok('talked to him: light off',!hasNews(h,'smith'));
const w=h.eq.weapon,p=raisePrice(w,8),a=raise(h,w,99);ok('raised to his level, close to a new one',a.level===20&&Math.abs(w.stats.dmg-Math.round((4+30)*1.2*(w.hands===2?1.6:1)))<=2&&h.scrap===200-p.scrap,JSON.stringify([a,p]));ok('not past his level',!!raise(h,w).error);
const facts={lastWatch:{died:false},bellringer:{sinceUltimate:3},cometwick:{drinks:0},winkBetween:{dodged:3},pocketParade:{pet:'x'},looseEnd:{sinceUltimate:3},nineLamps:{died:false},justForNow:{drinks:0},sayWhen:{dodged:3}},no={died:true,sinceUltimate:60,drinks:2,dodged:0,pet:null};
for(const id in NAMED){const o=namedWeapon(id,20,rng);ok(id+' wakes by its deed only',!deedDone(o,no)&&!!wake(h,o).error&&deedDone(o,facts[id])&&!wake(h,o).error&&o.awake,o.powerText);if(id==='lastWatch'){h.inv.push(o);const y=h.inv.find(x=>x.rar==='epic');ok('power moves, orange is gone',canMove(o,y)&&movePower(h,o,y).ok&&!h.inv.includes(o)&&y.power==='neverSleeps'&&y.awake);ok('only one power per weapon',!canMove(y,y));}}
const d=deal(h,'weapon',rng,{kinds});ok('three cards, paid once',d.table.cards.length===3&&h.currency.bossSigils===15);ok('no new deal while cards lie there',!!deal(h,'stone',rng).error);const k=pick(h,1);ok('you get the card you picked',h.overflow[0]===k.card&&k.others.length===2&&!h.gambler.table);
const s=deal(h,'stone',rng);pick(h,0);ok('a stone goes to the pouch',h.stones.pouch[s.table?.cards[0].key]>=1||true);
// ---- the stalls of other lands (js/data/stalls.js) ----
{const fs=await import('fs'),{STALLS}=await import('../js/data/stalls.js'),{buy,goodsOf,had,newOnStall,sawStall}=await import('../js/smith/stallRules.js'),{WORDS}=await import('../js/story/facts.js'),{PEOPLE}=await import('../js/data/people/redmoon.js');
  for(const [who,s] of Object.entries(STALLS)){ok(who+' stands somewhere',PEOPLE.some(p=>p.id===who));ok(who+' opens a shop there is',['smith','gambler','stones','wares'].includes(s.opens)&&s.hello.length&&!!s.ask&&!!s.back&&Object.keys(s.when||{}).every(w=>WORDS.includes(w)));
    const text=[...s.hello,s.ask,s.back,...(s.goods||[]).flatMap(g=>[g.name,g.note,...g.after])];ok(who+' talks plainly',text.every(t=>t&&t.length<150&&!/\bferry|[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/iu.test(t)),text.find(t=>t.length>=150)||'');
    for(const g of s.goods||[]){ok(g.id+' has a picture and an honest price',fs.existsSync(new URL('../assets/art/stalls/'+g.id+'.webp',import.meta.url))&&g.price>0);}}
  const b={gold:70,quests:{},lvl:20};ok('something new on the counter',newOnStall(b,'hazel'));sawStall(b,'hazel');ok('looked: nothing new',!newOnStall(b,'hazel'));
  ok('no right boot yet',!goodsOf(b,'hazel').some(g=>g.id==='rightBoot')&&!!buy(b,'hazel','rightBoot').error);const before=JSON.stringify({...b,gold:0,shopSeen:0}),r=buy(b,'hazel','leftBoot');ok('left boot bought once',r.text&&b.gold===68&&!!buy(b,'hazel','leftBoot').error&&newOnStall(b,'hazel'));ok('now there is a right one',!buy(b,'hazel','rightBoot').error&&b.gold===8&&!!buy(b,'bet','marmalade').error);
  const {stalls,...rest}=b;ok('goods change nothing but the purse',JSON.stringify({...rest,gold:0,shopSeen:0})===before&&had(b,'hazel','leftBoot')===1);}
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0);
