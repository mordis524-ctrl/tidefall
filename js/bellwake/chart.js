import {finds} from '../data/valeFinds.js';
import {avenue,court} from '../data/larkglass.js';
import {DOORS,lit,reachable} from '../data/bellwakeDoors.js';
import {square,letters,folk} from './story.js';
import {encounters} from './events.js';
import {paint as p,kites,posts,camps,roads,brook,region,mouth,dist} from '../zones/bellwake.js';

export function chart({player,hud,hero},journey){
  const map=document.createElement('canvas'),s=journey.state,g=map.getContext('2d');
  map.width=420;map.height=518;
  map.style.cssText='position:fixed;top:12px;right:15px;width:clamp(166px,26vh,226px);z-index:6;filter:drop-shadow(0 4px 6px '+p.ink+'88)';
  map.setAttribute('aria-label','Bellwake travel chart. Click a lit bell while at a waypoint.');
  document.body.append(map);
  function post(e){
    const r=map.getBoundingClientRect(),x=(e.clientX-r.left)*324/r.width-162,z=(e.clientY-r.top)*324/r.width-162;
    return DOORS.find(d=>dist(x,z,d.at)<10)??posts.findIndex(a=>dist(x,z,a)<13);
  }
  map.onpointerdown=e=>{e.stopPropagation();const i=post(e);if(typeof i==='number'&&i>=0)journey.visit(i);};
  map.onmousemove=e=>{
    const i=post(e);
    if(typeof i==='object'){
      map.title=i.name+(reachable(hero(),i.id)?' · Travel from town':' · Walk through to enter');
      map.style.cursor='default';return;
    }
    map.title=i<0?'Red flags guard bells. Find all four to weaken Orison.':posts[i][2]+(s.known.has(i)?' · Travel at a bell':' · Undiscovered');
    map.style.cursor=s.near>=0&&s.known.has(i)?'pointer':'default';
  };
  function disc(x,z,r,c){
    g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  let last=-1,label='';
  return function paint(t){
    if(t-last<.12)return;last=t;
    const {x,z}=player.position;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,420,518);
    g.translate(210,210);g.scale(420/324,420/324);
    disc(0,0,158,p.ink);disc(0,0,155,p.sun);disc(0,0,152,p.roof);disc(0,0,134,p.shallows);disc(0,0,131,p.moss);
    for(const list of [brook,[...roads,...avenue]]){
      g.strokeStyle=list===brook?p.glass:p.dust;g.lineWidth=list===brook?7:2.3;
      for(const [a,b,c,d,e,f] of list){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,d,e,f);g.stroke();}
    }
    const [cx,cz]=court;
    g.fillStyle=p.ink;g.fillRect(cx-10,cz-6,20,13);
    g.fillStyle=p.sun;
    for(const i of [-1,0,1])g.fillRect(cx+i*6-2,cz-(i?7:12),4,i?12:17);
    for(const c of camps)if(!s.claimed.has(c.id)){
      if(c.title){
        const [u,v]=c.x<-160?mouth:[c.x,c.z];
        g.fillStyle=p.rose;g.strokeStyle=p.ink;g.lineWidth=2;g.beginPath();
        g.moveTo(u-3,v+8);g.lineTo(u-3,v-10);g.lineTo(u+12,v-5);g.lineTo(u-3,v);g.stroke();g.fill();
      }else if(dist(x,z,[c.x,c.z])<36)disc(c.x,c.z,3,p.rose);
    }
    for(const [name,at] of s.instruments)if(dist(x,z,at)<24&&!s.heard.has(name)){
      disc(...at,5,p.ink);disc(...at,3.6,p.light);
    }
    for(const f of finds)if(s.finds.has(f.id)){
      g.save();g.translate(...f.at);g.rotate(Math.PI/4);
      g.fillStyle=p.ink;g.fillRect(-5,-5,10,10);
      g.fillStyle=p.aqua;g.fillRect(-3,-3,6,6);g.restore();
    }
    for(const i of s.freed){const [a,b]=kites[i].end;disc(a,b,4.7,p.ink);disc(a,b,3.4,p.rose);}
    posts.forEach(([a,b],i)=>{
      disc(a,b,8.3,p.ink);disc(a,b,6,s.known.has(i)?p.sun:p.paper);
      if(!s.known.has(i))disc(a,b,4,p.roof);
    });
    for(const {at:[u,v],id,light} of DOORS){
      g.fillStyle=p.ink;g.beginPath();g.roundRect(u-9,v-10,18,18,[9,9,1,1]);g.fill();
      g.fillStyle=light;g.beginPath();g.roundRect(u-6,v-7,12,13,[6,6,0,0]);g.fill();
      g.fillStyle=lit(hero(),id)?p.sun:p.ink;g.fillRect(u-3,v-3,6,9);
    }
    if(!s.won){
      g.fillStyle=p.sun;g.beginPath();g.moveTo(-12,-110);g.lineTo(-5,-104);g.lineTo(0,-115);
      g.lineTo(5,-104);g.lineTo(12,-110);g.lineTo(9,-98);g.lineTo(-9,-98);g.fill();
    }
    const q=s.story,inTown=dist(x,z,square)<16;
    g.fillStyle=p.paper;g.fillRect(square[0]-6,square[1]-3,12,10);
    g.fillStyle=p.rose;g.beginPath();g.moveTo(-49,41);g.lineTo(-40,33);g.lineTo(-31,41);g.fill();
    if(!q.free&&!s.won){
      for(const n of letters)if(!q.read.has(n)&&(q.seen||dist(x,z,n.at)<20)){
        disc(...n.at,5,p.ink);disc(...n.at,3.3,p.sun);
      }
      if(inTown)for(const n of folk)if(!q.met.has(n))disc(...n.at,3.5,p.paper);
    }
    const event=s.event,ray=event?.kind==='sunskip';
    if(event){disc(event.x,event.z,9,p.ink);disc(event.x,event.z,7,ray?p.sun:p.rose);}
    const [a,b]=s.cave?mouth:[x,z];disc(a,b,9,p.ink);disc(a,b,6.8,p.aqua);disc(a,b,3.5,p.light);
    g.textAlign='center';g.fillStyle=p.paper;g.font='bold 17px Georgia';g.fillText('N',0,-136);
    g.fillStyle=p.ink;g.beginPath();g.roundRect(-156,153,312,78,15);g.fill();
    g.fillStyle=p.sun;g.font='bold 28px Georgia';
    g.fillText(event?encounters[event.kind].name+'   '+Math.ceil(event.end-s.time)+'s':s.won?'The Vale sings again':inTown&&!s.shower?'Twicewelcome':s.shower?'Pearls   '+(6-s.shower.remaining.size)+'/6    '+Math.ceil(s.shower.end-s.time)+'s':'Guard bells   '+s.bells+' / 4',0,184);
    g.fillStyle=p.paper;g.font='bold 23px Georgia';
    const hint=event?(ray?'Catch the ray   '+event.count+'/3':'Hold the bell   '+(event.pack?event.wave:event.wave+1)+'/2'):
      s.crossing?'Calling the bell…':s.active?'Stay inside the crown':
      s.cave?'South arch to return':s.shower?'Run through the pearls':
      inTown&&!s.won?(q.pack?'Defeat the bailiffs':q.ending?'Else is free':q.free?'Return to Else':
        q.read.size>=2&&q.met.size===3?'Ring with Nim':('Talk '+q.met.size+'/3   ·   Clues '+Math.min(q.read.size,2)+'/2')):
      s.near>=0?(s.known.size>1?'Click gold to travel':'Find bells on foot'):
      s.won?'The crown is quiet':s.bells===4?'Orison waits north':'Flags weaken Orison';
    g.fillText(hint,0,216,298);
    const name=dist(x,z,court)<20?'Larkglass Castle':inTown?'Twicewelcome':s.near>=0?posts[s.near][2]:s.cave?'Echo Vault':({orchard:'Rosewater',honey:'Honeyfields',reef:'Kite Lagoon',hollow:'Starcap Woods',crown:'The High Roost'})[region(x,z)];
    if(name!==label||s.active||s.won){label=name;hud(s.won?'Cleared':s.active?'Orison':name);}
  };
}
