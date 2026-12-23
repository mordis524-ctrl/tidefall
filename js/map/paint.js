// Painted layers are generated once per viewport or zone. No scene objects or shared RNG.
import {ink as c,style,townKeys} from '../data/worldMap.js';

export function sheet(w,h=w){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el.getContext('2d');
}
export function disc(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
}
export function poly(g,pts,fill,edge,width){
  g.beginPath();
  for(const [x,y] of pts)g.lineTo(x,y);
  g.closePath();
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
  if(fill){g.fillStyle=fill;g.fill();}
}
function dice(){
  let a=712;
  return ()=>((a=Math.imul(a,1664525)+1013904223|0)>>>0)/4294967296;
}
const random=dice(),taps=Float32Array.from({length:65536},random);
function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),i=a+256*b;
  let u=x-a,v=y-b;
  u*=u*(3-2*u);v*=v*(3-2*v);
  return (1-v)*((1-u)*taps[i&65535]+u*taps[i+1&65535])+v*((1-u)*taps[i+256&65535]+u*taps[i+257&65535]);
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));

// Warped banks of mist, broken highlights along the crests and fine flecks of light.
export function sky(w,h){
  const g=sheet(w,h),r=dice(),tones=c.mist.map(rgb),pixels=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=x/h,b=y/h,u=4*a+noise(a*6,b*5),v=6*b+noise(a*4+2,b*7);
    const n=.53*noise(u,v)+.26*noise(2*u,2*v)+.14*noise(4*u,4*v)+.07*noise(11*u,11*v);
    const f=Math.min(3.99,Math.max(0,(n-.22)*5.4+(.49-b)*.58));
    const i=Math.floor(f),j=4*(x+y*w),grain=8*r()-4;
    for(let k=0;k<3;k++)pixels.data[j+k]=tones[i][k]+(tones[i+1][k]-tones[i][k])*(f-i)+grain;
    pixels.data[j+3]=255;
  }
  g.putImageData(pixels,0,0);
  for(let i=0;i<w*h/1300;i++){
    const x=r()*w,y=r()*h;
    disc(g,x,y,.4+r(),c.pearl+'80');
    if(i%11===0)poly(g,[[x-3,y],[x-.5,y-1],[x,y-5],[x+.6,y-1],[x+3,y],[x+.4,y+1],[x,y+5],[x-.5,y+1]],c.text);
  }
  return g.canvas;
}

export function sea(g,w,h){
  const gradient=g.createLinearGradient(0,0,w*.4,h);
  gradient.addColorStop(0,c.teal);gradient.addColorStop(.6,c.sea);gradient.addColorStop(1,c.deep);
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
  const r=dice();
  for(let i=0;i<w*h/470;i++) {
    const x=r()*w,y=r()*h;
    g.fillStyle=i%4?c.foam+'30':c.mint+'70';g.fillRect(x,y,r()*9+1,.9);
  }
}

function brush(g,paths,width,color){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();
  for(const [a,b,...curve] of paths){g.moveTo(a,b);g.quadraticCurveTo(...curve);}
  g.stroke();
}

function valePaths(g,t,s){
  const paths=t.roads;
  brush(g,paths,s.road*1.8,c.grove+'88');brush(g,paths,s.road,c.path);
  brush(g,t.brook,s.water+2,c.bank);brush(g,t.brook,s.water,c.brook);
  brush(g,t.brook,s.water*.65,c.teal);brush(g,t.brook,.45,c.foam);
  for(const {at,yaw,long} of t.bridges){
    g.save();g.translate(...at);g.rotate(-yaw);
    const h=s.bridge*long,w=s.width;
    g.fillStyle=c.night;g.fillRect(-w*.7,-h/2-.4,w*1.4,h+.8);
    g.fillStyle=c.beam;g.fillRect(-w*.6,-h/2,w*1.2,h);
    g.fillStyle=c.timber;
    for(let j=0;j<7;j++)g.fillRect(-w*.38,-h/2+j*h/7,w*.76,h/9);
    g.restore();
  }
}

function townPaths(g,zone,s){
  const rand=dice();
  for(const {type,x,z} of zone.pieces){
    if(type==='townCobblestonePath'){
      g.fillStyle=c.path;g.fillRect(x-s.tile/2,z-s.tile/2,s.tile,s.tile);
      for(let i=0;i<14;i++){
        const px=x+(rand()-.5)*s.tile,pz=z+(rand()-.5)*s.tile;
        g.fillStyle=i%3?c.timber+'31':c.text+'9f';
        g.beginPath();g.roundRect(px,pz,.24+rand()*.33,.12+rand()*.21,.07);g.fill();
      }
    }else if(townKeys[type]){
      g.fillStyle=c.grove;g.beginPath();g.roundRect(x-2,z-1.4,4,3.5,.65);g.fill();
      poly(g,[[x-2,z-1],[x,z-2],[x+2,z-1],[x+1.6,z+1.3],[x-1.6,z+1.3]],c.blossom,c.timber,.25);
    }
  }
}

// Soft atlas washes use the zone's own biome colors and shoreline predicate.
export function landscape(model){
  if(model.zone.chart)return model.zone.chart(model.bounds,style.artSize);   // ISLAND: draws itself
  const {zone,spec,bounds:[l,t,r,b],vale}=model,land=vale?.terrain;
  const scale=style.artSize/Math.max(r-l,b-t),w=Math.ceil((r-l)*scale),h=Math.ceil((b-t)*scale);
  const g=sheet(w,h),rand=dice();
  const colors=new Map(),pixels=g.createImageData(w,h);
  const unit=land?spec.road:spec.tile*.35;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=l+i/scale,z=t+j/scale;
    if(land&&!land.inside(x,z))continue;
    const a=x/unit,b=z/unit,n=noise(a*.1,b*.13),m=noise(a*.4,b*.45);
    const palette=land?.tints(x+(n-.5)*10,z+(m-.5)*8);
    if(!colors.has(palette))colors.set(palette,palette?[rgb(palette[1]),rgb(palette[2])]:[rgb(c.land),rgb(c.grass)]);
    const [low,high]=colors.get(palette),v=.63*n+.26*m+.11*noise(a,b);
    const k=(j*w+i)*4;
    for(let f=0;f<3;f++)pixels.data[k+f]=low[f]+(high[f]-low[f])*v+rand()*10-5;
    pixels.data[k+3]=255;
  }
  g.putImageData(pixels,0,0);g.globalCompositeOperation='source-atop';
  g.scale(scale,scale);g.translate(-l,-t);g.lineCap=g.lineJoin='round';
  for(let i=0;i<(r-l)*(b-t)/(unit*unit*6);i++){
    const x=l+rand()*(r-l),z=t+rand()*(b-t);
    const p=land?.tints(x,z),hue=p?.[rand()<.55?4:5]||c.blossom;
    const blossom=rand()<.19;
    for(let j=0;j<4;j++){
      const a=x+rand()*unit*2.5,y=z+rand()*unit*2,rad=unit*(rand()*.6+.34);
      disc(g,a,y,rad,c.shadow+'45');disc(g,a,y-rad*.38,rad*.92,blossom?hue:c.grove+'b0');
      disc(g,a-rad*.23,y-rad*.83,rad*.56,blossom?c.text+'a0':c.grass+'9a');
    }
  }
  if(land)valePaths(g,land,spec);
  else townPaths(g,zone,spec);
  return g.canvas;
}

export function island(g,x,y,r,color,seed){
  const rim=[];
  for(let i=0;i<100;i++){
    const a=i*Math.PI/50,dx=Math.cos(a),dy=Math.sin(a),d=r*(.58+.56*noise(dx*3+seed,dy*3)+.07*Math.cos(13*a));
    rim.push([x+dx*d,y+dy*d*.72]);
  }
  g.lineJoin='round';
  for(const [size,tone] of [[.35,c.foam+'42'],[.23,c.teal],[.11,c.shoal],[.05,c.text]])poly(g,rim,null,tone,r*size);
  const grad=g.createLinearGradient(x,y-r*.7,x,y+r*.7);
  grad.addColorStop(0,color);grad.addColorStop(.52,c.land);grad.addColorStop(1,c.grove);
  poly(g,rim,grad);
  const rand=dice();
  for(let i=0;i<28;i++){
    const a=rand()*6.28,q=rand()*.7,px=x+Math.sin(a)*q*r,py=y+Math.cos(a)*q*r*.68;
    disc(g,px,py,r*.07,c.shadow+'65');disc(g,px,py-r*.05,r*.06,i%4?c.grass:color);
  }
}
