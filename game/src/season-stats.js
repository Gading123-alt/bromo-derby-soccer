// Bromo Derby — season record: wins, goals and streaks kept between matches
// in localStorage, so the menu and the full-time screen can tell the player
// how their season is going. Everything is guarded: a browser without
// storage (or a private window) simply starts every season at zero.
const STORAGE_KEY = 'bromo-derby-season-v1';

/** An empty season: no matches played yet. */
export function freshSeasonStats() {
  return {
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    streak: 0, // current winning streak, in matches
    bestStreak: 0,
  };
}

/** Load the stored season, or an empty one when nothing is stored. */
export function loadSeasonStats() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshSeasonStats();
    const parsed = JSON.parse(raw);
    return { ...freshSeasonStats(), ...parsed };
  } catch {
    return freshSeasonStats();
  }
}

/** Save the season; a failure to write is silently ignored. */
export function saveSeasonStats(season) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(season));
  } catch {
    // Storage is best-effort: the match still counts on screen.
  }
}

/**
 * Record one finished match (quick match or cup round) into the season.
 * `result` is 'win', 'draw' or 'loss'; goals are Lava FC's first.
 */
export function recordSeasonResult(season, result, goalsFor, goalsAgainst) {
  season.matches += 1;
  season.goalsFor += goalsFor;
  season.goalsAgainst += goalsAgainst;
  if (result === 'win') {
    season.wins += 1;
    season.streak += 1;
    season.bestStreak = Math.max(season.bestStreak, season.streak);
  } else {
    if (result === 'draw') season.draws += 1;
    else season.losses += 1;
    season.streak = 0;
  }
  saveSeasonStats(season);
  return season;
}

/** One line for the menu and full-time screens, or '' before the first match. */
export function seasonSummary(season) {
  if (!season || season.matches === 0) return '';
  return `MUSIM: ${season.matches} main · ${season.wins} menang · ${season.draws} seri · ${season.losses} kalah · ${season.goalsFor}-${season.goalsAgainst} gol · streak ${season.streak}`;
}
