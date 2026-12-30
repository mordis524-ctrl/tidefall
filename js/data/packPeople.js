// Background people made from free packs (Quaternius, CC0): who there is, and what colors they wear. Looks only. Nothing in the game uses them yet:
// they stand in pack-people-test.html until the owner has said yes. Six bodies (tools/atelier/packs/people.py), any number of color sets.
// A new villager = one more color set, no new file to download.
export const PEOPLE_FOLDER = 'assets/models/packs/people/', PEOPLE_MOVES = 'assets/models/packs/people_moves.glb';
// the order is the number in a body's second picture (tools/atelier/packs/people.py)
export const PARTS = ['skin', 'eyes', 'hair', 'shirt', 'vest', 'trousers', 'leather', 'dark', 'metal', 'cap', 'skirt', 'apron', 'brow', 'sleeves', 'rope', 'band', 'scarf', 'iris'];
const base = { eyes: '#ffffff', leather: '#a8683a', dark: '#5a3426', metal: '#c9b98f', sleeves: '#eadfc6' };
// the townsman's own colors, as he was painted
const TM = { eyes: '#ffffff', skin: '#e8b087', hair: '#60402c', brow: '#503325', iris: '#6d422e', shirt: '#eadabb', vest: '#6f8a70', trousers: '#86654c', leather: '#674430', dark: '#482511', metal: '#c08148', rope: '#b48958', apron: '#506a85', cap: '#cc9c5a', band: '#a34431', scarf: '#a94032' };
// the new townsman's colors, as he came from Meshy
const TM2 = { eyes: '#ffffff', skin: '#f0b297', hair: '#4a3427', brow: '#38271f', iris: '#5e3f35', shirt: '#e6dfd0', vest: '#56734c', trousers: '#6a5e55', leather: '#5b3b29', dark: '#4a1f1a', metal: '#b98f52', rope: '#b48958', apron: '#506a85', cap: '#cc9c5a', band: '#a34431', scarf: '#a94032' };
// the townswoman's colors, as she came from Meshy
const TW = { eyes: '#ffffff', skin: '#f3b59b', hair: '#4a3427', brow: '#38271f', iris: '#614035', shirt: '#e6dccb', vest: '#56734c', trousers: '#665a51', leather: '#5b3b29', dark: '#4a1f1a', metal: '#b98f52', skirt: '#4f6b86', apron: '#efe5cd', rope: '#dcc89a', band: '#a34431', scarf: '#a94032' };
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
  // THE TOWNSMAN (ChatGPT's sculpt, Dec 29): one body with pieces to put on. docs/PACKS.md, "The townsman". A new villager = one more line here, no new file.
  // wear: body, shirt, collar, trousers, boots are always on. Hair: windblown, crop, swept (hats only over crop). beard, longBeard, mustache. vest or not, belt or apron, strawHat, watchCap, flatCap, scarf (takes the collar's place).
  // face: how much wider, taller... than the sculpt (1 = as it is): wide, tall, jaw, chin, nose, and brow (centimeters up). size = all of him, broad = shoulders and belly. how = other ways to stand and walk than the line below.
  // mend: his sleeves are thick, so so in the crossed arms move his left arm is a little higher and the fingers of his right hand are bent (nothing goes through). curl: relaxed fingers, degrees
  townsman: { mend: { arms: { upperarm_l: [-0.0516, -0.0169, 0.0681, 0.9962], index_01_r: [0.2079, 0.0, 0.0, 0.9781], index_02_r: [0.309, 0.0, 0.0, 0.9511], index_03_r: [0.2588, 0.0, 0.0, 0.9659], middle_01_r: [0.2079, 0.0, 0.0, 0.9781], middle_02_r: [0.309, 0.0, 0.0, 0.9511], middle_03_r: [0.2588, 0.0, 0.0, 0.9659], ring_01_r: [0.2079, 0.0, 0.0, 0.9781], ring_02_r: [0.309, 0.0, 0.0, 0.9511], ring_03_r: [0.2588, 0.0, 0.0, 0.9659], pinky_01_r: [0.2079, 0.0, 0.0, 0.9781], pinky_02_r: [0.309, 0.0, 0.0, 0.9511], pinky_03_r: [0.2588, 0.0, 0.0, 0.9659] } }, curl: { stand: 1, walk: 1, stroll: 1, talk: .5 }, legs: 5, say: 'Townsman', stoop: 0, pace: .98, idle: 'stand', walk: 'walk', ready: ['body', 'shirt', 'collar', 'trousers', 'boots'], sets: [
    { ...TM, say: 'As he was sculpted', wear: ['windblown', 'vest', 'belt'] },
    { ...TM, say: 'Dockhand', skin: '#c98a62', hair: '#2f221e', brow: '#251a17', iris: '#54392a', shirt: '#d8dcd4', vest: '#3a5470', trousers: '#5a5348', leather: '#4a342a', cap: '#9c5046', wear: ['crop', 'vest', 'belt', 'watchCap', 'beard'], face: { wide: 1.05, jaw: 1.08, nose: 1.12 }, size: 1.04, broad: 1.07, how: { idle: 'arms', legs: 9, pace: .94 } },
    { ...TM, say: 'Baker', skin: '#f0b896', hair: '#94603c', brow: '#7a4a2c', iris: '#5b7f5a', shirt: '#f2ead8', vest: '#a8654a', trousers: '#6d6257', apron: '#e9dcc0', leather: '#8a5a38', wear: ['swept', 'vest', 'apron', 'mustache'], face: { wide: 1.07, tall: .97, nose: 1.1, chin: .8 }, size: .98, broad: 1.12 },
    { ...TM, say: 'Farmer', skin: '#d99a70', hair: '#c79a55', brow: '#a67c3e', iris: '#5d86a8', shirt: '#bb7663', trousers: '#4f6480', leather: '#7a5236', cap: '#e2b65c', band: '#3f6a5c', rope: '#8a6a44', wear: ['crop', 'shirtOpen', 'belt', 'strawHat'], face: { wide: .97, tall: 1.03, jaw: .94 }, size: 1.02, broad: .98 },
    { ...TM, say: 'Old fisherman', skin: '#d3946c', hair: '#e4dfd4', brow: '#d5cfc2', iris: '#6d93a5', shirt: '#e6d8b4', vest: '#8a5a34', trousers: '#46566a', leather: '#50392c', cap: '#6b5a48', scarf: '#c9902f', wear: ['crop', 'vest', 'belt', 'flatCap', 'longBeard', 'scarf'], face: { nose: 1.16, brow: -.25 }, size: .96, how: { stoop: 11, pace: .78 } },
    { ...TM, say: 'Young man', skin: '#7a4a31', hair: '#241916', brow: '#1e1513', iris: '#4a2f22', shirt: '#e8c46a', trousers: '#6f5a46', leather: '#5e3c2a', rope: '#d8bd84', wear: ['windblown', 'shirtOpen', 'belt'], face: { wide: .94, tall: .99, jaw: .92, nose: .94, brow: .2 }, size: .97, broad: .93, how: { pace: 1.1 } },
    { ...TM, say: 'Shopkeeper', skin: '#e2a47c', hair: '#6d6763', brow: '#575250', iris: '#6a5a3a', shirt: '#cfdcdc', vest: '#6a3f52', trousers: '#3f4350', leather: '#3d2c28', metal: '#e0b85a', wear: ['swept', 'vest', 'beard'], face: { wide: .96, tall: 1.03, nose: 1.05, jaw: .96 }, size: 1.01, how: { idle: 'arms', legs: 9 } },
    { ...TM, say: 'Woodcutter', skin: '#ecab84', hair: '#7c4730', brow: '#653826', iris: '#4f7a62', shirt: '#74463f', trousers: '#5b4a3a', leather: '#6b4a34', scarf: '#74845a', rope: '#a88858', wear: ['windblown', 'shirtOpen', 'belt', 'beard', 'scarf'], face: { wide: 1.06, jaw: 1.12, chin: 1.2, nose: 1.08, brow: -.15 }, size: 1.06, broad: 1.1, how: { idle: 'arms', legs: 9, pace: .92 } },
  ] },
  // THE NEW TOWNSMAN (the owner's Meshy model from his Flow picture, Dec 29; switch `newTownsmen`): docs/PACKS.md, "The new townsman". Same bones and moves, Nell's paint (`cast`).
  // wear: hair, hairFlip (parted on the other side), hairBack (combed back), hairShort, or none under a hat (his skull has short hair painted on). beard, longBeard, mustache. strawHat, watchCap, flatCap, scarf, apron. The vest is part of him: another color, never off.
  townsman2: { cast: true, curl: { stand: .35, walk: .35, stroll: .35 }, legs: 5, say: 'Townsman', stoop: 0, pace: .98, idle: 'stand', walk: 'walk', ready: ['body', 'eyes', 'brows', 'lids', 'inside', 'holes', 'buttons', 'arms', 'sleeves', 'boots', 'belt'], sets: [
    { ...TM2, say: 'As he was modeled', wear: ['hair'] },
    { ...TM2, say: 'Dockhand', skin: '#c98358', hair: '#2e211d', brow: '#221815', iris: '#4a3328', shirt: '#d5d9d6', vest: '#2f4766', trousers: '#5c5348', leather: '#4a3226', cap: '#a5493d', wear: ['watchCap', 'beard'], face: { wide: 1.03, jaw: 1.06, nose: 1.10 }, size: 1.02, broad: 1.06, how: { idle: 'arms', legs: 8, pace: .94 } },
    { ...TM2, say: 'Baker', skin: '#efa684', hair: '#a4552f', brow: '#7c3f24', iris: '#4f7a5c', shirt: '#f3ead6', vest: '#a9673f', trousers: '#6e6459', leather: '#7a5032', apron: '#efe5cd', wear: ['hairBack', 'mustache', 'apron'], face: { wide: 1.05, tall: .98, nose: 1.06, chin: .8 }, size: .98, broad: 1.09 },
    { ...TM2, say: 'Farmer', skin: '#de9468', hair: '#d9ad62', brow: '#ab7f3e', iris: '#4f86ad', shirt: '#d98a72', vest: '#7b6a3c', trousers: '#4c6484', leather: '#754c30', cap: '#ecc26a', band: '#3f6f62', wear: ['strawHat'], face: { wide: .97, tall: 1.02, jaw: .95 }, size: 1, broad: .97, how: { pace: 1.05 } },
    { ...TM2, say: 'Shopkeeper', skin: '#e59f7b', hair: '#918a86', brow: '#6b6460', iris: '#6a5a3a', shirt: '#dfe6e6', vest: '#6b3c57', trousers: '#41454f', leather: '#3b2a26', metal: '#e3bd5e', wear: ['hairFlip', 'beard'], face: { wide: .97, tall: 1.03, nose: 1.05 }, size: 1.01, how: { legs: 6, pace: .92 } },
  ] },
  // THE TOWNSWOMAN (the owner's Meshy model from his Flow picture, Dec 29; switch `newTownswomen`): docs/PACKS.md, "The townswoman". Same bones and moves, Nell's paint. A new villager = one more line here, no new file.
  // wear: one hair (hair = low bun, hairLoose, hairBraid, hairHigh). shirtIn, or vest with laces. pants, or skirt with stockings. belt, or apron (it has a band of its own), bib only with apron. shawl over shirtIn.
  // With skirt and belt give `trousers` the color of the skirt: the little loops on the belt are painted with it.
  townswoman: { cast: true, curl: { stand: .35, walk: .35, stroll: .35 }, legs: 5, say: 'Townswoman', stoop: 0, pace: 1, idle: 'stand', walk: 'stroll', ready: ['body', 'eyes', 'brows', 'lids', 'inside', 'arms', 'boots'], sets: [
    { ...TW, say: 'As she was modeled', wear: ['hair', 'shirtIn', 'pants', 'belt'] },
    { ...TW, say: 'Market seller', skin: '#f2b196', hair: '#7a4430', brow: '#5a3022', iris: '#4f7a5c', shirt: '#f1e6d0', vest: '#3f6b66', trousers: '#4a3a34', skirt: '#a5714a', apron: '#e9dfc8', leather: '#6b4630', rope: '#e6d3a0', wear: ['hairLoose', 'vest', 'laces', 'skirt', 'stockings', 'apron'], face: { wide: .99, nose: .95 }, size: .99, how: { pace: 1.04 } },
    { ...TW, say: 'Net mender', skin: '#c98358', hair: '#2b1f1c', brow: '#201714', iris: '#4a3328', shirt: '#cfdde0', vest: '#8a5136', trousers: '#46586c', leather: '#4a3226', band: '#d6a243', wear: ['hairBraid', 'vest', 'laces', 'pants', 'belt'], face: { wide: 1.02, jaw: 1.05, nose: 1.05 }, size: 1.02, broad: 1.02, how: { walk: 'walk', pace: .98 } },
    { ...TW, say: 'Baker', skin: '#8a5438', hair: '#2a1c18', brow: '#1f1412', iris: '#4a2f22', shirt: '#f0dcb4', trousers: '#4a3236', skirt: '#9c4650', apron: '#f2ead6', leather: '#5a3828', wear: ['hairHigh', 'shirtIn', 'skirt', 'stockings', 'apron', 'bib'], face: { wide: 1.04, tall: .98, chin: .9 }, size: .98, broad: 1.07 },
    { ...TW, say: 'Older woman', skin: '#e3a688', hair: '#b7b1ad', brow: '#8d8681', iris: '#6a88a0', shirt: '#e2dccb', trousers: '#4c5470', skirt: '#4c5470', leather: '#4a3630', scarf: '#775a70', wear: ['hair', 'shirtIn', 'skirt', 'stockings', 'belt', 'shawl'], face: { wide: 1.02, tall: 1.03, jaw: 1.05, nose: 1.12, chin: 1.2 }, size: .955, broad: 1.03, how: { stoop: 11, pace: .82 } },
  ] },
};
