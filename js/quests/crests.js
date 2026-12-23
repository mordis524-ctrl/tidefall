// CRESTS: the drawn coat of arms of every guild and faction. Colors come from the data (js/data/guilds.js, js/data/factions.js: [bright, middle, deep]).
//   crest('keepers', colors, {size, dim})  -> an <svg> string. Every guild has its own outline, so it reads small too.
// Drawn on 96 x 112. body = the outline of the badge, art(c) = what is on it: c.hi bright, c.mid, c.deep, c.ink.
const INK='#07122e';
const P=(d,fill,stroke,w=2.4,more='')=>`<path d="${d}" fill="${fill||'none'}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''} ${more}/>`;
const dot=(x,y,r,f,s,w=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;
// A strip of bandage: ink edge, cloth, and the little lines of the weave.
const band=(d,c,w,weave)=>P(d,null,c.ink,w+5)+P(d,null,c.hi,w)+P(d,null,c.mid,w*.16,`stroke-dasharray="1 ${weave||7}" opacity=".9"`);
export const CRESTS={
  // The Ninth Count: a nine made of bandage, on a shield with a dent in it
  fighters:{body:'M10 16C24 18 38 14 48 6C58 14 72 18 86 16C89 52 82 84 48 106C14 84 7 52 10 16Z',art:c=>
    band('M64 44C64 58 34 58 33 42C32 25 63 24 64 44C65 60 60 74 46 86',c,12.5)+P('M41 80L33 84M43 89L38 95',null,c.ink,8.5)+P('M41 80L33 84M43 89L38 95',null,c.hi,4.2)+P('M59 30L67 39M33 50L42 56M60 64L70 66',null,c.mid,2.6)
    +P('M19 34L26 39L22 46M77 32L71 37',null,c.hi,2.6,'opacity=".7"')},
  // The Unmissed: a coat button with one hole where there should be more
  thieves:{body:'M48 8C76 8 90 30 90 55C90 81 74 103 48 103C22 103 6 81 6 55C6 30 20 8 48 8Z',art:c=>
    dot(48,56,31,c.ink)+dot(48,55,28,c.hi)+dot(48,55,20.5,c.mid,c.ink)+P('M31 48A19 19 0 0 1 58 38',null,c.hi,3,'opacity=".9"')+dot(54,59,6.2,c.ink)
    +P('M54 59C62 72 70 70 74 80C77 88 69 93 63 88',null,c.ink,6)+P('M54 59C62 72 70 70 74 80C77 88 69 93 63 88',null,c.hi,2.8)+P('M24 27L29 33M48 15V22M72 27L67 33',null,c.hi,2.8,'opacity=".7"')},
  // The Evening Class: a school desk by a tall window, one candle still burning
  mages:{body:'M12 104V46C12 26 28 14 48 4C68 14 84 26 84 46V104Q48 112 12 104Z',art:c=>
    P('M48 16C52 24 58 28 58 36C58 42 54 46 48 46C42 46 38 42 38 36C38 30 44 26 48 16Z',c.hi,c.ink)+P('M48 30C50 34 52 35 52 39C52 42 50 43.5 48 43.5C46 43.5 44 42 44 39C44 36 47 34 48 30Z',c.mid)+P('M43 47H53V63H43Z',c.hi,c.ink)+P('M43 51Q46 55 43 58',null,c.mid,2)
    +P('M20 63H76L82 76H14Z',c.mid,c.ink)+P('M14 76H82V82H14Z',c.hi,c.ink)+P('M24 82L20 102M72 82L76 102',null,c.ink,8)+P('M24 82L20 101M72 82L76 101',null,c.mid,3.6)+P('M58 67L68 70L65 73L56 70Z',c.hi,c.ink,1.8)
    +dot(26,46,2.2,c.hi)+dot(71,42,2.6,c.hi)+dot(66,26,1.6,c.hi)+dot(30,30,1.6,c.hi)},
  // Local 13: a claw that holds a mug, inside something with horns
  monsters:{body:'M20 30C14 24 10 15 13 4C22 8 29 13 33 20Q48 14 63 20C67 13 74 8 83 4C86 15 82 24 76 30C88 42 92 58 86 76C80 95 66 104 48 104C30 104 16 95 10 76C4 58 8 42 20 30Z',art:c=>
    P('M34 42H62V74Q48 80 34 74Z',c.hi,c.ink)+P('M62 47C76 46 76 68 62 67',null,c.ink,8.5)+P('M62 47C76 46 76 68 62 67',null,c.hi,4)+P('M34 42Q48 47 62 42',null,c.ink,2.2)
    +P('M40 34Q36 28 41 23M50 34Q46 27 52 21',null,c.hi,2.8,'opacity=".85"')
    +P('M14 88C12 70 18 58 30 54C40 52 45 56 45 61C40 60 35 62 33 65C40 63 47 66 48 71C42 71 36 73 34 77C40 80 38 90 30 94Z',c.mid,c.ink)+P('M20 82C20 72 23 65 29 61',null,c.hi,2.4,'opacity=".8"')+P('M54 58L60 54M54 65L59 63',null,c.mid,2.4)},
  // The Kindly Dark: a candle that has just gone out, its smoke curling into a sleeping face
  dark:{body:'M48 4L84 34L76 88L48 108L20 88L12 34Z',art:c=>
    P('M40 66Q48 61 56 66V97L48 102L40 97Z',c.hi,c.ink)+P('M40 72Q45 78 41 85',null,c.mid,2.4)+P('M48 64V57',null,c.ink,3.4)+dot(48,56.5,2.4,c.mid)
    +P('M48 52C40 46 57 41 49 34C41 27 58 25 60 18',null,c.ink,8)+P('M48 52C40 46 57 41 49 34C41 27 58 25 60 18',null,c.hi,3.8)
    +P('M24 46Q29 51 34 46M62 46Q67 51 72 46',null,c.hi,3)+P('M27 74L32 72M69 74L64 72M30 84L34 81M66 84L62 81',null,c.hi,2.4,'opacity=".55"')},
  // Good as New: a cup with a crack that nobody hides, mended in bright metal
  keepers:{body:'M14 14Q48 4 82 14Q92 20 90 34L84 82Q80 94 68 99Q48 107 28 99Q16 94 12 82L6 34Q4 20 14 14Z',art:c=>
    P('M62 42C80 38 82 66 62 66',null,c.ink,10)+P('M62 42C80 38 82 66 62 66',null,c.hi,5)+P('M22 34H66C67 58 62 76 44 78C26 76 21 58 22 34Z',c.hi,c.ink)+P('M22 34Q44 42 66 34',null,c.ink,2.2)
    +P('M50 37L43 47L52 55L42 64L46 77',null,c.ink,6)+P('M50 37L43 47L52 55L42 64L46 77',null,'#e8791f',3)+P('M40 50L48 46M46 60L54 56M39 68L47 66',null,c.ink,2.2)
    +P('M24 84H66L60 90H30Z',c.mid,c.ink)+P('M34 27Q30 22 35 17M46 26Q42 20 48 14',null,c.hi,2.8,'opacity=".8"')},
  // The Slack: an open hand, and the rope sliding out of it
  slack:{body:'M48 5C76 5 91 28 91 56C91 84 74 106 48 106C22 106 5 84 5 56C5 28 20 5 48 5Z',art:c=>
    P('M-4 40C12 30 20 52 34 58C52 66 60 74 62 84C64 96 78 92 100 78',null,c.ink,14)+P('M34 98C24 88 18 78 15 67C14 62 20 60 23 64L30 73L25 44C24 38 31 37 33 42L39 63L39 35C39 29 47 29 47 35L49 62L55 39C57 34 63 36 62 42L58 70C60 82 58 92 54 99Q44 103 34 98Z',c.hi,c.ink)
    +P('M-4 40C12 30 20 52 34 58C46 63 56 70 60 78C64 92 78 92 100 78',null,c.ink,13)+P('M-4 40C12 30 20 52 34 58C46 63 56 70 60 78C64 92 78 92 100 78',null,'#d8574c',8)+P('M4 33L7 41M17 40L13 48M27 48L23 56M39 55L36 64M51 62L46 70M61 72L54 77M69 82L66 90M83 82L85 90',null,'#ffd9c4',2.2)
    +P('M72 26L76 20M80 34L86 31M64 22L64 15',null,c.hi,2.8,'opacity=".75"')},
  // The Grip: a closed fist around a rope that still pulls
  grip:{body:'M12 14H84Q92 14 91 24L84 78Q82 88 74 92L48 107L22 92Q14 88 12 78L5 24Q4 14 12 14Z',art:c=>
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
