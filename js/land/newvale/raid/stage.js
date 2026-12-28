// THE STAGE of the attack: black bars and the film's camera, holding Space (or X on a controller) for a second to skip, and the dark between losing and starting again.
//   stage.start() · stage.look(pose, blend) every frame · stage.end() · stage.skipped() · stage.dark(0 | 1, seconds)
//   lookFrom([x, z], height, [x, z], height) = a camera pose (js/land/film.js) that looks from one place to another
const CSS = `.raidStage{position:fixed;inset:0;z-index:60;pointer-events:none}.raidStage i{position:absolute;left:0;right:0;height:9vh;background:#0b1420;transition:transform .6s cubic-bezier(.6,0,.2,1)}.raidStage i:first-child{top:0;transform:translateY(-100%)}.raidStage i:nth-child(2){bottom:0;transform:translateY(100%)}.raidStage.on i{transform:none}
  .raidStage b{position:absolute;inset:0;background:#0b1420;opacity:0}.raidStage u{position:absolute;right:3vw;bottom:2.2vh;color:#fffbe9;font:600 max(15px,1.5vh) Nunito,system-ui,sans-serif;text-decoration:none;opacity:0;transition:opacity .4s;padding:.35em .8em;border-radius:99px;overflow:hidden}.raidStage.on u{opacity:.75}.raidStage em{position:absolute;inset:0;opacity:0;z-index:0;background:radial-gradient(ellipse 85% 70% at 50% 58%,#0f5a6a00,#0a3550b0 68%,#061c33f2),linear-gradient(#3aa7ae,#17748af6 26%,#105d77ec 48%,#0c4a63a0 60%,#07283fa0)}.raidStage i,.raidStage b,.raidStage u{z-index:1}.raidStage u:before{content:"";position:absolute;inset:0;transform-origin:0 0;transform:scaleX(var(--k,0));background:#ffffff40}`, DEG = 180 / Math.PI;
export const lookFrom = ([x, z], y, [a, c], b) => ({ x, y, z, yaw: Math.atan2(a - x, z - c) * DEG, up: Math.atan2(b - y, Math.hypot(a - x, c - z)) * DEG });
export function createStage({ env, views }) {
  const css = document.createElement('style'), ui = document.createElement('div'); css.textContent = CSS; ui.className = 'raidStage'; ui.innerHTML = '<i></i><i></i><b></b><u>Hold Space to skip</u><em></em>'; document.head.append(css); document.body.append(ui); const root = document.documentElement; let on = false, held = 0, key = false;
  const press = e => { if (!on || e.code !== 'Space') return; e.preventDefault(); e.stopPropagation(); key = e.type === 'keydown'; }; addEventListener('keydown', press, true); addEventListener('keyup', press, true);
  const pad = () => { try { return [...navigator.getGamepads?.() || []].some(p => p?.buttons[0]?.pressed || p?.buttons[2]?.pressed); } catch { return false; } };
  const me = { under: false,
    get on() { return on; }, start(skip = true) { on = true; ui.children[3].style.visibility = skip ? 'visible' : 'hidden'; held = 0; key = false; ui.classList.add('on'); root.classList.add('landFilmOn'); },
    look(p, k = 0) { if (!on) return; env.player.visible = false; env.st.frozen = Math.max(env.st.frozen || 0, .15); env.st.target = null; views.drive(p, k); if (k > .55) env.player.visible = true; const w = Math.min(1, Math.max(0, (.14 - p.y) / .16)); ui.children[4].style.opacity = w; me.under = w > .5; },
    end(quiet) { ui.children[4].style.opacity = 0; me.under = false; if (on || quiet) { views.drive(null); env.player.visible = true; } on = false; ui.classList.remove('on'); root.classList.remove('landFilmOn'); },
    skipped: () => held >= 1, dark(v, s) { const b = ui.children[2]; b.style.transition = `opacity ${s}s`; b.style.opacity = v; },
    update(dt) { held = on && (key || pad()) ? held + dt : 0; ui.children[3].style.setProperty('--k', Math.min(1, held)); },
  }; return me;
}
