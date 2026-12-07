// The painter: every pixel of the scene is drawn here in code.
// One job: paint the lighthouse, the sea, the rocks, Mara and Captain
// from the game state. No images, no assets, nothing fetched.

export const VIEW_W = 1280;
export const VIEW_H = 560;

/** The three hotspots, in canvas coordinates, with their labels. */
export const HOTSPOTS = [
  { id: 'lamp', x: 880, y: 108, r: 54, label: 'THE LAMP' },
  { id: 'logbook', x: 272, y: 458, r: 44, label: 'THE LOGBOOK' },
  { id: 'radio', x: 622, y: 372, r: 46, label: 'THE RADIO' },
];

/** Captain the gull's perch, also clickable. */
export const GULL = { x: 1085, y: 448, r: 38 };

/** A tiny deterministic random, so the stars and rain never change. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * VIEW_W,
  y: rand() * 240,
  r: 0.6 + rand() * 1.5,
  tw: rand() * Math.PI * 2,
}));
const RAIN = Array.from({ length: 70 }, () => ({
  x: rand() * VIEW_W,
  y: rand() * VIEW_H,
  len: 10 + rand() * 14,
  speed: 260 + rand() * 160,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1b2a52');
  sky.addColorStop(1, '#2c4a6b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 320);
  for (const s of STARS) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.9 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low and gold over the sea.
  const moon = ctx.createRadialGradient(1120, 90, 6, 1120, 90, 70);
  moon.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
  moon.addColorStop(0.25, 'rgba(255, 240, 190, 0.35)');
  moon.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(1040, 10, 160, 160);
  ctx.fillStyle = '#f7e8b0';
  ctx.beginPath();
  ctx.arc(1120, 90, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 190, 130, 0.7)';
  ctx.beginPath();
  ctx.arc(1112, 84, 5, 0, Math.PI * 2);
  ctx.arc(1128, 98, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, t) {
  const sea = ctx.createLinearGradient(0, 300, 0, 470);
  sea.addColorStop(0, '#1d3a55');
  sea.addColorStop(0.6, '#142c44');
  sea.addColorStop(1, '#0e2033');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, VIEW_W, 170);
  // Moonlight path on the water, fading as it reaches the shore.
  const path = ctx.createLinearGradient(0, 305, 0, 465);
  path.addColorStop(0, 'rgba(247, 232, 176, 0.12)');
  path.addColorStop(1, 'rgba(247, 232, 176, 0.02)');
  ctx.fillStyle = path;
  ctx.beginPath();
  ctx.moveTo(1085, 305);
  ctx.lineTo(1155, 305);
  ctx.lineTo(1200, 465);
  ctx.lineTo(1040, 465);
  ctx.closePath();
  ctx.fill();
  // Wave lines, drifting with time.
  ctx.strokeStyle = 'rgba(190, 220, 240, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 322 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.4 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Whitecaps near the rocks.
  ctx.strokeStyle = 'rgba(230, 240, 250, 0.35)';
  for (let i = 0; i < 8; i++) {
    const x = 60 + i * 160 + Math.sin(t * 0.8 + i * 2.1) * 8;
    const y = 452 + (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 6, x + 30, y);
    ctx.stroke();
  }
}

function drawRocks(ctx) {
  ctx.fillStyle = '#1a2027';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 500);
  ctx.lineTo(90, 470);
  ctx.lineTo(210, 492);
  ctx.lineTo(330, 462);
  ctx.lineTo(470, 486);
  ctx.lineTo(590, 460);
  ctx.lineTo(720, 490);
  ctx.lineTo(860, 466);
  ctx.lineTo(1000, 492);
  ctx.lineTo(1150, 464);
  ctx.lineTo(1280, 488);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  // Lighter edges on the rock tops.
  ctx.strokeStyle = 'rgba(150, 170, 190, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(90, 470);
  ctx.lineTo(210, 492);
  ctx.lineTo(330, 462);
  ctx.lineTo(470, 486);
  ctx.lineTo(590, 460);
  ctx.lineTo(720, 490);
  ctx.lineTo(860, 466);
  ctx.lineTo(1000, 492);
  ctx.lineTo(1150, 464);
  ctx.lineTo(1280, 488);
  ctx.stroke();
}

function drawLighthouse(ctx, state, t) {
  const cx = 880;
  // The tower: white with two red bands, standing on the rock.
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(cx - 34, 468);
  ctx.lineTo(cx - 26, 190);
  ctx.lineTo(cx + 26, 190);
  ctx.lineTo(cx + 34, 468);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.fillRect(cx - 30, 330, 60, 26);
  ctx.fillRect(cx - 28, 240, 56, 26);
  // Shade on the tower's left side.
  ctx.fillStyle = 'rgba(20, 30, 50, 0.18)';
  ctx.beginPath();
  ctx.moveTo(cx - 34, 468);
  ctx.lineTo(cx - 26, 190);
  ctx.lineTo(cx - 12, 190);
  ctx.lineTo(cx - 18, 468);
  ctx.closePath();
  ctx.fill();
  // The gallery deck and railing.
  ctx.fillStyle = '#2b2f36';
  ctx.fillRect(cx - 44, 182, 88, 10);
  ctx.strokeStyle = '#2b2f36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 42, 182);
  ctx.lineTo(cx - 42, 158);
  ctx.lineTo(cx + 42, 158);
  ctx.lineTo(cx + 42, 182);
  ctx.moveTo(cx - 21, 182);
  ctx.lineTo(cx - 21, 158);
  ctx.moveTo(cx, 182);
  ctx.lineTo(cx, 158);
  ctx.moveTo(cx + 21, 182);
  ctx.lineTo(cx + 21, 158);
  ctx.stroke();
  // The lamp room: glass, brass frame, domed roof.
  ctx.fillStyle = '#3a2f1e';
  ctx.beginPath();
  ctx.moveTo(cx - 30, 158);
  ctx.lineTo(cx - 22, 96);
  ctx.lineTo(cx + 22, 96);
  ctx.lineTo(cx + 30, 158);
  ctx.closePath();
  ctx.fill();
  const lampGlow = state.lampLit ? 1 : 0.12;
  const glass = ctx.createLinearGradient(cx - 22, 100, cx + 22, 152);
  glass.addColorStop(0, `rgba(255, 226, 140, ${0.25 + lampGlow * 0.65})`);
  glass.addColorStop(1, `rgba(255, 190, 80, ${0.15 + lampGlow * 0.6})`);
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 24, 152);
  ctx.lineTo(cx - 18, 102);
  ctx.lineTo(cx + 18, 102);
  ctx.lineTo(cx + 24, 152);
  ctx.closePath();
  ctx.fill();
  // The brass lamp itself, the heart of the game.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(cx, 128, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#fff3b0' : '#8a7a3a';
  ctx.beginPath();
  ctx.arc(cx, 128, 7, 0, Math.PI * 2);
  ctx.fill();
  // The domed roof and finial.
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(cx - 26, 98);
  ctx.quadraticCurveTo(cx, 66, cx + 26, 98);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(cx, 68, 4, 0, Math.PI * 2);
  ctx.fill();
  if (state.lampLit) {
    // The sweeping beam: a slow golden wedge across the sea.
    const angle = Math.sin(t * 0.45) * 0.9;
    const bx = cx + Math.cos(angle) * 420;
    const by = 128 + Math.sin(angle) * 120 + 60;
    const beam = ctx.createLinearGradient(cx, 128, bx, by);
    beam.addColorStop(0, 'rgba(255, 230, 140, 0.55)');
    beam.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx - 8, 122);
    ctx.lineTo(bx, by - 26);
    ctx.lineTo(bx, by + 26);
    ctx.lineTo(cx + 8, 134);
    ctx.closePath();
    ctx.fill();
    // Halo around the lamp room.
    const halo = ctx.createRadialGradient(cx, 128, 8, cx, 128, 110);
    halo.addColorStop(0, 'rgba(255, 226, 140, 0.5)');
    halo.addColorStop(1, 'rgba(255, 226, 140, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 110, 18, 220, 220);
  }
  // The locked gallery door, at the tower's foot.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(cx - 14, 420, 28, 48);
  ctx.strokeStyle = '#2b2f36';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 14, 420, 28, 48);
  if (!state.galleryUnlocked) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(cx + 7, 446, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx + 5, 446, 4, 8);
  }
}

function drawMara(ctx, state, t) {
  const x = state.maraX;
  const ground = 486;
  const bob = Math.sin(t * 2.2) * 1.5;
  const walking = Math.abs(state.maraTargetX - state.maraX) > 2;
  const sway = walking ? Math.sin(t * 9) * 3 : 0;
  ctx.save();
  ctx.translate(x, ground + bob);
  ctx.scale(state.maraFacing, 1);
  // Cloak.
  ctx.fillStyle = '#3d4a6b';
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(-9, -44);
  ctx.quadraticCurveTo(0, -50, 9, -44);
  ctx.lineTo(13, 0);
  ctx.closePath();
  ctx.fill();
  // Cloak trim.
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(12, -6);
  ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -54, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, -56, 8.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8.5, -56, 4, 12);
  // The lantern in her hand, always lit.
  const lx = 16 + sway;
  ctx.strokeStyle = '#2b2f36';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.lineTo(lx, -30);
  ctx.stroke();
  const glow = ctx.createRadialGradient(lx, -24, 2, lx, -24, 18);
  glow.addColorStop(0, 'rgba(255, 210, 110, 0.9)');
  glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 18, -42, 36, 36);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(lx - 4, -30, 8, 12);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(lx - 2, -27, 4, 6);
  ctx.restore();
}

function drawGull(ctx, state, t) {
  const x = GULL.x;
  const y = GULL.y + Math.sin(t * 1.6) * 2;
  ctx.save();
  ctx.translate(x, y);
  // Perched body.
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Grey wing.
  ctx.fillStyle = '#b9c0c8';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 11, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.arc(13, -9, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(19, -10);
  ctx.lineTo(28, -7);
  ctx.lineTo(19, -5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(15, -11, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Tail.
  ctx.fillStyle = '#d8d8d2';
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(-26, -8);
  ctx.lineTo(-24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // A tiny speech mark when he has something to say.
  if (!state.won) {
    ctx.fillStyle = 'rgba(247, 240, 220, 0.95)';
    ctx.beginPath();
    ctx.arc(x + 26, y - 34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x + 26, y - 33);
  }
}

function drawLogbook(ctx, t) {
  const x = 272;
  const y = 462;
  // The crate it rests on.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 34, y - 6, 68, 30);
  ctx.strokeStyle = '#4a2f1c';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 34, y - 6, 68, 30);
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 9);
  ctx.lineTo(x + 34, y + 9);
  ctx.stroke();
  // The open logbook, pages catching the moonlight.
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 8);
  ctx.quadraticCurveTo(x, y - 14, x + 22, y - 8);
  ctx.lineTo(x + 22, y - 22);
  ctx.quadraticCurveTo(x, y - 28, x - 22, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x, y - 10);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 22 + i * 4);
    ctx.lineTo(x - 4, y - 22 + i * 4);
    ctx.moveTo(x + 4, y - 22 + i * 4);
    ctx.lineTo(x + 18, y - 22 + i * 4);
    ctx.stroke();
  }
}

function drawRadio(ctx, t) {
  const x = 622;
  const y = 428;
  // The post.
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(x - 5, y - 52, 10, 60);
  // The radio box.
  ctx.fillStyle = '#7a4a2a';
  roundRect(ctx, x - 30, y - 78, 60, 34, 5);
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 30, y - 78, 60, 34, 5);
  ctx.stroke();
  // Speaker grille.
  ctx.fillStyle = '#2b1a0e';
  ctx.beginPath();
  ctx.arc(x - 14, y - 61, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 200, 150, 0.5)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 61 + i * 4);
    ctx.lineTo(x - 6, y - 61 + i * 4);
    ctx.stroke();
  }
  // Tuning dial.
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath();
  ctx.arc(x + 14, y - 61, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a33327';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 61);
  ctx.lineTo(x + 14 + Math.cos(t * 0.7) * 6, y - 61 + Math.sin(t * 0.7) * 6);
  ctx.stroke();
  // The antenna, with its blinking red tip.
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 78);
  ctx.lineTo(x + 44, y - 118);
  ctx.stroke();
  const blink = Math.sin(t * 3) > 0;
  ctx.fillStyle = blink ? '#ff5a4a' : '#7a2a22';
  ctx.beginPath();
  ctx.arc(x + 44, y - 118, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspots(ctx, state, t) {
  for (const h of HOTSPOTS) {
    const hovered = state.hovered === h.id || state.focused === h.id;
    const pulse = 0.55 + 0.35 * Math.sin(t * 2.4);
    ctx.strokeStyle = hovered ? 'rgba(255, 214, 110, 0.98)' : `rgba(255, 214, 110, ${pulse})`;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + (hovered ? 4 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? 'rgba(255, 214, 110, 0.16)' : 'rgba(255, 214, 110, 0.07)';
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + (hovered ? 4 : 0), 0, Math.PI * 2);
    ctx.fill();
    // The label chip under each hotspot, always visible.
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(h.label).width + 18;
    const lx = h.x - w / 2;
    const ly = h.y + h.r + 8;
    ctx.fillStyle = 'rgba(20, 24, 36, 0.82)';
    roundRect(ctx, lx, ly, w, 22, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 214, 110, 0.7)';
    ctx.lineWidth = 1;
    roundRect(ctx, lx, ly, w, 22, 6);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, h.x, ly + 12);
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(200, 215, 235, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const drop of RAIN) {
    const y = ((drop.y + t * drop.speed) % (VIEW_H + 40)) - 20;
    ctx.moveTo(drop.x, y);
    ctx.lineTo(drop.x - 3, y + drop.len);
  }
  ctx.stroke();
}

function drawTitle(ctx) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(247, 240, 220, 0.92)';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText("THE LIGHTHOUSE KEEPER'S LAST NIGHT", 24, 36);
  ctx.fillStyle = 'rgba(200, 215, 235, 0.7)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Gull Rock — the lamp is out, and the storm is coming.', 24, 58);
}

function drawWinBanner(ctx, t) {
  const alpha = 0.75 + 0.25 * Math.sin(t * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(20, 24, 36, 0.88)';
  roundRect(ctx, 340, 210, 600, 96, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd66e';
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 210, 600, 96, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LIGHT IS RESTORED', 640, 246);
  ctx.fillStyle = '#dfe8ff';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('The ships can see the shore again. Click anywhere to play again.', 640, 282);
  ctx.restore();
}

/** Paint one frame of the scene. `state` is the story state, `t` is seconds. */
export function drawScene(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawRocks(ctx);
  drawLogbook(ctx, t);
  drawRadio(ctx, t);
  drawLighthouse(ctx, state, t);
  drawGull(ctx, state, t);
  drawMara(ctx, state, t);
  drawHotspots(ctx, state, t);
  drawRain(ctx, t);
  drawTitle(ctx);
  if (state.won) drawWinBanner(ctx, t);
}

/** Which hotspot (or the gull) sits under canvas point (x, y), or null. */
export function pickAt(x, y) {
  for (const h of HOTSPOTS) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h.id;
  }
  const dx = x - GULL.x;
  const dy = y - GULL.y;
  if (dx * dx + dy * dy <= GULL.r * GULL.r) return 'gull';
  return null;
}

/** The ground line Mara walks on. */
export const GROUND_Y = 486;
