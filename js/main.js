import { WORLDS } from './levels.js';
import { SoundFX } from './audio.js';
import { stepPhysics } from './physics.js';
import { Renderer } from './renderer.js';
import { updateFx } from './fx.js';

const canvas = document.getElementById('gameCanvas');
const renderer = new Renderer(canvas);
const sound = new SoundFX();

const mapOverlay = document.getElementById('mapOverlay');
const worldsGrid = document.getElementById('worldsGrid');
const modalOverlay = document.getElementById('modalOverlay');
const hudActions = document.getElementById('hudActions');
const touchControls = document.getElementById('touchControls');

const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnMode = document.getElementById('btnMode');
const btnAudio = document.getElementById('btnAudio');
const btnPause = document.getElementById('btnPause');
const mapModeClassic = document.getElementById('mapModeClassic');
const mapModeAuto = document.getElementById('mapModeAuto');

const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalStats = document.getElementById('modalStats');
const btnPrimary = document.getElementById('btnPrimary');
const btnRestart = document.getElementById('btnRestart');
const btnToMap = document.getElementById('btnToMap');

const SAVE_KEY = 'mondo_miniatura_save_v1';
let saveData = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');

let autoRun = false;
let currentWorldIndex = 0;
let mode = 'map'; // 'map' | 'playing' | 'paused' | 'win' | 'gameover'
let state = null;

const input = { left: false, right: false, jumpPressed: false, jumpHeld: false };

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function updateModeUI() {
  btnMode.textContent = autoRun ? '🏃 Corsa Auto' : '🎮 Classica + Tap';
  mapModeClassic.classList.toggle('active', !autoRun);
  mapModeAuto.classList.toggle('active', autoRun);
  if (state) state.autoRun = autoRun;
  touchControls.classList.toggle('hidden', mode !== 'playing' || autoRun);
}

function renderMap() {
  worldsGrid.innerHTML = '';
  WORLDS.forEach((w, idx) => {
    const prog = saveData[w.id] || { cleared: false, batteries: 0 };
    const card = document.createElement('button');
    card.className = `world-card ${w.isChristmas ? 'christmas' : ''} ${prog.cleared ? 'cleared' : ''}`;
    card.style.setProperty('--accent', w.theme.accent || '#38bdf8');
    card.style.setProperty('--sky-a', w.theme.skyTop);
    card.style.setProperty('--sky-b', w.theme.skyBot);
    card.style.setProperty('--i', idx);
    const pips = [0, 1, 2].map((i) => `<i class="${i < prog.batteries ? 'on' : ''}"></i>`).join('');
    card.innerHTML = `
      ${w.badge ? `<span class="world-badge">${w.badge}</span>` : ''}
      <div class="world-icon">${w.icon}</div>
      <div class="world-num">${w.num}</div>
      <div class="world-name">${w.name}</div>
      <div class="world-desc">${w.desc}</div>
      <div class="world-trait">${w.trait || ''}</div>
      <div class="world-progress">
        <span class="world-status">${prog.cleared ? '✓ Completato' : '▶ Gioca'}</span>
        <span class="pips" title="Batterie dorate: ${prog.batteries}/3">${pips}</span>
      </div>
    `;
    card.onclick = () => startLevel(idx);
    worldsGrid.appendChild(card);
  });
}

function startLevel(idx) {
  currentWorldIndex = idx;
  const lvl = WORLDS[idx];
  state = {
    level: lvl,
    autoRun,
    lives: 3,
    scoreButtons: 0,
    scoreBatteries: 0,
    checkpointReached: false,
    respawnPos: { ...lvl.spawn },
    cameraX: 0,
    ripples: [],
    particles: [],
    floaters: [],
    shake: 0,
    time: 0,
    player: {
      x: lvl.spawn.x, y: lvl.spawn.y, w: 32, h: 42,
      vx: 0, vy: 0, facing: 1, grounded: false,
      coyote: 0, jumpBuffer: 0, invuln: 0, squash: 0,
      hasSpring: false, onSlippery: false, conveyorDir: 0
    },
    clock: 0,
    platforms: lvl.platforms.map((p) => ({ ...p, ox: p.x, oy: p.y, bounceAnim: 0, broken: false })),
    enemies: lvl.enemies.map((e) => ({
      ...e,
      w: (e.type === 'car' || e.type === 'train') ? 54 : e.type === 'fish' ? 44 : 32,
      h: e.type === 'fish' ? 26 : 30,
      vx: e.speed, alive: true
    })),
    buttons: lvl.buttons.map((b) => ({ ...b, collected: false })),
    batteries: lvl.batteries.map((b) => ({ ...b, collected: false })),
    powerups: lvl.powerups.map((p) => ({ ...p, collected: false }))
  };
  mode = 'playing';
  mapOverlay.classList.add('hidden');
  modalOverlay.classList.add('hidden');
  hudActions.classList.remove('hidden');
  updateModeUI();
  sound.init();
}

function showModal(type) {
  mode = type;
  modalOverlay.classList.remove('hidden');
  touchControls.classList.add('hidden');
  if (type === 'paused') {
    modalTitle.textContent = '⏸ Pausa';
    modalDesc.textContent = `${state.level.num} — ${state.level.name}`;
    modalStats.textContent = `🟣 ${state.scoreButtons}   🔋 ${state.scoreBatteries}/3`;
    btnPrimary.textContent = 'Riprendi';
    btnPrimary.onclick = () => {
      mode = 'playing';
      modalOverlay.classList.add('hidden');
      updateModeUI();
    };
  } else if (type === 'win') {
    const id = state.level.id;
    const prev = saveData[id] || { cleared: false, batteries: 0 };
    saveData[id] = {
      cleared: true,
      batteries: Math.max(prev.batteries, state.scoreBatteries)
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    modalTitle.textContent = `🎉 ${state.level.name} Completato!`;
    modalDesc.textContent = `Hai raggiunto: ${state.level.theme.goalName}`;
    modalStats.textContent = `🟣 Bottoni: ${state.scoreButtons}   🔋 Batterie: ${state.scoreBatteries}/3`;
    const hasNext = currentWorldIndex < WORLDS.length - 1;
    btnPrimary.textContent = hasNext ? 'Prossimo Mondo ▶' : 'Torna alla Mappa';
    btnPrimary.onclick = () => hasNext ? startLevel(currentWorldIndex + 1) : openMap();
  } else if (type === 'gameover') {
    modalTitle.textContent = '💥 Batteria Scarica!';
    modalDesc.textContent = 'Riprova il percorso: il robottino è pronto a ripartire.';
    modalStats.textContent = `🟣 ${state.scoreButtons}   🔋 ${state.scoreBatteries}/3`;
    btnPrimary.textContent = 'Riprova subito';
    btnPrimary.onclick = () => startLevel(currentWorldIndex);
  }
}

// ───────── Secondo gioco: Candy-Man ─────────
let candy = null;
async function openCandy() {
  sound.init();
  if (!candy) {
    const { CandyGame } = await import('./candy/game.js');
    candy = new CandyGame({
      root: document.getElementById('candyRoot'),
      sound,
      getBatteries: () => Object.values(saveData).reduce((n, w) => n + (w && w.batteries ? w.batteries : 0), 0),
      onExit: () => { openMap(); }
    });
  }
  mode = 'candy';
  mapOverlay.classList.add('hidden');
  candy.open();
}
document.getElementById('btnCandy').onclick = openCandy;

function openMap() {
  mode = 'map';
  modalOverlay.classList.add('hidden');
  hudActions.classList.add('hidden');
  touchControls.classList.add('hidden');
  mapOverlay.classList.remove('hidden');
  renderMap();
}

// Tap-to-Jump on Canvas
function triggerTapJump(clientX, clientY) {
  if (mode !== 'playing') return;
  input.jumpPressed = true;
  input.jumpHeld = true;
  state.ripples.push({ x: clientX, y: clientY, radius: 10, alpha: 0.9 });
}

canvas.addEventListener('pointerdown', (e) => {
  triggerTapJump(e.clientX, e.clientY);
});
window.addEventListener('pointerup', () => {
  input.jumpHeld = false;
});

// Multi-touch Arrows
function bindArrow(btn, key) {
  btn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    input[key] = true;
    btn.classList.add('pressed');
  });
  const release = (e) => {
    e.stopPropagation();
    input[key] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('pointerleave', release);
}
bindArrow(btnLeft, 'left');
bindArrow(btnRight, 'right');

// Keyboard
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (!input.jumpHeld) input.jumpPressed = true;
    input.jumpHeld = true;
  }
  if ((e.code === 'Escape' || e.code === 'KeyP') && mode === 'playing') showModal('paused');
  else if ((e.code === 'Escape' || e.code === 'KeyP') && mode === 'paused') btnPrimary.onclick();
  if (e.code === 'KeyM') btnAudio.click();
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') input.jumpHeld = false;
});

// Buttons
btnMode.onclick = (e) => { e.stopPropagation(); autoRun = !autoRun; updateModeUI(); };
mapModeClassic.onclick = () => { autoRun = false; updateModeUI(); };
mapModeAuto.onclick = () => { autoRun = true; updateModeUI(); };
btnAudio.onclick = (e) => {
  e.stopPropagation();
  btnAudio.textContent = sound.toggleMute() ? '🔇' : '🔊';
};
btnPause.onclick = (e) => { e.stopPropagation(); if (mode === 'playing') showModal('paused'); };
btnRestart.onclick = () => startLevel(currentWorldIndex);
btnToMap.onclick = openMap;

// Gamepad polling
let prevPadJump = false;
function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads[0];
  if (!gp) return;
  const ax = gp.axes[0] || 0;
  input.left = ax < -0.3 || gp.buttons[14]?.pressed;
  input.right = ax > 0.3 || gp.buttons[15]?.pressed;
  const j = gp.buttons[0]?.pressed || gp.buttons[1]?.pressed;
  if (j && !prevPadJump) input.jumpPressed = true;
  input.jumpHeld = !!j;
  prevPadJump = !!j;
}

// Main Loop
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;

  if (state && (mode === 'playing' || mode === 'paused' || mode === 'win' || mode === 'gameover')) {
    if (mode === 'playing') {
      state.time += dt;
      pollGamepad();
      stepPhysics(state, input, dt, sound, () => showModal('win'), () => showModal('gameover'));

      // Camera fluida con look-ahead nella direzione di corsa
      const scale = canvas.height / 600;
      const viewW = canvas.width / scale;
      const look = Math.max(-60, Math.min(90, state.player.vx * 0.25));
      const targetCam = state.player.x - viewW * 0.34 + look;
      state.cameraX += (targetCam - state.cameraX) * Math.min(1, 6 * dt);

      for (const r of state.ripples) {
        r.radius += 220 * dt;
        r.alpha -= 2.2 * dt;
      }
      state.ripples = state.ripples.filter((r) => r.alpha > 0);
    }
    // gli effetti continuano anche sotto i menu (coriandoli della vittoria!)
    updateFx(state, dt);
    renderer.draw(state, now / 1000);
  }
  requestAnimationFrame(loop);
}

// Strumenti di debug: apri la pagina con ?debug per teletrasportarti tra i livelli
if (location.search.includes('debug')) {
  window.__g = { get state() { return state; }, startLevel, input };
}

renderMap();
updateModeUI();
requestAnimationFrame(loop);
