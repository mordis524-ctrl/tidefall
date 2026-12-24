// what a player would click now: {do:'click',x,y,why} | {do:'key',key} | {do:'wait'} | {do:'done'}
const line=b=>b.textContent.replace(/\s+/g,' ').trim();
globalThis.mouseAim=async(giver,want=null,near=11)=>{
 const {camera,renderer}=await import('/js/core.js'),cv=renderer.domElement,{raise}=await import('/js/land/lift.js'),g=await import('/js/game/index.js'),{Vector3}=await import('three');
 const S=tfLand.story,q=S.quests,P=tfLand.player.position,st=tfLand.st,T=q.state();
 const scr=(x,z,h=0)=>{const v=new Vector3(x,raise(x,z)+h,z).project(camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z<1];};
 const free=(x,y)=>x>8&&y>8&&x<innerWidth-8&&y<innerHeight-8&&document.elementFromPoint(x,y)===cv;
 const mid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};
 const info={scene:T.talk?.scene||null,line:T.talk?.n,at:[+P.x.toFixed(1),+P.z.toFixed(1)],hp:Math.round(g.G.hero?.hp??st.hp??0),q:T.tracked&&[T.tracked.id,T.tracked.step]};
 const book=document.querySelector('#qBook[open] .qClose')||[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^Back to the/.test(b.textContent.trim()));if(book){const [x,y]=mid(book);return {do:'click',x,y,why:'closes a window',...info};}
 if(st.dead){const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/again|rise|wake|back/i.test(b.textContent));return {do:b?'click':'wait',...(b?{x:mid(b)[0],y:mid(b)[1]}:{}),why:'dead',...info};}
 if(T.talk&&q.talking){const as=[...document.querySelectorAll('.qAnswer')].filter(b=>!b.disabled&&b.offsetParent);
  if(as.length){const can=as.filter(b=>!b.classList.contains('shut')),tried=globalThis.triedAnswers??={},key=b=>T.talk.scene+'/'+line(b),n=b=>(tried[key(b)]||0)+(/not right now|come back later|not today|later\.|leave it|not yet|maybe later/i.test(line(b))?.5:0);
   const w=want&&can.find(b=>new RegExp(want,'i').test(line(b))),least=Math.min(...can.map(n)),good=can.filter(b=>n(b)===least),b=w||good[Math.floor(Math.random()*good.length)];if(!b)return {do:'wait',why:'only shut answers',...info};tried[key(b)]=(tried[key(b)]||0)+1;const [x,y]=mid(b);return {do:'click',x,y,why:'answer: '+line(b).slice(0,60),all:as.map(b=>line(b).slice(0,40)),...info};}
  const b=document.getElementById('qTalk'),bb=b.firstElementChild||b;const c=document.elementsFromPoint(innerWidth*.6,innerHeight*.5);return {do:'click',x:innerWidth*.6,y:innerHeight*.55,why:'next',...info};}
 const foes=g.enemies.filter(e=>!e.dead&&!e.calm&&!(e.spawn<1)).map(e=>({e,d:Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)})).sort((a,b)=>a.d-b.d),foe=foes[0];
 if(foe&&(T.fighting||S.duels.on||foe.d<5)&&foe.d<26){const e=foe.e.g.position,[x,y]=scr(e.x,e.z,.05);if(free(x,y))return {do:'fight',x,y,why:'foe '+(foe.e.def.name)+' '+foe.e.hp+' at '+foe.d.toFixed(1),...info};}
 if(S.duels.on)return {do:'wait',why:'duel',...info};
 if(tfLand.checkroom?.on&&!tfLand.rooms.moving){const g=q.goal(),same=g&&tfLand.rooms.spaces.at(...g.at)?.id===tfLand.rooms.here?.id;if(!same){const a=await dungeonAim({P,scr,free,foes,mid,info});if(a)return a;}}
 let to=giver?null:q.goal()||(k=>k&&{at:k})(globalThis.seek?.[T.tracked&&T.tracked.id.split('.')[1]+'/'+T.tracked.step]),who=to?.person;if(giver){const w=T.tracked||!q.goal()?q.where(giver):q.goal().at;if(!w)return {do:'done',why:'nobody: '+giver,...info};to={at:[w[0],w[2]??w[1]],person:giver};who=giver;if(w.length===2)to.at=[w[0],w[1]];}
 if(!to)return {do:'done',...info};
 const here=tfLand.rooms.here?.id||null,there=tfLand.rooms.spaces.at(...to.at)?.id||null,button=document.getElementById('doorAsk');
 let goal=to.at;if(!here&&!button.hidden&&/Go in/.test(button.textContent)&&!q.goal()?.person&&Math.hypot(to.at[0]-P.x,to.at[1]-P.z)<2){const [x,y]=mid(button);return {do:'click',x,y,why:'door: '+button.textContent,...info};}
 if(here!==there){if(!button.hidden&&(here?/outside/.test(button.textContent):tfLand.rooms.near?.id===there)){const [x,y]=mid(button);return {do:'click',x,y,why:'door: '+button.textContent,...info};}goal=here?tfLand.rooms.room(here).inner:tfLand.rooms.room(there).door;who=null;}
 if(tfLand.rooms.moving)return {do:'wait',why:'door',...info};
 const d=Math.hypot(goal[0]-P.x,goal[1]-P.z);
 if(who&&d<12){for(const h of [1,.7,1.3,.3]){const [x,y]=scr(...goal,h);if(free(x,y))return {do:'click',x,y,why:'person '+(typeof who==='string'?who:who.id||'')+' '+d.toFixed(1),...info,to:goal};}}
 // along the light on the ground
 let way=here?S.inRoom([P.x,P.z],goal.slice(0,2)):S.ways.find([P.x,P.z],goal,tfLand.views.lift.hero.under)||[[P.x,P.z],goal],left=near,best=null;
 for(let i=1;i<way.length&&left>0;i++){const a=way[i-1],b=way[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||.001;for(let s=0;s<=l&&s<=left;s+=.8){const x=a[0]+(b[0]-a[0])*s/l,z=a[1]+(b[1]-a[1])*s/l,c=scr(x,z);if(free(c[0],c[1])&&c[2])best=[x,z,c];}if(l<=left){const c=scr(...b);if(free(c[0],c[1]))best=[b[0],b[1],c];}left-=l;}
 if(!best)return {do:'wait',why:'cannot see the way',...info,to:goal,feet:scr(P.x,P.z).map(v=>+v),under:(e=>e&&(e.id||e.className||e.tagName))(document.elementFromPoint(...scr(P.x,P.z).slice(0,2).map(v=>isFinite(v)?v:0)))};
 return {do:'click',x:best[2][0],y:best[2][1],why:'walk '+d.toFixed(1),...info,to:goal,aim:best.slice(0,2).map(x=>+x.toFixed(1))};
};
