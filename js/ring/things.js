// THINGS OF THE BIG RING, built in code: the hatch in the Count House, your chair, the two boards one can read, lemons, the thread, the rope, needles, waves.
import * as THREE from 'three';
import {made,card,write,wash,spin,roll,canvas,texture} from '../tower/props.js';
const WOOD='#8a5a3c',DARK='#4a2d38',BRASS='#e0a530',CHALK='#f6f1e4',SLATE='#26343c';
const paint=o=>{o.traverse(m=>{m.userData.painted=true;});return o;};
const glow=(color,o={})=>new THREE.MeshBasicMaterial({color,toneMapped:false,transparent:true,depthWrite:false,...o});
// ---- in the Count House: a hole in the floor with a rail, light and noise coming up. userData.shut = boards across it
export function hatch(){
  const g=new THREE.Group();g.add(made((put,line)=>{put('box',DARK,[0,.03,0],[2.3,.08,2.5]);put('box','#160c26',[0,.055,.05],[1.7,.06,2.0]);for(let i=0;i<5;i++)put('box',i%2?'#c99a68':'#b98658',[0,.095-.016*i,.85-i*.38],[1.6,.03,.3]);
    for(const s of [-1,1]){put('box',WOOD,[s*.98,.5,-1.05],[.13,1,.13]);put('box',WOOD,[s*.98,.5,1.05],[.13,1,.13]);line('#c8443c',[[s*.98,.86,-1.05],[s*.98,.74,0],[s*.98,.86,1.05]],.045);line('#c8443c',[[s*.98,.5,-1.05],[s*.98,.4,0],[s*.98,.5,1.05]],.035);put('ball',BRASS,[s*.98,1.05,1.05],.1);put('ball',BRASS,[s*.98,1.05,-1.05],.1);}line('#c8443c',[[-.98,.86,-1.05],[0,.74,-1.05],[.98,.86,-1.05]],.045);line('#c8443c',[[-.98,.5,-1.05],[0,.4,-1.05],[.98,.5,-1.05]],.035);
    put('box',DARK,[0,1.75,-1.12],[1.9,.72,.08]);put('box',WOOD,[-.8,1.2,-1.12],[.09,1.2,.09]);put('box',WOOD,[.8,1.2,-1.12],[.09,1.2,.09]);},.018));
  const sign=card(1.74,.58,(c,w,h)=>{wash(c,w,h,'#7a1f2e',4);write(c,'THE BIG RING',w/2,h*.4,w*.9,25,'#ffe6b0','Fraunces, Georgia, serif',900);write(c,'down, and mind your head',w/2,h*.76,w*.8,12,'#ffd0b0','Nunito, sans-serif',800);});sign.position.set(0,1.46,-1.07);g.add(sign);
  const light=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.9).rotateX(-Math.PI/2),glow('#ffb45a',{opacity:.42,blending:THREE.AdditiveBlending}));light.position.set(0,.13,.05);g.add(light);g.userData.light=light;
  const shut=made(put=>{for(let i=0;i<4;i++)put('box',['#a8713f','#96623a'][i%2],[0,.18,-.75+i*.5],[2.0,.07,.26],[0,.05*(i%2?1:-1),0]);});g.add(shut);g.userData.shut=shut;return paint(g);
}
// ---- your chair. level 1 stool, 2 chair, 3 the good armchair
export function chair(level,name,title){
  const g=new THREE.Group();g.add(made((put,line)=>{
    if(level===1){put('rod','#c98f55',[0,.42,0],[.3,.07,.3]);spin(3,a=>line('#7a4d30',[[Math.sin(a)*.16,.4,Math.cos(a)*.16],[Math.sin(a)*.27,0,Math.cos(a)*.27]],.035));put('ball','#a83a50',[0,.48,0],[.28,.07,.28]);}
    else{const F=level===3?'#8c1f2e':'#2f6f8a',W=level===3?'#5a3420':'#a8713f';put('box',W,[0,.36,0],[.86,.12,.72]);put('ball',F,[0,.47,.02],[.4,.12,.34]);put('box',W,[0,1.0,-.34],[.92,1.2,.12]);put('ball',F,[0,1.0,-.26],[.34,.42,.09]);for(const s of [-1,1]){put('box',W,[s*.38,.17,.28],[.1,.34,.1]);put('box',W,[s*.38,.17,-.28],[.1,.34,.1]);put('ball',level===3?BRASS:W,[s*.44,1.66,-.34],.09);if(level===3){put('ball',F,[s*.46,.66,.0],[.13,.13,.38]);put('ball',BRASS,[s*.46,.66,.36],.085);put('box',W,[s*.46,.45,0],[.1,.4,.6]);}}
      if(level===3){put('half',BRASS,[0,1.62,-.34],[.3,.26,.07]);put('ball','+#ffd36a',[0,1.74,-.3],[.07,.07,.03]);}}},.02));
  const plate=card(1.5,.5,(c,w,h)=>{wash(c,w,h,level===3?'#e6b24a':'#f3e2bd',9);c.strokeStyle=DARK;c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);write(c,name,w/2,h*(title?.36:.52),w*.88,27,'#3a1626','Fraunces, Georgia, serif',900);if(title)write(c,title,w/2,h*.74,w*.9,14,'#5a2a30','Nunito, sans-serif',800);});plate.position.set(0,-.5,.5);plate.rotation.x=-.35;g.add(plate);return paint(g);
}
// ---- a slate one can write on again and again. draw(c,w,h) in centimeters
export function slate(w,h,frame=WOOD){
  const g=new THREE.Group(),cv=document.createElement('canvas');cv.width=Math.round(w*170);cv.height=Math.round(h*170);const map=texture(cv),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,toneMapped:false}));m.material.color.setScalar(.92);m.position.z=.05;
  g.add(made(put=>{put('box',frame,[0,0,-.02],[w+.2,h+.2,.09]);for(const s of [-1,1])for(const t of [-1,1])put('ball',BRASS,[s*(w/2+.05),t*(h/2+.05),.04],.045);},.02),m);
  g.userData.draw=fn=>{const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle=SLATE;c.fillRect(0,0,cv.width,cv.height);for(let i=0;i<60;i++){c.strokeStyle=`rgba(255,255,255,${.012+.022*roll(i,3)})`;c.lineWidth=8+40*roll(i,4);c.beginPath();const x=roll(i,1)*cv.width,y=roll(i,2)*cv.height;c.moveTo(x,y);c.lineTo(x+120*(roll(i,5)-.3),y+30*(roll(i,6)-.5));c.stroke();}c.scale(1.7,1.7);fn(c,w*100,h*100);map.needsUpdate=true;};return paint(g);
}
export const chalk=(c,t,x,y,w,size,color=CHALK,weight=800,align='center')=>{let s=size;do{c.font=`${weight} ${s}px Nunito, sans-serif`;s-=1;}while(c.measureText(t).width>w&&s>6);c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.globalAlpha=.95;c.fillText(t,x,y);c.globalAlpha=.25;c.fillText(t,x+.7,y+.6);c.globalAlpha=1;};
// ---------- what flies, falls and is stretched during a fight ----------
export function createThings(root,{bits,shocks,world,sfx}){
  const live=[],threads=new THREE.Group(),rope=new THREE.Group();root.add(threads,rope);rope.visible=false;
  const lemon=made(put=>{put('ball','#ffdf3a',[0,0,0],[.2,.17,.17]);put('ball','#ffdf3a',[.19,0,0],.06);put('ball','#ffdf3a',[-.19,0,0],.05);put('ball','#4f9a3a',[-.24,.05,0],[.09,.02,.05]);},.018),red=new THREE.MeshToonMaterial({color:'#d8322e'}),pin=made(put=>{put('rod','#dfe8f4',[0,.45,0],[.02,.9,.02]);put('ball','#f0c02c',[0,.95,0],.09);},.012),silver=new THREE.MeshBasicMaterial({color:'#e8f4ff',toneMapped:false});
  const ropeMesh=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.075,.22,3,7),red,26);ropeMesh.frustumCulled=false;rope.add(ropeMesh);const o=new THREE.Object3D(),U=new THREE.Vector3(0,1,0),d=new THREE.Vector3();
  const add=(mesh,s,frame,end)=>{root.add(paint(mesh));live.push({mesh,t:0,s,frame,end});return mesh;};
  return {
    // a lemon comes down on [x,z] in s seconds
    lemon(x,z,s,end){const a=Math.random()*6.28,fx=Math.sin(a)*8-x*.2,fz=-9;add(lemon.clone(),s,(m,k)=>{const q=1-k;m.position.set(x+(fx-x)*q,.2+Math.sin(k*Math.PI)*3.6+q*3.4,z+(fz-z)*q);m.rotation.set(k*14,k*9,0);},()=>{sfx('lemon');bits.spray('drop',...world(x,z),12,['#ffe95a','#fff6b0','#f0c02c'],{speed:3.2,up:3,size:.16,life:.5});end?.();});},
    needle(q){const g=new THREE.Group();for(let i=0;i<2;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.045,1.0,5).rotateX(Math.PI/2),silver);m.position.set((i-.5)*.25,.9,-i*.5);g.add(m);}g.rotation.y=q.face;add(g,.3,(m,k)=>{m.position.set(q.x-world.x+Math.sin(q.face)*q.len*k,0,q.z-world.z+Math.cos(q.face)*q.len*k);});},
    wave(x,z,speed,most,frame){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,72,3).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,uniforms:{t:{value:0},r:{value:1}},vertexShader:'uniform float t,r;varying float k,a;void main(){float l=length(position.xz);k=(l-.9)*10.;a=atan(position.x,position.z);vec3 p=vec3(position.x/l*(r-.55+k*1.1),0.,position.z/l*(r-.55+k*1.1));p.y=sin(k*3.14159)*(.75+.12*sin(a*9.+t*7.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float t,r;varying float k,a;void main(){float w=.5+.5*sin(a*26.+t*9.+k*5.);vec3 c=mix(vec3(.08,.42,.5),vec3(.5,.98,.88),k);c=mix(c,vec3(.95,1.,.97),smoothstep(.62,.95,k+.18*w));gl_FragColor=vec4(c,(.55+.4*k)*smoothstep(0.,.2,k)*smoothstep(1.02,.93,k)*smoothstep(13.,9.,r));}'}));m.position.set(x,.05,z);let r=1;add(m,most/speed,(q,k,dt)=>{r+=speed*dt;q.material.uniforms.r.value=r;q.material.uniforms.t.value+=dt;frame(r);},()=>m.material.dispose());},
    thread(list){threads.clear();for(const t of list||[]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,t.len,6).rotateX(Math.PI/2),red);m.position.set(t.x-world.x+Math.sin(t.face)*t.len/2,.4,t.z-world.z+Math.cos(t.face)*t.len/2);m.rotation.y=t.face;threads.add(m);for(const e of [0,t.len]){const p=pin.clone();p.position.set(t.x-world.x+Math.sin(t.face)*e,0,t.z-world.z+Math.cos(t.face)*e);threads.add(p);}}paint(threads);},
    rope(a,b,most){rope.visible=!!a;if(!a)return;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),sag=Math.max(0,most-l)*.42;for(let i=0;i<26;i++){const k=(i+.5)/26,y=q=>Math.max(.09,1.0-sag*4*q*(1-q));o.position.set(a[0]+(b[0]-a[0])*k,y(k),a[1]+(b[1]-a[1])*k);d.set((b[0]-a[0])/26,(y(k+.02)-y(k-.02))*.96,(b[1]-a[1])/26);o.scale.set(1,Math.max(.5,d.length()/.28),1);o.quaternion.setFromUnitVectors(U,d.normalize());o.updateMatrix();ropeMesh.setMatrixAt(i,o.matrix);}ropeMesh.instanceMatrix.needsUpdate=true;},
    update(dt){for(let i=live.length-1;i>=0;i--){const q=live[i];q.t+=dt;const k=Math.min(1,q.t/q.s);q.frame?.(q.mesh,k,dt);if(k>=1){live.splice(i,1);q.mesh.removeFromParent();q.end?.();}}},
    clear(){for(const q of live.splice(0))q.mesh.removeFromParent();threads.clear();rope.visible=false;}};
}
