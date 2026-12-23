// THE ROW OF BUFFS AND STATUS EFFECTS: colors and small numbers (sizes and places are in css/statusRow.css, drawing in js/hud/statusRow.js).
export const STATUS_ROW = {
  most: 8,          // more than this and the least important ones fold into "+3"
  every: .08,       // seconds between two looks at the clock
  blink: 2,         // seconds before the end when it starts to blink
  goldFrom: 94,     // good ones this important wear gold instead of sea green (weight in js/data/statuses.js)
  ink: '#07122e', gold: '#ffd970', rest: '#6f93b5',
  good: { rim: '#9dfff0', empty: '#12445c', glass: ['#14566e', '#0a2347'] },
  bad: { rim: '#ff5468', empty: '#5b1531', glass: ['#7a1f45', '#340a2c'] },
};
