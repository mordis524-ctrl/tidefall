// Percentages. Select the first matching row, in descending guarantee order.
// Reset each satisfied minimum independently. Bundles resolve one draw at a time.
export const SUMMONS={
  currency:'Starseed',cost:1,expires:false,
  earn:{firstEncounter:1,boss:2,firstClearBonus:3,orchardInsteadOfEncounterAndBoss:1},
  pityScope:'account',shareAcrossBanners:true,
  odds:[
    {minimum:'legendary',misses:29,weights:{common:0,rare:0,epic:0,legendary:100}},
    {minimum:'epic',misses:9,weights:{common:0,rare:0,epic:97,legendary:3}},
    {minimum:'rare',misses:4,weights:{common:0,rare:85,epic:12,legendary:3}},
    {minimum:'common',misses:0,weights:{common:55,rare:30,epic:12,legendary:3}}
  ],
  category:{pet:40,cosmetic:35,dye:25},
  withoutEligiblePet:{pet:0,cosmetic:55,dye:45},
  petPool:'allAccessible',nativeWeight:2,visitorWeight:1,
  exchangeCurrency:'Petals',
  duplicate:{common:2,rare:4,epic:8,legendary:16},
  exchange:{common:4,rare:8,epic:16,legendary:24},fireworks:2
};

// Match PETS.zone for native weighting and cosmetics.js banner keys for art pools.
export const BANNERS={
  orchard:{name:'Orchard',zone:'Sunapple Vale',unlock:'start'},
  keep:{name:'Last Lantern',zone:'Drowned Keep',unlock:'firstEntry'},
  ice:{name:'Snowbell',zone:'Ice Caverns',unlock:'firstEntry'},
  gloam:{name:'Night Gardener',zone:'Gloam Caves',unlock:'firstEntry'},
  parade:{name:'Lantern Parade',zone:null,unlock:'festival',archive:true}
};
