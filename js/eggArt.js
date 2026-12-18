import {EGG_PALETTES} from './data/itemArt.js';

// Build a single enamel shell in the pet's palette. Data images isolate the
// gradient identifiers, including when several eggs share a screen.
const cache = new Map();
export function eggArt(id) {
  if (cache.has(id)) return cache.get(id);
  const [light,base,shade,ink,gem] = EGG_PALETTES[id] || EGG_PALETTES.pip;
  const shell = 'M256 32C149 32 76 228 76 317C76 525 436 525 436 317C436 228 363 32 256 32Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="shell" cx=".32" cy=".26" r=".74">
        <stop stop-color="${light}"/><stop offset=".48" stop-color="${base}"/>
        <stop offset=".92" stop-color="${shade}"/><stop offset="1" stop-color="${ink}"/>
      </radialGradient>
      <linearGradient id="gold" x2=".6" y2="1">
        <stop stop-color="#fffecd"/><stop offset=".28" stop-color="#e89e34"/>
        <stop offset=".54" stop-color="#ffed81"/><stop offset="1" stop-color="#aa4927"/>
      </linearGradient>
      <clipPath id="cut"><path d="${shell}"/></clipPath>
    </defs>
    <path d="${shell}" fill="url(#shell)" stroke="#392039" stroke-width="14"/>
    <g clip-path="url(#cut)">
      <g fill="${ink}" opacity=".76">
        <path d="M56 226Q68 303 145 326L135 276Q178 335 257 349Q330 339 380 276L370 328Q434 293 450 219V495H56Z"/>
        <path d="M212 44L239 99 253 76 276 122 302 63 344 33Z"/>
        ${[[142,235,14],[187,281,8],[121,270,6],[321,150,19],[358,186,9],[341,207,6],[297,176,6],[196,104,9],[373,243,12],[174,211,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}
      </g>
      <path d="M66 307Q132 407 257 364Q378 407 447 299" stroke="url(#gold)" stroke-width="15" fill="none"/>
      <path d="M102 385Q253 497 413 374Q246 559 102 385" fill="${light}" opacity=".24"/>
      <path d="M130 207Q150 111 222 77Q181 125 165 191Z" fill="#fff" opacity=".7"/>
      <g stroke="#592840" stroke-linejoin="round" stroke-width="6">
        <path d="M256 193L280 278 347 253 305 323 329 352 281 353 256 416 231 353 183 352 207 323 165 253 232 278Z" fill="url(#gold)"/>
        <path d="M256 240L299 312 256 374 213 312Z" fill="${gem}"/>
      </g>
      <path d="M256 249L255 304 221 312Z" fill="white" opacity=".8"/>
      <path d="M255 304L293 312 256 363Z" fill="${shade}" opacity=".55"/>
      <path d="M193 131L201 157 226 166 201 171 192 201 186 172 161 166 185 158Z" fill="#fff"/>
    </g></svg>`;
  const url = 'data:image/svg+xml,' + encodeURIComponent(svg);
  cache.set(id,url);
  return url;
}
