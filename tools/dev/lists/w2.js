(()=>{const hit=(n,crit)=>`(async()=>{const I=await import('/js/game/index.js');const {namedWeapon}=await import('/js/stones/weaponDrops.js');const {enemies,st,G}=I;for(let i=0;i<60&&enemies.filter(e=>!e.dead&&e.spawn>=1).length<4;i++)await T(.5);
 st.eq.weapon=namedWeapon('${n}',30,Math.random,'sword');I.recalc();const P=I.player.position;const live=()=>enemies.filter(e=>!e.dead&&e.spawn>=1);live().slice(0,5).forEach((e,i)=>{e.hp=e.max=9e5;e.stun=99;e.g.position.set(P.x+Math.sin(i*1.26-.6)*3.4,0,P.z+Math.cos(i*1.26-.6)*3.4)});for(const x of enemies)if(!live().slice(0,5).includes(x))x.dead=.001;
 const e=live()[0];`;
return [['1',hit('looseEnd')+`I.basicHit(e);await T(.9);return [st.eq.weapon.name,st.eq.weapon.shape,tfMarks.procs]})()`],
['2',hit('nineLamps')+`for(let i=0;i<6;i++){tfMarks.onCast('Q',{},P);await T(.2)}await T(1);return tfMarks.procs})()`],
['3',hit('justForNow')+`I.basicHit(e);await T(.7);return [tfMarks.procs,e.g.visible]})()`],
['4',hit('sayWhen')+`for(let i=0;i<8;i++){I.basicHit(e);await T(.1)}await T(.6);return tfMarks.procs})()`],
['5',`(async()=>{const I=await import('/js/game/index.js');tfMarks.onCast('S',{},I.player.position);await T(.12);return tfMarks.procs})()`,0]]})()
