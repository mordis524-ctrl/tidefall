// The Meshy-made pet models (one entry per pet). Pets listed in PETS (data/pets.js) keep their stats there; this file
// only says how to load, size and animate the 3D model.
//   file:   the GLB in assets/models/pets/
//   height: target height in metres (from PET_EVOLUTIONS)
//   yaw:    turn applied so the pet's head points along +Z (the game's "forward")
//   kind:   'walker' plays the model's own Walking/Idle clips; 'flyer' has no clips, so the code flaps the wings.
//   glow:   how much the painted texture glows (hex grey); a bigger number reads better on dark models.
//   wings:  flyers only. Bone chains from the shoulder outward (Meshy names them Bone_0xx). The code turns the
//           first bones of each chain about the pet's forward axis. hover = feet height above ground (metres).
export const MESHY_PETS = {
  pip:   { file: 'assets/models/pets/pet_pip_final.glb',   height: 1.12, yaw: 0, kind: 'walker', glow: 0x4a4a4a },
  kip:   { file: 'assets/models/pets/pet_kip_final.glb',   height: 0.90, yaw: 0, kind: 'walker', glow: 0x4a4a4a },
  scoop: { file: 'assets/models/pets/pet_scoop_final.glb', height: 0.95, yaw: 0, kind: 'walker', glow: 0x4a4a4a },
  folio: { file: 'assets/models/pets/pet_folio_final.glb', height: 1.05, yaw: 0, kind: 'flyer', glow: 0x4a4a4a, hover: 0.45,
    wings: { left: ['Bone_018', 'Bone_017', 'Bone_016'], right: ['Bone_022', 'Bone_021', 'Bone_020'] } },
  raven: { file: 'assets/models/pets/pet_raven_final.glb', height: 1.20, yaw: 0, kind: 'flyer', glow: 0x707070, hover: 0.6,
    wings: { left: ['Bone_020', 'Bone_019', 'Bone_018'], right: ['Bone_015', 'Bone_014', 'Bone_013'] } },
};
