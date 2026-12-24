# C. Health bars for the Captain, the Frost Troll and the Forge Tyrant
Branch `n9-bars` (new, from main). The owner: "it'd be cool to have all mini bosses plus the main bosses to have one... I think they just look really cool." These three still have the plain purple bar.
How: a skin is one entry with colors and `draw(g, b)`, explained at the top of js/data/bossBars.js. Look at `vesper` and `toll` there and at js/data/bossBarsRedmoon.js: that is the level (8.8 from a blind scorer). Make a new file js/data/bossBarsMini.js, spread it into BOSS_BARS and add three lines to BAR_OF. Same place, size, name and phase marks for all.
- **The Drowned Captain:** his own idea from his ship (a brass spyglass, a signal lantern, a ship in a bottle...). Not water in a brass tube: that is the Tollkeeper's.
- **The Frost Troll:** ice and the hammer. The Hush gets a slab of black ice that cracks with chunks breaking off, so make his different: warm, rough, wild, snow and fur and runes rather than a clean slab.
- **The Forge Tyrant:** his forge and crown. The Unfinished gets glowing metal that cools to black iron, so make his different: a row of furnace doors or coals that go dark one after another, chains, his crown.
Each must be told apart at a glance AT GAME SIZE (1600x900; the interface is about to get about 7% smaller for boss bars): big simple shapes at both ends, a frame you can see, health readable at once, alive when he is hit, stronger in every phase. Cheap to draw: at most what `vesper` costs.
Test: `?bossTest=captain|iceTroll|emberTyrant`, at 100, 60, 30 and 5% health. Pictures at real size for a blind scorer. Aim for 9.
Not yours: js/hud/, css/.
