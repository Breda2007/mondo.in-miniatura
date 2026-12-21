// Scenografie uniche per ogni mondo + disegno di pericoli e zone speciali.
import { hazardRect, crusherLen, crusherPhase, flameT } from './physics.js';

const TAU = Math.PI * 2;

// Esegue cb(sx, i) per ogni elemento ripetuto ogni `step` px con parallasse `f`.
function repeat(camX, viewW, f, step, pad, cb) {
  const first = Math.floor((camX * f - pad) / step);
  const last = Math.ceil((camX * f + viewW + pad) / step);
  for (let i = first; i <= last; i++) cb(i * step - camX * f, i);
}

function beam(ctx, x1, x2, topY, spread, color) {
  const g = ctx.createLinearGradient(0, topY, 0, 600);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x1, topY);
  ctx.lineTo(x2, topY);
  ctx.lineTo(x2 + spread, 600);
  ctx.lineTo(x1 + spread * 0.4, 600);
  ctx.closePath();
  ctx.fill();
}

function windowFrame(ctx, sx, y, w, h, glassTop, glassBot) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, glassTop);
  g.addColorStop(1, glassBot);
  ctx.fillStyle = g;
  ctx.fillRect(sx, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 7;
  ctx.strokeRect(sx, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sx + w / 2, y); ctx.lineTo(sx + w / 2, y + h);
  ctx.moveTo(sx, y + h / 2); ctx.lineTo(sx + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(sx - 12, y + h, w + 24, 9);
}

// ───────────── CAMERETTA: carta da parati, mensola con cubi, mobile, luna ─────────────
function cameretta(ctx, camX, viewW, time, lvl) {
  repeat(camX, viewW, 0.1, 70, 80, (sx, i) => {
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.fillRect(sx, 0, 35, 600); }
  });
  repeat(camX, viewW, 0.1, 140, 80, (sx, i) => {
    ctx.fillStyle = 'rgba(253,224,71,0.16)';
    const y = 330 + (i % 3) * 70;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const r = k % 2 ? 4 : 10;
      const a = (k * Math.PI) / 4 - Math.PI / 2;
      ctx.lineTo(sx + 70 + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.fill();
  });
  // finestra con luna
  repeat(camX, viewW, 0.12, 900, 300, (sx) => {
    beam(ctx, sx + 60, sx + 220, 55, 180, lvl.theme.light);
    windowFrame(ctx, sx + 60, 55, 160, 210, 'rgba(40,40,110,0.8)', 'rgba(60,50,130,0.5)');
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(sx + 170, 110, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(40,40,110,0.95)';
    ctx.beginPath(); ctx.arc(sx + 180, 104, 20, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 5; k++) {
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.4 + k * 2));
      ctx.fillRect(sx + 80 + k * 28, 140 + (k * 37) % 70, 2, 2);
    }
    ctx.globalAlpha = 1;
  });
  // mobile appeso
  repeat(camX, viewW, 0.2, 520, 200, (sx, i) => {
    const sw = Math.sin(time * 1.1 + i) * 12;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + 120, 0); ctx.lineTo(sx + 120, 70); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 60 + sw, 76); ctx.lineTo(sx + 180 - sw, 76); ctx.stroke();
    const items = ['#f472b6', '#38bdf8', '#fde047'];
    for (let k = 0; k < 3; k++) {
      const hx = sx + 60 + sw + ((120 - 2 * sw) * k) / 2;
      ctx.beginPath(); ctx.moveTo(hx, 76); ctx.lineTo(hx, 104 + k * 6); ctx.stroke();
      ctx.fillStyle = items[k];
      ctx.beginPath();
      for (let s = 0; s < 10; s++) {
        const r = s % 2 ? 5 : 11;
        const a = (s * Math.PI) / 5 - Math.PI / 2 + time * 0.8;
        ctx.lineTo(hx + Math.cos(a) * r, 112 + k * 6 + Math.sin(a) * r);
      }
      ctx.fill();
    }
  });
  // mensola con cubi ABC e orsetto
  repeat(camX, viewW, 0.32, 760, 400, (sx, i) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(sx, 372, 430, 12);
    ctx.fillRect(sx + 30, 384, 10, 22);
    ctx.fillRect(sx + 390, 384, 10, 22);
    const cols = ['#ef4444', '#3b82f6', '#eab308', '#22c55e'];
    ctx.font = '900 22px system-ui';
    ctx.textAlign = 'center';
    for (let k = 0; k < 4; k++) {
      const bx = sx + 20 + k * 52;
      ctx.fillStyle = cols[(k + i) % 4];
      ctx.globalAlpha = 0.5;
      ctx.fillRect(bx, 330, 42, 42);
      ctx.fillStyle = '#fff';
      ctx.fillText('ABCD'[k], bx + 21, 360);
    }
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#a16207';
    ctx.beginPath(); ctx.arc(sx + 300, 345, 22, 0, TAU); ctx.arc(sx + 282, 322, 9, 0, TAU); ctx.arc(sx + 318, 322, 9, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx + 300, 360, 26, 18, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  });
}

// ───────────── CUCINA: piastrelle, pensili, pentole appese, vapore ─────────────
function cucina(ctx, camX, viewW, time) {
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  repeat(camX, viewW, 0.1, 54, 40, (sx) => { ctx.moveTo(sx, 0); ctx.lineTo(sx, 600); });
  for (let y = 40; y < 600; y += 54) { ctx.moveTo(0, y); ctx.lineTo(viewW, y); }
  ctx.stroke();
  // pensili
  repeat(camX, viewW, 0.3, 620, 400, (sx, i) => {
    ctx.fillStyle = 'rgba(70,40,25,0.62)';
    ctx.beginPath(); ctx.roundRect(sx, 18, 380, 150, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(sx, 18, 380, 4);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 10, 30, 175, 126);
    ctx.strokeRect(sx + 195, 30, 175, 126);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(sx + 168, 130, 5, 18);
    ctx.fillRect(sx + 207, 130, 5, 18);
  });
  // barra con pentole appese
  repeat(camX, viewW, 0.22, 560, 300, (sx, i) => {
    ctx.strokeStyle = 'rgba(203,213,225,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx, 205); ctx.lineTo(sx + 540, 205); ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const hx = sx + 40 + k * 140;
      const a = Math.sin(time * 1.3 + k + i) * 0.05;
      ctx.save();
      ctx.translate(hx, 205);
      ctx.rotate(a);
      ctx.strokeStyle = 'rgba(203,213,225,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
      ctx.fillStyle = ['#64748b', '#b45309', '#475569', '#9a3412'][(k + i) % 4];
      ctx.globalAlpha = 0.7;
      if (k % 2 === 0) {
        ctx.beginPath(); ctx.arc(0, 62, 30, 0, TAU); ctx.fill();
        ctx.fillRect(-4, 88, 8, 40);
      } else {
        ctx.beginPath(); ctx.roundRect(-26, 32, 52, 44, 6); ctx.fill();
        ctx.fillRect(-36, 40, 10, 6);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  });
  // vapore che sale
  for (let k = 0; k < 14; k++) {
    const sx = ((k * 211 - camX * 0.5) % (viewW + 200) + viewW + 200) % (viewW + 200) - 100;
    const t = (time * 0.18 + k * 0.37) % 1;
    ctx.fillStyle = `rgba(255,255,255,${0.14 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(sx + Math.sin(t * 6 + k) * 16, 560 - t * 420, 14 + t * 34, 0, TAU);
    ctx.fill();
  }
  // piano di lavoro con barattoli (in silhouette)
  repeat(camX, viewW, 0.5, 520, 200, (sx, i) => {
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.roundRect(sx, 480, 60, 120, [8, 8, 0, 0]);
    ctx.roundRect(sx + 80, 510, 70, 90, [8, 8, 0, 0]);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx + 230, 548, 40, 34, 0, 0, TAU); ctx.fill();
    ctx.fillRect(sx + 262, 530, 40, 8);
  });
}

// ───────────── BAGNO: piastrelle azzurre, tenda doccia, specchio, bolle ─────────────
function bagno(ctx, camX, viewW, time) {
  repeat(camX, viewW, 0.1, 56, 40, (sx, i) => {
    for (let y = 0; y < 600; y += 56) {
      if (((i + y / 56) & 1) === 0) { ctx.fillStyle = 'rgba(186,230,253,0.05)'; ctx.fillRect(sx, y, 56, 56); }
    }
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  repeat(camX, viewW, 0.1, 56, 40, (sx) => { ctx.moveTo(sx, 0); ctx.lineTo(sx, 600); });
  for (let y = 0; y < 600; y += 56) { ctx.moveTo(0, y); ctx.lineTo(viewW, y); }
  ctx.stroke();
  // specchio appannato
  repeat(camX, viewW, 0.16, 1000, 300, (sx) => {
    const g = ctx.createLinearGradient(sx + 80, 70, sx + 220, 250);
    g.addColorStop(0, 'rgba(224,242,254,0.32)');
    g.addColorStop(1, 'rgba(125,211,252,0.1)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(sx + 80, 60, 150, 200, 75); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx + 110, 110); ctx.lineTo(sx + 150, 80); ctx.stroke();
  });
  // tenda della doccia
  repeat(camX, viewW, 0.3, 780, 300, (sx, i) => {
    ctx.strokeStyle = 'rgba(203,213,225,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx - 20, 30); ctx.lineTo(sx + 300, 30); ctx.stroke();
    const g = ctx.createLinearGradient(sx, 0, sx + 280, 0);
    g.addColorStop(0, 'rgba(125,211,252,0.28)');
    g.addColorStop(1, 'rgba(56,189,248,0.16)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx, 34);
    ctx.lineTo(sx + 280, 34);
    for (let x = 280; x >= 0; x -= 20) {
      ctx.lineTo(sx + x, 320 + Math.sin(x * 0.12 + time * 1.2 + i) * 8);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    for (let x = 20; x < 280; x += 40) { ctx.beginPath(); ctx.moveTo(sx + x, 34); ctx.lineTo(sx + x, 310); ctx.stroke(); }
    ctx.fillStyle = 'rgba(226,232,240,0.7)';
    for (let x = 10; x < 280; x += 40) { ctx.beginPath(); ctx.arc(sx + x, 30, 5, 0, TAU); ctx.fill(); }
  });
  // paperelle di gomma sulla mensola
  repeat(camX, viewW, 0.36, 660, 300, (sx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(sx, 392, 300, 10);
    ctx.globalAlpha = 0.55;
    for (let k = 0; k < 2; k++) {
      const dx = sx + 50 + k * 120;
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(dx, 372, 26, 18, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(dx + 14, 346, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.moveTo(dx + 26, 346); ctx.lineTo(dx + 38, 350); ctx.lineTo(dx + 26, 353); ctx.fill();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.roundRect(sx + 250, 340, 22, 52, 5); ctx.fill();
    ctx.globalAlpha = 1;
  });
  // bolle di sapone che salgono
  for (let k = 0; k < 18; k++) {
    const sx = ((k * 173 - camX * 0.4) % (viewW + 120) + viewW + 120) % (viewW + 120) - 60;
    const t = (time * 0.12 + k * 0.29) % 1;
    const r = 6 + (k % 4) * 4;
    ctx.strokeStyle = `rgba(224,242,254,${0.5 * (1 - t * 0.6)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(sx + Math.sin(t * 8 + k) * 14, 590 - t * 600, r, 0, TAU); ctx.stroke();
  }
}

// ───────────── GARAGE: pannello forato con attrezzi, scaffali, lampada, soffitto ─────────────
function garage(ctx, camX, viewW, time, lvl) {
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 60, viewW, 540);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  repeat(camX, viewW, 0.15, 28, 20, (sx) => {
    for (let y = 80; y < 580; y += 28) ctx.fillRect(sx, y, 3, 3);
  });
  // sagome attrezzi sul pannello
  ctx.strokeStyle = 'rgba(250,204,21,0.22)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  repeat(camX, viewW, 0.15, 420, 200, (sx, i) => {
    ctx.beginPath(); ctx.moveTo(sx + 40, 200); ctx.lineTo(sx + 40, 300); ctx.stroke();           // martello
    ctx.beginPath(); ctx.moveTo(sx + 14, 200); ctx.lineTo(sx + 68, 200); ctx.stroke();
    ctx.beginPath(); ctx.arc(sx + 160, 200, 18, 0.5, TAU - 0.5); ctx.moveTo(sx + 160, 218); ctx.lineTo(sx + 160, 310); ctx.stroke(); // chiave
    ctx.beginPath(); ctx.moveTo(sx + 250, 190); ctx.lineTo(sx + 330, 190); ctx.lineTo(sx + 330, 215); ctx.lineTo(sx + 250, 215); ctx.closePath(); ctx.stroke(); // sega
  });
  ctx.lineCap = 'butt';
  // scaffali con scatole
  repeat(camX, viewW, 0.34, 640, 300, (sx, i) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (const y of [330, 450]) {
      ctx.fillRect(sx, y, 340, 8);
      ctx.fillRect(sx + 10, y, 8, 150);
      ctx.fillRect(sx + 322, y, 8, 150);
    }
    ctx.fillStyle = 'rgba(180,120,60,0.45)';
    ctx.fillRect(sx + 26, 290, 60, 40);
    ctx.fillRect(sx + 96, 304, 70, 26);
    ctx.fillRect(sx + 190, 280, 90, 50);
    ctx.fillRect(sx + 40, 410, 80, 40);
    ctx.fillStyle = 'rgba(250,204,21,0.35)';
    ctx.fillRect(sx + 200, 412, 70, 38);
  });
  // lampade penzolanti col cono di luce
  repeat(camX, viewW, 0.28, 760, 300, (sx, i) => {
    const a = Math.sin(time * 1.3 + i * 2) * 0.08;
    ctx.save();
    ctx.translate(sx + 200, 58);
    ctx.rotate(a);
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 54); ctx.stroke();
    const g = ctx.createLinearGradient(0, 70, 0, 560);
    g.addColorStop(0, 'rgba(254,240,138,0.24)');
    g.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-18, 70); ctx.lineTo(18, 70); ctx.lineTo(150, 560); ctx.lineTo(-150, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath(); ctx.moveTo(-26, 72); ctx.lineTo(26, 72); ctx.lineTo(14, 54); ctx.lineTo(-14, 54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#fde047'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(0, 74, 9, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  });
}

// soffitto dell'officina (fisso sullo schermo)
export function drawCeiling(ctx, lvl, camX, viewW, time) {
  const h = lvl.ceiling;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#09090b');
  g.addColorStop(1, '#27272a');
  ctx.fillStyle = g;
  ctx.fillRect(-20, -20, viewW + 40, h + 20);
  // bordo a strisce gialle e nere
  ctx.save();
  ctx.beginPath(); ctx.rect(-20, h - 8, viewW + 40, 8); ctx.clip();
  const off = -(camX % 32);
  for (let x = off - 40; x < viewW + 40; x += 32) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + 16, h); ctx.lineTo(x + 24, h - 8); ctx.lineTo(x + 8, h - 8); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // travi
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  repeat(camX, viewW, 1, 260, 60, (sx) => { ctx.fillRect(sx, 0, 10, h - 8); });
}

// ───────────── NATALE: finestra nevosa, camino, ghirlande ─────────────
function natale(ctx, camX, viewW, time, lvl) {
  repeat(camX, viewW, 0.12, 900, 300, (sx) => {
    beam(ctx, sx + 60, sx + 220, 55, 180, lvl.theme.light);
    windowFrame(ctx, sx + 60, 55, 160, 210, 'rgba(30,41,90,0.85)', 'rgba(15,23,42,0.85)');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let k = 0; k < 8; k++) {
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + k * 2));
      ctx.fillRect(sx + 72 + ((k * 47) % 136), 68 + ((k * 29) % 90), 2, 2);
    }
    ctx.globalAlpha = 1;
  });
  // camino con fuoco
  repeat(camX, viewW, 0.3, 1100, 400, (sx, i) => {
    ctx.fillStyle = 'rgba(120,53,15,0.55)';
    ctx.fillRect(sx, 360, 260, 240);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.roundRect(sx + 50, 440, 160, 160, [70, 70, 0, 0]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    for (let y = 380; y < 600; y += 28) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + 260, y); ctx.stroke(); }
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(sx - 20, 345, 300, 18);
    // bagliore
    const fg = ctx.createRadialGradient(sx + 130, 560, 10, sx + 130, 540, 200);
    fg.addColorStop(0, 'rgba(251,146,60,0.45)');
    fg.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(sx + 130, 540, 200, 0, TAU); ctx.fill();
    // fiamme
    for (let k = 0; k < 5; k++) {
      const fx = sx + 80 + k * 25;
      const fh = 40 + Math.sin(time * 9 + k * 1.7 + i) * 14 + (k === 2 ? 20 : 0);
      ctx.fillStyle = k % 2 ? '#fbbf24' : '#f97316';
      ctx.beginPath();
      ctx.moveTo(fx - 12, 600);
      ctx.quadraticCurveTo(fx - 6, 600 - fh * 0.6, fx + Math.sin(time * 6 + k) * 4, 600 - fh);
      ctx.quadraticCurveTo(fx + 8, 600 - fh * 0.5, fx + 12, 600);
      ctx.fill();
    }
    // calze appese
    for (let k = 0; k < 3; k++) {
      const hx = sx + 20 + k * 100;
      ctx.fillStyle = ['#dc2626', '#16a34a', '#dc2626'][k];
      ctx.beginPath();
      ctx.moveTo(hx, 363); ctx.lineTo(hx + 22, 363); ctx.lineTo(hx + 22, 405); ctx.quadraticCurveTo(hx + 22, 425, hx + 38, 425); ctx.lineTo(hx + 38, 440); ctx.lineTo(hx - 2, 440); ctx.lineTo(hx, 363);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(hx - 1, 363, 24, 8);
    }
  });
  // ghirlande di luci
  repeat(camX, viewW, 0.2, 400, 200, (sx, i) => {
    ctx.strokeStyle = 'rgba(22,101,52,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, 22);
    ctx.quadraticCurveTo(sx + 200, 90, sx + 400, 22);
    ctx.stroke();
    const cols = ['#ef4444', '#fde047', '#38bdf8', '#4ade80'];
    for (let k = 1; k < 8; k++) {
      const t = k / 8;
      const bx = sx + 400 * t;
      const by = (1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * 90 + t * t * 22;
      ctx.fillStyle = cols[(k + i) % 4];
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 3 + k + i * 3);
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(bx, by + 6, 5, 0, TAU); ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  });
}

const SCENES = { cameretta, cucina, bagno, garage, natale };

export function drawBackdrop(ctx, lvl, camX, viewW, time) {
  const fn = SCENES[lvl.id];
  if (fn) fn(ctx, camX, viewW, time, lvl);
  if (lvl.ceiling) drawCeiling(ctx, lvl, camX, viewW, time);
}

// ───────────── Pericoli (nel piano di gioco, già traslato di -camX) ─────────────
export function drawHazards(ctx, state, camX, viewW, time) {
  const lvl = state.level;
  const clock = state.clock || 0;
  for (const h of lvl.hazards || []) {
    if (h.x + h.w < camX - 40 || h.x > camX + viewW + 40) continue;
    if (h.type === 'flame') {
      const t = flameT(h, clock);
      const cx = h.x + h.w / 2;
      const base = h.y + h.h;
      // bruciatore
      ctx.fillStyle = '#1f2937';
      ctx.beginPath(); ctx.roundRect(cx - 34, base - 10, 68, 14, 5); ctx.fill();
      ctx.fillStyle = '#374151';
      ctx.beginPath(); ctx.roundRect(cx - 26, base - 14, 52, 8, 4); ctx.fill();
      const warn = t > h.period - 0.55;
      const on = t < h.on;
      if (!on) {
        // fiammella pilota (avviso prima dell'accensione)
        ctx.fillStyle = warn ? `rgba(96,165,250,${0.5 + 0.5 * Math.sin(time * 40)})` : 'rgba(96,165,250,0.7)';
        const s = warn ? 14 : 7;
        ctx.beginPath(); ctx.moveTo(cx - 6, base - 14); ctx.quadraticCurveTo(cx, base - 14 - s, cx + 6, base - 14); ctx.fill();
      } else {
        const k = Math.min(1, t / 0.12) * Math.min(1, (h.on - t) / 0.15 + 0.3);
        const glow = ctx.createRadialGradient(cx, base - 30, 4, cx, base - 30, 90);
        glow.addColorStop(0, 'rgba(251,146,60,0.5)');
        glow.addColorStop(1, 'rgba(251,146,60,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(cx, base - 30, 90, 0, TAU); ctx.fill();
        for (let n = 0; n < 3; n++) {
          const fx = cx - 18 + n * 18;
          const fh = (h.h - 4) * k * (0.78 + 0.22 * Math.sin(time * 18 + n * 2));
          ctx.fillStyle = ['#ef4444', '#f97316', '#fbbf24'][n];
          ctx.beginPath();
          ctx.moveTo(fx - 13, base - 12);
          ctx.quadraticCurveTo(fx - 8, base - 12 - fh * 0.55, fx + Math.sin(time * 14 + n) * 3, base - 12 - fh);
          ctx.quadraticCurveTo(fx + 9, base - 12 - fh * 0.5, fx + 13, base - 12);
          ctx.fill();
        }
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.ellipse(cx, base - 22, 8, 11 * k, 0, 0, TAU); ctx.fill();
      }
    } else if (h.type === 'crusher') {
      const L = crusherLen(h, clock);
      const ph = crusherPhase(h, clock);
      const warn = ph > 0.38 && ph < 0.5;
      const cx = h.x + h.w / 2;
      // alloggiamento sul soffitto
      ctx.fillStyle = '#18181b';
      ctx.fillRect(h.x - 6, 0, h.w + 12, 26);
      // asta idraulica
      const sg = ctx.createLinearGradient(cx - 12, 0, cx + 12, 0);
      sg.addColorStop(0, '#71717a'); sg.addColorStop(0.5, '#e4e4e7'); sg.addColorStop(1, '#52525b');
      ctx.fillStyle = sg;
      ctx.fillRect(cx - 12, 20, 24, Math.max(0, L - 44));
      // testa
      const top = L - 44;
      const hg = ctx.createLinearGradient(0, top, 0, L);
      hg.addColorStop(0, '#71717a'); hg.addColorStop(1, '#3f3f46');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.roundRect(h.x, top, h.w, 36, 6); ctx.fill();
      // strisce di pericolo
      ctx.save();
      ctx.beginPath(); ctx.rect(h.x, top + 8, h.w, 14); ctx.clip();
      for (let x = h.x - 20; x < h.x + h.w + 20; x += 22) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(x, top + 22); ctx.lineTo(x + 11, top + 22); ctx.lineTo(x + 19, top + 8); ctx.lineTo(x + 8, top + 8); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // denti
      ctx.fillStyle = '#a1a1aa';
      for (let x = h.x + 4; x < h.x + h.w - 6; x += 14) {
        ctx.beginPath(); ctx.moveTo(x, top + 36); ctx.lineTo(x + 7, top + 44); ctx.lineTo(x + 14, top + 36); ctx.fill();
      }
      if (warn) {
        ctx.fillStyle = `rgba(239,68,68,${0.35 + 0.35 * Math.sin(time * 40)})`;
        ctx.beginPath(); ctx.roundRect(h.x - 4, top - 4, h.w + 8, 46, 8); ctx.fill();
        // ombra di avviso a terra
        ctx.fillStyle = 'rgba(239,68,68,0.18)';
        ctx.fillRect(h.x, h.maxH - 4, h.w, 6);
      }
      if (ph > 0.57 && ph < 0.62) {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(h.x - 14, h.maxH - 8, h.w + 28, 6);
      }
    }
  }
}

// ───────────── Zone: correnti di vapore e vento (dietro al robot) ─────────────
export function drawZonesBack(ctx, state, camX, viewW, time) {
  for (const z of state.level.zones || []) {
    if (z.x + z.w < camX - 40 || z.x > camX + viewW + 40) continue;
    if (z.type === 'updraft') {
      const g = ctx.createLinearGradient(0, z.y, 0, z.y + z.h);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(255,255,255,0.2)');
      ctx.fillStyle = g;
      ctx.fillRect(z.x, z.y, z.w, z.h);
      // bocchetta
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(z.x - 6, 596, z.w + 12, 10);
      for (let k = 0; k < 16; k++) {
        const t = (time * 0.55 + k * 0.173) % 1;
        const px = z.x + 10 + ((k * 37) % (z.w - 20)) + Math.sin(t * 9 + k) * 8;
        const py = z.y + z.h - t * z.h;
        ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - t)})`;
        ctx.beginPath(); ctx.arc(px, py, 5 + t * 12, 0, TAU); ctx.fill();
      }
    }
  }
}

export function drawZonesFront(ctx, state, camX, viewW, time) {
  const clock = time;
  for (const z of state.level.zones || []) {
    if (z.x + z.w < camX - 40 || z.x > camX + viewW + 40) continue;
    if (z.type === 'water') {
      const top = z.y;
      const x0 = Math.max(z.x, camX - 20);
      const x1 = Math.min(z.x + z.w, camX + viewW + 20);
      const g = ctx.createLinearGradient(0, top, 0, 600);
      g.addColorStop(0, 'rgba(56,189,248,0.38)');
      g.addColorStop(1, 'rgba(3,105,161,0.62)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, 640);
      for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, top + Math.sin(x * 0.045 + clock * 2.4) * 3.5);
      ctx.lineTo(x1, 640);
      ctx.closePath();
      ctx.fill();
      // linea della superficie
      ctx.strokeStyle = 'rgba(224,242,254,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = x0; x <= x1; x += 12) {
        const y = top + Math.sin(x * 0.045 + clock * 2.4) * 3.5;
        if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // raggi di luce subacquei
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let x = Math.ceil(x0 / 140) * 140; x < x1; x += 140) {
        const sw = Math.sin(clock * 0.8 + x) * 14;
        ctx.beginPath(); ctx.moveTo(x + sw, top); ctx.lineTo(x + 40 + sw, top); ctx.lineTo(x + 10, 600); ctx.lineTo(x - 50, 600); ctx.closePath(); ctx.fill();
      }
      // bollicine
      ctx.strokeStyle = 'rgba(224,242,254,0.55)';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < Math.ceil((x1 - x0) / 90); k++) {
        const bx = x0 + ((k * 90 + 37) % (x1 - x0));
        const t = (clock * 0.3 + k * 0.31) % 1;
        ctx.beginPath(); ctx.arc(bx + Math.sin(t * 10 + k) * 6, 600 - t * (600 - top), 3 + (k % 3) * 2, 0, TAU); ctx.stroke();
      }
    } else if (z.type === 'wind') {
      if (state.level.zones.indexOf(z) < 0) continue;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const n = Math.max(10, Math.round(z.w / 28));
      for (let k = 0; k < n; k++) {
        const t = (clock * 0.55 * (z.force / 140) + k * 0.137) % 1;
        const baseX = z.x + ((k * 97) % z.w);
        const px = z.dir > 0 ? z.x + ((baseX - z.x + t * z.w) % z.w) : z.x + z.w - ((z.x + z.w - baseX + t * z.w) % z.w);
        const py = z.y + ((k * 61) % z.h);
        const len = 26 + (k % 4) * 10;
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + z.dir * len * 0.5, py - 5, px + z.dir * len, py);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.lineCap = 'butt';
    }
  }
}

export { hazardRect };
