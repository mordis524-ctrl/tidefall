// The lantern that stands beside a choice the game will remember. It only says "this one counts", never what will happen.
// Mark such a choice with `true` as its third value: ['Stay with us','inn',true].
export function lantern(){
  const el=document.createElement('span');el.setAttribute('role','img');el.setAttribute('aria-label','This choice counts');el.title='This choice counts';
  el.style.cssText='display:inline-block;width:22px;height:28px;vertical-align:middle;margin:-7px 8px -5px -3px;filter:drop-shadow(0 0 5px #ffb648) drop-shadow(0 0 10px #ff9a2e88)';
  el.innerHTML=`<svg viewBox="0 0 44 56" width="22" height="28" aria-hidden="true">
    <defs><radialGradient id="lanternLight" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd15c"/><stop offset="1" stop-color="#f0862c"/></radialGradient></defs>
    <path d="M22 9C16 9 15 2 22 2s6 7 0 7z" fill="none" stroke="#ffe2a0" stroke-width="2.6"/>
    <path d="M7 19Q22 5 37 19l3 3H4z" fill="#1f8f96" stroke="#0e2c46" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M9 22h26q4 12-3 24H12Q5 34 9 22z" fill="url(#lanternLight)" stroke="#0e2c46" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M17 23q-3 11 1 22M27 23q3 11-1 22" fill="none" stroke="#a84a1c" stroke-width="1.8" opacity=".6"/>
    <path d="M22 41c-6 0-6-6-2-9 0 3 2 3 2-3 5 4 7 12 0 12z" fill="#fffdf0"/>
    <path d="M10 46h24l-3 6H13z" fill="#1f8f96" stroke="#0e2c46" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  return el;
}
