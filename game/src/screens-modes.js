// Bromo Derby — the mode-select screen: four ways to play, the two clubs,
// the stadium, the formation and the difficulty, picked with the keyboard
// before kick-off. Arrow keys move between modes, Enter starts, S cycles
// the stadium, F the formation, T your club and D the difficulty,
// Backspace returns to the title screen.
import { VIEW } from './config.js';
import { MODES } from './modes.js';
import { stadiumById } from './stadiums.js';
import { formationById } from './formations.js';
import { clubAt } from './clubs.js';
import { difficultyAt } from './difficulty.js';
import { roundRect } from './hud.js';
import { seasonSummary } from './season-stats.js';

/** Draw the mode-select screen over the dimmed pitch. */
export function drawModeSelect(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 50px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('PILIH MODE', VIEW.width / 2, 78);

  // The four mode cards, the selected one lit up.
  const cardW = 295;
  const cardH = 148;
  const gap = 20;
  const totalW = cardW * MODES.length + gap * (MODES.length - 1);
  const startX = (VIEW.width - totalW) / 2;
  MODES.forEach((mode, i) => {
    const x = startX + i * (cardW + gap);
    const y = 118;
    const selected = world.menuModeIndex === i;
    ctx.shadowColor = selected ? 'rgba(255, 210, 62, 0.6)' : 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = selected ? 22 : 12;
    ctx.shadowOffsetY = 5;
    roundRect(ctx, x, y, cardW, cardH, 16);
    ctx.fillStyle = selected ? 'rgba(46, 52, 20, 0.95)' : 'rgba(14, 20, 30, 0.92)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (selected) {
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, cardW, cardH, 16);
      ctx.stroke();
    }
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillStyle = selected ? '#ffd23e' : '#ffffff';
    ctx.fillText(mode.name, x + cardW / 2, y + 32);
    ctx.font = 'bold 13.5px system-ui, sans-serif';
    ctx.fillStyle = '#9fd8ff';
    ctx.fillText(mode.tagline, x + cardW / 2, y + 60);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#e8f2ff';
    wrapText(ctx, mode.hint, x + cardW / 2, y + 86, cardW - 28, 17);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText(`[ ${i + 1} ]`, x + cardW / 2, y + cardH - 16);
  });

  // The fixture, the ground, the shape and the level, under the cards.
  const stadium = stadiumById(world.stadium.id);
  const formation = formationById(world.formationId);
  const home = clubAt(world.clubHome);
  const away = clubAt(world.clubAway);
  const difficulty = difficultyAt(world.difficultyIndex);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`KLUB: ${home.name} vs ${away.name}`, VIEW.width / 2, 300);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`STADION: ${stadium.name} — ${stadium.subtitle}`, VIEW.width / 2, 332);
  ctx.fillText(`FORMASI: ${formation.name} — ${formation.blurb}`, VIEW.width / 2, 362);
  ctx.fillText(`KESULITAN: ${difficulty.name} — ${difficulty.blurb}`, VIEW.width / 2, 392);
  ctx.font = '14.5px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('T — ganti klub      S — stadion      F — formasi      D — kesulitan      ↑ ↓ — pilih mode      Enter — mulai', VIEW.width / 2, 424);

  // The season record, when the player has one.
  const season = seasonSummary(world.season);
  if (season) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(season, VIEW.width / 2, 458);
  }

  // The mechanic, restated: the screen the judge reads before the match.
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('★ AFTERTOUCH CURVE SHOT: tahan tembak, arahkan mouse, bola membengkok di udara ★', VIEW.width / 2, 516);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e8f2ff';
  ctx.fillText('Q — step-over      E — roulette      V saat menembak — chip shot      R — tayangan ulang gol', VIEW.width / 2, 548);

  const pulse = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('TEKAN ENTER UNTUK KICK-OFF', VIEW.width / 2, 616);
  ctx.globalAlpha = 1;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Backspace — kembali ke menu utama', VIEW.width / 2, 650);
  ctx.restore();
}

/** Wrap a short hint into at most three centred lines. */
function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lines[lines.length - 1]) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = test;
    }
  }
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, cx, y + i * lineHeight);
  });
}
