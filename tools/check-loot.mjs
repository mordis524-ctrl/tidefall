// Checks boss loot and the one-time change of old weapons: node tools/check-loot.mjs
import {bossLoot,bossTable,makeWeapon,orangesFor} from '../js/stones/weaponDrops.js';
import {migrateMarks} from '../js/stones/migrate.js';
import {CLASSES} from '../js/data/classes.js';
import {BOSS_TABLES} from '../js/data/oranges.js';
import {TIDEMARKS,markText} from '../js/data/tidemarks.js';
let bad=0;const ok=(what,yes,more='')=>{console.log(yes?'ok  ':'BAD ',what,more);if(!yes)bad++;};
let q=12345;const rng=()=>((q=q*16807%2147483647)-1)/2147483646;
for(const cls in CLASSES){const kinds=CLASSES[cls].weapons;console.log(cls,'oranges:',orangesFor(kinds).join(', ')||'none yet');
  for(const boss of ['captain','tollkeeper','hush','iceTroll','emberTyrant','unfinished']){
    const n=6000,c={},cards={};let longest=0;const book={};let dry=0;
    for(let i=0;i<n;i++){const l=bossLoot(rng,{kinds,level:10,boss,book,run:{kills:20,died:i%2===0}});for(const w of l.gear)c[w.rar]=(c[w.rar]||0)+1;const k=l.gear.length+l.stones.length;cards[k]=(cards[k]||0)+1;if(l.gear.length>1)dry=0;else longest=Math.max(longest,++dry);}
    ok(cls+' '+boss,!c.common&&Object.keys(cards).every(k=>k==='3'||k==='4'),JSON.stringify(c)+' cards '+JSON.stringify(cards)+(BOSS_TABLES[boss].oranges.some(o=>orangesFor(kinds).includes(o))?' longest wait '+longest:''));
    if(BOSS_TABLES[boss].oranges.some(o=>orangesFor(kinds).includes(o)))ok('  certain by the 25th',longest<=25);
  }}
const D=r=>makeWeapon(()=>.3,{rar:r,kinds:['sword'],level:20}).stats.dmg;console.log('damage at 20:',['common','magic','rare','epic','legendary'].map(r=>r+' '+D(r)).join(', '));
const old={lvl:20,eq:{weapon:{name:'Last Watch',rar:'named',slot:'weapon',sockets:3,stones:['ember:1',null,'fury:2'],stats:{dmg:28,as:.05},power:'neverSleeps'}},inv:[{name:'Rusty Sabre',rar:'common',slot:'weapon',stats:{dmg:34,as:0}},{name:'Starfall Greatsword',rar:'legendary',slot:'weapon',hands:2,stats:{dmg:163,as:-.02}}],overflow:[]};
migrateMarks(old);const W=old.eq.weapon;ok('Last Watch turns orange, keeps its stones',W.rar==='legendary'&&W.stones[0]==='ember:1'&&W.stones[2]==='fury:2'&&W.sockets===4&&W.marks.length===2&&W.stats.dmg>=28,JSON.stringify(W.stats));
ok('white keeps its damage, no marks',old.inv[0].stats.dmg===34&&old.inv[0].marks.length===0);ok('old legendary comes closer',old.inv[1].stats.dmg===Math.round(163*1.35/3)&&old.inv[1].marks.length===2,JSON.stringify(old.inv[1]));
const again=JSON.stringify(old);migrateMarks(old);ok('only once',again===JSON.stringify(old));
for(const id in TIDEMARKS)if(!markText({id,deep:true})||/undefined|NaN/.test(markText({id})+markText({id,deep:true})))ok(id,false,markText({id}));
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0);
