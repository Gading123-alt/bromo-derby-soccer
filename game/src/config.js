// Bromo Derby — central tuning: pitch geometry, match length, teams, colours.
// Every other module reads from here so the whole game stays in one balance.
export const VIEW = { width: 1280, height: 720 };

// The pitch sits inside the volcano backdrop; stands run along the top edge.
export const PITCH = {
  left: 70, right: 1210, top: 110, bottom: 610,
  get width() { return this.right - this.left; },
  get height() { return this.bottom - this.top; },
  get centreX() { return (this.left + this.right) / 2; },
  get centreY() { return (this.top + this.bottom) / 2; },
};

export const GOAL = {
  mouthHalf: 78,          // half-height of the goal mouth, in pitch units
  postRadius: 6,
  crossbarZ: 46,          // ball must be below this height to count as a goal
  netDepth: 34,
};

// A full match lasts 90 seconds of play; the scoreboard counts it down.
export const MATCH_SECONDS = 90;
export const GOAL_PAUSE_SECONDS = 2.6;
export const THROWIN_PAUSE_SECONDS = 0.9;

export const BALL = {
  radius: 11,
  friction: 0.988,        // per-step ground friction while rolling
  airDrag: 0.996,         // per-step drag while the ball flies
  gravity: 620,           // px/s^2 pulling the ball back down
  maxSpeed: 980,
  dribbleOffset: 16,      // how far ahead of the owner's feet the ball sits
};

export const PLAYER = {
  radius: 17,
  walkSpeed: 235,
  sprintSpeed: 348,
  accel: 2600,
  friction: 0.82,         // velocity kept per step while no input
  tackleRadius: 30,
  tackleHoldSeconds: 0.32,
  staminaMax: 100,
  staminaDrainPerSecond: 34,
  staminaRegenPerSecond: 17,
  kickCooldownSeconds: 0.28,
};

export const SHOT = {
  chargeSeconds: 0.85,    // hold to charge from a tap to a full-power shot
  minSpeed: 430,
  maxSpeed: 940,
  liftPerPower: 235,      // vertical speed of a full-power shot
  curvePerSecond: 330,    // aftertouch: lateral accel while the ball flies
};

export const PASS = { speed: 560, leadSeconds: 0.22 };

// Lava FC (red) attacks the right-hand goal; Kawah FC (blue) attacks the left.
export const TEAMS = [
  {
    id: 0, name: 'LAVA FC', short: 'LAV', colour: '#e8442e', dark: '#8f1d10',
    trim: '#ffd23e', attackSign: 1, goalX: 1210,
    chant: 'LAVA! LAVA!',
  },
  {
    id: 1, name: 'KAWAH FC', short: 'KAW', colour: '#2e7fe8', dark: '#123a75',
    trim: '#7fe3ff', attackSign: -1, goalX: 70,
    chant: 'KAWAH! KAWAH!',
  },
];

export const STRIPES = ['#2f9e44', '#2b8f3e']; // mowing stripes, alternate bands

// Fixed kickoff spots: striker, midfielder, goalkeeper per team.
export function kickoffSpots(teamId) {
  const c = PITCH.centreX;
  const dir = TEAMS[teamId].attackSign;
  return [
    { x: c - dir * 46, y: PITCH.centreY - 26, role: 'field', number: 9 },
    { x: c - dir * 150, y: PITCH.centreY + 84, role: 'field', number: 7 },
    { x: dir > 0 ? PITCH.left + 34 : PITCH.right - 34, y: PITCH.centreY, role: 'gk', number: 1 },
  ];
}
