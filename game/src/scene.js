// The Keeper's Lamp — the painted scene. One room at dusk, drawn entirely with
// the canvas 2D API: layered translucent brush dabs, gradients and grain, no
// image files, so the game plays offline from its own static files. Every
// decorative dab comes from a seeded generator, so the same seed paints the
// same room on every load and every screenshot is stable.
//
// The room, in logical 1280x600 coordinates:
//   window (arched, with the sea and the lighthouse)  x 90..560, y 60..500
//   desk with its drawer under the window              x 110..540, y 500..575
//   Mara, the keeper, standing by the window           x ~630, feet y 556
//   table with the oil lamp                            x 700..900, lamp at ~790
//   door with the brass key on its hook                x 990..1180, hook at ~950
//   bookshelf, hanging lantern, sea chart, rug, cat    around the edges

import { mulberry32, range } from './rng.js';

export const SCENE_W = 1280;
export const SCENE_H = 600;

// Hotspot geometry, shared with the game logic. Each has an id, a label, a
// centre and a radius used for hit-testing and for the golden glow.
export const HOTSPOTS = [
  { id: 'key', label: 'Brass key', x: 950, y: 300, r: 34 },
  { id: 'drawer', label: 'Desk drawer', x: 380, y: 545, r: 52 },
  { id: 'lamp', label: 'Oil lamp', x: 790, y: 432, r: 46 },
  { id: 'mara', label: 'Mara, the keeper', x: 630, y: 400, r: 60 },
];

// A soft ellipse brush dab.
function dab(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A short brush stroke, slightly rotated.
function stroke(ctx, x, y, len, angle, color, alpha, width) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - (Math.cos(angle) * len) / 2, y - (Math.sin(angle) * len) / 2);
  ctx.lineTo(x + (Math.cos(angle) * len) / 2, y + (Math.sin(angle) * len) / 2);
  ctx.stroke();
  ctx.restore();
}

// A four-point sparkle, the mark of something usable.
function sparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

// The dusk sky, the sea, the lighthouse and the ship, seen through the window.
function drawWindowView(ctx, t, lampLit) {
  const rng = mulberry32(20261207);
  // Keep the whole view inside the window's arched opening; the frame is
  // painted over it afterwards, so nothing may spill onto the wall.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(110, 494);
  ctx.lineTo(110, 150);
  ctx.quadraticCurveTo(110, 80, 180, 80);
  ctx.lineTo(470, 80);
  ctx.quadraticCurveTo(540, 80, 540, 150);
  ctx.lineTo(540, 494);
  ctx.closePath();
  ctx.clip();
  // Sky: indigo at the top, rose in the middle, amber at the horizon.
  const sky = ctx.createLinearGradient(0, 60, 0, 340);
  sky.addColorStop(0, '#1c2447');
  sky.addColorStop(0.45, '#5a3a5e');
  sky.addColorStop(0.75, '#b65a4e');
  sky.addColorStop(1, '#e8a05c');
  ctx.fillStyle = sky;
  ctx.fillRect(96, 66, 458, 274);
  // Low sun, half sunk, and its reflection path.
  const sun = ctx.createRadialGradient(300, 322, 4, 300, 322, 120);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(150, 190, 300, 150);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(300, 322, 26, 0, Math.PI * 2);
  ctx.fill();
  // Cloud bands, painted as wide soft dabs.
  for (let i = 0; i < 26; i += 1) {
    const x = range(rng, 110, 540);
    const y = range(rng, 90, 250);
    const w = range(rng, 40, 130);
    dab(ctx, x, y, w, range(rng, 6, 14), i % 3 === 0 ? '#e8a05c' : '#7a4a68', range(rng, 0.10, 0.28));
  }
  // Sea: deep blue-green with amber shimmer strokes.
  const sea = ctx.createLinearGradient(0, 340, 0, 494);
  sea.addColorStop(0, '#3a4a6e');
  sea.addColorStop(0.5, '#24344f');
  sea.addColorStop(1, '#16233a');
  ctx.fillStyle = sea;
  ctx.fillRect(96, 340, 458, 154);
  for (let i = 0; i < 46; i += 1) {
    const x = range(rng, 110, 540);
    const y = range(rng, 348, 488);
    const drift = Math.sin(t * 0.7 + i) * 6;
    stroke(ctx, x + drift, y, range(rng, 14, 60), 0, i % 4 === 0 ? '#e8a05c' : '#8fa3c8', range(rng, 0.12, 0.4), range(rng, 1.5, 3));
  }
  // The lighthouse on its rock, right of the window, with its turning beam.
  ctx.fillStyle = '#141a2e';
  ctx.beginPath();
  ctx.moveTo(430, 494);
  ctx.lineTo(452, 408);
  ctx.lineTo(500, 408);
  ctx.lineTo(522, 494);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2440';
  ctx.fillRect(464, 316, 30, 92);
  ctx.fillStyle = '#2a3352';
  ctx.fillRect(464, 316, 30, 10);
  ctx.fillRect(459, 292, 40, 26);
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#8a7a5a';
  ctx.fillRect(466, 297, 26, 15);
  // The beam sweeps slowly; its angle is a pure function of time, so a
  // screenshot's beam is fixed by the shot's clock.
  const beamAngle = -0.5 + Math.sin(t * 0.35) * 0.45;
  const bx = 479;
  const by = 304;
  const beam = ctx.createLinearGradient(bx, by, bx + Math.cos(beamAngle) * 420, by + Math.sin(beamAngle) * 420);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + Math.cos(beamAngle - 0.09) * 420, by + Math.sin(beamAngle - 0.09) * 420);
  ctx.lineTo(bx + Math.cos(beamAngle + 0.09) * 420, by + Math.sin(beamAngle + 0.09) * 420);
  ctx.closePath();
  ctx.fill();
  // The supply ship, small and dark, turning toward the light once the lamp burns.
  const shipX = lampLit ? 250 : 210;
  const shipY = 448;
  ctx.fillStyle = '#10182a';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, shipY);
  ctx.lineTo(shipX + 34, shipY);
  ctx.lineTo(shipX + 24, shipY + 12);
  ctx.lineTo(shipX - 24, shipY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 26, 3, 26);
  ctx.fillRect(shipX + 8, shipY - 18, 3, 18);
  if (lampLit) {
    dab(ctx, shipX, shipY - 8, 26, 10, '#ffe9a8', 0.5);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(shipX - 2, shipY - 30, 4, 4);
  }
  ctx.restore();
}

// The room's shell: plaster wall, floor boards, rug and the sleeping cat.
function drawWall(ctx) {
  const rng = mulberry32(777);
  // Plaster wall, warm and worn, with vertical plank seams.
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#7a5236');
  wall.addColorStop(0.55, '#6b452c');
  wall.addColorStop(1, '#4e3120');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 600);
  for (let i = 0; i < 240; i += 1) {
    dab(ctx, range(rng, 0, 1280), range(rng, 0, 520), range(rng, 18, 70), range(rng, 8, 26), i % 2 === 0 ? '#8a6242' : '#54371f', range(rng, 0.05, 0.14));
  }
  for (let x = 80; x < 1280; x += 160) {
    ctx.strokeStyle = 'rgba(40, 24, 12, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 520);
    ctx.stroke();
  }
  // Floor boards.
  const floor = ctx.createLinearGradient(0, 520, 0, 600);
  floor.addColorStop(0, '#5d3d24');
  floor.addColorStop(1, '#3c2716');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, 1280, 80);
  for (let x = 0; x < 1280; x += 128) {
    ctx.strokeStyle = 'rgba(30, 18, 8, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x - 24, 600);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.4)';
  ctx.beginPath();
  ctx.moveTo(0, 556);
  ctx.lineTo(1280, 556);
  ctx.stroke();
  // Cool dusk light from the window falls across the floor.
  ctx.fillStyle = 'rgba(150, 180, 220, 0.10)';
  ctx.beginPath();
  ctx.moveTo(110, 522);
  ctx.lineTo(540, 522);
  ctx.lineTo(640, 600);
  ctx.lineTo(40, 600);
  ctx.closePath();
  ctx.fill();
  // The rug, woven red and ochre.
  ctx.fillStyle = '#7a2f26';
  ctx.beginPath();
  ctx.ellipse(640, 572, 300, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a34a2e';
  ctx.beginPath();
  ctx.ellipse(640, 572, 240, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8903f';
  ctx.beginPath();
  ctx.ellipse(640, 572, 150, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 20, 12, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 572, 268, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 572, 190, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The cat, curled asleep on the rug.
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.ellipse(500, 566, 34, 13, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(470, 556);
  ctx.lineTo(476, 540);
  ctx.lineTo(484, 554);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(484, 554);
  ctx.lineTo(491, 540);
  ctx.lineTo(496, 556);
  ctx.closePath();
  ctx.fill();
}

// The furniture and the people, painted over the wall and the window view:
// the window frame, desk and drawer, bookshelf, chart, door, table, lamp,
// hanging lantern and Mara herself.
function drawFurniture(ctx, s, t) {
  const rng = mulberry32(778);
  // The window frame: thick wood, arched top, mullions.
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.moveTo(90, 500);
  ctx.lineTo(90, 150);
  ctx.quadraticCurveTo(90, 60, 180, 60);
  ctx.lineTo(470, 60);
  ctx.quadraticCurveTo(560, 60, 560, 150);
  ctx.lineTo(560, 500);
  ctx.lineTo(540, 500);
  ctx.lineTo(540, 150);
  ctx.quadraticCurveTo(540, 80, 470, 80);
  ctx.lineTo(180, 80);
  ctx.quadraticCurveTo(110, 80, 110, 150);
  ctx.lineTo(110, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(318, 66, 14, 428);
  ctx.fillRect(96, 330, 458, 12);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(84, 496, 482, 14);
  // The desk under the window, with its drawer.
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(110, 500, 430, 16);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(120, 516, 14, 60);
  ctx.fillRect(516, 516, 14, 60);
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(134, 516, 396, 44);
  // The drawer front: shut, or slid open showing the dark inside.
  if (s.drawerOpen) {
    ctx.fillStyle = '#1c1108';
    ctx.fillRect(300, 520, 160, 40);
    ctx.fillStyle = '#7a5233';
    ctx.fillRect(300, 556, 160, 10);
    ctx.fillStyle = '#c9a35f';
    ctx.fillRect(368, 558, 24, 6);
  } else {
    ctx.fillStyle = '#8a6242';
    ctx.fillRect(300, 520, 160, 40);
    ctx.strokeStyle = '#4e3120';
    ctx.lineWidth = 2;
    ctx.strokeRect(304, 524, 152, 32);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(380, 540, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Papers and an inkwell on the desk.
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(190, 508);
  ctx.rotate(-0.08);
  ctx.fillRect(-32, -10, 64, 20);
  ctx.restore();
  ctx.fillStyle = '#d9cba6';
  ctx.save();
  ctx.translate(240, 510);
  ctx.rotate(0.12);
  ctx.fillRect(-26, -8, 52, 16);
  ctx.restore();
  ctx.fillStyle = '#1e2a3a';
  ctx.fillRect(470, 492, 18, 12);
  // The bookshelf, far left, with leaning books.
  ctx.fillStyle = '#4e3120';
  ctx.fillRect(18, 110, 64, 380);
  for (const y of [150, 240, 330, 420]) {
    ctx.fillStyle = '#6b452c';
    ctx.fillRect(22, y, 56, 8);
  }
  const bookColors = ['#7a2f26', '#2e4057', '#a34a2e', '#5d6e3a', '#8a6242', '#b03a2e'];
  for (let shelf = 0; shelf < 4; shelf += 1) {
    const y = 118 + shelf * 90;
    let x = 26;
    for (let b = 0; b < 6; b += 1) {
      const w = range(rng, 6, 10);
      ctx.fillStyle = bookColors[(shelf * 6 + b) % bookColors.length];
      ctx.fillRect(x, y, w, 30);
      x += w + 1;
    }
  }
  // The framed sea chart on the wall: a compass rose over a coastline.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(600, 118, 84, 104);
  ctx.fillStyle = '#e0cfa8';
  ctx.fillRect(608, 126, 68, 88);
  ctx.strokeStyle = '#7a5a3a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(642, 162, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(642, 142);
  ctx.lineTo(642, 182);
  ctx.moveTo(622, 162);
  ctx.lineTo(662, 162);
  ctx.moveTo(628, 148);
  ctx.lineTo(656, 176);
  ctx.moveTo(656, 148);
  ctx.lineTo(628, 176);
  ctx.stroke();
  ctx.fillStyle = '#7a5a3a';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('N', 638, 140);
  ctx.beginPath();
  ctx.moveTo(614, 202);
  ctx.quadraticCurveTo(634, 190, 648, 198);
  ctx.quadraticCurveTo(660, 206, 670, 198);
  ctx.stroke();
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath();
  ctx.arc(624, 192, 2, 0, Math.PI * 2);
  ctx.arc(658, 186, 2, 0, Math.PI * 2);
  ctx.fill();
  // The door, right, with panels and a brass knob. Lighter than the wall so
  // it reads as furniture, not a hole in it.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(990, 140, 190, 380);
  ctx.fillStyle = '#8a6242';
  ctx.fillRect(1006, 158, 158, 150);
  ctx.fillRect(1006, 326, 158, 170);
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 3;
  ctx.strokeRect(1006, 158, 158, 150);
  ctx.strokeRect(1006, 326, 158, 170);
  ctx.fillStyle = 'rgba(255, 220, 160, 0.14)';
  ctx.fillRect(990, 140, 10, 380);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1010, 340, 9, 0, Math.PI * 2);
  ctx.fill();
  // The key hook beside the door, and the key itself while it hangs there.
  ctx.fillStyle = '#2e1c0e';
  ctx.fillRect(940, 268, 8, 26);
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(944, 292, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!s.hasKey) drawKey(ctx, 944, 306, 1, 0.5);
  // The table and the oil lamp.
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(700, 470, 200, 14);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(712, 484, 12, 76);
  ctx.fillRect(876, 484, 12, 76);
  drawLamp(ctx, 790, 470, s.lampLit, t);
  // The hanging lantern, swaying a breath.
  const sway = Math.sin(t * 0.6) * 4;
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640 + sway, 0);
  ctx.lineTo(640 + sway, 74);
  ctx.stroke();
  ctx.fillStyle = '#1e1a24';
  ctx.beginPath();
  ctx.moveTo(640 + sway - 16, 74);
  ctx.lineTo(640 + sway + 16, 74);
  ctx.lineTo(640 + sway + 10, 108);
  ctx.lineTo(640 + sway - 10, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = s.lampLit ? '#ffd97a' : '#8a7a5a';
  ctx.beginPath();
  ctx.ellipse(640 + sway, 91, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mara, the keeper, standing by the window with her mug.
  drawMara(ctx, 630, 556, t);
  // Warm light spills from the lamp once it burns.
  if (s.lampLit) {
    const glow = ctx.createRadialGradient(790, 420, 10, 790, 420, 340);
    glow.addColorStop(0, 'rgba(255, 200, 110, 0.34)');
    glow.addColorStop(0.5, 'rgba(255, 170, 80, 0.12)');
    glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 60, 820, 540);
  }
}

// A small brass key, drawn at (x, y), scaled and rotated.
function drawKey(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(20, 8);
  ctx.moveTo(26, 0);
  ctx.lineTo(26, 8);
  ctx.stroke();
  ctx.restore();
}

// The oil lamp: brass foot and stem, a round oil font, a tall glass
// chimney, and a living flame once it is lit.
function drawLamp(ctx, x, baseY, lit, t) {
  // Brass foot and stem.
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.ellipse(x, baseY, 32, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a35f';
  ctx.fillRect(x - 5, baseY - 40, 10, 40);
  // The round brass oil font.
  ctx.fillStyle = '#a8873a';
  ctx.beginPath();
  ctx.ellipse(x, baseY - 40, 21, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b45e';
  ctx.beginPath();
  ctx.ellipse(x - 6, baseY - 44, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glass chimney, faint even unlit, with a bright edge on the window side.
  ctx.fillStyle = 'rgba(220, 230, 240, 0.30)';
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - 48);
  ctx.quadraticCurveTo(x - 20, baseY - 78, x - 11, baseY - 96);
  ctx.lineTo(x + 11, baseY - 96);
  ctx.quadraticCurveTo(x + 20, baseY - 78, x + 16, baseY - 48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 12, baseY - 52);
  ctx.quadraticCurveTo(x - 15, baseY - 76, x - 8, baseY - 90);
  ctx.stroke();
  if (lit) {
    // Flame: three layered teardrops, flickering with time.
    const flick = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    const fy = baseY - 66;
    const flame = (r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, fy - 24 * r * flick);
      ctx.quadraticCurveTo(x + 10 * r, fy - 4 * r, x, fy + 7 * r);
      ctx.quadraticCurveTo(x - 10 * r, fy - 4 * r, x, fy - 24 * r * flick);
      ctx.fill();
    };
    flame(1.15, 'rgba(255, 157, 60, 0.85)');
    flame(0.8, 'rgba(255, 217, 122, 0.95)');
    flame(0.45, 'rgba(255, 244, 200, 1)');
    const halo = ctx.createRadialGradient(x, fy - 6, 2, x, fy - 6, 100);
    halo.addColorStop(0, 'rgba(255, 210, 120, 0.55)');
    halo.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 100, fy - 106, 200, 200);
  } else {
    // A cold wick, waiting.
    ctx.fillStyle = '#2e1c0e';
    ctx.fillRect(x - 2, baseY - 56, 4, 10);
  }
}

// Mara: navy coat, red scarf, hair in a low bun, a warm mug in her hands.
function drawMara(ctx, x, feetY, t) {
  const breathe = Math.sin(t * 1.4) * 2;
  const sway = Math.sin(t * 0.6) * 1.5;
  // Boots and coat.
  ctx.fillStyle = '#1e1a24';
  ctx.fillRect(x - 26, feetY - 14, 20, 14);
  ctx.fillRect(x + 6, feetY - 14, 20, 14);
  ctx.fillStyle = '#2e4057';
  ctx.beginPath();
  ctx.moveTo(x - 34, feetY - 14);
  ctx.lineTo(x - 28, feetY - 168 + breathe);
  ctx.quadraticCurveTo(x, feetY - 182 + breathe, x + 28, feetY - 168 + breathe);
  ctx.lineTo(x + 34, feetY - 14);
  ctx.quadraticCurveTo(x, feetY - 2, x - 34, feetY - 14);
  ctx.fill();
  // Coat shading: the window light catches her left side.
  ctx.fillStyle = 'rgba(140, 170, 210, 0.25)';
  ctx.beginPath();
  ctx.moveTo(x - 30, feetY - 20);
  ctx.lineTo(x - 24, feetY - 160 + breathe);
  ctx.lineTo(x - 8, feetY - 160 + breathe);
  ctx.lineTo(x - 12, feetY - 20);
  ctx.closePath();
  ctx.fill();
  // Her arm, bent, holding the mug at her chest.
  ctx.strokeStyle = '#2e4057';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 16, feetY - 128 + breathe);
  ctx.quadraticCurveTo(x + 40, feetY - 108 + breathe, x + 26, feetY - 92 + breathe);
  ctx.stroke();
  ctx.fillStyle = '#a34a2e';
  ctx.fillRect(x + 18, feetY - 100 + breathe, 16, 16);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x + 26, feetY - 102 + breathe, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Her left arm, hanging at her side.
  ctx.strokeStyle = '#2e4057';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20, feetY - 128 + breathe);
  ctx.quadraticCurveTo(x - 34, feetY - 104 + breathe, x - 28, feetY - 82 + breathe);
  ctx.stroke();
  // The window light catches her left edge: a thin rim of cool light.
  ctx.strokeStyle = 'rgba(180, 205, 240, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 31, feetY - 24);
  ctx.quadraticCurveTo(x - 32, feetY - 100, x - 26, feetY - 162 + breathe);
  ctx.stroke();
  // Neck, and her head turned toward the window: from behind we see her
  // hair, not her face, with a low bun and one ear catching the light.
  ctx.fillStyle = '#e8b98d';
  ctx.fillRect(x - 5, feetY - 196 + breathe, 10, 16);
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(x + sway, feetY - 208 + breathe, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + sway + 4, feetY - 192 + breathe, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + sway - 12, feetY - 222 + breathe);
  ctx.quadraticCurveTo(x + sway - 4, feetY - 226 + breathe, x + sway + 8, feetY - 222 + breathe);
  ctx.stroke();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.ellipse(x + sway - 15, feetY - 206 + breathe, 3.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Scarf: a band and a tail over her shoulder.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(x - 18, feetY - 184 + breathe, 36, 10);
  ctx.save();
  ctx.translate(x + 14, feetY - 176 + breathe);
  ctx.rotate(0.25 + Math.sin(t * 1.1) * 0.06);
  ctx.fillRect(0, 0, 10, 34);
  ctx.restore();
}

// A soft grain wash over the whole frame, so the flat digital shapes read as paint.
let grainCanvas = null;
function grain(ctx) {
  if (grainCanvas === null) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = SCENE_W;
    grainCanvas.height = SCENE_H;
    const g = grainCanvas.getContext('2d');
    const rng = mulberry32(4242);
    for (let i = 0; i < 5200; i += 1) {
      g.fillStyle = rng() > 0.5 ? 'rgba(255, 240, 210, 0.05)' : 'rgba(0, 0, 0, 0.06)';
      g.fillRect(range(rng, 0, SCENE_W), range(rng, 0, SCENE_H), range(rng, 1, 2.4), range(rng, 1, 2.4));
    }
  }
  ctx.drawImage(grainCanvas, 0, 0);
}

// The golden halos that mark what can be used, and the focus ring for the keyboard.
function drawHotspotMarks(ctx, s, t) {
  for (const h of HOTSPOTS) {
    const isHover = s.hoverId === h.id;
    const isFocus = s.focusId === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2 + h.x);
    const base = isHover || isFocus ? 0.5 : 0.16 + 0.07 * pulse;
    const glow = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r + 22);
    glow.addColorStop(0, `rgba(255, 214, 120, ${base})`);
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + 22, 0, Math.PI * 2);
    ctx.fill();
    if (isHover || isFocus) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 220, 140, 0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    sparkle(ctx, h.x + h.r * 0.55, h.y - h.r * 0.7, 7 + 2 * pulse, 0.35 + 0.4 * pulse);
  }
}

/**
 * Paint the whole scene for one frame. `s` is the game state
 * ({ lampLit, drawerOpen, hasKey, hoverId, focusId }); `t` is the clock in
 * seconds, fixed per screenshot and advancing while playing.
 */
export function drawScene(ctx, s, t) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  drawWall(ctx);
  drawWindowView(ctx, t, s.lampLit);
  drawFurniture(ctx, s, t);
  drawHotspotMarks(ctx, s, t);
  // Vignette, to hold the eye in the middle of the room.
  const vig = ctx.createRadialGradient(640, 300, 220, 640, 300, 780);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(10, 6, 14, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  grain(ctx);
}
