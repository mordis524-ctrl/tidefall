import fs from 'fs';
const m=await import('/home/claude/tf-story/js/data/quests/redmoon/index.js');const by={};
for(const s of m.SCENES)if(s.id.startsWith('steps.'))s.lines?.forEach((l,i)=>{if(l.who)(by[l.who]??=[]).push({id:s.id+'.'+i,text:l.text});});
for(const k in by){by[k]=by[k].filter((l,i,a)=>{const j=a.findIndex(x=>x.text===l.text);if(j<i){a[j].also=[...(a[j].also||[]),l.id];return false;}return true;});}
fs.writeFileSync('/home/claude/work/voicelines.json',JSON.stringify(by,null,1));
for(const k in by)console.log('##',k,by[k].length,'\n'+by[k].map(l=>l.text.replace(/, \{name\}/g,'').replace(/\{name\}/g,'friend')).join('\n'));
