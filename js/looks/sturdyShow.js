// STURDY, the test (?sturdyShow): the key 9 goes through three bodies on the Nolan one plays: old, broader, broadest. In any land. Only fetched when the link asks for it, nothing of the game.
import { MODELS } from '../models.js';
import { wearSturdy } from './sturdy.js';

export function createSturdyShow({ body }) {
  let k = 1; const NAMES = ['OLD body', 'BODY 1, a bit broader', 'BODY 2, broader still'], COLORS = ['#f3a08a', '#8fe0a0', '#8fc8ff']; const sign = document.createElement('div'); sign.id = 'sturdyShow'; sign.style.cssText = 'position:fixed;left:16px;top:38%;z-index:60;font:700 18px Nunito,sans-serif;padding:10px 14px;border-radius:12px;border:2px solid;color:#fff;background:#22314dee;pointer-events:none'; document.body.append(sign);
  const say = () => { sign.textContent = NAMES[k] + '. Press 9 to change'; sign.style.borderColor = COLORS[k]; }; say();
  const flip = () => { const scene = MODELS.heroNolan.scene, b = body(); let mesh = null; scene?.traverse(o => { if (o.isSkinnedMesh && o.geometry.userData.sturdy) mesh = o; }); if (!mesh || !b) return; k = (k + 1) % 3; wearSturdy(mesh, [scene, b], k); say(); };
  addEventListener('keydown', e => { if (e.code === 'Digit9' && !e.repeat && !/INPUT|TEXTAREA/.test(e.target?.tagName)) flip(); });
  return { flip, get k() { return k; } };
}
