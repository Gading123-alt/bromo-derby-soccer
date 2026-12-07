// Bromo Derby — drawing the replay: the recorded snapshot on the same pitch,
// with a banner and a frame counter so the player knows they are watching
// the past, not playing the present.
import { TEAMS, VIEW } from './config.js';
import { drawBackdrop, drawGoal, drawPitch } from './render-pitch.js';
import { replayFrame } from './replay.js';

/** Draw the replay scene over the pitch, from the recorded snapshot. */
export function drawReplayScene(ctx, world) {
  const frame = replayFrame(world);
  drawBackdrop(ctx, world);
  drawPitch(ctx);
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
  if (!frame) return;

  // The recorded players: coloured discs with their shirt numbers.
  for (const player of frame.players) {
    ctx.save();
    ctx.fillStyle = TEAMS[player.team].colour;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(player.number), player.x, player.y);
    ctx.restore();
  }

  // The recorded ball, lifted by its recorded height.
  const ball = frame.ball;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - ball.z, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222831';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // The banner: replay, frame count, and how to get back.
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.85)';
  ctx.fillRect(0, 14, VIEW.width, 44);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  const total = world.replay.frames.length;
  ctx.fillText(`▶ TAYANGAN ULANG — ${world.replay.index + 1}/${total}`, VIEW.width / 2, 36);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Tekan R untuk kembali ke pertandingan', VIEW.width / 2, VIEW.height - 30);
  ctx.restore();
}
