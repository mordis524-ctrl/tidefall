# Zone title screens and living open worlds

An idea from the owner (Dec 22). Not built yet.

**Decided Dec 22:** big on the first visit, then a small, quick version of the same lettering while the zone loads. Letters are made in Blender and saved as pictures; code moves light effects over them, so it stays smooth while the game loads. Dungeon rooms keep their waves for now.

## The name of the place, in the style of the place
The first time a hero enters a zone, the zone's name fills the screen in lettering made for that zone, like a loading screen. Every zone gets its own look.

Behind that screen, the game builds the zone's enemies. By the time the name fades, everything is ready, so there is no hiccup when the first fight starts.

## Enemies already live there
In the open world, enemies are already standing in the world when you arrive. You see them from a distance and decide whether to go near. After they are beaten they come back over time.

They never pop up next to the player.

## Only events make enemies appear on the spot
Events are the one exception, and they always have a clear build-up first, like Diablo: the player can see that something is coming, and where, before anything appears.

## Notes for whoever builds this
- "First time" is per hero, so it needs a small mark in the hero's save.
- `js/enemyPool.js` (enemy bodies built while loading and reused) and `js/game/warmFight.js` (effects drawn once under the loading screen) already do part of the behind-the-screen work.
- Dungeon runs spawn waves inside sealed rooms. This idea is about the open world; whether rooms change too is the owner's call.
