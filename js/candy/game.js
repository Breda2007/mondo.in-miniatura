import {
  COLS, ROWS, MAX_LIVES, DIRS, DIR_LIST, opposite, entPos,
  PLAYER_SPAWN, BONUS_TILE, GHOST_EXIT, HOUSE_SLOTS, CORNERS,
  UNLOCK_BATTERIES, LEVELS
} from './data.js';
import { Store } from './store.js';
import { Renderer } from './render.js';

const ITEM_PALETTE = ['#ff6ec7', '#38f2ff', '#ffd84d', '#5bffb0', '#ff9f43'];
const LEVEL_EMOJI = ['🍬', '🍟', '🍕', '🍨', '🍩'];
const COMBO = [200, 400, 800, 1600];
const BUFFER_TIME = 0.7;

const wrapC = (c) => (c + COLS) % COLS;
const wrapR = (r) => (r + ROWS) % ROWS;

export class CandyGame {
  /**
   * @param {{root: HTMLElement, sound: object, getBatteries: () => number, onExit: () => void}} opts
   */
  constructor({ root, sound, getBatteries, onExit }) {
    this.root = root;
    this.sound = sound;
    this.getBatteries = getBatteries;
    this.onExit = onExit;
    this.reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.opened = false;
    this.mode = 'hub';
    this.raf = 0;
    this.lastT = 0;

    this.level = LEVELS[0];
    this.maze = [];
    this.itemColors = [];
    this.particles = [];
    this.floaters = [];
    this.ghosts = [];
    this.bonus = null;
    this.shake = 0;
    this.powerTimer = 0;
    this.player = this.makePlayer();
    this.avatar = Store.data.settings.avatar;
    this.photoImg = null;
    this.clearT = 0;
    this.deathT = 0;
    this.run = null;

    this.buildDOM();
    this.renderer = new Renderer(this.canvas);
    this.bindEvents();
    this.loadPhoto();
  }

  // ───────────────────────── DOM ─────────────────────────
  buildDOM() {
    this.root.innerHTML = `
      <section class="cm-screen cm-hub" id="cmHub"></section>
      <section class="cm-screen cm-play hidden" id="cmPlay">
        <header class="cm-hud">
          <button class="cm-icon-btn" data-act="pause" aria-label="Pausa">⏸</button>
          <div class="cm-stat"><span>Punti</span><b id="cmScore">0</b></div>
          <div class="cm-stat cm-wide"><span id="cmLevelName">Livello</span><b id="cmBest">Record 0</b></div>
          <div class="cm-hearts" id="cmHearts" aria-label="Vite"></div>
        </header>
        <div class="cm-power" id="cmPower"><i id="cmPowerFill"></i></div>
        <div class="cm-stage" id="cmStage">
          <canvas id="cmCanvas"></canvas>
          <div class="cm-overlay hidden" id="cmOverlay"></div>
          <div class="cm-toast hidden" id="cmToast"></div>
        </div>
        <div class="cm-dpad hidden" id="cmDpad">
          <button data-dir="up" aria-label="Su">▲</button>
          <button data-dir="left" aria-label="Sinistra">◀</button>
          <button data-dir="right" aria-label="Destra">▶</button>
          <button data-dir="down" aria-label="Giù">▼</button>
        </div>
        <footer class="cm-hint" id="cmHint">Scorri il dito per muoverti • Frecce/WASD su PC • P = pausa</footer>
      </section>
      <input type="file" accept="image/*" id="cmPhotoInput" hidden>
    `;
    const q = (id) => this.root.querySelector('#' + id);
    this.hub = q('cmHub');
    this.playScreen = q('cmPlay');
    this.canvas = q('cmCanvas');
    this.stage = q('cmStage');
    this.overlay = q('cmOverlay');
    this.toastEl = q('cmToast');
    this.scoreEl = q('cmScore');
    this.bestEl = q('cmBest');
    this.levelNameEl = q('cmLevelName');
    this.heartsEl = q('cmHearts');
    this.powerEl = q('cmPower');
    this.powerFill = q('cmPowerFill');
    this.dpad = q('cmDpad');
    this.hint = q('cmHint');
    this.photoInput = q('cmPhotoInput');
  }

  bindEvents() {
    // click delegati (hub, overlay, HUD)
    this.root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-act]');
      if (!t) return;
      this.action(t.dataset.act, t.dataset);
    });

    // D-pad
    this.dpad.querySelectorAll('button').forEach((b) => {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.setDir(b.dataset.dir);
      });
    });

    // swipe continuo su tutta l'area di gioco
    let origin = null;
    this.stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.cm-overlay')) return;
      this.sound.init();
      origin = { x: e.clientX, y: e.clientY };
      try { this.stage.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    });
    this.stage.addEventListener('pointermove', (e) => {
      if (!origin || this.mode !== 'playing') return;
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      const th = Math.max(18, this.renderer.ts * 0.8);
      if (Math.abs(dx) >= th || Math.abs(dy) >= th) {
        this.setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        origin = { x: e.clientX, y: e.clientY };
      }
    });
    const end = () => { origin = null; };
    this.stage.addEventListener('pointerup', end);
    this.stage.addEventListener('pointercancel', end);

    this.keyHandler = (e) => this.onKey(e);

    this.photoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) this.importPhoto(file);
      this.photoInput.value = '';
    });

    if (window.ResizeObserver) {
      new ResizeObserver(() => this.fit()).observe(this.stage);
    }
    window.addEventListener('resize', () => this.fit());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.opened && this.mode === 'playing') this.pause();
    });
  }

  fit() {
    if (!this.opened || this.playScreen.classList.contains('hidden')) return;
    const r = this.stage.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    this.renderer.resize(r.width - 4, r.height - 4);
    if (this.maze.length) this.renderer.buildStatic(this.level, this.maze);
  }

  toast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => this.toastEl.classList.add('hidden'), 2200);
  }

  // ───────────────────────── Apertura / chiusura ─────────────────────────
  open() {
    this.opened = true;
    this.root.classList.remove('hidden');
    window.addEventListener('keydown', this.keyHandler);
    this.showHub();
  }

  close() {
    this.stopLoop();
    this.opened = false;
    this.root.classList.add('hidden');
    window.removeEventListener('keydown', this.keyHandler);
    this.onExit();
  }

  showHub() {
    this.stopLoop();
    this.mode = 'hub';
    this.hideOverlay();
    this.playScreen.classList.add('hidden');
    this.hub.classList.remove('hidden');
    document.documentElement.style.setProperty('--cm-accent', '#ff6ec7');
    this.renderHub();
  }

  isUnlocked(i) {
    if (i === 0) return true;
    return this.getBatteries() >= UNLOCK_BATTERIES[i] || Store.level(LEVELS[i - 1].id).stars > 0;
  }

  endlessUnlocked() {
    return Store.level(LEVELS[2].id).stars > 0 || this.getBatteries() >= 6;
  }

  renderHub() {
    const batt = this.getBatteries();
    const s = Store.data.settings;
    const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
    const cards = LEVELS.map((lv, i) => {
      const prog = Store.level(lv.id);
      const open = this.isUnlocked(i);
      const need = UNLOCK_BATTERIES[i];
      return `
        <button class="cm-card ${open ? '' : 'locked'}" style="--c1:${lv.theme.wallTop};--c2:${lv.theme.wallBot};--ac:${lv.theme.accent}"
                data-act="${open ? 'play' : 'locked'}" data-idx="${i}">
          <span class="cm-card-emoji">${open ? LEVEL_EMOJI[i] : '🔒'}</span>
          <span class="cm-card-num">Livello ${lv.id}</span>
          <span class="cm-card-name">${lv.name}</span>
          <span class="cm-card-tag">${lv.tagline}</span>
          <span class="cm-card-foot">
            <span class="cm-stars ${prog.stars ? 'on' : ''}">${stars(prog.stars)}</span>
            <span class="cm-card-best">${open ? (prog.best ? 'Record ' + prog.best : 'Nuovo') : '🔋 ' + need + ' per saltare qui'}</span>
          </span>
        </button>`;
    }).join('');
    const endOpen = this.endlessUnlocked();
    const end = Store.data.endless;

    this.hub.innerHTML = `
      <div class="cm-hub-inner">
        <div class="cm-hub-top">
          <button class="cm-pill" data-act="exit">← Menu principale</button>
          <span class="cm-pill ghost">🔋 ${batt}/15</span>
        </div>
        <h1 class="cm-title"><span>CANDY</span>-MAN</h1>
        <p class="cm-sub">Mangia tutte le golosità, evita le verdure e prendi le super-golosità per ribaltare la sfida!</p>

        <div class="cm-section">
          <h3>Il tuo personaggio</h3>
          <div class="cm-avatars">
            <button class="cm-avatar ${s.avatar === 'candy' ? 'sel' : ''}" data-act="avatar" data-v="candy">👧<small>Candy</small></button>
            <button class="cm-avatar ${s.avatar === 'robot' ? 'sel' : ''}" data-act="avatar" data-v="robot">🤖<small>Robottino</small></button>
            <button class="cm-avatar ${s.avatar === 'photo' ? 'sel' : ''}" data-act="avatar" data-v="photo">${this.photoImg ? `<img src="${this.photoImg.src}" alt="">` : '📷'}<small>${this.photoImg ? 'Tua foto' : 'Carica foto'}</small></button>
          </div>
        </div>

        <div class="cm-section">
          <h3>Mondi <small>★ ${Store.totalStars()}/15</small></h3>
          <div class="cm-grid">${cards}</div>
        </div>

        <button class="cm-endless ${endOpen ? '' : 'locked'}" data-act="${endOpen ? 'endless' : 'locked-endless'}">
          <span class="cm-endless-ico">${endOpen ? '♾️' : '🔒'}</span>
          <span><b>Modalità Infinita</b><small>${endOpen ? `Fasi sempre più veloci • Record: fase ${end.stage || 0}, ${end.best || 0} punti` : 'Si sblocca completando la Pizzeria (livello 3)'}</small></span>
        </button>

        <div class="cm-section cm-settings">
          <label class="cm-switch"><input type="checkbox" data-set="vibrate" ${s.vibrate ? 'checked' : ''}><i></i> Vibrazione</label>
          <label class="cm-switch"><input type="checkbox" data-set="dpad" ${s.dpad ? 'checked' : ''}><i></i> Tasti direzionali</label>
        </div>
      </div>`;

    this.hub.querySelectorAll('[data-set]').forEach((el) => {
      el.addEventListener('change', () => {
        Store.data.settings[el.dataset.set] = el.checked;
        Store.save();
      });
    });
  }

  action(act, data) {
    this.sound.init();
    switch (act) {
      case 'exit': this.close(); break;
      case 'locked': {
        const i = +data.idx;
        this.toast(`Completa "${LEVELS[i - 1].short}" oppure raccogli ${UNLOCK_BATTERIES[i]} 🔋 nel platform`);
        break;
      }
      case 'locked-endless': this.toast('Completa la Pizzeria Pazza (livello 3) o raccogli 6 🔋'); break;
      case 'avatar':
        if (data.v === 'photo' && !this.photoImg) this.photoInput.click();
        else {
          this.avatar = Store.data.settings.avatar = data.v;
          Store.save();
          this.renderHub();
        }
        break;
      case 'play': this.startRun({ type: 'level', idx: +data.idx }); break;
      case 'endless': this.startRun({ type: 'endless', idx: 0 }); break;
      case 'pause': this.pause(); break;
      case 'resume': this.resume(); break;
      case 'restart': this.startRun(this.run.spec); break;
      case 'hub': this.showHub(); break;
      case 'next': this.nextStage(); break;
      case 'skip-intro': if (this.mode === 'intro') this.beginReady(); break;
      default: break;
    }
  }

  // ───────────────────────── Foto ─────────────────────────
  loadPhoto() {
    const url = Store.loadPhoto();
    if (!url) return;
    const img = new Image();
    img.onload = () => { this.photoImg = img; if (this.mode === 'hub' && this.opened) this.renderHub(); };
    img.src = url;
  }

  importPhoto(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        // ridimensiono a 160px per non riempire il localStorage
        const size = 160;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        const s = Math.min(img.width, img.height);
        g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        const url = c.toDataURL('image/jpeg', 0.85);
        Store.savePhoto(url);
        const small = new Image();
        small.onload = () => {
          this.photoImg = small;
          this.avatar = Store.data.settings.avatar = 'photo';
          Store.save();
          if (this.mode === 'hub') this.renderHub();
        };
        small.src = url;
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ───────────────────────── Avvio partita ─────────────────────────
  startRun(spec) {
    this.run = {
      spec,
      type: spec.type,
      levelIdx: spec.idx,
      stage: 0,
      score: 0,
      lives: MAX_LIVES,
      nextLifeAt: 10000
    };
    this.hub.classList.add('hidden');
    this.playScreen.classList.remove('hidden');
    this.dpad.classList.toggle('hidden', !Store.data.settings.dpad);
    this.hint.classList.remove('faded');
    this.fit();
    this.loadStage();
    this.startLoop();
  }

  nextStage() {
    const r = this.run;
    if (r.type === 'endless') { r.stage++; }
    else r.levelIdx = Math.min(LEVELS.length - 1, r.levelIdx + 1);
    this.loadStage();
  }

  loadStage() {
    const r = this.run;
    const idx = r.type === 'endless' ? r.stage % LEVELS.length : r.levelIdx;
    this.level = LEVELS[idx];
    this.boost = r.type === 'endless' ? Math.min(1.55, 1 + r.stage * 0.045) : 1;
    this.maze = this.level.maze.map((row) => [...row]);
    this.pruneUnreachable();
    this.itemColors = [];
    this.totalFood = 0;
    this.eaten = 0;
    for (let y = 0; y < ROWS; y++) {
      this.itemColors[y] = [];
      for (let x = 0; x < COLS; x++) {
        if (this.maze[y][x] === 2 || this.maze[y][x] === 3) {
          this.totalFood++;
          this.itemColors[y][x] = ITEM_PALETTE[(y * 3 + x * 7) % ITEM_PALETTE.length];
        }
      }
    }
    this.bonusShown = 0;
    this.bonus = null;
    this.powerTimer = 0;
    this.combo = 0;
    this.particles = [];
    this.floaters = [];
    this.shake = 0;
    this.phaseIdx = 0;
    this.phaseT = 0;
    this.levelTime = 0;
    this.levelDeaths = 0;
    this.levelStartScore = r.score;
    this.avatar = Store.data.settings.avatar === 'photo' && !this.photoImg ? 'candy' : Store.data.settings.avatar;
    this.resetActors();
    this.renderer.buildStatic(this.level, this.maze);
    this.applyTheme();
    this.updateHud();

    this.mode = 'intro';
    this.introT = 2.8;
    const stageLabel = r.type === 'endless' ? `Fase ${r.stage + 1}` : `Livello ${this.level.id}`;
    this.showOverlay(`
      <div class="cm-card-modal intro" data-act="skip-intro">
        <div class="cm-modal-emoji">${LEVEL_EMOJI[idx]}</div>
        <small class="cm-modal-kicker">${stageLabel}</small>
        <h2>${this.level.name}</h2>
        <p>${this.level.perk}</p>
        <div class="cm-chip">${r.type === 'endless' && this.boost > 1 ? '⚡ Velocità x' + this.boost.toFixed(2) : this.level.tagline}</div>
        <p class="cm-tap">Tocca per iniziare</p>
      </div>`);
  }

  applyTheme() {
    const t = this.level.theme;
    this.root.style.setProperty('--cm-accent', t.accent);
    this.root.style.setProperty('--cm-bg1', t.bgTop);
    this.root.style.setProperty('--cm-bg2', t.bgBot);
  }

  // Elimina il cibo non raggiungibile dallo spawn (niente livelli impossibili da completare)
  pruneUnreachable() {
    const seen = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const q = [[PLAYER_SPAWN.c, PLAYER_SPAWN.r]];
    seen[PLAYER_SPAWN.r][PLAYER_SPAWN.c] = true;
    while (q.length) {
      const [c, r] = q.pop();
      for (const d of DIR_LIST) {
        const nc = wrapC(c + d.x);
        const nr = wrapR(r + d.y);
        const v = this.maze[nr][nc];
        if (v === 1 || v === 4 || seen[nr][nc]) continue;
        seen[nr][nc] = true;
        q.push([nc, nr]);
      }
    }
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!seen[y][x] && (this.maze[y][x] === 2 || this.maze[y][x] === 3)) this.maze[y][x] = 0;
      }
    }
  }

  makePlayer() {
    return { c: PLAYER_SPAWN.c, r: PLAYER_SPAWN.r, dir: DIRS.none, t: 0, next: DIRS.none, nextAge: 0, facing: DIRS.right, runPhase: 0, chomp: 0, bleah: 0, invuln: 0 };
  }

  resetActors() {
    this.player = this.makePlayer();
    const lv = this.level;
    this.ghosts = lv.veggies.map((spec, i) => {
      const slot = HOUSE_SLOTS[i];
      const out = i === 0;
      return {
        idx: i, spec,
        state: out ? 'active' : 'house',
        fright: false,
        c: slot.c, r: slot.r, dir: out ? DIRS.left : DIRS.none, t: 0,
        px: slot.c, py: slot.r,
        wait: out ? 0 : lv.release * i,
        way: [],
        hop: i * 1.4
      };
    });
    this.powerTimer = 0;
    this.combo = 0;
  }

  beginReady() {
    this.hideOverlay();
    this.mode = 'ready';
    this.readyT = 1.0;
    this.sound.cmStart();
  }

  // ───────────────────────── Loop ─────────────────────────
  startLoop() {
    this.stopLoop();
    this.lastT = 0;
    const tick = (t) => {
      const dt = this.lastT ? Math.min(0.05, (t - this.lastT) / 1000) : 0.016;
      this.lastT = t;
      this.pollGamepad();
      this.update(dt);
      this.renderer.draw(this, t);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  pause() {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    const s = Store.data.settings;
    this.showOverlay(`
      <div class="cm-card-modal">
        <h2>⏸ Pausa</h2>
        <p>${this.level.name}</p>
        <button class="cm-btn primary" data-act="resume">Riprendi</button>
        <button class="cm-btn" data-act="restart">Ricomincia</button>
        <button class="cm-btn ghost" data-act="hub">Scegli livello</button>
      </div>`);
    void s;
  }

  resume() {
    if (this.mode !== 'paused') return;
    this.hideOverlay();
    this.mode = 'playing';
  }

  showOverlay(html) {
    this.overlay.innerHTML = html;
    this.overlay.classList.remove('hidden');
  }

  hideOverlay() {
    this.overlay.classList.add('hidden');
    this.overlay.innerHTML = '';
  }

  // ───────────────────────── Input ─────────────────────────
  onKey(e) {
    if (!this.opened) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (this.mode === 'intro') { this.beginReady(); return; }
    if (k === 'escape' || k === 'p') {
      if (this.mode === 'playing') this.pause();
      else if (this.mode === 'paused') this.resume();
      else if (this.mode === 'hub' && k === 'escape') this.close();
      return;
    }
    if (k === 'arrowup' || k === 'w') this.setDir('up');
    else if (k === 'arrowdown' || k === 's') this.setDir('down');
    else if (k === 'arrowleft' || k === 'a') this.setDir('left');
    else if (k === 'arrowright' || k === 'd') this.setDir('right');
  }

  setDir(name) {
    if (this.mode !== 'playing' && this.mode !== 'ready') return;
    const d = DIRS[name];
    if (!d) return;
    this.player.next = d;
    this.player.nextAge = 0;
    this.hint.classList.add('faded');
  }

  pollGamepad() {
    if (!navigator.getGamepads) return;
    const gp = navigator.getGamepads()[0];
    if (!gp) return;
    const ax = gp.axes[0] || 0;
    const ay = gp.axes[1] || 0;
    if (gp.buttons[12]?.pressed || ay < -0.5) this.setDir('up');
    else if (gp.buttons[13]?.pressed || ay > 0.5) this.setDir('down');
    else if (gp.buttons[14]?.pressed || ax < -0.5) this.setDir('left');
    else if (gp.buttons[15]?.pressed || ax > 0.5) this.setDir('right');
  }

  vibrate(p) {
    if (Store.data.settings.vibrate && navigator.vibrate) navigator.vibrate(p);
  }

  // ───────────────────────── Aggiornamento ─────────────────────────
  update(dt) {
    // effetti sempre vivi
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.94; p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y -= 30 * dt; f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }

    switch (this.mode) {
      case 'intro':
        this.introT -= dt;
        if (this.introT <= 0) this.beginReady();
        break;
      case 'ready':
        this.readyT -= dt;
        if (this.readyT <= 0) this.mode = 'playing';
        break;
      case 'playing': this.updatePlaying(dt); break;
      case 'dying': this.updateDying(dt); break;
      case 'clear':
        this.clearT += dt;
        if (this.clearT > 1.4) this.showClear();
        break;
      default: break;
    }
  }

  updatePlaying(dt) {
    this.levelTime += dt;
    const lv = this.level;

    // fasi scatter/chase (in pausa mentre le verdure sono spaventate)
    if (this.powerTimer > 0) {
      this.powerTimer = Math.max(0, this.powerTimer - dt);
      if (this.powerTimer === 0) for (const g of this.ghosts) g.fright = false;
    } else {
      const phases = [];
      for (let i = 0; i < lv.scatter.length; i++) { phases.push(lv.scatter[i]); phases.push(lv.chase[i]); }
      this.phaseT += dt;
      if (this.phaseIdx < phases.length - 1 && this.phaseT >= phases[this.phaseIdx]) {
        this.phaseIdx++;
        this.phaseT = 0;
        this.reverseGhosts();
      }
    }
    this.powerFill.style.width = `${(this.powerTimer / (this.powerMax || 1)) * 100}%`;
    this.powerEl.classList.toggle('on', this.powerTimer > 0);
    this.powerEl.classList.toggle('low', this.powerTimer > 0 && this.powerTimer < 2);

    // bonus a sorpresa
    const left = this.totalFood - this.eaten;
    const target = this.bonusShown === 0 ? this.totalFood * 0.33 : this.totalFood * 0.66;
    if (!this.bonus && this.bonusShown < 2 && this.eaten >= target) {
      this.bonusShown++;
      this.bonus = { col: BONUS_TILE.c, row: BONUS_TILE.r, type: lv.bonusType, timer: 9 };
    } else if (this.bonus) {
      this.bonus.timer -= dt;
      if (this.bonus.timer <= 0) this.bonus = null;
    }
    void left;

    this.updatePlayer(dt);
    this.updateGhosts(dt);
    this.checkCollisions();

    if (this.eaten >= this.totalFood && this.mode === 'playing') this.onClear();
  }

  // ── movimento a tessere ──
  canEnter(c, r, allowHouse) {
    const v = this.maze[wrapR(r)][wrapC(c)];
    return v !== 1 && (allowHouse || v !== 4);
  }

  reverse(e) {
    if (e.dir === DIRS.none) return;
    e.c = wrapC(e.c + e.dir.x);
    e.r = wrapR(e.r + e.dir.y);
    e.t = 1 - e.t;
    e.dir = opposite(e.dir);
  }

  advance(e, dist, choose, arrive) {
    let guard = 0;
    while (dist > 1e-6 && guard++ < 10) {
      if (e.dir === DIRS.none) {
        const d = choose(e, true);
        if (!d || d === DIRS.none) { e.t = 0; return; }
        e.dir = d;
        e.t = 0;
      }
      const remain = 1 - e.t;
      if (dist < remain) { e.t += dist; return; }
      dist -= remain;
      e.c = wrapC(e.c + e.dir.x);
      e.r = wrapR(e.r + e.dir.y);
      e.t = 0;
      if (arrive) arrive(e);
      e.dir = choose(e, false) || DIRS.none;
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    const lv = this.level;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.chomp > 0) p.chomp = Math.max(0, p.chomp - dt);
    if (p.next !== DIRS.none) {
      p.nextAge += dt;
      if (p.nextAge > BUFFER_TIME) p.next = DIRS.none;
    }

    // inversione immediata
    if (p.next !== DIRS.none && p.dir !== DIRS.none && p.next === opposite(p.dir)) {
      this.reverse(p);
      p.facing = p.dir;
      p.next = DIRS.none;
    }

    let speed = 5.0 * (this.powerTimer > 0 && lv.mechanic === 'turbo' ? 1.3 : 1);
    const dist = speed * dt;
    const before = p.c + ',' + p.r + ',' + p.t.toFixed(2);

    this.advance(p, dist, (e, start) => {
      const n = e.next;
      if (n !== DIRS.none && this.canEnter(e.c + n.x, e.r + n.y, false)) {
        e.facing = n;
        e.next = DIRS.none;
        return n;
      }
      if (!start && e.dir !== DIRS.none && this.canEnter(e.c + e.dir.x, e.r + e.dir.y, false)) return e.dir;
      return DIRS.none;
    }, (e) => this.eatAt(e.c, e.r));

    if (p.dir !== DIRS.none) {
      p.facing = p.dir;
      p.runPhase += dt * 15;
    }
    void before;

    if (this.powerTimer > 0 && !this.reduceMotion && Math.random() < (lv.mechanic === 'turbo' ? 0.6 : 0.3)) {
      const pos = entPos(p);
      const ts = this.renderer.ts;
      this.particles.push({
        x: (pos.x + 0.5) * ts + (Math.random() - 0.5) * 6, y: (pos.y + 0.5) * ts + (Math.random() - 0.5) * 6,
        vx: -p.facing.x * 22, vy: -p.facing.y * 22, r: 2.6, life: 0.34, max: 0.34,
        color: lv.mechanic === 'turbo' ? '#38f2ff' : ITEM_PALETTE[(Math.random() * 5) | 0],
        shape: lv.mechanic === 'turbo' ? 'ring' : 'star'
      });
    }

    // bonus (distanza dalla tessera)
    if (this.bonus) {
      const pos = entPos(p);
      if (Math.hypot(pos.x - this.bonus.col, pos.y - this.bonus.row) < 0.7) {
        const pts = lv.bonusPoints;
        this.addScore(pts);
        p.chomp = 0.4;
        this.sound.cmBonus();
        this.vibrate(25);
        this.shake = Math.max(this.shake, 5);
        this.burst(this.bonus.col, this.bonus.row, '#ffd84d', 22, 'star');
        this.floater(`+${pts}!`, this.bonus.col, this.bonus.row - 0.4, '#ffd84d', 1.4);
        this.bonus = null;
      }
    }
  }

  eatAt(c, r) {
    const v = this.maze[r][c];
    const p = this.player;
    if (v === 2) {
      this.maze[r][c] = 0;
      this.eaten++;
      this.addScore(10);
      p.chomp = 0.22;
      this.sound.cmChomp();
      this.burst(c, r, this.itemColors[r][c] || '#ffd84d', 5, 'circle');
    } else if (v === 3) {
      this.maze[r][c] = 0;
      this.eaten++;
      this.addScore(50);
      p.chomp = 0.35;
      this.activatePower();
      this.sound.cmPower(this.level.mechanic);
      this.vibrate(30);
      this.shake = Math.max(this.shake, 4.5);
      this.burst(c, r, '#ffd84d', 16, 'star');
      const msg = this.level.mechanic === 'freeze' ? 'CONGELATI!' : this.level.mechanic === 'turbo' ? 'TURBO!' : 'SUPER GOLOSA!';
      this.floater(msg, c, r - 0.4, '#38f2ff', 1.25);
    }
  }

  activatePower() {
    this.powerMax = this.level.powerTime;
    this.powerTimer = this.powerMax;
    this.combo = 0;
    for (const g of this.ghosts) {
      if (g.state === 'active') {
        g.fright = true;
        this.reverse(g);
      }
    }
  }

  // ── verdure ──
  ghostPos(g) {
    return g.state === 'house' || g.state === 'leaving' || g.state === 'entering'
      ? { x: g.px, y: g.py + (g.state === 'house' ? Math.sin(g.hop * 0.6) * 0.06 : 0) }
      : entPos(g);
  }

  reverseGhosts() {
    for (const g of this.ghosts) if (g.state === 'active' && !g.fright) this.reverse(g);
  }

  ghostTarget(g) {
    if (g.state === 'eaten') return GHOST_EXIT;
    const lv = this.level;
    const scatter = this.phaseIdx % 2 === 0;
    if (scatter) return CORNERS[g.idx % 4];
    const pp = entPos(this.player);
    const pt = { c: Math.round(pp.x), r: Math.round(pp.y) };
    const f = this.player.facing === DIRS.none ? DIRS.right : this.player.facing;
    switch (g.idx) {
      case 1: return { c: pt.c + f.x * 4, r: pt.r + f.y * 4 };
      case 2: {
        const ref = { c: pt.c + f.x * 2, r: pt.r + f.y * 2 };
        const ch = this.ghosts[0];
        const cp = this.ghostPos(ch);
        return { c: ref.c * 2 - Math.round(cp.x), r: ref.r * 2 - Math.round(cp.y) };
      }
      case 3: {
        const gp = this.ghostPos(g);
        return Math.hypot(gp.x - pp.x, gp.y - pp.y) > 6 ? pt : CORNERS[3];
      }
      default: void lv; return pt;
    }
  }

  ghostChoose(g, start) {
    if (g.state !== 'active' && g.state !== 'eaten') return DIRS.none;
    const opts = DIR_LIST.filter((d) => {
      if (!start && g.dir !== DIRS.none && d === opposite(g.dir)) return false;
      return this.canEnter(g.c + d.x, g.r + d.y, false);
    });
    if (opts.length === 0) {
      const back = opposite(g.dir);
      return back !== DIRS.none && this.canEnter(g.c + back.x, g.r + back.y, false) ? back : DIRS.none;
    }
    if (opts.length === 1) return opts[0];
    if (g.fright && g.state === 'active') return opts[(Math.random() * opts.length) | 0];
    const tg = this.ghostTarget(g);
    let best = opts[0];
    let bd = Infinity;
    for (const d of opts) {
      const dx = g.c + d.x - tg.c;
      const dy = g.r + d.y - tg.r;
      const dd = dx * dx + dy * dy;
      if (dd < bd) { bd = dd; best = d; }
    }
    return best;
  }

  updateGhosts(dt) {
    const lv = this.level;
    const base = lv.speed * this.boost;
    const freeze = this.powerTimer > 0 && lv.mechanic === 'freeze';
    const left = this.totalFood - this.eaten;

    for (const g of this.ghosts) {
      const frozen = freeze && g.fright && g.state === 'active';
      if (!frozen) g.hop += dt * 11;

      if (g.state === 'house') {
        g.wait -= dt;
        if (g.wait <= 0) this.startLeaving(g);
      } else if (g.state === 'leaving' || g.state === 'entering') {
        this.moveScript(g, dt);
      } else {
        let sp = base;
        if (g.state === 'eaten') sp = Math.max(8, base * 2.3);
        else if (g.fright) sp = frozen ? 0 : base * 0.55;
        else if (g.idx === 0 && left < 25) sp = base * 1.1;
        if (sp > 0) {
          this.advance(g, sp * dt, (e, s) => this.ghostChoose(e, s), (e) => {
            if (e.state === 'eaten' && e.c === GHOST_EXIT.c && e.r === GHOST_EXIT.r) {
              e.state = 'entering';
              e.dir = DIRS.none;
              e.px = GHOST_EXIT.c; e.py = GHOST_EXIT.r;
              e.way = [[8, 7], [8, 8]];
            }
          });
        }
      }
    }
  }

  startLeaving(g) {
    g.state = 'leaving';
    g.way = g.px !== 8 ? [[8, g.py], [8, 7], [8, 6]] : [[8, 7], [8, 6]];
  }

  moveScript(g, dt) {
    let dist = 3.8 * dt;
    while (dist > 0 && g.way.length) {
      const [wx, wy] = g.way[0];
      const dx = wx - g.px;
      const dy = wy - g.py;
      const d = Math.hypot(dx, dy);
      if (d <= dist) { g.px = wx; g.py = wy; dist -= d; g.way.shift(); }
      else { g.px += (dx / d) * dist; g.py += (dy / d) * dist; dist = 0; }
    }
    if (g.way.length) return;
    if (g.state === 'leaving') {
      g.state = 'active';
      g.fright = false;
      g.c = GHOST_EXIT.c; g.r = GHOST_EXIT.r; g.t = 0;
      g.dir = Math.random() < 0.5 ? DIRS.left : DIRS.right;
    } else {
      g.state = 'house';
      g.wait = 1.1;
      g.px = 8; g.py = 8;
    }
  }

  // ── collisioni ──
  checkCollisions() {
    const p = this.player;
    const pp = entPos(p);
    for (const g of this.ghosts) {
      if (g.state !== 'active') continue;
      const gp = entPos(g);
      if (Math.hypot(pp.x - gp.x, pp.y - gp.y) > 0.6) continue;
      if (g.fright) {
        const pts = COMBO[Math.min(this.combo, COMBO.length - 1)];
        this.combo++;
        this.addScore(pts);
        g.state = 'eaten';
        g.fright = false;
        p.chomp = 0.35;
        this.sound.cmGhost(this.combo);
        this.vibrate(20);
        this.shake = Math.max(this.shake, 4);
        this.burst(gp.x, gp.y, '#38f2ff', 14, 'star');
        this.floater(`+${pts}`, gp.x, gp.y - 0.3, '#38f2ff', 1.2 + this.combo * 0.12);
      } else if (p.invuln <= 0) {
        this.die();
        return;
      }
    }
  }

  die() {
    const r = this.run;
    this.mode = 'dying';
    this.deathT = 0;
    r.lives = Math.max(0, r.lives - 1);
    this.levelDeaths++;
    this.player.bleah = 1.2;
    this.powerTimer = 0;
    this.sound.cmDie();
    this.vibrate([60, 40, 80]);
    this.shake = 8;
    const pp = entPos(this.player);
    this.burst(pp.x, pp.y, '#4ade80', 14, 'circle');
    this.floater('BLEAH!', pp.x, pp.y - 0.5, '#4ade80', 1.3);
    this.updateHud();
  }

  updateDying(dt) {
    this.deathT += dt;
    if (this.deathT < 1.1) return;
    if (this.run.lives <= 0) { this.gameOver(); return; }
    const keep = this.maze;
    this.resetActors();
    this.maze = keep;
    this.player.invuln = 2;
    this.mode = 'ready';
    this.readyT = 1.2;
    this.bonus = null;
    this.phaseT = 0;
  }

  // ── fine livello ──
  onClear() {
    this.mode = 'clear';
    this.clearT = 0;
    this.powerTimer = 0;
    this.bonus = null;
    this.sound.cmClear();
    this.vibrate([30, 30, 30, 30, 60]);
    this.confetti();
  }

  showClear() {
    if (this.mode !== 'clear') return;
    this.mode = 'clearscreen';
    const r = this.run;
    const timeBonus = Math.max(0, Math.round((100 - this.levelTime) * 10));
    r.score += timeBonus;
    let extra = '';
    if (r.lives < MAX_LIVES) { r.lives++; extra = '<div class="cm-chip good">+1 ❤ cuore bonus!</div>'; }
    this.updateHud();

    let starsHtml = '';
    let hasNext;
    if (r.type === 'level') {
      const stars = this.levelDeaths === 0 ? 3 : this.levelDeaths === 1 ? 2 : 1;
      Store.recordLevel(this.level.id, stars, r.score - this.levelStartScore);
      starsHtml = `<div class="cm-bigstars">${[1, 2, 3].map((n) => `<i class="${n <= stars ? 'on' : ''}" style="--d:${n * 0.18}s">★</i>`).join('')}</div>`;
      hasNext = r.levelIdx < LEVELS.length - 1;
    } else {
      Store.data.endless.stage = Math.max(Store.data.endless.stage, r.stage + 1);
      Store.data.endless.best = Math.max(Store.data.endless.best, r.score);
      Store.save();
      hasNext = true;
    }
    const nextLabel = hasNext ? (r.type === 'endless' ? 'Prossima fase ▶' : 'Prossimo livello ▶') : 'Hai finito tutti i mondi!';
    this.showOverlay(`
      <div class="cm-card-modal">
        <small class="cm-modal-kicker">${r.type === 'endless' ? 'Fase ' + (r.stage + 1) : 'Livello ' + this.level.id} completato</small>
        <h2>🎉 Fantastico!</h2>
        ${starsHtml}
        <div class="cm-stats">
          <div><span>Tempo</span><b>${Math.round(this.levelTime)}s</b></div>
          <div><span>Bonus tempo</span><b>+${timeBonus}</b></div>
          <div><span>Punteggio</span><b>${r.score}</b></div>
        </div>
        ${extra}
        ${hasNext ? `<button class="cm-btn primary" data-act="next">${nextLabel}</button>` : `<p class="cm-win">${nextLabel} 🏆</p>`}
        <button class="cm-btn" data-act="restart">Rigioca</button>
        <button class="cm-btn ghost" data-act="hub">Scegli livello</button>
      </div>`);
  }

  gameOver() {
    this.mode = 'over';
    const r = this.run;
    this.sound.cmOver();
    if (r.type === 'endless') {
      Store.data.endless.best = Math.max(Store.data.endless.best, r.score);
      Store.data.endless.stage = Math.max(Store.data.endless.stage, r.stage);
      Store.save();
    } else {
      const prev = Store.level(this.level.id);
      if (r.score - this.levelStartScore > prev.best) Store.recordLevel(this.level.id, 0, r.score - this.levelStartScore);
    }
    this.showOverlay(`
      <div class="cm-card-modal">
        <div class="cm-modal-emoji">🥦</div>
        <h2>Troppe verdure!</h2>
        <p>${r.type === 'endless' ? 'Fase raggiunta: ' + (r.stage + 1) + ' • ' : ''}Punteggio: <b>${r.score}</b></p>
        <button class="cm-btn primary" data-act="restart">Riprova</button>
        <button class="cm-btn ghost" data-act="hub">Scegli livello</button>
      </div>`);
  }

  // ── punteggio e HUD ──
  addScore(n) {
    const r = this.run;
    r.score += n;
    if (r.score >= r.nextLifeAt) {
      r.nextLifeAt += 10000;
      if (r.lives < 5) { r.lives++; this.floater('+1 ❤', 8, 12, '#ff6b8b', 1.3); }
    }
    this.updateHud();
  }

  updateHud() {
    const r = this.run;
    if (!r) return;
    this.scoreEl.textContent = r.score;
    const best = Math.max(Store.bestScore(), r.score);
    this.bestEl.textContent = 'Record ' + best;
    this.levelNameEl.textContent = r.type === 'endless' ? `Fase ${r.stage + 1} • ${this.level.short}` : `${this.level.id} • ${this.level.short}`;
    const maxHearts = Math.max(MAX_LIVES, r.lives);
    this.heartsEl.innerHTML = Array.from({ length: maxHearts }, (_, i) =>
      `<span class="${i < r.lives ? 'on' : ''}">❤</span>`).join('');
  }

  // ── effetti ──
  burst(c, r, color, n, shape) {
    const ts = this.renderer.ts;
    const cx = (c + 0.5) * ts;
    const cy = (r + 0.5) * ts;
    for (let i = 0; i < n; i++) {
      if (this.particles.length > 220) break;
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const s = 34 + Math.random() * 78;
      this.particles.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2.2 + Math.random() * 2.8, color, shape, life: 0.5 + Math.random() * 0.3, max: 0.8 });
    }
  }

  confetti() {
    const ts = this.renderer.ts;
    for (let i = 0; i < 70; i++) {
      this.particles.push({
        x: Math.random() * COLS * ts, y: -10 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 120, r: 3 + Math.random() * 3,
        color: ITEM_PALETTE[i % ITEM_PALETTE.length], shape: 'star', life: 2.2, max: 2.2
      });
    }
  }

  floater(text, c, r, color, scale = 1) {
    const ts = this.renderer.ts;
    this.floaters.push({ text, x: (c + 0.5) * ts, y: (r + 0.5) * ts, color, scale, life: 1.1, max: 1.1 });
  }
}
