Tidefall skill buttons, made in Blender (pip install bpy opencv-python-headless pillow scipy).
1) python3 icons.py cleave 1024 56   makes the flat picture
2) python3 marble.py cleave.png out.png 1 768 80   puts it under the glass half marble with the shine
buttons/ = 256 px webp, ready for assets/icons/skills. Not in the game yet.
Look: marble with shine, swords long and slim (never wide), one clear object per button, class color in the glass rim (Warrior warm orange, Dodge blue).
New buttons: check at 64 px, redo anything under 8 out of 10.

Mage (Dec 24), four buttons, violet rim: firebolt (fireball), frostnova (burst of ice spikes), arcstep (cloth boot with a lightning wing), stormfall (storm cloud, one thick bolt).
1) python3 mage.py firebolt 1024 56   2) python3 marble.py firebolt.png out.png 1 768 80
Ratings: Firebolt 8.5, Frost Nova 8.5, Arc Step 8, Stormfall 9. rows_warrior_mage.png shows both rows, also at 64 px.
Keep the upper left free: the shine covers it. Rim colors are set in marble.py (T), class glow colors in kit.py (GLOW).
Waiting for the owner's okay on the Mage. Next: Rogue, Ranger, Summoner, Necromancer.
