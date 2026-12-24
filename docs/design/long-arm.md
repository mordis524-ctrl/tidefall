# The Long Arm: a menacing boss made in Blender (a test)

The owner, Dec 23, 12:21 pm: he likes the moving parts of the Redmoon giants a lot (the chains, everything whipping along), but every one of them is cute. He wants to see whether Blender can do **menacing and badass**, before he decides which bosses go to Meshy. So this is a test of looks and motion first, and a boss second. No jokes, no smile, no round shapes, no pastel.

**Built Dec 23** as a test, not placed anywhere: `long-arm-test.html` and `?look`. How to change him: `tools/atelier/longarm/README.md`. His whole horn is on his left, not his right, so that it stands free of the big shoulder in the outline.

## Who he is
He's sent when somebody owes something. Four and a half meters of black iron on a frame that is much too thin for it, walking slowly, because nobody has ever gotten away. He never speaks. You hear the chain first.

## What you must be able to read from his outline alone
1. **The arm.** His right arm ends at the elbow. From there it's a chain of 14 heavy links, thick as a thigh, and at the end drags an iron fist as big as the hero. It leaves a glowing furrow in the ground.
2. **The horns.** A tall closed helm, no face, one thin red slit. Two horns sweep back: one whole, one broken off, with the broken end still glowing.
3. **The cage.** His ribs are iron bars bent around nothing. A coal-red heart hangs in there on three short chains, and it throws the bars' shadows on the ground when it flares.
4. **The cloak.** Torn to strips below the waist, heavy, always a moment behind him.
Asymmetric on purpose: everything heavy is on his right side, and he leans against it.

## Colors
Blue-black iron with worn, pale edges, dried-blood red cloth, bone for the horns and teeth of the fist. **One glow only: coal red to white-hot** (slit, heart, broken horn, joints of the chain when he swings). Saturated darks (docs/LOOK_STANDARD.md, 5), never flat black: from the game's camera he has to stand off a night floor. Rim light helps.

## What moves
Real physics in code, not baked: the chain (Verlet, links that turn with it, drags on the ground, whips with a wave that runs to the fist), the cloak strips, the heart in its cage, the two short chains on his back. The bones of his body are animated in Blender or by rules (tools/atelier/redmoon/longlegs_clips.py shows one way). He breathes through the shoulders. When he turns, the fist comes last.

## The fight (short, three moves and an ultimate, health to match)
| | Move | Tell | What it does | What you do |
|---|---|---|---|---|
| Q | **Overdue** | He leans back, the chain goes tight from hand to fist, link by link it lights up, 1.1 s | The fist comes over his head and lands 11 m in front of him. Shockwave along the chain's line | Step off the line. The fist is stuck for 3 s: hit it, it counts |
| W | **Around the House** | He plants his feet, the fist lifts and starts to circle low | Two full circles at 8 m, the second one at 5 m. The links hurt, too | Stand inside or jump the chain |
| E | **Come Here** | The fist opens like a claw, points at you | It shoots out 14 m, grabs, and pulls you in front of him | Dodge sideways, or stand behind one of the pillars: he grabs the pillar and pulls it over, onto himself. He's stunned |
| R | **Paid in Full** | He pulls his own ribs open. All light in the place goes into the heart, 2.5 s | Four waves of white heat, with gaps. The floor cracks in red | Find the gap, then the heart hangs open for 6 s and everything counts double |
Phase 2 at 50%: he tears the fist off the chain and stamps on it. From now on there's a hook at each end of a longer chain, and he uses both hands. Phase 3 isn't needed for the test.
**Entrance:** dark, the chain, sparks where the fist drags, then the slit opens. **Death:** the heart goes out first. Then he kneels, and the cage falls shut.

## Never
No pyramid or box on his head, no scythe, no skull face, no wings, no spikes on the shoulders for their own sake, no name or shape of a known demon, knight or jailer. Search the web for the finished look before it's called done.

## Done means
- `long-arm-test.html` (flat field, night light) with the whole fight, and `?look` where he can be turned slowly up close.
- 9 or better as **menacing**, from the game's camera and from the front at eye height. If it only reaches 7 or 8, say so: then the answer to the owner's question is Meshy, and that's worth knowing, too.
- Up to 40,000 triangles, one draw call per material, 60 pictures a second on a normal computer.
- Where he lives in the world is the owner's decision. He isn't placed anywhere.

# The small family that turns up in every land
The owner, 12:22 pm: every land gets its own creatures, and a few basic ones may turn up everywhere, in other colors. They belong to the Long Arm: thin black iron, one red light, always one part that's too long. The same three bodies in every land, with the land's own cloth, dirt and second color (ice on the joints, moss, salt, soot).
- **Tallyman** (small, in threes): carries a hooked pole with notches, scratches one more into it when he hits you. Three notches, and he runs off to fetch a bigger one. Stop him.
- **Bellhound** (fast): no head, an iron bell on a long neck. If it rings, everybody nearby knows where you are.
- **Lockjaw** (big): a walking strongbox on four chain legs, all lid and teeth. It swallows other enemies' health orbs, coins and arrows, and gives them back when it bursts.
Names and looks need a search for lookalikes. Build them after the Long Arm has the owner's yes, and never more than one group of them in ten camps: the land's own creatures come first.
