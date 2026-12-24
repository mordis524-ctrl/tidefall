// THE WINGED ONE (a test, no name and no place yet): every number and color of her. Body js/boss/seraph/body.js, cloak js/boss/seraph/cloak.js, how she was made tools/atelier/seraph/README.md.
export const SERAPH = {
  id: 'seraph', name: 'The Winged One',
  // colors run from the darkest place to the lightest. The pictures only say how light a place is, so one line here repaints her
  colors: {
    armor: ['#0a0d2c', '#14285c', '#2a5f98', '#a9e2ee'],
    gold: ['#3a1624', '#8a4a24', '#e0a848', '#fff0b8'],
    feather: [['#0a0a30', '#1c1c66', '#4a4ab8'], ['#1a1050', '#3b2496', '#7f62e0'], ['#4c1470', '#a832a4', '#f084cc'], ['#a02a70', '#ff6a9c', '#ffd2c0']],   // from the arm out to the tips: dark, middle, light
    cloth: ['#0d0826', '#2a1656', '#5c3a9c', '#c05aa8'], hem: '#ff6a9c',
    glow: '#ff4f94', white: '#ffe6d8', rim: '#86a8ff', sky: ['#1a1c52', '#5a62c0', '#5a1f58'],
  },
  cloak: { wind: [0, .4, -2.2] },
};
