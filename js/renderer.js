export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.snowflakes = Array.from({ length: 65 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 700,
      r: 1.5 + Math.random() * 3,
      sp: 25 + Math.random() * 45
    }));
  }

  draw(state, time) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const lvl = state.level;
    const t = lvl.theme;

    // Virtual height 600px, dynamic aspect width
    const scale = H / 600;
    const viewW = W / scale;
    const camX = Math.max(0, Math.min(lvl.length - viewW, state.cameraX));

    ctx.save();
    ctx.scale(scale, scale);

    // 1. Sky / Room Backdrop (Parallax 0.12x)
    const sky = ctx.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, t.skyTop);
    sky.addColorStop(1, t.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, 600);

    // Background windows & volumetric light rays
    const winStep = 480;
    const startWin = Math.floor((camX * 0.12) / winStep) * winStep;
    for (let wx = startWin - winStep; wx < camX * 0.12 + viewW + winStep; wx += winStep) {
      const sx = wx - camX * 0.12;
      ctx.fillStyle = lvl.isChristmas ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 244, 214, 0.14)';
      ctx.fillRect(sx + 60, 55, 160, 210);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 6;
      ctx.strokeRect(sx + 60, 55, 160, 210);

      // Volumetric light beam
      ctx.fillStyle = t.light;
      ctx.beginPath();
      ctx.moveTo(sx + 60, 55);
      ctx.lineTo(sx + 220, 55);
      ctx.lineTo(sx + 380, 600);
      ctx.lineTo(sx + 160, 600);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Midground Furniture Silhouettes (Parallax 0.35x)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let mx = 0; mx < lvl.length * 0.4; mx += 320) {
      const sx = mx - camX * 0.35;
      if (sx < -260 || sx > viewW + 260) continue;
      ctx.fillRect(sx, 260, 170, 340);
      ctx.fillRect(sx + 200, 340, 100, 260);
    }

    // Christmas Bokeh lights
    if (lvl.isChristmas) {
      const colors = ['#ef4444', '#22c55e', '#fde047', '#38bdf8'];
      for (let i = 0; i < 24; i++) {
        const bx = ((i * 190) - camX * 0.45) % (viewW + 200);
        const by = 80 + Math.sin(i * 1.7 + time) * 35 + (i % 3) * 60;
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.22 + 0.14 * Math.sin(time * 2.5 + i);
        ctx.beginPath();
        ctx.arc(bx < -40 ? bx + viewW + 200 : bx, by, 16 + (i % 3) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 3. World Plane (1.0x)
    ctx.save();
    ctx.translate(-camX, 0);

    // Platforms with 2.5D top lip & shadow
    for (const plat of state.platforms) {
      if (plat.broken) continue;
      if (plat.x + plat.w < camX - 80 || plat.x > camX + viewW + 80) continue;

      const yOff = plat.bounceAnim ? Math.sin(plat.bounceAnim * Math.PI) * 8 : 0;
      const py = plat.y + yOff;

      // Ambient occlusion shadow under platform
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(plat.x + 6, py + plat.h, plat.w - 4, 10);

      if (plat.type === 'bounce') {
        ctx.fillStyle = plat.isBell ? '#dc2626' : '#f43f5e';
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, 14);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.roundRect(plat.x + 12, py + 5, plat.w - 24, 7, 4);
        ctx.fill();
      } else if (plat.type === 'bubble') {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, 14);
        ctx.fill();
        ctx.stroke();
      } else if (plat.type === 'slippery') {
        ctx.fillStyle = plat.color || '#eab308';
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.roundRect(plat.x, py, plat.w, plat.h, 6);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (plat.type === 'conveyor') {
        ctx.fillStyle = '#27272a';
        ctx.fillRect(plat.x, py, plat.w, plat.h);
        ctx.fillStyle = '#facc15';
        const shift = ((time * 90 * (plat.dir || 1)) % 24 + 24) % 24;
        for (let cx = plat.x + shift; cx < plat.x + plat.w - 8; cx += 24) {
          ctx.fillRect(cx, py + 6, 10, 4);
        }
      } else {
        ctx.fillStyle = plat.color || t.floor;
        ctx.fillRect(plat.x, py, plat.w, plat.h);
        // 2.5D top face
        ctx.fillStyle = plat.color ? 'rgba(255,255,255,0.24)' : t.floorTop;
        ctx.fillRect(plat.x, py, plat.w, 10);
        // Gift ribbon
        if (plat.type === 'gift') {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(plat.x + plat.w / 2 - 7, py, 14, plat.h);
        }
        // Lego studs
        if (plat.type === 'lego') {
          ctx.fillStyle = plat.color;
          for (let lx = plat.x + 12; lx < plat.x + plat.w - 16; lx += 24) {
            ctx.fillRect(lx, py - 6, 14, 6);
          }
        }
      }
    }

    // Checkpoint
    const cp = lvl.checkpoint;
    ctx.fillStyle = state.checkpointReached ? '#fde047' : '#94a3b8';
    ctx.fillRect(cp.x - 4, cp.y - 46, 8, 96);
    ctx.beginPath();
    ctx.arc(cp.x, cp.y - 48, 16, 0, Math.PI * 2);
    ctx.fill();
    if (state.checkpointReached) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 48, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Goal
    const g = lvl.goal;
    if (lvl.isChristmas) {
      // Christmas Tree
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(g.x + 12, g.y - 70);
      ctx.lineTo(g.x - 34, g.y + 50);
      ctx.lineTo(g.x + 58, g.y + 50);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(g.x + 12, g.y - 76, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(g.x - 12, g.y - 10, 56, 62);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(g.x + 12, g.y - 70, 6, 60);
      ctx.beginPath();
      ctx.moveTo(g.x + 18, g.y - 70);
      ctx.lineTo(g.x + 56, g.y - 54);
      ctx.lineTo(g.x + 18, g.y - 38);
      ctx.closePath();
      ctx.fill();
    }

    // Buttons
    for (const b of state.buttons) {
      if (b.collected) continue;
      const bob = Math.sin(time * 4 + b.x * 0.05) * 4;
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(b.x, b.y + bob, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Golden Batteries
    for (const bat of state.batteries) {
      if (bat.collected) continue;
      const bob = Math.sin(time * 3.5 + bat.x) * 5;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(bat.x - 10, bat.y - 14 + bob, 20, 28, 4);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bat.x - 5, bat.y - 19 + bob, 10, 5);
    }

    // Powerups (Spring)
    for (const pw of state.powerups) {
      if (pw.collected) continue;
      const bob = Math.sin(time * 4) * 4;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pw.x - 10, pw.y + 10 + bob);
      ctx.lineTo(pw.x + 10, pw.y + 2 + bob);
      ctx.lineTo(pw.x - 10, pw.y - 6 + bob);
      ctx.lineTo(pw.x + 10, pw.y - 14 + bob);
      ctx.stroke();
    }

    // Enemies
    for (const e of state.enemies) {
      if (!e.alive) continue;
      if (e.type === 'car' || e.type === 'train') {
        ctx.fillStyle = e.type === 'train' ? '#15803d' : '#dc2626';
        ctx.beginPath();
        ctx.roundRect(e.x, e.y, e.w, e.h - 6, 8);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(e.x + 12, e.y + e.h - 4, 7, 0, Math.PI * 2);
        ctx.arc(e.x + e.w - 12, e.y + e.h - 4, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = e.type === 'snowball' ? '#f8fafc' : '#94a3b8';
        ctx.beginPath();
        ctx.arc(e.x + e.w / 2, e.y + e.h / 2, e.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(e.x + 9, e.y + 10, 5, 5);
        ctx.fillRect(e.x + 19, e.y + 10, 5, 5);
      }
    }

    // Player Robot + Dynamic Contact Shadow
    const p = state.player;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h + 2, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.invuln <= 0 || Math.floor(time * 16) % 2 === 0) {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h);
      ctx.scale(1 - p.squash * 0.5, 1 + p.squash * 0.5);

      // Spring aura
      if (p.hasSpring) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -p.h / 2, 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Body
      ctx.fillStyle = '#2299c4';
      ctx.beginPath();
      ctx.roundRect(-16, -38, 32, 34, 8);
      ctx.fill();
      // Visor
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-12, -32, 24, 14, 5);
      ctx.fill();
      // Glowing eyes
      ctx.fillStyle = '#fde047';
      const eyeShift = p.facing * 3;
      ctx.beginPath();
      ctx.arc(-4 + eyeShift, -25, 3, 0, Math.PI * 2);
      ctx.arc(6 + eyeShift, -25, 3, 0, Math.PI * 2);
      ctx.fill();
      // Antenna
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(0, -47);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -49, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore(); // End world plane

    // 4. Foreground Parallax Silhouettes (1.35x)
    ctx.fillStyle = 'rgba(10, 8, 18, 0.42)';
    for (let fx = 280; fx < lvl.length * 1.4; fx += 920) {
      const sx = fx - camX * 1.35;
      if (sx < -120 || sx > viewW + 120) continue;
      ctx.fillRect(sx, 515, 70, 95);
    }

    // Christmas Snowfall
    if (lvl.isChristmas) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const s of this.snowflakes) {
        const sy = (s.y + time * s.sp) % 600;
        const sx = (s.x + Math.sin(time + s.y) * 18) % viewW;
        ctx.beginPath();
        ctx.arc(sx < 0 ? sx + viewW : sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tap-to-Jump Ripples
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x / scale, r.y / scale, r.radius / scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    // HUD Top Left
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(14, 14, 295, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(
      `❤️ ${state.lives}   🟣 ${state.scoreButtons}   🔋 ${state.scoreBatteries}/3   ${lvl.icon} ${lvl.name}`,
      28,
      40
    );

    ctx.restore();
  }
}
