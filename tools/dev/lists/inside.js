(async(ids,extra)=>{const T=s=>new Promise(r=>setTimeout(r,s*1000));for(let i=0;i<200&&document.getElementById('load');i++)await T(.5);const L=tfLand,out=[];
for(const id of ids){const r=L.rooms.room(id);const race=(p,s,n)=>Promise.race([p,T(s).then(()=>{throw Error('slow: '+n)})]);try{L.go(r.door[0],r.door[1]);await T(2);out.push(document.getElementById('doorAsk').textContent);await race(L.rooms.go(id),40,'go');await T(3);out.push(L.rooms.here?.id);}catch(e){out.push(e.message);}}
if(extra)out.push(await eval(extra));const i=L.renderer.info.render;out.push(i.calls,i.triangles);return out;})
