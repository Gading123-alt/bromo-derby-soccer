// Bromo Derby — the title screen: the game's name, the aftertouch hook, the
// two teams, and every control a new player needs before kick-off.
import { PITCH, TEAMS, VIEW } from './config.js';
import { roundRect } from './hud.js';
import { seasonSummary } from './season-stats.js';

/** Draw the menu over the live pitch backdrop. */
export function drawMenu(ctx, world) {
  // Dim the pitch so the text reads.
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 96px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.strokeText('BROMO DERBY', VIEW.width / 2, 150);
  const titleGrad = ctx.createLinearGradient(0, 100, 0, 200);
  titleGrad.addColorStop(0, '#ffd23e');
  titleGrad.addColorStop(1, '#ff7a3c');
  ctx.fillStyle = titleGrad;
  ctx.fillText('BROMO DERBY', VIEW.width / 2, 150);

  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SEPAK BOLA 3v3 DI KAKI GUNUNG BROMO', VIEW.width / 2, 215);

  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('★ AFTERTOUCH CURVE SHOT: tahan tembak, arahkan mouse, bola membengkok di udara ★', VIEW.width / 2, 252);

  // The fixture card.
  const cardW = 560;
  const cardH = 96;
  const cardX = (VIEW.width - cardW) / 2;
  const cardY = 300;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.fillStyle = 'rgba(14, 20, 30, 0.92)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillStyle = TEAMS[0].colour;
  ctx.fillText('LAVA FC', cardX + 130, cardY + 40);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('VS', VIEW.width / 2, cardY + 40);
  ctx.fillStyle = TEAMS[1].colour;
  ctx.fillText('KAWAH FC', cardX + cardW - 130, cardY + 40);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('12 pemain · 90 detik · sprint stamina · kiper bisa diving', VIEW.width / 2, cardY + 74);

  // Controls.
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#e8f2ff';
  const controls = [
    'WASD / Panah — gerak      Shift — sprint',
    'Tahan Space / klik mouse — isi power tembakan, lepas untuk menembak',
    'Arahkan mouse saat bola melayang — AFTERTOUCH membengkokkan bola',
    'Z / C — oper      Q — step-over      E — roulette      V — chip shot      R — tayangan ulang gol',
    'P — jeda      M — suara',
  ];
  controls.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, 432 + i * 24);
  });

  // The season record, when the player has one.
  const season = seasonSummary(world.season);
  if (season) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(season, VIEW.width / 2, 566);
  }

  // The pulsing call to action.
  const pulse = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('TEKAN ENTER — PILIH MODE', VIEW.width / 2, 606);
  ctx.globalAlpha = 1;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Quick Match · Derby Cup · Free-Kick Challenge — tiga cara bermain, satu mekanik andalan.', VIEW.width / 2, 640);
  ctx.restore();
}
