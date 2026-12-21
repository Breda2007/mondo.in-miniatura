// Ogni mondo ha una MECCANICA diversa e una STRUTTURA diversa:
//  1 Cameretta : salita a scaletta + trenini e ascensori mobili (piattaforme che ti trasportano)
//  2 Cucina    : fornelli con fiamme a tempo + getti di vapore che ti spingono in alto
//  3 Bagno     : vasche d'acqua (si nuota!), isolotti di sapone e corrente
//  4 Garage    : officina col soffitto basso, presse che schiacciano, nastri e scintille
//  5 Natale    : arrampicata contro vento, ponte di ghiaccio, vento a favore e trenino
//
// zones:   water | updraft | wind (dir, force)
// hazards: flame (period,on,offset) | crusher (period,maxH,offset)
// platforms: type 'moving' (axis, range, speed, phase, style: 'train' | 'lift')

const row = (x0, x1, y, n) =>
  Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + ((x1 - x0) * (n === 1 ? 0 : i / (n - 1)))), y }));

export const WORLDS = [
  // ───────────────────────── 1. CAMERETTA ─────────────────────────
  {
    id: 'cameretta',
    num: 'Mondo 1',
    name: 'La Cameretta',
    icon: '🧸',
    desc: 'Una scaletta di mattoncini fino allo scaffale più alto, tra giocattoli e cuscini.',
    trait: '🚂 Trenini mobili',
    hint: 'Sali sui trenini e sugli ascensori: ti portano con loro!',
    theme: {
      skyTop: '#2a213d', skyBot: '#4c3863',
      floor: '#8b5e3c', floorTop: '#b07b50',
      accent: '#f59e0b',
      light: 'rgba(255, 224, 150, 0.14)',
      goalName: 'Scatola dei Giocattoli'
    },
    length: 4000,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 2070, y: 180, label: 'Lampada Notturna' },
    goal: { x: 3820, y: 448 },
    platforms: [
      { x: 0, y: 500, w: 560, h: 120, type: 'wood' },
      { x: 230, y: 430, w: 110, h: 24, type: 'book', color: '#e11d48' },
      { x: 640, y: 500, w: 110, h: 24, type: 'moving', axis: 'x', range: 80, speed: 1.5, style: 'train', color: '#ef4444' },
      { x: 900, y: 500, w: 420, h: 120, type: 'wood' },
      { x: 1000, y: 430, w: 100, h: 24, type: 'lego', color: '#eab308' },
      { x: 1150, y: 360, w: 100, h: 24, type: 'lego', color: '#16a34a' },
      { x: 1300, y: 290, w: 100, h: 24, type: 'lego', color: '#ef4444' },
      { x: 1460, y: 230, w: 200, h: 24, type: 'book', color: '#2563eb' },
      { x: 1760, y: 340, w: 100, h: 22, type: 'moving', axis: 'y', range: 110, speed: 1.3, style: 'lift' },
      { x: 1930, y: 230, w: 320, h: 24, type: 'book', color: '#9333ea' },
      { x: 2420, y: 380, w: 110, h: 24, type: 'moving', axis: 'x', range: 90, speed: 1.2, phase: 1, style: 'train', color: '#22c55e' },
      { x: 2740, y: 500, w: 520, h: 120, type: 'wood' },
      { x: 2900, y: 468, w: 110, h: 32, type: 'bounce', label: 'Cuscino' },
      { x: 3040, y: 290, w: 200, h: 24, type: 'lego', color: '#f97316' },
      { x: 3330, y: 500, w: 670, h: 120, type: 'wood' }
    ],
    enemies: [
      { x: 950, y: 470, minX: 910, maxX: 1290, speed: 70, type: 'dust' },
      { x: 1520, y: 200, minX: 1470, maxX: 1640, speed: 60, type: 'dust' },
      { x: 3060, y: 470, minX: 3030, maxX: 3250, speed: 140, type: 'car' },
      { x: 3450, y: 470, minX: 3350, maxX: 3700, speed: 90, type: 'dust' }
    ],
    buttons: [
      { x: 285, y: 390 }, ...row(640, 800, 455, 3),
      ...row(960, 1280, 460, 3),
      { x: 1050, y: 390 }, { x: 1200, y: 320 }, { x: 1350, y: 250 }, { x: 1560, y: 190 },
      ...row(1990, 2200, 190, 4),
      { x: 2470, y: 340 }, { x: 2570, y: 340 },
      { x: 2780, y: 450 }, { x: 3100, y: 250 }, { x: 3180, y: 250 },
      ...row(3400, 3750, 450, 4)
    ],
    batteries: [{ x: 1350, y: 200 }, { x: 1810, y: 120 }, { x: 3140, y: 190 }],
    powerups: [{ x: 2200, y: 195, type: 'spring' }]
  },

  // ───────────────────────── 2. CUCINA ─────────────────────────
  {
    id: 'cucina',
    num: 'Mondo 2',
    name: 'La Cucina',
    icon: '🍳',
    desc: 'Fornelli accesi da superare a tempo e getti di vapore che ti lanciano sugli scaffali.',
    trait: '🔥 Fiamme e vapore',
    hint: 'Salta le fiamme quando si spengono. Il vapore ti spinge in alto!',
    theme: {
      skyTop: '#2c1e1a', skyBot: '#57362b',
      floor: '#cbd5e1', floorTop: '#f1f5f9',
      accent: '#fb923c',
      light: 'rgba(255, 210, 140, 0.16)',
      goalName: 'Scatola dei Biscotti'
    },
    length: 4200,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1600, y: 450, label: 'Timer da Cucina' },
    goal: { x: 4050, y: 278 },
    platforms: [
      { x: 0, y: 500, w: 1660, h: 120, type: 'marble' },
      { x: 540, y: 468, w: 100, h: 32, type: 'bounce', label: 'Spugna' },
      { x: 700, y: 350, w: 180, h: 24, type: 'wood' },
      { x: 960, y: 300, w: 160, h: 24, type: 'wood' },
      { x: 1990, y: 260, w: 240, h: 24, type: 'wood' },
      { x: 2300, y: 330, w: 200, h: 24, type: 'wood' },
      { x: 2650, y: 500, w: 860, h: 120, type: 'marble' },
      { x: 2700, y: 488, w: 280, h: 12, type: 'slippery', color: '#eab308' },
      { x: 3150, y: 488, w: 240, h: 12, type: 'slippery', color: '#eab308' },
      { x: 3790, y: 330, w: 410, h: 290, type: 'marble' }
    ],
    zones: [
      { type: 'updraft', x: 1690, y: 140, w: 300, h: 480 },
      { type: 'updraft', x: 3520, y: 140, w: 270, h: 480 }
    ],
    hazards: [
      { type: 'flame', x: 650, y: 430, w: 64, h: 70, period: 3.0, on: 1.2, offset: 0 },
      { type: 'flame', x: 890, y: 430, w: 64, h: 70, period: 3.0, on: 1.2, offset: 1.0 },
      { type: 'flame', x: 1130, y: 430, w: 64, h: 70, period: 3.0, on: 1.2, offset: 2.0 },
      { type: 'flame', x: 1370, y: 430, w: 64, h: 70, period: 3.0, on: 1.2, offset: 0.5 },
      { type: 'flame', x: 3040, y: 430, w: 64, h: 70, period: 2.6, on: 1.1, offset: 0.8 },
      { type: 'flame', x: 3420, y: 430, w: 64, h: 70, period: 2.6, on: 1.1, offset: 1.9 }
    ],
    enemies: [
      { x: 1500, y: 470, minX: 1420, maxX: 1640, speed: 90, type: 'dust' },
      { x: 2350, y: 300, minX: 2310, maxX: 2470, speed: 70, type: 'dust' },
      { x: 2800, y: 470, minX: 2700, maxX: 3000, speed: 95, type: 'dust' }
    ],
    buttons: [
      ...row(120, 440, 450, 4), { x: 590, y: 380 },
      { x: 760, y: 310 }, { x: 830, y: 310 }, { x: 1020, y: 260 }, { x: 1080, y: 260 },
      { x: 682, y: 380 }, { x: 922, y: 380 }, { x: 1162, y: 380 }, { x: 1402, y: 380 },
      { x: 1760, y: 400 }, { x: 1830, y: 310 }, { x: 1900, y: 230 },
      ...row(2040, 2200, 220, 3), { x: 2400, y: 290 }, { x: 2480, y: 290 },
      ...row(2750, 3000, 450, 3), { x: 3110, y: 390 },
      { x: 3600, y: 400 }, { x: 3660, y: 310 }, { x: 3720, y: 230 }
    ],
    batteries: [{ x: 1040, y: 205 }, { x: 2110, y: 130 }, { x: 2400, y: 225 }],
    powerups: [{ x: 1250, y: 455, type: 'spring' }]
  },

  // ───────────────────────── 3. BAGNO ─────────────────────────
  {
    id: 'bagno',
    num: 'Mondo 3',
    name: 'Il Bagno',
    icon: '🛁',
    desc: 'Vasche piene d\'acqua da attraversare a nuoto, pesciolini dispettosi e una corrente.',
    trait: '🌊 Nuoto',
    hint: 'In acqua tocca ripetutamente per dare bracciate!',
    theme: {
      skyTop: '#0f293a', skyBot: '#1d4e68',
      floor: '#7dd3fc', floorTop: '#e0f2fe',
      accent: '#38bdf8',
      light: 'rgba(186, 230, 253, 0.16)',
      goalName: 'Barchetta di Carta'
    },
    length: 4300,
    spawn: { x: 80, y: 310 },
    checkpoint: { x: 2000, y: 340, label: 'Saponetta Profumata' },
    goal: { x: 4150, y: 338 },
    platforms: [
      { x: 0, y: 360, w: 400, h: 240, type: 'tile' },
      { x: 400, y: 580, w: 1500, h: 40, type: 'tile' },
      { x: 760, y: 500, w: 160, h: 24, type: 'tile' },
      { x: 1080, y: 450, w: 150, h: 24, type: 'tile' },
      { x: 1380, y: 500, w: 160, h: 24, type: 'tile' },
      { x: 1900, y: 390, w: 350, h: 210, type: 'tile' },
      { x: 2330, y: 340, w: 110, h: 24, type: 'bubble' },
      { x: 2500, y: 300, w: 110, h: 24, type: 'bubble' },
      { x: 2670, y: 260, w: 110, h: 24, type: 'bubble' },
      { x: 2840, y: 330, w: 260, h: 270, type: 'tile' },
      { x: 2980, y: 298, w: 110, h: 32, type: 'bounce', label: 'Paperella' },
      { x: 3100, y: 580, w: 800, h: 40, type: 'tile' },
      { x: 3350, y: 500, w: 150, h: 24, type: 'tile' },
      { x: 3620, y: 450, w: 150, h: 24, type: 'tile' },
      { x: 3900, y: 390, w: 400, h: 210, type: 'tile' }
    ],
    zones: [
      { type: 'water', x: 400, y: 380, w: 1500, h: 240 },
      { type: 'water', x: 3100, y: 380, w: 800, h: 240 },
      { type: 'wind', x: 3100, y: 380, w: 800, h: 240, dir: 1, force: 130 }
    ],
    hazards: [],
    enemies: [
      { x: 820, y: 430, minX: 560, maxX: 1100, speed: 110, type: 'fish' },
      { x: 1500, y: 540, minX: 1250, maxX: 1800, speed: 90, type: 'fish' },
      { x: 2050, y: 360, minX: 1920, maxX: 2200, speed: 70, type: 'dust' },
      { x: 3300, y: 440, minX: 3150, maxX: 3500, speed: 120, type: 'fish' },
      { x: 3700, y: 540, minX: 3500, maxX: 3850, speed: 100, type: 'fish' }
    ],
    buttons: [
      ...row(500, 1800, 470, 11).map((b, i) => ({ x: b.x, y: [430, 480, 540][i % 3] })),
      { x: 2385, y: 290 }, { x: 2555, y: 250 }, { x: 2725, y: 210 },
      { x: 2900, y: 280 }, { x: 3040, y: 250 },
      ...row(3180, 3820, 470, 6).map((b, i) => ({ x: b.x, y: [430, 490, 540][i % 3] })),
      { x: 4000, y: 350 }
    ],
    batteries: [{ x: 1470, y: 540 }, { x: 2600, y: 170 }, { x: 3030, y: 100 }],
    powerups: [{ x: 2100, y: 345, type: 'spring' }]
  },

  // ───────────────────────── 4. GARAGE ─────────────────────────
  {
    id: 'garage',
    num: 'Mondo 4',
    name: 'Il Garage',
    icon: '🔧',
    desc: 'Officina dal soffitto basso: presse idrauliche, nastri trasportatori e scintille.',
    trait: '⚙️ Presse e nastri',
    hint: 'Passa sotto le presse quando risalgono. Occhio alle scintille!',
    theme: {
      skyTop: '#18181b', skyBot: '#3f3f46',
      floor: '#52525b', floorTop: '#71717a',
      accent: '#facc15',
      light: 'rgba(250, 204, 21, 0.12)',
      goalName: 'Cassetta Attrezzi'
    },
    ceiling: 58,
    length: 4300,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 2500, y: 450, label: 'Torcia LED' },
    goal: { x: 4150, y: 448 },
    platforms: [
      { x: 0, y: 500, w: 720, h: 120, type: 'metal' },
      { x: 780, y: 500, w: 300, h: 24, type: 'conveyor', dir: -1 },
      { x: 1140, y: 500, w: 440, h: 120, type: 'metal' },
      { x: 1650, y: 340, w: 100, h: 22, type: 'moving', axis: 'y', range: 120, speed: 1.1, style: 'lift' },
      { x: 1830, y: 250, w: 520, h: 24, type: 'metal' },
      { x: 2450, y: 500, w: 520, h: 120, type: 'metal' },
      { x: 3050, y: 440, w: 200, h: 24, type: 'conveyor', dir: 1 },
      { x: 3330, y: 380, w: 200, h: 24, type: 'conveyor', dir: -1 },
      { x: 3680, y: 340, w: 120, h: 24, type: 'moving', axis: 'x', range: 90, speed: 1.2, style: 'train', color: '#facc15' },
      { x: 3960, y: 500, w: 340, h: 120, type: 'metal' }
    ],
    hazards: [
      { type: 'crusher', x: 470, w: 90, maxH: 500, period: 3.4, offset: 0 },
      { type: 'crusher', x: 930, w: 90, maxH: 500, period: 3.0, offset: 1.1 },
      { type: 'crusher', x: 1330, w: 90, maxH: 500, period: 3.2, offset: 0.6 },
      { type: 'crusher', x: 1930, w: 90, maxH: 250, period: 3.0, offset: 0.4 },
      { type: 'crusher', x: 2150, w: 90, maxH: 250, period: 3.0, offset: 1.9 },
      { type: 'crusher', x: 2700, w: 90, maxH: 500, period: 3.6, offset: 0.6 },
      { type: 'crusher', x: 4040, w: 90, maxH: 500, period: 3.2, offset: 2.1 }
    ],
    enemies: [
      { x: 300, y: 470, minX: 160, maxX: 440, speed: 130, type: 'car' },
      { x: 2050, y: 220, minX: 1850, maxX: 2330, speed: 100, type: 'spark' },
      { x: 2650, y: 470, minX: 2540, maxX: 2950, speed: 150, type: 'spark' }
    ],
    buttons: [
      ...row(120, 420, 450, 3), ...row(840, 1040, 450, 3), ...row(1200, 1500, 450, 4),
      { x: 1700, y: 300 }, { x: 1700, y: 380 },
      ...row(1870, 2300, 200, 5),
      ...row(2560, 2900, 450, 4),
      { x: 3120, y: 390 }, { x: 3400, y: 330 }, { x: 3680, y: 290 }, { x: 4100, y: 450 }
    ],
    batteries: [{ x: 1700, y: 125 }, { x: 2090, y: 140 }, { x: 3430, y: 260 }],
    powerups: [{ x: 1250, y: 455, type: 'spring' }]
  },

  // ───────────────────────── 5. NATALE ─────────────────────────
  {
    id: 'natale',
    num: 'Mondo 5',
    name: 'Salotto di Natale',
    icon: '🎄',
    badge: 'Speciale Natale',
    isChristmas: true,
    desc: 'Trenino impazzito, scalata controvento tra i pacchi, ponte di ghiaccio e vento a favore.',
    trait: '❄️ Vento e ghiaccio',
    hint: 'Il vento ti spinge: contrastalo in salita, sfruttalo in discesa!',
    theme: {
      skyTop: '#0f172a', skyBot: '#1e293b',
      floor: '#7f1d1d', floorTop: '#b91c1c',
      accent: '#fde047',
      light: 'rgba(253, 224, 71, 0.16)',
      goalName: 'Albero di Natale'
    },
    length: 4400,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1640, y: 450, label: 'Casetta Pan di Zenzero' },
    goal: { x: 4250, y: 334 },
    platforms: [
      { x: 0, y: 500, w: 2000, h: 120, type: 'carpet' },
      { x: 260, y: 430, w: 120, h: 70, type: 'gift', color: '#dc2626' },
      { x: 430, y: 360, w: 130, h: 28, type: 'gift', color: '#16a34a' },
      { x: 650, y: 464, w: 110, h: 36, type: 'bounce', label: 'Pallina', isBell: true },
      { x: 1100, y: 420, w: 110, h: 80, type: 'gift', color: '#2563eb' },
      { x: 1350, y: 420, w: 110, h: 80, type: 'gift', color: '#eab308' },
      { x: 1960, y: 430, w: 110, h: 28, type: 'gift', color: '#16a34a' },
      { x: 2130, y: 365, w: 110, h: 28, type: 'gift', color: '#eab308' },
      { x: 1980, y: 300, w: 110, h: 28, type: 'gift', color: '#dc2626' },
      { x: 2150, y: 235, w: 110, h: 28, type: 'gift', color: '#2563eb' },
      { x: 2330, y: 175, w: 130, h: 28, type: 'gift', color: '#7c3aed' },
      { x: 2540, y: 175, w: 300, h: 24, type: 'carpet' },
      { x: 2540, y: 163, w: 300, h: 12, type: 'slippery', color: '#bae6fd' },
      { x: 2900, y: 230, w: 110, h: 28, type: 'gift', color: '#dc2626' },
      { x: 3080, y: 290, w: 110, h: 28, type: 'gift', color: '#16a34a' },
      { x: 3260, y: 350, w: 110, h: 28, type: 'gift', color: '#eab308' },
      { x: 3480, y: 500, w: 920, h: 120, type: 'carpet' },
      { x: 3540, y: 464, w: 110, h: 36, type: 'bounce', label: 'Pallina', isBell: true },
      { x: 3820, y: 440, w: 110, h: 60, type: 'gift', color: '#2563eb' },
      { x: 4100, y: 380, w: 300, h: 240, type: 'carpet' }
    ],
    zones: [
      { type: 'wind', x: 1740, y: 0, w: 760, h: 600, dir: -1, force: 140 },
      { type: 'wind', x: 2900, y: 0, w: 560, h: 600, dir: 1, force: 170 }
    ],
    hazards: [],
    enemies: [
      { x: 520, y: 470, minX: 470, maxX: 880, speed: 75, type: 'snowball' },
      { x: 1000, y: 470, minX: 920, maxX: 1640, speed: 175, type: 'train' },
      { x: 2600, y: 145, minX: 2550, maxX: 2800, speed: 70, type: 'snowball' },
      { x: 3650, y: 470, minX: 3580, maxX: 3790, speed: 110, type: 'snowball' }
    ],
    buttons: [
      ...row(120, 220, 450, 2), { x: 320, y: 390 }, { x: 495, y: 320 }, { x: 705, y: 380 },
      { x: 1155, y: 380 }, { x: 1405, y: 380 }, ...row(1500, 1600, 450, 2),
      { x: 2015, y: 390 }, { x: 2185, y: 325 }, { x: 2035, y: 260 }, { x: 2205, y: 195 }, { x: 2395, y: 135 },
      ...row(2580, 2800, 125, 4),
      { x: 2955, y: 190 }, { x: 3135, y: 250 }, { x: 3315, y: 310 },
      ...row(3600, 3780, 420, 2), { x: 3875, y: 400 }, { x: 4150, y: 340 }
    ],
    batteries: [{ x: 495, y: 255 }, { x: 2205, y: 120 }, { x: 3135, y: 170 }],
    powerups: [{ x: 1800, y: 455, type: 'spring' }]
  }
];


