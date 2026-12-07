// Bromo Derby — crowd chants: short rhythmic call-and-response patterns,
// synthesised with WebAudio like every other sound in the game. A chant
// fires after a goal and when the cup is won, on top of the crowd roar.
import { ensureAudio, isMuted } from './audio.js';
import { chantFor } from './crowd.js';

// Four-note chant patterns, one per team, in hertz.
const CHANT_NOTES = {
  0: [392, 330, 392, 494], // Lava: bright, rising
  1: [330, 294, 330, 392], // Kawah: lower, rolling
};

/** The chant words for a team, for the commentary ticker. */
export function chantText(teamId) {
  return chantFor(teamId);
}

/** Play the team's chant: four short notes, two rounds, then silence. */
export function playChant(teamId) {
  const ctx = ensureAudio();
  if (!ctx || isMuted()) return;
  const notes = CHANT_NOTES[teamId] || CHANT_NOTES[0];
  try {
    const now = ctx.currentTime;
    for (let round = 0; round < 2; round += 1) {
      notes.forEach((frequency, i) => {
        const start = now + round * 0.72 + i * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.05, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.18);
      });
    }
  } catch {
    // Audio is best-effort: a failed chant never stops the match.
  }
}
