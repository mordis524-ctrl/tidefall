// Drowned Keep only. Pigments are sRGB, in order from shadow to sun.
export const PAVING = {
  joint: '#293550', split: '#38425e', worn: '#c4d9d9', glint: '#fff2cd',
  flags: [
    ['#46547a','#64789a','#829bbb'], ['#415374','#587893','#82a9b5'],
    ['#47577a','#697d99','#94aabe'], ['#494b71','#6e7395','#999db7'],
    ['#374f6a','#4e7783','#7ea7a6'], ['#574f70','#827689','#bba6a2'],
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
  cap: ['#195455','#36856a','#73ac65','#b9d776'],
  tints: ['#fff3ed','#e4f8ff','#edf0ff'],
  foam: '#dcfff2', wash:'#6de4cf', ink:'#1f2642',
};
