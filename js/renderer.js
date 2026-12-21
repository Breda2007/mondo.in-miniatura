import { drawBackdrop, drawHazards, drawZonesBack, drawZonesFront } from './scenery.js';

const TAU = Math.PI * 2;

function shade(hex, amt) {
  // schiarisce (amt>0) o scurisce (amt<0) un colore #rrggbb
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function star(ctx, x, y, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.snowflakes = Array.from({ length: 80 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 700,
      r: 1.2 + Math.random() * 3,
      sp: 25 + Math.random() * 55
    }));
    this.motes = Array.from({ length: 36 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 600,
      r: 0.8 + Math.random() * 2,
      sp: 4 + Math.random() * 10,
      ph: Math.random() * TAU
    }));
    this._vig = null;
    this._vigKey = '';
  }

  vignette(W, H) {
    const key = W + 'x' + H;
    if (this._vigKey !== key) {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(8,5,18,0.55)');
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      this._vig = c;
      this._vigKey = key;
    }
    return this._vig;
  }

  draw(state, time) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const lvl = state.level;
    const t = lvl.theme;
    const accent = t.accent || '#38bdf8';

    const scale = H / 600;
    const viewW = W / scale;
    const camX = Math.max(0, Math.min(lvl.length - viewW, state.cameraX));

    ctx.save();
    ctx.scale(scale, scale);

    // Screen shake
    if (state.shake > 0) {
      const s = state.shake * 9;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }

    // 1. Cielo / sfondo stanza
    const sky = ctx.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, t.skyTop);
    sky.addColorStop(1, t.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, viewW + 40, 640);

    // Scenografia specifica del mondo (finestre, mobili, oggetti di scena)
    drawBackdrop(ctx, lvl, camX, viewW, time);

    // Pulviscolo che fluttua nella luce
    ctx.fillStyle = 'rgba(255,248,220,0.55)';
    for (const m of this.motes) {
      const mx = ((m.x - camX * 0.25 + Math.sin(time * 0.5 + m.ph) * 20) % viewW + viewW) % viewW;
      const my = (m.y - time * m.sp + 6000) % 600;
      ctx.globalAlpha = 0.15 + 0.35 * Math.abs(Math.sin(time * 0.8 + m.ph));
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Luci di Natale (bokeh)
    if (lvl.isChristmas) {
      const colors = ['#ef4444', '#22c55e', '#fde047', '#38bdf8'];
      for (let i = 0; i < 24; i++) {
        const raw = (i * 190) - camX * 0.45;
        const bx = ((raw % (viewW + 200)) + viewW + 200) % (viewW + 200) - 100;
        const by = 80 + Math.sin(i * 1.7 + time) * 35 + (i % 3) * 60;
        const r = 16 + (i % 3) * 6;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, r * 1.6);
        g.addColorStop(0, colors[i % 4]);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.3 + 0.2 * Math.sin(time * 2.5 + i);
        ctx.beginPath();
        ctx.arc(bx, by, r * 1.6, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 3. Piano di gioco
    ctx.save();
    ctx.translate(-camX, 0);

    drawZonesBack(ctx, state, camX, viewW, time);

    for (const plat of state.platforms) {
      if (plat.broken) continue;
      if (plat.x + plat.w < camX - 80 || plat.x > camX + viewW + 80) continue;

      const yOff = plat.bounceAnim ? Math.sin(plat.bounceAnim * Math.PI) * 8 : 0;
      const py = plat.y + yOff;

      // ombra proiettata
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.roundRect(plat.x + 6, py + plat.h - 2, plat.w - 4, 12, 6);
      ctx.fill();

      if (plat.type === 'bounce') {
        const squash = plat.bounceAnim ? Math.sin(plat.bounceAnim * Math.PI) * 5 : 0;
        const base = plat.isBell ? '#dc2626' : '#f43f5e';
        const g = ctx.createLinearGradient(0, py, 0, py + plat.h);
        g.addColorStop(0, shade(base, 0.3));
        g.addColorStop(1, shade(base, -0.25));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(plat.x - squash, py, plat.w + squash * 2, plat.h, 14);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.roundRect(plat.x + 12, py + 5, plat.w - 24, 7, 4);
        ctx.fill();
        // bottone cucito al centro
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.arc(plat.x + plat.w / 2, py + plat.h / 2 + 2, 4, 0, TAU);
        ctx.fill();
      } else if (plat.type === 'bubble') {
        const wob = Math.sin(time * 3 + plat.x) * 1.5;
        const g = ctx.createLinearGradient(0, py, 0, py + plat.h);
        g.addColorStop(0, 'rgba(224,242,254,0.6)');
        g.addColorStop(1, 'rgba(125,211,252,0.3)');
        ctx.fillStyle = g;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = plat.timer !== undefined ? 0.5 + 0.5 * Math.abs(Math.sin(time * 18)) : 1;
        ctx.beginPath();
        ctx.roundRect(plat.x, py + wob, plat.w, plat.h, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.ellipse(plat.x + 18, py + wob + 8, 9, 3.5, -0.2, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (plat.type === 'slippery') {
        const base = plat.color || '#eab308';
        const g = ctx.createLinearGradient(0, py, 0, py + plat.h);
        g.addColorStop(0, shade(base, 0.35));
        g.addColorStop(1, base);
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, 8);
        ctx.fill();
        ctx.globalAlpha = 1;
        // lucido che scorre
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        const sh = (time * 60) % (plat.w + 40);
        ctx.beginPath();
        ctx.roundRect(plat.x + sh - 30, py + 3, 22, 4, 2);
        ctx.fill();
      } else if (plat.type === 'moving') {
        if (plat.style === 'lift') {
          // funi fino al soffitto + carrucole
          ctx.strokeStyle = 'rgba(212,212,216,0.6)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(plat.x + 10, py); ctx.lineTo(plat.x + 10, -10);
          ctx.moveTo(plat.x + plat.w - 10, py); ctx.lineTo(plat.x + plat.w - 10, -10);
          ctx.stroke();
          const lg = ctx.createLinearGradient(0, py, 0, py + plat.h);
          lg.addColorStop(0, '#71717a');
          lg.addColorStop(1, '#3f3f46');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.roundRect(plat.x, py, plat.w, plat.h, 5);
          ctx.fill();
          ctx.save();
          ctx.beginPath(); ctx.rect(plat.x, py + 6, plat.w, 10); ctx.clip();
          for (let sx = plat.x - 20; sx < plat.x + plat.w + 20; sx += 22) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.moveTo(sx, py + 16); ctx.lineTo(sx + 11, py + 16); ctx.lineTo(sx + 19, py + 6); ctx.lineTo(sx + 8, py + 6); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.fillRect(plat.x + 3, py, plat.w - 6, 2.5);
        } else {
          // vagoncino di un trenino giocattolo
          const base = plat.color || '#ef4444';
          const dir = (plat.dx || 1) >= 0 ? 1 : -1;
          const bg = ctx.createLinearGradient(0, py, 0, py + plat.h);
          bg.addColorStop(0, shade(base, 0.3));
          bg.addColorStop(1, shade(base, -0.25));
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.roundRect(plat.x, py, plat.w, plat.h - 4, 7);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.fillRect(plat.x + 4, py + 1, plat.w - 8, 3);
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          for (let wx = plat.x + 14; wx < plat.x + plat.w - 18; wx += 26) {
            ctx.beginPath(); ctx.roundRect(wx, py + 8, 14, 7, 2); ctx.fill();
          }
          for (const wxp of [plat.x + 20, plat.x + plat.w - 20]) {
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(wxp, py + plat.h - 2, 8, 0, TAU); ctx.fill();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            const a = time * 9 * dir;
            ctx.beginPath();
            ctx.moveTo(wxp - Math.cos(a) * 5, py + plat.h - 2 - Math.sin(a) * 5);
            ctx.lineTo(wxp + Math.cos(a) * 5, py + plat.h - 2 + Math.sin(a) * 5);
            ctx.stroke();
          }
          // fumino
          if (Math.floor(time * 3) % 2 === 0 || true) {
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            const t = (time * 1.2) % 1;
            ctx.beginPath(); ctx.arc(plat.x + (dir > 0 ? plat.w - 10 : 10) - dir * t * 14, py - 6 - t * 18, 3 + t * 5, 0, TAU); ctx.fill();
          }
        }
      } else if (plat.type === 'conveyor') {
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, 8);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        const shift = (((time * 90 * (plat.dir || 1)) % 24) + 24) % 24;
        ctx.save();
        ctx.beginPath();
        ctx.rect(plat.x + 6, py, plat.w - 12, plat.h);
        ctx.clip();
        for (let cx = plat.x - 24 + shift; cx < plat.x + plat.w; cx += 24) {
          ctx.beginPath();
          const d = plat.dir || 1;
          ctx.moveTo(cx, py + 6);
          ctx.lineTo(cx + 10 * d, py + 6);
          ctx.lineTo(cx + 16 * d, py + plat.h / 2);
          ctx.lineTo(cx + 10 * d, py + plat.h - 6);
          ctx.lineTo(cx, py + plat.h - 6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        // rulli
        ctx.fillStyle = '#52525b';
        ctx.beginPath();
        ctx.arc(plat.x + 6, py + plat.h / 2, plat.h / 2, 0, TAU);
        ctx.arc(plat.x + plat.w - 6, py + plat.h / 2, plat.h / 2, 0, TAU);
        ctx.fill();
      } else {
        const base = plat.color || t.floor;
        const big = plat.h > 60;
        const g = ctx.createLinearGradient(0, py, 0, py + plat.h);
        g.addColorStop(0, shade(base, 0.08));
        g.addColorStop(1, shade(base, big ? -0.45 : -0.25));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, big ? [6, 6, 0, 0] : 7);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, big ? [6, 6, 0, 0] : 7);
        ctx.clip();
        // venature / giunti
        ctx.strokeStyle = 'rgba(0,0,0,0.13)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const step = big ? 64 : 36;
        for (let vx = plat.x + step; vx < plat.x + plat.w; vx += step) {
          ctx.moveTo(vx, py + 10);
          ctx.lineTo(vx, py + plat.h);
        }
        if (big) {
          for (let vy = py + 40; vy < py + plat.h; vy += 38) {
            ctx.moveTo(plat.x, vy);
            ctx.lineTo(plat.x + plat.w, vy);
          }
        }
        ctx.stroke();
        // faccia superiore 2.5D
        ctx.fillStyle = plat.color ? 'rgba(255,255,255,0.28)' : t.floorTop;
        ctx.fillRect(plat.x, py, plat.w, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(plat.x, py, plat.w, 2.5);
        ctx.restore();

        // texture specifiche del materiale
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, big ? [6, 6, 0, 0] : 7);
        ctx.clip();
        if (plat.type === 'marble') {
          ctx.strokeStyle = 'rgba(100,116,139,0.28)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let mx = plat.x + 30; mx < plat.x + plat.w; mx += 110) {
            ctx.moveTo(mx, py + 10);
            ctx.bezierCurveTo(mx + 30, py + 40, mx - 30, py + 70, mx + 20, py + plat.h);
          }
          ctx.stroke();
        } else if (plat.type === 'tile') {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let tx = plat.x + 48; tx < plat.x + plat.w; tx += 48) { ctx.moveTo(tx, py + 10); ctx.lineTo(tx, py + plat.h); }
          for (let ty = py + 48; ty < py + plat.h; ty += 48) { ctx.moveTo(plat.x, ty); ctx.lineTo(plat.x + plat.w, ty); }
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(plat.x + 6, py + 12, 20, 3);
        } else if (plat.type === 'metal') {
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          for (let rx = plat.x + 14; rx < plat.x + plat.w; rx += 60) {
            ctx.beginPath(); ctx.arc(rx, py + 18, 3, 0, TAU); ctx.fill();
            if (big) { ctx.beginPath(); ctx.arc(rx, py + plat.h - 14, 3, 0, TAU); ctx.fill(); }
          }
          ctx.fillStyle = '#facc15';
          for (let sx = plat.x; sx < plat.x + plat.w; sx += 40) ctx.fillRect(sx, py + 10, 20, 3);
        } else if (plat.type === 'carpet') {
          ctx.fillStyle = 'rgba(253,224,71,0.35)';
          for (let cx2 = plat.x + 16; cx2 < plat.x + plat.w; cx2 += 32) {
            ctx.beginPath();
            ctx.moveTo(cx2, py + 16); ctx.lineTo(cx2 + 6, py + 22); ctx.lineTo(cx2, py + 28); ctx.lineTo(cx2 - 6, py + 22);
            ctx.closePath(); ctx.fill();
          }
        }
        ctx.restore();

        if (plat.type === 'gift') {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(plat.x + plat.w / 2 - 7, py, 14, plat.h);
          ctx.fillRect(plat.x, py + plat.h / 2 - 3, plat.w, 6);
          // fiocco
          ctx.beginPath();
          ctx.ellipse(plat.x + plat.w / 2 - 9, py - 3, 9, 6, -0.4, 0, TAU);
          ctx.ellipse(plat.x + plat.w / 2 + 9, py - 3, 9, 6, 0.4, 0, TAU);
          ctx.fill();
        }
        if (plat.type === 'lego') {
          for (let lx = plat.x + 12; lx < plat.x + plat.w - 16; lx += 24) {
            ctx.fillStyle = shade(base, -0.15);
            ctx.beginPath();
            ctx.roundRect(lx, py - 7, 15, 8, [4, 4, 0, 0]);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillRect(lx + 2, py - 6, 5, 2);
          }
        }
        if (plat.type === 'book') {
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.fillRect(plat.x + 8, py + plat.h - 8, plat.w - 8, 4);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(plat.x, py, 6, plat.h);
        }
      }
    }

    drawHazards(ctx, state, camX, viewW, time);

    // Checkpoint: lampione con bandierina
    const cp = lvl.checkpoint;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(cp.x, cp.y + 51, 18, 5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cp.x - 3, cp.y - 46, 6, 96);
    if (state.checkpointReached) {
      const g = ctx.createRadialGradient(cp.x, cp.y - 48, 2, cp.x, cp.y - 48, 52);
      g.addColorStop(0, 'rgba(253,224,71,0.55)');
      g.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 48, 52 + Math.sin(time * 4) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = state.checkpointReached ? '#fde047' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(cp.x, cp.y - 50, 14, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(cp.x - 4, cp.y - 54, 4, 0, TAU);
    ctx.fill();

    // Traguardo
    const g = lvl.goal;
    // alone
    const halo = ctx.createRadialGradient(g.x + 16, g.y - 10, 4, g.x + 16, g.y - 10, 120);
    halo.addColorStop(0, lvl.isChristmas ? 'rgba(253,224,71,0.35)' : 'rgba(251,191,36,0.3)');
    halo.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(g.x + 16, g.y - 10, 120, 0, TAU);
    ctx.fill();
    if (lvl.isChristmas) {
      const tiers = [[-70, 34, 62], [-34, 28, 78], [2, 22, 94]];
      ctx.fillStyle = '#78350f';
      ctx.fillRect(g.x + 4, g.y + 40, 16, 14);
      for (const [dy, , hw] of [[-70, 0, 34], [-30, 0, 48], [10, 0, 62]]) {
        const tg = ctx.createLinearGradient(0, g.y + dy - 10, 0, g.y + dy + 50);
        tg.addColorStop(0, '#22c55e');
        tg.addColorStop(1, '#14532d');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(g.x + 12, g.y + dy - 36);
        ctx.lineTo(g.x + 12 - hw, g.y + dy + 44);
        ctx.lineTo(g.x + 12 + hw, g.y + dy + 44);
        ctx.closePath();
        ctx.fill();
      }
      const cols = ['#ef4444', '#fde047', '#38bdf8', '#f472b6'];
      for (let i = 0; i < 12; i++) {
        const ly = g.y - 52 + i * 8.5;
        const lw = (ly - (g.y - 72)) * 0.55;
        const lx = g.x + 12 + Math.sin(i * 2.7) * lw;
        ctx.fillStyle = cols[i % 4];
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 4 + i * 1.3);
        ctx.beginPath();
        ctx.arc(lx, ly, 4, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fde047';
      star(ctx, g.x + 12, g.y - 82, 16, Math.sin(time * 2) * 0.15);
      ctx.fill();
    } else {
      // scatola con nastro
      const bg = ctx.createLinearGradient(0, g.y - 10, 0, g.y + 52);
      bg.addColorStop(0, '#fbbf24');
      bg.addColorStop(1, '#b45309');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(g.x - 12, g.y - 10, 56, 62, 6);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(g.x + 12, g.y - 10, 8, 62);
      ctx.fillRect(g.x - 12, g.y + 14, 56, 8);
      // asta + bandiera che sventola
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(g.x + 14, g.y - 76, 4, 68);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(g.x + 18, g.y - 76);
      for (let i = 0; i <= 8; i++) {
        ctx.lineTo(g.x + 18 + i * 5, g.y - 76 + Math.sin(time * 6 - i * 0.8) * 3 + i * 1.6);
      }
      for (let i = 8; i >= 0; i--) {
        ctx.lineTo(g.x + 18 + i * 5, g.y - 50 + Math.sin(time * 6 - i * 0.8) * 3 - i * 1.6);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Bottoni (collezionabili)
    for (const b of state.buttons) {
      if (b.collected) continue;
      if (b.x < camX - 40 || b.x > camX + viewW + 40) continue;
      const bob = Math.sin(time * 4 + b.x * 0.05) * 4;
      const sx = Math.abs(Math.cos(time * 2.2 + b.x * 0.03)); // rotazione 3D finta
      ctx.save();
      ctx.translate(b.x, b.y + bob);
      ctx.scale(0.35 + 0.65 * sx, 1);
      ctx.fillStyle = 'rgba(244,114,182,0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#9d174d';
      ctx.beginPath();
      ctx.arc(-3, -3, 1.6, 0, TAU);
      ctx.arc(3, -3, 1.6, 0, TAU);
      ctx.arc(-3, 3, 1.6, 0, TAU);
      ctx.arc(3, 3, 1.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Batterie dorate
    for (const bat of state.batteries) {
      if (bat.collected) continue;
      const bob = Math.sin(time * 3.5 + bat.x) * 5;
      const gl = ctx.createRadialGradient(bat.x, bat.y + bob, 2, bat.x, bat.y + bob, 40);
      gl.addColorStop(0, 'rgba(250,204,21,0.5)');
      gl.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(bat.x, bat.y + bob, 40 + Math.sin(time * 5) * 3, 0, TAU);
      ctx.fill();
      const bg = ctx.createLinearGradient(bat.x - 10, 0, bat.x + 10, 0);
      bg.addColorStop(0, '#fde047');
      bg.addColorStop(0.5, '#fef9c3');
      bg.addColorStop(1, '#eab308');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(bat.x - 10, bat.y - 14 + bob, 20, 28, 5);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bat.x - 5, bat.y - 19 + bob, 10, 5);
      ctx.fillStyle = '#a16207';
      ctx.fillRect(bat.x - 5, bat.y - 1 + bob, 10, 3);
      ctx.fillRect(bat.x - 1.5, bat.y - 6 + bob, 3, 13);
      // luccichio
      const sp = (time * 1.3 + bat.x) % 2;
      if (sp < 0.5) {
        ctx.fillStyle = '#fff';
        star(ctx, bat.x + 8, bat.y - 10 + bob, 6 * Math.sin(sp * Math.PI * 2));
        ctx.fill();
      }
    }

    // Power-up: molla
    for (const pw of state.powerups) {
      if (pw.collected) continue;
      const bob = Math.sin(time * 4) * 4;
      const gl = ctx.createRadialGradient(pw.x, pw.y + bob, 2, pw.x, pw.y + bob, 34);
      gl.addColorStop(0, 'rgba(56,189,248,0.45)');
      gl.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(pw.x, pw.y + bob, 34, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pw.x - 10, pw.y + 10 + bob);
      ctx.lineTo(pw.x + 10, pw.y + 2 + bob);
      ctx.lineTo(pw.x - 10, pw.y - 6 + bob);
      ctx.lineTo(pw.x + 10, pw.y - 14 + bob);
      ctx.stroke();
    }

    // Nemici
    for (const e of state.enemies) {
      if (!e.alive) continue;
      if (e.x + e.w < camX - 60 || e.x > camX + viewW + 60) continue;
      const dir = e.vx >= 0 ? 1 : -1;
      if (e.type === 'car' || e.type === 'train') {
        const base = e.type === 'train' ? '#15803d' : '#dc2626';
        // fari
        const hx = dir > 0 ? e.x + e.w : e.x;
        const hg = ctx.createLinearGradient(hx, 0, hx + dir * 60, 0);
        hg.addColorStop(0, 'rgba(254,240,138,0.45)');
        hg.addColorStop(1, 'rgba(254,240,138,0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(hx, e.y + 8);
        ctx.lineTo(hx + dir * 60, e.y - 6);
        ctx.lineTo(hx + dir * 60, e.y + e.h);
        ctx.lineTo(hx, e.y + 16);
        ctx.closePath();
        ctx.fill();
        // carrozzeria
        const cg = ctx.createLinearGradient(0, e.y, 0, e.y + e.h);
        cg.addColorStop(0, shade(base, 0.3));
        cg.addColorStop(1, shade(base, -0.2));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.roundRect(e.x, e.y, e.w, e.h - 6, 9);
        ctx.fill();
        // finestrino
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.roundRect(e.x + (dir > 0 ? 24 : 8), e.y + 4, 22, 9, 3);
        ctx.fill();
        // ruote che girano
        for (const wxp of [e.x + 12, e.x + e.w - 12]) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(wxp, e.y + e.h - 4, 7.5, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          const a = time * 14 * dir;
          ctx.beginPath();
          ctx.moveTo(wxp - Math.cos(a) * 5, e.y + e.h - 4 - Math.sin(a) * 5);
          ctx.lineTo(wxp + Math.cos(a) * 5, e.y + e.h - 4 + Math.sin(a) * 5);
          ctx.stroke();
        }
      } else if (e.type === 'fish') {
        const cx = e.x + e.w / 2;
        const cy = e.y + e.h / 2 + Math.sin(time * 3 + e.x * 0.02) * 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(dir, 1);
        const wag = Math.sin(time * 12 + e.x * 0.05) * 5;
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(-16, 0); ctx.lineTo(-30, -11 + wag); ctx.lineTo(-30, 11 + wag); ctx.closePath();
        ctx.fill();
        const fg = ctx.createLinearGradient(0, -13, 0, 13);
        fg.addColorStop(0, '#fb923c');
        fg.addColorStop(1, '#f97316');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(0, 0, 21, 13, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(-4, -12, 5, 24);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(10, -3, 5, 0, TAU); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(11.5, -3, 2.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(15, -6); ctx.stroke();
        ctx.restore();
      } else if (e.type === 'spark') {
        const cx = e.x + e.w / 2;
        const cy = e.y + e.h / 2 + Math.sin(time * 5 + e.x * 0.03) * 3;
        const gl = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
        gl.addColorStop(0, 'rgba(254,240,138,0.8)');
        gl.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = gl;
        ctx.beginPath(); ctx.arc(cx, cy, 34, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        for (let n = 0; n < 5; n++) {
          const a = time * 6 + (n * TAU) / 5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          let rx = cx, ry = cy;
          for (let s = 1; s <= 3; s++) {
            rx = cx + Math.cos(a + (Math.random() - 0.5) * 0.6) * s * 8;
            ry = cy + Math.sin(a + (Math.random() - 0.5) * 0.6) * s * 8;
            ctx.lineTo(rx, ry);
          }
          ctx.stroke();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(cx, cy, 8, 0, TAU); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(cx - 3, cy - 1, 1.6, 0, TAU); ctx.arc(cx + 3, cy - 1, 1.6, 0, TAU); ctx.fill();
      } else {
        const snow = e.type === 'snowball';
        const cx = e.x + e.w / 2;
        const hop = Math.abs(Math.sin(time * 6 + e.x * 0.05)) * 3;
        const cy = e.y + e.h / 2 - hop;
        // ombra
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(cx, e.y + e.h + 1, e.w / 2.2 - hop, 4, 0, 0, TAU);
        ctx.fill();
        const bg = ctx.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, e.w / 2 + 2);
        bg.addColorStop(0, snow ? '#ffffff' : '#cbd5e1');
        bg.addColorStop(1, snow ? '#bfdbfe' : '#64748b');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(cx, cy, e.w / 2, 0, TAU);
        ctx.fill();
        if (!snow) {
          // ciuffi di polvere
          ctx.strokeStyle = 'rgba(148,163,184,0.9)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU + time;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * e.w / 2, cy + Math.sin(a) * e.w / 2);
            ctx.lineTo(cx + Math.cos(a) * (e.w / 2 + 4), cy + Math.sin(a) * (e.w / 2 + 4));
            ctx.stroke();
          }
        }
        // occhi arrabbiati
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx - 6 + dir * 2, cy - 3, 5, 0, TAU);
        ctx.arc(cx + 6 + dir * 2, cy - 3, 5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx - 6 + dir * 3.5, cy - 2, 2.4, 0, TAU);
        ctx.arc(cx + 6 + dir * 3.5, cy - 2, 2.4, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - 11, cy - 11); ctx.lineTo(cx - 2, cy - 7);
        ctx.moveTo(cx + 11, cy - 11); ctx.lineTo(cx + 2, cy - 7);
        ctx.stroke();
        if (snow) {
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.moveTo(cx + dir * 2, cy + 2);
          ctx.lineTo(cx + dir * 13, cy + 5);
          ctx.lineTo(cx + dir * 2, cy + 7);
          ctx.fill();
        }
      }
    }

    // Robottino
    const p = state.player;
    const moving = Math.abs(p.vx) > 30;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h + 2, 16, 5, 0, 0, TAU);
    ctx.fill();

    if (p.invuln <= 0 || Math.floor(time * 16) % 2 === 0) {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h);
      ctx.scale(1 - p.squash * 0.5, 1 + p.squash * 0.5);

      if (p.hasSpring) {
        ctx.strokeStyle = `rgba(56,189,248,${0.5 + 0.25 * Math.sin(time * 8)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -p.h / 2, 28 + Math.sin(time * 8) * 1.5, 0, TAU);
        ctx.stroke();
      }

      // fiamma del jet quando sale
      if (!p.grounded && p.vy < -60) {
        const fl = ctx.createLinearGradient(0, -6, 0, 14);
        fl.addColorStop(0, 'rgba(253,224,71,0.9)');
        fl.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = fl;
        ctx.beginPath();
        ctx.moveTo(-8, -6);
        ctx.lineTo(0, 12 + Math.random() * 6);
        ctx.lineTo(8, -6);
        ctx.fill();
      }

      // gambe che camminano
      const ph = p.x * 0.11;
      const swing = moving && p.grounded ? Math.sin(ph) * 5 : 0;
      ctx.fillStyle = '#1e6f8f';
      ctx.beginPath();
      ctx.roundRect(-11 + swing * 0.5, -8, 8, 8 + (swing > 0 ? 0 : -2), 3);
      ctx.roundRect(3 - swing * 0.5, -8, 8, 8 + (swing < 0 ? 0 : -2), 3);
      ctx.fill();

      // braccio dietro
      const arm = moving && p.grounded ? Math.sin(ph + Math.PI) * 6 : (p.grounded ? 0 : -6);
      ctx.fillStyle = '#1b86ad';
      ctx.beginPath();
      ctx.roundRect(-20 * 1 + (p.facing > 0 ? 0 : 28), -28 + arm, 6, 14, 3);
      ctx.fill();

      // corpo
      const bgd = ctx.createLinearGradient(-16, -38, 16, -4);
      bgd.addColorStop(0, '#38bdf8');
      bgd.addColorStop(1, '#1d7fa8');
      ctx.fillStyle = bgd;
      ctx.beginPath();
      ctx.roundRect(-16, -38, 32, 34, 9);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.roundRect(-12, -36, 14, 4, 2);
      ctx.fill();
      // pannello petto
      ctx.fillStyle = 'rgba(15,23,42,0.35)';
      ctx.beginPath();
      ctx.roundRect(-8, -13, 16, 6, 3);
      ctx.fill();
      ctx.fillStyle = state.lives <= 1 ? '#f87171' : '#4ade80';
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 5);
      ctx.beginPath();
      ctx.arc(-3, -10, 1.8, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;

      // visiera
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-12, -33, 24, 15, 6);
      ctx.fill();

      // occhi (con ammiccamento)
      const blink = time % 3.4 < 0.12;
      const eyeShift = p.facing * 3;
      ctx.fillStyle = '#fde047';
      if (blink) {
        ctx.fillRect(-7 + eyeShift, -26, 6, 2);
        ctx.fillRect(3 + eyeShift, -26, 6, 2);
      } else {
        const lookY = p.vy < -100 ? -1.2 : (p.vy > 200 ? 1.2 : 0);
        ctx.beginPath();
        ctx.arc(-4 + eyeShift, -25 + lookY, 3.2, 0, TAU);
        ctx.arc(6 + eyeShift, -25 + lookY, 3.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-5 + eyeShift, -26 + lookY, 1, 0, TAU);
        ctx.arc(5 + eyeShift, -26 + lookY, 1, 0, TAU);
        ctx.fill();
      }

      // antenna molleggiata
      const aw = Math.sin(time * 6) * 2 - p.vx * 0.01 + (p.grounded ? 0 : -p.vy * 0.006);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.quadraticCurveTo(aw, -43, aw * 1.6, -48);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(aw * 1.6, -50, 4, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;

      // braccio davanti
      ctx.fillStyle = '#2299c4';
      ctx.beginPath();
      ctx.roundRect(p.facing > 0 ? 14 : -20, -28 - arm, 6, 14, 3);
      ctx.fill();

      ctx.restore();
    }

    // Acqua e vento davanti a robot e nemici
    drawZonesFront(ctx, state, camX, viewW, time);

    // Particelle
    for (const pt of state.particles) {
      const k = 1 - pt.life / pt.max;
      ctx.globalAlpha = Math.max(0, k);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'rect') {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillRect(-pt.r, -pt.r * 0.5, pt.r * 2, pt.r);
        ctx.restore();
      } else if (pt.shape === 'star') {
        star(ctx, pt.x, pt.y, pt.r * 1.5, pt.rot);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.5 + k * 0.5), 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Testi fluttuanti
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const f of state.floaters) {
      const k = f.life / f.max;
      ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15,23,42,0.8)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';

    ctx.restore(); // fine piano di gioco

    // 4. Sagome in primo piano
    ctx.fillStyle = 'rgba(10,8,18,0.42)';
    for (let fx = 280; fx < lvl.length * 1.4; fx += 920) {
      const sx = fx - camX * 1.35;
      if (sx < -120 || sx > viewW + 120) continue;
      ctx.beginPath();
      ctx.roundRect(sx, 515, 70, 95, [14, 14, 0, 0]);
      ctx.fill();
    }

    // Neve
    if (lvl.isChristmas) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const s of this.snowflakes) {
        const sy = (s.y + time * s.sp) % 600;
        const sx = (((s.x + Math.sin(time + s.y) * 18) % viewW) + viewW) % viewW;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, TAU);
        ctx.fill();
      }
    }

    // Onde del tap
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x / scale, r.y / scale, r.radius / scale, 0, TAU);
      ctx.stroke();
    }

    ctx.restore();

    // Vignettatura
    ctx.drawImage(this.vignette(W, H), 0, 0);

    this.drawHUD(state, time, scale, viewW, accent);
  }

  drawHUD(state, time, scale, viewW, accent) {
    const ctx = this.ctx;
    const lvl = state.level;
    ctx.save();
    ctx.scale(scale, scale);

    // Pannello sinistro: vite, bottoni, batterie
    ctx.fillStyle = 'rgba(15,23,42,0.68)';
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(14, 14, 300, 44, 22);
    ctx.fill();
    ctx.stroke();

    ctx.font = '16px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    // cuori (3 vite, quelli persi spenti)
    for (let i = 0; i < 3; i++) {
      const alive = i < state.lives;
      ctx.globalAlpha = alive ? 1 : 0.22;
      const pulse = alive && state.lives === 1 ? 1 + 0.12 * Math.sin(time * 9) : 1;
      ctx.save();
      ctx.translate(34 + i * 24, 36);
      ctx.scale(pulse, pulse);
      ctx.fillText('❤️', -8, 1);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`🟣 ${state.scoreButtons}`, 114, 37);
    // batterie come 3 slot
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < state.scoreBatteries ? 1 : 0.25;
      ctx.fillText('🔋', 176 + i * 22, 37);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`${lvl.icon}`, 252, 37);

    // Barra di avanzamento in alto al centro (solo se c'è spazio)
    if (viewW >= 800) {
    const barW = Math.min(300, viewW * 0.3);
    const bx = viewW / 2 - barW / 2;
    const by = 28;
    const prog = Math.max(0, Math.min(1, state.player.x / lvl.length));
    ctx.fillStyle = 'rgba(15,23,42,0.6)';
    ctx.beginPath();
    ctx.roundRect(bx - 8, by - 9, barW + 16, 18, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(bx, by - 3, barW, 6, 3);
    ctx.fill();
    const pg = ctx.createLinearGradient(bx, 0, bx + barW, 0);
    pg.addColorStop(0, accent);
    pg.addColorStop(1, '#fde047');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(bx, by - 3, Math.max(6, barW * prog), 6, 3);
    ctx.fill();
    // segnaposto checkpoint e traguardo
    const cpx = bx + barW * (lvl.checkpoint.x / lvl.length);
    ctx.fillStyle = state.checkpointReached ? '#fde047' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(cpx, by, 3.5, 0, TAU);
    ctx.fill();
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('🏁', bx + barW - 6, by + 1);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(bx + barW * prog, by, 5.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    }

    // Banner di inizio livello
    const tt = state.time || 0;
    if (tt < 3) {
      const a = tt < 0.4 ? tt / 0.4 : tt > 2.4 ? (3 - tt) / 0.6 : 1;
      const slide = (1 - Math.min(1, tt / 0.5)) * 40;
      ctx.globalAlpha = Math.max(0, a);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.fillText(lvl.num.toUpperCase(), viewW / 2, 120 - slide);
      ctx.font = '900 44px system-ui, sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(15,23,42,0.75)';
      ctx.strokeText(`${lvl.icon} ${lvl.name}`, viewW / 2, 162 - slide);
      ctx.fillStyle = '#fff';
      ctx.fillText(`${lvl.icon} ${lvl.name}`, viewW / 2, 162 - slide);
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillStyle = accent;
      ctx.fillText(`Obiettivo: ${lvl.theme.goalName}`, viewW / 2, 192 - slide);
      if (lvl.hint) {
        ctx.font = '700 17px system-ui, sans-serif';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(15,23,42,0.8)';
        ctx.strokeText(lvl.trait + '  ' + lvl.hint, viewW / 2, 232 - slide);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(lvl.trait + '  ' + lvl.hint, viewW / 2, 232 - slide);
      }
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    }
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
}
