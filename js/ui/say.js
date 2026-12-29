// SPEED (Dec 29): writing on the page in every picture. Setting a text or `hidden` makes the browser look through the style of the WHOLE page again, even when nothing is different:
// one label written anew in every picture cost more time than all enemies together. So whatever is written in every picture goes through here and only touches the page when it changes.
// To find the next one: node tools/speed/page.mjs '<link>' must say 0.
export const say = (el, text) => { text = String(text); if (el.textContent !== text) el.textContent = text; };
export const hide = (el, on) => { on = !!on; if (el.hidden !== on) el.hidden = on; };
// is a window up: the same answer as document.querySelector('dialog[open],#inv.open,#hatch.on'), but that one looks through the whole page, several times in every picture
const dialogs = document.getElementsByTagName('dialog'), $ = id => document.getElementById(id);
export function windowUp() { if ($('inv')?.classList.contains('open') || $('hatch')?.classList.contains('on')) return true; for (let i = 0; i < dialogs.length; i++) if (dialogs[i].open) return true; return false; }
