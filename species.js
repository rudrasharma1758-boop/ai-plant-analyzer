// AI Plant Analyzer: species records. Each id equals a trained class name.
// Verify details against Kew POWO / a regional flora before the final report.
const SPECIES = [
  {
    id: "daisy", group: "Flower", hazard: false,
    name: "Daisy", scientific: "Bellis perennis / Asteraceae (family)",
    features: "Flower head with a yellow centre and white ray petals; low rosette of leaves.",
    habitat: "Lawns, meadows, roadsides.",
    season: "Spring to autumn.",
    notes: "Many species in the daisy family look alike.",
    caution: "Do not use any wild plant for food or medicine based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "dandelion", group: "Flower", hazard: false,
    name: "Dandelion", scientific: "Taraxacum officinale",
    features: "Bright yellow flower head that turns into a round white seed puff; toothed leaves in a rosette.",
    habitat: "Lawns, fields, roadsides, disturbed ground.",
    season: "Spring to autumn.",
    notes: "Several look-alike yellow-flowered weeds exist.",
    caution: "Confirm identity before any use; do not rely on this app for food or health claims.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "roses", group: "Flower", hazard: false,
    name: "Rose", scientific: "Rosa spp.",
    features: "Layered petals, prickly stems, compound toothed leaves.",
    habitat: "Gardens, hedgerows, scrub.",
    season: "Late spring to autumn.",
    notes: "Thousands of cultivars; wild and garden roses differ.",
    caution: "Thorns can cause injury. Do not use any plant for food or medicine based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "sunflowers", group: "Flower", hazard: false,
    name: "Sunflower", scientific: "Helianthus annuus",
    features: "Very large flower head with yellow rays and a dark central disc; tall rough stem.",
    habitat: "Open sunny fields; widely cultivated.",
    season: "Summer to early autumn.",
    notes: "Grown for seeds and oil; heads track the sun when young.",
    caution: "Confirm identity before any use; do not rely on this app for health claims.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "tulips", group: "Flower", hazard: false,
    name: "Tulip", scientific: "Tulipa spp.",
    features: "Cup-shaped flower on a single stem, with broad strap-like leaves.",
    habitat: "Gardens and cultivated beds.",
    season: "Spring.",
    notes: "Mostly cultivated; many colours and hybrids.",
    caution: "Bulbs and plant parts can be toxic if eaten. Do not eat.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "strawberry", group: "Fruit", hazard: false,
    name: "Strawberry (Fragaria)", scientific: "Fragaria spp.",
    features: "Red fruit with seeds on the surface; trifoliate toothed leaves; runners.",
    habitat: "Meadows, woodland edges, gardens.",
    season: "Late spring to summer (temperate regions).",
    notes: "Mock strawberry (Potentilla/Duchesnea) looks similar but fruits are bland and held upright.",
    caution: "Confirm identity before eating any wild fruit; wash well.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "fig", group: "Fruit", hazard: false,
    name: "Fig", scientific: "Ficus carica",
    features: "Pear-shaped fruit; large lobed leaves; milky sap.",
    habitat: "Warm, dry, sunny areas; cultivated and naturalised.",
    season: "Summer to autumn.",
    notes: "Many other Ficus species have fruit that look alike.",
    caution: "The milky sap can irritate skin. Confirm species before eating.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "pomegranate", group: "Fruit", hazard: false,
    name: "Pomegranate", scientific: "Punica granatum",
    features: "Round fruit with a leathery skin and a crown; many juicy seeds inside.",
    habitat: "Warm, dry climates; cultivated and naturalised.",
    season: "Autumn.",
    notes: "Widely cultivated.",
    caution: "Confirm identity; do not rely on this app for any health claim.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "rose_hip", group: "Fruit", hazard: false,
    name: "Rose hip", scientific: "Rosa spp.",
    features: "Red to orange fleshy fruit left after a rose flower; often with a small crown.",
    habitat: "Hedgerows, scrub, gardens.",
    season: "Late summer to winter.",
    notes: "Fruit of wild and garden roses.",
    caution: "Fine hairs around the seeds can irritate. Confirm identity before any use.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "acorn", group: "Fruit / seed", hazard: false,
    name: "Acorn (oak nut)", scientific: "Quercus spp.",
    features: "Nut with a scaly cap (cupule), produced by oak trees.",
    habitat: "Oak woodland.",
    season: "Autumn.",
    notes: "Important wildlife food.",
    caution: "Raw acorns contain bitter tannins and are not suited to casual eating. Do not treat as food on the basis of an app.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
    {
    id: "marigold", group: "Flower", hazard: false,
    name: "Marigold", scientific: "Tagetes spp.",
    features: "Orange or yellow pom-pom-like flower heads; finely divided leaves with a strong scent.",
    habitat: "Gardens, fields, temple offerings.", season: "Most of the year in warm regions.",
    notes: "Very commonly cultivated in India.",
    caution: "Do not use any plant for food or medicine based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "hibiscus", group: "Flower", hazard: false,
    name: "Hibiscus", scientific: "Hibiscus rosa-sinensis",
    features: "Large trumpet-shaped flowers with a long central column; glossy leaves.",
    habitat: "Gardens and hedges in warm climates.", season: "Most of the year in warm regions.",
    notes: "Many hybrids in different colours.",
    caution: "Do not use any plant for food or medicine based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "lotus", group: "Flower", hazard: false,
    name: "Sacred lotus", scientific: "Nelumbo nucifera",
    features: "Large pink or white flower held above the water; round leaves with water-repelling surface.",
    habitat: "Ponds and slow water.", season: "Summer to autumn.",
    notes: "India's national flower. Often confused with water lilies.",
    caution: "Do not eat any part of a wild plant based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "jasmine", group: "Flower", hazard: false,
    name: "Jasmine", scientific: "Jasminum spp.",
    features: "Small white (sometimes yellow) star-shaped fragrant flowers; compound or simple leaves.",
    habitat: "Gardens, hedges, climbing on supports.", season: "Varies by species; often spring to autumn.",
    notes: "Many species look alike.",
    caution: "Do not use any plant for food or medicine based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "mango", group: "Fruit", hazard: false,
    name: "Mango", scientific: "Mangifera indica",
    features: "Oval fruit, green to yellow or red when ripe, hanging from long stalks; large glossy leaves.",
    habitat: "Warm tropical regions, orchards.", season: "Summer.",
    notes: "Sap near the stalk can irritate skin.",
    caution: "Confirm identity before eating any wild fruit.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "banana", group: "Fruit", hazard: false,
    name: "Banana", scientific: "Musa spp.",
    features: "Elongated curved fruits in hanging clusters; very large paddle-shaped leaves.",
    habitat: "Warm humid regions, farms and gardens.", season: "Year-round in the tropics.",
    notes: "Plantains and many cultivars look similar.",
    caution: "Confirm identity before eating any wild fruit.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "guava", group: "Fruit", hazard: false,
    name: "Guava", scientific: "Psidium guajava",
    features: "Round to pear-shaped green-yellow fruit with many small seeds; oval leaves with prominent veins.",
    habitat: "Warm regions, gardens and orchards.", season: "Varies; often two seasons a year.",
    notes: "Widely cultivated.",
    caution: "Confirm identity before eating any wild fruit.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "papaya", group: "Fruit", hazard: false,
    name: "Papaya", scientific: "Carica papaya",
    features: "Large oval fruit growing close to the trunk under a crown of deeply lobed leaves.",
    habitat: "Warm tropical regions.", season: "Year-round in the tropics.",
    notes: "Unripe fruit and sap can irritate the skin and mouth.",
    caution: "Confirm identity before eating any wild fruit.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "dragon_fruit", group: "Fruit", hazard: false,
    name: "Dragon fruit", scientific: "Selenicereus undatus",
    features: "Pink or yellow fruit with leafy scales and white or red flesh with tiny black seeds; grows on a climbing cactus.",
    habitat: "Warm dry regions, farms and gardens.", season: "Summer to autumn.",
    notes: "Also called pitaya.",
    caution: "Confirm identity before eating any wild fruit.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "citrus", group: "Fruit", hazard: false,
    name: "Citrus (orange, lemon and relatives)", scientific: "Citrus spp.",
    features: "Round to oval fruit with aromatic peel; glossy leaves, sometimes with thorns.",
    habitat: "Warm regions, orchards and gardens.", season: "Varies; often winter.",
    notes: "Many species and hybrids look alike.",
    caution: "Confirm identity before eating any wild fruit.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "grape", group: "Fruit", hazard: false,
    name: "Grape", scientific: "Vitis spp.",
    features: "Hanging clusters of small round berries; lobed leaves; climbing tendrils.",
    habitat: "Vineyards, fences, woodland edges.", season: "Late summer to autumn.",
    notes: "Wild vines can look like toxic look-alikes such as moonseed.",
    caution: "Wild berries can have toxic look-alikes. Confirm identity before eating.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "neem", group: "Plant", hazard: false,
    name: "Neem", scientific: "Azadirachta indica",
    features: "Feathery compound leaves with serrated leaflets; small white fragrant flowers; yellow olive-like fruit.",
    habitat: "Tropical and subtropical regions; roadsides and gardens.", season: "Evergreen; flowers in spring.",
    notes: "Widely used in traditional medicine.",
    caution: "Neem seeds and oil are toxic if eaten in quantity. Do not use any plant medicinally based on an app.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "tulsi", group: "Plant", hazard: false,
    name: "Tulsi (holy basil)", scientific: "Ocimum tenuiflorum",
    features: "Small aromatic plant with oval, slightly hairy leaves and spikes of small purple-white flowers.",
    habitat: "Gardens and pots across India.", season: "Year-round in warm climates.",
    notes: "Often confused with other basils.",
    caution: "Do not use any plant medicinally based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "aloe_vera", group: "Plant", hazard: false,
    name: "Aloe vera", scientific: "Aloe vera (Aloe barbadensis)",
    features: "Thick fleshy grey-green leaves in a rosette with small spines along the edges; yellow tubular flowers on a tall spike.",
    habitat: "Dry regions, pots and gardens.", season: "Flowers in spring to summer.",
    notes: "Many Aloe species look alike.",
    caution: "Some aloes are toxic. Do not eat or apply any plant medicinally based on an app result.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  },
  {
    id: "calotropis", group: "Plant", hazard: true,
    name: "Calotropis (crown flower, aak)", scientific: "Calotropis spp.",
    features: "Grey-green waxy oval leaves, clusters of waxy white-lilac flowers, inflated green fruit, milky sap.",
    habitat: "Dry wasteland, roadsides in warm regions.", season: "Most of the year.",
    notes: "Used in traditional practice, but all parts contain toxic compounds.",
    caution: "Toxic. The milky sap can irritate skin and badly harm the eyes; do not eat or use it.",
    source: "Reference summary - verify with Kew POWO / regional flora"
  }


];