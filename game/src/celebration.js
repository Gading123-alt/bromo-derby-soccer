// Bromo Derby — the goal celebration overlay: a flash of the scorer's colour,
// the big GOOOL! banner and the crowd going wild behind it.
import { TEAMS, VIEW } from './config.js';

/** Draw the celebration flash and banner over a goal scene. */
export function drawGoalCelebration(ctx, world) {
  const team = TEAMS[world.lastScorer] || TEAMS[0];
  const pulse = 0.5 + Math.sin(world.time * 8) * 0.5;
  ctx.save();
  // Colour flash at the screen edges.
  ctx.globalAlpha = 0.16 + pulse * 0.1;
  ctx.fillStyle = team.colour;
  ctx.fillRect(0, 0, VIEW.width, 26);
  ctx.fillRect(0, VIEW.height - 26, VIEW.width, 26);
  ctx.fillRect(0, 0, 26, VIEW.height);
  ctx.fillRect(VIEW.width - 26, 0, 26, VIEW.height);
  ctx.restore();

  // Banner under the big GOOOL! text.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 10;
  ctx.fillText(`${team.name} MENCETAK GOL!`, VIEW.width / 2, 440);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`Skor ${world.score[0]} - ${world.score[1]}`, VIEW.width / 2, 478);
  ctx.restore();
}
