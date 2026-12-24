// Is (x, z) inside a warning on the floor? The same as `inside` in js/fx/giantFx.js, without three.js, so that a test can use it.
export function inside(m,x,z,pad=0){
  const dx=x-m.x,dz=z-m.z,f=m.face||0,s=Math.sin(f),c=Math.cos(f),side=dx*c-dz*s,fwd=dx*s+dz*c,l=Math.hypot(dx,dz);
  if(m.shape==='lane')return Math.abs(side)<m.width/2+pad&&fwd>-pad&&fwd<m.len+pad;
  if(l>m.r+pad)return false;if(m.shape==='ring')return l>m.inner-pad;
  if(m.shape==='cone')return Math.abs(Math.atan2(side,fwd))<m.half+pad/Math.max(1,l);
  return true;
}
