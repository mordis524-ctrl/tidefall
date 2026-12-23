import {paintTile,span} from './brush.js';

self.onmessage=async({data:{id,i,j,rich}})=>{
  try{
    const canvas=paintTile(i*span,j*span,i*60493+j*177903+5417,rich);
    // WebGL ignores flipY on ImageBitmap uploads.
    const image=await createImageBitmap(canvas,{imageOrientation:'flipY'});
    self.postMessage({id,image},[image]);
  }catch{self.postMessage({id});}
};
