// The pieces of the Ice Caverns' map: plain floors and shapes, today's cold light and snowfall. The old zone's art comes back with job 18.
export const icePieces = layout => [{ type: 'mapLight', kind: 'ice' }, { type: 'snowfall', count: 700 }, { type: 'mapFloor', layout, look: 'ice' }, { type: 'iceMapProps', layout }];
