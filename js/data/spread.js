// SPREAD OUT (switch `spreadOut`): how enemies on foot come at you. No turns and no waiting: everybody still attacks as soon as they reach you.
// Only in the lands listed: in the Drowned Keep the bots died twice as fast in the elite room with it (Dec 24), because more of them reach you at once.
export const SPREAD={
  lands:['bellwake'],
  room:.46,       // half the distance two of them of size 1 keep, in meters (.4 before: they stood in each other)
  look:2.2,       // somebody within this many meters in the way makes them step around
  turn:.7,       // the most they turn off the straight way, in radians
  ease:4,         // how fast they change their mind
  from:8          // meters from you: farther away they just run
};
