// All coordinates are pixels of the 1024x1024 artwork.
// A win plays every tier up to the one it earned: Big, then Mega, Epic, Crown.
// Max Win is not a step: from its multiplier up it is shown alone.
// Each sound is composed to match `countSeconds`: its final chord lands where the
// next tier takes over, or where the counter reaches the total.

export const ART_SIZE = 1024;
export const INTRO_SECONDS = 0.6;

// Ordered from the highest tier down
export const TIERS = [
  {
    key: 'winMax',
    sound: 'winMax',
    minOdd: 3000,
    countSeconds: 6.5,
    accent: 0x7fe6ff,
    gems: 0xc3b0ff,
    coinRate: 34,
    fireworkEvery: 0.45,
    plaque: { x: 512, y: 840 },
    // the plaque is white, so the gold digits need a dark edge
    numberOutline: 0x2b1660,
    layers: {
      title: [
        [134, 220], [300, 188], [430, 180], [600, 180], [750, 192], [892, 222],
        [892, 360], [850, 362], [750, 336], [600, 320], [430, 320], [280, 336],
        [145, 364], [130, 300],
      ],
      emblem: [
        [345, 146], [442, 102], [498, 58], [524, 58], [580, 102], [680, 146],
        [600, 164], [548, 154], [512, 190], [478, 154], [424, 164],
      ],
      plaque: [
        [220, 750], [360, 750], [368, 722], [478, 722], [512, 692], [546, 722],
        [658, 722], [668, 750], [802, 750], [882, 840], [842, 882], [806, 932],
        [674, 936], [650, 956], [546, 956], [512, 988], [478, 956], [374, 956],
        [352, 936], [220, 932], [184, 882], [142, 840],
      ],
    },
    lights: [[295, 668], [398, 690], [510, 697], [620, 690], [722, 682], [408, 342], [636, 350]],
    glints: [[150, 225], [512, 122], [872, 232], [300, 215], [650, 232], [208, 835], [815, 838], [512, 945]],
  },
  {
    key: 'winCrown',
    sound: 'winCrown',
    minOdd: 150,
    countSeconds: 5.5,
    accent: 0xffd766,
    gems: 0x8fd8ff,
    coinRate: 26,
    fireworkEvery: 0.7,
    crowns: true,
    plaque: { x: 512, y: 842 },
    layers: {
      title: [
        [140, 312], [300, 272], [420, 264], [600, 266], [725, 288], [890, 318],
        [870, 428], [780, 412], [650, 388], [500, 374], [350, 388], [222, 428],
        [140, 412],
      ],
      emblem: [
        [496, 48], [530, 48], [545, 96], [610, 112], [642, 150], [610, 266],
        [512, 272], [414, 266], [384, 150], [416, 112], [480, 96],
      ],
      plaque: [
        [225, 765], [378, 765], [440, 743], [480, 723], [512, 712], [545, 723],
        [585, 743], [648, 765], [800, 765], [802, 815], [860, 842], [802, 870],
        [800, 917], [652, 917], [600, 942], [512, 972], [425, 942], [374, 917],
        [224, 917], [222, 870], [166, 842], [222, 815],
      ],
    },
    lights: [[318, 690], [412, 710], [512, 715], [610, 710], [708, 700], [413, 392], [622, 395]],
    glints: [[152, 328], [878, 326], [512, 70], [512, 187], [233, 350], [630, 325], [395, 150], [172, 842], [852, 842]],
  },
  {
    key: 'winEpic',
    sound: 'winEpic',
    minOdd: 75,
    countSeconds: 4,
    accent: 0xff5a4a,
    gems: 0xff6f8f,
    coinRate: 20,
    fireworkEvery: 0.9,
    plaque: { x: 512, y: 830 },
    layers: {
      title: [
        [112, 208], [300, 150], [480, 140], [518, 122], [700, 138], [915, 205],
        [882, 342], [828, 344], [700, 302], [520, 278], [380, 292], [200, 358],
        [150, 342],
      ],
      plaque: [
        [198, 750], [360, 745], [440, 728], [512, 694], [585, 728], [665, 745],
        [826, 750], [830, 800], [884, 828], [830, 862], [826, 914], [660, 917],
        [580, 937], [512, 967], [440, 937], [360, 917], [202, 914], [198, 862],
        [142, 828], [198, 798],
      ],
    },
    lights: [[290, 640], [398, 662], [506, 677], [615, 682], [708, 668], [415, 315], [647, 332]],
    glints: [[120, 215], [522, 138], [907, 212], [300, 190], [700, 170], [188, 828], [838, 828]],
  },
  {
    key: 'winMega',
    sound: 'winMega',
    minOdd: 30,
    countSeconds: 3.5,
    accent: 0xc77dff,
    gems: 0xd59bff,
    coinRate: 15,
    fireworkEvery: 1.3,
    plaque: { x: 512, y: 840 },
    layers: {
      title: [
        [288, 98], [500, 86], [702, 94], [755, 218], [692, 244], [698, 352],
        [640, 358], [500, 346], [330, 352], [316, 236], [278, 222],
      ],
      plaque: [
        [250, 770], [400, 763], [512, 728], [625, 763], [778, 770], [802, 790],
        [840, 838], [794, 892], [778, 912], [640, 914], [512, 948], [385, 914],
        [248, 910], [222, 892], [186, 838], [226, 790],
      ],
    },
    lights: [[295, 678], [400, 692], [510, 702], [620, 697], [722, 682], [403, 346], [633, 351]],
    glints: [[292, 112], [742, 215], [455, 130], [600, 300], [255, 250], [205, 838], [820, 838]],
  },
  {
    key: 'winBig',
    sound: 'winBig',
    minOdd: 15,
    countSeconds: 3.5,
    accent: 0xffb733,
    gems: 0xffe9a8,
    coinRate: 11,
    fireworkEvery: 1.8,
    plaque: { x: 512, y: 830 },
    layers: {
      title: [
        [100, 165], [300, 128], [420, 134], [468, 98], [645, 104], [760, 140],
        [920, 158], [905, 322], [845, 338], [720, 292], [600, 272], [400, 272],
        [300, 312], [148, 352], [106, 250],
      ],
      plaque: [
        [184, 745], [338, 743], [345, 718], [512, 684], [680, 718], [688, 743],
        [838, 745], [842, 775], [892, 826], [842, 882], [838, 917], [690, 920],
        [678, 942], [512, 977], [345, 942], [334, 917], [184, 917], [178, 886],
        [132, 828], [180, 772],
      ],
    },
    lights: [[250, 695], [375, 712], [760, 728], [208, 583], [815, 620], [395, 314], [667, 330]],
    glints: [[110, 178], [473, 112], [912, 172], [620, 240], [300, 160], [195, 828], [828, 828]],
  },
];

const [MAX_TIER, ...STEP_TIERS] = TIERS;

// The tiers a win goes through, lowest first
export const getStages = odd =>
  odd >= MAX_TIER.minOdd
    ? [MAX_TIER]
    : STEP_TIERS.filter(tier => odd >= tier.minOdd).reverse();

// Counter value at the end of each stage: the tier thresholds turned into money.
// Capped so that later stages always have something left to count.
export const getStageValues = (stages, odd, amount) =>
  stages.map((stage, i) => {
    const next = stages[i + 1];
    if (!next) return amount;
    const cap = 1 - 0.15 * (stages.length - 1 - i);
    return amount * Math.min(next.minOdd / odd, cap);
  });
