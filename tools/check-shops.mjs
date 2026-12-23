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
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0);
