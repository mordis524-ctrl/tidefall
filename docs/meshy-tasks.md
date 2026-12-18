# Meshy task ids (for the Meshy connection)

| What | Task id |
|---|---|
| Base female "Ruby Trailblazer" model | 01a2861b-dab9-7368-ade9-130bf2792b9b |
| Base male "Brawny Adventurer" model | 01a2861b-a589-74ea-97f8-7ad3ba5f18a7 |
| Female robe "Amethyst Featherguard" model | 01a2863a-9276-74cf-a894-4aee0532cece |
| Male robe "Azure Gem Guardian" model | 01a28639-fcb3-754f-b06a-bf54a0a66586 |
| Female rig (mixamo, run + walk included) | 01a28660-a442-72ac-a783-c9a801ec33d1 |
| Male rig (mixamo, run + walk included) | 01a28660-acb4-7260-bca1-207ce8ce5b81 |
| Female idle (library action 0 "Idle") | 01a28661-80c4-7743-a576-25085c4d05e7 |
| Female sword slash (action 219 "Right-hand Sword Slash") | 01a28661-848b-7318-8d2f-76168586d1f4 |
| Male idle (action 0) | 01a28661-870a-70be-9fd0-7f434e4322e0 |
| Male sword slash (action 219) | 01a28661-8b74-7095-8e0a-a785af2271a2 |

All rigs use the Mixamo skeleton, so animations can be shared between heroes and outfits.
Downloading works (assets.meshy.ai and api.meshy.ai are allowed). Animation downloads include a full model; strip them to bones only before adding to the repo (see HANDOFF.md).

<!-- // TRAVEL: pass 5's standalone starter pet model. -->
## 2026-12-17 — Pip hatchling (chat-pass-5)

| What | Task id |
|---|---|
| Pip reference (Nano Banana 2) | 01a2868e-e34e-70f3-b6a1-aed6576feea6 |
| Pip textured triangle mesh (Meshy T2.5 / N1) | 01a2868f-86d3-73b2-bf7d-67a467274fd8 |
| Rig check (animatable quadruped) | 01a28690-415b-7107-a71b-0caa0197643d |
| Quadruped rig (bundled Walking and Running) | 01a28690-8331-762a-a0f3-75f6653cba65 |

**Charges:** 6 + 15 + 1 + 5 = **27 credits**. Balance 994 before, 967 after. No reruns or extra animation calls.
`assets/models/pet_pip.glb` combines the two downloaded animation GLBs (same skeleton and rest pose) into one skinned mesh with 44 joints. It has 7,361 triangles, 1024×1024 JPEG base color, 727,800 bytes, clips named `Running` (0.375s) and `Walking` (0.667s). Original approximate height 0.627m; a parent node lifts the rest mesh base to y=0. `assets/models/pet_pip_reference.jpg` is a compact copy of the generation reference. Neither asset is wired into the live game yet. The rig uses Meshy quadruped bones, **not** the humanoid Mixamo skeleton; use its bundled clips and the pet controller's movement rather than humanoid hero animations.
