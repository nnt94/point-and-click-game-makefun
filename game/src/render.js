// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred. Everything is
// painted on canvas — no image files, no network: a dusk sky, rooftops and
// string lights, a wet cobbled market with two stalls, a fisherman by the
// canal, a rain barrel, and Mira in her red coat. Hotspots wear a soft gold
// ring and a name tag so they look usable; hovering one brightens it. The
// dialogue bar and the inventory strip sit along the bottom, always readable.

import { FIELD, FONT, FONT_UI, HOTSPOTS, ITEMS, MIRA, PALETTE, WALK_Y } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createRenderer(canvas, random) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  // Rain streaks, fixed by the seeded random so every shot agrees.
  const drops = [];
  for (let i = 0; i < 160; i += 1) {
    drops.push({ x: random() * FIELD.width, y: random() * FIELD.height, len: 14 + random() * 18, speed: 520 + random() * 260 });
  }
  const stars = [];
  for (let i = 0; i < 40; i += 1) stars.push({ x: random() * FIELD.width, y: random() * 190, r: 0.6 + random() * 1.1 });

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawSky(time) {
    const grad = context.createLinearGradient(0, 0, 0, 340);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.55, PALETTE.skyMid);
    grad.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = grad;
    context.fillRect(0, 0, FIELD.width, 360);
    context.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (const s of stars) context.fillRect(s.x, s.y, s.r, s.r);
    // A low full moon with a soft glow, half-veiled by a cloud band.
    const moonGlow = context.createRadialGradient(1120, 92, 10, 1120, 92, 90);
    moonGlow.addColorStop(0, 'rgba(245, 234, 210, 0.5)');
    moonGlow.addColorStop(1, 'rgba(245, 234, 210, 0)');
    context.fillStyle = moonGlow;
    context.beginPath();
    context.arc(1120, 92, 90, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f5ead2';
    context.beginPath();
    context.arc(1120, 92, 34, 0, Math.PI * 2);
    context.fill();
    // Two soft cloud puffs drifting across the moon.
    context.fillStyle = 'rgba(61, 58, 114, 0.5)';
    context.beginPath();
    context.ellipse(1096, 86, 34, 9, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(1140, 100, 28, 8, 0, 0, Math.PI * 2);
    context.fill();
    // Distant rooftops.
    context.fillStyle = PALETTE.roof;
    const roofs = [[0, 250, 220, 110], [200, 225, 260, 135], [440, 255, 200, 105], [620, 230, 280, 130], [880, 255, 220, 105], [1080, 235, 200, 125]];
    for (const [x, y, w, h] of roofs) {
      context.fillRect(x, y, w, h);
      context.beginPath();
      context.moveTo(x - 12, y);
      context.lineTo(x + w / 2, y - 42);
      context.lineTo(x + w + 12, y);
      context.closePath();
      context.fill();
    }
    context.fillStyle = PALETTE.roofEdge;
    for (const [x, y, w] of roofs) context.fillRect(x - 12, y - 4, w + 24, 5);
    // String lights sagging between the rooftops.
    context.strokeStyle = 'rgba(40, 30, 20, 0.9)';
    context.lineWidth = 2;
    for (const [x0, x1, y0, sag] of [[60, 620, 210, 46], [660, 1220, 205, 52]]) {
      context.beginPath();
      context.moveTo(x0, y0);
      context.quadraticCurveTo((x0 + x1) / 2, y0 + sag, x1, y0);
      context.stroke();
      for (let i = 1; i < 9; i += 1) {
        const t = i / 9;
        const bx = lerp(x0, x1, t);
        const by = lerp(lerp(y0, y0 + sag, t), lerp(y0 + sag, y0, t), t);
        const tw = 0.75 + 0.25 * Math.sin(time * 2 + i * 1.7);
        context.fillStyle = `rgba(255, 217, 138, ${0.55 + 0.35 * tw})`;
        context.beginPath();
        context.arc(bx, by + 6, 5, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  function drawGround(time) {
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, 540, FIELD.width, 180);
    // Cobbles.
    context.fillStyle = PALETTE.cobble;
    for (let row = 0; row < 4; row += 1) {
      const y = 548 + row * 42;
      for (let col = -1; col < 17; col += 1) {
        const x = col * 82 + (row % 2) * 41;
        roundRect(x + 3, y + 3, 76, 36, 8);
        context.fill();
      }
    }
    context.fillStyle = PALETTE.cobbleLight;
    for (let row = 0; row < 4; row += 1) {
      const y = 548 + row * 42;
      for (let col = -1; col < 17; col += 1) {
        const x = col * 82 + (row % 2) * 41;
        context.fillRect(x + 8, y + 8, 30, 3);
      }
    }
    // Puddles catching the lantern light.
    context.fillStyle = 'rgba(255, 179, 71, 0.16)';
    for (const [x, y, rx, ry] of [[300, 565, 90, 10], [760, 575, 110, 11], [1120, 560, 80, 9]]) {
      context.beginPath();
      context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = PALETTE.puddle;
    for (const [x, y, rx, ry] of [[300, 565, 70, 7], [760, 575, 85, 8], [1120, 560, 60, 6]]) {
      context.beginPath();
      context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      context.fill();
    }
    // Rain rings on the puddles.
    context.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    context.lineWidth = 1;
    for (let i = 0; i < 6; i += 1) {
      const px = [300, 760, 1120][i % 3] + ((i * 37) % 90) - 45;
      const py = [565, 575, 560][i % 3];
      const r = 4 + ((time * 22 + i * 13) % 14);
      context.beginPath();
      context.ellipse(px, py, r, r * 0.35, 0, 0, Math.PI * 2);
      context.stroke();
    }
  }

  function drawLantern(x, y, r, lit, time) {
    const glow = lit ? 0.9 : 0.55;
    const grad = context.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
    grad.addColorStop(0, `rgba(255, 179, 71, ${0.5 * glow})`);
    grad.addColorStop(1, 'rgba(255, 179, 71, 0)');
    context.fillStyle = grad;
    context.beginPath();
    context.arc(x, y, r * 2.6, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = lit ? '#ffcf7d' : '#c99a5e';
    context.beginPath();
    context.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = lit ? '#c0392b' : '#5a4632';
    context.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      context.beginPath();
      context.ellipse(x, y + i * r * 0.45, r * 0.92, r * 0.28, 0, 0, Math.PI * 2);
      context.stroke();
    }
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(x - 3, y - r * 1.15 - 6, 6, 6);
    context.fillRect(x - 3, y + r * 1.15, 6, 6);
    if (lit) {
      const flicker = 0.85 + 0.15 * Math.sin(time * 3 + x);
      context.fillStyle = `rgba(255, 240, 200, ${flicker})`;
      context.beginPath();
      context.ellipse(x, y, r * 0.45, r * 0.6, 0, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawNoodleCart(time, lit) {
    // Warm light pooling under the awning.
    const glow = context.createRadialGradient(210, 430, 10, 210, 430, 260);
    glow.addColorStop(0, 'rgba(255, 179, 71, 0.22)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 280, 460, 280);
    // Awning.
    context.fillStyle = PALETTE.awningRed;
    context.beginPath();
    context.moveTo(70, 330);
    context.lineTo(350, 330);
    context.lineTo(360, 300);
    context.lineTo(60, 300);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.awningCream;
    for (let i = 0; i < 6; i += 1) {
      if (i % 2 === 0) continue;
      context.fillRect(70 + i * 46, 300, 46, 30);
    }
    // Counter and pot.
    context.fillStyle = PALETTE.wood;
    context.fillRect(84, 430, 252, 110);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(84, 430, 252, 10);
    context.fillStyle = '#3a3f4a';
    context.beginPath();
    context.ellipse(210, 428, 62, 16, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#c98a4b';
    context.beginPath();
    context.ellipse(210, 426, 52, 12, 0, 0, Math.PI * 2);
    context.fill();
    // Steam curls.
    context.strokeStyle = PALETTE.steam;
    context.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const sx = 180 + i * 30;
      const sway = Math.sin(time * 1.4 + i * 2) * 8;
      context.beginPath();
      context.moveTo(sx, 420);
      context.quadraticCurveTo(sx + sway, 390, sx - sway * 0.5, 360);
      context.stroke();
    }
    // Sign and hanging lantern.
    text('NOODLES', 210, 392, 26, PALETTE.text, 'center', FONT_UI);
    drawLantern(330, 372, 16, true, time);
    // Wheels.
    context.fillStyle = PALETTE.woodDark;
    context.beginPath();
    context.arc(120, 548, 16, 0, Math.PI * 2);
    context.arc(300, 548, 16, 0, Math.PI * 2);
    context.fill();
  }

  function drawLanternStall(time, lit) {
    // Warm light pooling under the stall roof.
    const glow = context.createRadialGradient(1090, 430, 10, 1090, 430, 280);
    glow.addColorStop(0, `rgba(255, 179, 71, ${lit ? 0.3 : 0.14})`);
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    context.fillStyle = glow;
    context.fillRect(920, 280, 360, 280);
    context.fillStyle = PALETTE.wood;
    context.fillRect(962, 320, 12, 220);
    context.fillRect(1206, 320, 12, 220);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(950, 308, 280, 14);
    context.fillStyle = PALETTE.awningRed;
    context.fillRect(950, 322, 280, 8);
    text('LANTERNS', 1090, 372, 26, PALETTE.text, 'center', FONT_UI);
    drawLantern(1000, 420, 22, lit, time);
    drawLantern(1090, 400, 26, lit, time);
    drawLantern(1178, 420, 22, lit, time);
    // Counter with folded lanterns.
    context.fillStyle = PALETTE.wood;
    context.fillRect(966, 470, 248, 70);
    context.fillStyle = '#ffb347';
    for (let i = 0; i < 4; i += 1) {
      context.beginPath();
      context.ellipse(1000 + i * 56, 462, 18, 10, 0, 0, Math.PI * 2);
      context.fill();
    }
    // The keeper, an old woman in a shawl, behind the counter.
    context.fillStyle = '#5a4a7a';
    context.beginPath();
    context.moveTo(1052, 470);
    context.quadraticCurveTo(1052, 420, 1090, 412);
    context.quadraticCurveTo(1128, 420, 1128, 470);
    context.closePath();
    context.fill();
    context.fillStyle = '#e8c9a0';
    context.beginPath();
    context.arc(1090, 404, 16, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#8a8f9e';
    context.beginPath();
    context.arc(1090, 392, 17, Math.PI, 0);
    context.fill();
  }

  function drawFisherman(time) {
    // Canal edge and water.
    context.fillStyle = '#1c2f4a';
    context.fillRect(600, 520, 190, 60);
    context.fillStyle = '#2c4a6e';
    for (let i = 0; i < 5; i += 1) {
      const wx = 612 + i * 36 + Math.sin(time + i) * 4;
      context.fillRect(wx, 536 + (i % 2) * 16, 26, 3);
    }
    // The old man: wide hat, long coat, rod bent over the water.
    context.fillStyle = '#3f4a3a';
    context.beginPath();
    context.moveTo(660, 540);
    context.lineTo(654, 440);
    context.lineTo(700, 440);
    context.lineTo(706, 540);
    context.closePath();
    context.fill();
    context.fillStyle = '#e8c9a0';
    context.beginPath();
    context.arc(678, 428, 15, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#c9a86a';
    context.beginPath();
    context.ellipse(678, 416, 34, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(672, 396, 12, 22);
    context.strokeStyle = '#6b4a2f';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(700, 450);
    context.quadraticCurveTo(760, 420, 786, 500);
    context.stroke();
    context.strokeStyle = 'rgba(220, 230, 245, 0.6)';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(786, 500);
    context.lineTo(786, 528);
    context.stroke();
    // His bucket.
    context.fillStyle = '#4a4a55';
    context.fillRect(716, 520, 26, 20);
  }

  function drawBarrel() {
    context.fillStyle = PALETTE.wood;
    context.beginPath();
    context.ellipse(475, 448, 42, 12, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(433, 448, 84, 92);
    context.fillStyle = '#2c4a6e';
    context.beginPath();
    context.ellipse(475, 450, 36, 9, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#3a3f4a';
    context.fillRect(433, 470, 84, 6);
    context.fillRect(433, 516, 84, 6);
    context.fillStyle = PALETTE.woodDark;
    context.beginPath();
    context.ellipse(475, 540, 42, 10, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawMira(mira) {
    const x = mira.x;
    const bob = mira.bob ? Math.sin(mira.bob) * 3 : 0;
    const feetY = WALK_Y;
    const topY = feetY - MIRA.height + bob;
    // Shadow on the wet ground.
    context.fillStyle = 'rgba(0, 0, 0, 0.35)';
    context.beginPath();
    context.ellipse(x, feetY + 4, 34, 7, 0, 0, Math.PI * 2);
    context.fill();
    // Boots.
    context.fillStyle = PALETTE.miraBoots;
    context.fillRect(x - 16, feetY - 16, 13, 16);
    context.fillRect(x + 3, feetY - 16, 13, 16);
    // Red raincoat.
    context.fillStyle = PALETTE.miraCoat;
    context.beginPath();
    context.moveTo(x - 26, feetY - 14);
    context.quadraticCurveTo(x - 30, topY + 60, x - 18, topY + 34);
    context.lineTo(x + 18, topY + 34);
    context.quadraticCurveTo(x + 30, topY + 60, x + 26, feetY - 14);
    context.closePath();
    context.fill();
    // Arms.
    context.strokeStyle = PALETTE.miraCoat;
    context.lineWidth = 11;
    context.beginPath();
    context.moveTo(x - 16, topY + 52);
    context.lineTo(x - 26, topY + 92);
    context.moveTo(x + 16, topY + 52);
    context.lineTo(x + 26, topY + 92);
    context.stroke();
    // Hood and face.
    context.fillStyle = PALETTE.miraHood;
    context.beginPath();
    context.arc(x, topY + 22, 22, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.miraSkin;
    context.beginPath();
    context.arc(x + mira.facing * 4, topY + 24, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#222';
    context.beginPath();
    context.arc(x + mira.facing * 8, topY + 22, 2, 0, Math.PI * 2);
    context.fill();
  }

  function drawHotspotMarkers(hover, time) {
    for (const hot of HOTSPOTS) {
      const cx = hot.x + hot.w / 2;
      const cy = hot.y + 8;
      const pulse = 1 + 0.12 * Math.sin(time * 2.4 + hot.x);
      const isHover = hover && hover.id === hot.id;
      context.strokeStyle = isHover ? '#ffe9b0' : PALETTE.hotspotRing;
      context.lineWidth = isHover ? 3 : 2;
      context.beginPath();
      context.arc(cx, cy, 12 * pulse, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = isHover ? '#ffe9b0' : PALETTE.hotspotRing;
      context.beginPath();
      context.arc(cx, cy, 3.5, 0, Math.PI * 2);
      context.fill();
      // Name tag, always visible so the scene reads as a point and click game.
      context.font = `13px ${FONT_UI}`;
      const labelW = context.measureText(hot.label).width + 16;
      context.fillStyle = 'rgba(16, 18, 35, 0.78)';
      roundRect(cx - labelW / 2, cy + 16, labelW, 20, 10);
      context.fill();
      context.fillStyle = PALETTE.text;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(hot.label, cx, cy + 27);
      context.textBaseline = 'alphabetic';
    }
  }

  function drawRain(state, time) {
    const n = Math.round(drops.length * state.rain);
    context.strokeStyle = PALETTE.rain;
    context.lineWidth = 1;
    for (let i = 0; i < n; i += 1) {
      const d = drops[i];
      const y = (d.y + time * d.speed) % FIELD.height;
      context.beginPath();
      context.moveTo(d.x, y);
      context.lineTo(d.x - 6, y + d.len);
      context.stroke();
    }
  }

  function drawDialogue(state) {
    const x = 24;
    const y = 600;
    const w = FIELD.width - 48;
    const h = 64;
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, w, h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    roundRect(x, y, w, h, 10);
    context.stroke();
    text(state.dialogue.who, x + 18, y + 24, 15, PALETTE.speaker, 'left', FONT_UI);
    text(state.dialogue.text, x + 18, y + 48, 19, PALETTE.text, 'left');
  }

  function drawItemIcon(id, cx, cy) {
    if (id === 'coin') {
      context.fillStyle = '#e8b93e';
      context.beginPath();
      context.arc(cx, cy, 14, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#a67c1a';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(cx, cy, 10, 0, Math.PI * 2);
      context.stroke();
      text('¢', cx, cy + 5, 15, '#7a5a10', 'center', FONT_UI);
    } else if (id === 'note') {
      context.fillStyle = '#f5e6c8';
      context.save();
      context.translate(cx, cy);
      context.rotate(-0.12);
      context.fillRect(-12, -15, 24, 30);
      context.restore();
      context.strokeStyle = '#8a7a5a';
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(cx - 8, cy - 6);
      context.lineTo(cx + 8, cy - 6);
      context.moveTo(cx - 8, cy);
      context.lineTo(cx + 6, cy);
      context.moveTo(cx - 8, cy + 6);
      context.lineTo(cx + 8, cy + 6);
      context.stroke();
    } else if (id === 'fish') {
      context.fillStyle = PALETTE.fishSilver;
      context.beginPath();
      context.ellipse(cx, cy, 16, 8, 0, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(cx - 14, cy);
      context.lineTo(cx - 24, cy - 8);
      context.lineTo(cx - 24, cy + 8);
      context.closePath();
      context.fill();
      context.fillStyle = '#222';
      context.beginPath();
      context.arc(cx + 8, cy - 2, 2, 0, Math.PI * 2);
      context.fill();
    } else if (id === 'noodles') {
      context.fillStyle = '#c0392b';
      context.beginPath();
      context.ellipse(cx, cy + 6, 17, 9, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#f2c94c';
      context.beginPath();
      context.ellipse(cx, cy + 3, 14, 5, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#6b4a2f';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(cx - 10, cy - 10);
      context.lineTo(cx + 12, cy - 16);
      context.moveTo(cx - 4, cy - 10);
      context.lineTo(cx + 16, cy - 14);
      context.stroke();
    } else if (id === 'lantern') {
      context.fillStyle = '#ffcf7d';
      context.beginPath();
      context.ellipse(cx, cy, 12, 15, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#c0392b';
      context.lineWidth = 1.5;
      context.beginPath();
      context.ellipse(cx, cy - 5, 10, 4, 0, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.ellipse(cx, cy + 5, 10, 4, 0, 0, Math.PI * 2);
      context.stroke();
    }
  }

  function drawInventory(state) {
    const y = 668;
    const h = 48;
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, y, FIELD.width, h);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, y, FIELD.width, 1);
    text('INVENTORY', 24, y + 30, 13, PALETTE.muted, 'left', FONT_UI);
    state.inventory.forEach((id, i) => {
      const sx = 150 + i * 200;
      const selected = state.selected === id;
      context.fillStyle = PALETTE.slot;
      roundRect(sx, y + 6, 180, 36, 8);
      context.fill();
      context.strokeStyle = selected ? PALETTE.selected : PALETTE.slotEdge;
      context.lineWidth = selected ? 2.5 : 1;
      roundRect(sx, y + 6, 180, 36, 8);
      context.stroke();
      drawItemIcon(id, sx + 24, y + 24);
      text(ITEMS[id].name, sx + 46, y + 29, 15, selected ? PALETTE.selected : PALETTE.text, 'left', FONT_UI);
    });
    text('Click an item, then click where to use it  ·  N reads the note', FIELD.width - 24, y + 30, 13, PALETTE.muted, 'right', FONT_UI);
  }

  function drawPanel(title, lines, prompt) {
    const w = 640;
    const h = 200;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2 - 60;
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, w, h, 14);
    context.fill();
    context.strokeStyle = PALETTE.lanternLight;
    context.lineWidth = 2;
    roundRect(x, y, w, h, 14);
    context.stroke();
    text(title, FIELD.width / 2, y + 62, 40, PALETTE.lanternLight, 'center');
    lines.forEach((line, i) => text(line, FIELD.width / 2, y + 108 + i * 30, 20, PALETTE.text, 'center'));
    text(prompt, FIELD.width / 2, y + h - 24, 16, PALETTE.muted, 'center', FONT_UI);
  }

  function draw(state, screen, hover) {
    const time = state.time;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(time);
    drawGround(time);
    drawNoodleCart(time, state.flags.lanternLit);
    drawLanternStall(time, state.flags.lanternLit);
    drawFisherman(time);
    drawBarrel();
    drawMira(state.mira);
    drawHotspotMarkers(hover, time);
    drawRain(state, time);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_TITLE) {
      drawPanel('Mira and the Rainy Market', ['A point and click tale of one coin, one fish,', 'one bowl of noodles — and a lantern that waits for warmth.'], 'Click anywhere to begin');
    } else if (screen === SCREEN_OVER) {
      drawPanel('The Lantern Is Lit', ['The market glows again, and so does the rain.', 'Kindness lights what rain cannot.'], 'Click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, drawItemIcon };
}
