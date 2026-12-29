// Where tools/speed/hitches.mjs walks. [name, x, z, what to do there]   fight = stand in it, use everything, then beat them one after another
export const WALKS = {
  bellwake: [['landing camp', -5, 86, 'fight'], ['mill camp', 61, 70, 'fight'], ['Mistralune', 41, 52, 'fight'], ['Threewinds bell', 0, 3], ['south camp', 3, -19, 'fight'], ['Brasscap', -62, 1, 'fight'],
    ['frost door', -67, -57], ['titan camp', -47, -71, 'fight'], ['High Roost', 0, -75], ['castle side', 88, -20], ['bell again', 0, 3]],
  demo: [['Marlow', 3, 98], ['chairs', -5, 86, 'fight'], ['the Knocker', 14, 80], ['the fire', 86, 55, 'fight'], ['hill foot', 40, 98], ['hill top', 71, 102], ['the edge', 71.5, 99.5], ['sunken bell', 74, -10], ['wedding', -57, 24, 'fight'], ['the fall', -106, 15], ['the lake', 76, 203], ['village', -40, 48], ['Harlan', 4, 40], ['Threewinds', 0, 3]],
  vesper: [['south of his gate', 60, -40], ['his gate', 64, -50], ['his circle', 64, -60, 'fight'], ['the door', 64, -66], ['away', 50, -36]],
  events: [['the bell', 0, 3], ['the bell again', 2, 2, 'fight'], ['still there', -1, 3, 'fight']],
  bloomland: [['balcony', -8, 104], ['ribbons', -20, 74], ['blowballs', -34, 60, 'fight'], ['brook', -9, 20], ['mill foot', 6, -8], ['haystack', 58, -58, 'fight'], ['falls', 58, -20], ['shelves', 96, 40, 'fight'], ['top shelf', 158, -14, 'fight'], ['knoll', -92, -58], ['hollow', -139, 8], ['puffwoods', -120, 26]],
  homeIsland: [['door', 2.5, 4], ['top', 2.6, -8.6], ['hill way', 16, 17], ['lookout', -36, -35], ['beach', 10, 52], ['cove', -50, -4, 'fight'], ['pool', 47, 27], ['raft', 31, -51], ['far end', 106, 25, 'fight']],
  hoist: [['market', 1, 2.5], ['tavern door', -13.6, 2.6], ['tavern', -15.4, -1], ['quay', -6, 16], ['store', 5.4, 12], ['forge', -17, 28], ['yard', -13, 39], ['upper street', -6, -16], ['wheel', 38, 24], ['the street', 47, 23]],          // HOIST
  newBellwake: [['pier road', 30, 184], ['beach end', -20, 164], ['first bend', -42, 116, 'fight'], ['meadow', 20, 90, 'fight'], ['road east', 72, 66], ['up the hill', 94, 6], ['bridge road', 60, -8], ['high road', 22, -30, 'fight'], ['west road', -50, -57], ['waterfall', -78, -72], ['back', -50, -57]],          // the owner's walk of Dec 28: from the pier up the road, on to the waterfall
  redmoon: [['up the bay', 20, 90], ['first streets', 0, 60], ['middle', 0, 20], ['upper city', 0, -40]],
};
