// The sound: tiny WebAudio bleeps from oscillators only. No audio
// files, nothing fetched. One job: turn game moments into sound, and
// stay silent until the player has clicked once (browsers demand it).

let context = null;
let muted = false;

function ensureContext() {
  if (context === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Call from the first user gesture, so later sounds are allowed. */
export function unlockAudio() {
  ensureContext();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, startAt, length, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const now = ctx.currentTime + startAt;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + length + 0.05);
}

/** A soft click for a hotspot or an item. */
export function playClick() {
  tone(620, 0, 0.09, 'triangle', 0.1);
  tone(930, 0.02, 0.07, 'sine', 0.06);
}

/** A page-turn rustle for the logbook. */
export function playPage() {
  tone(340, 0, 0.12, 'triangle', 0.07);
  tone(260, 0.08, 0.14, 'triangle', 0.05);
}

/** A radio crackle: two short bursts. */
export function playRadio() {
  tone(180, 0, 0.07, 'square', 0.04);
  tone(240, 0.09, 0.07, 'square', 0.04);
  tone(520, 0.2, 0.16, 'sine', 0.08);
}

/** A low thunk for a locked door or a wrong use. */
export function playThunk() {
  tone(140, 0, 0.16, 'sine', 0.14);
  tone(90, 0.02, 0.18, 'triangle', 0.1);
}

/** A key turning: a bright metallic tick. */
export function playUnlock() {
  tone(880, 0, 0.08, 'triangle', 0.1);
  tone(1174, 0.07, 0.12, 'triangle', 0.1);
  tone(1568, 0.16, 0.2, 'sine', 0.08);
}

/** A gull's cry: a quick falling chirp. */
export function playGull() {
  const ctx = ensureContext();
  if (muted || !ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(1450, now);
  osc.frequency.exponentialRampToValueAtTime(950, now + 0.22);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.3);
}

/** A warm two-note chime for a small success. */
export function playChime() {
  tone(660, 0, 0.25, 'sine', 0.1);
  tone(990, 0.12, 0.35, 'sine', 0.09);
}

/** The win arpeggio: the lamp catching, note by note. */
export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.4, 'sine', 0.11));
}

/** Play the sound a story beat asks for, by name. */
export function playSound(name) {
  switch (name) {
    case 'page':
      playPage();
      break;
    case 'radio':
      playRadio();
      break;
    case 'thunk':
      playThunk();
      break;
    case 'unlock':
      playUnlock();
      break;
    case 'gull':
      playGull();
      break;
    case 'chime':
      playChime();
      break;
    case 'win':
      playWin();
      break;
    default:
      playClick();
  }
}
