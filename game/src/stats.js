// Bromo Derby — match statistics: shots, passes, saves and possession, kept
// simple so the full-time screen can tell the story of the game.
export function recordShot(world, team) {
  world.stats.shots[team] += 1;
}

export function recordPass(world, team) {
  world.stats.passes[team] += 1;
}

export function recordSave(world, team) {
  world.stats.saves[team] += 1;
}

export function recordGoal(world, team) {
  // Goals live in world.score; this hook keeps the stats module symmetrical.
}

export function recordPossession(world, team, dt) {
  world.stats.possession[team] += dt;
}

/** Possession share of team 0 as a percentage (0..100). */
export function possessionPercent(world) {
  const total = world.stats.possession[0] + world.stats.possession[1];
  if (total <= 0) return 50;
  return Math.round((world.stats.possession[0] / total) * 100);
}

/** Total shots on target attempted by both teams. */
export function totalShots(world) {
  return world.stats.shots[0] + world.stats.shots[1];
}
