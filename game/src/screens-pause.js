// Bromo Derby — the pause screen: a dim overlay, the score so far, and the
// keys that resume the match.
import { VIEW } from './config.js';
import { clockText, scoreLine } from './scoreboard.js';

/** Draw the pause overlay over the frozen match. */
export function drawPause(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.68)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('JEDA', VIEW.width / 2, 280);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(scoreLine(world), VIEW.width / 2, 350);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText(`Sisa waktu ${clockText(world)}`, VIEW.width / 2, 392);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Tekan P atau Enter untuk melanjutkan', VIEW.width / 2, 450);
  ctx.restore();
}
