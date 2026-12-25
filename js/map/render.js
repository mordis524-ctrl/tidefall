import { drawIcon } from '../ui/icons.js';
import { zoomOf } from '../ui/size.js';
import { world, ink as c, style } from '../data/worldMap.js';
import { sheet, landscape, disc, poly, sky, sea, island } from './paint.js';

const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const middle=([l,t,r,b])=>[(l+r)/2,(t+b)/2];

function projection([l,t,r,b],w,h,focus,zoom,margin){
  const k=Math.min((w-margin*2)/(r-l),(h-margin*2)/(b-t))*zoom;
  const center=focus||middle([l,t,r,b]);
  const point=([x,z])=>[w/2+(x-center[0])*k,h/2+(z-center[1])*k];
  return {k,point,center};
}

function compass(g,x,y,r){
  g.save();g.translate(x,y);
  disc(g,0,0,r,c.deep+'70');
  g.lineWidth=.9;g.strokeStyle=c.gold+'99';g.stroke();
  for(let i=0;i<8;i++){
    const s=r*(i%2?.52:1.16);
    poly(g,[[-r*.16,0],[0,-s],[0,0]],i?c.foam:c.gold);
    poly(g,[[r*.16,0],[0,-s],[0,0]],i?c.teal:c.text);
    g.rotate(Math.PI/4);
  }
  disc(g,0,0,r*.17,c.gold);
  g.font='bold 13px Fraunces,serif';g.fillStyle=c.text;
  g.textAlign='center';g.fillText('N',0,-r*1.35);
  g.restore();
}

function arrow(g,[x,y],yaw,r){
  g.save();g.translate(x,y);g.rotate(Math.PI-yaw);
  disc(g,0,0,r*1.44,c.deep+'bb');
  g.strokeStyle=c.mint;g.lineWidth=1.2;g.stroke();
  g.shadowColor=c.mint;g.shadowBlur=7;
  poly(g,[[0,-r*1.15],[r*.8,r*.9],[0,r*.54],[-r*.8,r*.9]],c.pearl,c.night,3);
  poly(g,[[0,-r*.9],[0,r*.46],[-r*.58,r*.71]],c.mint);
  g.restore();
}

function badge(g,p,x,y,r,hot){
  if(hot){g.shadowColor=p.color;g.shadowBlur=12;}
  disc(g,x,y,r,c.deep);
  g.lineWidth=hot?2.5:1.4;g.strokeStyle=hot?c.pearl:p.color;g.stroke();g.shadowBlur=0;
  drawIcon(g,p.icon,{x,y,size:r*1.62,ink:p.color,halo:c.deep});
}
function tag(g,w,h,x,y,text,color,weight=13){
  g.font='700 '+weight+'px Nunito,sans-serif';g.textAlign='center';
  const width=g.measureText(text).width+20;
  x=clamp(x,width/2+4,w-width/2-4);y=clamp(y,15,h-15);
  g.fillStyle=c.night+'e8';g.beginPath();g.roundRect(x-width/2,y-12,width,24,12);g.fill();
  g.fillStyle=color;g.fillText(text,x,y+4.5);
}

// A soft cut through the mist, with a broken edge so the sampled grid never shows.
function wipe(g,point,at,r){
  const [x,y]=point(at);
  if(x < -r || y < -r || x>g.canvas.width+r || y>g.canvas.height+r)return;
  const grad=g.createRadialGradient(x,y,r*.65,x,y,r);
  grad.addColorStop(0,c.pearl);grad.addColorStop(1,c.pearl+'00');
  disc(g,x,y,r,grad);
}
function floor(g,m,point){
  const current=m.dungeon.info().cur;
  for(const p of m.corridors)poly(g,p.map(point),c.room,c.wall,2);
  for(const r of m.rooms){
    const hot=current===r.i;
    const rim=r.poly.map(point),xs=rim.map(p=>p[0]),ys=rim.map(p=>p[1]);
    const top=Math.min(...ys),bottom=Math.max(...ys);
    const wash=g.createLinearGradient(0,top,0,bottom);
    wash.addColorStop(0,hot?c.shoal:c.room);
    wash.addColorStop(.65,hot?c.active:c.sea);
    wash.addColorStop(1,c.deep);
    poly(g,rim,wash,hot?c.gold:c.wall,hot?5:2);
    if(!hot)continue;
    const mid=middle([Math.min(...xs),top,Math.max(...xs),bottom]);
    const inset=rim.map(p=>p.map((v,i)=>mid[i]+(v-mid[i])*.91));
    g.save();g.setLineDash([3,5]);poly(g,inset,null,c.text+'99',1.2);g.restore();
  }
}

// SPEED: asking clientWidth makes the browser work out the whole page's layout. The size is kept and only asked for again after it changed.
const sizes=new WeakMap();
export function sizeOf(el){
  let s=sizes.get(el);
  if(!s){s={w:0,h:0,old:true};sizes.set(el,s);new ResizeObserver(()=>{s.old=true;}).observe(el);}
  if(s.old||!s.w||!s.h){s.w=el.clientWidth;s.h=el.clientHeight;s.old=false;}
  return s;
}

// A soft red light that breathes, twice in three seconds. Outside the small map it sits on its edge, on that side.
function alarm(g,[x,y],w,h){
  const m=15,cx=w/2,cy=h/2,dx=x-cx,dy=y-cy,k=Math.min(1,(w/2-m)/Math.max(1e-3,Math.abs(dx)),(h/2-m)/Math.max(1e-3,Math.abs(dy)));
  x=cx+dx*k;y=cy+dy*k;const beat=.5-.5*Math.cos(performance.now()/1000*Math.PI*1.33),r=9+9*beat,f=g.createRadialGradient(x,y,1,x,y,r);
  f.addColorStop(0,'#ff3046');f.addColorStop(.35,'#ff3046bb');f.addColorStop(1,'#ff304600');
  g.save();g.globalAlpha=.35+.65*beat;g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.globalAlpha=.6+.4*beat;g.fillStyle='#ffe3dc';g.beginPath();g.arc(x,y,3.2,0,7);g.fill();g.restore();
}
export function painter(canvas,model,mini=false){
  let hits=[],w,h,back,fog,clouds,stamp;
  function draw({blink,overall,focus,zoom=1,at,yaw,pins,log,hot}){
    ({w,h}=mini?sizeOf(canvas):{w:canvas.clientWidth,h:canvas.clientHeight});
    if(!w||!h)return;
    const pixel=mini?2:Math.min(2,Math.max(1,devicePixelRatio));
    if(!back||back.width!==w||back.height!==h){
      canvas.width=w*pixel;canvas.height=h*pixel;
      back=sheet(w,h).canvas;sea(back.getContext('2d'),w,h);
      clouds=sky(w,h);fog=sheet(w,h);
    }
    const g=canvas.getContext('2d');
    g.setTransform(pixel,0,0,pixel,0,0);
    g.lineJoin='round';g.lineCap='round';
    g.drawImage(back,0,0);
    const box=overall?world.extent:model.bounds;
    const {k,point,center}=projection(box,w,h,focus,zoom,mini?18:style.margin);
    const here=point(at);
    g.save();
    // Meridians and rhumb lines sit beneath the islands.
    g.lineWidth=1;g.strokeStyle=c.foam+'26';
    for(let i=0;i<12;i++){
      g.beginPath();g.moveTo(w*.5,h*.46);
      g.lineTo(w*.5+w*Math.cos(i*Math.PI/6),h*.46+w*Math.sin(i*Math.PI/6));g.stroke();
    }
    if(overall){
      for(const p of pins){
        const from=pins.find(d=>d.id===p.from);
        if(!from)continue;
        g.beginPath();g.moveTo(...point(from.at));g.lineTo(...point(p.at));
        g.setLineDash([2,7]);g.lineWidth=2;g.strokeStyle=c.gold;g.stroke();g.setLineDash([]);
      }
      for(const p of pins)island(g,...point(p.at),p.size*k*.7,p.color,p.at[0]);
    }else if(model.dungeon)floor(g,model,point);
    else if(model.mode==='arena')poly(g,model.arena.map(point),c.room,c.wall,2);
    else{
      model.art??=landscape(model);
      const [l,t,r,b]=box;
      g.shadowColor=c.foam;g.shadowBlur=10;
      g.drawImage(model.art,...point([l,t]),(r-l)*k,(b-t)*k);
    }
    g.restore();
    fog.globalCompositeOperation='source-over';fog.drawImage(clouds,0,0);
    fog.globalCompositeOperation='destination-out';
    if(overall){
      for(const p of pins){
        wipe(fog,point,p.at,k*p.size*1.45);
        const from=pins.find(d=>d.id===p.from);
        if(from)for(let i=1;i<8;i++)wipe(fog,point,p.at.map((x,j)=>x+(from.at[j]-x)*i/8),k*6);
      }
    }else{
      // Stamp a single cached brush for every visited cell, even on a long journey.
      const radius=k*model.spec.sight;
      if(!stamp){
        const brush=sheet(style.brush);
        wipe(brush,a=>a,[style.brush/2,style.brush/2],style.brush/2);
        stamp=brush.canvas;
      }
      for(const a of log.points){
        const [x,y]=point(a);
        if(x+radius>=0&&x-radius<w&&y+radius>=0&&y-radius<h)
          fog.drawImage(stamp,x-radius,y-radius,radius*2,radius*2);
      }
      if(model.dungeon)for(const i of log.rooms){
        const r=model.rooms[i];
        if(r)poly(fog,r.poly.map(point),c.pearl,c.pearl,6);
      }
    }
    g.drawImage(fog.canvas,0,0);
    compass(g,mini?19:44,mini?33:60,mini?10:23);
    hits=[];
    const r=mini?style.smallPin:style.pin;
    for(const p of pins){
      const [x,y]=point(p.at);
      if(mini&&(p.small||p.here||p.room!=null))continue;
      if(x<r||y<r||x>w-r||y>h-r)continue;
      if(mini&&Math.hypot(x-here[0],y-here[1])<r*2.25)continue;
      const hh={x,y,p};
      if(!overall&&Math.hypot(x-here[0],y-here[1])<r*2.45){
        hh.x=x+(x<here[0]?-1:1)*r*2.6;
        g.strokeStyle=p.color;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(hh.x,y);g.stroke();
      }
      // Retain the bell's true location when an adjacent discovery is crowded.
      const conflict=(u,v)=>hits.some(a=>Math.hypot(u-a.x,v-a.y)<2*r);
      if(!overall&&conflict(hh.x,hh.y)){
        if(mini)continue;
        for(let i=0;i<8;i++){
          const u=x+r*2.2*Math.cos(i*Math.PI/4),v=y+r*2.2*Math.sin(i*Math.PI/4);
          if(conflict(u,v)||Math.hypot(u-here[0],v-here[1])<2.5*r)continue;
          g.strokeStyle=p.color;g.lineWidth=1.2;
          g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
          hh.x=u;hh.y=v;break;
        }
      }
      hits.push(hh);
    }
    // Draw travel targets last and pick them first.
    hits.sort((a,b)=>Number(a.p.bell!=null)-Number(b.p.bell!=null));
    for(const {x,y,p} of hits){
      if(p.seal){model.marks.draw(g,p,x,y,r,hot===p,mini);if(!mini&&hot!==p)tag(g,w,h,x,y+r*2.25,p.seal.note,p.seal.ink,12);continue;}   // MARKS
      badge(g,p,x,y,overall?style.worldPin:p.minor?r*.78:r,hot===p||p.here);
      if(overall)tag(g,w,h,x,y+34,p.name,c.text,15);
    }
    if(blink&&mini)alarm(g,point(blink.at),w,h);   // FLUTTER: a boss far too strong, for a few seconds
    if(!overall)arrow(g,here,yaw,mini?style.smallArrow:style.arrow);
    if(!mini){
      const target=hits.find(hit=>hit.p===hot);
      if(target)tag(g,w,h,target.x,target.y-34,target.p.seal?.note||target.p.name,c.gold);
      else if(here[0]>=0&&here[0]<=w&&here[1]>=0&&here[1]<=h)
        tag(g,w,h,here[0],here[1]+(overall?-36:here[1]<50?35:-35),'You are here',c.mint);
    }
    return {k,center,hits};   // MARKS: hits
  }
  function pick(e){
    const b=canvas.getBoundingClientRect(),z=zoomOf(canvas),mx=(e.clientX-b.left)/z,my=(e.clientY-b.top)/z;
    return hits.findLast(({x,y})=>Math.hypot(x-mx,y-my)<(mini?12:19))?.p;
  }
  return {draw,pick};
}
