// THE DROWNED CAPTAIN AT HIS TABLE (switch `newKeep`; the owner's pick, Dec 26). He sits at the head of his long table with his back to you and looks out at the sea, the lantern in his hand.
// He hears you. His head turns. Then he gets up, the chair goes over behind him, he turns around, plants his anchor and salutes, and far off a cannon answers. His death is the same as before.
// Tools: `S` in js/boss/entrance.js, sitting: js/boss/captainSeat.js. Seconds, meters from his chair (x = east, z = south; the window is in the west, the doors are in the east).
import { CHAIR, LOW, sit, stand, tip } from '../captainSeat.js';
import { die as fall } from './captain.js';
import * as host from './captainHost.js';   // NEWCAPTAIN: his entrance and his end are his own
import { NEW } from '../../data/newLooks.js';
export const die = NEW.newCaptain ? host.die : fall;

const WEST = -Math.PI / 2, SPOT = [-3.4, -5.2], HERO = [9.6, -6.6];          // where the fight finds him (from his chair) · where the hero stands then (in the room)
export function enter(S) {
  if (NEW.newCaptain) return host.enter(S);
  const { THREE, sat, smooth, ease } = S, col = c => new THREE.Color(...c), at = [S.at.x + SPOT[0], S.at.z + SPOT[1]], face = Math.atan2(HERO[0] - at[0], HERO[1] - at[1]);
  S.hero.x = HERO[0]; S.hero.z = HERO[1]; if (S.first) tip(0); let fell = false; const last = { k: 1, yaw: WEST, look: 0, up: 0 };
  const dust = (x, z, n, y = .3) => S.burst(S.at.x + x, S.y0 + y, S.at.z + z, col([.95, .85, 1.0]), n);
  return {
    camera: [
      [0, [7.6, 4.3, 2.6], [-6, 2.9, -2.6]], [2.35, [5.2, 3.9, 2.2], [-6, 3.2, -2.6]],          // from behind: his back, the table, the window
      [2.45, [-4.9, 1.7, -2.6], [.1, 2.45, 0], 'cut'], [3.3, [-5.3, 1.35, -3.1], [.1, 3.1, 0]],          // from the table: he gets up
      [3.36, [2.2, 1.5, -11.6], [-1.6, 2.7, -2.4], 'cut'], [4.3, [1.5, 1.35, -12.3], [-2.9, 2.75, -4.6]], [7.3, [.9, 1.5, -12.9], [-3.1, 2.75, -5.0]],          // he comes toward you
    ],
    events: [
      [.05, () => S.sfx('seaPull', { volume: .6 })], [1.45, () => S.sfx('lampOut', { volume: .5 })],
      [2.5, () => { S.sfx('climb'); }], [2.98, () => { S.sfx('handSlam'); S.shake(.30); dust(2.6, 0, 26); fell = true; }],
      [3.75, () => { S.sfx('land'); S.shake(.14); dust(-1.8, -2.8, 12); }],
      [4.2, () => { S.sfx('slam', { big: true, echo: .4, volume: .9 }); S.shake(.45); S.burst(at[0], S.y0 + .4, at[1], col([.45, 1.5, 1.35]), 36); S.ring(at[0], at[1], .6, 5.5, new THREE.Color(.5, 1.3, 1.2), .6, S.y0 + .12); }],
      [4.4, () => S.cue('salute')], [5.4, () => { S.sfx('farCannon'); S.shake(.06); }],
    ],
    update(t) {
      S.e.g.visible = true; const rise = smooth((t - 2.5) / .62), turn = smooth((t - 3.0) / 1.0), go = smooth((t - 3.25) / .92); last.k = 1 - rise; last.look = .95 * smooth((t - 1.35) / .55) * (1 - smooth((t - 2.95) / .4)); last.up = smooth((t - 1.2) / .5);
      last.yaw = WEST + (face - WEST) * turn; const hop = Math.sin(sat((t - 3.3) / .8) * Math.PI * 2) ** 2 * .10;
      S.put(SPOT[0] * go - .35 * rise * (1 - go), SPOT[1] * go, LOW * (1 - rise) + hop * (go > 0 && go < 1 ? 1 : 0), last.yaw);
      const f = sat((t - 2.62) / .36); tip(f ** 2 + (fell ? .05 * Math.max(0, Math.sin((t - 2.98) * 16)) * Math.exp(-(t - 2.98) * 7) * -1 : 0));
    },
    after(t) { sit(S.e, last.k, last.yaw, t, last.look, last.up); },
    end() { tip(1); stand(S.e); S.cue(null); S.put(SPOT[0], SPOT[1], 0, face); },
  };
}
