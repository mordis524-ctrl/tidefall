// THE BRUSH: small canvas painters for the quest screens. Everything is painted once and kept; only the tide in the talk panel moves.
// Colors come in through a `look` (js/data/questLook.js).
export const dpr=()=>Math.min(2,Math.max(1,devicePixelRatio||1));
export function seeded(text){let a=7;for(const c of String(text))a=Math.imul(a^c.charCodeAt(0),16777619);
  return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function canvas(w,h,c=document.createElement('canvas')){const k=dpr();c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.style.width=w+'px';c.style.height=h+'px';
  const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);return [c,g];}

// One stroke of a wide dry brush from a to b: a bundle of bristles, each starting and ending a little on its own.
export function stroke(g,rnd,[x0,y0],[x1,y1],width,color,alpha=.5,bend=0){
  const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=Math.max(4,Math.round(width/1.7));
  g.save();g.strokeStyle=color;g.lineCap='round';const full=alpha>=.95;
  if(full){                                                    // a loaded brush: a solid belly, only the ends run dry
    g.fillStyle=color;g.beginPath();const e=(t,k)=>[x0+dx*t+nx*(k*width*.47+bend*Math.sin(t*Math.PI)),y0+dy*t+ny*(k*width*.47+bend*Math.sin(t*Math.PI))],pts=[];
    for(let i=0;i<=12;i++)pts.push(e(.07+.8*i/12,-1+rnd()*.06));for(let i=12;i>=0;i--)pts.push(e(.05+.84*i/12,1-rnd()*.06));pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();
  }
  for(let i=0;i<n;i++){
    const k=(i/(n-1)-.5)*2,o=k*width/2,edge=Math.sqrt(1-k*k*.8),a=rnd()*.09*(2-edge),b=1-rnd()*.16*(2-edge),j=(rnd()-.5)*1.2,c=bend*(1-k*k*.2);
    const at=t=>[x0+dx*t+nx*(o+j+c*Math.sin(t*Math.PI)),y0+dy*t+ny*(o+j+c*Math.sin(t*Math.PI))];
    g.globalAlpha=full?1:alpha*(.55+rnd()*.45);g.lineWidth=width/n*(1.1+rnd()*1.2);
    g.beginPath();g.moveTo(...at(a));g.quadraticCurveTo(...at((a+b)/2).map((v,m)=>v+(m?ny:nx)*bend*.3),...at(b));g.stroke();
  }
  g.restore();
}
// A piece of painted water, w x h.
export function wash(w,h,look,seed='wash',{light=1,motes=0}={}){
  const [c,g]=canvas(w,h),rnd=seeded(seed),s=look.strokes;
  const b=g.createLinearGradient(0,0,w*.55,h*1.15);look.base.forEach((x,i)=>b.addColorStop(i/(look.base.length-1),x));g.fillStyle=b;g.fillRect(0,0,w,h);
  const n=Math.round(10+w*h/5200),wide=Math.min(46,Math.max(9,h*.2));
  for(let i=0;i<n;i++){                                         // light strokes stay up on the left, deep ones sink to the right
    const x=rnd()*w*1.1-w*.1,y=rnd()*h,far=Math.min(.999,Math.max(0,(x/w*.45+y/h*.55)+(rnd()-.5)*.45)),len=w*(.16+rnd()*.3);
    stroke(g,rnd,[x,y],[x+len,y+(rnd()-.62)*h*.16],wide*(.5+rnd()*.8),s[Math.floor(far*s.length)],.12+rnd()*.17,(rnd()-.5)*h*.1);
  }
  const lit=g.createRadialGradient(w*.16,-h*.1,0,w*.16,-h*.1,Math.max(w,h)*.62);lit.addColorStop(0,`rgba(255,255,255,${.2*light})`);lit.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=lit;g.fillRect(0,0,w,h);
  for(let i=0;i<motes;i++){const x=rnd()*w,y=rnd()*h,r=.7+rnd()*1.3;g.globalAlpha=.25+rnd()*.5;g.fillStyle=look.mote;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha*=.25;g.beginPath();g.arc(x,y,r*3.2,0,7);g.fill();}
  g.globalAlpha=1;return c;
}
// The outline of something cut out by hand: a box with four different corners and edges that are never quite straight.
// tail = {side:'left'|'right'|'bottom'|'top', at (0..1 along that side), wide, tip:[x,y]} in the box's own pixels.
export function outline(w,h,{seed='cut',corners=[34,46,30,52],wob=1.6,inset=0,tail=null}={}){
  const rnd=seeded(seed),ph=[rnd()*6,rnd()*6,rnd()*6],p=[],i=inset,[a,b,c,d]=corners.map(r=>Math.max(2,Math.min(r,h/2,w/2)-i*.8)),P=Math.PI;
  const wave=t=>wob*(Math.sin(t*.021+ph[0])+.6*Math.sin(t*.053+ph[1])+.35*Math.sin(t*.11+ph[2]));
  let run=0;const add=(x,y,nx,ny)=>{const o=wave(run);p.push([x+nx*o,y+ny*o]);run+=9;};
  const line=(x0,y0,x1,y1,side)=>{
    const l=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(l/14)),nx=(y1-y0)/l,ny=-(x1-x0)/l,t=tail?.side===side?tail:null;
    // where the tail leaves this edge, always walking clockwise
    let from=2,to=-1,back=side==='bottom'||side==='left';
    if(t){const m=back?1-t.at:t.at,half=t.wide/2/l;from=Math.min(1-half*2,Math.max(0,m-half));to=from+half*2;}
    let done=false;
    for(let k=0;k<=n;k++){const s=k/n;
      if(s>=from&&!done){done=true;const A=[x0+(x1-x0)*from,y0+(y1-y0)*from],B=[x0+(x1-x0)*to,y0+(y1-y0)*to],T=t.tip,M=[(A[0]+B[0])/2,(A[1]+B[1])/2];
        // a curl of paint: leaves the edge softly, bends a little, ends in a point
        const vx=T[0]-M[0],vy=T[1]-M[1],bend=.09,q=(E,u,side2)=>{const k2=(1-u)**1.35;return [M[0]+vx*u-vy*bend*Math.sin(u*P)+(E[0]-M[0])*k2*1.02,M[1]+vy*u+vx*bend*Math.sin(u*P)+(E[1]-M[1])*k2*1.02];};
        for(const u of [0,.12,.28,.46,.64,.82])p.push(q(A,u));p.push(T);for(const u of [.82,.64,.46,.28,.12,0])p.push(q(B,u));}
      if(s>=from&&s<=to)continue;
      add(x0+(x1-x0)*s,y0+(y1-y0)*s,nx,ny);}
  };
  const turn=(x,y,r,from)=>{for(let k=1;k<4;k++){const t=from+k/4*P/2;add(x+Math.cos(t)*r,y+Math.sin(t)*r,Math.cos(t),Math.sin(t));}};
  line(i+a,i,w-i-b,i,'top');turn(w-i-b,i+b,b,-P/2);line(w-i,i+b,w-i,h-i-c,'right');turn(w-i-c,h-i-c,c,0);
  line(w-i-c,h-i,i+d,h-i,'bottom');turn(i+d,h-i-d,d,P/2);line(i,h-i-d,i,i+a,'left');turn(i+a,i+a,a,P);
  const path=new Path2D(),mid=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];path.moveTo(...mid(p.at(-1),p[0]));
  for(let k=0;k<p.length;k++)path.quadraticCurveTo(...p[k],...mid(p[k],p[(k+1)%p.length]));
  path.closePath();return path;
}
// Fill a cut-out with a wash and give it its two lines: dark ink outside, a bright rim that swells and thins like a pen line.
export function cutOut(g,path,tex,look,{x=0,y=0,w,h,ink=5,rim=2.6,shadow=true,inner=null}={}){
  g.save();g.lineJoin='round';
  if(shadow){g.save();g.shadowColor=look.ink+'b0';g.shadowBlur=16*dpr();g.shadowOffsetY=7*dpr();g.fillStyle=look.ink;g.fill(path);g.restore();}
  g.strokeStyle=look.ink;g.lineWidth=rim*2+ink*2;g.stroke(path);
  g.save();g.clip(path);g.fillStyle=look.base[1];g.fillRect(x-400,y-400,w+800,h+800);g.drawImage(tex,x,y,w,h);g.restore();
  g.strokeStyle=look.rim;g.lineWidth=rim;g.stroke(path);g.translate(.9,.7);g.globalAlpha=.8;g.lineWidth=rim*.7;g.stroke(path);
  g.restore();
  if(inner){g.save();g.strokeStyle=look.rimSoft||look.rim+'55';g.lineWidth=1.3;g.stroke(inner);g.restore();}
}
// The tide along the bottom of a panel: three slow layers, a thin line of foam on the first.
export function tide(g,w,h,look,t,lift,{deep=30}={}){
  look.water.forEach((c,i)=>{
    const base=h-deep*(1-.27*i),amp=lift*(1-.18*i),sp=[.9,-1.25,1.7][i],k=[.013,.019,.027][i];
    const y=x=>base+Math.sin(x*k+t*sp+i*2)*amp+Math.sin(x*k*2.3-t*sp*1.4)*amp*.45;
    g.beginPath();g.moveTo(-4,h+6);for(let x=-4;x<=w+4;x+=6)g.lineTo(x,y(x));g.lineTo(w+4,h+6);g.closePath();g.fillStyle=c;g.fill();
    if(!i||i===2){g.beginPath();for(let x=-4;x<=w+4;x+=6)x<0?g.moveTo(x,y(x)):g.lineTo(x,y(x));g.strokeStyle=look.foam;g.globalAlpha=i?.35:.55;g.lineWidth=i?1.2:1.8;g.stroke();g.globalAlpha=1;}
  });
}
