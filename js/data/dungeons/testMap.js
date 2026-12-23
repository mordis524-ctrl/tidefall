// A small map to try the map code alone (?play&zone=drownedKeep&map=test): a start, a locked room, a crossing with a shortcut, the end.
export const TEST_MAP = {
  id: 'drownedKeep', name: 'Test map', gates: 'keep', pathWidth: 5, test: true,
  places: [
    { id: 'start', name: 'Start', type: 'calm', at: [0, 40], r: [8, 8], y: 0, level: 1 },
    { id: 'fight', name: 'Locked room', type: 'fight', at: [24, 26], r: [9, 8], y: 0, level: 1, lock: true, waves: [[{ count: 3, mix: { sailor: 1 } }]] },
    { id: 'cross', name: 'Crossing', type: 'rest', at: [0, 10], r: [9, 8], y: .7, level: 1, groups: [{ at: [3, 0], count: 2, mix: { skeleton: 1 }, job: 'camp' }] },
    { id: 'end', name: 'End', type: 'treasure', at: [0, -16], r: [8, 8], y: 0, level: 1, chest: [0, -2], loot: { gold: [10, 20], coins: 4, potions: 1 } },
  ],
  paths: [
    { id: 'a', from: 'start', to: 'fight', pts: [[4, 37], [18, 29]], gate: .5 },
    { id: 'b', from: 'fight', to: 'cross', pts: [[18, 22], [5, 13]], gate: .5, opens: 'fight' },
    { id: 'c', from: 'cross', to: 'end', pts: [[0, 5], [0, -11]], gate: .5, opens: 'cross' },
    { id: 'short', from: 'cross', to: 'start', pts: [[-3, 15], [-3, 35]], gate: .3, opens: 'far', keep: true },
  ],
  say: { far: 'It opens from the other side.', fell: 'Back to the door of this room.' },
};
