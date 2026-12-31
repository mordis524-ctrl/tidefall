// "THIS ONE IS READY": one bright outline for every ability on the fight screen, Nolan's and Nell's alike. It flashes once when the ability becomes ready and then pulses until it is used.
//   const r = readyRing(button);   r.set(true)   r.stop()          The first set() only shows how things are: it never flashes. Look: css/readyRing.css (nothing but opacity and scale moves, so it costs no layout)
import { graphics } from '../graphics/preferences.js';

let css = null;
export function readyRing(button) {
  if (!css) { css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/readyRing.css', import.meta.url).href; document.head.append(css); }
  const ring = document.createElement('i'); ring.className = 'rdRing'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<i class="rdGlow"></i><i class="rdLine"></i><i class="rdFlash"></i>'; button.append(ring); let was = null;
  return {
    get on() { return !!was; },
    set(on) {
      on = !!on; if (on === was) return; const news = on && was === false; was = on; ring.classList.toggle('on', on); ring.classList.remove('now');
      if (news && !graphics.reduceFlash) { void ring.offsetWidth; ring.classList.add('now'); }          // offsetWidth: the same flash can start again from the beginning
    },
    stop() { ring.remove(); },
  };
}
