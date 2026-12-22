// Serve repository root over HTTP. Run with node + playwright and Three 0.170.0 installed locally.
// node tools/atelier/layers.mjs 1 [http://127.0.0.1:8140]
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const rank=Number(process.argv[2]),base=process.argv[3]||'http://127.0.0.1:8140';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage();
await page.goto(base+'/tools/atelier/');
await page.setContent('<script type="importmap">'+JSON.stringify({imports:{three:'/three/build/three.module.js'}})+'</script>');
const images=await page.evaluate(async rank=>{
  const T=await import('three'),{GLTFLoader}=await import('/three/examples/jsm/loaders/GLTFLoader.js');
  const gltf=await new GLTFLoader().loadAsync('/assets/models/blender/tidestone_'+rank+'.glb');
  const scene=gltf.scene, cam=new T.OrthographicCamera(-1,1,1,-1,.01,10);
  cam.position.z=3;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(1024,1024);
  const layers={};
  scene.traverse(o=>{
    if(o.isMesh){
      const isGem=o.material.name==='Crystal';
      o.material=new T.MeshBasicMaterial({map:o.material.map,side:T.DoubleSide});
      o.renderOrder=isGem?1:0;
    }
  });
  for(const crystal of [false,true]){
    // Setting extends under the beveled edge. Its depth masks the gem behind the prongs.
    scene.traverse(o=>{if(o.isMesh){
      o.visible=crystal||!o.renderOrder;
      o.material.colorWrite=Boolean(o.renderOrder)===crystal;
    }});
    renderer.render(scene,cam);
    const c=document.createElement('canvas');c.width=c.height=256;
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(renderer.domElement,0,0,256,256);
    if(crystal){
      const data=ctx.getImageData(0,0,256,256),d=data.data;
      for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=Math.round((d[i]+d[i+1]+d[i+2])/3);
      ctx.putImageData(data,0,0);
    }
    layers[crystal?'crystal':'setting']=c.toDataURL().split(',')[1];
  }
  return layers;
},rank);
for(const [k,s] of Object.entries(images))await writeFile('assets/models/blender/tidestone_'+rank+'_'+k+'.png',Buffer.from(s,'base64'));
await browser.close();
