// APPLEBELL FOR TWO: who stands there, and what they say to two friends (js/demo/coopTown.js). First drafts, for the owner to change.
// A LINE as in js/story/facts.js: `when`, `once`, `weight`. Nobody here knows why the Captain sets a table (his story: js/data/bossStories.js).
const beaten={beat:'drownedKeep'};
export const WHO=['demo.hattie','demo.dob'];
export const LINES={
  'demo.hattie':[
    {once:true,weight:5,when:beaten,text:'You two came back! And you’re wet. Sit down. I don’t have a table, but sit down.'},
    {once:true,weight:4,when:{not:beaten},text:'Somebody carried off my supper table last night. With the supper on it. The puddles go straight out the gate, to the Drowned Keep. Would you two go and look?'},
    {when:beaten,text:'I’m making soup. It’s for the two of you, so somebody has to eat the carrots.'},
    {text:'There’s two of you, so there’s no excuse. One of you hits things, and the other one looks for my table.'}],
  'demo.dob':[
    {once:true,weight:5,when:beaten,text:'They came back! Both of them! I counted twice. That’s one each.'},
    {once:true,weight:4,when:{not:beaten},text:'Halt! Oh, there’s two of you. The gate goes to the Drowned Keep tonight. It asks if you’re both ready, and it means both. Nobody goes in by accident on my watch.'},
    {when:beaten,text:'The Keep’s still open, if you want to go again. He never really stays down.'},
    {text:'If your friend falls down in there, go and pick them up. It takes a moment. It’s still faster than walking home.'}],
};
