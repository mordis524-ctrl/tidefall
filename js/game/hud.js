// Health and cooldown bars, damage numbers, loot labels, toast and banner fade.
import { $, camera } from '../core.js';
import { say } from '../ui/say.js';   // SPEED
import { raise } from '../land/lift.js';   // LAND: names and numbers on hills
import { createSight } from '../marks/sight.js';   // no name of a drop shows through a wall
import { updLowHealth } from '../lowHealth.js';
import { GLASS } from '../hud/glassTide.js';   // GLASS TIDE: the new look (switch in js/data/newLooks.js)
import { createHeroBar } from '../hud/heroBar.js';
import { createBossBar } from '../hud/bossBar.js';
import { createStatusRow } from '../hud/statusRow.js';   // STATUS: buffs and status effects (switch statusRow)
import { status, HERO, FRIEND } from '../status/store.js';
import { NEW } from '../data/newLooks.js';
import { createSayTips } from '../hud/sayTip.js';   // SAY IT (switch smallFixes)
import { createAbilityTips } from '../hud/abilityTip.js';   // ABILITY TIP (switch abilityTips)
import { treeBonus } from '../skillTree.js';
import { menuOpen } from '../menus.js';
import { G, bossScene, gLoot, inv, nums, player, potionHeal, st, stones, tmpV, learning } from './index.js';

export const heroBar=GLASS&&createHeroBar();
export const bossBar=GLASS&&createBossBar();   // skins: js/data/bossBars.js

// STATUS: the same row three times: over the hero's bar, under the boss bar, under the friend's bar
const rows=NEW.statusRow?{hero:createStatusRow({className:'srOfHero',split:true,clearOf:'#abil small,#abil .ab'}),boss:createStatusRow({className:'srOfBoss',foe:true}),friend:createStatusRow({className:'srOfFriend',foe:true,most:6})}:null;
if(rows){document.documentElement.classList.add('statusLooks');$('bottom').append(rows.hero.el);$('bossBar').append(rows.boss.el);document.querySelector('#coop .coFriend')?.append(rows.friend.el);}
const hpI=$('hpb').querySelector('i'),hpS=$('hpb').querySelector('span'),xpI=$('xpb').querySelector('i');
// SPEED: asking the page whether the bar shows makes it work out its whole layout again when anything on it has changed. So it is asked eight times a second, and at the very start of a picture
// (js/game/start.js), before anything of the new one is written: then the page still knows the answer. Asked in updateHud it cost up to 14 ms, eight times a second (Dec 29)
let barAt=-9,barShows=true;const askBar=$('bottom').checkVisibility.bind($('bottom'));$('bottom').checkVisibility=()=>barShows;
export function lookAtHud(){if(Math.abs(G.t-barAt)>.12){barAt=G.t;barShows=askBar({checkVisibilityCSS:true});}}
// ABILITY TIP: what an ability does, over its button. Works only while it is open
if(NEW.abilityTips)createAbilityTips({now:()=>({hero:G.hero,kit:G.kit,st,quick:stones.cdMul()*(1-treeBonus(G.hero,'cdr')),heal:potionHeal()}),
  blocked:()=>{const l=$('load');return !G.hero||!G.running||st.dead||menuOpen()||bossScene.active||inv.classList.contains('open')||(l&&l.style.opacity!=='0');}});
// SAY IT: big bubbles for everything else you point at (js/hud/sayTip.js)
if(NEW.smallFixes)createSayTips({blocked:()=>!G.hero||!G.running||menuOpen()||bossScene.active||inv.classList.contains('open'),spots:[
  ['.gtPearl',()=>['Level '+st.lvl,`${Math.floor(st.xp).toLocaleString('en-US')} of ${Math.round(st.next).toLocaleString('en-US')} experience to level ${st.lvl+1}. The beads under your health fill up as you fight and finish stories.`]],
  ['.gtGold',()=>['Gold','Enemies and chests drop it. Spend it with the shopkeepers.']],
  ['.gtLife',()=>['Health',`${Math.ceil(st.hp)} of ${Math.round(st.maxHp)}. Press ${$('aP').querySelector('small')?.textContent||'2'} to drink a potion. You have ${st.pots}.`]]]});
const potCdEl=$('aP').querySelector('.cd');
// The name of a drop is written on top of the picture: behind a wall or a hill it isn't shown. Asked eight times a second, at the name and at the thing itself: one of the two in sight is enough
let sight=null;
function behindWall(gi,dt){sight??=createSight({G,camera,player,raise});if((gi.look=(gi.look??0)-dt)<=0){gi.look=.12;const p=gi.g.position,y=p.y+raise(p.x,p.z);gi.behind=sight.hidden(p.x,y+1,p.z)&&sight.hidden(p.x,y+.45,p.z);}return gi.behind;}
const cdEls={};
for(const k of ['Q','W','E','R','S'])cdEls[k]=$('a'+k).querySelector('.cd');
// Bars, cooldowns, damage numbers, loot labels, toast and banner fade.
export function updateHud(dt){learning.update(dt);   // UNLOCK
  if(heroBar&&G.hero){if($('bottom').checkVisibility({checkVisibilityCSS:true}))heroBar.update(st,G.kit,G.hero.name,dt);bossBar.update(G.boss||G.barFoe,dt);}
  if(rows){rows.hero.update(status.list(HERO),dt);const foe=G.boss||G.barFoe;rows.boss.update(foe?status.list(foe):[],dt);rows.friend.update(status.list(FRIEND),dt);}
  updLowHealth(st,dt);hpI.style.width=(st.hp/st.maxHp*100)+'%';say(hpS,Math.ceil(st.hp)+' / '+st.maxHp);xpI.style.width=(st.xp/st.next*100)+'%';
  for(const k in cdEls)cdEls[k].style.setProperty('--p',(st.cd[k]/G.kit[k].cooldownSeconds*100)+'%');potCdEl.style.setProperty('--p',(st.potCd*100)+'%');
  for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.t+=dt;n.p.y+=dt*1.6;tmpV.copy(n.p);tmpV.y+=raise(n.p.x,n.p.z);tmpV.project(camera);n.d.style.left=((tmpV.x+1)/2*innerWidth)+'px';n.d.style.top=((1-tmpV.y)/2*innerHeight)+'px';n.d.style.opacity=1-n.t/.9;
    if(n.t>.9){n.d.remove();nums.splice(i,1);}}
  for(const gi of gLoot){gi.gem.rotation.y+=dt*2;gi.gem.position.y=.45+Math.sin(G.t*3)*.06;tmpV.copy(gi.g.position);tmpV.y+=1+raise(tmpV.x,tmpV.z);tmpV.project(camera);
    const vis=tmpV.z<1&&Math.abs(tmpV.x)<1.1&&Math.abs(tmpV.y)<1.1&&!behindWall(gi,dt);gi.l.style.display=vis?'block':'none';if(vis){gi.l.style.left=((tmpV.x+1)/2*innerWidth)+'px';gi.l.style.top=((1-tmpV.y)/2*innerHeight)+'px';}}
  if(G.toastT>0){G.toastT-=dt;if(G.toastT<=0)$('toast').style.opacity=0;}
  if(G.bannerT>0){G.bannerT-=dt;if(G.bannerT<=0)$('banner').style.opacity=0;}
}
