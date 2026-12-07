// Bromo Derby — the full-time screen: the final score, the winner, the match
// statistics and the invitation to play again. In the free-kick challenge it
// shows the points instead of a match score, and in every mode it shows the
// season record underneath the statistics card.
import { TEAMS, VIEW } from './config.js';
import { possessionPercent } from './stats.js';
import { scoreLine, winnerText } from './scoreboard.js';
import { roundRect } from './hud.js';
import { seasonSummary } from './season-stats.js';

/** Draw the full-time screen over the darkened pitch. */
export function drawFullTime(ctx, world) {
  const freekick = world.mode === 'freekick' && world.freekick;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(freekick ? 'FREE-KICK CHALLENGE' : 'FULL TIME', VIEW.width / 2, 130);

  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(
    freekick ? `${world.freekick.points} POIN` : scoreLine(world),
    VIEW.width / 2,
    205,
  );

  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = world.winner === -1 ? '#ffffff' : TEAMS[world.winner].colour;
  ctx.fillText(
    freekick
      ? `5 percobaan · sudut atas 15 poin · sudut bawah 10 poin · hasil terakhir: ${world.freekick.lastResult || '—'}`
      : winnerText(world),
    VIEW.width / 2,
    258,
  );

  // Statistics card.
  const cardW = 620;
  const cardH = 210;
  const cardX = (VIEW.width - cardW) / 2;
  const cardY = 300;
  roundRect(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.fillStyle = 'rgba(14, 20, 30, 0.92)';
  ctx.fill();

  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#9fd8ff';
  ctx.fillText('STATISTIK PERTANDINGAN', VIEW.width / 2, cardY + 30);

  const rows = [
    ['Gol', String(world.score[0]), String(world.score[1])],
    ['Tembakan', String(world.stats.shots[0]), String(world.stats.shots[1])],
    ['Operan', String(world.stats.passes[0]), String(world.stats.passes[1])],
    ['Penyelamatan', String(world.stats.saves[0]), String(world.stats.saves[1])],
    ['Penguasaan bola', `${possessionPercent(world)}%`, `${100 - possessionPercent(world)}%`],
  ];
  ctx.font = '18px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = cardY + 62 + i * 28;
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText(row[0], VIEW.width / 2, y);
    ctx.fillStyle = TEAMS[0].colour;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(row[1], cardX + 90, y);
    ctx.fillStyle = TEAMS[1].colour;
    ctx.fillText(row[2], cardX + cardW - 90, y);
    ctx.font = '18px system-ui, sans-serif';
  });
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = TEAMS[0].colour;
  ctx.fillText('LAVA FC', cardX + 90, cardY + 30);
  ctx.fillStyle = TEAMS[1].colour;
  ctx.fillText('KAWAH FC', cardX + cardW - 90, cardY + 30);

  // The season record, when the player has one.
  const season = seasonSummary(world.season);
  if (season) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(season, VIEW.width / 2, 540);
  }

  const pulse = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('TEKAN ENTER — MAIN LAGI', VIEW.width / 2, 580);
  ctx.restore();
}
