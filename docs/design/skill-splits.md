# Splitting skills: two versions of every ability, for all five classes

The owner, Dec 24, 8:35 am: yes to building these, Mage first, then Rogue, Ranger, Summoner. "You have to actually pick your skills."
The Warrior has his (js/data/skillTree.js). The rules stay: Awakening = pick 1 of 2 at level 6 (Q), 9 (W), 12 (E); Apex = the deeper version of the pick at 24, 27, 30.

**The test for every pair:** does the player press the button at a different moment, or stand somewhere else, because of the pick? If not, it is only a number and has to go.
**Balance:** both versions about equally strong, neither more than about 25% above the plain ability against one target.
**Looks:** each version is told apart at a glance from the game camera. No new shader programs in a fight.

The words below are first versions. The owner has not seen the Rogue, Ranger and Summoner ones yet: show him before they are final.

## Mage (being built, branch `skills/mage`, switch `mageSplits`)
| Ability | Version A | Its Apex | Version B | Its Apex |
|---|---|---|---|---|
| Firebolt | **Cinder Fan:** three smaller bolts in a fan | **Ember Trail:** each leaves a patch of fire | **Slow Fuse:** sticks to an enemy, then blows up | **Pass It On:** the blast sticks embers to three more |
| Frost Nova | **Deep Freeze:** freezes enemies solid for a moment (bosses are only slowed) | **Shatter:** frozen enemies that die burst | **Walking Winter:** the cold stays around you and moves with you | **Snowed In:** you take less damage inside it |
| Arc Step | **Way Back:** press again to jump back | **Live Wire:** lightning through everything between | **Thunder Landing:** lightning leaps to four more enemies | **Quick Storm:** every enemy it hits makes this ready sooner |

## Rogue (next)
| Ability | Version A | Its Apex | Version B | Its Apex |
|---|---|---|---|---|
| Twin Strike | **Six Cuts:** many quick cuts in a narrow cone, best on one enemy | **Last Cut:** the final cut hits much harder on a hurt enemy | **Thrown Pair:** throws both knives; they fly out and come back, cutting twice | **Never Lost:** catching them makes this ready sooner |
| Venom Cloud | **Creeping Cloud:** the cloud slowly follows the nearest enemy | **Bad Air:** enemies that die in it make the cloud bigger | **Venom Trap:** a vial waits on the ground and bursts when an enemy steps on it | **Three Vials:** up to three wait at once |
| Shadowstep | **Behind You:** lands behind the enemy you point at, and your next hit is a sure critical | **Again:** a kill right after makes it ready at once | **Leave a Shadow:** a copy stays where you stood and enemies attack it | **Boom:** the copy bursts when it breaks or runs out |

## Ranger
| Ability | Version A | Its Apex | Version B | Its Apex |
|---|---|---|---|---|
| Piercing Shot | **Long Shot:** hits harder the farther it flies | **Pin:** the last enemy it reaches is held in place | **Skipping Arrow:** jumps from enemy to enemy instead of flying through | **One More:** it may hit the same enemy twice |
| Arrow Rain | **Walking Rain:** the rain moves forward in a line from you | **Flood:** it pushes enemies along with it | **Marked Rain:** the arrows look for enemies inside a bigger circle | **Clear Sky:** what is still standing at the end takes one big arrow |
| Quickstep | **Parting Gift:** leaves a snare where you stood | **Two Gifts:** and one where you land | **Shoot and Slide:** fires an arrow at three enemies while you slide | **Keep Moving:** each hit gives you a little speed |

## Summoner
Watch out: his Necromancer branch swaps Q, W and E for his own abilities. Those need their own pairs later.
| Ability | Version A | Its Apex | Version B | Its Apex |
|---|---|---|---|---|
| Briar Lash | **Bramble Patch:** the vines stay on the ground and slow whoever walks in | **Overgrown:** it spreads while enemies stand in it | **Pull:** drags the enemies it hits to you | **Tangled:** they are tied to each other: hurt one, hurt all a little |
| Pack Signal | **Three Small Wolves:** three spirits, each finds its own enemy | **Howl:** each one that lands calls the next cast sooner | **The Big One:** one great wolf that runs through everything in a line | **Stays a While:** he stays and fights beside you for some seconds |
| Guardian Bond | **Tree Heart:** plant a small guardian that heals you while you stand near it | **Deep Roots:** it also holds back enemies that come close | **Thorn Coat:** your shield hurts whoever hits you | **Last Thorn:** when the shield breaks, it bursts |

## Skill pictures: all new, made in Blender (later, the owner's idea, Dec 24, 8:35 am)
He likes the painted pictures, but players will call them out as AI, so at some point every skill picture gets rebuilt in Blender. New versions borrow the ability's present picture until then: **don't paint any new ones.**
- One small scene per ability (an object, never a face), one light, one glow color per class, thick shapes, dark ground, so a row of them looks like a set and reads at 48 pixels.
- One script that renders all of them, so a change of light changes the whole set.
- The versions of an ability share the object: A and B change its shape, the Apex adds the glow.
- Also today's old set in assets/icons/ (Mage, Rogue, Ranger, Summoner, Necromancer), not only assets/icons/skills/.
- Start with one row of five and show it to him before doing the rest.
