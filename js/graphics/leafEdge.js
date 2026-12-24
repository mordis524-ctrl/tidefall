// LOOKS: soft edges for everything cut out of a picture (petals, leaves, grass). Works with the smooth edges of js/graphics/post.js; without them
// (Low graphics) the picture is as it was. Call it when the material is made, before it is first drawn.
import {NEW} from '../data/newLooks.js';
export const leafEdge=m=>{if(NEW.smoothEdges)m.alphaToCoverage=true;return m;};
