// Small shared effects: short-lived meshes, rings, bursts, poofs, damage numbers, banner and toast.
import { impactCamera } from '../graphics/impactCamera.js';
import { $, R, glowTex, scene } from '../core.js';
import * as THREE from 'three';
import { combatFx } from '../combatFx.js';
import { groundY } from '../world.js';
import { later } from '../zoneTitle/zoneTitle.js';
import { G, joinNumber, placeNumber, player } from './index.js';

// ================= effects =================
export const fx=[];
export function addFx(mesh,life,upd){scene.add(mesh);fx.push({mesh,life,max:life,upd});}
export function ringFx(x,z,r0,r1,col,life=.45,y=.1){const m=new THREE.Mesh(new THREE.RingGeometry(.85,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}));
  m.position.set(x,y,z);addFx(m,life,(f,k)=>{m.scale.setScalar(r0+(r1-r0)*k);m.material.opacity=1-k;});}
export const lens=impactCamera(scene,player);   // GRAPHICS
export const visuals = combatFx(addFx, glowTex, lens.impact, player.position);
export function poof(x,z,size=1){const grp=new THREE.Group();const parts=[];
  for(let i=0;i<11;i++){const m=new THREE.SpriteMaterial({map:glowTex,color:i%3?'#d7eef2':'#8fe6dc',transparent:true,depthWrite:false,opacity:.9});
    const sp=new THREE.Sprite(m);const a=i/11*Math.PI*2;sp.position.set(Math.cos(a)*.25*size,(.4+R(0,1))*size,Math.sin(a)*.25*size);grp.add(sp);
    parts.push({sp,vx:Math.cos(a)*R(1,2.2)*size,vy:R(.6,1.6)*size,vz:Math.sin(a)*R(1,2.2)*size,s:R(.9,1.5)*size});}
  grp.position.set(x,groundY(x,z),z);
  addFx(grp,.65,(f,k,dt)=>{for(const p of parts){p.sp.position.x+=p.vx*dt;p.sp.position.y+=p.vy*dt;p.sp.position.z+=p.vz*dt;p.vx*=.9;p.vz*=.9;
    const sc=p.s*(.6+k*1.4);p.sp.scale.set(sc,sc,1);p.sp.material.opacity=.9*(1-k);}});}
export function burst(x,y,z,col,n=14){const g=new THREE.BufferGeometry();const pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos.set([x,y,z],i*3);vel.push(new THREE.Vector3(R(-1,1),R(.5,2),R(-1,1)).multiplyScalar(R(2,5)));}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:col,size:.45,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  p.frustumCulled=false;addFx(p,.7,(f,k,dt)=>{for(let i=0;i<n;i++){vel[i].y-=9*dt;pos[i*3]+=vel[i].x*dt;pos[i*3+1]+=vel[i].y*dt;pos[i*3+2]+=vel[i].z*dt;}g.attributes.position.needsUpdate=true;p.material.opacity=1-k;});}
// damage numbers
export const dmgLayer=$('dmg'),nums=[];
export const tmpV=new THREE.Vector3();
export const numLift={up:0};   // numbers made while this is set stand that much higher (js/game/systems.js)
export function num(txt,pos,cls='',style=null){if(joinNumber(txt,pos,cls,style))return;/* HERO MARK */const d=document.createElement('div');d.className='num '+cls;
  if(style){d.classList.add('combo');d.style.setProperty('--ink',style.color);d.style.setProperty('--line',style.outline);d.style.setProperty('--size',style.size+'px');}   // COMBO: the big hit's number
  d.textContent=txt;dmgLayer.appendChild(d);nums.push({d,p:pos.clone().add(new THREE.Vector3(R(-.3,.3),2+numLift.up+(style?.lift||0),R(-.3,.3))),t:0});placeNumber(nums.at(-1),txt,pos,cls,style);}
export function banner(t,cls='',dur=1.8){if(later(()=>banner(t,cls,dur)))return;   // ZONE TITLES: wait until the lettering is gone
  const b=$('banner');if(G.bannerT>0&&b.className==='victory'&&cls!=='victory'){toast(t);return;}   // nothing covers the victory banner
  b.textContent=t;b.className=cls;b.style.opacity=1;G.bannerT=dur;}
export function toast(m){$('toast').textContent=m;$('toast').style.opacity=1;G.toastT=1.6;}
