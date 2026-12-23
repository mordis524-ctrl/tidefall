// THE WAY FROM HERE TO THERE on foot, around houses and up the stairs. Pure: no page, no 3D (checked by tools/land/check-paths.mjs).
//   const ways=createPaths(H);                 H = bakeHeights(land), js/land/heights.js
//   ways.find(from, to) -> [[x,z],...] | null  the whole way at once (from first, to last)
//   ways.ask(who, from, to) -> [[x,z],...]|null  the same without waiting: gives the last answer cut to where he is now, or null until there
//                                              is one. `who` is a name ('guide', a person's id); each keeps one way and walks along it.
//   ways.straight(from, to)                    can he simply walk there?
//   ways.update()                              once a frame: does one search at most
// A square is one meter. Every square can exist twice, on a bridge and under it. What can be stepped to from a square is worked out once,
// with the same rule the hero's feet follow (H.walk), and kept.
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],COST=[1,1,1,1,1.42,1.42,1.42,1.42];
export function createPaths(H,{cell=1}={}){
  const nx=Math.ceil((H.nx-1)*H.step/cell)+1,nz=Math.ceil((H.nz-1)*H.step/cell)+1,N=nx*nz*2;
  const X=i=>H.x0+i*cell,Z=j=>H.z0+j*cell,I=x=>Math.max(0,Math.min(nx-1,Math.round((x-H.x0)/cell))),J=z=>Math.max(0,Math.min(nz-1,Math.round((z-H.z0)/cell)));
  const known=new Uint8Array(N),open=new Uint8Array(N),up=new Uint8Array(N);     // open: which of the 8 steps can be taken; up: on which layer it ends (1 = under)
  const step=H.follow();
  const who=(x,z,u)=>{const b=H.bridgeAt(x,z);return {x,z,under:!!u&&!!b,bridge:b,h:b&&!u?b.height(x,z):H.groundAt(x,z)};};
  // half a meter at a time, like feet do
  function reach(ax,az,u,bx,bz){
    let me=who(ax,az,u);const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/.5));
    for(let k=1;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;if(!H.walk(x,z,me,me))return -1;
      step.h=me.h;step.under=me.under;step.bridge=me.bridge;step.to(x,z);me={x,z,under:step.under,bridge:step.bridge,h:step.h};}
    return me.under?1:0;
  }
  function look(k){
    known[k]=1;const u=k&1,c=k>>1,i=c%nx,j=(c-i)/nx,x=X(i),z=Z(j);
    for(let d=0;d<8;d++){const a=i+DIRS[d][0],b=j+DIRS[d][1];if(a<0||b<0||a>=nx||b>=nz)continue;const r=reach(x,z,u,X(a),Z(b));if(r>=0){open[k]|=1<<d;if(r)up[k]|=1<<d;}}
  }
  // the nearest square he could really step onto from a free spot
  function near([x,z],u){
    const i0=I(x),j0=J(z);let best=-1,least=1e9;
    for(let r=0;r<=4&&best<0;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=nx||j>=nz||Math.max(Math.abs(i-i0),Math.abs(j-j0))!==r)continue;
      const d=Math.hypot(X(i)-x,Z(j)-z);if(d>=least||!H.walk(X(i),Z(j),who(x,z,u),null))continue;const h=who(X(i),Z(j),u);if(Math.abs(h.h-who(x,z,u).h)>.6+d)continue;least=d;best=(j*nx+i)*2+(h.under?1:0);}
    return best;
  }
  // ---- the search ----
  const mark=new Int32Array(N),shut=new Int32Array(N),from=new Int32Array(N),far=new Float32Array(N);let run=0;
  function find(a,b,under=false){
    const s=near(a,under),g=near(b,false);if(s<0||g<0)return null;
    const id=++run,gi=(g>>1)%nx,gj=((g>>1)-gi)/nx,heap=[],key=[];
    const guess=k=>{const c=k>>1,i=c%nx,j=(c-i)/nx,dx=Math.abs(i-gi),dz=Math.abs(j-gj);return (Math.max(dx,dz)+.42*Math.min(dx,dz))*1.12;};
    const push=(k,f)=>{let n=heap.length;heap.push(k);key.push(f);while(n){const p=(n-1)>>1;if(key[p]<=f)break;heap[n]=heap[p];key[n]=key[p];n=p;}heap[n]=k;key[n]=f;};
    const pop=()=>{const k=heap[0],l=heap.pop(),f=key.pop(),n=heap.length;if(n){let i=0;for(;;){let c=i*2+1;if(c>=n)break;if(c+1<n&&key[c+1]<key[c])c++;if(key[c]>=f)break;heap[i]=heap[c];key[i]=key[c];i=c;}heap[i]=l;key[i]=f;}return k;};
    mark[s]=id;from[s]=-1;far[s]=0;push(s,guess(s));
    while(heap.length){
      const k=pop();if(shut[k]===id)continue;shut[k]=id;
      if(k>>1===g>>1)return trace(k,a,b,under);
      if(!known[k])look(k);
      const c=k>>1,i=c%nx,j=(c-i)/nx;
      for(let d=0;d<8;d++)if(open[k]&1<<d){const n=((j+DIRS[d][1])*nx+i+DIRS[d][0])*2+(up[k]>>d&1);if(shut[n]===id)continue;
        const tight=H.clearAt(X(i+DIRS[d][0]),Z(j+DIRS[d][1]))<.7?.9:0,f=far[k]+COST[d]+tight;           // a little room beside him is nicer
        if(mark[n]!==id||f<far[n]-1e-4){mark[n]=id;far[n]=f;from[n]=k;push(n,f+guess(n));}}
    }
    return null;                                                // nobody can walk there
  }
  function trace(k,a,b,under){
    const cells=[];for(;k>=0;k=from[k])cells.push(k);cells.reverse();
    const pts=cells.map(k=>{const c=k>>1,i=c%nx;return [X(i),Z((c-i)/nx),k&1];});pts[0]=[...a,under?1:0];pts.push([...b,0]);
    // pull the string tight: leave out every corner that can be walked past in a straight line
    const out=[pts[0]];let i=0;
    while(i<pts.length-1){let n=Math.min(pts.length-1,i+26);for(;n>i+1;n--){const r=reach(pts[i][0],pts[i][1],pts[i][2],pts[n][0],pts[n][1]);if(r>=0&&roomy(pts[i],pts[n]))break;}out.push(pts[n]);i=n;}
    return out.map(([x,z])=>[x,z]);
  }
  const roomy=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=.5;d<l;d+=.5){const x=a[0]+(b[0]-a[0])*d/l,z=a[1]+(b[1]-a[1])*d/l;const br=H.bridgeAt(x,z);if(br?Math.abs(br.at(x,z).off)>br.w/2-.75&&Math.abs(br.at(x,z).off)<br.w/2+.6:H.clearAt(x,z)<(d<1||l-d<1?.35:.5))return false;}return true;};

  // ---- many askers, at most one search a frame ----
  const asks=new Map();
  const off=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);};
  function ask(name,a,b,under=false){
    let q=asks.get(name);if(!q)asks.set(name,q={way:null,to:null,want:null,at:0});
    q.used=performance.now();
    const moved=!q.to||Math.hypot(q.to[0]-b[0],q.to[1]-b[1])>1.2;let cut=null,lost=true;
    if(q.way&&!moved){                                         // where he is on the way he already has
      let best=1e9,at=0;for(let i=0;i<Math.min(q.way.length-1,4);i++){const d=off(a,q.way[i],q.way[i+1]);if(d<best-.05){best=d;at=i;}}
      while(at>0){q.way.shift();at--;}while(q.way.length>2&&Math.hypot(a[0]-q.way[1][0],a[1]-q.way[1][1])<.7)q.way.shift();
      cut=[a,...q.way.slice(1)];lost=best>2.6;
    }
    if((moved||lost)&&!q.want&&(moved||q.used-q.at>900))q.want=[a.slice(),b.slice(),under];
    return cut;
  }
  function update(){
    const t=performance.now();let next=null;
    for(const [n,q] of asks){if(t-q.used>4000)asks.delete(n);else if(q.want&&(!next||q.at<next.at))next=q;}
    if(next){next.way=find(...next.want);next.to=next.want[1];next.want=null;next.at=performance.now();}
  }
  return {find,ask,update,forget(){known.fill(0);open.fill(0);up.fill(0);asks.clear();},reach:(a,b,u)=>reach(...a,u,...b)>=0,straight:(a,b,u)=>reach(...a,u,...b)>=0&&roomy(a,b)};
}
