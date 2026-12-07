// Bromo Derby — the Derby Cup: a two-round knockout. Win the semifinal at
// Stadion Bromo in the daytime, then the final at Stadion Kawah at night, in
// the rain, against a faster Kawah FC (the cup boost) and a longer match.
// Lose either round and the cup run ends on the full-time screen.
export function createCup() {
  return {
    round: 'semi', // 'semi' | 'final'
    results: [], // { label, score: [home, away], won }
    champion: false,
    out: false,
  };
}

/** The setup for the cup's current round: stadium, length and AI boost. */
export function cupMatchSetup(cup) {
  if (cup.round === 'final') {
    return { stadiumId: 'kawah-night', matchSeconds: 120, aiBoost: 0.15, label: 'FINAL' };
  }
  return { stadiumId: 'bromo-day', matchSeconds: 90, aiBoost: 0, label: 'SEMIFINAL' };
}

/** The round label for the scoreboard and the cup screen. */
export function cupRoundLabel(cup) {
  return cup.round === 'final' ? 'FINAL' : 'SEMIFINAL';
}

/**
 * Record the finished match into the cup and move it on. Returns 'final'
 * when the semifinal was won (a final awaits), 'champion' when the final
 * was won, and 'out' when the round was lost or drawn — a draw in the cup
 * counts as out, so every cup match must be won outright.
 */
export function advanceCup(world) {
  const cup = world.cup;
  const won = world.winner === 0;
  cup.results.push({
    label: cupRoundLabel(cup),
    score: [world.score[0], world.score[1]],
    won,
  });
  if (!won) {
    cup.out = true;
    return 'out';
  }
  if (cup.round === 'final') {
    cup.champion = true;
    return 'champion';
  }
  cup.round = 'final';
  return 'final';
}
