# 3. Trees and big things that hide the hero

Research chat, Dec 22 2026. Advice only, the game was not changed. For this one I made a throwaway copy of the game outside the repo, tried three versions on a real Bellwake tree, and took pictures. The winner is below with its code.

![Today and the test](03-trees-before-after.jpg)

## The short answer
1. **Trees never shrink again.** A crown that covers someone opens a soft window made of whole petals around them. The rest of the tree stays big (9).
2. It is decided on the graphics card, so 10 trees or 500 trees cost our own code nothing extra.
3. The window also opens for enemies near you and for your friend, not only for you.
4. Solid things (rocks, roofs, castle walls): keep the cut-away hole, and add a soft glow outline when someone is fully behind.
5. **Half the problem is placement:** no tall tree 2 to 7 metres south of a road, camp or chest.

## Why shrinking feels wrong
In `clipping` (js/bellwake/visibility.js) every tree within 8.6 m squashes down to as little as 22% of its height. So:
- The forest ducks as you run, and pops back up behind you. The world looks afraid of you.
- Trees that weren't in the way shrink too.
- There is **already** a see-through hole on top of that (`sightline`, same file). We pay for two fixes at once.

Our camera looks down at about 53 degrees (js/game/view.js, 12.5 up and 9.5 back). By that angle, a crown 3 to 6 m high only covers you when its trunk is roughly 2 to 5 m south of you. Everything else can be left alone.

## How others do it
| Way | What it is | Who | For us |
|---|---|---|---|
| Fade the whole object | The tree goes half see-through | Stardew Valley ([Automaton](https://automaton-media.com/en/news/do-you-make-the-tree-fade-or-show-the-characters-silhouette-game-developers-discuss-best-way-to-depict-foreground-objects/)). A Grim Dawn developer says they faded whatever got between you and the camera ([Unity forum](https://discussions.unity.com/t/speed-tree-shader-how-to-fade/592425)) | Clear, but real see-through leaves are slow and sort badly |
| Dots (dither) | A fine pattern of holes | Common | **I tried it. The dots show as an ugly grid on our bright petals (5)** |
| Cut a circle | A hard hole follows you | Bombernauts grows and shrinks the circle as needed ([its developer](https://gamedeveloper.com/programming/the-crop-circle-effect-in-bombernauts)) | Good for walls and rock |
| Glow through | You shine through the tree | Torchlight 2 (same Unity forum post) | Good as a backup, messy in a crowd |
| Keep it clear | Designers don't put trees there | Everyone | Do it as well |

Game makers in the Automaton piece say the outline is the cheapest to draw, yet many of them still choose fading, because players follow it more easily.

## Ideas
| Idea | From | Score | Cost |
|---|---|---|---|
| **Petal window** (my pick) | Cut circle, made of our own petal cards | 9 | Small, code below |
| Window for enemies and the friend | Our co-op | 9 | Small |
| Placement rule plus fight clearings | Level design | 9 | Small |
| Glow outline behind solid things | Torchlight 2 | 8 | Medium |
| A few petals fall when a window opens | Opinion | 7.5 | Small |
| Thin the whole crown evenly | Tried it: still too many petals in the way | 6 | Small |
| Dots | Tried it | 5 | Small |

## What will NOT work for us
- **Real transparency.** Hundreds of overlapping leaf cards would need sorting every frame.
- **Checking each tree with a ray in JavaScript.** Fine for ten trees, not for a forest. `createClearView` (js/looks/occluders.js) works that way and is only for close-up screens.
- **Turning or lowering the camera.** The owner decided the camera stays.
- **Removing the tree's shadow with it.** The shadow is what tells you a tree is still there.
- **The outline alone.** In a big fight you would see eight glowing shapes and no floor warnings.

## Build this first
**1. Bellwake (small).** In js/bellwake/visibility.js:
- In `clipping`, delete the `if(d<8.6){...}` block that scales trees down.
- **Watch out:** the same block also lowers trees near the Sunskip event (`ray`). Give the event a slot in `seen` instead.
- In `sightline`, stop patching `petals`. Keep the patch for `finish` (trunks, stones), and lower its `edge*=2.05` to `1.35` so branches don't cross the hero.
- Add the code below and call `crownFade(player, petals)`.

```js
// CROWN WINDOW prototype: a crown that covers someone loses whole petal cards around them, most near them, fewer at the rim.
// Decided on the graphics card. No work per tree in JavaScript. seen = x, y, z, on/off of everyone who must stay visible.
export const seen={value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))};
export function crownFade(player,petals){
  petals.onBeforeCompile=sh=>{
    sh.uniforms.seen=seen;
    sh.vertexShader='varying vec4 vPet; flat varying float vCard;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vPet=modelMatrix*vec4(transformed,1.);
      #ifdef USE_INSTANCING
        vPet=modelMatrix*instanceMatrix*vec4(transformed,1.);
      #endif
      vCard=fract(sin(float(gl_VertexID/4)*12.9898)*43758.5453);`);
    sh.fragmentShader='uniform vec4 seen[6]; varying vec4 vPet; flat varying float vCard;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(vPet.y>1.1) for(int i=0;i<6;i++){
        if(seen[i].w<.01) continue;
        vec3 to=seen[i].xyz+vec3(0.,.95,0.)-cameraPosition; float len=length(to); to/=len;
        vec3 from=vPet.xyz-cameraPosition; float along=dot(from,to);
        if(along>len-.6) continue;                              // behind them: leave it alone
        float miss=length(from-to*along)*len/max(1.,along);     // how far off the line, measured where they stand
        if(vCard<seen[i].w*1.02*(1.-smoothstep(1.7,5.2,miss))) discard;
      }`);
  };
  const tick=()=>{const p=player.position;seen.value[0].set(p.x,p.y,p.z,1);requestAnimationFrame(tick);};tick();
}
```

**2. Fill the other five slots.** Move the `tick` into `clipping`'s per-frame call. Slot 1: the friend (`coop.friend`). Slots 2 to 5: the closest living enemies within 10 m of the hero. Ease each slot's last number between 0 and 1 over 0.2 s, so windows open and close softly. Bosses get 1.6 times the size.

**3. Placement (small).** In js/bellwake/vale.js, tree spots are refused on a path and one metre either side. Also refuse a spot when there is a path, camp, chest, bell or door between 2 and 7 m **north** of it. Camps get a 9 m clearing. Put the removed trees behind the road (north side), so the forest looks just as thick.

**4. The town.** `groveTree` cards (js/kit/groveTree.js) are single instances, so use `gl_InstanceID` where the code uses `gl_VertexID/4`. Patch the `groveLeaves` paint. js/graphics/materials.js also patches leaves for the wind, so chain the two, don't replace it.

**5. Solid things (medium, later).** Give rocks, roofs and castle walls the cut from js/kit/caveKit.js (`addCutaway`), then the glow outline: draw the hero's body once more in one flat color, only where something is in front (`depthFunc: GreaterDepth`), into a stencil so he doesn't glow through himself.

**Test links:** `?play&zone=bellwake`, then walk north of any tree. Check High and Low graphics, three enemies behind one crown, and the Sunskip event (`?event=sunskip`).

**What I checked and what I didn't:** the code runs with no page errors, the picture above is from it, on one tree, standing still. I did not test real speed on a graphics card, the feel while running, the town, or co-op.

## Questions for the owner
1. Look at the picture above. Is the window the right size, or should it be smaller?
2. Should windows open for every enemy, or only the ones already fighting you? (My pick: only the ones fighting you. Hidden ones make forests exciting, 8.5.)
