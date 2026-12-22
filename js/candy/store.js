// Salvataggi di Candy-Man (separati da quelli del platform).
const KEY = 'candyman_v2';
const PHOTO_KEY = 'candyman_photo_v1';

const defaults = () => ({
  levels: {},                       // id -> { stars, best }
  endless: { best: 0, stage: 0 },
  settings: { avatar: 'candy', vibrate: true, dpad: false }
});

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw) return defaults();
    const d = defaults();
    return {
      levels: raw.levels || d.levels,
      endless: { ...d.endless, ...(raw.endless || {}) },
      settings: { ...d.settings, ...(raw.settings || {}) }
    };
  } catch (e) {
    return defaults();
  }
}

export const Store = {
  data: read(),
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* storage pieno o bloccato */ }
  },
  level(id) {
    return this.data.levels[id] || { stars: 0, best: 0 };
  },
  recordLevel(id, stars, score) {
    const prev = this.level(id);
    this.data.levels[id] = { stars: Math.max(prev.stars, stars), best: Math.max(prev.best, score) };
    this.save();
  },
  totalStars() {
    return Object.values(this.data.levels).reduce((n, l) => n + (l.stars || 0), 0);
  },
  bestScore() {
    const lv = Object.values(this.data.levels).reduce((m, l) => Math.max(m, l.best || 0), 0);
    return Math.max(lv, this.data.endless.best || 0);
  },
  loadPhoto() {
    try { return localStorage.getItem(PHOTO_KEY) || null; } catch (e) { return null; }
  },
  savePhoto(dataUrl) {
    try {
      if (dataUrl) localStorage.setItem(PHOTO_KEY, dataUrl);
      else localStorage.removeItem(PHOTO_KEY);
    } catch (e) { /* ignora */ }
  }
};
