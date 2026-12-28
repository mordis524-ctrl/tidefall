// Background people made from free packs (Quaternius, CC0): who there is, and what colors they wear. Looks only. Nothing in the game uses them yet:
// they stand in pack-people-test.html until the owner has said yes. Six bodies (tools/atelier/packs/people.py), any number of color sets.
// A new villager = one more color set, no new file to download.
export const PEOPLE_FOLDER = 'assets/models/packs/people/', PEOPLE_MOVES = 'assets/models/packs/people_moves.glb';
// the order is the number in a body's second picture (tools/atelier/packs/people.py)
export const PARTS = ['skin', 'eyes', 'hair', 'shirt', 'vest', 'trousers', 'leather', 'dark', 'metal', 'cap', 'skirt', 'apron', 'brow', 'sleeves'];
const base = { eyes: '#ffffff', leather: '#a8683a', dark: '#5a3426', metal: '#c9b98f', sleeves: '#eadfc6' };
// legs = how much closer together he puts his feet when he stands (degrees)
// stoop = how far he bends forward (degrees), pace = how quickly he moves, idle = how he stands
export const PACK_PEOPLE = {
  oldman: { legs: 6, say: 'Old man', stoop: 13, pace: .78, idle: 'stand', walk: 'walk', sets: [
    { ...base, skin: '#d99a72', hair: '#e8e4da', brow: '#d8d2c4', shirt: '#e6d8b4', trousers: '#41597a', cap: '#b5473c' },
    { ...base, skin: '#b87a52', hair: '#cfcac2', brow: '#bdb7ae', shirt: '#7fa08e', trousers: '#6b4a3a', cap: '#2f5a72' },
    { ...base, skin: '#e0a582', hair: '#f0ece2', brow: '#e2dccf', shirt: '#c98f4a', trousers: '#4b4a5e', cap: '#5b7a4a' },
    { ...base, skin: '#c88a64', hair: '#dcd6c8', brow: '#cbc4b4', shirt: '#8fb0b8', trousers: '#5a4a3e', cap: '#c98a35' }] },
  oldwoman: { legs: 7, say: 'Old woman', stoop: 17, pace: .72, idle: 'stand', walk: 'stroll', sets: [
    { ...base, skin: '#dc9f7b', hair: '#b5b0ae', brow: '#a8a29c', shirt: '#ead9bd', vest: '#6a4460', trousers: '#4a3a52', cap: '#c2574f', skirt: '#4f6b86' },
    { ...base, skin: '#8f5b3d', hair: '#a5a09c', brow: '#a9a39c', shirt: '#e2c58c', vest: '#3e5f5a', trousers: '#3e3a4a', cap: '#d8a24a', skirt: '#7a3f4c' },
    { ...base, skin: '#e3aa86', hair: '#c2bdb6', brow: '#b3aca4', shirt: '#dfe0d2', vest: '#7a5a3a', trousers: '#4a4a4a', cap: '#5f7f9c', skirt: '#6d6a3e' },
    { ...base, skin: '#d2946e', hair: '#8f8a8c', brow: '#858084', shirt: '#cfd6da', vest: '#3a4a63', trousers: '#3b3a48', cap: '#46587a', skirt: '#39435c' }] },
  youngwoman: { legs: 6, say: 'Young woman', stoop: 0, pace: 1.04, idle: 'stand', walk: 'stroll', sets: [
    { ...base, skin: '#eeb18c', hair: '#c2562c', brow: '#8f3f22', shirt: '#f2e6cb', vest: '#2f7f7a', trousers: '#6a4a38', skirt: '#d98a4a' },
    { ...base, skin: '#7c4a30', hair: '#33211d', brow: '#2a1a17', shirt: '#f0d9a0', vest: '#a8433f', trousers: '#4a3a36', skirt: '#e3c07a' },
    { ...base, skin: '#f0ba98', hair: '#e3b65c', brow: '#a97d38', shirt: '#dfe9e6', vest: '#5a4a7e', trousers: '#4d4456', skirt: '#7fa3b8' },
    { ...base, skin: '#c98a62', hair: '#4a2c22', brow: '#38211a', shirt: '#f4ead2', vest: '#c9654f', trousers: '#4e4448', skirt: '#66804d' }] },
  youngman: { legs: 7, say: 'Young man', stoop: 0, pace: 1.1, idle: 'stand', walk: 'walk', sets: [
    { ...base, skin: '#e6a67e', hair: '#6b3d22', brow: '#4f2c1a', shirt: '#eee4cf', vest: '#8a5a3a', trousers: '#8a6a44' },
    { ...base, skin: '#6d402a', hair: '#241815', brow: '#1f1512', shirt: '#e8c46a', vest: '#5a3a2a', trousers: '#37546a' },
    { ...base, skin: '#f0b792', hair: '#d9a24a', brow: '#9c7230', shirt: '#cfe0d8', vest: '#5f4a3a', trousers: '#7c3f3a' },
    { ...base, skin: '#c78a64', hair: '#2f2320', brow: '#261b18', shirt: '#d9dfd0', vest: '#3f6d74', trousers: '#5b5148' }] },
  woman: { legs: 8, say: 'Woman, middle-aged', stoop: 3, pace: .95, idle: 'arms', walk: 'walk', sets: [
    { ...base, skin: '#9a6040', hair: '#3a2420', brow: '#2f1d1a', shirt: '#e0a03c', vest: '#a35a34', trousers: '#5a4034', skirt: '#8c3f45', apron: '#efe6d2' },
    { ...base, skin: '#e8ac88', hair: '#8a4a2a', brow: '#6d3a22', shirt: '#6f9a86', vest: '#4a6a5a', trousers: '#4a4038', skirt: '#4a5f8a', apron: '#e6d7b2' },
    { ...base, skin: '#c98a62', hair: '#57504e', brow: '#453f3d', shirt: '#c9645a', vest: '#7a3a3a', trousers: '#3f3a44', skirt: '#a88a5a', apron: '#dfe3da' },
    { ...base, skin: '#f0b792', hair: '#d9a24a', brow: '#a97d38', shirt: '#f0e2c4', vest: '#4d7f86', trousers: '#4e4448', skirt: '#c9654f', apron: '#f4ead2' }] },
  man: { legs: 8, say: 'Man, middle-aged', stoop: 2, pace: .94, idle: 'arms', walk: 'walk', sets: [
    { ...base, skin: '#7e4c33', hair: '#2a1c1a', brow: '#241816', shirt: '#2f7d86', vest: '#8a5030', trousers: '#c9b088' },
    { ...base, skin: '#dd9c74', hair: '#a5562c', brow: '#7c4022', shirt: '#b8503f', vest: '#6a4430', trousers: '#4c5a6a' },
    { ...base, skin: '#c78a64', hair: '#5b5450', brow: '#48423f', shirt: '#7d8a4a', vest: '#5a4a3a', trousers: '#7a5c44' },
    { ...base, skin: '#e6a67e', hair: '#3b2a22', brow: '#2f211b', shirt: '#e8dcc0', vest: '#46587a', trousers: '#5a4a3e' },
    { ...base, skin: '#7fa6a0', hair: '#2c4a44', brow: '#2c4a44', shirt: '#8fa39a', vest: '#3f5a5a', trousers: '#37504f', leather: '#5a6a5a', dark: '#2f4544', metal: '#8fa89a', sleeves: '#9fb0a6' } /* drowned */] },
};
