// WHAT solar_true.py NEEDS FROM THE RUNNING GAME: the new Warrior's bones, the place and direction of a weapon in his right fist, the ring of each fist.
//   node tools/heroes/arm-dump.mjs /tmp/arms.json       (tools/lead/setup.sh first)
import fs from 'fs';
const ROOT = new URL('../..', import.meta.url).pathname.replace(/\/$/, ''), { open } = await import('../speed/harness.mjs');
const g = await open(ROOT, '?play&zone=bloomland&lvl=14&noarrival&nogiants&new=openCamera,nearWarrior&gear=Hook', { w: 320, h: 200 }), p = g.p;
try {
  await g.load(400); for (let i = 0; i < 30; i++) { await g.step(3, false); await p.waitForTimeout(30); }
  const r = await p.evaluate(async () => {
    const I = await import('/js/game/index.js'), T = await import('three'), H = await import('/js/looks/twoHands.js'), body = I.heroModel.body; body.updateMatrixWorld(true); let sk = null; body.traverse(o => { if (o.isSkinnedMesh && !sk && o.skeleton.bones.some(b => /RightHand$/.test(b.name))) sk = o.skeleton; });
    const bones = {}, own = n => n.replace('mixamorig', ''), inv = body.matrixWorld.clone().invert(); body.traverse(o => { if (o.isBone && /^mixamorig/.test(o.name)) { const i = sk.bones.indexOf(o); bones[own(o.name)] = { par: own(o.parent.name), pos: o.position.toArray(), q: o.quaternion.toArray(), bind: i >= 0 ? sk.boneInverses[i].clone().invert().elements.slice() : null }; } });
    const hand = body.getObjectByName('mixamorigRightHand'), piv = hand.children.find(c => c.userData.weapon && c.children.length), hi = hand.matrixWorld.clone().invert(), f = await H.loadTwoHands(body.userData.modelKey);
    return { bones, top: inv.multiply(body.getObjectByName('mixamorigHips').parent.matrixWorld).elements.slice(), hands: { Left: f.hands.Left, Right: f.hands.Right }, hs: H.handScale(hand, body), rs: hand.getWorldScale(new T.Vector3()).x, piv: hi.clone().multiply(piv.matrixWorld).elements.slice(), adj: hi.clone().multiply(piv.children[0].matrixWorld).elements.slice() };
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(r)); console.log('written', process.argv[2]);
} catch (e) { console.log('FAIL', e.message); } await g.close();
