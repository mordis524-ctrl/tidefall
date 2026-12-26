// Inert until imported. Only the development page imports this catalog.
export const selection = {
  secondPulse: { item: 'Second Pulse', owner: 'warrior', rarity: 'purple', type: 'sword2h', length: 1.59,
    grip: -.301, fx: -.215, square: true, thin: .54, handle: [.037,.055], turn: 18, stance: 'big',
    metal: {shine: 1.16, glow: 1, bumps: .56}, ink: .0003, later: true, url: 'assets/models/armory/secondPulse.glb' },
};
// Per-item offsets in the current model's grip layer, in metres.
const fingers=[20,45,42];
const curl={Thumb:[0,20,14],thumbSpread:8,Index:fingers,Middle:fingers,Ring:fingers,Pinky:fingers};
export const adjustments={
  secondPulse:{pos:[-.0113,0,.0015],fist:curl},
};
