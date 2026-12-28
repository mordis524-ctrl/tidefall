// THE BIG STORY IN HOIST: the evening after the fight on the beach, Trudy, the boat that needs three things, and Tess at the cold forge. Shapes: js/quests/rules.js. Trudy's scene is the owner's own, word for word.
//   fact: 'name' on a step or an ending = this is remembered from then on (js/town/town.js)
import { at, facing } from '../../land/hoist/shape.js';
import { TAVERN, spin } from '../../land/hoist/rooms.js';
void at; void facing;
export const QUESTS = [{
  id: 'hoist.welcome', name: 'The Night After', giver: 'ike', land: 'hoist', kind: 'main', level: 1, needs: {}, call: 'Ike is waving at you from the big wheel.', tale: 'A party, a dream, a boat with nothing on it, and an empty chair at the forge.',
  steps: {
    start: { note: 'Ike is waving at you from the big wheel.', at: 'ike', talk: 'hw.gate', next: 'party', zone: 'hoist' },
    party: { note: 'Go to Patty’s. It’s the one with the noise coming out of it.', at: spin(TAVERN, -1.2, 3.4), near: 2.2, talk: 'hw.party', next: 'trudy', zone: 'hoist', meanwhile: { ike: 'What are you still doing out here? Go eat!' } },
    trudy: { note: 'Trudy is sitting by the fire. She has been asking about you.', at: 'trudy', talk: 'hw.trudy', next: 'arlo', zone: 'hoist', meanwhile: { patty: 'Trudy first. Then seconds.' } },
    arlo: { note: 'Trudy told everybody about your dream. Arlo builds boats: he’s at the west end of the quay from seven in the morning. A bench is a good place to wait.', at: 'arlo', talk: 'hw.arlo', next: 'tess', zone: 'hoist', fact: 'hoist.party' },
    tess: { note: 'The boat needs planks, a sail and iron. For the iron, somebody has to go see Tess at the forge.', at: 'tess', talk: 'hw.tess', next: 'keep', zone: 'hoist', fact: 'hoist.boat' },
    keep: { note: 'Hank was taken to the Drowned Captain’s table, in the Keep at the north end of Halfstorm. Bring him home.', when: { beat: 'drownedKeep' }, next: 'hank', meanwhile: { tess: 'Did you find… no. Okay. I’ll be right here.' } },
    hank: { note: 'Hank is home. The forge is lit again.', at: 'hank', talk: 'hw.home', zone: 'hoist' },
  },
  end: { home: { memory: 'You brought Hank back from the Captain’s table. The forge is lit, and Arlo has his nails.', reward: { gold: 80, xp: 260 }, fact: 'hoist.iron' } },
}];
export const SCENES = [
  { id: 'hw.gate', lines: [
    { who: 'ike', text: 'There they are! Watch the boards, the street’s still got sand all over it from last night.' },
    { who: 'ike', text: 'Listen. We stood on that beach and you stood there with us, and you didn’t run. Two of my own cousins ran. So you don’t pay for anything tonight, and if somebody tries to let you, you send them to me.' },
    { who: 'ike', text: 'Patty’s got the whole place lit up. Follow the noise. I’ve got to pull this street up in a while, and I’d like you to be on this side of it when I do.' }] },
  { id: 'hw.party', lines: [
    { who: 'patty', text: 'Shut the door, sit down, don’t argue. That’s your plate. The one next to it is also your plate.' },
    { who: 'stan', text: 'I was just telling them how you and me held the left side!' },
    { who: 'patty', text: 'You held a bucket, Stan.' },
    { who: 'patty', text: 'They got Hank. I’m not going to stand here and act like they didn’t. But they came for all of us, and they left with one, and that’s because you were down there. So tonight we eat, and tomorrow we feel terrible.' },
    { who: 'patty', text: 'Do me a favor and go say hi to Trudy, over by the fire. She’s been asking about you since Wendell brought you in, and she’s never going to get up and do it herself.' }] },
  { id: 'hw.trudy', lines: [
    { who: 'trudy', text: 'You’re the one Wendell found, aren’t you? He told us you got shipwrecked on that little island out there. So what are you going to do now?' },
    { who: 'hero', text: 'I want to see the whole world.' },
    { who: 'trudy', text: 'The whole world? My goodness, that’s an ambitious dream. I’m as old as they come, and I’ve never even made it to the next island. Well, if you’re really going out there, maybe you can do something for me.' },
    { who: 'trudy', text: 'I was here the night of the Tidefall. Everybody will tell you it was a star. But I saw it come down, and I’m telling you, it looked at me.' },
    { who: 'trudy', text: 'I’ve told people that my whole life, and they just pat my hand. If you ever find out what it was, come back and tell me, would you?' }] },
  { id: 'hw.arlo', lines: [
    { who: 'arlo', text: 'Oh! Hi. You’re the one who wants to see the whole world. Trudy told me. Then she came back and told me again.' },
    { who: 'arlo', text: 'So, I’ve got a boat. Kind of. She’s got a good shape to her, but she needs planks, and she needs a sail, and she needs a whole lot of nails. I can do the work. I just can’t do it with nothing.' },
    { who: 'arlo', text: 'Gus cuts wood, out by the forest. Bev up at the mill has the only sailcloth on Halfstorm. And iron was always Hank. So I guess now it’s Tess. Somebody should go see her. I keep walking over there, and then I walk back.' }] },
  { id: 'hw.tess', lines: [
    { who: 'tess', text: 'We’re closed. Sorry. The fire’s out, and I can’t get it to light. I know how. I’ve done it every morning since I was seven. I just stand here.' },
    { who: 'tess', text: 'He put me in the coal bin. That’s why they didn’t get me. He shut the lid and he sat on it, and I could hear him talking to them, all friendly, like they’d come in for horseshoes.' },
    { who: 'tess', text: 'They didn’t even hit him. They had a chair with them. They set it down on the sand and pulled it out for him, the way you do for company. Who brings a chair?' },
    { who: 'tess', text: 'They’ve got a place up north, in the old Keep. If you’re really going around the whole world, you’re going to walk right by it. He’s got red hair and he talks too much. Tell him I’m not mad about the coal bin.' }] },
  { id: 'hw.home', lines: [
    { who: 'hank', text: 'So I’m sitting there between two dead fellas, passing the salt, because that’s all they want, they want you to pass things. And the door opens, and it’s you.' },
    { who: 'hank', text: 'I don’t know what you give a person for that. I’ve got a forge and it’s hot again. Anything you carry that’s got an edge on it, you bring it to me first.' },
    { who: 'tess', text: 'Arlo has his nails. I made all of them last night. Once it finally lit, I couldn’t stop.' },
    { who: 'hank', text: 'She was sitting in my chair when I walked in. She thinks I didn’t see her get up.' }], choices: [{ text: '(Shake his hand.)', do: { end: 'home' } }] },
];
