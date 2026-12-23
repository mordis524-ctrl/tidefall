# Job 9: dungeons as real maps (gray)
Read /home/claude/work/BRIEF.md, AGENTS.md, docs/TONIGHT.md ("Rules for every job", job 9), docs/research/13-great-dungeons.md (all) and 04 (rules), docs/NEXT_PLAN.md (search "dungeon", "boss door"; the newest owner decision wins). Folder and branch come from the message that started you.
- Job 6 is in main: boss door model + scene (js/boss/entrance.js, js/game/bossScene.js, switch `bossDoor`, off for now: the new map must work with it on and off), fair fights, back at the door after a death. Job 15: the hero's loot comes through js/stones/weaponDrops.js.
- Order: map code alone with a small test map and a bot; the Drowned Keep in gray, all 11 rooms (`?play&zone=drownedKeep&map=new`); commit and report progress in your branch; then Ember Depths, then Ice Caverns, same way.
- Without `map=new` nothing changes at all: same rooms, same draw calls, same saves. Prove it with a before/after of the old runs.
- Gray does not mean ugly: clear shapes, readable heights, a landmark in sight from most rooms, lamps where the way goes on. But no art time.
- Story secrets stay out of code, comments and commits (public repo).
- The end boss's door in the Keep: until The Tollkeeper exists, the door is there and shut with one plain line to the player ("It will not open yet."), and the Captain is the mini-boss at the table.
- Co-op: both players in the same map state (tide, shortcuts, secrets, chests). Raise nothing in COOP.build; tell the lead if messages change.
- Bot: walks every path both ways, tide high and low, never stuck; a second bot finishes the dungeon. Time a first run and a later run by bot and say how you estimated a person's time.
- Report for the lead: lines to add, links, what a person must judge, what is not checked.
