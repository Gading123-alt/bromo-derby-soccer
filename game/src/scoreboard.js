// Bromo Derby — the scoreboard's words: score line, clock and phase label, all
// formatted in one place so the HUD and the screenshots agree.
import { formatClock } from './utils.js';
import { TEAMS } from './config.js';

/** "LAV 1 - 0 KAW" — the short score line for the top bar. */
export function scoreLine(world) {
  return `${TEAMS[0].short} ${world.score[0]} - ${world.score[1]} ${TEAMS[1].short}`;
}

/** The match clock as "MM:SS" counting down — or the attempt count in a challenge. */
export function clockText(world) {
  if (world.mode === 'freekick' && world.freekick) {
    return `COBA ${world.freekick.attempt}/${world.freekick.maxAttempts}`;
  }
  return formatClock(world.clock);
}

/** What phase the match is in, for the scoreboard's small label. */
export function phaseLabel(world) {
  if (world.screen === 'menu') return 'BROMO DERBY';
  if (world.screen === 'fulltime') return 'FULL TIME';
  if (world.screen === 'goal') return 'GOOOL!';
  if (world.screen === 'pause') return 'JEDA';
  if (world.mode === 'freekick') return 'TENDANGAN BEBAS';
  if (world.mode === 'cup' && world.cup) return world.cup.round === 'final' ? 'FINAL' : 'SEMIFINAL';
  return '90 DETIK';
}

/** "LAVA FC" for the full-time winner line, or "SERI" for a draw. */
export function winnerText(world) {
  if (world.winner === -1) return 'SERI!';
  return `${TEAMS[world.winner].name} MENANG!`;
}
