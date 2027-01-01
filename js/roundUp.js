// Heals are whole numbers, always rounded up (the owner, Dec 31, 2026). Pure. The tiny bit off keeps 66.000000001 from becoming 67.
export const roundUp = v => Math.ceil(v - 1e-6);
// how much a heal of `v` gives somebody with hp of max: whole, and never more than what is missing (rounded up too, so whoever calls it still caps his health at max)
export const healOf = (v, hp, max) => Math.max(0, Math.min(roundUp(max - hp), roundUp(v)));
