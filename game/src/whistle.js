// Bromo Derby — the referee's whistle: every stoppage in the match goes through
// here so the sound and the commentary always agree.
import { playWhistle } from './audio.js';
import { addCommentary } from './commentary.js';

/** One short blast: kick-off and throw-ins. */
export function whistleKickoff(world) {
  playWhistle('single');
  addCommentary(world, 'Peluit berbunyi — pertandingan dimulai!');
}

/** Two blasts: a goal has just been scored. */
export function whistleGoal(world, teamName) {
  playWhistle('double');
  addCommentary(world, `Gol untuk ${teamName}! Peluit dua kali.`);
}

/** Three long blasts: full time. */
export function whistleFullTime(world) {
  playWhistle('fulltime');
  addCommentary(world, 'Peluit panjang — pertandingan berakhir!');
}

/** A single blast for a throw-in restart. */
export function whistleThrowIn(world) {
  playWhistle('single');
}
