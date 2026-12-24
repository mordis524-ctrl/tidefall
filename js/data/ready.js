// "ARE YOU READY?" before a dungeon: every word and number. The window: js/ui/ready.js. Two players: js/coop/gate.js. Alone: js/travel.js.
export const READY = {
  count: 5,        // seconds from the last yes until both go in
  wait: 60,        // seconds a question stays open for an answer
  yes: 'I’m ready', no: 'Not yet', stop: 'Wait', ok: 'Ready', open: 'Deciding…', go: 'Here we go…',
  // one line per place; {friend} = the other one's name
  places: {
    drownedKeep: { title: 'The Drowned Keep', alone: 'Room after room of drowned sailors, and the Captain at the end. Ready?', asked: '{friend} wants to go into the Keep. Are you ready?', asks: 'Room after room of drowned sailors, and the Captain at the end.' },
    applebellGreen: { title: 'Back to Applebell', alone: 'Head back to Applebell Green?', asked: '{friend} wants to head back to Applebell. Are you ready?', asks: 'Both of you go back to Applebell Green together.' },
    other: { title: '{place}', alone: 'There’s no easy way back out once you’re in. Ready?', asked: '{friend} wants to go in. Are you ready?', asks: 'You go in together.' },
  },
  friendNo: '{friend} isn’t ready yet.', youNo: 'No rush. You both stay here.', late: 'Nobody answered, so you both stay here.', stopped: '{friend} needs a moment.', alone: 'Your friend isn’t here. You can go in alone, and they can follow with the code {code}.',
  hostGone: 'Your friend isn’t here right now. Wait for them, or leave from the menu.',
};
