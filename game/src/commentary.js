// Bromo Derby — the commentary ticker: short event lines that scroll along the
// bottom of the screen for a few seconds after something happens.
import { VIEW } from './config.js';

const MAX_LINES = 3;
const LINE_SECONDS = 4.5;

/** Add a line to the ticker, keeping only the newest few. */
export function addCommentary(world, text) {
  world.commentary.push({ text, timer: LINE_SECONDS });
  while (world.commentary.length > MAX_LINES) world.commentary.shift();
}

/** Age the ticker lines; called once per frame from the main loop. */
export function updateCommentary(world, dt) {
  for (let i = world.commentary.length - 1; i >= 0; i -= 1) {
    world.commentary[i].timer -= dt;
    if (world.commentary[i].timer <= 0) world.commentary.splice(i, 1);
  }
}

/** Draw the newest line centred just above the bottom edge. */
export function drawCommentary(ctx, world) {
  const latest = world.commentary[world.commentary.length - 1];
  if (!latest) return;
  const alpha = Math.min(1, latest.timer);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'italic 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const text = latest.text;
  const width = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
  const x = (VIEW.width - width) / 2;
  const y = VIEW.height - 84;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(text, VIEW.width / 2, y + 18);
  ctx.restore();
}
