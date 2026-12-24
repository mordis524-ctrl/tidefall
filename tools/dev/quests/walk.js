// Put into the page by page.mjs. fast(true): nothing is drawn and the clock runs three times as fast (the same small steps, so walking and
// bumping stay honest). fast(false): draws again at the usual speed, for pictures. page.mjs patches js/game/start.js so it listens.
globalThis.fast=(on,rate=3)=>{globalThis.__draw=!on;globalThis.__rate=on?rate:1;};
globalThis.W=ms=>new Promise(r=>setTimeout(r,ms));
