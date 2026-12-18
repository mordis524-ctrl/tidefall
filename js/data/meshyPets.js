// The Meshy-made pet models (one entry per pet). Pets listed in PETS (data/pets.js) keep their stats there; this file
// only says how to load, size and animate the 3D model.
//   file:   the GLB in assets/models/pets/
//   height: target height in metres (from PET_EVOLUTIONS)
//   yaw:    turn applied so the pet's head points along +Z (the game's "forward")
//   kind:   'walker' plays the model's own Walking/Idle clips; 'flyer' has no clips, so the code flaps the wings.
//   glow:   how much the painted texture glows (hex grey); a bigger number reads better on dark models.
//   yaw:    also squares the whole body (some animations are baked slightly off straight).
//   aim:    walkers only. Every frame the neck and head are put back to the way the model was built, straight on the spine (tail base to neck)
//           like a dog looking ahead, whatever the animation does to them. spine = [tail base bone, neck bone]; yaw = extra turn (radians) because
//           the rest pose of these two heads is itself turned to one side; pitch = lift (radians); nose = bones of the head (for measuring).
//   head:   bones from the neck up to the head; the code sways them a little so the pet does not look stiff.
//   tail:   walkers with a tail: bones from the base outward; they sway side to side (the birds get none).
//   line:   outline color (a dark tint of the pet's own colors, softer than pure black).
//   wings:  flyers only. Bone chains from the shoulder outward (Meshy names them Bone_0xx). The code turns the
//           first bones of each chain about the pet's forward axis. hover = feet height above ground (metres).
export const MESHY_PETS = {
  pip:   { file: 'assets/models/pets/pet_pip_final.glb',   height: 1.12, yaw: .29, kind: 'walker', glow: 0x4a4a4a,
    head: ['neck1', 'head'], tail: ['tail1', 'tail2', 'tail3', 'tail4'], line: '#4a1d0e',
    aim: { spine: ['tail1', 'neck1'], nose: ['head', 'jaw'], yaw: .85, pitch: .1 } },
  kip:   { file: 'assets/models/pets/pet_kip_final.glb',   height: 0.90, yaw: .45, kind: 'walker', glow: 0x4a4a4a,
    head: ['neck1', 'head'], tail: ['tail1', 'tail2', 'tail3', 'tail4'], line: '#5a1f35',
    aim: { spine: ['tail1', 'neck1'], nose: ['head', 'jaw'], yaw: .38, pitch: -.15 } },
  scoop: { file: 'assets/models/pets/pet_scoop_final.glb', height: 0.95, yaw: 0, kind: 'walker', glow: 0x4a4a4a,
    head: ['mixamorigNeck', 'mixamorigHead'], line: '#141c55' },
  folio: { file: 'assets/models/pets/pet_folio_final.glb', height: 1.05, yaw: 0, kind: 'flyer', glow: 0x4a4a4a, hover: 0.45, head: ['Bone_014', 'Bone_013', 'Bone_012'], line: '#3a1a4d',
    wings: { left: ['Bone_018', 'Bone_017', 'Bone_016'], right: ['Bone_022', 'Bone_021', 'Bone_020'] } },
  raven: { file: 'assets/models/pets/pet_raven_final.glb', height: 1.20, yaw: 0, kind: 'flyer', glow: 0x707070, hover: 0.6, head: ['Bone_023', 'Bone_022'], line: '#2a0f45',
    wings: { left: ['Bone_020', 'Bone_019', 'Bone_018'], right: ['Bone_015', 'Bone_014', 'Bone_013'] } },
};
