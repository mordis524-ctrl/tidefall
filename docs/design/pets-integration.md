# Hook the prototype into js/main.js

1. Serve the repo over HTTP. Open /pets-test.html and switch between Pip and Nib. The purple capsule walks a figure eight. Pink targets shrink back after a hit and respawn after defeat. The counter resets on swap.
2. Add the module import alongside the other imports. Reuse scene, toonOf and outline from core and groundY from world. After the player and enemies declarations, before any reset or start call, create one controller.

```js
import {createPetSystem} from './pets/petSystem.js';

const pets=createPetSystem({
  scene, toonOf, outline, groundY,
  getPlayer:()=>player,
  getEnemies:()=>enemies,
  damageEnemy:(enemy,power)=>damageEnemy(enemy,power)
});
pets.spawnPet('pip');
```

3. In reset(), immediately after player.position.set(0,0,8), call pets.spawnPet('pip') again. Replace both IDs with the equipped selection later. Spawning replaces the old model. Use pets.despawn() on zone teardown.
4. In frame(), inside the running and alive block just before // enemies, insert `if (!st.dead && !bossBeaten) pets.update(dt);`. Pass seconds once per simulation frame. Keep pets out of world colliders and picking lists.
5. Verify a wave kill pays once, respawn produces one pet and switching to 'nib' changes range and attack cadence. The existing damageEnemy applies hero crit, buffs, armor and random spread. The demo shows raw level-one power.

The current waves are hostile by default. Pass the original enemy objects with g.position, hp, dead and spawn. When linked packs land, filter getEnemies to engaged packs or set engaged=false on idle enemies and returning=true during reset. Do this before enabling pets around neutral packs.

Only Pip and Nib have models and damage actives. Optional spawnPet(id,level) uses growth from PETS. Raising, passives, injuries, saves, multiplayer and obstacle routing remain design work. The prototype trails along the last approach and can cross scenery. stepPet owns movement and combat independently of the meshes.
