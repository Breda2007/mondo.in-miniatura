// Dati statici di Candy-Man: labirinti, temi, nemici.
// 1 = muro, 2 = cibo, 3 = super-golosità, 0 = vuoto, 4 = casa delle verdure.
// Spawn giocatore (8,12) • bonus (8,10) • uscita verdure (8,6) • porta (8,7)

export const COLS = 17;
export const ROWS = 17;
export const MAX_LIVES = 3;

export const DIRS = {
  up: { x: 0, y: -1, name: 'up' },
  down: { x: 0, y: 1, name: 'down' },
  left: { x: -1, y: 0, name: 'left' },
  right: { x: 1, y: 0, name: 'right' },
  none: { x: 0, y: 0, name: 'none' }
};
// Ordine di preferenza classico nei pareggi: su, sinistra, giù, destra
export const DIR_LIST = [DIRS.up, DIRS.left, DIRS.down, DIRS.right];
export const opposite = (d) =>
  d === DIRS.up ? DIRS.down : d === DIRS.down ? DIRS.up : d === DIRS.left ? DIRS.right : d === DIRS.right ? DIRS.left : DIRS.none;

export const PLAYER_SPAWN = { c: 8, r: 12 };
export const BONUS_TILE = { c: 8, r: 10 };
export const GHOST_EXIT = { c: 8, r: 6 };
export const HOUSE_SLOTS = [
  { c: 8, r: 6 },   // il primo nemico parte già fuori
  { c: 7, r: 8 },
  { c: 8, r: 8 },
  { c: 9, r: 8 }
];
export const CORNERS = [
  { c: 15, r: 1 }, { c: 1, r: 1 }, { c: 15, r: 15 }, { c: 1, r: 15 }
];

// Batterie dorate (dal platform) per saltare direttamente a un livello
export const UNLOCK_BATTERIES = [0, 1, 3, 6, 9];

export function entPos(e) {
  return { x: e.c + e.dir.x * e.t, y: e.r + e.dir.y * e.t };
}

export const LEVELS = [
  {
    id: 1, name: 'Regno Caramelle', short: 'Caramelle',
    tagline: 'Labirinto classico con tunnel laterali.',
    perk: 'Il lecca-lecca spaventa le verdure!',
    mechanic: 'scare',
    foodType: 'candy', powerType: 'lollipop', bonusType: 'cupcake', bonusPoints: 300,
    speed: 3.6, powerTime: 7.5, scatter: [6, 5, 4, 3], chase: [20, 22, 25, 999], release: 3.0,
    theme: {
      accent: '#ff6ec7', accent2: '#38f2ff',
      bgTop: '#3a1a66', bgBot: '#170a2e',
      floorTint: 'rgba(255,182,225,0.07)',
      wallTop: '#ff9de0', wallBot: '#b3248a', wallOutline: '#5a0f43', glow: 'rgba(255,110,199,0.55)',
      wallDash: '#fff7ad', ambient: 'sprinkles'
    },
    veggies: [
      { id: 'broccoli', name: 'Broccolo', color: '#22c55e', kind: 'cluster' },
      { id: 'carrot', name: 'Carota', color: '#fb923c', kind: 'long' },
      { id: 'spinach', name: 'Spinacio', color: '#16a34a', kind: 'round' },
      { id: 'onion', name: 'Cipolla', color: '#c084fc', kind: 'round' }
    ],
    maze: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,2,2,2,1,2,2,2,2,2,2,3,1],
      [1,2,1,1,2,1,1,2,1,2,1,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,2,1,1,1,2,1,2,1,1,2,1],
      [1,2,2,2,2,1,2,2,1,2,2,1,2,2,2,2,1],
      [1,1,1,1,2,1,0,0,0,0,0,1,2,1,1,1,1],
      [1,1,1,1,2,1,0,1,4,1,0,1,2,1,1,1,1],
      [0,0,0,0,2,0,0,4,4,4,0,0,2,0,0,0,0],
      [1,1,1,1,2,1,0,1,1,1,0,1,2,1,1,1,1],
      [1,1,1,1,2,1,0,0,0,0,0,1,2,1,1,1,1],
      [1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,1,2,0,2,1,1,2,1,1,2,1],
      [1,3,2,1,2,2,2,2,2,2,2,2,2,1,2,3,1],
      [1,1,2,1,2,1,2,1,1,1,2,1,2,1,2,1,1],
      [1,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    id: 2, name: 'Fast Food Party', short: 'Patatine',
    tagline: 'Doppi tunnel per scappare dalle verdure.',
    perk: 'Il panino spaventa le verdure!',
    mechanic: 'scare',
    foodType: 'fries', powerType: 'burger', bonusType: 'maxifries', bonusPoints: 500,
    speed: 3.85, powerTime: 7.0, scatter: [6, 5, 4, 3], chase: [20, 24, 28, 999], release: 2.7,
    theme: {
      accent: '#ffd84d', accent2: '#ef4444',
      bgTop: '#4a1620', bgBot: '#1c0a0e',
      floorTint: 'rgba(255,240,220,0.06)',
      wallTop: '#ff6b5e', wallBot: '#a11d1d', wallOutline: '#4a0a0a', glow: 'rgba(255,90,70,0.5)',
      wallDash: '#ffd84d', ambient: 'embers'
    },
    veggies: [
      { id: 'lettuce', name: 'Insalata', color: '#4ade80', kind: 'cluster' },
      { id: 'tomato', name: 'Pomodoro', color: '#ef4444', kind: 'round' },
      { id: 'cucumber', name: 'Cetriolo', color: '#16a34a', kind: 'long' },
      { id: 'celery', name: 'Sedano', color: '#84cc16', kind: 'long' }
    ],
    maze: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,2,2,2,2,2,2,2,2,2,2,3,1],
      [1,2,1,1,1,2,1,1,1,1,1,2,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1],
      [0,0,2,1,1,1,2,2,2,2,2,1,1,1,2,0,0],
      [1,2,2,2,2,1,2,1,1,1,2,1,2,2,2,2,1],
      [1,2,1,1,2,1,0,0,0,0,0,1,2,1,1,2,1],
      [1,2,1,1,2,1,0,1,4,1,0,1,2,1,1,2,1],
      [1,2,2,2,2,0,0,4,4,4,0,0,2,2,2,2,1],
      [1,2,1,1,2,1,0,1,1,1,0,1,2,1,1,2,1],
      [1,2,2,2,2,1,0,0,0,0,0,1,2,2,2,2,1],
      [1,1,1,2,1,1,2,1,1,1,2,1,1,2,1,1,1],
      [0,0,2,2,2,2,2,2,0,2,2,2,2,2,2,0,0],
      [1,3,2,1,1,2,1,1,1,1,1,2,1,1,2,3,1],
      [1,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,1],
      [1,2,1,2,2,2,1,2,2,2,1,2,2,2,1,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    id: 3, name: 'Pizzeria Pazza', short: 'Pizza',
    tagline: 'Nemici più furbi e vicoli stretti.',
    perk: 'La bibita attiva un MINI-TURBO di velocità!',
    mechanic: 'turbo',
    foodType: 'pizza', powerType: 'soda', bonusType: 'goldpizza', bonusPoints: 700,
    speed: 4.05, powerTime: 6.5, scatter: [5, 5, 4, 3], chase: [22, 25, 30, 999], release: 2.4,
    theme: {
      accent: '#fb923c', accent2: '#4ade80',
      bgTop: '#4a2112', bgBot: '#1d0d07',
      floorTint: 'rgba(239,68,68,0.10)',
      wallTop: '#e0743f', wallBot: '#8a2f10', wallOutline: '#3b1205', glow: 'rgba(251,146,60,0.5)',
      wallDash: '#fde68a', ambient: 'embers'
    },
    veggies: [
      { id: 'eggplant', name: 'Melanzana', color: '#7e22ce', kind: 'round' },
      { id: 'zucchini', name: 'Zucchina', color: '#16a34a', kind: 'long' },
      { id: 'pepper', name: 'Peperone', color: '#eab308', kind: 'round' },
      { id: 'artichoke', name: 'Carciofo', color: '#65a30d', kind: 'cluster' }
    ],
    maze: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,1,2,2,2,2,2,1,2,2,2,3,1],
      [1,2,1,1,2,1,2,1,1,1,2,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1],
      [1,2,1,2,1,1,1,2,1,2,1,1,1,2,1,2,1],
      [1,2,1,2,2,2,2,2,2,2,2,2,2,2,1,2,1],
      [1,2,1,1,2,1,0,0,0,0,0,1,2,1,1,2,1],
      [1,2,2,2,2,1,0,1,4,1,0,1,2,2,2,2,1],
      [0,0,2,1,2,0,0,4,4,4,0,0,2,1,2,0,0],
      [1,2,2,2,2,1,0,1,1,1,0,1,2,2,2,2,1],
      [1,2,1,1,2,1,0,0,0,0,0,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1],
      [1,2,1,2,1,1,2,2,0,2,2,1,1,2,1,2,1],
      [1,3,1,2,2,2,2,1,1,1,2,2,2,2,1,3,1],
      [1,2,1,1,1,2,1,1,1,1,1,2,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    id: 4, name: 'Gelateria Polare', short: 'Gelato',
    tagline: 'Verdure veloci. Per fortuna c\'è la coppa gelata.',
    perk: 'La coppa con panna CONGELA le verdure!',
    mechanic: 'freeze',
    foodType: 'icecream', powerType: 'sundae', bonusType: 'goldice', bonusPoints: 1000,
    speed: 4.25, powerTime: 6.5, scatter: [5, 4, 4, 3], chase: [25, 28, 32, 999], release: 2.1,
    theme: {
      accent: '#38f2ff', accent2: '#ff85d0',
      bgTop: '#0f3a56', bgBot: '#061825',
      floorTint: 'rgba(186,242,255,0.06)',
      wallTop: '#c9f4ff', wallBot: '#2a90c9', wallOutline: '#0b3d5e', glow: 'rgba(56,242,255,0.5)',
      wallDash: null, ambient: 'snow'
    },
    veggies: [
      { id: 'peas', name: 'Piselli', color: '#4ade80', kind: 'round' },
      { id: 'cauliflower', name: 'Cavolfiore', color: '#e2e8f0', kind: 'cluster' },
      { id: 'fennel', name: 'Finocchio', color: '#bbf7d0', kind: 'round' },
      { id: 'greenbean', name: 'Fagiolini', color: '#22c55e', kind: 'long' }
    ],
    maze: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,2,2,2,1,2,2,2,2,2,2,3,1],
      [1,2,1,1,1,2,1,2,1,2,1,2,1,1,1,2,1],
      [1,2,1,2,2,2,1,2,2,2,1,2,2,2,1,2,1],
      [1,2,1,2,1,1,1,1,2,1,1,1,1,2,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,2,1,1,0,0,0,0,0,1,1,2,1,1,1],
      [1,2,2,2,2,1,0,1,4,1,0,1,2,2,2,2,1],
      [0,0,2,1,2,0,0,4,4,4,0,0,2,1,2,0,0],
      [1,2,2,2,2,1,0,1,1,1,0,1,2,2,2,2,1],
      [1,1,1,2,1,1,0,0,0,0,0,1,1,2,1,1,1],
      [1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1],
      [1,2,1,2,1,1,1,2,0,2,1,1,1,2,1,2,1],
      [1,3,1,2,2,2,2,2,2,2,2,2,2,2,1,3,1],
      [1,2,1,1,1,2,1,1,1,1,1,2,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    id: 5, name: 'Fabbrica dei Dolci', short: 'Dolci',
    tagline: 'Portali anche in alto e in basso. Boss Cavoletto!',
    perk: 'La torta spaventa le verdure: approfittane!',
    mechanic: 'scare',
    foodType: 'donut', powerType: 'cake', bonusType: 'sweetbox', bonusPoints: 2000,
    speed: 4.5, powerTime: 6.0, scatter: [4, 4, 3, 3], chase: [28, 32, 40, 999], release: 1.8,
    theme: {
      accent: '#f59e0b', accent2: '#ff6ec7',
      bgTop: '#4a2a14', bgBot: '#1c0f07',
      floorTint: 'rgba(255,215,170,0.06)',
      wallTop: '#a8551f', wallBot: '#4d2208', wallOutline: '#1f0c02', glow: 'rgba(245,158,11,0.5)',
      wallDash: '#fff1de', ambient: 'sprinkles'
    },
    veggies: [
      { id: 'brussels', name: 'Boss Cavoletto', color: '#22c55e', kind: 'cluster', isBoss: true },
      { id: 'garlic', name: 'Aglio', color: '#f8fafc', kind: 'round' },
      { id: 'leek', name: 'Porro', color: '#86efac', kind: 'long' },
      { id: 'pumpkin', name: 'Zucca', color: '#f97316', kind: 'round' }
    ],
    maze: [
      [1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,2,2,2,2,2,2,2,2,2,2,3,1],
      [1,2,1,1,2,1,1,2,1,2,1,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,2,1,0,1,2,1,2,1,1,2,1],
      [1,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,1],
      [1,1,1,2,1,1,0,0,0,0,0,1,1,2,1,1,1],
      [1,2,2,2,2,1,0,1,4,1,0,1,2,2,2,2,1],
      [0,0,2,1,2,0,0,4,4,4,0,0,2,1,2,0,0],
      [1,2,2,2,2,1,0,1,1,1,0,1,2,2,2,2,1],
      [1,1,1,2,1,1,0,0,0,0,0,1,1,2,1,1,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,1,2,0,2,1,1,2,1,1,2,1],
      [1,3,2,2,2,2,2,2,2,2,2,2,2,2,2,3,1],
      [1,2,1,1,2,1,2,1,1,1,2,1,2,1,1,2,1],
      [1,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1]
    ]
  }
];
