// What a player would click next inside the dungeon "Just for Now" while its story waits for something to happen there (mouse.js asks).
globalThis.dungeonAim=async({P,scr,free,foes,mid,info})=>{
 const C=tfLand.checkroom,id=C?.room;if(!id||!C.line)return null;const {ROOMS}=await import('/js/data/dungeons/checkroom.js'),plan=ROOMS.find(r=>r.id===id),R=tfLand.rooms.room('check.'+id),L=C.line,H=tfLand.H,b=document.getElementById('doorAsk');
 const says=!b.hidden&&b.firstChild.textContent||'',press=why=>{const [x,y]=mid(b);return {do:'click',x,y,why:'button: '+says,...info};};
 if(/Take the bed|Let go/.test(says))return press();
 if(tfLand.carry.held&&tfLand.carry.held.throws){const f=foes[0]?.e.g.position||{x:P.x,z:P.z-3},[x,y]=scr(f.x,f.z);return {do:'fight',x,y,why:'throws '+tfLand.carry.held.name,...info};}
 const real=foes.filter(f=>!f.e.calm&&f.d<26&&f.e.g.visible);if(real[0]&&!L.S.free||real[0]&&id==='hoist'){const e=real[0].e.g.position,[x,y]=scr(e.x,e.z,.05);if(free(x,y))return {do:'fight',x,y,why:'foe '+real[0].e.def.name+' '+Math.round(real[0].e.hp)+' at '+real[0].d.toFixed(1),...info};}
 const v=P.z-R.z,hook=(c)=>({at:plan.cleats.find(q=>q.id===c).at,press:/rope/}),gate=g=>({at:plan.gates.find(q=>q.id===g).at,through:true});let t=null;
 if(id==='counter')t=gate('flap');if(id==='small')t=L.open('A')?gate('A'):hook('a');if(id==='porch')t=L.open('B')?gate('B'):hook('b');if(id==='heavy')t=L.open('C')?gate('C'):hook('c');
 if(id==='animals')t=L.open('E0')?gate('E0'):{at:[2,-1]};
 if(id==='longTerm')t=L.open('H0')?gate('H0'):v>4.6?(L.open('E')?{at:[-9,2.6]}:hook('e')):v>.8?(L.open('F')?{at:[9,-1.2]}:hook('f')):v>-3?(L.open('G')?{at:[-9,-6]}:hook('g')):{at:[0,-6]};
 if(id==='underT'){const left=['h1','h2','h3','h4'].find(h=>L.held(h));t=left&&!L.S.free?hook(left):gate('H');}
 if(id==='hoist')t={at:[0,6]};if(!t)return null;
 const goal=[R.x+t.at[0],R.z+t.at[1]],d=Math.hypot(goal[0]-P.x,goal[1]-P.z);
 if(t.press&&t.press.test(says)&&d<1.8)return press();
 // around the shelves: the shortest way over half meters
 const S=.5,k=(i,j)=>i+','+j,ok=(x,z)=>H.walk(x,z,null,null,true)&&H.clearAt(x,z)>.3,from=[Math.round(P.x/S),Math.round(P.z/S)],to=[goal[0]/S,goal[1]/S],q=[from],was=new Map([[k(...from),null]]);let end=null,near=1e9,best=from;
 for(let n=0;n<q.length&&n<6000;n++){const [i,j]=q[n],m=Math.hypot(i-to[0],j-to[1]);if(m<near){near=m;best=[i,j];}if(m<1.2){end=[i,j];break;}for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){const y=[i+a,j+c];if(was.has(k(...y))||!ok(y[0]*S,y[1]*S))continue;was.set(k(...y),[i,j]);q.push(y);}}
 const way=[];for(let c=end||best;c;c=was.get(k(...c)))way.unshift([c[0]*S,c[1]*S]);if(end&&t.through)way.push(goal);
 const seen=(a,c)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let s=.3;s<l;s+=.3)if(!ok(a[0]+(c[0]-a[0])*s/l,a[1]+(c[1]-a[1])*s/l))return false;return true;};
 for(let i=way.length-1;i>=0;i--){if(way[i]!==goal&&i&&!seen([P.x,P.z],way[i]))continue;const [x,y]=scr(...way[i]);if(!free(x,y)&&i)continue;return {do:'click',x,y,why:'walk (dungeon '+id+') '+d.toFixed(1),...info,to:goal,aim:way[i].map(v=>+v.toFixed(1))};}
 return {do:'wait',why:'cannot see the way (dungeon)',...info,to:goal};
};
