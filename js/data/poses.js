// POSES: fixed bone corrections laid on top of every animation, set in the Pose Editor (?pose).
// For the hero and each pet: { boneName: [nod, turn, tilt] } in degrees, turned around the model's own axes
// (nod = around its side-to-side axis, turn = around its up axis, tilt = around its front-to-back axis), so the
// numbers mean the same on any model whatever the bone's own axes are.
// Defaults are here; the owner's edits are kept per browser (localStorage tf_poses_v1) and layered on top.
// "Copy for Claude" in the editor prints the edits so they can be written into POSE_DEFAULTS.
export const POSE_DEFAULTS = {
  // The owner's poses, set in the Pose Editor (2026-12-18).
  hero: { mixamorigHead: [-8, -18, -2] },
  pets: {   // petId (js/data/meshyPets.js): { boneName: [nod, turn, tilt] }
    pip: { neck1: [0, -60, 0], jaw_01: [0, 28, 7], jaw_02: [0, 28, 7] },
    kip: { head: [0, -40, 0] },
  },
};

const KEY = 'tf_poses_v1';
const clone = o => JSON.parse(JSON.stringify(o));
function read() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : {}; } catch { return {}; } }
function layer(base, over) {
  const out = clone(base);
  for (const k of ['hero']) out[k] = { ...out[k], ...(over[k] || {}) };
  for (const [id, t] of Object.entries(over.pets || {})) out.pets[id] = { ...(out.pets[id] || {}), ...t };
  return out;
}
export const POSES = layer(POSE_DEFAULTS, read());

// Only bones that differ from the defaults are saved.
export function poseEdits() {
  const out = {}, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const d = (cur, def) => { const o = {}; for (const [b, v] of Object.entries(cur)) if (!same(v, def[b]) && !(v.every(n => !n) && !def[b])) o[b] = v; return o; };
  const h = d(POSES.hero, POSE_DEFAULTS.hero); if (Object.keys(h).length) out.hero = h;
  for (const [id, t] of Object.entries(POSES.pets)) { const p = d(t, POSE_DEFAULTS.pets[id] || {}); if (Object.keys(p).length) (out.pets ??= {})[id] = p; }
  return out;
}
export function savePoses() { try { localStorage.setItem(KEY, JSON.stringify(poseEdits())); return true; } catch { return false; } }
export function resetPoses() {
  try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
  const d = clone(POSE_DEFAULTS); POSES.hero = d.hero; POSES.pets = d.pets;
}
