// Drowned Keep only. Pigments are sRGB, in order from shadow to sun.
export const PAVING = {
  joint: '#293550', split: '#38425e', worn: '#c4d9d9', glint: '#fff2cd',
  flags: [
    ['#46547a','#64789a','#829bbb'], ['#415374','#587893','#82a9b5'],
    ['#47577a','#697d99','#94aabe'], ['#494b71','#6e7395','#999db7'],
    ['#374f6a','#4e7783','#7ea7a6'], ['#574f70','#827689','#bba6a2'],
    ['#66566a','#97806f','#cfb58f'],   // warm sandstone: the owner likes the Keep's warm and cool mix
  ],
  moss: ['#174951','#227064','#539567','#a5c978'],
  shell: ['#714c61','#df916a','#ffe2ab'],
  tide: ['#23405a','#126574','#3fb5ad','#b2fff0'],
  repeat: 13.8, tint: '#edf4f8',
};

// Sea thrift, cream and gold flowers on blue-green grass. Lower than the town meadow.
export const SEA_MEADOW = {
  verge: { main:'#137467', accent:'#82cb83' },
  root:'#083b50', tip:'#ffe6a0', shade:'#124456',
  blooms:['cream','rose','sun','cream','lilac'], flowering:.68,
  radius:[.27,.84], height:[.32,.73], bloomSize:.37,
};

export const ROCK = {
  sides: ['#142942','#214259','#3c6079','#65839a','#9eb6be','#b1c6cc'],
  cap: ['#17474f','#286a61','#458a68','#74aa72'],
  tints: ['#fff0e4','#d6ecff','#ffe2ec','#d2e8dc','#e6dcff'],
  foam: '#dcfff2', wash:'#6de4cf', ink:'#1f2642',
};

export const MASONRY = {
  // The Keep's warm rose and gold stone (owner, Dec 21), so the walls stand out from the blue floor and sea.
  slate:'#443654', limestone:'#ffcb92', ashlar:'#a66d78', brass:'#ffaf44',
  course:['#6b5480','#866283','#a37183','#b8807f','#c79388'],   // tide-dark at the foot to sunlit at the top
  face:['#8f84ad','#cfc6d2','#f6eee8','#ffefcc'],
  patina:'#247576', crest:'#52bba8',
  fronds:['#0b4852','#18756c','#3eaa79','#8bcc76','#d0e997'],
  blooms:['#f67e92','#ffb7b1','#ffe0c0'],
  shell:['#8d5c63','#de9b75','#ffe4ba','#493a56'],
  lamp:'#ffac46', spill:'#f78632', core:'#fff1a1',
};

export const RELICS = {
  oak:'#8f4435', rim:'#512c42', spokes:'#db8350', brass:'#ffbc56', brassLight:'#ffe09e',
  turquoise:'#53f4d6', aura:'#228b89', pearl:'#fff0d6', pearlShade:'#50bda9',
  shell:['#7d4168','#d76479','#ff9680','#ffe0ac'],
};
