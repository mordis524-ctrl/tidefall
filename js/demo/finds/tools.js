// DEMO: what every find is made with. mold() = small smooth sculptures in one mesh (a color can be [dark foot, light top], a leading + glows),
// bits = one shared pool for petals, drops and sparks, say() = a small paper bubble over somebody's head, and soft ground shade.
import * as T from 'three';
import {camera,glowTex,outline,toonOf} from '../../core.js';
import {stream} from '../../zones/bellwake.js';
import {speak} from '../../talk/mumble.js';

export const INK='#2a1838';
// ---- paints: made once, drawn once behind the loading screen (everything here stands in the scene from the start, hidden) ----
export const paint=toonOf(new T.MeshStandardMaterial({vertexColors:true}));
export const light=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const soft=new T.MeshBasicMaterial({map:glowTex,color:'#1b2a5c',transparent:true,opacity:.62,depthWrite:false});
const warm=new Map();
export const smooth=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
export const ease=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt));
export const turn=(from,to,rate,dt)=>{const d=Math.atan2(Math.sin(to-from),Math.cos(to-from));return from+d*(1-Math.exp(-rate*dt));};
export const flat=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);

// ---- shapes ----
const shapes={
  ball:new T.SphereGeometry(1,18,12),bead:new T.SphereGeometry(1,8,6),rod:new T.CylinderGeometry(1,1,1,16),box:new T.BoxGeometry(1,1,1),
  cone:new T.ConeGeometry(1,1,16),ring:new T.TorusGeometry(1,.12,8,28),thin:new T.TorusGeometry(1,.05,6,28),half:new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),
  disc:new T.CircleGeometry(1,28).rotateX(-Math.PI/2),gem:new T.OctahedronGeometry(1),rock:new T.DodecahedronGeometry(1)
};
const Y=new T.Vector3(0,1,0);
const plain={ball:new T.SphereGeometry(1,10,7),bead:new T.SphereGeometry(1,6,4),rod:new T.CylinderGeometry(1,1,1,9),ring:new T.TorusGeometry(1,.12,5,16)};   // for big rooms full of small things
export function shape(draw,seed=7,low=false){
  const few=(n,least)=>low?Math.max(least,Math.round(n*.55)):n;
  const xyz=[],nor=[],rgb=[],idx=[],m=new T.Matrix4(),n3=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),c1=new T.Color(),c2=new T.Color(),c=new T.Color();
  const tint=(col,out)=>col[0]==='+'?out.set(col.slice(1)).multiplyScalar(2.6):out.set(col);
  function geo(g,col,mat){
    const a=g.attributes.position,b=g.attributes.normal,base=xyz.length/3;n3.getNormalMatrix(mat);
    const ramp=Array.isArray(col);tint(ramp?col[0]:col,c1);if(ramp)tint(col[1],c2);
    let lo=1e9,hi=-1e9;const ys=[];
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(mat);xyz.push(v.x,v.y,v.z);ys.push(v.y);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);v.fromBufferAttribute(b,i).applyMatrix3(n3).normalize();nor.push(v.x,v.y,v.z);}
    for(const y of ys){c.copy(c1);if(ramp)c.lerp(c2,(y-lo)/Math.max(.001,hi-lo));rgb.push(c.r,c.g,c.b);}
    if(g.index)for(const i of g.index.array)idx.push(base+i);else for(let i=0;i<a.count;i++)idx.push(base+i);
  }
  // put('ball', color, x,y,z, w,h,d, turn around x, y, z)
  const put=(kind,col,x,y,z,w=1,h=w,d=w,rx=0,ry=0,rz=0)=>geo(low&&plain[kind]||shapes[kind],col,m.compose(v.set(x,y,z).clone(),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d)));
  // a limb from a to b, thinner toward its end
  const limb=(col,a,b,r0,r1=r0)=>{
    const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p),len=d.length();
    geo(new T.CylinderGeometry(r1,r0,1,few(12,6)),col,m.compose(p.addScaledVector(d,.5),q.setFromUnitVectors(Y,d.normalize()),new T.Vector3(1,len,1)));
  };
  // a turned shape: points [radius, height] from the bottom up
  const lathe=(col,pts,x=0,y=0,z=0,s=1,n=24,rx=0,ry=0,rz=0)=>{const g=new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),few(n,7));geo(g,col,m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s)));};
  // the same, but round: the corners between the points are smoothed away
  const round=(col,pts,...o)=>{const c=new T.CatmullRomCurve3(pts.map(([a,b])=>new T.Vector3(a,b,0)),false,'centripetal');lathe(col,c.getPoints(pts.length*few(5,3)).map(p=>[Math.max(0,p.x),p.y]),...o);};
  // a bent tube through points
  const tube=(col,pts,r,n=24,k=10)=>geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),few(n,4),r,few(k,5)),col,m.identity());
  // a tentacle or a horn: a bent tube that gets thinner, closed at both ends
  const taper=(col,pts,r0,r1,n=26,k=12)=>{n=few(n,4);k=few(k,5);
    const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(c,n,1,k),a=g.attributes.position,p=new T.Vector3();
    for(let i=0;i<=n;i++){c.getPointAt(i/n,p);const q=r0+(r1-r0)*i/n;for(let j=0;j<=k;j++){const u=i*(k+1)+j;a.setXYZ(u,p.x+(a.getX(u)-p.x)*q,p.y+(a.getY(u)-p.y)*q,p.z+(a.getZ(u)-p.z)*q);}}
    geo(g,col,m.identity());const A=pts[0],B=pts.at(-1),t=Array.isArray(col)?col:[col,col];put('ball',t[0],...A,r0);put('ball',t[1],...B,r1);
  };
  draw({put,limb,lathe,round,tube,taper,geo,r:stream(seed)});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
  g.computeBoundingSphere();return g;
}
// line = thickness of the ink line around it (0 = none), glow = unlit paint
export function mold(draw,{line=0,glow=false,seed=7,cast=false,low=false}={}){
  const m=new T.Mesh(shape(draw,seed,low),glow?light:paint);if(line)outline(m,line);m.castShadow=cast;return m;
}
export function crowd(geo,n,glow=false){const m=new T.InstancedMesh(geo,glow?light:paint,n);m.frustumCulled=false;return m;}
export function shadeUnder(w,d=w,x=0,z=0,y=.022){const m=new T.Mesh(flat,soft);m.scale.set(w,1,d);m.position.set(x,y,z);m.renderOrder=1;return m;}
export function pool(color,w,d=w,x=0,z=0,strength=.5,y=.03){
  const k=color+strength;if(!warm.has(k))warm.set(k,new T.MeshBasicMaterial({map:glowTex,color:new T.Color(color).multiplyScalar(strength),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  const m=new T.Mesh(flat,warm.get(k));m.scale.set(w,1,d);m.position.set(x,y,z);m.renderOrder=2;return m;
}
// a soft light that always faces you
export function halo(color,size,strength=1){
  const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(color).multiplyScalar(strength),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  m.scale.setScalar(size);return m;
}
// a picture on the ground that is drawn again whenever it changes (the cat's shadow, wet footprints)
export function sheet(w,h,px=128){
  const cv=document.createElement('canvas');cv.width=px;cv.height=Math.round(px*h/w);const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(flat,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));m.scale.set(w,1,h);m.position.y=.03;m.renderOrder=1;
  return {mesh:m,g:cv.getContext('2d'),w:cv.width,h:cv.height,done(){map.needsUpdate=true;},dispose(){map.dispose();m.material.dispose();}};
}

// ---- petals, drops, sparks: one pool for all finds ----
export function bitPool(scene,n=170){
  const geo=new T.OctahedronGeometry(1),mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({toneMapped:false}),n),list=[],o=new T.Object3D(),c=new T.Color();
  for(let i=0;i<n;i++)mesh.setColorAt(i,c.set('#fff'));mesh.count=0;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  return {
    // colors: a list; up, out = speed in m/s; g = pull down; life in seconds; size in meters; flat: like a petal; glow
    add(x,y,z,{n:many=10,colors=['#ffffff'],up=2,out=1.4,g=6,life=.9,size=.07,flat=false,glow=1,ring=0,wild=.5}={}){
      for(let i=0;i<many&&list.length<n;i++){
        const a=i/many*6.283+Math.random()*wild*2,s=out*(1-wild*Math.random());
        list.push({x:x+Math.sin(a)*ring,y,z:z+Math.cos(a)*ring,u:Math.sin(a)*s,v:up*(1-wild*Math.random()),w:Math.cos(a)*s,g,age:0,life:life*(.7+.6*Math.random()),size:size*(.7+.6*Math.random()),flat,spin:Math.random()*6,col:colors[i%colors.length],glow});
      }
    },
    update(dt){
      let k=0;
      for(let i=list.length-1;i>=0;i--){
        const b=list[i];b.age+=dt;if(b.age>b.life){list.splice(i,1);continue;}
        b.v-=b.g*dt;b.x+=b.u*dt;b.y+=b.v*dt;b.z+=b.w*dt;if(b.y<.05){b.y=.05;b.v=0;b.u*=.8;b.w*=.8;}
      }
      for(const b of list){
        const f=b.age/b.life,s=b.size*Math.min(1,f*8)*(1-f*f);
        o.position.set(b.x,b.y,b.z);o.rotation.set(b.spin+b.age*5,b.spin*2+b.age*3,0);o.scale.set(s,b.flat?s*.3:s,b.flat?s*1.3:s);o.updateMatrix();
        mesh.setMatrixAt(k,o.matrix);mesh.setColorAt(k++,c.set(b.col).multiplyScalar(b.glow));
      }
      mesh.count=k;mesh.visible=k>0;if(k){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
    },
    clear(){list.length=0;mesh.visible=false;}
  };
}

// ---- somebody small says something: a paper bubble that stays long enough to read ----
export const readTime=text=>Math.max(2.6,1.5+text.split(/\s+/).length*.42);
const at=new T.Vector3();
export function voices(){
  const box=document.createElement('div');box.className='fdSay';box.hidden=true;const p=document.createElement('p');box.append(p);document.body.append(box);
  let left=0,where=null,talk=null;
  return {
    // where() -> [x,y,z] or a fixed [x,y,z]; voice = who in js/data/voices.js; quiet: no sound (a thought, a sign)
    say(text,spot,{seconds=readTime(text),voice='nim',quiet=false}={}){talk?.stop?.();p.textContent=text;where=spot;left=seconds;box.hidden=false;box.classList.remove('in');void box.offsetWidth;box.classList.add('in');talk=quiet?null:speak(text,voice,{onLetters(){}});},
    hush(){left=0;box.hidden=true;where=null;},
    get busy(){return left>0;},
    update(dt){
      if(!where)return;left-=dt;if(left<=0){this.hush();return;}
      at.set(...(typeof where==='function'?where():where)).project(camera);
      if(at.z>1||Math.abs(at.x)>1.25||Math.abs(at.y)>1.3){box.style.opacity=0;return;}
      box.style.opacity=Math.min(1,left*3);box.style.transform=`translate(${((at.x*.5+.5)*innerWidth).toFixed(1)}px,${((.5-at.y*.5)*innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
    }
  };
}
// ---- painted words in the world (a banner, a board). Big letters: from the game camera one meter is about 40 pixels ----
export function board(text,w,h,{bg='#fff3d6',fg='#4a2446',edge='#c0567a',check=false,wear=false}={}){
  const cv=document.createElement('canvas');cv.width=Math.round(w*128);cv.height=Math.round(h*128);const g=cv.getContext('2d'),W=cv.width,H=cv.height;
  g.fillStyle=edge;g.fillRect(0,0,W,H);g.fillStyle=bg;g.fillRect(H*.07,H*.07,W-H*.14,H-H*.14);
  if(check){const s=H*.15;for(let i=0;i*s<W;i++)for(const [y,o] of [[0,0],[H-s,1]]){g.fillStyle=(i+o)%2?'#2b1738':'#fff8e8';g.fillRect(i*s,y,s,s);}}
  if(wear){g.fillStyle='#7fae5a88';for(let i=0;i<14;i++){g.beginPath();g.arc((i*37%100)/100*W,i%2?H:0,H*(.1+(i%4)*.05),0,7);g.fill();}}
  const lines=[].concat(text),size=Math.min(H*(check?.68:.72)/lines.length,W*1.45/Math.max(...lines.map(l=>l.length)));g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const write=()=>{g.font=`700 ${size}px Fraunces, Georgia, serif`;lines.forEach((l,i)=>g.fillText(l,W/2,H*.52+(i-(lines.length-1)/2)*size*1.02));map.needsUpdate=true;};
  if(document.fonts?.load)document.fonts.load('700 40px Fraunces').then(write,write);else write();
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
}
// a soft shining ribbon along points on the ground: [[x,z],...]
export function ribbon(pts,wide,color,strength=.8){
  const c=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),n=pts.length*14,xyz=[],uv=[],idx=[];
  const P=c.getSpacedPoints(n);
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],d=Math.hypot(b.x-a.x,b.z-a.z)||1,s=wide*(.8+.25*Math.sin(i*.9))*Math.min(1,i/5,(n-i)/3+.3);for(const k of [-1,1]){xyz.push(p.x-(b.z-a.z)/d*k*s,.035,p.z+(b.x-a.x)/d*k*s);uv.push(k*.5+.5,.5);}if(i<n){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:glowTex,color,opacity:strength,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.renderOrder=2;
  return {mesh:m,curve:c,length:c.getLength()};
}
// a line that hangs between two points and can be pulled tight
export function string(n=16,r=.018,color='#fff1d8'){
  const g=new T.BufferGeometry(),xyz=new Float32Array((n+1)*6),idx=[];for(let i=0;i<n;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}
  g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(idx);const m=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.frustumCulled=false;
  return {mesh:m,set(a,b,sag=0,shake=0){for(let i=0;i<=n;i++){const k=i/n,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k-sag*4*k*(1-k)+shake*Math.sin(k*Math.PI)*Math.sin(k*19),z=a[2]+(b[2]-a[2])*k;xyz.set([x-r,y-r*.8,z,x+r,y+r*.8,z],i*6);}g.attributes.position.needsUpdate=true;}};
}
