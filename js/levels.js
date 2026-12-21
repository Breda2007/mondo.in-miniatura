export const WORLDS = [
  {
    id: 'cameretta',
    num: 'Mondo 1',
    name: 'La Cameretta',
    icon: '🧸',
    desc: 'Pantofole giganti, libri, mattoncini Lego e cuscini rimbalzanti.',
    theme: {
      skyTop: '#2a213d',
      skyBot: '#4c3863',
      floor: '#8b5e3c',
      floorTop: '#b07b50',
      accent: '#f59e0b',
      light: 'rgba(255, 224, 150, 0.14)',
      goalName: 'Scatola dei Giocattoli'
    },
    length: 3600,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1820, y: 450, label: 'Lampada Notturna' },
    goal: { x: 3420, y: 390 },
    platforms: [
      { x: 0, y: 500, w: 620, h: 120, type: 'wood' },
      { x: 240, y: 430, w: 120, h: 24, type: 'book', color: '#e11d48' },
      { x: 430, y: 360, w: 130, h: 26, type: 'lego', color: '#eab308' },
      { x: 690, y: 460, w: 110, h: 32, type: 'bounce', label: 'Cuscino' },
      { x: 860, y: 340, w: 220, h: 28, type: 'book', color: '#2563eb' },
      { x: 1140, y: 500, w: 560, h: 120, type: 'wood' },
      { x: 1260, y: 390, w: 140, h: 26, type: 'lego', color: '#16a34a' },
      { x: 1460, y: 310, w: 150, h: 26, type: 'book', color: '#9333ea' },
      { x: 1740, y: 500, w: 420, h: 120, type: 'wood' },
      { x: 2220, y: 450, w: 110, h: 32, type: 'bounce', label: 'Cuscino' },
      { x: 2400, y: 330, w: 200, h: 28, type: 'lego', color: '#ef4444' },
      { x: 2660, y: 260, w: 180, h: 28, type: 'book', color: '#0284c7' },
      { x: 2900, y: 500, w: 720, h: 120, type: 'wood' },
      { x: 3020, y: 400, w: 140, h: 26, type: 'lego', color: '#f97316' }
    ],
    enemies: [
      { x: 480, y: 470, minX: 320, maxX: 590, speed: 75, type: 'dust' },
      { x: 1350, y: 470, minX: 1160, maxX: 1660, speed: 155, type: 'car' },
      { x: 2460, y: 300, minX: 2410, maxX: 2570, speed: 70, type: 'dust' },
      { x: 3100, y: 470, minX: 2940, maxX: 3300, speed: 95, type: 'dust' }
    ],
    buttons: [
      { x: 280, y: 390 }, { x: 320, y: 390 }, { x: 480, y: 320 },
      { x: 740, y: 350 }, { x: 920, y: 300 }, { x: 980, y: 300 },
      { x: 1320, y: 350 }, { x: 1520, y: 270 }, { x: 1920, y: 450 },
      { x: 2270, y: 340 }, { x: 2480, y: 290 }, { x: 2740, y: 220 },
      { x: 3080, y: 360 }, { x: 3260, y: 450 }
    ],
    batteries: [
      { x: 495, y: 270 },
      { x: 1535, y: 220 },
      { x: 2750, y: 170 }
    ],
    powerups: [{ x: 1960, y: 455, type: 'spring' }]
  },
  {
    id: 'cucina',
    num: 'Mondo 2',
    name: 'La Cucina',
    icon: '🍳',
    desc: 'Tostapane catapulta, vapore delle pentole e olio scivoloso.',
    theme: {
      skyTop: '#2c1e1a',
      skyBot: '#57362b',
      floor: '#cbd5e1',
      floorTop: '#f1f5f9',
      accent: '#fb923c',
      light: 'rgba(255, 210, 140, 0.16)',
      goalName: 'Scatola dei Biscotti'
    },
    length: 3700,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1860, y: 450, label: 'Timer da Cucina' },
    goal: { x: 3520, y: 390 },
    platforms: [
      { x: 0, y: 500, w: 640, h: 120, type: 'marble' },
      { x: 300, y: 488, w: 190, h: 12, type: 'slippery', color: '#eab308' },
      { x: 700, y: 460, w: 110, h: 40, type: 'bounce', label: 'Tostapane' },
      { x: 880, y: 310, w: 240, h: 28, type: 'wood' },
      { x: 1180, y: 500, w: 260, h: 120, type: 'marble' },
      { x: 1500, y: 420, w: 110, h: 28, type: 'bounce', label: 'Spugna' },
      { x: 1680, y: 500, w: 480, h: 120, type: 'marble' },
      { x: 1980, y: 488, w: 160, h: 12, type: 'slippery', color: '#eab308' },
      { x: 2230, y: 380, w: 180, h: 26, type: 'wood' },
      { x: 2480, y: 300, w: 190, h: 26, type: 'wood' },
      { x: 2740, y: 440, w: 110, h: 40, type: 'bounce', label: 'Tostapane' },
      { x: 2940, y: 280, w: 200, h: 28, type: 'wood' },
      { x: 3180, y: 500, w: 540, h: 120, type: 'marble' }
    ],
    enemies: [
      { x: 520, y: 470, minX: 200, maxX: 600, speed: 85, type: 'dust' },
      { x: 960, y: 280, minX: 890, maxX: 1090, speed: 80, type: 'dust' },
      { x: 1760, y: 470, minX: 1700, maxX: 2100, speed: 100, type: 'dust' },
      { x: 3320, y: 470, minX: 3200, maxX: 3450, speed: 115, type: 'car' }
    ],
    buttons: [
      { x: 350, y: 450 }, { x: 420, y: 450 }, { x: 750, y: 340 },
      { x: 960, y: 270 }, { x: 1030, y: 270 }, { x: 1550, y: 320 },
      { x: 2040, y: 450 }, { x: 2310, y: 340 }, { x: 2560, y: 260 },
      { x: 2790, y: 320 }, { x: 3020, y: 240 }, { x: 3340, y: 450 }
    ],
    batteries: [
      { x: 1000, y: 215 },
      { x: 2570, y: 210 },
      { x: 3040, y: 190 }
    ],
    powerups: [{ x: 1290, y: 455, type: 'spring' }]
  },
  {
    id: 'bagno',
    num: 'Mondo 3',
    name: 'Il Bagno',
    icon: '🛁',
    desc: 'Piastrelle lucide, paperelle rimbalzanti e bolle di sapone.',
    theme: {
      skyTop: '#0f293a',
      skyBot: '#1d4e68',
      floor: '#7dd3fc',
      floorTop: '#e0f2fe',
      accent: '#38bdf8',
      light: 'rgba(186, 230, 253, 0.16)',
      goalName: 'Barchetta di Carta'
    },
    length: 3650,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1850, y: 450, label: 'Saponetta Profumata' },
    goal: { x: 3480, y: 390 },
    platforms: [
      { x: 0, y: 500, w: 560, h: 120, type: 'tile' },
      { x: 640, y: 440, w: 120, h: 28, type: 'bubble' },
      { x: 830, y: 380, w: 120, h: 28, type: 'bubble' },
      { x: 1020, y: 450, w: 110, h: 32, type: 'bounce', label: 'Paperella' },
      { x: 1210, y: 320, w: 220, h: 28, type: 'tile' },
      { x: 1500, y: 420, w: 120, h: 28, type: 'bubble' },
      { x: 1700, y: 500, w: 420, h: 120, type: 'tile' },
      { x: 2200, y: 440, w: 110, h: 32, type: 'bounce', label: 'Paperella' },
      { x: 2390, y: 330, w: 120, h: 28, type: 'bubble' },
      { x: 2590, y: 280, w: 120, h: 28, type: 'bubble' },
      { x: 2790, y: 360, w: 220, h: 28, type: 'tile' },
      { x: 3090, y: 500, w: 580, h: 120, type: 'tile' }
    ],
    enemies: [
      { x: 420, y: 470, minX: 250, maxX: 520, speed: 80, type: 'dust' },
      { x: 1280, y: 290, minX: 1220, maxX: 1400, speed: 85, type: 'dust' },
      { x: 2860, y: 330, minX: 2800, maxX: 2980, speed: 95, type: 'dust' },
      { x: 3260, y: 470, minX: 3120, maxX: 3420, speed: 110, type: 'dust' }
    ],
    buttons: [
      { x: 690, y: 390 }, { x: 880, y: 330 }, { x: 1070, y: 340 },
      { x: 1280, y: 280 }, { x: 1350, y: 280 }, { x: 1550, y: 370 },
      { x: 2250, y: 330 }, { x: 2440, y: 280 }, { x: 2640, y: 230 },
      { x: 2880, y: 320 }, { x: 3250, y: 450 }
    ],
    batteries: [
      { x: 890, y: 260 },
      { x: 1320, y: 220 },
      { x: 2650, y: 175 }
    ],
    powerups: [{ x: 1940, y: 455, type: 'spring' }]
  },
  {
    id: 'garage',
    num: 'Mondo 4',
    name: 'Il Garage',
    icon: '🔧',
    desc: 'Banco da lavoro, nastri trasportatori e scatoloni sospesi.',
    theme: {
      skyTop: '#18181b',
      skyBot: '#3f3f46',
      floor: '#52525b',
      floorTop: '#71717a',
      accent: '#facc15',
      light: 'rgba(250, 204, 21, 0.12)',
      goalName: 'Cassetta Attrezzi'
    },
    length: 3750,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1880, y: 450, label: 'Torcia LED' },
    goal: { x: 3560, y: 390 },
    platforms: [
      { x: 0, y: 500, w: 580, h: 120, type: 'metal' },
      { x: 640, y: 440, w: 260, h: 28, type: 'conveyor', dir: 1 },
      { x: 960, y: 360, w: 220, h: 28, type: 'conveyor', dir: -1 },
      { x: 1240, y: 460, w: 110, h: 32, type: 'bounce', label: 'Molla' },
      { x: 1430, y: 310, w: 220, h: 28, type: 'metal' },
      { x: 1720, y: 500, w: 460, h: 120, type: 'metal' },
      { x: 2250, y: 420, w: 240, h: 28, type: 'conveyor', dir: 1 },
      { x: 2560, y: 330, w: 220, h: 28, type: 'metal' },
      { x: 2850, y: 450, w: 110, h: 32, type: 'bounce', label: 'Molla' },
      { x: 3040, y: 300, w: 180, h: 28, type: 'metal' },
      { x: 3240, y: 500, w: 540, h: 120, type: 'metal' }
    ],
    enemies: [
      { x: 400, y: 470, minX: 240, maxX: 540, speed: 120, type: 'car' },
      { x: 1500, y: 280, minX: 1440, maxX: 1620, speed: 95, type: 'dust' },
      { x: 2620, y: 300, minX: 2570, maxX: 2740, speed: 105, type: 'dust' },
      { x: 3360, y: 470, minX: 3260, maxX: 3500, speed: 135, type: 'car' }
    ],
    buttons: [
      { x: 720, y: 390 }, { x: 800, y: 390 }, { x: 1040, y: 310 },
      { x: 1290, y: 340 }, { x: 1520, y: 260 }, { x: 2020, y: 450 },
      { x: 2340, y: 370 }, { x: 2650, y: 280 }, { x: 2900, y: 340 },
      { x: 3120, y: 250 }, { x: 3400, y: 450 }
    ],
    batteries: [
      { x: 1070, y: 255 },
      { x: 1540, y: 210 },
      { x: 3130, y: 200 }
    ],
    powerups: [{ x: 1960, y: 455, type: 'spring' }]
  },
  {
    id: 'natale',
    num: 'Mondo 5',
    name: 'Salotto di Natale',
    icon: '🎄',
    badge: 'Speciale Natale',
    isChristmas: true,
    desc: 'Pacchi regalo, palline rimbalzanti, brina scivolosa e Trenino Natalizio.',
    theme: {
      skyTop: '#0f172a',
      skyBot: '#1e293b',
      floor: '#7f1d1d',
      floorTop: '#b91c1c',
      accent: '#fde047',
      light: 'rgba(253, 224, 71, 0.16)',
      goalName: 'Albero di Natale'
    },
    length: 3800,
    spawn: { x: 80, y: 420 },
    checkpoint: { x: 1900, y: 450, label: 'Casetta Pan di Zenzero' },
    goal: { x: 3600, y: 370 },
    platforms: [
      { x: 0, y: 500, w: 620, h: 120, type: 'carpet' },
      { x: 260, y: 430, w: 120, h: 70, type: 'gift', color: '#dc2626' },
      { x: 430, y: 360, w: 130, h: 28, type: 'gift', color: '#16a34a' },
      { x: 690, y: 450, w: 110, h: 36, type: 'bounce', label: 'Pallina', isBell: true },
      { x: 880, y: 320, w: 220, h: 28, type: 'gift', color: '#2563eb' },
      { x: 1170, y: 500, w: 540, h: 120, type: 'carpet' },
      { x: 1290, y: 488, w: 240, h: 12, type: 'slippery', color: '#bae6fd' },
      { x: 1780, y: 500, w: 460, h: 120, type: 'carpet' },
      { x: 2300, y: 440, w: 110, h: 36, type: 'bounce', label: 'Pallina', isBell: true },
      { x: 2490, y: 320, w: 200, h: 28, type: 'gift', color: '#eab308' },
      { x: 2760, y: 250, w: 190, h: 28, type: 'gift', color: '#dc2626' },
      { x: 3020, y: 500, w: 800, h: 120, type: 'carpet' }
    ],
    enemies: [
      { x: 520, y: 470, minX: 390, maxX: 600, speed: 75, type: 'snowball' },
      { x: 1450, y: 470, minX: 1200, maxX: 1680, speed: 155, type: 'train' },
      { x: 2550, y: 290, minX: 2500, maxX: 2660, speed: 80, type: 'snowball' },
      { x: 3260, y: 470, minX: 3060, maxX: 3480, speed: 120, type: 'snowball' }
    ],
    buttons: [
      { x: 310, y: 390 }, { x: 480, y: 320 }, { x: 745, y: 340 },
      { x: 960, y: 280 }, { x: 1030, y: 280 }, { x: 1380, y: 450 },
      { x: 1460, y: 450 }, { x: 2020, y: 450 }, { x: 2355, y: 330 },
      { x: 2580, y: 280 }, { x: 2840, y: 210 }, { x: 3300, y: 450 }
    ],
    batteries: [
      { x: 495, y: 270 },
      { x: 1560, y: 360 },
      { x: 2855, y: 160 }
    ],
    powerups: [{ x: 2000, y: 455, type: 'spring' }]
  }
];
