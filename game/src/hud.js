// Bromo Derby — the HUD: scoreboard bar, stamina, shot-charge meter, controls
// hint and the centre message, all drawn on the canvas.
import { PITCH, TEAMS, VIEW } from './config.js';
import { clockText, phaseLabel, scoreLine } from './scoreboard.js';
import { staminaFraction } from './stamina.js';
import { formatClock } from './utils.js';

/** Draw the top scoreboard bar: teams, score, clock and phase. */
export function drawScoreboard(ctx, world) {
  const width = 580;
  const height = 58;
  const x = (VIEW.width - width) / 2;
  const y = 14;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, width, height, 12);
  ctx.fillStyle = 'rgba(12, 18, 26, 0.92)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.textAlign = 'center';
  ctx.fillText('BROMO DERBY', VIEW.width / 2, y + 14);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(scoreLine(world), VIEW.width / 2, y + 38);
  // Phase label on the left, clock on the right — clear of the centred score.
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#9fd8ff';
  ctx.textAlign = 'left';
  ctx.fillText(phaseLabel(world), x + 36, y + 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(clockText(world), x + width - 36, y + 30);
  ctx.restore();

  // Team colour chips on the bar's ends.
  ctx.save();
  ctx.fillStyle = TEAMS[0].colour;
  ctx.beginPath();
  ctx.arc(x + 16, y + height / 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = TEAMS[1].colour;
  ctx.beginPath();
  ctx.arc(x + width - 16, y + height / 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw the active player's stamina bar and name tag, bottom left. */
export function drawStaminaBar(ctx, world) {
  const player = world.active;
  if (!player) return;
  const x = 24;
  const y = VIEW.height - 52;
  const width = 220;
  const height = 16;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`KAMU · ${TEAMS[0].name} #${player.number}`, x, y - 8);
  roundRect(ctx, x, y, width, height, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  const frac = staminaFraction(player);
  roundRect(ctx, x + 2, y + 2, (width - 4) * frac, height - 4, 6);
  ctx.fillStyle = frac > 0.35 ? '#37d67a' : frac > 0.15 ? '#ffd23e' : '#ff5a3c';
  ctx.fill();
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('SPRINT (Shift)', x + width + 10, y + 13);
  ctx.restore();
}

/** Draw the controls hint, bottom right. */
export function drawControlsHint(ctx) {
  const lines = [
    'WASD / Panah: gerak   ·   Shift: sprint',
    'Tahan Space / klik: tembak (arah mouse = lengkung)',
    'Z / C: oper   ·   P: jeda   ·   M: suara',
  ];
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width - 24, VIEW.height - 52 + i * 17);
  });
  ctx.restore();
}

/** Draw a big centre message (GOOOL!, KICK-OFF!, ...) while its timer runs. */
export function drawCentreMessage(ctx, world) {
  if (world.messageTimer <= 0 || !world.message) return;
  const alpha = Math.min(1, world.messageTimer * 2);
  // During play the message is a smaller banner near the top so the action
  // stays visible; a goal gets the full centre treatment.
  const isGoal = world.screen === 'goal';
  const fontSize = isGoal ? 84 : 54;
  const centreY = isGoal ? 330 : 195;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const scale = isGoal ? 1 + Math.sin(world.time * 6) * 0.06 : 1;
  ctx.translate(VIEW.width / 2, centreY);
  ctx.scale(scale, scale);
  ctx.font = `900 ${fontSize}px system-ui, sans-serif`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.strokeText(world.message, 0, 0);
  ctx.fillStyle = world.messageColour;
  ctx.fillText(world.message, 0, 0);
  ctx.restore();
}

/** The shot-charge meter above the shooter's head. */
export function drawChargeMeter(ctx, world) {
  if (!world.charging) return;
  const player = world.active;
  const width = 64;
  const height = 9;
  const x = player.x - width / 2;
  const y = player.y - 42;
  ctx.save();
  roundRect(ctx, x, y, width, height, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fill();
  roundRect(ctx, x + 1, y + 1, (width - 2) * world.charge, height - 2, 3);
  ctx.fillStyle = world.charge > 0.66 ? '#ff5a3c' : world.charge > 0.33 ? '#ffd23e' : '#37d67a';
  ctx.fill();
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('AFTERTOUCH: arahkan mouse!', player.x, y - 8);
  ctx.restore();
}

export function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
