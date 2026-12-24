// LOOKS (Dec 24): how the flowers of Bellwake's trees and bushes lie (js/bellwake/bloom.js, switch `softPetals`).
// Before, every card was turned at random: from the game camera half of them were seen from the edge, as thin streaks, and each one took its color by chance.
export const PETALS={
  out:.62,        // how much a flower faces away from the middle of its bunch
  up:.80,         // and how much toward the sky, where the camera is
  loose:.30,      // how much it may lean to any side
  size:[.56,.40], // smallest, and how much bigger the biggest is
  chance:.10,     // how far a flower's color may stray from its place (belly dark, top light); it was .23
  blend:.55,      // 0 = four flat colors, 1 = they flow into each other
  sharp:.50,      // the darkest a petal gets toward its middle (0 = black, 1 = flat); it was .41 with a hard step
  warm:.35,       // the middle turns warm instead of gray (1 = gray): yellow goes to orange, pink to deep pink
  heart:.62,      // how strong the golden middle is
  bush:{patches:3,wide:.36}   // a bush blooms in a few patches, not in single dots all over
};
