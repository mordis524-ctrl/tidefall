// ARMOR PIECES ("Lego armor"): rigid models glued to one bone of the hero's skeleton each.
// First test set from Chat's free CC0 finds (Quaternius, docs/ARMOR_CANDIDATES.md); not wired to items yet.
//   bone  = Mixamo bone the piece rides on
//   width = the piece's widest side in metres once worn (the model is scaled to it)
//   type  = the Grip Editor type its placement is saved under (GRIPS.types[type]); fine-tune there
//   mirror = also wear a flipped copy on the other side's bone (gloves, shoulder pads, boots)
// Try them on the Tester hero with ?armor=knightHelmet,gildedChest (see js/main.js).
export const ARMOR = {
  knightHelmet: { name: 'Knight Helm', url: 'assets/models/armor/incoming/knight-plate/helmet.glb', bone: 'mixamorigHead', width: .34, type: 'helmet' },
  knightChest: { name: 'Knight Cuirass', url: 'assets/models/armor/incoming/knight-plate/chest.glb', bone: 'mixamorigSpine2', width: .5, type: 'chest' },
  gildedChest: { name: 'Gilded Cuirass', url: 'assets/models/armor/incoming/gilded-plate/chest.glb', bone: 'mixamorigSpine2', width: .62, type: 'chest' },
  scoutChest: { name: 'Scout Jerkin', url: 'assets/models/armor/incoming/scout-leather/chest.glb', bone: 'mixamorigSpine2', width: .5, type: 'chest' },
  scoutGlove: { name: 'Scout Glove', url: 'assets/models/armor/incoming/scout-leather/glove.glb', bone: 'mixamorigRightHand', width: .16, type: 'glove', mirror: 'mixamorigLeftHand' },
};
