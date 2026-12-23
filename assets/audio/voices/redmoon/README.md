# Test voices, the whole main story of the Redmoon Coast (main quests 1 to 8, 321 lines, 29 minutes)
Made Dec 23 2026 with the owner's paid ElevenLabs plan (Starter, model eleven_v4). 2,891 credits for main quest 1, about 14,800 for main quests 2 to 8. TEST recordings: final voices come last.
`lines.json`: `"<scene>.<line number>": [file, seconds]`. The hero's name is left out of recorded lines.
| Person | Voice | Voice ID |
|---|---|---|
| Wendell | Grandpa Dave | W6LGAzr52MjJazvXqoXq |
| Ottavia Crane | Ann Hawes | InPfT8SCsBWmxrEUIkkQ |
| Linnet | Clover | xJRXl2nYduTd7GdX8s7Q |
| Bet Lowe | Blue | YGWwh1G8pUwWmJyCCpma |
| Sergeant Thole | Josh | zQNiwolOV2Hsl3n1S16k |
| Quill | Molly Cool | 3bUrWTGKpFFyKPbUmLBj |
| Marl Dunnock | Gramma Sherry | mdpRX5ndZ28fmYwb5P0J |
| Josiah | Zach | laPSoOQSrXojk73yMvvq |
| Hazel Thrupp | Gabriella | vYcEaGsdNl4URUaHv1FH |
| Ewan Marsh | JB | CCub67R4ok5tmWzzPdWM |
| Jo Tarrow | ruthie | n0WRwrTcEpmeyP31HKGu |
| The Shepherd of No Sheep | Rusty Malone | 507tTFX0IPtqFzGd1CAL |
| The fishman | Ozzy | VjgsT5aF5XmdS15rVG4F |
| Ansel | Erby | E7uAgeSKSsOacGzAHhex |
| Mrs. Dill | Nan | jVMsZEw3hfmEAe9OUUtS |
| Constance | Dolly | nyQ6Ftl3gFwx4EgtQvN1 |
| Seventeen | Damon | 86HxOo7QpEe9U8jDOGB9 |
| Ambrose | Charlie | V1ThYH2bR7pWHIpXpKPj |
| The Last Step | The Doc | yE92kjHV7JLsMwRaRjeg |
| Oswin | Boone | xiyHt09wl4mDxnQ0J8kE |

New lines: `node tools/voices/lines.mjs` lists what isn't recorded, `make.py` writes one script per person (a mood in brackets before each line), and `align.py` finds every word in the recording and cuts the lines.
