// Each building's unlocks follow TOWN_TIERS in order. Costs are incremental.
export const TOWN_TIERS=[
  {name:'Stall',cost:{timber:2,prism:0}},
  {name:'Cottage',cost:{timber:4,prism:2}},
  {name:'Landmark',cost:{timber:6,prism:3}}
];
export const TOWN_EARN={
  firstEncounter:{timber:2,prism:1},boss:{timber:2,prism:1},orchardClear:{timber:1,prism:1}
};
export const BUILDINGS={
  gate:{name:'Gate',service:'select unlocked zones',tiers:[
    "pin a favorite destination",
    "preview named loot",
    "crystal arch projects a selected zone diorama"]},
  sanctuary:{name:'Sanctuary',service:'hatch, equip, evolve and play',tiers:[
    "add a swing for catch",
    "show three resting pets",
    "giant hollow apple hosts a pet parade"]},
  wishTree:{name:'Wish Tree',service:'draw and exchange',tiers:[
    "hang last reward lantern",
    "save banner favorites",
    "glass fruit canopy plays a custom reveal tune"]},
  hall:{name:'Hall',service:'inspect clear records',tiers:[
    "mount one boss trophy",
    "arrange three display cases",
    "clock tower replays the party victory pose"]},
  atelier:{name:'Atelier',service:'transmog and dye',tiers:[
    "save a second outfit",
    "add daylight mirror",
    "rotating stage shows five saved looks"]},
  forge:{name:'Forge',service:'inspect and salvage spare gear for gold',tiers:[
    "pin protected items",
    "preview batch salvage",
    "phoenix chimney unlocks ember weapon finish"]},
  garden:{name:'Garden',service:'pick free pet snacks',tiers:[
    "plant a dye flower",
    "blend two earned shades into a banner gradient",
    "butterfly dome unlocks floral pet wreath"]},
  kitchen:{name:'Kitchen',service:'host a free group toast',tiers:[
    "customize picnic cloth",
    "bake pet biscuits with a new happy pose",
    "cake pavilion hosts party portraits"]},
  printshop:{name:'Printshop',service:'paint banners',tiers:[
    "unlock stars stencil",
    "stamp a shoulder patch",
    "windmill flies the host's design over the square"]},
};
