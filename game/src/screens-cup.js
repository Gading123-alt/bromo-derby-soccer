// Bromo Derby — the cup screen: the Derby Cup bracket between rounds, and
// the trophy when the final is won. Shown after a cup semifinal win (with
// the final ahead) and after the final whistle of the final.
import { TEAMS, VIEW } from './config.js';
import { roundRect } from './hud.js';
import { cupRoundLabel } from './tournament.js';

/** Draw the bracket (or the trophy) over the dimmed pitch. */
export function drawCupScreen(ctx, world) {
  const cup = world.cup;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.8)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('DERBY CUP', VIEW.width / 2, 110);

  if (cup.champion) {
    // The trophy: gold, big, and the only thing on the screen.
    ctx.font = '120px system-ui, sans-serif';
    ctx.fillText('🏆', VIEW.width / 2, 240);
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('LAVA FC JUARA DERBY CUP!', VIEW.width / 2, 340);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText('Semifinal dimenangkan di Stadion Bromo, final dimenangkan di tengah hujan Stadion Kawah.', VIEW.width / 2, 386);
  } else {
    // The bracket: semifinal done, final ahead.
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    const cardW = 640;
    const cardH = 170;
    const cardX = (VIEW.width - cardW) / 2;
    const cardY = 170;
    roundRect(ctx, cardX, cardY, cardW, cardH, 16);
    ctx.fillStyle = 'rgba(14, 20, 30, 0.92)';
    ctx.fill();
    cup.results.forEach((result, i) => {
      const y = cardY + 42 + i * 52;
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillStyle = '#9fd8ff';
      ctx.fillText(result.label, VIEW.width / 2, y);
      ctx.font = '900 26px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${TEAMS[0].short} ${result.score[0]} - ${result.score[1]} ${TEAMS[1].short}`, VIEW.width / 2, y + 26);
    });
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(`BERIKUTNYA: ${cupRoundLabel(cup)} — Stadion Kawah, malam hujan, 120 detik`, VIEW.width / 2, 400);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#e8f2ff';
    ctx.fillText('Kawah FC lebih cepat di final — jaga stamina dan pakai aftertouch di momen yang tepat.', VIEW.width / 2, 436);
  }

  const pulse = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(cup.champion ? 'TEKAN ENTER — KEMBALI KE MENU' : 'TEKAN ENTER — LANJUT KE FINAL', VIEW.width / 2, 560);
  ctx.restore();
}
