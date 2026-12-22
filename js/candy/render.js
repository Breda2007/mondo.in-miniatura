import { COLS, ROWS, entPos } from './data.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function star(ctx, cx, cy, R, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? R * 0.45 : R;
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ts = 24;
    this.dpr = 1;
    this.bg = document.createElement('canvas');
    this.ambient = Array.from({ length: 34 }, () => ({
      x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), p: Math.random() * TAU, c: Math.random()
    }));
    this.last = 0;
    this.level = null;
    this.maze = null;
  }

  resize(availW, availH) {
    this.ts = Math.max(12, Math.floor(Math.min(availW / COLS, availH / ROWS)));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = COLS * this.ts;
    const h = ROWS * this.ts;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.bg.width = this.canvas.width;
    this.bg.height = this.canvas.height;
    if (this.level && this.maze) this.buildStatic(this.level, this.maze);
  }

  // Livello statico (pavimento + muri a "tubo" luminoso) disegnato una sola volta
  buildStatic(level, maze) {
    this.level = level;
    this.maze = maze;
    const g = this.bg.getContext('2d');
    const ts = this.ts;
    const w = this.w;
    const h = this.h;
    const t = level.theme;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    const bgGrad = g.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, t.bgTop);
    bgGrad.addColorStop(1, t.bgBot);
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, w, h);

    g.fillStyle = t.floorTint;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r + c) % 2 === 0) g.fillRect(c * ts, r * ts, ts, ts);
      }
    }

    // casa delle verdure
    g.fillStyle = 'rgba(0,0,0,0.38)';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (maze[r][c] === 4) { rr(g, c * ts + 2, r * ts + 2, ts - 4, ts - 4, ts * 0.3); g.fill(); }
      }
    }
    g.strokeStyle = t.accent2;
    g.lineWidth = Math.max(2.5, ts * 0.13);
    g.lineCap = 'round';
    g.shadowColor = t.accent2;
    g.shadowBlur = ts * 0.4;
    g.beginPath();
    g.moveTo(8 * ts + ts * 0.18, 7 * ts + ts * 0.5);
    g.lineTo(8 * ts + ts * 0.82, 7 * ts + ts * 0.5);
    g.stroke();
    g.shadowBlur = 0;

    // muri a tubo
    const wall = (c, r) => r >= 0 && r < ROWS && c >= 0 && c < COLS && maze[r][c] === 1;
    const pipes = (width) => {
      g.beginPath();
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!wall(c, r)) continue;
          const cx = (c + 0.5) * ts;
          const cy = (r + 0.5) * ts;
          g.moveTo(cx, cy);
          g.lineTo(cx + 0.01, cy);
          if (wall(c + 1, r)) { g.moveTo(cx, cy); g.lineTo(cx + ts, cy); }
          if (wall(c, r + 1)) { g.moveTo(cx, cy); g.lineTo(cx, cy + ts); }
        }
      }
      g.lineWidth = width;
      g.stroke();
    };
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // alone + contorno
    g.strokeStyle = t.wallOutline;
    g.shadowColor = t.glow;
    g.shadowBlur = ts * 0.7;
    pipes(ts * 0.92);
    g.shadowBlur = 0;
    // corpo con sfumatura
    const wg = g.createLinearGradient(0, 0, 0, h);
    wg.addColorStop(0, t.wallTop);
    wg.addColorStop(1, t.wallBot);
    g.strokeStyle = wg;
    pipes(ts * 0.76);
    // strisce decorative (stile bastoncino)
    if (t.wallDash) {
      g.save();
      g.setLineDash([ts * 0.16, ts * 0.34]);
      g.lineCap = 'butt';
      g.strokeStyle = t.wallDash;
      g.globalAlpha = 0.55;
      g.beginPath();
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!wall(c, r)) continue;
          const cx = (c + 0.5) * ts;
          const cy = (r + 0.5) * ts;
          if (wall(c + 1, r)) { g.moveTo(cx, cy); g.lineTo(cx + ts, cy); }
          if (wall(c, r + 1)) { g.moveTo(cx, cy); g.lineTo(cx, cy + ts); }
        }
      }
      g.lineWidth = ts * 0.14;
      g.stroke();
      g.restore();
    }
    // riflesso lucido
    g.save();
    g.translate(-ts * 0.1, -ts * 0.14);
    g.strokeStyle = 'rgba(255,255,255,0.42)';
    g.lineCap = 'round';
    pipes(ts * 0.13);
    g.restore();

    // vignettatura
    const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(5,2,12,0.55)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
  }

  draw(game, time) {
    const ctx = this.ctx;
    const ts = this.ts;
    const dt = Math.min(0.05, (time - this.last) / 1000 || 0.016);
    this.last = time;
    const t = game.level.theme;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.save();
    if (game.shake > 0 && !game.reduceMotion) {
      ctx.translate((Math.random() - 0.5) * game.shake * 1.5, (Math.random() - 0.5) * game.shake * 1.5);
    }
    ctx.drawImage(this.bg, 0, 0, this.w, this.h);

    this.drawAmbient(ctx, t, dt, game);

    // cibo
    const maze = game.maze;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = maze[r][c];
        if (cell === 2) this.food(ctx, (c + 0.5) * ts, (r + 0.5) * ts, game.level.foodType, game.itemColors[r][c]);
        else if (cell === 3) this.powerUp(ctx, (c + 0.5) * ts, (r + 0.5) * ts, game.level.powerType, time);
      }
    }
    if (game.bonus) this.bonus(ctx, game.bonus, time);

    for (const gh of game.ghosts) this.ghost(ctx, gh, game, time);
    this.player(ctx, game, time);

    // particelle
    for (const p of game.particles) {
      const k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = k;
      ctx.fillStyle = p.color;
      if (p.shape === 'star') { star(ctx, p.x, p.y, p.r * 1.5, p.life * 4); ctx.fill(); }
      else if (p.shape === 'ring') {
        ctx.strokeStyle = p.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (2 - k), 0, TAU); ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + k * 0.6), 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    // testi fluttuanti
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const f of game.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / (f.max * 0.5)));
      ctx.font = `800 ${Math.round(ts * 0.62 * f.scale)}px system-ui, sans-serif`;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = 'rgba(20,6,40,0.92)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    if (game.mode === 'ready' || game.mode === 'intro') {
      const pulse = 1 + Math.sin(time * 0.012) * 0.06;
      ctx.save();
      ctx.translate(this.w / 2, 10.5 * ts);
      ctx.scale(pulse, pulse);
      ctx.font = `900 ${Math.round(ts * 1.15)}px system-ui, sans-serif`;
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(20,6,40,0.9)';
      ctx.strokeText('PRONTI?', 0, 0);
      const tg = ctx.createLinearGradient(0, -ts, 0, ts);
      tg.addColorStop(0, '#fff6a6'); tg.addColorStop(1, t.accent);
      ctx.fillStyle = tg;
      ctx.fillText('PRONTI?', 0, 0);
      ctx.restore();
    }

    if (game.mode === 'clear') {
      ctx.fillStyle = `rgba(255,255,255,${0.25 * Math.abs(Math.sin(game.clearT * 9))})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    ctx.restore();
  }

  drawAmbient(ctx, t, dt, game) {
    if (t.ambient === 'none') return;
    const ts = this.ts;
    const colors = ['#ff6ec7', '#38f2ff', '#ffd84d', '#5bffb0', '#ff9f43'];
    for (const a of this.ambient) {
      const spd = game.reduceMotion ? 0 : dt;
      if (t.ambient === 'embers') {
        a.y -= 0.035 * a.s * spd;
        if (a.y < -0.02) { a.y = 1.02; a.x = Math.random(); }
        ctx.fillStyle = `rgba(255,${150 + Math.floor(a.c * 90)},60,0.5)`;
        ctx.beginPath();
        ctx.arc(a.x * this.w + Math.sin(a.p + a.y * 8) * 6, a.y * this.h, ts * 0.06 * a.s, 0, TAU);
        ctx.fill();
      } else if (t.ambient === 'snow') {
        a.y += 0.04 * a.s * spd;
        if (a.y > 1.02) { a.y = -0.02; a.x = Math.random(); }
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(a.x * this.w + Math.sin(a.p + a.y * 6) * 8, a.y * this.h, ts * 0.075 * a.s, 0, TAU);
        ctx.fill();
      } else {
        a.y += 0.03 * a.s * spd;
        a.p += 2 * spd;
        if (a.y > 1.02) { a.y = -0.02; a.x = Math.random(); }
        ctx.save();
        ctx.translate(a.x * this.w, a.y * this.h);
        ctx.rotate(a.p);
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = colors[Math.floor(a.c * colors.length)];
        ctx.fillRect(-ts * 0.11, -ts * 0.035, ts * 0.22, ts * 0.07);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ───────── cibo ─────────
  food(ctx, cx, cy, type, color) {
    const s = Math.max(4, this.ts * 0.2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(30,8,50,0.85)';
    if (type === 'candy') {
      ctx.fillStyle = color;
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + sd * s * 1.45, cy - s * 0.65);
        ctx.lineTo(cx + sd * s * 0.55, cy);
        ctx.lineTo(cx + sd * s * 1.45, cy + s * 0.65);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.85, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.arc(cx - s * 0.25, cy - s * 0.25, s * 0.25, 0, TAU); ctx.fill();
    } else if (type === 'fries') {
      const cols = ['#fde047', '#facc15', '#eab308'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = cols[i];
        const hx = cx - s * 0.75 + i * s * 0.55;
        const hh = s * (1.55 + (i === 1 ? 0.3 : 0));
        ctx.fillRect(hx, cy - hh / 2, s * 0.42, hh);
        ctx.strokeRect(hx, cy - hh / 2, s * 0.42, hh);
      }
    } else if (type === 'pizza') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 1.1); ctx.lineTo(cx - s, cy - s * 0.8); ctx.lineTo(cx + s, cy - s * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.85); ctx.lineTo(cx - s * 0.7, cy - s * 0.45); ctx.lineTo(cx + s * 0.7, cy - s * 0.45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(cx - s * 0.2, cy - s * 0.1, s * 0.24, 0, TAU); ctx.arc(cx + s * 0.22, cy + s * 0.22, s * 0.22, 0, TAU); ctx.fill();
    } else if (type === 'icecream') {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.92, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(cx - s * 0.3, cy - s * 0.3, s * 0.28, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.arc(cx, cy, s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2b1912';
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.32, 0, TAU); ctx.fill();
    }
  }

  powerUp(ctx, cx, cy, type, time) {
    const pulse = 1 + Math.sin(time * 0.008) * 0.14;
    const r = this.ts * 0.36 * pulse;
    ctx.save();
    ctx.translate(cx, cy);
    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.8);
    aura.addColorStop(0, 'rgba(255,216,77,0.75)');
    aura.addColorStop(1, 'rgba(255,216,77,0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,8,50,0.9)';
    ctx.lineWidth = 1.4;
    if (type === 'lollipop') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, this.ts * 0.1); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, r * 0.4); ctx.lineTo(0, r * 1.4); ctx.stroke();
      const gr = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
      gr.addColorStop(0, '#ffd84d'); gr.addColorStop(0.55, '#ff6ec7'); gr.addColorStop(1, '#38f2ff');
      ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(30,8,50,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.2; a += 0.25) {
        const sr = (a / (Math.PI * 3.2)) * r * 0.75;
        const px = Math.cos(a + time * 0.004) * sr; const py = Math.sin(a + time * 0.004) * sr;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (type === 'burger') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(0, -r * 0.15, r * 0.96, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4ade80'; ctx.fillRect(-r * 0.96, -r * 0.15, r * 1.92, r * 0.26);
      ctx.fillStyle = '#78350f'; ctx.fillRect(-r * 0.9, r * 0.1, r * 1.8, r * 0.34);
      ctx.fillStyle = '#f59e0b'; rr(ctx, -r * 0.92, r * 0.44, r * 1.84, r * 0.34, 3); ctx.fill(); ctx.stroke();
    } else if (type === 'soda') {
      ctx.fillStyle = '#38f2ff';
      ctx.beginPath(); ctx.moveTo(-r * 0.72, -r * 0.65); ctx.lineTo(r * 0.72, -r * 0.65); ctx.lineTo(r * 0.5, r * 0.92); ctx.lineTo(-r * 0.5, r * 0.92); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5cbf'; ctx.fillRect(-r * 0.6, -r * 0.1, r * 1.2, r * 0.32);
      ctx.fillStyle = '#fff';
      const bo = (time * 0.015) % (r * 0.6);
      ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.75 - bo, 2, 0, TAU); ctx.arc(r * 0.25, -r * 0.9 - bo * 0.7, 1.8, 0, TAU); ctx.fill();
    } else if (type === 'sundae') {
      ctx.fillStyle = '#38f2ff';
      ctx.beginPath(); ctx.moveTo(-r * 0.78, 0); ctx.lineTo(r * 0.78, 0); ctx.lineTo(r * 0.48, r * 0.92); ctx.lineTo(-r * 0.48, r * 0.92); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.8, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, -r * 0.98, r * 0.3, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#fb7185';
      rr(ctx, -r * 0.86, -r * 0.2, r * 1.72, r * 1.05, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff1f2'; ctx.fillRect(-r * 0.84, -r * 0.32, r * 1.68, r * 0.32);
      ctx.fillStyle = '#38f2ff'; ctx.fillRect(-r * 0.14, -r * 0.92, r * 0.28, r * 0.62);
      const fl = 1 + Math.sin(time * 0.025) * 0.25;
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath(); ctx.ellipse(0, -r * 1.15, r * 0.22 * fl, r * 0.32 * fl, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  bonus(ctx, b, time) {
    const ts = this.ts;
    const cx = (b.col + 0.5) * ts;
    const cy = (b.row + 0.5) * ts + Math.sin(time * 0.008) * 3;
    const r = ts * 0.45;
    const blink = b.timer < 2 && Math.floor(time / 120) % 2 === 0;
    if (blink) return;
    ctx.save();
    ctx.translate(cx, cy);
    const aura = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.9);
    aura.addColorStop(0, 'rgba(255,224,102,0.95)');
    aura.addColorStop(0.55, 'rgba(255,110,199,0.4)');
    aura.addColorStop(1, 'rgba(255,216,77,0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd84d';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.6;
    star(ctx, 0, 0, r * 1.15, time * 0.002); ctx.fill(); ctx.stroke();
    const t = b.type;
    if (t === 'cupcake') {
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(-r * 0.38, r * 0.05, r * 0.76, r * 0.45);
      ctx.fillStyle = '#ff6ec7'; ctx.beginPath(); ctx.arc(0, 0, r * 0.44, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, -r * 0.46, r * 0.16, 0, TAU); ctx.fill();
    } else if (t === 'maxifries') {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-r * 0.35, -r * 0.48, r * 0.2, r * 0.55); ctx.fillRect(-r * 0.08, -r * 0.56, r * 0.2, r * 0.62); ctx.fillRect(r * 0.18, -r * 0.44, r * 0.2, r * 0.5);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-r * 0.42, -r * 0.05, r * 0.84, r * 0.55);
    } else if (t === 'goldpizza') {
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(0, 0, r * 0.56, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.44, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-r * 0.18, -r * 0.12, r * 0.12, 0, TAU); ctx.arc(r * 0.18, r * 0.14, r * 0.12, 0, TAU); ctx.fill();
    } else if (t === 'goldice') {
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.moveTo(-r * 0.34, 0); ctx.lineTo(r * 0.34, 0); ctx.lineTo(0, r * 0.62); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff85d0'; ctx.beginPath(); ctx.arc(0, -r * 0.16, r * 0.36, 0, TAU); ctx.fill();
      ctx.fillStyle = '#38f2ff'; ctx.beginPath(); ctx.arc(0, -r * 0.45, r * 0.26, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#ec4899'; ctx.fillRect(-r * 0.48, -r * 0.36, r * 0.96, r * 0.78);
      ctx.fillStyle = '#ffd84d'; ctx.fillRect(-r * 0.1, -r * 0.36, r * 0.2, r * 0.78); ctx.fillRect(-r * 0.48, -r * 0.08, r * 0.96, r * 0.18);
    }
    ctx.restore();
  }

  // Disegna una funzione anche sul lato opposto del tunnel, per un wrap senza salti
  wrapped(ctx, x, y, fn) {
    const ts = this.ts;
    fn((x + 0.5) * ts, (y + 0.5) * ts);
    if (x < 0.6) fn((x + COLS + 0.5) * ts, (y + 0.5) * ts);
    else if (x > COLS - 1.6) fn((x - COLS + 0.5) * ts, (y + 0.5) * ts);
    if (y < 0.6) fn((x + 0.5) * ts, (y + ROWS + 0.5) * ts);
    else if (y > ROWS - 1.6) fn((x + 0.5) * ts, (y - ROWS + 0.5) * ts);
  }

  // ───────── protagonista ─────────
  player(ctx, game, time) {
    const p = game.player;
    const pos = entPos(p);
    const ts = this.ts;
    const rad = ts * 0.48;
    const moving = p.dir.name !== 'none';
    const bounce = moving ? Math.sin(p.runPhase) : Math.sin(time * 0.005) * 0.3;
    const dead = game.mode === 'dying';
    const k = dead ? Math.max(0, 1 - game.deathT / 1.1) : 1;

    this.wrapped(ctx, pos.x, pos.y, (cx, cy) => {
      ctx.save();
      ctx.translate(cx, cy - Math.abs(bounce) * 1.8);
      if (dead) ctx.rotate(game.deathT * 9);
      ctx.scale((1 + bounce * 0.08) * k, (1 - bounce * 0.08) * k);
      if (p.invuln > 0 && Math.floor(time / 90) % 2 === 0) ctx.globalAlpha = 0.45;

      if (game.powerTimer > 0) {
        const ag = ctx.createRadialGradient(0, 0, rad * 0.5, 0, 0, rad * 1.7);
        ag.addColorStop(0, 'rgba(255,216,77,0.85)');
        ag.addColorStop(0.5, 'rgba(255,110,199,0.45)');
        ag.addColorStop(1, 'rgba(56,242,255,0)');
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.arc(0, 0, rad * 1.7, 0, TAU); ctx.fill();
      }

      const avatar = game.avatar;
      if (avatar === 'photo' && game.photoImg) this.avatarPhoto(ctx, game, rad, time);
      else if (avatar === 'robot') this.avatarRobot(ctx, game, rad, time);
      else this.avatarCandy(ctx, game, rad, time);
      ctx.restore();
    });
  }

  avatarPhoto(ctx, game, rad, time) {
    const img = game.photoImg;
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.clip();
    const asp = img.width / img.height;
    let dw = rad * 2; let dh = rad * 2;
    if (asp > 1) dw = dh * asp; else dh = dw / asp;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    if (game.player.bleah > 0) { ctx.fillStyle = 'rgba(123,237,159,0.45)'; ctx.fillRect(-rad, -rad, rad * 2, rad * 2); }
    ctx.restore();
    ctx.strokeStyle = game.powerTimer > 0 ? '#ffd84d' : '#f1f5f9';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#fff';
    star(ctx, Math.cos(time * 0.004) * rad, Math.sin(time * 0.004) * rad, rad * 0.24); ctx.fill();
  }

  avatarRobot(ctx, game, rad, time) {
    const p = game.player;
    const f = p.facing;
    const bg = ctx.createLinearGradient(0, -rad, 0, rad);
    bg.addColorStop(0, p.bleah > 0 ? '#9be7a8' : '#5fd0ff');
    bg.addColorStop(1, p.bleah > 0 ? '#3a9a58' : '#1d7fa8');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#0e3b52';
    ctx.lineWidth = 1.6;
    rr(ctx, -rad * 0.95, -rad * 0.8, rad * 1.9, rad * 1.75, rad * 0.55); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    rr(ctx, -rad * 0.72, -rad * 0.52, rad * 1.44, rad * 0.78, rad * 0.3); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -rad * 0.8); ctx.lineTo(Math.sin(time * 0.006) * 2, -rad * 1.15); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(Math.sin(time * 0.006) * 2, -rad * 1.2, rad * 0.14, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    const lx = f.x * rad * 0.1; const ly = f.y * rad * 0.08;
    if (p.bleah > 0) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
      for (const ex of [-rad * 0.33, rad * 0.33]) {
        ctx.beginPath(); ctx.moveTo(ex - 4, -rad * 0.2 - 4); ctx.lineTo(ex + 4, -rad * 0.2 + 4); ctx.moveTo(ex + 4, -rad * 0.2 - 4); ctx.lineTo(ex - 4, -rad * 0.2 + 4); ctx.stroke();
      }
    } else {
      ctx.fillStyle = game.powerTimer > 0 ? '#ffffff' : '#fde047';
      ctx.beginPath(); ctx.arc(-rad * 0.33 + lx, -rad * 0.2 + ly, rad * 0.17, 0, TAU); ctx.arc(rad * 0.33 + lx, -rad * 0.2 + ly, rad * 0.17, 0, TAU); ctx.fill();
    }
    if (p.chomp > 0) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(0, rad * 0.55, rad * 0.3, rad * (0.08 + 0.2 * Math.abs(Math.sin(p.chomp * 14))), 0, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = '#0e3b52'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, rad * 0.42, rad * 0.26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }

  avatarCandy(ctx, game, rad, time) {
    const p = game.player;
    const f = p.facing;
    const hurt = p.bleah > 0;
    ctx.lineCap = 'round';
    ctx.fillStyle = '#d99e32'; ctx.strokeStyle = '#5c3a0a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, rad * 0.12, rad * 1.05, rad * 1.06, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5cb69';
    rr(ctx, -rad * 1.03, -rad * 0.08, rad * 0.42, rad * 1.15, rad * 0.2); ctx.fill();
    rr(ctx, rad * 0.61, -rad * 0.08, rad * 0.42, rad * 1.15, rad * 0.2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, rad * 0.88, rad * 0.58, Math.PI * 1.08, Math.PI * 1.92); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hurt ? '#d2f5ba' : '#ffe1c4'; ctx.strokeStyle = '#7c4a2d';
    ctx.beginPath(); ctx.arc(0, rad * 0.04, rad * 0.76, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5cb69';
    ctx.beginPath(); ctx.arc(0, -rad * 0.06, rad * 0.82, Math.PI * 1.12, Math.PI * 1.88); ctx.fill();
    const hb = ctx.createLinearGradient(-rad, -rad, rad, -rad);
    hb.addColorStop(0, '#e2e8f0'); hb.addColorStop(0.5, '#fbcfe8'); hb.addColorStop(1, '#bae6fd');
    ctx.strokeStyle = hb; ctx.lineWidth = Math.max(2.6, rad * 0.23);
    ctx.beginPath(); ctx.arc(0, -rad * 0.02, rad * 0.83, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    const tw = (Math.sin(time * 0.012) + 1) * 0.5;
    [-0.45, -0.15, 0.15, 0.45].forEach((a, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#fff' : '#38f2ff';
      star(ctx, Math.sin(a) * rad * 0.83, -Math.cos(a) * rad * 0.83 - rad * 0.02, rad * (i % 2 === 0 ? 0.11 + tw * 0.1 : 0.21 - tw * 0.1)); ctx.fill();
    });
    ctx.fillStyle = hurt ? 'rgba(74,222,128,0.55)' : (game.powerTimer > 0 ? 'rgba(255,85,145,0.6)' : 'rgba(255,118,155,0.45)');
    ctx.beginPath(); ctx.ellipse(-rad * 0.42, rad * 0.2, rad * 0.16, rad * 0.1, 0, 0, TAU); ctx.ellipse(rad * 0.42, rad * 0.2, rad * 0.16, rad * 0.1, 0, 0, TAU); ctx.fill();
    const lx = f.x * rad * 0.11; const ly = f.y * rad * 0.09;
    if (hurt) {
      const rot = time * 0.015;
      for (const ex of [-rad * 0.28, rad * 0.28]) {
        ctx.save(); ctx.translate(ex, -rad * 0.02); ctx.rotate(rot);
        ctx.strokeStyle = '#2d1b14'; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let a = 0; a < Math.PI * 3.5; a += 0.35) {
          const sr = (a / (Math.PI * 3.5)) * rad * 0.17;
          if (a === 0) ctx.moveTo(Math.cos(a) * sr, Math.sin(a) * sr); else ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
        }
        ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = '#4a1c28'; ctx.beginPath(); ctx.arc(0, rad * 0.35, rad * 0.22, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.ellipse(0, rad * 0.5, rad * 0.14, rad * 0.19, 0, 0, TAU); ctx.fill();
    } else {
      if (game.powerTimer > 0) {
        ctx.fillStyle = '#ffd84d'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1;
        star(ctx, -rad * 0.28 + lx, -rad * 0.02 + ly, rad * 0.2); ctx.fill(); ctx.stroke();
        star(ctx, rad * 0.28 + lx, -rad * 0.02 + ly, rad * 0.2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#2d1b14';
        ctx.beginPath(); ctx.arc(-rad * 0.27 + lx, -rad * 0.02 + ly, rad * 0.135, 0, TAU); ctx.arc(rad * 0.27 + lx, -rad * 0.02 + ly, rad * 0.135, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-rad * 0.3 + lx, -rad * 0.06 + ly, rad * 0.05, 0, TAU); ctx.arc(rad * 0.24 + lx, -rad * 0.06 + ly, rad * 0.05, 0, TAU); ctx.fill();
      }
      if (p.chomp > 0) {
        ctx.fillStyle = '#d6336c';
        ctx.beginPath(); ctx.ellipse(0, rad * 0.34, rad * 0.2, rad * (0.08 + 0.14 * Math.abs(Math.sin(p.chomp * 14))), 0, 0, TAU); ctx.fill();
      } else {
        ctx.strokeStyle = '#9c3658'; ctx.lineWidth = Math.max(1.6, rad * 0.095);
        ctx.beginPath(); ctx.arc(0, rad * 0.24, rad * 0.2, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
      }
    }
  }

  // ───────── verdure ─────────
  ghost(ctx, gh, game, time) {
    if (game.mode === 'dying') return;
    const pos = game.ghostPos(gh);
    const ts = this.ts;
    const r = ts * 0.44;
    const eaten = gh.state === 'eaten' || gh.state === 'entering';
    const frozen = game.powerTimer > 0 && game.level.mechanic === 'freeze' && gh.fright;
    const flash = game.powerTimer > 0 && game.powerTimer < 2.2 && Math.floor(time / 130) % 2 === 0;
    const hop = frozen || eaten ? 0 : Math.abs(Math.sin(gh.hop)) * 2.4;

    this.wrapped(ctx, pos.x, pos.y, (cx, cy) => {
      ctx.save();
      ctx.translate(cx + (gh.fright && !frozen ? Math.sin(time * 0.05 + gh.hop) * 1.6 : 0), cy - hop);
      if (eaten) {
        // solo occhi fluttuanti
        ctx.globalAlpha = 0.95;
        this.face(ctx, r, gh.dir, 'eyes');
        ctx.restore();
        return;
      }
      // ombra a terra
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(0, r * 0.95 + hop, r * 0.7, r * 0.17, 0, 0, TAU); ctx.fill();
      // piedini
      const fl = frozen ? 0 : Math.sin(gh.hop) * 2.5;
      ctx.fillStyle = '#1f1033';
      ctx.beginPath(); ctx.ellipse(-r * 0.34, r * 0.88 + fl * 0.4, r * 0.22, r * 0.13, 0, 0, TAU); ctx.ellipse(r * 0.34, r * 0.88 - fl * 0.4, r * 0.22, r * 0.13, 0, 0, TAU); ctx.fill();

      if (gh.fright && !frozen) {
        ctx.fillStyle = flash ? '#ff85d0' : '#60a5fa';
        ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(r * 0.65, -r * 0.45, r * 0.15, 0, TAU); ctx.fill();
        this.face(ctx, r, gh.dir, 'scared');
      } else {
        if (game.level.theme.ambient !== 'none' || true) {
          ctx.shadowColor = frozen ? '#7dd3fc' : 'rgba(0,0,0,0)';
          ctx.shadowBlur = frozen ? 10 : 0;
        }
        this.body(ctx, gh, r, time);
        ctx.shadowBlur = 0;
        this.face(ctx, r, gh.dir, frozen ? 'frozen' : 'angry');
        if (frozen) {
          ctx.fillStyle = flash ? 'rgba(255,255,255,0.6)' : 'rgba(125,211,252,0.5)';
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          rr(ctx, -r * 1.08, -r * 1.08, r * 2.16, r * 2.16, 5); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath(); ctx.moveTo(-r * 0.78, -r * 0.3); ctx.lineTo(-r * 0.3, -r * 0.78); ctx.stroke();
        }
      }
      ctx.restore();
    });
  }

  body(ctx, gh, r, time) {
    const v = gh.spec;
    ctx.strokeStyle = '#1e102e';
    ctx.lineWidth = 1.6;
    if (v.kind === 'cluster') {
      ctx.fillStyle = '#d9f99d';
      rr(ctx, -r * 0.3, r * 0.08, r * 0.6, r * 0.72, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = v.color;
      ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 0.56, 0, TAU); ctx.arc(-r * 0.46, -r * 0.05, r * 0.42, 0, TAU); ctx.arc(r * 0.46, -r * 0.05, r * 0.42, 0, TAU); ctx.fill(); ctx.stroke();
    } else if (v.kind === 'long') {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(-r * 0.22, -r * 0.8, r * 0.18, r * 0.3, -0.4, 0, TAU); ctx.ellipse(r * 0.22, -r * 0.8, r * 0.18, r * 0.3, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = v.color;
      rr(ctx, -r * 0.6, -r * 0.56, r * 1.2, r * 1.4, r * 0.48); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(0, -r * 0.8, r * 0.32, r * 0.17, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = v.color;
      ctx.beginPath(); ctx.arc(0, r * 0.04, r * 0.84, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.32, r * 0.2, r * 0.11, -0.5, 0, TAU); ctx.fill();
    if (v.isBoss) {
      ctx.fillStyle = '#ffd84d'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.68); ctx.lineTo(-r * 0.6, -r * 1.22); ctx.lineTo(-r * 0.2, -r * 0.92); ctx.lineTo(0, -r * 1.32);
      ctx.lineTo(r * 0.2, -r * 0.92); ctx.lineTo(r * 0.6, -r * 1.22); ctx.lineTo(r * 0.5, -r * 0.68); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  face(ctx, r, dir, mood) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#180d29'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(-r * 0.27, -r * 0.05, r * 0.22, 0, TAU); ctx.arc(r * 0.27, -r * 0.05, r * 0.22, 0, TAU); ctx.fill(); ctx.stroke();
    const look = mood === 'angry' || mood === 'eyes';
    const lx = look ? dir.x * r * 0.1 : 0; const ly = look ? dir.y * r * 0.1 : 0;
    ctx.fillStyle = '#180d29';
    ctx.beginPath(); ctx.arc(-r * 0.27 + lx, -r * 0.05 + ly, r * 0.1, 0, TAU); ctx.arc(r * 0.27 + lx, -r * 0.05 + ly, r * 0.1, 0, TAU); ctx.fill();
    if (mood === 'scared' || mood === 'frozen') {
      ctx.strokeStyle = mood === 'frozen' ? '#0c4a6e' : '#fff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-r * 0.34, r * 0.32); ctx.lineTo(-r * 0.16, r * 0.2); ctx.lineTo(0, r * 0.34); ctx.lineTo(r * 0.16, r * 0.2); ctx.lineTo(r * 0.34, r * 0.32); ctx.stroke();
    } else if (mood === 'angry') {
      ctx.strokeStyle = '#180d29'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.48, -r * 0.3); ctx.lineTo(-r * 0.1, -r * 0.17); ctx.moveTo(r * 0.48, -r * 0.3); ctx.lineTo(r * 0.1, -r * 0.17); ctx.stroke();
    }
  }
}
