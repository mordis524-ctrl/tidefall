Tidefall skill buttons, made in Blender (pip install bpy opencv-python-headless pillow scipy).
1) python3 icons.py cleave 1024 56   makes the flat picture
2) python3 marble.py cleave.png out.png 1 768 80   puts it under the glass half marble with the shine
buttons/ = 256 px webp, ready for assets/icons/skills. Not in the game yet.
Look: marble with shine, swords long and slim (never wide), one clear object per button, class color in the glass rim (Warrior warm orange, Dodge blue).
New buttons: check at 64 px, redo anything under 8 out of 10.

All six classes are done (Dec 24): 25 buttons. rows_all.png shows every row, also at 64 px. Not in the game yet.
Make one: python3 rogue.py twinstrike 1024 56   then   python3 marble.py twinstrike.png out.png 1 768 80
Files: icons.py = Warrior, mage.py, rogue.py, ranger.py, summoner.py, necromancer.py. kit.py = the studio, marble.py = the glass.
rows.py lays out a row picture (set the two folders at its top).

Class, rim, objects and ratings:
Mage, violet: firebolt fireball 8.5, frostnova ice spikes 8.5, arcstep cloth boot with a lightning wing 8, stormfall cloud and bolt 9
Rogue, rose pink: twinstrike two slim daggers 8.5, venomcloud poison vial 9, shadowstep empty hood 8, nightfall dripping crescent moon 8.5
Ranger, leaf green: piercingshot arrow through a shield 8.5, arrowrain three arrows 8, quickstep leaf on the wind 8.5, starvolley bow with a star 8.5
Summoner, jade: briarlash thorn whip 8, packsignal wolf paw print 8.5, guardianbond living wood shield 8.5, wildheartbloom open flower 9
Necromancer, bone white with a green glow: raiseskeleton bony hand 8.5, bonerush bone spear 8, bonearmor rib cage 8, armyofthedead war banner with a skull 9
Saved for a later class (owner, Dec 24): purple with a green glow.
Tips: keep the upper left free, the shine covers it. Smoke = mist() in mage.py (soft, no ink); melted lumps look like moss. Rim colors are in marble.py (SETS).
