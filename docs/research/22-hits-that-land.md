# 22. Hits that land (Dec 25, 2026)

A short look at why combat was "okay, not amazing". I read, I played nothing. The numbers we use are my own guesses to start from.

## What others say
- **Kingdoms of Amalur:** its lead designer names four things: presses that are remembered, a step of its own for each attack, reactions that differ, and a moment where you may break off. We had three. Different reactions were missing.
- **A study of 16 action games** found three things that set the well-liked ones apart: a short stop on the hit that is longer for heavy blows, sound that comes at the same moment and varies, and a camera that answers big hits. It is small and only shows that they go together, not that one causes the other.
- **Animators:** parts of a body move at different times. Body and legs almost stop before the blade is fastest.

## What was wrong in ours
1. Everything in his body moved at the same moment.
2. The stop froze the whole picture and then jumped ahead. On 120 pictures a second that looks like a stutter.
3. Every enemy was pushed straight back, whatever way the sword went.
4. The painted slash floated in front of him, away from the blade.

## What we built (numbers: `LAND`, `SWAY` in js/data/openCombat.js)
| | Light | Third |
|---|---|---|
| Hero and enemy stand still | .045 s | .095 s |
| The enemy rattles | 5 cm | 9 cm |
| The view gives way | .45 degrees | 1.5 degrees |
| Small enemies | pushed along the cut | thrown up .85 m |

## Ideas for later
- A finishing move on somebody who is nearly down.
- A different answer for each kind of enemy (big ones only on the third hit).
- Sounds for what is hit: plant, stone, armor.

## Sources
[Amalur, interview with Ian Frazier](https://rpgcodex.net/content.php?id=242) · [Impact feel in action games](https://faculty.washington.edu/zkwen/articles/lin22features.pdf) · [Separation and compensation in strikes](https://80.lv/articles/separation-compensation-principle-in-strikes-animation) · [12 principles in games](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
