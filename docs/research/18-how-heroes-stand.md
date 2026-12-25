# How heroes stand with a sword, or with two weapons

The owner, Dec 25, 12:05 am: "Make their body parts not looking like they're weirdly bent, proportioned, or holding it oddly."

## What was wrong with ours
Not the bodies: with their arms simply hanging, both have hands at mid-thigh, like a real person. It was the pose: elbows winged out behind the back, fists parked at the belt, both knees in a half squat. That hides the arms, so they look too short.

## What the sources say
- **Weight and tilt.** A pose without a weight shift, the same left and right, looks dead; hips and shoulders tilt against each other (Animation Mentor, animationmentor.com/?p=96066).
- **Gaps.** Keep clear space between arms and body, no thin limbs crossing (same source).
- **Soft limbs, moving shoulders.** Arms and legs slightly bent, never straight tubes; the shoulder goes along when the arm moves far; try the pose with your own body (Eddy Okba, cgchannel.com/?p=134054).
- **The weapon's weight pulls the arm down** (posemy.art, drawing weapon holding poses).
- **By weapon** (mocaponline.com, sword and melee guide): a one-handed curved sword hangs relaxed at mid-thigh; a greatsword stands with its point on the ground, "relaxed but imposing"; with two weapons neither one just dangles.
- **From above.** Animators work at eye level and forget the game camera; the pose has to read as a silhouette from there, and legs vanish under the body (Path of Exile's animators, pathofexile.com/forum/view-thread/1657701).
- **Seen, not only read:** Meshy's motion-captured pose pages (relaxed standing, low guard, wide ready stance, CC0): arms open, hands at hip height and well away from it, legs almost straight, one foot turned out.
Not found: exact joint angles for Diablo or WoW. Our numbers are our own, set by eye from the above.

## Our rules (tools/blender-heroes/rig/stances.py)
1. Arms hang from the shoulder, elbow 15 to 55 degrees, never behind the back. The wrist stays straight.
2. One nearly straight leg carries the weight, the other is soft, its foot turned out. The knees stay in line between hip and ankle: pushed outward they make bow legs.
3. One sword: point ahead and low. A very big sword: arm wider, tip near the ground beside him. Two: arms open like a gate, points low and outward, one hand a little ahead.
4. A shield hangs on the arm at his side.
5. Look at it from four sides and from the game camera before it goes in.
Tried and dropped: a big sword over the shoulder. A wide guard ends up in his face. It could work for a sword with a small guard.
