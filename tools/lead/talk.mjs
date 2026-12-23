import {open} from './harness.mjs';
const g=await open(process.argv[2],'?play&zone=bellwake&lvl=6',{w:1280,h:720});const p=g.p;await g.load(200);
await p.evaluate(async()=>{const {dialogue}=await import(location.origin+'/js/bellwake/dialogue.js');window.D=dialogue({act(){},lines:()=>['Else · the extra step','“I’m Else. All those steps became me. I’d like to stay for breakfast. After that… where do you think my feet should take me?”',[['Stay with us','inn',true],['See the road','road',true],['Leave','close']],'else']});D();});
await p.waitForTimeout(7000);await g.step(2,true);await p.screenshot({path:'/tmp/talk.png',clip:{x:0,y:330,width:640,height:360}});console.log(g.errs.filter(e=>!e.includes("'color' has")));await g.close();
