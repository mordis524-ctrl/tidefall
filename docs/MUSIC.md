# Music: the plan (the owner said yes, Jan 1, 2027, 5:16 pm)
He wants the music to change, so nobody gets bored of one song on an island. **Nothing is made or built yet.** He does the music at another time: when he brings it up, start here.

**How it should work:** each place has two songs that take turns, with about a minute of only waves and wind between them. Fights and bosses have their own.

## What plays today (looked up Jan 1)
| Where | Song |
|---|---|
| Opening film | The Legend of the Sailing Sun (inside the film) |
| Hoist | Springtime in the Village (`town`) |
| Drowned Keep | Tidestone Ruins (`keep`) |
| Ice Caverns, crystal cavern | Frozen Bell Cave (`ice`) |
| Nolan's island, Halfstorm, the Dandledown, the fire island | `keep`, because they aren't in `BY_ZONE` (js/data/music.js) |
| The Drowned Captain | nothing of his own, a place is ready (`BY_BOSS`) |

## Seven songs for the demo
1. Nolan's island, day: calm and a little lonely
2. Nolan's island, night, by the fire: soft, a little uneasy
3. Halfstorm, main song: big and adventurous, the one people remember
4. Halfstorm, second song: quieter, for exploring
5. Regular fights: short and fast, everywhere for now
6. The night attack on the beach: tense, keeps building
7. The Drowned Captain: his boss song

After the demo: the Dandledown.

## Who does what
- **Claude writes the prompts** (ready to paste, all of them in full), **he makes the songs in Suno, downloads them and uploads them.** No chat clicks around in Suno for him: its terms ban robots.
- **He is on Suno Pro: 20 downloads a month,** old songs count too. Only a song downloaded on a paid plan may go into a game that is sold. So make many, download only the picked one, and ask him first about songs he already has.
- Claude can't hear them, and he says he has no ear for music. What can be checked: loudness, loop point (tools/mkloop.py), length.
- **To build:** two songs taking turns, the quiet between them, the fight song coming in and leaving again. Switching to a boss's song works already (`bossMusic`, js/music.js).
