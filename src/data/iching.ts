export type TrigramId = 'qian' | 'dui' | 'li' | 'zhen' | 'xun' | 'kan' | 'gen' | 'kun';

export interface Trigram {
  id: TrigramId;
  number: number; // Xiantian Bagua number 1..8
  symbol: string;
  name: string;
  zhName: string;
  nature: string;
  zhNature: string;
  element: string;
  zhElement: string;
  /** Bottom to top: [line1, line2, line3], 1 = Yang, 0 = Yin */
  lines: [0 | 1, 0 | 1, 0 | 1];
  keywords: string[];
  zhKeywords: string[];
}

export const TRIGRAMS: Trigram[] = [
  {
    id: 'qian',
    number: 1,
    symbol: '☰',
    name: 'Qian',
    zhName: '乾',
    nature: 'Heaven',
    zhNature: '天',
    element: 'Metal',
    zhElement: '金',
    lines: [1, 1, 1],
    keywords: ['Creative Force', 'Leadership', 'Strength', 'Initiative'],
    zhKeywords: ['刚健', '开创', '领导力', '自强不息'],
  },
  {
    id: 'dui',
    number: 2,
    symbol: '☱',
    name: 'Dui',
    zhName: '兑',
    nature: 'Lake',
    zhNature: '泽',
    element: 'Metal',
    zhElement: '金',
    lines: [1, 1, 0],
    keywords: ['Joy', 'Expression', 'Exchange', 'Openness'],
    zhKeywords: ['喜悦', '沟通', '表达', '和气生财'],
  },
  {
    id: 'li',
    number: 3,
    symbol: '☲',
    name: 'Li',
    zhName: '离',
    nature: 'Fire',
    zhNature: '火',
    element: 'Fire',
    zhElement: '火',
    lines: [1, 0, 1],
    keywords: ['Clarity', 'Illumination', 'Vision', 'Warmth'],
    zhKeywords: ['光明', '洞察', '依附', '文明'],
  },
  {
    id: 'zhen',
    number: 4,
    symbol: '☳',
    name: 'Zhen',
    zhName: '震',
    nature: 'Thunder',
    zhNature: '雷',
    element: 'Wood',
    zhElement: '木',
    lines: [1, 0, 0],
    keywords: ['Movement', 'Awakening', 'Momentum', 'Action'],
    zhKeywords: ['震动', '觉醒', '奋起', '行动力'],
  },
  {
    id: 'xun',
    number: 5,
    symbol: '☴',
    name: 'Xun',
    zhName: '巽',
    nature: 'Wind',
    zhNature: '风',
    element: 'Wood',
    zhElement: '木',
    lines: [0, 1, 1],
    keywords: ['Gentleness', 'Penetration', 'Flexibility', 'Adaptation'],
    zhKeywords: ['顺从', '渗透', '柔韧', '徐徐图之'],
  },
  {
    id: 'kan',
    number: 6,
    symbol: '☵',
    name: 'Kan',
    zhName: '坎',
    nature: 'Water',
    zhNature: '水',
    element: 'Water',
    zhElement: '水',
    lines: [0, 1, 0],
    keywords: ['Depth', 'Flow', 'Trial', 'Wisdom'],
    zhKeywords: ['险阻', '深邃', '智谋', '川流不息'],
  },
  {
    id: 'gen',
    number: 7,
    symbol: '☶',
    name: 'Gen',
    zhName: '艮',
    nature: 'Mountain',
    zhNature: '山',
    element: 'Earth',
    zhElement: '土',
    lines: [0, 0, 1],
    keywords: ['Stillness', 'Boundary', 'Patience', 'Stability'],
    zhKeywords: ['止静', '界限', '稳重', '厚积'],
  },
  {
    id: 'kun',
    number: 8,
    symbol: '☷',
    name: 'Kun',
    zhName: '坤',
    nature: 'Earth',
    zhNature: '地',
    element: 'Earth',
    zhElement: '土',
    lines: [0, 0, 0],
    keywords: ['Receptivity', 'Nurturing', 'Support', 'Devotion'],
    zhKeywords: ['柔顺', '承载', '包容', '厚德载物'],
  },
];

export interface HexagramInfo {
  number: number; // King Wen 1..64
  unicode: string;
  upper: TrigramId;
  lower: TrigramId;
  name: string;
  zhName: string;
  summary: string;
  zhSummary: string;
}

type RawHexTuple = [number, TrigramId, TrigramId, string, string, string, string];

const RAW_HEXAGRAMS: RawHexTuple[] = [
  [1, 'qian', 'qian', 'The Creative', '乾为天', 'Pure creative drive, strong initiative, and steady integrity.', '元亨利贞，刚健中正，蓄势勃发之时。'],
  [2, 'kun', 'kun', 'The Receptive', '坤为地', 'Grounded receptivity, patient support, and quiet strength.', '厚德载物，顺应大势，以柔克刚而得圆满。'],
  [3, 'kan', 'zhen', 'Difficulty at the Beginning', '水雷屯', 'Initial growing pains before order takes shape; gather allies.', '万事起头难，宜稳扎稳打、积蓄力量以待破局。'],
  [4, 'gen', 'kan', 'Youthful Folly', '山水蒙', 'Unclear terrain calls for humility, learning, and wise mentorship.', '迷蒙未开之际，保持虚心求教方能渐见清明。'],
  [5, 'kan', 'qian', 'Waiting', '水天需', 'Strength meets patience—nourish yourself while timing ripens.', '时机尚未完全成熟，沉住气养精蓄锐，静待云开。'],
  [6, 'qian', 'kan', 'Conflict', '天水讼', 'Diverging agendas require calm arbitration rather than escalation.', '意见分歧难免，宜见好就收，寻求公正调解。'],
  [7, 'kun', 'kan', 'The Army', '地水师', 'Disciplined coordination and focused leadership bring order.', '统筹规划与严明纪律，是度过考验的关键。'],
  [8, 'kan', 'kun', 'Holding Together', '水地比', 'Genuine unity and shared trust strengthen every bond.', '真诚亲比、凝聚同心，顺势而聚必得助力。'],
  [9, 'xun', 'qian', 'Small Taming', '风天小畜', 'Subtle adjustments and steady refinement clear minor blocks.', '以柔制刚、积微成著，虽有小阻终可化解。'],
  [10, 'qian', 'dui', 'Treading', '天泽履', 'Step carefully with poise and respect on delicate ground.', '如履薄冰却能从容前行，谨守分寸自可无咎。'],
  [11, 'kun', 'qian', 'Peace', '地天泰', 'Heaven and Earth harmonize—smooth flow, growth, and goodwill.', '天地交泰，阴阳调和，诸事顺畅通达之象。'],
  [12, 'qian', 'kun', 'Standstill', '天地否', 'Channels feel blocked; preserve inner clarity and avoid forced moves.', '外境暂闭塞，宜固守内修，静待时运回转。'],
  [13, 'qian', 'li', 'Fellowship', '天火同人', 'Open-hearted collaboration around shared ideals creates momentum.', '志同道合、坦诚协作，方能汇聚众人成大事。'],
  [14, 'li', 'qian', 'Great Possession', '火天大有', 'Radiant clarity meets abundance; steward success with grace.', '日光普照、丰盛大有，戒骄戒躁则福泽长久。'],
  [15, 'kun', 'gen', 'Modesty', '地山谦', 'Quiet humility elevates strength and opens every door.', '谦卑有礼、藏锋守拙，反能在变动中稳步长存。'],
  [16, 'zhen', 'kun', 'Enthusiasm', '雷地豫', 'Inspired momentum moves others; align vision with preparation.', '顺势而动、愉悦振奋，提前布局则事半功倍。'],
  [17, 'dui', 'zhen', 'Following', '泽雷随', 'Adapt gracefully to unfolding reality rather than forcing control.', '审时度势、随机应变，顺应正道自然无往不利。'],
  [18, 'gen', 'xun', 'Work on the Decayed', '山风蛊', 'Address neglected roots calmly to restore vitality and order.', '革除积弊、拨乱反正，正是重整旗鼓的良机。'],
  [19, 'kun', 'dui', 'Approach', '地泽临', 'Rising energy draws near; lead with generosity and foresight.', '春意渐近、积极推进，但亦需未雨绸缪。'],
  [20, 'xun', 'kun', 'Contemplation', '风地观', 'Step back to observe the bigger picture with clear presence.', '登高望远、静观其变，看清全貌再定行止。'],
  [21, 'li', 'zhen', 'Biting Through', '火雷噬嗑', 'Decisive action removes a stubborn barrier and restores truth.', '果断破除梗阻、明辨是非，局面随即明朗。'],
  [22, 'gen', 'li', 'Grace', '山火贲', 'Thoughtful form and beauty refine substance without replacing it.', '文质彬彬、润色增辉，亦须记住本质重于表象。'],
  [23, 'gen', 'kun', 'Splitting Apart', '山地剥', 'Outworn structures erode; rest, conserve energy, and avoid overreach.', '旧象剥落之时，宜顺势退守、静待生机再起。'],
  [24, 'kun', 'zhen', 'Return', '地雷复', 'The turning point arrives—one spark of new light returns.', '一阳来复，生机重现，适合温和重启与归位。'],
  [25, 'qian', 'zhen', 'Innocence', '天雷无妄', 'Act from sincere conscience without ulterior calculation.', '顺应本心、不生妄念，真诚守正自得庇佑。'],
  [26, 'gen', 'qian', 'Great Taming', '山天大畜', 'Deep accumulated strength prepares for meaningful action.', '厚积薄发、涵养德才，大器将成之时。'],
  [27, 'gen', 'zhen', 'Nourishment', '山雷颐', 'Mind what nourishes your body, speech, and spirit.', '慎言语、节饮食，专注滋养身心与长远根本。'],
  [28, 'dui', 'xun', 'Great Exceeding', '泽风大过', 'Heavy pressure demands courage, flexibility, and timely relief.', '负荷过重之际，需要果断调整结构并借力破局。'],
  [29, 'kan', 'kan', 'The Abysmal', '坎为水', 'Navigate successive tests like flowing water—steady and sincere.', '重重险阻之中，保持内心笃定与流水般的灵活。'],
  [30, 'li', 'li', 'The Clinging', '离为火', 'Inner flame shines brightly when anchored to clear purpose.', '光明相续、洞察敏锐，依附正道方能持久明亮。'],
  [31, 'dui', 'gen', 'Influence', '泽山咸', 'Quiet resonance and mutual attraction bridge two hearts.', '无心之感、真诚相吸，情感与合作皆易共鸣。'],
  [32, 'zhen', 'xun', 'Duration', '雷风恒', 'Steadfast consistency over time builds lasting results.', '持之以恒、守常应变，长久积累终见稳定回报。'],
  [33, 'qian', 'gen', 'Retreat', '天山遁', 'Strategic withdrawal preserves dignity and future leverage.', '见机退让并非怯懦，而是保存实力的清醒选择。'],
  [34, 'zhen', 'qian', 'Great Power', '雷天大壮', 'Surging strength thrives when guided by restraint and ethics.', '势头强盛之时，更需以礼节制方能持久不败。'],
  [35, 'li', 'kun', 'Progress', '火地晋', 'Dawn rises steadily—recognition and clarity expand.', '旭日东升、稳步晋升，宜以坦荡之心迎接机遇。'],
  [36, 'kun', 'li', 'Darkening of the Light', '地火明夷', 'Keep your inner light guarded during unfavorable times.', '韬光养晦、外柔内明，静待环境重见光明。'],
  [37, 'xun', 'li', 'The Family', '风火家人', 'Order and warmth within close circles anchor everything outside.', '齐家修身、各安其位，内部稳固则外事自顺。'],
  [38, 'li', 'dui', 'Opposition', '火泽睽', 'Differences need not divide; find harmony within diversity.', '异中求同、求小异而存大同，反能互补增益。'],
  [39, 'kan', 'gen', 'Obstruction', '水山蹇', 'Pause before steep terrain; seek wise counsel and inward growth.', '前路暂阻，切忌盲进，借反思与贵人指点寻出路。'],
  [40, 'zhen', 'kan', 'Deliverance', '雷水解', 'Tension breaks like spring rain; forgive, simplify, and move on.', '雷雨交作而险厄得解，宜轻装前进、莫恋过往。'],
  [41, 'gen', 'dui', 'Decrease', '山泽损', 'Trim excess intentionally to enrich what truly matters.', '损有余而补不足，精简冗余反能成就长远。'],
  [42, 'xun', 'zhen', 'Increase', '风雷益', 'Generous momentum multiplies when shared for mutual good.', '风雷相助、增益进取，把握良机果断施展抱负。'],
  [43, 'dui', 'qian', 'Breakthrough', '泽天夬', 'Resolve ambiguity firmly yet calmly without reckless force.', '决断时刻到来，以清明正气化解隐患而非硬碰。'],
  [44, 'qian', 'xun', 'Coming to Meet', '天风姤', 'An unexpected encounter tests discernment and boundaries.', '不期而遇的缘分或变数，宜审慎察微、把握分寸。'],
  [45, 'dui', 'kun', 'Gathering Together', '泽地萃', 'People and resources converge; establish clear shared purpose.', '群英荟萃、资源聚集，建立共识方能聚而不散。'],
  [46, 'kun', 'xun', 'Pushing Upward', '地风升', 'Steady, unhurried growth rises naturally toward higher ground.', '如木生土中、积小成高，稳步上升且得贵人提携。'],
  [47, 'dui', 'kan', 'Oppression', '泽水困', 'External limits test resolve; quiet integrity outlasts the drought.', '虽处困顿却不失志节，静守信念终有通达之日。'],
  [48, 'kan', 'xun', 'The Well', '水风井', 'A deep, unchanging source sustains all—maintain its clarity.', '深井清泉取之不竭，重在持续修养与维护根本。'],
  [49, 'dui', 'li', 'Revolution', '泽火革', 'Outdated forms give way to timely, well-grounded renewal.', '革故鼎新、顺天应人，时机成熟时勇敢蜕变。'],
  [50, 'li', 'xun', 'The Cauldron', '火风鼎', 'Transform raw elements into lasting nourishment and new order.', '稳重承鼎、调和众材，象征稳固根基与焕新成就。'],
  [51, 'zhen', 'zhen', 'The Arousing', '震为雷', 'A sudden jolt awakens focus—stay poised amid surprise.', '惊雷振作、警醒心神，处变不惊反而因祸得福。'],
  [52, 'gen', 'gen', 'Keeping Still', '艮为山', 'Know when to stop and anchor your mind in unshakable calm.', '当止则止、动静有时，沉定心神方不致迷失。'],
  [53, 'xun', 'gen', 'Development', '风山渐', 'Gradual, sequential steps build durable harmony and success.', '循序渐进、按部就班，虽缓却稳且后劲绵长。'],
  [54, 'zhen', 'dui', 'The Marrying Maiden', '雷泽归妹', 'Navigate secondary or delicate roles with awareness and patience.', '处境尚非主导时，宜顾全大局、谨守本分以待转机。'],
  [55, 'zhen', 'li', 'Abundance', '雷火丰', 'Peak clarity and fullness—enjoy the zenith with foresight.', '盛大丰盈之时，光芒毕现，亦宜居安思危。'],
  [56, 'li', 'gen', 'The Wanderer', '火山旅', 'Travel light, stay observant, and respect unfamiliar territory.', '行旅在外、变动较多，保持谦慎灵活最能安身。'],
  [57, 'xun', 'xun', 'The Gentle', '巽为风', 'Persistent, gentle influence shapes outcomes smoothly over time.', '如风吹拂、柔和深入，反复申明与耐心协调最有效。'],
  [58, 'dui', 'dui', 'The Joyous', '兑为泽', 'Cheerful dialogue and shared warmth uplift everyone involved.', '和悦交流、互相滋养，以诚挚喜悦促成合作。'],
  [59, 'xun', 'kan', 'Dispersion', '风水涣', 'Dissolve rigid blocks and ego so energy can flow freely again.', '冰雪消融、化解隔阂，令停滞局面重新流通。'],
  [60, 'kan', 'dui', 'Limitation', '水泽节', 'Healthy structure and moderation sustain long-term vitality.', '知所节制、张弛有度，恰当规则反而带来自由。'],
  [61, 'xun', 'dui', 'Inner Truth', '风泽中孚', 'Sincere alignment from within inspires deep trust across distances.', '诚于中而形于外，以至诚之心感化周围。'],
  [62, 'zhen', 'gen', 'Small Exceeding', '雷山小过', 'Attend carefully to modest details; avoid sweeping gambles now.', '宜守小慎微、专注细节，不宜贸然大举扩张。'],
  [63, 'kan', 'li', 'After Completion', '水火既济', 'Balance achieved—stay vigilant so harmony endures.', '水火相济、初获圆满，更应戒慎维护以免由盛转衰。'],
  [64, 'li', 'kan', 'Before Completion', '火水未济', 'Almost across the river—one mindful final step remains.', '尚差临门一脚，审慎辨位、稳妥收尾即是新始。'],
];

export const HEXAGRAMS: HexagramInfo[] = RAW_HEXAGRAMS.map(
  ([number, upper, lower, name, zhName, summary, zhSummary]) => ({
    number,
    unicode: String.fromCodePoint(0x4dc0 + number - 1),
    upper,
    lower,
    name,
    zhName,
    summary,
    zhSummary,
  })
);

export function getTrigramById(id: TrigramId): Trigram {
  return TRIGRAMS.find((t) => t.id === id) ?? TRIGRAMS[0];
}

export function getTrigramByNumber(num: number): Trigram {
  const normalized = ((Math.abs(Math.trunc(num)) % 8) || 8);
  return TRIGRAMS.find((t) => t.number === normalized) ?? TRIGRAMS[0];
}

export function getTrigramByLines(lines: [0 | 1, 0 | 1, 0 | 1]): Trigram {
  return (
    TRIGRAMS.find(
      (t) => t.lines[0] === lines[0] && t.lines[1] === lines[1] && t.lines[2] === lines[2]
    ) ?? TRIGRAMS[0]
  );
}

export function getHexagramByTrigrams(upper: TrigramId, lower: TrigramId): HexagramInfo {
  return (
    HEXAGRAMS.find((h) => h.upper === upper && h.lower === lower) ?? HEXAGRAMS[0]
  );
}

export type CoinLineValue = 6 | 7 | 8 | 9; // 6=old yin (moving), 7=young yang, 8=young yin, 9=old yang (moving)

export interface HexagramReading {
  base: HexagramInfo;
  changed: HexagramInfo | null;
  upperTrigram: Trigram;
  lowerTrigram: Trigram;
  /** Bottom to top (index 0 = Line 1, index 5 = Line 6) */
  lines: Array<{
    position: number; // 1..6
    isYang: boolean;
    isMoving: boolean;
    value?: CoinLineValue;
  }>;
  movingLines: number[];
}

export function buildReadingFromCoinLines(values: CoinLineValue[]): HexagramReading {
  const lines = values.map((val, idx) => ({
    position: idx + 1,
    isYang: val === 7 || val === 9,
    isMoving: val === 6 || val === 9,
    value: val,
  }));

  const lowerLines: [0 | 1, 0 | 1, 0 | 1] = [
    lines[0].isYang ? 1 : 0,
    lines[1].isYang ? 1 : 0,
    lines[2].isYang ? 1 : 0,
  ];
  const upperLines: [0 | 1, 0 | 1, 0 | 1] = [
    lines[3].isYang ? 1 : 0,
    lines[4].isYang ? 1 : 0,
    lines[5].isYang ? 1 : 0,
  ];

  const lowerTrigram = getTrigramByLines(lowerLines);
  const upperTrigram = getTrigramByLines(upperLines);
  const base = getHexagramByTrigrams(upperTrigram.id, lowerTrigram.id);

  const movingLines = lines.filter((l) => l.isMoving).map((l) => l.position);

  let changed: HexagramInfo | null = null;
  if (movingLines.length > 0) {
    const changedBits = lines.map((l) => {
      const bit = l.isYang ? 1 : 0;
      return (l.isMoving ? (bit === 1 ? 0 : 1) : bit) as 0 | 1;
    });
    const changedLower = getTrigramByLines([changedBits[0], changedBits[1], changedBits[2]]);
    const changedUpper = getTrigramByLines([changedBits[3], changedBits[4], changedBits[5]]);
    changed = getHexagramByTrigrams(changedUpper.id, changedLower.id);
  }

  return {
    base,
    changed,
    upperTrigram,
    lowerTrigram,
    lines,
    movingLines,
  };
}

export function buildReadingFromTwoNumbers(num1: number, num2: number): HexagramReading {
  const upperTrigram = getTrigramByNumber(num1);
  const lowerTrigram = getTrigramByNumber(num2);
  const movingLine = ((Math.abs(Math.trunc(num1)) + Math.abs(Math.trunc(num2))) % 6) || 6;

  const baseBits: Array<0 | 1> = [...lowerTrigram.lines, ...upperTrigram.lines];
  const lines = baseBits.map((bit, idx) => ({
    position: idx + 1,
    isYang: bit === 1,
    isMoving: idx + 1 === movingLine,
  }));

  const changedBits = baseBits.map((bit, idx) =>
    idx + 1 === movingLine ? ((bit === 1 ? 0 : 1) as 0 | 1) : bit
  );
  const changedLower = getTrigramByLines([changedBits[0], changedBits[1], changedBits[2]]);
  const changedUpper = getTrigramByLines([changedBits[3], changedBits[4], changedBits[5]]);

  return {
    base: getHexagramByTrigrams(upperTrigram.id, lowerTrigram.id),
    changed: getHexagramByTrigrams(changedUpper.id, changedLower.id),
    upperTrigram,
    lowerTrigram,
    lines,
    movingLines: [movingLine],
  };
}
