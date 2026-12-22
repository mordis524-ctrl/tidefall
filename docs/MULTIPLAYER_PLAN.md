# Multiplayer Plan — 2 to 4 Player Co-op

**Update, Dec 22, 2026:** the two-player test took a simpler road than this plan: the host's browser runs the fight and the friend connects straight to it (no server). What was built is in AGENTS.md, "Co-op". The server idea below is still the way to go if the game ever needs strangers playing together, cheat protection, or runs that survive the host leaving.

Design plan only. This is based on main commit `2c97e986`. The line references below refer to `js/main.js` at that commit and will move as code changes.

## Current architecture audit

The main boundary described in `AGENTS.md` is important for co-op: damage, health, cooldowns, loot rolls and enemy AI should be usable by a server without loading Three.js, the DOM or browser input. `js/equip.js` already demonstrates this well as pure rules. `js/abilityEngine.js` owns effect execution and cooldown-related effect logic, but its current call path receives game state from main.js. `js/save.js` is browser localStorage persistence and is not a shared multiplayer authority.

These are the rules currently coupled to rendering or input in `js/main.js`. The suggested destination modules are future jobs, not existing files unless noted.

| Lines | Mixed rule and presentation/input | Suggested move |
| --- | --- | --- |
| 85–90 | Target selection and pointer press convert a world click into player target, movement and attack state. | Keep raycasting and pointer interpretation in main.js. Send target or move intents to a session controller, which validates and updates simulation state. |
| 96–102 | Pointer and keyboard handlers directly set movement, dodge, target and ability actions. | Keep event listeners in main.js; route validated player intents through a future `js/net/client.js`. |
| 144–154 | Enemy creation applies wave-scaled stats, random attack timing and spawn state while building Three.js models, health bars and choosing enemy types. | Put spawn definitions, stat selection and enemy state creation in `js/rules/enemyRules.js`; keep model assembly and bars in a client renderer. |
| 158–164 | Archer aim direction, cooldown reset and arrow damage are combined with aim-line and projectile meshes. | Put aim timing, shot direction, projectile speed and damage into enemy rules; clients render aim markers and arrows from events/state. |
| 167–169, 183–191 | Safe spawn selection, wave start selection and boss state are combined with zone geometry, UI banners, sound and boss model attachment. | Move wave schedule, spawn selection and boss initialization into `js/rules/waves.js` and `js/rules/bossRules.js`; retain safe-position checks as a shared, deterministic map query. |
| 192–203 | Boss telegraph timing and tide damage are held in visual objects; random axis/direction and damage are decided while creating meshes. | Have boss rules emit telegraph and tide events with timing and hit geometry. Render circles, bars and waves on clients. |
| 204–228 | Boss phases, summoning, melee, slam timing, player hit checks, tide movement and knockback share code with telegraph meshes and boss-bar UI. | Move phase transitions, attack timers, damage, target selection and hit resolution to `js/rules/bossRules.js`; clients animate and display authoritative events. |
| 229–244 | Boss death grants treasure, updates run/boss progression, clears entities, changes UI, plays effects, delays portal appearance and starts waves. | Put victory state and reward choice in server-side wave/reward rules; clients present the victory, rewards and portal events. |
| 256–266 | Ability-engine callbacks apply damage and status effects from the current main-owned state. | Define a small rules API for applying effect results. Keep Three.js conversion and effect visuals in the client. |
| 267–271 | Training-dummy health reset and position behavior mutate enemy/player state while manipulating their meshes. | Keep test-room state in a test harness or shared simulation fixture. |
| 289–304 | Damage rolls, crits, buffs, armor direction, knockback, stun, death, XP, egg/gold/potion drops and reward rolls run beside numbers, sounds, particle effects and ground objects. | Split deterministic combat into `js/rules/combat.js`; split reward rolls into `js/rules/rewards.js`. Return events/results for the renderer and UI. |
| 306–327 | Random rarity, slot, item kind and stat rolls read current hero class and wave while creating item records. | Move item generation and seeded RNG into `js/rules/loot.js`. Preserve the existing item data formats and inject a server-owned random seed. |
| 328–329 | Gear changes update derived hero combat stats and current health. | Reuse the existing pure `equip.js` rules and move derived stat application into a shared `js/rules/heroStats.js`. |
| 330–340 | Ground loot visuals also own pickup listeners and the authoritative add/remove decision. | Keep mesh creation and click intent client-side. Validate range, bag capacity and item ownership on the server. |
| 341–380 | Inventory UI handlers change equipment, inventory contents and drops, then recalculate stats. | UI sends equip, unequip and discard intents; server validates with `equip.js` and returns the new inventory snapshot. |
| 386–394 | Bag actions and gear-settling rules mutate equipment and inventory as UI responds. | Move inventory transitions to `js/rules/inventory.js`; retain rendering and tooltips in main.js/UI modules. |
| 406–420 | Treasure reveal UI also triggers changes to inventory/overflow visibility and gear collection. | Keep reveal animation local. Server grants and records claimed rewards before sending the client the reveal payload. |
| 423–424 | Kill tracking and boss completion are local, coupled to reward flow. | Server owns run counters and boss completion; clients receive updated run state. |
| 426–430 | Potion pickup and use change potion counts, cooldown and health from world/UI actions while creating potion visuals. | Move pickup validation, cooldown and healing amount into `js/rules/consumables.js`; client sends use/pickup intent and renders potion. |
| 433–438 | Gold pickup, XP, pet XP, level-ups, healing and stat growth share coin animation, UI, sounds and hero effects. | Move resource pickup and progression to `js/rules/progression.js`; clients display the resulting events. |
| 439–440 | Damage reduction by wards/companion and health/death state are applied with damage numbers and death UI. | Make the server authoritative for mitigation, health and death in combat rules. |
| 445–457 | Ability casts validate cooldowns and execute movement/damage/wards while rotating the hero, playing effects, sounds and banners. | Keep input-to-intent in the client; validate ability, cooldown, target and effect in server rules. `abilityEngine.js` is the starting point for shared effect execution. |
| 468–480 | Pet changes alter companion shields and bonuses; applying a hero snapshot copies saved state into runtime while also applying appearance and menus. | Server validates active pet and gameplay bonuses. Client handles pet model, hero model, colors and icons. |
| 482, 489 | Save, run reset, generated run ID and initial hero/run state are owned by the browser game loop. | Replace co-op run authority with server session creation and a server-issued run ID. Keep local persistence as a reconnect cache only. |
| 558–569 | The animation frame owns play time, periodic save, cooldown countdown, regeneration, wave timing, spawning and boss updates. | Move simulation ticks and timers to the server. Client frame should interpolate state and draw. |
| 571–593 | Ward ticks, companion attacks, player movement, jumps, dodge, target approach, attack timing, hit checks and spin damage are advanced in the render frame. | Move movement validation and all combat-affecting timers into simulation rules. Clients predict local movement/animation then reconcile server state. |
| 597–627 | Enemy death cleanup, spawn animation, stun/attack timers, AI decisions, collision, position, attack animation and health bars share the same loop. | Move AI, timers, collision resolution and health into server simulation. Client animates models and bars from snapshots/events. |
| 628–638 | Arrow hits, coin collection, loot pickup and potion pickup are resolved while moving and removing rendered objects. | Server resolves projectile hits and all collection distance/count checks; client draws projectiles and loot. |
| 643–644 | Ability simulation update and visual effect lifecycle share the frame. | Separate gameplay effect updates from visual particle lifecycle. |
| 647–650 | Hero animation and camera/stage updates are advanced alongside the game loop. | Keep entirely client-owned as presentation, driven by local and remote snapshots. |
| 651–674 | UI text, cooldown displays and health presentation read local state directly. | Keep UI client-owned; consume a read-only view model generated from authoritative state. |

### Existing modules worth preserving

- `js/equip.js` is explicitly pure equipment logic, and should remain a reusable rules module.
- `js/abilityEngine.js` is an existing effect engine. First identify its state, randomness, rendering and browser assumptions, then split its rule application from its visuals rather than duplicating effects.
- `js/save.js` stores hero data in localStorage with migration and backup support. It can support offline solo play, but it must not decide shared co-op outcomes.
- Treasure awards live in `js/treasure.js`, egg rolls in `js/pets/eggs.js`, and their data in `js/data/treasure.js` and `js/data/eggDrops.js`. They are promising rule modules, but the server must call them with server-owned player/run state and randomness.

The audit groups adjacent lines where one function mixes several rules and presentation responsibilities. Some rendering-only helpers inside those ranges should stay client-side.

## State ownership

| State | Server owns | Each browser owns |
| --- | --- | --- |
| Positions | Validated world positions, movement speed limits, collision and walkability, party membership. | Local input, camera, predicted local movement, interpolation and character animation. Remote positions are displayed from server updates. |
| Abilities | Cooldowns, legal targets, hit checks, damage, healing, status effects, dodge invulnerability, knockback, death and revive rules. | Key input, cast request, cast animation, telegraphs, particles, sound and cooldown display. |
| Enemies | Spawn schedule, AI state, positions, health, attack decisions, phase changes, damage and death. | Models, animation, health bars, and interpolated enemy display. |
| Loot | RNG, item rolls, unique item assignment, ground-drop ownership, pickup range, bag limits, and gold/potion/egg counts. | Drop meshes, beams, click requests, tooltips and pickup animations. |
| Treasure | Boss kill, first-clear eligibility, reward rolls, overflow and claim records per player. | Treasure reveal presentation and bag display. Every claim is a request validated by the server. |
| Saves | Co-op run results and any shared progression. Persistent account storage is a later service decision. | Existing local `tf_save_v1` hero save and backups for solo/offline play; co-op character changes are confirmed against server state. |

The server is authoritative for every outcome that changes another player's experience. A disconnect does not pause a shared run. Reconnect should restore a server snapshot and reject stale client state.

## Recommended transport and cost

Use a small Node.js server with WebSockets, such as the `ws` package, and one authoritative simulation per party. Keep the game client as plain JavaScript modules with an import map or browser-native modules, preserving the no-build-step workflow. Host a separate server process. Send small input intents to it and broadcast compact snapshots/events at a modest rate, with interpolation between snapshots in each browser.

This fits a 2–4 player cooperative game better than host-player peer authority. Every browser already treats the service as trusted authority, there is one place for shared RNG and rewards, disconnect behavior is clearer, and a host leaving does not transfer authority or lose the run. A peer-host design avoids a dedicated process but adds host advantage, host migration, peer connectivity/NAT work and harder cheat prevention. It is a less reliable foundation for boss rewards and shared loot.

Costs and trade-offs:

- Node runtime and a server host must stay available while a party plays. Hosting has an ongoing operational cost, even at low traffic. Start with a private or local server during development, then measure actual demand before choosing deployment.
- WebSockets need reconnect handling, session codes, version matching, rate limits, and server monitoring.
- Running simulation on a server adds latency. Clients need local movement prediction and smoothing, while server outcomes remain authoritative.
- The client remains build-free. The server may use Node modules and tests independently. Keep shared rule modules free of DOM, Three.js and browser globals so the same source can be imported on both sides.

No real-money purchases, currencies, rewards, or monetization are part of the game. Any operational hosting cost is a development/hosting consideration outside the game economy.

## Small, independently testable implementation order

1. **Extract pure hero and combat rules.** Move damage, mitigation, health, status, cooldown and death transitions into small modules with plain-object inputs/outputs. Keep effect rendering in main.js. Test deterministic examples including crit, dodge, ward, pet mitigation and death.
2. **Extract enemy and boss state updates.** Move target choice, movement intent, attack timers, telegraphs as data, phase transitions, summons and hit geometry into pure update functions. Test one enemy and each boss phase with a fixed time step and seeded random input.
3. **Extract waves and spawn decisions.** Move wave timers, count, type selection, safe spawn candidates and completion rules out of the animation frame. Test spawn counts and boss-wave transition for a short simulated run.
4. **Extract loot and progression.** Move RNG, drops, XP, level-ups, gold, potions, eggs and treasure award decisions to rules modules. Test fixed seed outputs, first-clear rewards, overflow, bag capacity and pet pity. Do not change current solo drop tables as part of extraction.
5. **Make solo mode use the new rules API.** Keep local inputs and rendering in main.js. Run existing solo and old-save flows to verify behavior remains stable before introducing networking.
6. **Define the session protocol.** Add versioned messages for join/leave, movement, cast, target, pickup, potion, snapshot and event. Validate payload sizes, rates, player IDs and legal action ranges. Test protocol round trips without rendering.
7. **Add the Node WebSocket party service.** Create/join private small parties, assign server player IDs, tick a party simulation, and broadcast snapshots. Test two clients joining, receiving the same enemy state, and a clean disconnect/reconnect locally.
8. **Connect one shared encounter.** Run a single enemy pack with two clients. Verify one cast cannot hit twice, enemy damage appears identically, and movement stays within the map.
9. **Add server-owned loot and treasure claims.** Test contested pickups, unique boss rewards, first-clear eligibility and overflow with 2–4 players. Define personal reward ownership before enabling boss treasure.
10. **Add pet and companion ownership.** Server validates each player's active pet, pet progression, bonus stats and companion actions. Test two distinct pets in a party and ensure pet egg pity cannot be rerolled by reconnecting.
11. **Add persistence and recovery.** Keep solo local saves intact. Store co-op run snapshots and claims on server storage, with atomic writes and reconnect tokens. Test server restart and reconnect without duplicate awards.
12. **Scale party size and harden.** Test 2, 3 and 4 players, latency simulation, packet loss, reconnect, version mismatch and malformed requests before adding broader content.

Each step should be merged and playtested on its own before starting the next one.

## Risks and mitigations

- **Cheating:** A modified browser can invent positions, casts, damage or item claims. Accept intents, not outcomes. Validate movement, cooldowns, range, line of sight where relevant, inventory capacity and drop ownership on the server. Seed and advance random outcomes on the server. Rate-limit and log invalid requests.
- **Lag:** Melee and dodges are sensitive to latency. Predict local movement and smooth correction. Keep damage, pickups and boss phase transitions authoritative. Use readable warning time for attacks and avoid relying on frame-perfect dodges.
- **Saves:** Existing local saves are editable and can be restored from backups. Preserve solo saves and migrations. For co-op, never accept a client-submitted full hero snapshot as truth. Apply validated changes and reward claims idempotently so reconnects cannot duplicate them.
- **Treasure:** Current boss rewards include first-clear eligibility, guaranteed named loot, bonus gear based on kills/flawless status, bag overflow, and per-player treasure UI. Decide whether each reward is personal or shared before implementation. Server records the boss completion and each player's claim atomically.
- **Pets:** Egg drops include zone/enemy conditions and pity. The server must own egg rolls, pity counters, active pet validity and bonus application. Clients should never submit the result of a roll. Display hatch/reveal locally only after receiving the result.
- **Version and availability:** A running party needs compatible client/server rule versions. If the server restarts, restore its run snapshot or end the session cleanly. Do not silently switch to a client-authoritative shared run.

## First concrete milestone

Refactor one simple melee enemy and one player attack into pure rules modules, then run them in solo mode with a fixed seed. That proves the server-ready boundary without changing the current player experience.