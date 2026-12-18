# Storybook: live-scene prototype

Start the repository's local HTTP server (for example `python -m http.server 8765` from the repo root) and visit `http://localhost:8765/ui-proto-title.html`, `http://localhost:8765/ui-proto-pause.html`, or `http://localhost:8765/ui-proto-treasure.html`. Each opens with the named screen active and shares the same stylesheet and code.

The preview uses the unmodified game in a same-origin iframe: `?zone=applebellGreen&play` creates a throwaway hero, and the DOM HUD is hidden only in that iframe. The zone picker selects Applebell Green, Drowned Keep or Ice Caverns. The preview doesn't control real gameplay or save data. The title and pause buttons have their actual game IDs; unimplemented actions select the ribbon and show a preview notice.

The bottom-right preview controls select Title, Pause, Treasure, or Scene only. Treasure can be opened using the chest, Open, or Space; click the silhouettes to flip and inspect, or select Reveal all. The cards and sample stats are visual examples, not reward logic. Collect and Return to town are visual-only demo actions. Reset by reopening Treasure.

Compare FPS samples the iframe's animation-frame cadence (browser scheduling, not a direct GPU timer), scene-only and the menu selected at the start of measurement, over the same live scene. It waits 1.2 s for each transition, measures at least 5.5 s, and waits longer for up to 25 samples if needed. Results stay visible in the preview controls; low-sample comparisons are flagged. Keep the browser visible and avoid switching zones during measurement. On a player's PC, measure each menu at both 1280×720 and 1920×1080, including normal interactions. There are seven lightweight transform-only petals, CSS ribbon transitions, two independent SVG botanical illustrations, one pre-rendered paper-material texture, local fonts, and no new WebGL objects or game logic. Reduced-motion settings suppress animations.

All assets in `storybook-prototype/` are original vector/CSS art or procedurally generated paper texture; fonts are Fraunces and Nunito, SIL OFL 1.1, with notices included in `storybook-prototype/fonts/`. The rarity colors and stat labels are imported from the game, not redefined. No new gameplay files or dependencies. The chest is a small SVG with a moving lid; non-sword items are still represented by simple silhouettes even after their cards flip.

## Needs owner review

The visual quality is provisionally **8.8/10**. It is closer to the handmade target, but lettering is ink/bronze rather than true reflective foil, the chest is still a stylized vector illustration, and the item artwork is intentionally understated. No further implementation until owner feedback.

### Browser checks

Native 1280×720 test: selected/hover ribbon states, chest opening, four cards, sword stats and Reveal all all worked; title, pause, and treasure also rendered at 1920×1080. No console or page errors. The final UI was rechecked in the software renderer with the game's pixel ratio temporarily reduced to 0.42 in the test harness only.

The software-WebGL machine is extremely slow, and neither benchmark produced enough samples to establish a reliable performance conclusion. Native test: scene only 0.99 FPS (6 intervals), title overlay 0.71 FPS (4 intervals). Final reduced-render-scale test: scene only 1.38 FPS (24 intervals), title overlay 1.16 FPS (21 intervals). Both comparisons suggest some extra overhead but are too noisy and unlike a player's GPU; do not treat as a laptop FPS estimate. The preview's Compare FPS control makes the real-PC check reproducible. The chest resets when the treasure screen is reopened, including when testing its performance.

## Screenshots

| Screen | 1920×1080 | 1280×720 |
|---|---|---|
| Title | [1080p](title-1080p.jpg) | [720p](title-720p.jpg) |
| Pause | [1080p](pause-1080p.jpg) | [720p](pause-720p.jpg) |
| Treasure (revealed sword) | [1080p](treasure-1080p.jpg) | [720p](treasure-720p.jpg) |

Actual Chromium renders of the chosen prototype with the live game from main `d467913`; the final test used software WebGL at reduced internal world-render resolution, but full-size UI; the title and pause selections and treasure reveal are real rendered states. This review branch is intentionally based on the earlier remote `chat-menu-looks` base `abc609fe`, as requested.
