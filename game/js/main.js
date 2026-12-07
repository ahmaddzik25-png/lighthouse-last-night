// The conductor: wires the canvas, the story, the inventory and the
// sound together, and runs the game loop. One job: input in, pictures
// and words out.

import { drawScene, pickAt, HOTSPOTS, GULL, VIEW_W, VIEW_H, GROUND_Y } from './scene.js';
import {
  createState,
  resetState,
  clickHotspot,
  clickGull,
  lampHint,
} from './story.js';
import { renderInventory, toggleItem, ITEMS } from './inventory.js';
import { unlockAudio, playSound, playClick, toggleMute } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const hintEl = document.getElementById('hint');
const inventoryEl = document.getElementById('inventory');
const soundButton = document.getElementById('sound-toggle');

const state = createState();

// The canvas paints at 1280x560 and scales cleanly to the page.
function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/** Show the current dialogue line in the bar under the scene. */
function showDialogue() {
  speakerEl.textContent = state.dialogue.speaker;
  lineEl.textContent = state.dialogue.text;
  const selected = ITEMS.find((item) => item.id === state.selectedItem);
  if (state.won) {
    hintEl.textContent = 'The light is restored. Click anywhere to play again.';
  } else if (selected) {
    hintEl.textContent = `${selected.name} selected — ${selected.hint}. Click a hotspot to use it.  ·  Tab: next hotspot · 1/2: pick an item · Enter: use it`;
  } else {
    hintEl.textContent = `${lampHint(state)}  ·  Tab: next hotspot · 1/2: pick an item · Enter: use it`;
  }
}

/** Re-render the inventory strip after a selection changes. */
function showInventory() {
  renderInventory(inventoryEl, state, (id) => {
    unlockAudio();
    toggleItem(state, id);
    playClick();
    showInventory();
  });
}

/** Answer a story beat: play its sound and show its line. */
function answerBeat() {
  if (state.sound) playSound(state.sound);
  state.sound = null;
  showDialogue();
}

/** The ?shot= hook presets a state for screenshots, nothing more. */
function applyShotParam() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'dialogue') {
    clickGull(state);
    state.sound = null;
  } else if (shot === 'lit') {
    state.logbookRead = true;
    state.galleryUnlocked = true;
    state.lampLit = true;
    state.won = true;
    state.dialogue = {
      speaker: 'MARA',
      text: 'Just as the logbook promised: the match kisses the wick, and the lamp burns bright. THE LIGHT IS RESTORED!',
    };
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function handleHover(event) {
  const { x, y } = canvasPoint(event);
  const hit = pickAt(x, y);
  state.hovered = hit;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  canvas.setAttribute('aria-label', hit ? `Hotspot: ${hit}` : 'The lighthouse scene');
}

function handleClick(event) {
  unlockAudio();
  if (state.won) {
    resetState(state);
    showDialogue();
    showInventory();
    return;
  }
  const { x, y } = canvasPoint(event);
  const hit = pickAt(x, y);
  if (hit === 'gull') {
    clickGull(state);
    answerBeat();
    return;
  }
  if (hit) {
    clickHotspot(state, hit);
    answerBeat();
    showInventory();
    return;
  }
  // Anywhere else, Mara walks there: walking answers at once.
  if (y > 440) {
    state.maraTargetX = Math.max(60, Math.min(VIEW_W - 60, x));
    state.maraFacing = state.maraTargetX >= state.maraX ? 1 : -1;
    playClick();
  }
}

/** Tab cycles the hotspots and the gull; Enter uses the focused one. */
const FOCUS_ORDER = [...HOTSPOTS.map((h) => h.id), 'gull'];
function cycleFocus() {
  const idx = FOCUS_ORDER.indexOf(state.focused);
  state.focused = FOCUS_ORDER[(idx + 1) % FOCUS_ORDER.length];
  state.hovered = state.focused;
}
function activateFocused() {
  if (!state.focused) {
    cycleFocus();
    return;
  }
  if (state.focused === 'gull') {
    clickGull(state);
  } else {
    clickHotspot(state, state.focused);
  }
  answerBeat();
  showInventory();
}

function handleKey(event) {
  if (event.key === 'Tab') {
    event.preventDefault();
    unlockAudio();
    cycleFocus();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    unlockAudio();
    activateFocused();
  } else if (event.key === '1' || event.key === '2') {
    unlockAudio();
    toggleItem(state, ITEMS[Number(event.key) - 1].id);
    playClick();
    showInventory();
  } else if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute();
    soundButton.textContent = muted ? 'Sound: off (M)' : 'Sound: on (M)';
  } else if (event.key === 'r' || event.key === 'R') {
    resetState(state);
    showDialogue();
    showInventory();
  }
}

let lastTime = 0;
function frame(now) {
  const t = now / 1000;
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  // Mara walks toward where the player clicked, then stops.
  const dx = state.maraTargetX - state.maraX;
  if (Math.abs(dx) > 2) {
    state.maraX += Math.sign(dx) * Math.min(Math.abs(dx), 170 * dt);
    state.maraFacing = Math.sign(dx);
  }
  drawScene(ctx, state, t);
  requestAnimationFrame(frame);
}

soundButton.addEventListener('click', () => {
  const muted = toggleMute();
  soundButton.textContent = muted ? 'Sound: off (M)' : 'Sound: on (M)';
});
canvas.addEventListener('mousemove', handleHover);
canvas.addEventListener('mouseleave', () => {
  state.hovered = null;
});
canvas.addEventListener('click', handleClick);
window.addEventListener('keydown', handleKey);
window.addEventListener('resize', fitCanvas);

fitCanvas();
applyShotParam();
showDialogue();
showInventory();
requestAnimationFrame(frame);
