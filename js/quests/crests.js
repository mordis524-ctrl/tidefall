// CRESTS: the drawn coat of arms of every guild and faction. Colors come from the data (js/data/guilds.js, js/data/factions.js: [bright, middle, deep]).
//   crest('keepers', colors, {size, dim})  -> an <svg> string. Every guild has its own outline, so it reads small too.
// Drawn on 96 x 112. body = the outline of the badge, art(c) = what is on it: c.hi bright, c.mid, c.deep, c.ink.
const INK='#07122e';
const P=(d,fill,stroke,w=2.4,more='')=>`<path d="${d}" fill="${fill||'none'}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''} ${more}/>`;
const dot=(x,y,r,f,s,w=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;
export const CRESTS={
  // a shield with a dent in it, held up in front of a short sword
  fighters:{body:'M10 16C24 18 38 14 48 6C58 14 72 18 86 16C89 52 82 84 48 106C14 84 7 52 10 16Z',art:c=>
    P('M48 14L54 24V60H42V24Z',c.hi,c.ink)+P('M48 18V58',null,c.mid,2)+P('M31 60H65L62 68H34Z',c.mid,c.ink)+P('M44 68H52V84H44Z',c.deep,c.ink)+dot(48,87,5,c.hi,c.ink)
    +P('M18 34L30 40L24 47L34 52M78 30L68 38',null,c.hi,2.6,'opacity=".75"')},
  // a coin with a keyhole that is also an eye
  thieves:{body:'M48 8C76 8 90 30 90 55C90 81 74 103 48 103C22 103 6 81 6 55C6 30 20 8 48 8Z',art:c=>
    P('M14 55C24 38 36 32 48 32C60 32 72 38 82 55C72 72 60 78 48 78C36 78 24 72 14 55Z',c.hi,c.ink,3)+dot(48,54,16,c.mid,c.ink)+P('M48 43A7 7 0 0 1 51 56L54 67H42L45 56A7 7 0 0 1 48 43Z',c.ink)
    +P('M24 30L30 37M48 18V27M72 30L66 37',null,c.hi,3)+P('M30 86Q48 96 66 86',null,c.hi,2.6,'opacity=".7"')},
  // a tall window with a candle whose flame is a star
  mages:{body:'M12 104V46C12 26 28 14 48 4C68 14 84 26 84 46V104Q48 112 12 104Z',art:c=>
    P('M48 16L53 32L69 36L53 41L48 58L43 41L27 36L43 32Z',c.hi,c.ink)+P('M41 60Q48 55 55 60V84H41Z',c.hi,c.ink)+P('M41 66Q45 72 41 77',null,c.mid,2.4)
    +P('M16 84Q34 76 48 85Q62 76 80 84V97Q62 90 48 99Q34 90 16 97Z',c.mid,c.ink)+P('M48 85V98',null,c.ink,2)+dot(24,58,2.4,c.hi)+dot(72,56,2,c.hi)+dot(66,68,1.6,c.hi)},
  // a closed door under a thin moon
  dark:{body:'M48 4L84 34L76 88L48 108L20 88L12 34Z',art:c=>
    P('M58 16A17 17 0 1 0 66 40A14 14 0 0 1 58 16Z',c.hi,c.ink)+P('M33 96V64C33 54 40 49 48 49C56 49 63 54 63 64V96L48 103Z',c.mid,c.ink)+P('M48 51V101M35 66H61M35 82H61',null,c.ink,2)
    +dot(54,75,2.8,c.hi,c.ink,1.6)+P('M20 60L26 58M76 60L70 58M23 76L28 73M73 76L68 73',null,c.hi,2.6,'opacity=".7"')},
  // a wide grin with horns
  monsters:{body:'M20 30C14 24 10 15 13 4C22 8 29 13 33 20Q48 14 63 20C67 13 74 8 83 4C86 15 82 24 76 30C88 42 92 58 86 76C80 95 66 104 48 104C30 104 16 95 10 76C4 58 8 42 20 30Z',art:c=>
    dot(33,48,10,c.hi,c.ink)+dot(63,48,10,c.hi,c.ink)+P('M36 42V55M60 42V55',null,c.ink,5)+P('M20 66Q48 78 76 66Q74 92 48 93Q22 92 20 66Z',c.ink)
    +P('M24 69L30 80L36 72.5ZM40 73L46 85L52 73.5ZM56 73L63 81L70 69.5Z',c.hi)+P('M34 91L39 82L45 92ZM52 92L57 83L62 90Z',c.hi)+dot(48,60,2,c.ink)},
  // a lantern: the badge itself is the lantern
  keepers:{body:'M40 14A8 8 0 1 1 56 14C58 18 74 24 82 38V46L78 50L82 88V98Q48 108 14 98V88L18 50L14 46V38C22 24 38 18 40 14Z',art:c=>
    P('M22 48H74L77 90H19Z',c.deep,c.ink)+dot(48,72,20,c.hi,null)+P('M48 50C52 60 62 64 62 76C62 84 56 89 48 89C40 89 34 84 34 76C34 68 41 65 48 50Z',c.mid,c.ink)+P('M48 68C50 73 55 75 55 81C55 85 52 88 48 88C44 88 41 85 41 81C41 77 46 75 48 68Z','#fffdf0')
    +P('M22 40Q48 30 74 40',null,c.hi,2.8)+P('M30 48L28 90M66 48L68 90',null,c.ink,2.4)},
  // an open hand letting a small bird go
  openHand:{body:'M48 5C76 5 91 28 91 56C91 84 74 106 48 106C22 106 5 84 5 56C5 28 20 5 48 5Z',art:c=>
    P('M34 98C24 88 18 78 15 67C14 62 20 60 23 64L30 73L25 48C24 42 31 41 33 46L39 65L39 41C39 35 47 35 47 41L49 64L55 45C57 40 63 42 62 48L58 70C60 82 58 92 54 99Q44 103 34 98Z',c.hi,c.ink)
    +P('M36 76Q43 71 51 76',null,c.mid,2.4)+P('M58 30C63 24 68 24 71 29C74 22 80 20 85 21C82 30 78 36 69 37C64 37 60 35 58 30Z',c.hi,c.ink)+P('M50 26Q46 20 49 14M40 28Q34 24 34 17',null,c.hi,2.6,'opacity=".8"')},
  // a closed fist around a rope that still pulls to both sides
  fist:{body:'M12 14H84Q92 14 91 24L84 78Q82 88 74 92L48 107L22 92Q14 88 12 78L5 24Q4 14 12 14Z',art:c=>
    P('M-2 66Q24 56 48 57Q72 58 98 46',null,c.ink,17)+P('M0 66Q24 56 48 57Q72 58 96 46',null,c.mid,11.5)+P('M8 58L13 68M17 55L22 65M77 47L82 57M86 43L91 53',null,c.hi,2.8)
    +P('M27 50C23 38 33 32 39 37C41 30 51 29 54 36C59 31 69 35 68 44C74 44 77 50 74 56L70 71C67 82 58 87 47 86C35 85 27 78 26 68Z',c.hi,c.ink)
    +P('M39 38Q42 45 40 53M54 37Q57 44 55 52M68 45Q69 50 67 55',null,c.ink,2.4)+P('M27 57Q42 50 57 55C64 58 62 67 55 66L41 65',c.hi,c.ink)+P('M35 75Q46 81 60 75',null,c.mid,2.4)+P('M30 22L34 27M48 17V24M66 22L62 27',null,c.hi,2.8,'opacity=".75"')}
};
let n=0;
export function crest(name,colors=['#e8fbff','#5aa8c8','#143a5c'],{size,dim=false,label=''}={}){
  const k=CRESTS[name];if(!k)return '';const [hi,mid,deep]=colors,id='crest'+(n++),px=typeof size==='number'?size+'px':size;
  return `<svg class="crest${dim?' dim':''}" viewBox="-4 -4 104 120"${px?` style="width:${px};height:auto"`:''} ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} focusable="false">
<defs><linearGradient id="${id}" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset=".62" stop-color="${deep}"/><stop offset="1" stop-color="${deep}"/></linearGradient><clipPath id="${id}c"><path d="${k.body}"/></clipPath></defs>
<g stroke-linejoin="round" stroke-linecap="round"><path d="${k.body}" fill="${INK}" stroke="${INK}" stroke-width="9"/><path d="${k.body}" fill="url(#${id})" stroke="${hi}" stroke-width="3.6"/>
<g clip-path="url(#${id}c)"><path d="M-6 40Q20 -8 60 -4L30 30Q8 60 4 96Z" fill="${hi}" opacity=".16"/><path d="M4 92Q48 74 96 96V120H0Z" fill="${INK}" opacity=".3"/></g>
${k.art({hi,mid,deep,ink:INK})}</g></svg>`;
}
