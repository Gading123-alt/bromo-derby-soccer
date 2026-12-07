// Bromo Derby — drawing the weather: rain streaks, floodlight cones and the
// wet-pitch sheen that tell the player at a glance which stadium they are on.
import { PITCH, VIEW } from './config.js';

/** Draw the floodlights first, then the rain, then the wet sheen. */
export function drawWeather(ctx, world) {
  if (world.stadium.night) drawFloodlights(ctx);
  if (world.weather.raining) {
    drawRain(ctx, world.weather);
    drawWetSheen(ctx);
  }
}

/** Four floodlight cones from the corners of the stands. */
function drawFloodlights(ctx) {
  ctx.save();
  for (const [x, targetX] of [[90, 320], [1190, 960]]) {
    const cone = ctx.createLinearGradient(x, 0, targetX, PITCH.top + 120);
    cone.addColorStop(0, 'rgba(255, 244, 200, 0.20)');
    cone.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(x - 26, 0);
    ctx.lineTo(x + 26, 0);
    ctx.lineTo(targetX + 150, PITCH.top + 120);
    ctx.lineTo(targetX - 150, PITCH.top + 120);
    ctx.closePath();
    ctx.fill();
    // The lamp head itself.
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(x, 8, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Slanted streaks, faint so the play underneath stays readable. */
function drawRain(ctx, weather) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190, 215, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const drop of weather.drops) {
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x + drop.slant * drop.length, drop.y + drop.length);
  }
  ctx.stroke();
  ctx.restore();
}

/** A cold blue gloss over the grass: the pitch is wet, the ball will skid. */
function drawWetSheen(ctx) {
  ctx.save();
  const sheen = ctx.createLinearGradient(0, PITCH.top, 0, PITCH.bottom);
  sheen.addColorStop(0, 'rgba(140, 180, 255, 0.05)');
  sheen.addColorStop(0.5, 'rgba(140, 180, 255, 0.10)');
  sheen.addColorStop(1, 'rgba(140, 180, 255, 0.05)');
  ctx.fillStyle = sheen;
  ctx.fillRect(PITCH.left, PITCH.top, PITCH.width, PITCH.height);
  ctx.restore();
}
