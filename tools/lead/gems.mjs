import {open} from './harness.mjs';
const [,,dir,out]=process.argv;const g=await open(dir,`?play&zone=applebellGreen&lvl=20&stones`,{w:1366,h:768});const p=g.p;await g.load(240);
await p.evaluate(async()=>{window.GI=await import(location.origin+'/js/game/index.js');window.IT=await import(location.origin+'/js/stones/weaponDrops.js');});
const arms=process.env.UI?[]:[['Greatsword','sword'],['Warhammer','mace'],['Battle Axe','axe'],['Crystal Staff','staff'],['Longbow','bow'],['Kris','daggers'],['Broadsword','sword'],['Ember Wand','wand']];let k=0;
for(const [name] of arms){
 await p.evaluate(async n=>{const {st,recalc}=GI;st.eq.weapon={name:n,rar:'legendary',slot:'weapon',icon:'sword',sockets:4,stones:['fury:1','frost:3','venom:5',null],stats:{dmg:20,as:0},marks:[]};recalc();},name);
 for(let i=0;i<9;i++){await g.step(2,false);await p.waitForTimeout(90);}
 // close: camera beside the hero
 await p.evaluate(()=>{const {player}=GI;player.rotation.y=.6;window.CAM=C.camera.position.clone();});await g.step(1,true);await p.screenshot({path:`${out}_far${k}.png`,clip:{x:583,y:284,width:200,height:200}});
 k++;
}
await p.evaluate(()=>{const {st,recalc}=GI;const w=IT.makeWeapon(()=>.4,{rar:'epic',kinds:['sword'],level:20});w.sockets=4;w.stones=['fury:2','storm:3','echo:2','bloom:1'];st.eq.weapon=w;recalc();});
await p.keyboard.press('i');for(let i=0;i<8;i++){await g.step(3,false);await p.waitForTimeout(150);}await p.screenshot({path:out+'_bag.png'});await p.keyboard.press('i');await g.step(3,true);
await p.evaluate(async()=>{const u=await import(location.origin+'/js/stones/stoneUi.js');const h=GI.G.hero;h.stones.words=['wildfire','thunderspin'];h.stones.verses=['wildfire'];document.getElementById('stonecutter').style.display='grid';document.getElementById('stonecutter').classList.add('open');u.renderStonecutter(document.getElementById('stoneBody'),{hero:()=>h,weapon:()=>GI.st.eq.weapon,changed(){},toast(){},sfx(){},banner(){},tip:null,rng:Math.random});const lays=[...document.querySelectorAll('.lay')];lays[0]?.click();[...document.querySelectorAll('.lay')][0]?.click();});
await p.waitForTimeout(700);await p.screenshot({path:out+'_cut.png'});
console.log(g.errs.filter(e=>!e.includes("'color' has")).slice(0,5));await g.close();
