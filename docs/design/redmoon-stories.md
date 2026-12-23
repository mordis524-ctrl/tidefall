# The Redmoon Coast: stories, guilds and people

Helper "story", Dec 23 2026. The rules behind it: docs/research/15-quests-and-guilds.md.
**Written and playable as data (48 quests):** the whole main story (1 to 8, both endings), all five quests of every guild, and all eight short stories, and the story of the dungeon (`js/data/quests/redmoon/`, 86 people in `js/data/people/`, 15 of them passersby). Also written: what the ten favors say (`js/data/lines/favors.js`) and eight floors of the tower (`js/data/tower/`, docs/design/tower.md). The dungeon: docs/design/redmoon-dungeon.md. **Outlined here:** quests 4 and 5 of each guild.
Everything is our own. What was checked for lookalikes stands at the end.

## The land in one idea
**A hundred years ago the sea was coming up the stairs, so the city threw a rope around the moon and stopped the tide. They have never let go.**

One idea explains everything you see:

| You see | Because |
|---|---|
| A huge red moon, always in the same place, and always night | It's held. "Hold somebody by the wrist for a hundred years. See what color they go." |
| A thin red rope from the bell tower up into the sky | It's *the* rope. Please build it: one line, very cheap, the best picture in the land |
| Wet, shining steps | No sun has dried them since the flood |
| Hundreds of lights on the bay | When someone dies, a lamp goes out on a small boat, to leave with the tide. There's no tide. So they stay, and families can see theirs from the balcony |
| A silent bell | They used its rope |
| Lanterns under every lemon tree | It's the only light the fruit gets. A lemon takes four years |
| Giant things on the moor | Whatever sleeps under that moon long enough keeps growing |

It is only night *here*. Over your island the sun does what it likes. Nobody in the city can explain that, and they don't enjoy being asked.
Little rule for all writers: **nobody here ever says "good morning" or "good night" as a greeting.** It's always "Good evening."

**The haul.** Once an hour somebody stamps three times, and everyone in the street takes the red rope on the wall and leans back, because the moon pulls and the rope slips a hand's width. For the builders: a red rope on posts or iron rings along the Lantern Steps, and one idle moment in which all townspeople lean back together. It can happen while you're just walking by.

## The two sides
One bar, two ends. Ids in the code: `holdon` and `letgo`. Both sides grew up on the same street.

| | **The Grip** (`holdon`) | **The Slack** (`letgo`) |
|---|---|---|
| What they want | Keep hold. Always | Let the moon go. Slowly, most of them say |
| Proper name | The Honorable Company of the Rope. "The Grip" was an insult first | None. "Slackers" was the insult. They had badges made |
| Their good reason | Three thousand people sleep below the tide line. And everybody can still see their dead | Nothing ripens, the fish are going, and nobody who died here has ever been able to leave |
| What they don't like to say | They're scared of the dark bay without the lights | They can't promise the water won't come back |
| Leader | Ottavia Crane, the Bellwarden | Bet Lowe, who pulled for thirty years |
| The one who secretly disagrees | **Sergeant Thole.** His wife is a lamp on the bay. He says good night to her at every bell, and he would like to stop having to | **Quill's own grandmother.** Every night she rows out to a lamp Quill wants gone |
| Look | Wine red sashes, rope belts, a brass hook | Undyed linen, sleeves rolled up, a lemon-yellow badge |
| Line for the guild page | Somebody has to have a grip. | You can put it down now. |

**How the bar moves.** Small steps, from what you do and say in quests. Never from killing or paying. Pleasing one side costs you about half as much with the other, so a careful player can be welcome on both until main quest 6. Nobody attacks you for your standing. They get polite. In this city that's worse.

### What each side opens (never power)
| Standing | The Grip | The Slack |
|---|---|---|
| A friendly face (10) | You get your own gap on the rope. People nod. 5% off at the harbor | Lemon badge to wear. 5% off at the market |
| A friend (35) | The night watch path: a shortcut through the guardhouse to the Bell Court. Thole tells you about his wife | The lamp boats: Bet rows you out among the lights. A small private scene, once |
| One of us (70) | The red coat of the rope company (a look). A room over the harbor, with the light of your choice in the window | The lemon loft: your own terrace on the hillside with one tree. Look: rolled sleeves, sun hat ("what's it for?") |
| Frowned at (-20) | Shops charge full price. Nobody saves you a gap | Bet stops giving you lemons. You'll miss it more than you think |
| Unwelcome (-60) | Doors stay shut in the Bell Court. One guard always walks behind you, politely | No one on the terraces has seen the person you're looking for |

## The main story: eight quests
Middle of the land in one line: **the city has spent a hundred years obeying a note that said "until morning."**

| # | Quest | Where | What happens | The turn |
|---|---|---|---|---|
| 1 | **Four Hundred and Twelve Steps** (written) | Quay to Bell Court | Up the Steps with a lamplighter girl, a haul, a lemon, a knife on the ground, the carving, the Bellwarden | You put your hand on the rope and it squeezes back |
| 2 | **The Lights Don't Leave** (written) | Bay, breakwater, Market, tower | Thole rows you out among the lamps. Every one of the little boats has turned its bow to the open sea. **Hazel Thrupp** has stood on the breakwater for nine weeks with a lamp she can't light, because one order is left in her grandmother's book: "For Her Upstairs. Paid." | The customer is the moon. For forty years old Mrs. Thrupp knitted the padding that goes under the rope, a yard a week, and was paid in small white stones. You decide what goes on the last parcel, and the moon answers. **Hazel opens the shop and joins you** |
| 3 | **The Knot** (written, the longest) | Under the bell, Marl's yard, the old well | Dust falls on the Bellwarden. The one person who could say why was laughed at twenty years ago: **Marl Dunnock**, the stonecutter. The price is an apology, said out loud in the market. So somebody has to hold the rope while Ottavia Crane, for the first time in fifty years, doesn't | Marl was wrong: the tower is perfect. But something under it has been breathing in time. The men who caught the moon are still down there, holding their end. **The one fight:** the First Shift, six men, or two if you know what three stamps mean. Then their foreman asks you if it's morning. His name is Josiah Crane. **Marl joins you** |
| 4 | **What Grows Under It** (written) | Moor Gate, the quiet pasture, Bald Tor | To see which end is pulling, you have to see both ends at once. **Ewan Marsh**, who keeps six sheep in blankets and straw hats so the moon can't get at them, tells you how to pass the Shepherd of No Sheep: walk while he counts, stand still when he stops. If you run, he picks you up, says "There, now," and puts you back. At three hundred and ninety-nine he looks at you and asks: "Four hundred?" | Two turns. **The one he's short is Ewan**, the boy who took a blanket off a ewe because he was cold. And from Bald Tor you see that **the moon isn't pulling. The city is.** She holds still until they're done, and then moves to where it doesn't hurt. The rope slips because they haul on it |
| 5 | **Hold Until Morning** (written) | Bell tower, the forge in the dry riverbed | Crane has ordered an iron chain, so that nobody ever has to pull again. **Jo Tarrow** names all her tools, but not the chain. It has been one link short for a month, because she can't think who would ever open it. Behind her forge lies a house on its side, a hundred years old | The first Bellwarden's order: *Hold until morning. I'm going home to make coffee. When I get back, we'll let her go together, when I say when.* Forty cups with names on a tray, tied down with string. Nobody ever came back to say when. You choose who reads it first: Crane, Bet, or the whole market. **Jo joins you** |
| 6 | **Supper at the Brass Line** (written) | Step sixty-one, Upper Row, a rowboat | Both sides at one table, laid across the line. Bet has made up beds for the lower city every spring for thirty years, and never said so. Then the rope jumps: somebody has cut a strand | It was Sergeant Thole, and he couldn't do the second one. **What you said about the knife in quest 1 decides who gets blamed now:** him, Quill ("Hers"), or you, because you said it was yours. He stands up himself, you cover for him, or you name him |
| 7 | **Say When** (written) | The Bell Court, the bay | Four thousand people on the Steps. The knot climbs out of the well: **the Hitch** (his fight is below). Then one loop is left, and it needs exactly two hands: one of yours, and the one Ottavia Crane hasn't used in fifty years. And then you ask the moon | Nobody has ever asked her, so she doesn't have an answer. She'd like to know what you think. **Let her go, or hold on, but do it right** |
| 8 | **The Way Down** (written) | All 412 steps, downward | No fight. You walk down from the tower to the boat. Everyone whose story you touched stands somewhere on the Steps, and what they do depends on you | Wendell asks how it went. That's all he asks |

**The two endings.** Same worth, different light. Never called good or bad. Fact in the save: `redmoon.moon` = `free` or `hold`.

| | Let her go (`free`) | Hold on, but do it right (`hold`) |
|---|---|---|
| The moment | Crane has to say the word nobody ever said. "When." It goes from mouth to mouth down to the harbor, and four thousand pairs of hands open by the width of a hand | Everybody brings something: yarn, apron strings, a shoelace. They twist a new rope all night. Crane ties it in a *bow*, which any child could undo, and then she asks |
| The answer | The moon stops, as if in a doorway, and turns around. The other side of her is white | She could leave. Everyone can see it. Then she squeezes, and four thousand people say "Oh" |
| The lamps | They don't have to turn. They've been pointing the right way for a hundred years. They leave in one long line, and then there's one minute of real sunrise. It isn't gold. It's pink | Nobody touches them. One after another, they turn around to face the city. "She wanted to look" |
| The sky | Pale gold moon, no rope. It's evening whenever you visit, but now it's *an* evening | The red moon, warmer, on a loose rope of every color with a bow in it |
| The street | Dry above step sixty-one. Harbor Row is ankle deep twice an hour | Still wet, still shining. The haul is a slow swing now, like a cradle |
| What it costs | The lower rows move into Bet's barns. Some windows have nothing in them anymore | Lemons still take four years. Whoever wants to see a summer has to leave on your boat |
| Both | The bell gets its own rope back, and rings | The bell gets its own rope back, and rings |

For the builders: this is two moon colors, two water heights on one row, lamps on or off, and a wet-or-dry switch for the street. Not two cities.

## The Hitch: the fight at the end of main quest 7
*For whoever builds it. Data hook: step `hitch` of `redmoon.sayWhen`. Today a stand-in foe carries his name (`boss:true, hp:8, until:'knee'`).*

**Who he is.** The knot under the bell tower. He was tied in one night and told to hold, and he has got very good at it. He isn't angry, and he isn't evil. He holds things because nobody ever taught him anything else. **He can't stand a loose end.** That is his whole character, and it's also how you beat him.
**His whole kit is tying things together.** No fire, no summons, no magic from nowhere. If a move can't be described as "he ties X to Y", it isn't his.

**Look.** A knot, never a figure: no head, no shoulders, nothing that stands like a person. (There is a rope giant in a well-known game. Ours must not remind anyone of him.) As big as a cottage, made of old red rope as thick as trees, wet and dark, always slowly moving through itself. Six to eight frayed ends that he walks on and feels around with. No face. One loop in the middle shines: the very first one. That's the one you hit. He creaks like a ship, and just before a move, he breathes in.
**Size:** about 5 m across, fights in the open middle of the Bell Court (radius 13 m around [0, -41]).

**One rule for the player: "Tied."** A bright red line always shows what's tied to what. Being tied never takes away your buttons. You get out by *hitting the line three times*, or by *running around the post the other way*, so that it unwinds. That's all there is to learn, and it's shown safely in the first ten seconds.

| Move | What he does | What you see first | What you do |
|---|---|---|---|
| **Q, Slip** | Throws a loop on the ground. It pulls shut and ties you to the nearest thing (a post, a lamp, a friend, him). 6 m of line | A red ring around you that closes in 1.1 s | Step out of it. Or stay in on purpose, next to something you'd like him to hit (see E) |
| **W, Two Half Hitches** | Ties two things to each other. **You and your own shadow:** a dark copy of you, two seconds behind, on a 5 m line. It swings when you swung, and it hurts. **Two friends:** more than 8 m apart and you're both yanked together | A line snaps between the two, and both glow | Walk in a circle so the shadow's swing hits *him*. In co-op, stay close, or use the yank to cross the court |
| **E, Cinch** | Pulls every line tight at once. Everything that's tied flies toward what it's tied to: benches, lamps, stone posts, the shadow, you | All lines go white for 1.2 s, and he breathes in | Be cut loose, or stand so that a stone post is between you and him. **A post that hits him knocks him over: 4 s of free hits** |
| **R, All Fast** | He ties the ground to the sky: twelve lines shoot up in a ring, and the ring gets smaller. Then three stamps. On the third one, everything in the ring is yanked up and dropped | The ring is drawn on the floor for 1.5 s. The three stamps are the clock: the player knows them from the haul | Cut two lines that stand next to each other, and walk out through the gap. Or be standing on the red rope on the floor at the third stamp: the city holds you down, and you take nothing |

**His weakness, shown from the start.** Every line you cut leaves a loose end on the floor. If one is lying there for 3 seconds, he *has* to come over and tidy it up. He forgets you, bends down, and ties it off with great care: 2.5 seconds of free hits. Good players leave him loose ends where they want him.

**Three phases**
1. **He holds you (100 to 65%).** Q and E only, then the shadow. One post in the court is already cracked, so that somebody sees early on what Cinch does to him. Slow, almost gentle.
2. **He holds the court (65 to 30%).** He grabs whatever stands around and ties it to himself: lamps, benches, a cart. Now he's bigger and hits harder, and every Cinch throws furniture. Each thing you cut off him makes him smaller again. All Fast comes for the first time.
3. **He holds the city (below 30%).** He ties himself to the bell tower, and stops walking. All his ends whip. You can't reach the shining loop. Then the crowd on the Steps does what it has done for a hundred years. **Every 15 seconds you hear three stamps from below. On the third one, four thousand people lean back,** and he's dragged down flat, with the loop wide open, for 5 seconds. Until then you keep loose ends around him, so he can't tie himself down again. If you stand on the red rope and lean back with them (stand still on it at the third stamp), he stays down for 8.

**The end.** He doesn't die. At his last bit of health he lets go of everything, one line after another, very quietly, and lies down. No explosion. Then the talk `when.loop` begins.
**Health and time:** about 3 minutes. Losing starts him again from the phase you reached. Story mode: Cinch gives 2 seconds of warning. Hard: two shadows.
**Sound:** rope under strain, wood, breath. Every line has a note, and it goes up when it's pulled. When he's down to one loop, only that one note is left.
**The favor "The Haul"** (docs/design/favors.md) is phase 3, given to the player to keep.

## The six guilds
Halls are in the city. **A rank comes only from story quests.** Joining test plus 5 quests each; the top rank is "trusted friend", never "boss". Ids are the ones in js/data/guilds.js.

| id | Name | Members are | Line | Colors (bright, middle, deep) | Crest | Ranks (0, 2, 4, 6 quests) |
|---|---|---|---|---|---|---|
| fighters | **The Ninth Count** | the Count | You're not beaten at nine. | #ffe2a8 #d9803a #7a2f1c | A nine made of bandage | Down Once, Up Twice, Corner, Bell |
| thieves | **The Unmissed** | the Unmissed | You'd have noticed. Wouldn't you? | #d9f7c6 #5aa86a #1d4f42 | A button with one hole | Loose Button, Draft, Empty Hook, Who? |
| mages | **The Evening Class** | the Class | Class isn't over. | #e6dcff #8b74e0 #3a2a86 | A desk with a candle on it | Late, Seated, Excused, Substitute |
| monsters | **Things That Go Bump, Local 13** | Local 13 | An injury to one is a Tuesday. | #d2fff0 #3fae9d #155060 | A claw holding a mug | Other, Extra Chair, Night Shift, Point One |
| dark | **The Kindly Dark** | the Dark | It's all right. You can stop now. | #ffc9d6 #b23a62 #3f0f33 | A candle just gone out | Dim, Low, Ember, Good Night |
| keepers | **Good as New** | the Menders | There's still some use in that. | #fff6cf #f0b445 #8a4a14 | A cup with a visible crack | Glue, Clamp, Stitch, Steady |

**You can join four of them side by side. The Kindly Dark and Good as New make you choose,** because both want the same old brass man (see "Seventeen" below). You find out by being asked, not by reading it on a sign.

### 1. The Ninth Count (fighters)
Everybody in it has been beaten properly, once, and got up at nine.
**Hall:** the Count House, by the fountain in the Hanging Gardens (the big hall already on the map). A sunken ring, and a wall where each member hangs the thing that beat them: a spear, a horseshoe, a wedding ring, a ladle. **Leader:** Big Constance, sixty, cooks for everyone, hasn't fought in twelve years and has a new excuse every time. **Look:** quilted jackets patched at the elbows, a stitched nine on the shoulder.
- **Joining, "Stay Down" (written):** Constance fights you with a ladle, because she has to keep stirring. You lose. From the floor, you can see something that can't be seen from anywhere people stand. What you do at nine is up to you, and every answer counts.
- **2, "The Best Loser in Stairwater" (written):** Timo Ferrant has lost three hundred and twelve fights, for money, so that other people could win one. On Friday his daughter is watching for the first time. He'd like to win. If he does, three hundred and twelve people can do the math.
- **3, "Thursday" (written):** Berta Lunn is eighty-eight, and wants to be trained, fast. "He's coming for me on Thursday." Tall, dark coat, very quiet. It's her son. She fell on the stairs in the spring, and there wasn't anybody there to count.
- **4, "The Covered Nail"** (written): Constance has promised not to look, so you find out what beat the founder. The trail ends on the moor, with somebody who counts. Lift the cloth, whisper it, or leave it.
- **5, "Eight"** (written): Constance is down, and no enemy did it. The hall counts, slower and slower. **Hall afterwards:** see `trace` in eight.js.
- **Ending:** the cloth comes off. Pull her up: she fights again on Sundays, badly, happily, and the ring is always full. Sit with her: the ring gets benches and a stove, and people come there to *not* fight. The covered nail stays bare or carries a pair of running shoes.

### 2. The Unmissed (thieves)
They take only what nobody would miss. If you miss it within a week, it comes back, polished.
**Hall:** a room behind a door at the market that no one has ever noticed. Shelves of things nobody asked after: eleven left boots, a village sign, somebody's middle name in a jar. **Leader:** Tansy. **Look:** ordinary. That's the uniform. A coat with one button too few.
- **Joining, "Nobody Misses It" (written):** one thing from Corvin Hale's house.
- **2, "Same Man, Again" (written):** a baker misses everything, within the hour, every single time. He counts his spoons because a stolen whisk was proof that somebody had been there. He puts out a bun for the thief every night. Steal the bun, his chalk, or the baker.
- **3, "The Seventh Hook" (written):** six members, seven hooks. The seventh is the quiet one's. He does all the polishing, and nobody knows his name, because after twelve years it would be rude to ask. He signs with a 7. The sevens don't match: there are six different ones. **He never existed.** Each of the six has been doing small kind things in his name, and thinks they're the only one. Tell them, bring somebody for the chair, or make him his tea and add a seventh seven.
- **4, "Everything Must Stay"** (written): Cosima Vale's house, where every object has the name of whoever left it. Own it, tell her, or take it.
- **5, "The Other Half"** (written, was "The Week"): the first thing the Unmissed ever took was the bottom half of the first Bellwarden's order. A small boy wanted paper to draw on.
- **Ending:** the door is still unnoticed, but somebody has put a doormat in front of it, and nobody noticed that either.

### 3. The Evening Class (mages)
Their lesson began the evening of the flood. Class ends when the bell rings. The bell has never rung.
**Hall:** the Late Room, Upper Row. Benches worn to the shape of four generations. Seats are inherited. The same sentence has been on the blackboard for a hundred years, and it stops in the middle. **It reads, exactly: “The one thing you must always remember is”. No period on the board, and after the last word the chalk line slips a little.** **Leader:** Professor Perpetua Dill, who is *the* professor, from that evening, and is very tired, and very strict about it. **Look:** scarves, chalk on every sleeve, a slate on a string.
- **Joining, "A Question, Please" (written):** you may sit down once you ask something nobody in the room can answer. Borrow it from someone who has never been asked for one. The Fish Man's question has an answer. So does Sergeant Thole's, and it has been waiting for him for eight years. The one that silences the class is Linnet's: "What do you do after?"
- **2, "Copied from the Board" (written):** plaster is falling on the class, because Clementine, thirteen, has corrected a spell. For a hundred years the beam said HOLD UP THE ROOK, and so the magic has been holding up one very old bird, with the roof on his head. Paint the mistake back, let him go and hold the roof yourselves for a night, or ask him what he'd like.
- **3, "Absent" (written):** a pupil went out for chalk nineteen years ago. Every night the professor writes the A of "Absent" and stops. He's **Merry Copperluck, the Gambler**, and he hasn't lost since. Luck is a spell nobody has finished, so it isn't his: it's hers. Send him back without an excuse, take her the chalk yourself, or say that you never found him. **The Gambler joins you.**
- **4, "The Substitute"** (written): Dill has fallen asleep. Something from the moor puts on her robe and is wonderful at it.
- **5, "Class Dismissed"** (written): the end of the sentence on the board. It's much smaller than anyone thought.
- **Ending:** finished: the benches are out in the street in the evening air and the room is a library with an open door. New sentence: the room is fuller than ever, the board is clean, and class has a *break* now.

### 4. Things That Go Bump, Local 13 (the monster guild)
A union for things that jump out at people. Dues, minutes, cake.
**Hall:** through the sunken red door at Harbor Row. Under water, dry inside, one window onto the bay floor. A bulletin board, a sofa for nine-legged members, the Chair. **Leader:** Agnes Pinch, crab, shop steward. **Look:** a badge that says HERO, crossed out, and OTHER.
- **Joining, "Third from the Left" (written):** a sailor you once defeated would like a proper fight, with his name first.
- **2, "Night Off" (written, new idea):** Grub has lived under Hugo Penn's bed for sixty-six years, and has never had a night off. You cover the shift: one breath every four seconds, one growl at the second bell. "You're not him," says the old man in the dark. "It's all right. Is he sick?" He can't sleep when it's quiet.
- **3, "Everybody Out" (written):** a strike, and it's going badly, because nobody has noticed. The innkeepers have hired an actress in a bedsheet, who has only ever played queens. There are thirty-four demands and room for one line on the wall. You pick it.
- **4, "Dues"** (written): member number two pays every year and never comes. The aqueduct has one arch too many. He's shy (**the Longlegs Arch**, so his boss fight sleeps during this quest).
- **5, "The Chair"** (written): a dry door in exchange for a list of names. What the city wanted the list for is the turn, and the choice stays hard anyway.
- **Ending:** signed: the red door stands on the quay with a doorstep and a bell, and some members use the back way. Not signed: the door stays under water, there's a second window, and a hand-painted sign facing *out*: GOOD EVENING.

### 5. The Kindly Dark (the dark guild)
They're paid to end things. Never people. Never anything that could ask you for breakfast. They end what can't end by itself: a song stuck in a street, a promise nobody remembers making, a goodbye that has gone on for three years, a rumor, a Tuesday.
**Hall:** the Snug, in the Hanging Gardens. The door is only there while your own light is out. Inside: armchairs, black velvet, whispering, excellent cake. **Leader:** Lull, who speaks so softly that people lean in, and by then it's done. **Look:** soft black wool, felt slippers, a candle snuffer on the belt.
**How jobs arrive:** a note in your left pocket, written by the thing itself. "Please come. I've been going on for nine years. Yours, the Song."
- **First favor, "The Loudest Song in Stairwater" (written):** Upper Row has had the same nine notes in its head for nine years. You follow them from mouth to mouth to a man who hums half a song into an alley and waits. The woman across from him went deaf. She thinks he stopped. He thinks she did.
- **Joining, "Seventeen" (written):** see below.
- **2, "Goodbye, Then" (written):** two people have been saying goodbye on a doorstep for three years. Each is being brave about the other one leaving. Neither of them is going anywhere. He was taking out the garbage.
- **3, "A Rumor of Some Size" (written):** it has filled up an alley, it has thirty mouths, and it says that nobody likes Abel Pinder, the baker. You walk it back from mouth to mouth. It started with Linnet, on her ladder, in the wind: "Nobody *bakes* like Abel Pinder!" That's why his shop is empty. (It hangs together with "Same Man, Again".)
- **4, "The Space at the End"** (written, was "Lull's Drawer"): why Lull never finishes a sentence, and why there's always cake.
- **5, "The Unopened Note"** (written): the oldest note, cold, a little red along the fold. Two words. They'd been afraid of it for ninety-seven years.
- **Ending:** the Snug gets a window, the first it's ever had. Or it loses its door for good, and is wherever you put your light out.

### 6. Good as New (the menders: our own sixth guild)
They repair whatever comes in, and send nothing away.
**Hall:** the Mendery, under the bridge of the Hanging Gardens. A river of drawers. Half a boat, a whole piano, a shelf of patched kites. **Leader:** Seventeen, a brass man who has been repaired so often that he's on his seventeenth everything. He hums. **Second:** Pim Tacker, twenty-two, who mends too fast. **Look:** leather aprons, brass thimbles, every patch in a color that shows.
- **First favor, "Handle, Then Head" (written):** two brothers and two axes. One is new in every part and has never left the family. The other is built from every old piece that was thrown out. You write the tag. There's a third answer asleep in their wagon, with a sandwich.
- **Joining, "Seventeen" (written):** see below.
- **2, "The Friday Plate" (written):** the same plate comes in every Saturday, in pieces. Pim mends it so well that it can't break. Next Friday it bounces. Throwing it was the only fight that Dora and Sim ever had, and now the thing they were fighting about is still there. Un-mend it, give Sim a plate of his own, or sit between them until somebody finishes a sentence.
- **3, "One Letter" (written):** a friendship comes in, in two boxes. It broke on one smudged letter: "I can no_ forgive you." He read a T. She waited twelve years for his answer. She *did* write a T, and was sorry within the hour. Turn it into a W yourself, give her the pen, or tell him everything.
- **4, "Twelve Minutes"** (written): Pim repairs the market clock as a surprise, and two people who meet by accident every evening miss each other. It wasn't broken.
- **5, "The Wrong Note"** (written, was "Leave It"): Seventeen has worked out the right note of Pim's tune, and doesn't want Pim to know. There never was a right one. **Hall:** a shelf by the door, LEAVE THESE AS THEY ARE.
- **Ending:** a new shelf, right by the door: LEAVE THESE AS THEY ARE. What stands on it depends on your choices in all five.

### "Seventeen" (written): the quest where you choose
You have done one favor for each guild. Then two notes arrive on the same evening. Pim asks you to hold the lamp. And in your left pocket lies a note: *They want to change the last old piece in him. Please come before they do. Yours, the Tune.*
The only original part left in Seventeen is a small music drum. It's what he hums. It's worn out. With a new one he runs for another hundred years, and he won't know the song, or who taught it to him. With the old one he'll wind down this winter, humming.
**The drawer:** every time they changed a piece, he lost something along with it. So the night before, he writes to the next fellow. "You had a dog. You liked it." "You don't care for pears." He has been trying to write the next note for a week. You talk to him ("I'd like both, please"), to Pim (who is terrified) and to Lull (who has brought four plates). Then you do it, with your own hands. There's no third way, and people do ask.
- **Change the drum:** you're a Mender. You write the note for him. He opens his eyes and says he doesn't think you've met. Pim hums the tune to him every evening, one note wrong, and he learns it that way. The Snug's door isn't there for you any more, but there's still cake under your pillow on your birthday.
- **Let the tune finish:** you belong to the Dark. He sits in the window of the Mendery as a clock now, quite still, and at every hour it plays. Pim runs the place, slower than before. The Menders will still fix your things. They just don't look up.

## Eight short stories
One person, one odd thing, one place, one turn, one trace. All of them about 5 to 10 minutes.

| # | Name | Who and where | Odd thing | Turn | Choice | Trace |
|---|---|---|---|---|---|---|
| 1 | **The Ninth Prompt** (written) | Ansel Coop, garden wall | A rooster who has never crowed | He crows at *you*. You smell of morning | Take him to your island, or leave him to his post | A bad crow at dawn, there or here |
| 2 | **Two Hundred and Six and a Half** (written) | Ambrose Tally, Lantern Steps | One step too many | It's a former treasure chest who likes being walked on | A new number, the old number, or an introduction | New plates, a new counter, or a cushion |
| 3 | **Eleven Years of Oil** (written) | Bastian Reed, the quay | A lamp for the dead that won't go out | His wife fills it herself. He knows | The truth, a miracle, or "she's tired" | Two boats, flowers, or one dark gap |
| 4 | **Your Turn** (written) | Hector and Pym, the gardens | A duel at dawn, and no dawn | One forgot why. The other remembers, and won't say, because then it would be over | Tell, invent, or make them fight now | An umbrella, two swords, or a hat stand |
| 5 | **To the Lady of the House** (written) | Filomena Strand, the empty villa on the terraces | She makes ten beds a day for a family that never comes | The house has been hers for forty years. The letter's on the hall table, unopened: it isn't addressed to her, she says, it's addressed to the lady of the house. She even pays her own wages, to save them the trouble | Read it to her, leave it on her chair, or help with the beds | A light in the biggest window, sometimes one, or ten sheets on the line |
| 6 | **Refunds** (written) | Nello Bright, who sweeps the big fountain | Coins come back out with little notes: "Not possible. We're a fountain." | There's one it could neither grant nor give back, for sixty-five years: "I want it to hold my hand again." | Take the coin to the Bellwarden, tell the fountain it came true, or wish it again for her with a coin of yours | A coin on a red string, warm water and ducks, or two coins that never come out |
| 7 | **Wind** (written; replaces "The Missing Span", since our aqueduct can be crossed) | Ines Calloway, the toll house at the far end of the aqueduct | Every evening, three knocks on a door. Every evening she writes "Wind" in a book that is a hundred years long | The other side doesn't know why they knock, either. It's just what you do before supper. The first page knows | Have Ines read the first page, have her simply open the door, or say it was wind | A door without a lock and a book of names, two chairs, or three knocks back |
| 8 | **Small for His Age** (written) | Ida Tobb and Tobb, who's ten and as big as a barn. A hut on the moor | She has a bad back whenever he looks at the hill. There's nothing wrong with her back | He knows. He stays in because he thinks *she's* scared. She fakes it because she thinks he needs a reason | Say it out loud, let her get "better", or tell her he likes the bucket | A giant asleep around a hut, a hand waving over a hill, or a candle in a window |

## Who moves in, and when
| Person | Met in | Why they come with you |
|---|---|---|
| **Hazel Thrupp**, shopkeeper | Main 2 | "We sell what you need." She'd like to know what people need where the sun's out. You can suggest hats |
| **Marl Dunnock**, the Stonecutter | Main 3 | She has been angry in one yard for twenty years. She went back to be angry in it, and it was just a lot of stone |
| **Merry Copperluck**, the Gambler | The Evening Class 3. A player who skips the class meets him at his dice table behind the fish market, after main 2 | He loses the boat ride to you, on purpose |
| **Jo Tarrow**, the blacksmith | Main 5 | She doesn't want to be the woman who made the chain |

They set up on your island, and a stall with their sign appears in the market of Stairwater. If the owner keeps the earlier plan (the blacksmith freed at the Drowned Keep), Jo is simply met there and *seen again* here.

## Who talks how
Read the line out loud with the habit in it. If you can swap two people's lines without noticing, rewrite them.

| Who | Voice | Habit |
|---|---|---|
| **Wendell** | Warm, slow, dry. Never in a hurry | Talks about fishing when he means something else. Asks, and then doesn't push |
| **Linnet**, 14, lamplighter | Fast, bright, three thoughts at once | Knows everything about everyone's stairs. Argues with objects |
| **Ottavia Crane**, 74, Bellwarden | Exact, polite, short sentences | Says "I'd be grateful if". One hand is always on something |
| **Bet Lowe**, 60, lemon farmer | Blunt and fair. Low voice | Gives you a lemon before bad news |
| **Sergeant Amos Thole**, 45 | Stiff, careful, shy underneath | "I'm told that..." when it's really him who thinks it |
| **Quill**, 20, student | Quick, proud, over-prepared | Has a speech ready. Hates being surprised by kindness |
| **The Fish Man**, Nestor | Loud | Shouts his honest thoughts as if they were prices. No one knows his name, and he's given up |
| **Tansy**, 50, buttons | Soft, sweet, always a step ahead | Calls you "dear". Finishes a sentence with something she wasn't going to say |
| **Corvin Hale**, 58, keeps things | Cheerful, breathless | "Still good!" He starts a story about an object and ends up at his sister |
| **Ambrose Tally**, 66, counts steps | Neat, soft-spoken | "To be exact" |
| **The Step** | Very low, very shy | Apologizes to luggage |
| **Bastian Reed**, 52, nets | Few words, flat | Says the big thing in the small sentence |
| **Livia**, 49 | Wry, tired, warm | Makes the joke first so you can't |
| **Ansel Coop**, 55, rooster man | Hushed, as if in church | Speaks for the rooster |
| **Hector Vane**, 81 | Grand, rusty | Declares things. Forgets them |
| **Lucius Pym**, 82 | Dry, tidy | Corrects Hector by one |
| **Doris**, skeleton, front desk | Kind, brisk | "Dear", and housekeeping news at terrible moments |
| **Agnes Pinch**, crab, steward | Gravel, meeting voice | "Point one." There's always a point too many or too few |
| **Oswin Pell**, drowned sailor | Gentle, wet, surprised | "No, it's fine." |
| **Hazel Thrupp**, 30, shopkeeper | Brisk, to hide it | Tells you what Grandma would have charged |
| **Marl Dunnock**, 47, Stonecutter | Slow, blunt | Knocks on things and listens. Knocks on people, too |
| **Josiah**, first shift | Friendly, worn out | "I was only asking." |
| **Ewan Marsh**, 59, six sheep | Slow, careful | Straightens hats that are straight |
| **The Shepherd of No Sheep** | Enormous, gentle | Counts. "There, now." |
| *Jo Tarrow*, 38, blacksmith | Big laugh, long silences | Names every tool. Never names the chain |
| **Merry Copperluck**, 38, Gambler | Silk, all charm | Offers odds on everything, including what you're about to say |
| **Professor Dill**, 130 or so | Crisp, chalk-dry | "Sit up." Gives people points out of ten |
| **Otto**, 9, front bench | Knows it already | Answers before the question |
| **Big Constance**, 60 | Kitchen voice | Talks about supper when she means something else |
| **Lull** | Almost no voice | Leaves the last word of a sentence for you. The answers are how you say it |
| **Basil** and **Mina**, 60s | He: apologetic. She: IN CAPITALS | He moves the geranium. She says what she thinks to the whole street |
| **Seventeen** | Ticking, polite, merry | Hums. "I'd like both, please" |
| **Pim Tacker**, 22 | Tumbling over himself | Is glued to something |
| **Filomena Strand**, 70 | Busy, proud | Speaks of "the family" and "the lady", never of herself |
| **Nello Bright** and **the Fountain** | He: cheerful. It: a shy clerk with a mouth full of change | It says "we" and "one moment, please" |
| **Ines Calloway**, 50 | Precise, sheltered | Is proud of the wind |
| **Wren**, 12, and **Old Rowan**, 90 | She: everything is weird. He: far away | Beans |
| **Ida Tobb** and **Tobb** | She: loud pain. He: a very big whisper | "Is she looking?" "Is he looking?" |


## What stays small on purpose
- The knife in main 1, the haul and the rope each come back in main 6 to 8. Everything else pays off in **one line by one person** (already in js/data/people/redmoon.js) and one thing you can see.
- Rewards are gold, some experience, looks, places and company. Nothing here makes a hero stronger than another hero.

## Wishes for the engine and the builders
1. **"Stay Down" is a fight the hero is meant to lose.** It uses `hp:60` and a `lost` step. When his health runs out: one knee at 1 health, no death screen, no gold lost, no restart, and the fight returns `won:false`. After about 40 seconds her next hit should end it. There's a talk in case somebody wins anyway.
2. **The quiet pasture (main 4):** while `redmoon.moor` is on its step `pasture`, the Shepherd's boss fight stays asleep. He sits and counts. Later he can be fought as always.
3. **An ending that names its guild.** "Seventeen" belongs to Good as New in the data. Who ends up with the Kindly Dark has one finished quest too few in the count. `guild:'dark'` on that ending would solve it.
4. `trace` on every quest says what changes in the world. Text only, for whoever dresses the city.
5. `js/data/quests/redmoon/places.js` holds every spot. All of them were tested against helper ground's map: everyone stands on free ground.
6. **More bodies for the third batch:** `oldRook` (a bird under a roof), `grub` (large, lumpy, straw hat), `rumor` (gray, soft, thirty mouths, shrinks to a cat). Places: a house on its side in the riverbed, a table forty feet long at step sixty-one, a rope that visibly loses one strand.
   **Bodies from before** (`look.body`): `brassMan` (Seventeen), `giantAtWindow` (Tobb: only an eye and a hand are ever needed), `shepherdOfNoSheep` (helper giants). Doris wants a cardigan, Agnes very small glasses.
7. **Props that carry a story:** the red rope along the Steps and up to the moon. The lamp boats on the bay, *all pointing out to sea*. The brass line at step sixty-one. The carving (forty-one men, the last one with his back to us, one name scratched out and cut in again). The old well beside the bell tower with its lid. A red door under water. Six sheep in blankets and straw hats, and one hill that chews. Two windows across an alley, one with a dead geranium. A chalk drawing with one arrow. A red line of wool around the moon, under the rope, if anyone ever makes a picture of her up close.
8. **The last guild rank can't be reached.** It needs six finished quests (js/data/guilds.js), but every guild has five, counting the joining quest. It should need 5. For the Kindly Dark see number 3: they'd have 4.
9. **Boss fights that must sleep:** the Shepherd during `redmoon.coveredNail` on step `count`, the Longlegs Arch for all of `redmoon.dues`.
10. **Bodies for the last batch:** the Substitute (`moss`), `longlegsArch` as a person who talks, and in the tower `bristle` (a small round keeper made of doormat), `ogreCook`, `smallMonster` in three kinds, `bat`, `hillGiant`, `spider` with knitting, `smallGhost`, `blackDoor`.
11. The market needs a clock (`marketClock` in places.js).
12. The painted sun on the ceiling of the Count House can only be seen from the floor. It's the one time the camera may look up.

## Checked for lookalikes
Searched on the web, by names: Stairwater, The Ninth Count, The Unmissed, The Evening Class, The Kindly Dark, Things That Go Bump Local 13, Ottavia Crane, Oswin Pell, Bet Lowe, Ambrose Tally, Corvin Hale, Hazel Thrupp, Marl Dunnock, Filomena Strand, Ines Calloway, Pim Tacker, Ewan Marsh. By plot: a moon on a rope, a union for monsters, a duel at a dawn that never comes, a rooster who never crowed, a fountain that returns wishes, sheep that grew until nobody could see them, a class that never ends, a brass man who loses his song, a fighters' hall you join by losing. The titles that came up showed nothing that does it our way. I didn't open every result.
**Not searched:** The Grip, The Slack, Good as New, the remaining names, and the plots of the button theft, the odd step, the burning lamp, the parcels for the moon, the knocking and the two axes.
Third batch, searched: a man who loses fights for a living (real boxers do it, no game quest came up), the monster under an old man's bed, a living knot as a boss, a thief nobody can remember. **The last one was too close to a famous thieves' story, so "The Seventh Hook" got a completely new twist.**
Fourth batch, searched: the guild names all together, a clock kept slow on purpose, a mended brass man and a wrong note, a tower that grows by one stone per climber, a birthday among monsters, a door that only says no, and the tower's names. The titles that came up showed nothing that does it our way; I didn't open the results. **Changed:** the woman with the ledger was called Underhill, which is a famous false name in a famous book. She's Mrs. Sill now. "One of them always lies" is an old riddle; ours is about *how* he says it.
Changed on the way because they came too close to something known: thieves named after moths, a hall you reach through a wardrobe of coats, a falling moon over a clock tower (ours never falls, has no face and no countdown), a champion whose rivals are paid to lose, any oath or prayer for the dark guild.
Known cousins that are old folk ideas and not from one work: a chest that is alive, the axe with a new handle and a new head (our answer to it is new), a brass man rebuilt piece by piece, lamps on water for the dead, a shepherd counting sheep.

## My own scores
Harsh on purpose. 9 means "I'd tell a friend about it".

| Piece | Score | Weakest point |
|---|---|---|
| The land's idea (the rope, the lights, the night) | 9.5 | It has to be *seen*, or it's only talk |
| 1 Four Hundred and Twelve Steps | 9 | No fight, and a lot of listening. The climb has to look wonderful |
| 2 The Lights Don't Leave | 9.5 | The rowing is only told. It needs the view over the bay |
| 3 The Knot | 9.5 | The First Shift are plain sailors until they get sashes |
| 4 What Grows Under It | 9.5 | Without the Shepherd's model and his bells it's half as good |
| Third from the Left | 9.5 | Stands or falls with his name coming up big |
| Nobody Misses It | 9.5 | The clue at the table must not get an arrow |
| A Question, Please | 9 | Three errands in one street. The two "wrong" ones have to be as good as the right one, and I think they are |
| Absent | 9.5 | Needs the dice to be shown |
| Stay Down | 9.5 | Only as good as the engine's fall |
| The Loudest Song in Stairwater | 9 | Begs for nine real recorded notes, and one awful voice |
| Handle, Then Head | 9 | Some players will never look in the wagon. That's on purpose |
| Seventeen | 9.5 | Needs his model. It can't be a man in brass paint |
| The Ninth Prompt | 9 | Needs a really terrible crow |
| Two Hundred and Six and a Half | 9 | The lightest one |
| Eleven Years of Oil | 9.5 | Quiet. Some players will click through it |
| Your Turn | 9 | Pays off fully only at the end of the main story |
| To the Lady of the House | 9 | One place and one person, so it lives on the voice |
| Refunds | 9 | If you only do this one, the Bellwarden means less |
| Wind | 9.5 | Its far end is a long walk past enemies |
| Small for His Age | 9 | An eye in a window has to be built |
| 5 Hold Until Morning | 9.5 | The sideways house is only told until somebody builds it |
| 6 Supper at the Brass Line | 9.5 | Needs the long table and at least ten people sitting at it |
| 7 Say When | 9.5 | Everything hangs on the sky, the bay and the crowd changing for real. Without that it's a 7 |
| 8 The Way Down | 9 | Somebody who did only the main story gets a shorter walk |
| The Best Loser, Thursday | 9 | Both need bodies that fall down well |
| Same Man, Again; The Seventh Hook | 9.5 | "Hook" needs a small room with seven of everything |
| Copied from the Board | 9 | The joke is one letter on a beam: it has to be readable |
| Night Off, Everybody Out | 9 | The strike is the lighter of the two |
| Goodbye, Then; A Rumor of Some Size | 9 | The rumor needs a body, and its voice has to be fun, not loud |
| The Friday Plate, One Letter | 9.5 | None that I can see. Two people, one table |
| The Covered Nail, Eight | 9 | "Eight" needs a hall full of people who count |
| Everything Must Stay; The Other Half | 9 | The torn paper has to be readable |
| The Substitute, Class Dismissed | 9 | The end is one line on a board. If it's shown too fast, it's gone |
| Dues, The Chair | 9 | "Dues" stands or falls with an arch that breathes |
| The Space at the End | 9.5 | It only works if you've done the first three |
| The Unopened Note | 9.5 | Needs main quest 7 to be seen first |
| Twelve Minutes | 9.5 | Needs a real clock over the market |
| The Wrong Note | 9.5 | Needs three recorded notes. In text it's a 9 |
| What the favors say | 9 | Some lines are only seen for a second |
| The tower: floors 4, 10, 12 | 9.5 | Floor 4 needs forty bodies in one room |
| The tower: floors 1, 6, 9 | 9 | 9 needs the record of how you fight |
| The tower: floor 3 | 8.5 | The words over the heads have to be readable in the middle of a fight |
| Passersby | 9 | None. They're small on purpose |
