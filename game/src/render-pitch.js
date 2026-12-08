// Bromo Derby — the pitch renderer: volcano sky, stands, mowed grass, white
// markings, penalty boxes, centre circle and the two goals with nets.
import { GOAL, PITCH, STRIPES, VIEW } from './config.js';

/** Paint the whole backdrop: dusk sky, Mount Bromo, and the crowd stands. */
export function drawBackdrop(ctx, world) {
  // Dusk sky over the volcano — or a cold night sky at Stadion Kawah, or the
  // burnt-orange evening at Stadion Tengger.
  const night = world.stadium && world.stadium.night;
  const dusk = world.stadium && world.stadium.dusk;
  const sky = ctx.createLinearGradient(0, 0, 0, PITCH.top);
  if (night) {
    sky.addColorStop(0, '#0a1226');
    sky.addColorStop(0.55, '#16223e');
    sky.addColorStop(1, '#233656');
  } else if (dusk) {
    sky.addColorStop(0, '#3a2340');
    sky.addColorStop(0.55, '#8a4432');
    sky.addColorStop(1, '#e07b39');
  } else {
    sky.addColorStop(0, '#1c2b4a');
    sky.addColorStop(0.55, '#4a3a5e');
    sky.addColorStop(1, '#8a4a3c');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, PITCH.top + 30);

  drawVolcano(ctx);
  drawStands(ctx, world);
}

/** Mount Bromo's silhouette with a lazy plume of smoke. */
export function drawVolcano(ctx) {
  ctx.save();
  ctx.fillStyle = '#241d2b';
  ctx.beginPath();
  ctx.moveTo(430, PITCH.top + 28);
  ctx.lineTo(560, 18);
  ctx.lineTo(600, 18);
  ctx.lineTo(640, 52);
  ctx.lineTo(700, 96);
  ctx.lineTo(760, PITCH.top + 28);
  ctx.closePath();
  ctx.fill();
  // Crater glow.
  ctx.fillStyle = 'rgba(255, 110, 40, 0.75)';
  ctx.beginPath();
  ctx.ellipse(580, 22, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Smoke curls.
  ctx.fillStyle = 'rgba(220, 220, 230, 0.35)';
  ctx.beginPath();
  ctx.arc(575, 2, 12, 0, Math.PI * 2);
  ctx.arc(590, -6, 9, 0, Math.PI * 2);
  ctx.fill();
  // A second, smaller cone far to the right.
  ctx.fillStyle = '#2b2133';
  ctx.beginPath();
  ctx.moveTo(1020, PITCH.top + 28);
  ctx.lineTo(1100, 48);
  ctx.lineTo(1180, PITCH.top + 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The stands: a dark band with rows of tiny spectators along the top. */
export function drawStands(ctx, world) {
  ctx.save();
  ctx.fillStyle = '#141a26';
  ctx.fillRect(0, 62, VIEW.width, PITCH.top - 62 + 6);
  ctx.fillStyle = '#0d1119';
  ctx.fillRect(0, 62, VIEW.width, 6);
  // Roof line.
  ctx.fillStyle = '#232c40';
  ctx.fillRect(0, 56, VIEW.width, 6);
  ctx.restore();
}

/** The grass with mowing stripes and every white marking. */
export function drawPitch(ctx) {
  const stripeWidth = PITCH.width / 12;
  for (let i = 0; i < 12; i += 1) {
    ctx.fillStyle = STRIPES[i % 2];
    ctx.fillRect(PITCH.left + i * stripeWidth, PITCH.top, stripeWidth + 1, PITCH.height);
  }
  // Soft vignette so the middle reads brighter than the edges.
  const glow = ctx.createRadialGradient(
    PITCH.centreX, PITCH.centreY, 80,
    PITCH.centreX, PITCH.centreY, 720,
  );
  glow.addColorStop(0, 'rgba(255,255,255,0.06)');
  glow.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = glow;
  ctx.fillRect(PITCH.left, PITCH.top, PITCH.width, PITCH.height);

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';

  // Boundary.
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.width, PITCH.height);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(PITCH.centreX, PITCH.top);
  ctx.lineTo(PITCH.centreX, PITCH.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.centreX, PITCH.centreY, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.centreX, PITCH.centreY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes and six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const edge = side === 0 ? PITCH.left : PITCH.right;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(
      Math.min(edge, edge + dir * 150), PITCH.centreY - 165, 150, 330,
    );
    ctx.strokeRect(
      Math.min(edge, edge + dir * 62), PITCH.centreY - 96, 62, 192,
    );
    // Penalty spot and arc.
    ctx.beginPath();
    ctx.arc(edge + dir * 108, PITCH.centreY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(edge + dir * 108, PITCH.centreY, 62, side === 0 ? -0.9 : Math.PI - 0.9, side === 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }
  // Corner arcs.
  for (const [cx, cy, start] of [
    [PITCH.left, PITCH.top, 0],
    [PITCH.right, PITCH.top, Math.PI / 2],
    [PITCH.right, PITCH.bottom, Math.PI],
    [PITCH.left, PITCH.bottom, -Math.PI / 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, start, start + Math.PI / 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** A goal: white posts, crossbar shadow and a net grid behind the line. */
export function drawGoal(ctx, side) {
  const goalX = side === 0 ? PITCH.left : PITCH.right;
  const dir = side === 0 ? -1 : 1;
  const top = PITCH.centreY - GOAL.mouthHalf;
  const bottom = PITCH.centreY + GOAL.mouthHalf;
  ctx.save();
  // Net.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = top + ((bottom - top) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(goalX, y);
    ctx.lineTo(goalX + dir * GOAL.netDepth, y - 10);
    ctx.stroke();
  }
  for (let i = 0; i <= 4; i += 1) {
    const x = goalX + dir * ((GOAL.netDepth * i) / 4);
    ctx.beginPath();
    ctx.moveTo(x, top - (i * 10) / 4);
    ctx.lineTo(x, bottom - (i * 10) / 4);
    ctx.stroke();
  }
  // Posts and crossbar.
  ctx.fillStyle = '#f8f8f8';
  ctx.strokeStyle = '#d8d8d8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(goalX, top, GOAL.postRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(goalX, bottom, GOAL.postRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
