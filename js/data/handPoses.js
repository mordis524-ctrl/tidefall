// EMPTY HANDS: our own finger poses for every body with the usual skeleton, and which motion uses which pose when.
// Set them live in the Grip Editor (?grip, "Empty hands"). Used by js/looks/handPose.js, and by tools/films/hands.py, which reads the block
// between the two marks: keep it plain JSON.
//   limits      what a human hand can do (degrees). Nothing goes past them, whatever a slider or a file says.
//   poses       finger: [base, middle] = how far it bends toward the palm from a flat, straight hand. The tip is no number of its own: it follows the
//               middle joint (`tip` times as far), as in a real finger. spread = degrees between two neighbours.
//               Thumb: [base, middle, tip] and across (over the palm), counted from how the thumb of a body lies by itself.
//   motions     clip: hand: [[second it is reached, pose, how much of it (1 = all, the rest is `relaxed`)], ...]
//   ease        seconds from one pose to the next
export const HAND_DEFAULTS = /*json*/{
  "tip": 0.6, "ease": 0.4,
  "limits": { "base": [0, 90], "middle": [0, 105], "spread": [0, 12], "thumb": [[-10, 35], [0, 50], [0, 70]], "across": [-15, 40] },
  "poses": {
    "relaxed": { "Index": [18, 26], "Middle": [24, 32], "Ring": [29, 36], "Pinky": [32, 36], "spread": 3, "Thumb": [0, 8, 10], "across": 4 },
    "flat": { "Index": [4, 6], "Middle": [4, 7], "Ring": [5, 8], "Pinky": [5, 9], "spread": 4, "Thumb": [-4, 4, 4], "across": -4 },
    "pickUp": { "Index": [46, 42], "Middle": [50, 46], "Ring": [52, 50], "Pinky": [52, 52], "spread": 2, "Thumb": [14, 14, 16], "across": 24 },
    "fist": { "Index": [62, 78], "Middle": [68, 82], "Ring": [72, 82], "Pinky": [74, 78], "spread": 1, "Thumb": [14, 30, 34], "across": 26 },
    "scared": { "Index": [8, 50], "Middle": [12, 56], "Ring": [16, 58], "Pinky": [18, 54], "spread": 7, "Thumb": [4, 20, 24], "across": 2 },
    "hold": { "Index": [42, 52], "Middle": [46, 54], "Ring": [48, 56], "Pinky": [50, 56], "spread": 2, "Thumb": [10, 22, 24], "across": 30 },
    "point": { "Index": [2, 4], "Middle": [60, 76], "Ring": [66, 78], "Pinky": [68, 74], "spread": 1, "Thumb": [10, 24, 26], "across": 22 }
  },
  "motions": {
    "SitDown": { "Left": [[0, "relaxed"], [1.5, "flat", 0.3], [2.5, "flat", 0.35]], "Right": [[0, "relaxed"], [1.5, "flat", 0.3], [2.5, "flat", 0.35]] },
    "SitIdle": { "Left": [[0, "flat", 0.35]], "Right": [[0, "flat", 0.35]] },
    "StandUp": { "Left": [[0, "flat", 0.35], [1.5, "relaxed"]], "Right": [[0, "flat", 0.35], [1.7, "relaxed"]] },
    "KneelDown": { "Left": [[0, "relaxed"], [1.6, "flat", 0.5], [2.9, "relaxed"]], "Right": [[0, "relaxed"], [1.6, "flat", 0.5], [2.9, "relaxed"]] },
    "KneelIdle": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "Sleep": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "GetUp": { "Left": [[0, "relaxed"], [2.6, "flat"], [5.3, "fist"]], "Right": [[0, "relaxed"], [2.6, "flat"], [5.3, "fist"]] },
    "Talk": { "Left": [[0, "relaxed"], [1.0, "flat", 0.6], [2.4, "relaxed"]], "Right": [[0, "relaxed"], [1.0, "flat", 0.6], [2.4, "relaxed"]] },
    "PickUp": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"], [1.5, "flat", 0.6], [2.1, "pickUp"]] },
    "Terrified": { "Left": [[0, "relaxed"], [1.6, "scared"]], "Right": [[0, "relaxed"], [1.6, "scared"]] },
    "WalkBack": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "Talk2": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"], [1.0, "flat", 0.6], [2.4, "relaxed"]] },
    "Laugh": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "Wave": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"], [0.5, "flat", 0.9], [3.1, "relaxed"]] },
    "Cheer": { "Left": [[0, "relaxed"], [0.5, "fist"], [3.8, "relaxed"]], "Right": [[0, "relaxed"], [0.5, "fist"], [3.8, "relaxed"]] },
    "Thanks": { "Left": [[0, "relaxed"], [0.9, "flat", 0.5], [2.4, "relaxed"]], "Right": [[0, "relaxed"], [0.8, "flat", 0.8], [2.4, "relaxed"]] },
    "Point": { "Left": [[0, "relaxed"], [1.8, "point"], [2.8, "relaxed"]], "Right": [[0, "relaxed"]] },
    "React": { "Left": [[0, "relaxed"], [0.9, "flat", 0.6], [4.2, "relaxed"]], "Right": [[0, "relaxed"], [0.9, "flat", 0.6], [4.2, "relaxed"]] },
    "Sad": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "Lean": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "Bartend": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"], [2.1, "hold"], [5.5, "relaxed"]] },
    "Dance": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "SitDrink": { "Left": [[0, "flat", 0.35]], "Right": [[0, "hold"]] },
    "SitTalk": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "TakeItem": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"], [1.5, "pickUp"]] },
    "Dig": { "Left": [[0, "fist"]], "Right": [[0, "fist"]] },
    "Hostage": { "Left": [[0, "relaxed"], [1.2, "scared", 0.7]], "Right": [[0, "relaxed"], [1.2, "scared", 0.7]] },
    "TurnLeft": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "TurnRight": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "TurnBack": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] },
    "StopWalk": { "Left": [[0, "relaxed"]], "Right": [[0, "relaxed"]] }
  }
}/*end*/;
export const HAND_NAMES = { relaxed: 'Relaxed', flat: 'Flat (on a knee or the ground)', pickUp: 'Picking up', fist: 'Loose fist', scared: 'Scared', hold: 'Around a mug or a handle', point: 'Pointing' };

const KEY = 'tf_hands_v1', clone = o => JSON.parse(JSON.stringify(o));
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
// the poses in use: one shared object, so a slider shows right away. Only changed poses are kept in the browser.
export const HAND_POSES = { ...clone(HAND_DEFAULTS.poses) };
for (const [k, p] of Object.entries(saved())) if (HAND_POSES[k]) Object.assign(HAND_POSES[k], clone(p));
export const handEdits = () => Object.fromEntries(Object.entries(HAND_POSES).filter(([k, p]) => JSON.stringify(p) !== JSON.stringify(HAND_DEFAULTS.poses[k])));
export function saveHands() { try { localStorage.setItem(KEY, JSON.stringify(handEdits())); return true; } catch { return false; } }
export function resetHands(only) {
  for (const k of only ? [only] : Object.keys(HAND_POSES)) { for (const f of Object.keys(HAND_POSES[k])) delete HAND_POSES[k][f]; Object.assign(HAND_POSES[k], clone(HAND_DEFAULTS.poses[k])); }
  if (!only) try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}

const { limits: L, motions, ease, tip } = HAND_DEFAULTS, FOUR = ['Index', 'Middle', 'Ring', 'Pinky'], held = (v, [a, b]) => Math.min(b, Math.max(a, v)), mixed = (a, b, k) => a + (b - a) * k;
const human = p => ({ ...Object.fromEntries(FOUR.map(f => [f, [held(p[f][0], L.base), held(p[f][1], L.middle)]])), spread: held(p.spread, L.spread), Thumb: p.Thumb.map((v, i) => held(v, L.thumb[i])), across: held(p.across, L.across) });
const blend = (a, b, k) => ({ ...Object.fromEntries([...FOUR, 'Thumb'].map(f => [f, a[f].map((v, i) => mixed(v, b[f][i], k))])), spread: mixed(a.spread, b.spread, k), across: mixed(a.across, b.across, k) });
// a pose by name, `much` of it on top of the relaxed hand
export const handPose = (name, much = 1) => much >= 1 ? human(HAND_POSES[name]) : blend(human(HAND_POSES.relaxed), human(HAND_POSES[name]), much);
// the fingers of one hand at a second of a motion
export function handAt(clip, side, t) {
  const keys = motions[clip]?.[side]; if (!keys) return handPose('relaxed');
  let now = handPose(keys[0][1], keys[0][2]);
  for (const [at, name, much] of keys.slice(1)) { const k = held((t - at + ease) / ease, [0, 1]); if (k <= 0) break; now = blend(now, handPose(name, much), k * k * (3 - 2 * k)); }
  return now;
}
export const TIP = tip, HAND_LIMITS = L;
