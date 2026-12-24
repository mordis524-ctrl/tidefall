// PAINTED GROUND, shared by every zone that paints its own floor (first made for the Redmoon Coast, js/land/paint.js; Bellwake uses it too).
// No game or engine import, so it also runs in a browser worker. Every dab gets its numbers from where it lies: neighboring squares match.
export const roll=(a,b,n=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(n|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
// soft hills of 0..1, about `size` meters apart
export function drift(x,z,size,n=0){
  x/=size;z/=size;const i=Math.floor(x),j=Math.floor(z),f=ease(x-i),g=ease(z-j);
  return mix(mix(roll(i,j,n),roll(i+1,j,n),f),mix(roll(i,j+1,n),roll(i+1,j+1,n),f),g);
}
export function painter(g,[X0,Z0,X1,Z1]){
  const oval=(a,b,u,v,col,turn=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(a,b,u,v,turn,0,6.2832);g.fill();};
  const cells=(s,fn)=>{for(let j=Math.floor(Z0/s);j<=Z1/s;j++)for(let i=Math.floor(X0/s);i<=X1/s;i++)fn(i,j,i*s,j*s);};
  // pal(x, z) = {base, deep, mid, light, tip, bloom:[...]}   open(x, z) = false where no grass grows
  // fine = false: no single blades and flowers, something sharper draws them (js/bellwake/closeGround.js)
  function meadow(pal,open=()=>true,fine=true){
    // big soft washes
    cells(5,(i,j,a,b)=>{a+=2.5;b+=2.5;const p=pal(a,b),c=p.base,f=g.createRadialGradient(a,b,1,a,b,8);f.addColorStop(0,c);f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(a-8,b-8,16,16);});
    // hollows of cool shade and sunny rises, a few meters wide: this is what keeps a big lawn from looking flat
    cells(1.7,(i,j,a,b)=>{
      const u=a+roll(i,j,1)*1.7,v=b+roll(i,j,2)*1.7,h=drift(u,v,9,3)*.65+drift(u,v,3.6,4)*.35,p=pal(u,v),k=Math.abs(h-.5)*2;
      if(k<.12)return;g.globalAlpha=Math.min(.62,k*.95);oval(u,v,1+roll(i,j,3)*1.3,.6+roll(i,j,4)*.7,h<.5?p.deep:p.light,roll(i,j,5)*1.6-.8);
    });
    // brush dabs that follow the light
    cells(.62,(i,j,a,b)=>{
      const u=a+roll(i,j,11)*.62,v=b+roll(i,j,12)*.62,p=pal(u,v),h=drift(u,v,9,3)*.65+drift(u,v,3.6,4)*.35+(roll(i,j,13)-.5)*.5,s=roll(i,j,14)**3;
      g.globalAlpha=.24+.3*roll(i,j,15);oval(u,v,.16+s*.8,.09+s*.34,h<.36?p.deep:h<.62?p.mid:p.light,roll(i,j,16)*1.4-.7);
    });
    if(!fine){g.globalAlpha=1;return;}
    // blades: short strokes, dark foot and pale tip, in tufts
    g.lineCap='round';
    cells(.46,(i,j,a,b)=>{
      const u=a+roll(i,j,21)*.46,v=b+roll(i,j,22)*.46;if(!open(u,v))return;
      const thick=drift(u,v,2.4,7),k=roll(i,j,23);if(k>.25+thick*.75)return;
      const p=pal(u,v),h=drift(u,v,9,3),n=thick>.6?3:2;
      for(let q=0;q<n;q++){
        const x=u+(q-(n-1)/2)*.09,l=.17+.2*roll(i,j,30+q),t=(q-(n-1)/2)*.09+(roll(i,j,40+q)-.5)*.1;
        g.globalAlpha=.6;g.strokeStyle=p.deep;g.lineWidth=.075;g.beginPath();g.moveTo(x,v);g.lineTo(x+t*.5,v-l*.5);g.stroke();
        g.globalAlpha=.78;g.strokeStyle=h+k*.4>.62?p.tip:p.light;g.lineWidth=.05;g.beginPath();g.moveTo(x+t*.35,v-l*.35);g.lineTo(x+t,v-l);g.stroke();
      }
    });
    // little flowers in small companies, never sprinkled evenly
    cells(.5,(i,j,a,b)=>{
      if(drift(a,b,4.2,9)<.69||roll(i,j,51)>.5)return;
      const u=a+roll(i,j,52)*.5,v=b+roll(i,j,53)*.5;if(!open(u,v))return;
      const list=pal(u,v).bloom,c=list[roll(Math.floor(a/5),Math.floor(b/5),54)*list.length|0],r=.055+.035*roll(i,j,55);
      g.globalAlpha=.4;oval(u+.03,v+.05,r*1.7,r,pal(u,v).deep);g.globalAlpha=.96;
      for(let q=0;q<4;q++)oval(u+Math.cos(q*1.57+.5)*r,v+Math.sin(q*1.57+.5)*r*.8,r*.72,r*.6,c);oval(u,v,r*.42,r*.36,'#fff3c8');
    });
    g.globalAlpha=1;
  }
  // a trodden path: pts = [x, z] every half meter or less. Uneven edges, wheel ruts, dust, stones set into it, grass that creeps in
  function path(pts,w,s,pal,fine=true,pass=0){   // pass 1 = only its rim, 2 = all but the rim (roads that meet: all rims first)
    const at=(k)=>{const [a,b]=pts[k],[c,d]=pts[Math.min(k+1,pts.length-1)],[e,f]=pts[Math.max(k-1,0)],l=Math.hypot(c-e,d-f)||1;return [a,b,(d-f)/l,-(c-e)/l];};
    const near=(u,v,r=1.5)=>u>X0-r&&u<X1+r&&v>Z0-r&&v<Z1+r;
    const line=(width,col,al,side=0)=>{g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=width;g.beginPath();pts.forEach((p,k)=>{const [a,b,nx,nz]=at(k),o=side+(drift(a,b,2.6,61)-.5)*.5;k?g.lineTo(a+nx*o,b+nz*o):g.moveTo(a+nx*o,b+nz*o);});g.stroke();};
    if(fine){line(w*1.2,s.shade,.2);line(w*1.06,s.edge,.55);}else if(pass!==2)line(w*.99,s.edge,1);
    if(pass===1){g.globalAlpha=1;return;}
    line(w*.94,s.base,1);line(w*.5,s.light,.4);
    for(let k=0;k<pts.length;k++){
      const [a,b,nx,nz]=at(k);if(!near(a,b,w))continue;const id=Math.round(a*31)*7+Math.round(b*53);
      if(fine)for(let q=0;q<7;q++){                                               // the edge: blots of earth and grass over each other
        const e=q%2?1:-1,o=e*w*(.4+.17*roll(id,q,62)),u=a+nx*o+roll(id,q,63)*.5,v=b+nz*o+roll(id,q,64)*.5,p=pal(u,v);
        g.globalAlpha=.6;oval(u,v,.12+.3*roll(id,q,65),.08+.15*roll(id,q,66),q%3===0?s.base:q%3===1?p.mid:p.deep,roll(id,q,67)*2-1);
        if(q>3&&fine){g.globalAlpha=.85;g.strokeStyle=q&1?p.light:p.tip;g.lineWidth=.05;g.beginPath();g.moveTo(u,v);g.lineTo(u+(roll(id,q,68)-.5)*.16,v-.2);g.stroke();}
      }
      for(let q=0;q<5;q++){                                                       // grit and dust in the middle
        const o=(roll(id,q,71)+roll(id,q,72)-1)*w*(fine?.8:.4),u=a+nx*o+roll(id,q,73)*.4,v=b+nz*o+roll(id,q,74)*.4;
        g.globalAlpha=.34;oval(u,v,.1+.36*roll(id,q,75),.05+.13*roll(id,q,76),q%2?s.light:s.edge,roll(id,q,77)*1.2-.6);
      }
      if(fine&&roll(id,3,81)<.2){                                                        // a flat stone, lit from above, sitting in its own shade
        const o=(roll(id,4,82)-.5)*w*.86,u=a+nx*o,v=b+nz*o,r=.2+.3*roll(id,5,83),t=roll(id,6,84)-.5,c=s.stones[roll(id,7,85)*s.stones.length|0];
        g.globalAlpha=.5;oval(u+.04,v+.09,r*1.08,r*.74,s.shade,t);g.globalAlpha=1;oval(u,v,r,r*.68,c,t);g.globalAlpha=.55;oval(u-r*.12,v-r*.14,r*.72,r*.4,s.stoneLight,t);
      }
    }
    g.globalAlpha=1;
  }
  // a brook: soft uneven banks, damp earth, foam in pieces, long strokes of current. pts as in path
  function river(pts,w,s,pal,fine=true){
    const wide=(k,add)=>{                                                          // one closed shape whose two banks wander on their own
      const L=[],R=[];pts.forEach((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)],l=Math.hypot(q[0]-o[0],q[1]-o[1])||1,nx=(q[1]-o[1])/l,nz=-(q[0]-o[0])/l;
        const a=k/2+add+(drift(p[0],p[1],3.4,91)-.5)*.75+(drift(p[0],p[1],1.1,92)-.5)*.28,b=k/2+add+(drift(p[0],p[1],3.1,93)-.5)*.75+(drift(p[0],p[1],1.2,94)-.5)*.28;L.push([p[0]+nx*a,p[1]+nz*a]);R.push([p[0]-nx*b,p[1]-nz*b]);});
      g.beginPath();[...L,...R.reverse()].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();};
    for(const [k,add,c,a] of [...(fine?[[w,1.15,s.damp,.3],[w,.75,s.damp,.55]]:[]),[w,.35,s.sand,1],[w,.02,s.foam,.85],[w,-.13,s.edge,1],[w*.8,0,s.shallow,.9],[w*.58,0,s.mid,.9],[w*.34,0,s.deep,.75]]){wide(k,add);g.globalAlpha=a;g.fillStyle=c;g.fill();}
    for(let k=1;k<pts.length;k++){
      const [a,b]=pts[k],[c,d]=pts[k-1],l=Math.hypot(a-c,b-d)||1,tx=(a-c)/l,tz=(b-d)/l,id=Math.round(a*31)*7+Math.round(b*53);if(a<X0-w||a>X1+w||b<Z0-w||b>Z1+w)continue;
      for(let q=0;q<4;q++){const o=(roll(id,q,101)-.5)*w*.8,u=a-tz*o,v=b+tx*o;g.globalAlpha=.16+.3*roll(id,q,102);oval(u,v,.2+.8*roll(id,q,103),.03+.035*roll(id,q,104),q%2?s.foam:s.light,Math.atan2(tz,tx));}
      if(fine&&roll(id,1,105)<.4)for(let q=0;q<2;q++){const e=roll(id,q,106)<.5?1:-1,o=e*(w/2+.1+.35*roll(id,q,107)),u=a-tz*o,v=b+tx*o,r=.13+.24*roll(id,q,108);   // wet stones on the bank
        g.globalAlpha=.5;oval(u+.03,v+.07,r*1.1,r*.76,s.damp);g.globalAlpha=1;oval(u,v,r,r*.68,s.stones[roll(id,q,109)*s.stones.length|0]);g.globalAlpha=.5;oval(u-r*.15,v-r*.15,r*.6,r*.3,s.foam);}
    }
    g.globalAlpha=1;
  }
  // light on the ground: first it lifts the paint's own color, then lays a little gold on top. spots = [[x, z, radius, '#color'?]]
  function lamps(spots,color){
    for(const [how,k] of [['soft-light',.85],['color-dodge',.2],['lighter',.08]]){
      g.globalCompositeOperation=how;g.globalAlpha=k;
      for(const [a,b,r=4.5,c=color] of spots){if(a<X0-r||a>X1+r||b<Z0-r||b>Z1+r)continue;const f=g.createRadialGradient(a,b,0,a,b,r);f.addColorStop(0,c);f.addColorStop(.35,c+'99');f.addColorStop(.7,c+'2c');f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(a-r,b-r,r*2,r*2);}
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  return {oval,cells,meadow,path,river,lamps};
}
