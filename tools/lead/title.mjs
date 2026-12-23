import {open} from '/home/claude/work/harness.mjs';
const g=await open('/home/claude/tidefall','',{w:1280,h:720});for(let i=0;i<60;i++){await g.step(2,true).catch(()=>{});await g.p.waitForTimeout(400);}await g.p.screenshot({path:'/tmp/title.jpg',type:'jpeg'});console.log('errors',g.errs.filter(e=>!e.includes("'color' has")).slice(0,4));await g.close();
