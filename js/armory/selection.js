// Inert until imported. Only the development page imports this catalog.
export const selection = {
  walkingKiln: { item: 'Walking Kiln', owner: 'warrior', rarity: 'orange', type: 'sword2h', length: 1.64, grip: -.251, fx: -.148,
    square: true, stance: 'big', thin: .64, handle: [.036,.059], turn: 18, focus: [.032,.132,0,1.65],
    metal: {shine: 1.08, glow: 1, bumps: .55}, ink: .0002, later: true, url: 'assets/models/armory/walkingKiln.glb' },
  hook: { item: 'Hook', owner: 'warrior', type: 'sword', length: 1.14, grip: -.398, fx: -.293,
    square: true, thin: .64, handle: [.046,.057], turn: 18, focus: [.018,.081,0,1.34],
    metal: {shine: .94, glow: 1, bumps: .29}, ink: .00009, later: true, url: 'assets/models/armory/hook.glb' },
  carrionDebt: { item: "Carrion's Debt", owner: "necromancer", rarity: "purple", type: "staff", length: 1.98,
    grip: -.114, fx: .252, square: true, turn: -62, thin: .65, focus: [.213,.331,0,1.31],
    metal: {shine: 1.18, glow: 1.36, bumps: .74}, ink: .00025, later: true, url: "assets/models/armory/carrionDebt.glb" },
  secondPulse: { item: 'Second Pulse', owner: 'warrior', rarity: 'purple', type: 'sword2h', length: 1.59,
    grip: -.301, fx: -.215, square: true, thin: .54, handle: [.037,.055], turn: 18, stance: 'big',
    metal: {shine: 1.16, glow: 1, bumps: .56}, ink: .0003, later: true, url: 'assets/models/armory/secondPulse.glb' },
  levy: { item: 'Levy', owner: 'warrior', type: 'sword', length: 1.10, grip: -.29, fx: -.192,
    square: true, thin: .82, handle: [.045,.065], turn: 18, focus: [0,.114,0,1.45],
    metal: {shine: .91, glow: 0, bumps: .52}, ink: .00009, later: true, url: 'assets/models/armory/levy.glb' },
  court: { item: 'Court', owner: 'warrior', type: 'sword', length: 1.10, grip: -.29, fx: -.192,
    square: true, thin: .82, handle: [.045,.065], turn: 18, focus: [0,.114,0,1.45],
    metal: {shine: 1.01, glow: 0, bumps: .34}, ink: .00009, later: true, url: 'assets/models/armory/court.glb' },
};
// Per-item offsets in the current model's grip layer, in metres.
const fingers=[20,45,42];
const curl={Thumb:[0,20,14],thumbSpread:8,Index:fingers,Middle:fingers,Ring:fingers,Pinky:fingers};
export const adjustments={
  hook:{pos:[-.0113,0,.0015],fist:curl},
  carrionDebt:{pos:[-.02025,.0885,.01151],fist:curl},
  secondPulse:{pos:[-.0113,0,.0015],fist:curl},
};
