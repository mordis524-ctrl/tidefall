// DEMO: plays the three short stories with the pure rules (js/quests/rules.js): every answer in every talk, from the start to every ending.
//   node tools/demo/check-stories.mjs [--read]      --read prints every story as a script, to read it aloud
// It finds: talks nobody can reach, dead ends, ids that don't exist, more than four lines before the player may do something, lines over 170
// letters, words players must not see, endings that pay differently, and answers that nobody ever mentions again.
import {act,makeBook,questState,record,sceneFor,standsAt,stepOf,topics} from '../../js/quests/rules.js';
import {WORDS,know} from '../../js/story/facts.js';
import {LINES} from '../../js/data/lines/index.js';
import {STORIES,STORY_CHOICES} from '../../js/data/demo/stories/index.js';
import {VOICES} from '../../js/data/voices.js';
import {stand} from '../../js/zones/bellwake.js';
const {PEOPLE,QUESTS,SCENES}=STORIES,book=makeBook({people:PEOPLE,quests:QUESTS,scenes:SCENES}),LONGEST=170,ROW=4;
const BANNED=/\bferry|ferryman|wendell|butterfl|vesperlock|glimmergut|redmoon|\bgods?\b|\bgoddess|orison|[\u{1F000}-\u{1FAFF}\u2600-\u27BF·*]|\bcaptain (sets|set|lays)|why the captain/iu;
let bad=0;const fail=t=>{console.log('BAD  '+t);bad++;},ok=t=>console.log('ok   '+t);
// ---- every piece by itself ----
const ids=[...PEOPLE,...QUESTS].map(x=>x.id),sc=SCENES.map(s=>s.id);
for(const l of [ids,sc])for(const id of new Set(l.filter((x,i)=>l.indexOf(x)!==i)))fail('two things are called '+id);
for(const id of ids)if(!id.startsWith('demo.'))fail(id+' must start with demo.');
const text=(t,at)=>{for(const x of [].concat(t).map(x=>x?.text??x)){if(typeof x!=='string'||!x.trim()){fail(at+': no text');continue;}if(x.length>LONGEST)fail(`${at}: ${x.length} letters: ${x}`);if(BANNED.test(x))fail(`${at}: not for players: ${x.match(BANNED)[0]}`);if(/['"]/.test(x))fail(at+': straight quotes: '+x);if(/ {2}/.test(x))fail(at+': two spaces');}};
const cond=(w,at)=>{for(const [k,v] of Object.entries(w||{})){if(!WORDS.includes(k))fail(at+': unknown condition '+k);
  if(k==='picked'&&v[0].startsWith('demo.')&&!STORY_CHOICES[v[0]]?.answers.includes(v[1]))fail(at+': no such answer '+v);
  if(k==='quest'){const q=book.quests.get(v[0]);if(!q||v[1]&&!['new','on','done'].includes(v[1])&&!q.steps[v[1]]&&!q.end[v[1]])fail(at+': no such quest or step '+v);}
  if(k==='not')cond(v,at);if(k==='any')v.forEach(x=>cond(x,at));}};
const spot=(p,zone,at)=>{if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return fail(at+': not a place '+p);if(zone==='bellwake'?!stand(...p):Math.abs(p[0])>23||Math.abs(p[1])>27)fail(at+': nobody can stand at '+p);};
for(const p of PEOPLE){if(!['applebellGreen','bellwake'].includes(p.zone))fail(p.id+': no zone');spot(p.at,p.zone,p.id);cond(p.when,p.id);for(const s of p.spots||[]){spot(s.at,p.zone,p.id);cond(s.when,p.id);}cond(p.opensWhen,p.id);
  if(typeof p.voice==='string'?!VOICES[p.voice]:!p.voice?.pitch)fail(p.id+': no voice');for(const x of [p.name,p.job,...(p.shopHello||[]),...(p.ask?[p.ask,p.back]:[])])text(x,p.id);for(const l of p.lines){text(l.text,l.id);cond(l.when,l.id);}
  if(!p.lines.some(l=>!l.once&&know({...questState({}),story:{picks:{}}},l.when)||p.when))fail(p.id+': has nothing to say to a new hero');}
for(const s of SCENES){s.lines.forEach((l,i)=>{text(l.text,s.id+' '+i);cond(l.when,s.id);if(l.who&&l.who!=='hero'&&!book.people.has(l.who))fail(s.id+': nobody is called '+l.who);});if(s.next&&!book.scenes.has(s.next))fail(s.id+': no talk '+s.next);
  for(const c of s.choices||[]){text(c.text,s.id);cond(c.when,s.id);if(c.to&&!book.scenes.has(c.to))fail(s.id+': no talk '+c.to);if(c.do?.pick&&!STORY_CHOICES[c.do.pick[0]]?.answers.includes(c.do.pick[1]))fail(s.id+': answer not listed in CHOICES '+c.do.pick);}}
for(const q of QUESTS){text(q.name,q.id);text(q.tale,q.id);text(q.topic,q.id);for(const [k,s] of Object.entries(q.steps)){text(s.note,q.id+'/'+k);if(typeof s.at==='string'&&!book.people.has(s.at))fail(q.id+'/'+k+': nobody is called '+s.at);if(Array.isArray(s.at))spot(s.at,s.zone||q.land,q.id+'/'+k);if(s.talk&&!book.scenes.has(s.talk))fail(q.id+'/'+k+': no talk '+s.talk);for(const [w,t] of Object.entries(s.meanwhile||{})){text(t,q.id+'/'+k);if(!book.people.has(w))fail(q.id+'/'+k+': nobody is called '+w);}}
  const pay=new Set(Object.values(q.end).map(e=>JSON.stringify(e.reward)));if(pay.size>1)fail(q.id+': one ending pays better');for(const e of Object.values(q.end))text(e.memory,q.id);}
// ---- play it: every state once (where he is in the quest, which talk, what he answered) ----
const seenScenes=new Set(),clone=h=>JSON.parse(JSON.stringify(h));
for(const q of QUESTS){
  const ends={},done=new Set(),used=new Set(),short={};let paths=0,stuck=0;
  const go=(h,scene,row,log)=>{                                           // scene = the talk that is open, or null: he walks to the next step
    const r=record(h,q.id);
    if(r?.out){ends[r.out]=(ends[r.out]||0)+1;if(!scene){paths++;if(!short[r.out]||log.length<short[r.out].length)short[r.out]=log;return;}}
    const key=JSON.stringify([r?.step,r?.out,scene,h.story.picks,row]);if(done.has(key))return;done.add(key);
    if(!scene){
      const s=r?stepOf(q,r):q.steps[q.offer?'offer':'start'],who=typeof s.at==='string'?s.at:null;if(r)used.add(r.step);
      let ev;if(who){const p=book.people.get(who);if(!know(h,p.when))return fail(`${q.id}/${r?.step}: ${who} isn’t there`);const t=topics(book,h,who).find(t=>t.quest===q.id);if(!t){stuck++;return fail(`${q.id}/${r?.step}: ${who} has nothing to say`);}ev=[{type:'scene',id:t.scene}];}
      else ev=act(book,h,{type:'at',quest:q.id});
      const n=ev.find(e=>e.type==='scene');if(!n){stuck++;return fail(`${q.id}/${r?.step}: nothing happens there`);}
      return go(h,n.id,0,[...log,'→ '+(who||s.at)]);
    }
    seenScenes.add(scene);const v=sceneFor(book,h,scene);row+=v.lines.length;if(!v.lines.length)fail(scene+': nobody says anything');
    if(row>ROW)fail(`${scene}: ${row} lines before he may do something`);
    for(const l of v.lines)if(l.who&&l.who!=='hero'){const p=book.people.get(l.who);if(record(h,q.id)&&!l.off&&!know(h,p.when)&&!log.at(-1)?.startsWith?.('·')&&scene.endsWith('town'))fail(`${scene}: ${l.who} isn’t there`);}
    if(v.choices.length){const all=book.scenes.get(scene).choices;for(const c of v.choices){const g=clone(h),ev=act(book,g,{type:'choose',scene,choice:c.i,quest:q.id});
        const to=ev.findLast(e=>e.type==='scene')?.id||null;if(!to&&all[c.i].do?.stay)continue;if(!to&&JSON.stringify(record(g,q.id))===JSON.stringify(record(h,q.id))){stuck++;fail(`${scene}: “${c.text}” leads nowhere`);continue;}go(g,to,0,[...log,'· '+c.text]);}}
    else{const g=clone(h),ev=act(book,g,{type:'over',scene,quest:q.id}),to=ev.findLast(e=>e.type==='scene')?.id||null;
      if(!to&&JSON.stringify(record(g,q.id))===JSON.stringify(record(h,q.id))&&!record(g,q.id)?.out){stuck++;fail(scene+' ends and nothing moves');return;}go(g,to,to?row:0,log);}
  };
  for(const won of [false,true]){const h={name:'Robin',lvl:2,cls:'mage',scaling:{beaten:won?{drownedKeep:['normal']}:{}}};questState(h);done.clear();go(h,null,0,[]);}   // before the Captain, and after him
  for(const e in q.end)if(!ends[e])fail(`${q.id}: nobody ever gets to the ending “${e}”`);
  for(const s in q.steps)if(s!=='start'&&!used.has(s))fail(`${q.id}: nobody ever gets to the step “${s}”`);
  const wordsIn=t=>t.split(/\s+/).length,mine=SCENES.filter(s=>seenScenes.has(s.id)&&s.id.startsWith(q.steps.start.talk.split('.')[0]+'.'));
  if(!stuck)ok(`${q.id}: ${done.size} situations, ${Object.entries(short).map(([e,l])=>e+' in '+l.length+' moves').join(', ')}, ${mine.reduce((n,s)=>n+s.lines.reduce((m,l)=>m+wordsIn(l.text),0),0)} words`);
}
for(const s of sc)if(!seenScenes.has(s))fail(s+': no way leads to this talk');
// ---- does somebody bring it up again? ----
const later=[...LINES,...PEOPLE.flatMap(p=>p.lines.map(l=>({...l,who:p.id})))],asks=(w,id,a)=>Object.entries(w||{}).some(([k,v])=>k==='picked'?v[0]===id&&v[1]===a:k==='any'?v.some(x=>asks(x,id,a)):false);
for(const [id,c] of Object.entries(STORY_CHOICES))for(const a of c.answers){const n=later.filter(l=>asks(l.when,id,a)),after=n.filter(l=>l.when.beat);n.length&&after.length?ok(`${id} = ${a}: ${n.length} lines, ${after.length} only after the Captain (${[...new Set(after.map(l=>l.who))].join(', ')})`):fail(`${id} = ${a}: ${n.length?'nothing new after the Captain':'nobody mentions it'}`);}
if(process.argv.includes('--read'))for(const q of QUESTS){console.log('\n===== '+q.name+' =====');const pre=q.steps.start.talk.split('.')[0]+'.';for(const s of SCENES.filter(s=>s.id.startsWith(pre))){console.log('\n['+s.id+']');for(const l of s.lines)console.log('  '+(l.who?(book.people.get(l.who)?.name||'Hero')+': ':'(')+l.text+(l.who?'':')')+(l.when?'   {'+JSON.stringify(l.when)+'}':''));for(const c of s.choices||[])console.log('    > '+c.text+(c.to?'  -> '+c.to:'')+(c.do?'  '+JSON.stringify(c.do):''));if(s.next)console.log('    -> '+s.next);}}
process.exit(bad?1:0);
