// ONE TRANSLATION between the two skeletons our people have. Heroes (Nell, Nolan, Minnow) have Mixamo's names (mixamorig:LeftArm), everybody made like the townsman
// has the names of the free packs (upperarm_l). Whoever works on both asks for the usual name: js/looks/handPose.js here, tools/films/names.py for the motions tool,
// which reads the block between the two marks: keep it plain JSON. Left side only, the right one is the same with _r. Bones that stand in neither list keep their own name.
const LIST = /*json*/{
  "both": { "pelvis": "Hips", "spine_01": "Spine", "spine_02": "Spine1", "spine_03": "Spine2", "neck_01": "Neck", "Head": "Head" },
  "left": { "clavicle_l": "Shoulder", "upperarm_l": "Arm", "lowerarm_l": "ForeArm", "hand_l": "Hand", "thigh_l": "UpLeg", "calf_l": "Leg", "foot_l": "Foot", "ball_l": "ToeBase" },
  "fingers": { "thumb": "Thumb", "index": "Index", "middle": "Middle", "ring": "Ring", "pinky": "Pinky" }
}/*end*/;
const NAMES = { ...LIST.both };
for (const [s, side] of [['l', 'Left'], ['r', 'Right']]) {
  for (const n in LIST.left) NAMES[n.slice(0, -1) + s] = side + LIST.left[n];
  for (const f in LIST.fingers) for (const i of [1, 2, 3]) NAMES[`${f}_0${i}_${s}`] = `${side}Hand${LIST.fingers[f]}${i}`;
}
// 'upperarm_l' or 'mixamorig:LeftArm' (three.js drops the colon) -> 'LeftArm'
export const usualName = n => NAMES[n] || n.replace(/^mixamorig:?/, '');
