// ?story=bellwake.else:road,beat:drownedKeep,seen:rainUp  gives the quick test hero a past (never saved).
import {choose,storyState} from './facts.js';
import {CHOICES} from '../data/lines/index.js';
export function storyTest(h,text){
  if(!text)return;storyState(h);
  for(const part of text.split(',')){
    const [k,v]=part.split(':');
    if(k==='beat')((h.scaling??={}).beaten??={})[v]=['normal'];
    else if(k==='seen')h.story.seen[v]=1;
    else if(CHOICES[k]?.answers.includes(v))choose(h,k,v);
  }
}
