// The pieces of the Ember Depths' map: plain floors and shapes, today's light and drifting embers. The old zone's art comes back with job 18.
export const emberPieces = layout => [{ type: 'mapLight', kind: 'ember' }, { type: 'motes', count: 180, color: [3, .74, .16] }, { type: 'mapFloor', layout, look: 'ember' }, { type: 'emberMapProps', layout }];
